import fs from 'node:fs/promises';
import { expect, test } from '@playwright/test';

function parseCSV(text) {
  const clean = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && clean[i + 1] === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

async function openUnlockedOwnerPanel(page) {
  await page.evaluate(() => {
    window.location.hash = '#owner';
  });
  await expect(page.locator('#ownerModal')).toBeVisible();
  await page.locator('#ownerPinInput').fill('1234');
  await page.locator('#ownerPinForm button[type="submit"]').click();
  await expect(page.locator('#ownerBody')).toBeVisible();
}

test.describe('Dhairya Enterprises Challenger Regression Suite', () => {
  test('C1. URL lifecycle: ?item=p1#owner precedence, #owner close/reopen via Escape/backdrop/X, ?item=nonexistent, no Quick-View reopen', async ({
    page
  }) => {
    const pageErrors = [];
    const consoleErrors = [];
    page.on('pageerror', err => pageErrors.push(String(err)));
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    // #owner takes precedence over ?item=p1
    await page.goto('/?item=p1#owner');
    await expect(page.locator('#ownerModal')).toBeVisible();
    await expect(page.locator('#productModal')).toHaveCount(0);

    // Close via Escape -> clears hash & allows immediate re-open
    await page.keyboard.press('Escape');
    await expect(page.locator('#ownerModal')).toHaveCount(0);
    expect(await page.evaluate(() => window.location.hash)).toBe('');

    await page.evaluate(() => {
      window.location.hash = '#owner';
    });
    await expect(page.locator('#ownerModal')).toBeVisible();

    // Close via backdrop -> clears hash & allows immediate re-open
    await page.locator('.backdrop').click({ position: { x: 5, y: 5 } });
    await expect(page.locator('#ownerModal')).toHaveCount(0);
    expect(await page.evaluate(() => window.location.hash)).toBe('');

    await page.evaluate(() => {
      window.location.hash = '#owner';
    });
    await expect(page.locator('#ownerModal')).toBeVisible();

    // Close via close button (×) -> clears hash & allows immediate re-open
    await page.locator('#closeOwner').click();
    await expect(page.locator('#ownerModal')).toHaveCount(0);
    expect(await page.evaluate(() => window.location.hash)).toBe('');

    // ?item=nonexistent does not crash or open Quick-View
    await page.goto('/?item=nonexistent');
    await expect(page.locator('.product-card').first()).toBeVisible();
    await expect(page.locator('#productModal')).toHaveCount(0);

    // ?item=p1 -> close Quick-View -> filter/wishlist/cart toggles must NOT re-open Quick-View
    await page.goto('/?item=p1');
    await expect(page.locator('#productModal')).toBeVisible();
    await page.locator('#closeModal').click();
    await expect(page.locator('#productModal')).toHaveCount(0);

    await page.locator('#pricedOnly').check();
    await page.locator('.wish-btn').first().click();
    await page.locator('.product-card button.btn-pink').first().click();
    await page.locator('#openCart').click();
    await expect(page.locator('#cartDrawer')).toHaveClass(/open/);
    await page.locator('#closeCart').click();
    await expect(page.locator('#productModal')).toHaveCount(0);

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('C2. Multi-variant cart isolation (p1 & p2) and Owner price-edit sync across card & Quick-View', async ({
    page
  }) => {
    await page.goto('/');

    // Add p2 from card (Double / Queen ₹699), plus Single (₹499) & King Size (₹899) via Quick-View
    const p2Card = page.locator('.product-card').filter({ hasText: 'Bedsheet' }).first();
    await p2Card.getByRole('button', { name: 'Add to cart' }).click();

    await p2Card.locator('.product-title').click();
    await expect(page.locator('#productModal')).toBeVisible();
    await page.locator('#variantOptions button').filter({ hasText: 'Single' }).click();
    await page.locator('#modalAddBtn').click();

    await p2Card.locator('.product-title').click();
    await expect(page.locator('#productModal')).toBeVisible();
    await page.locator('#variantOptions button').filter({ hasText: 'King Size' }).click();
    await page.locator('#modalAddBtn').click();

    // Add p1 5 ft (₹499) & 7 ft (₹649)
    const p1Card = page.locator('.product-card').filter({ hasText: 'Ready Made Curtain' }).first();
    await p1Card.locator('.product-title').click();
    await expect(page.locator('#productModal')).toBeVisible();
    await page.locator('#modalAddBtn').click();

    await p1Card.locator('.product-title').click();
    await expect(page.locator('#productModal')).toBeVisible();
    await page.locator('#variantOptions button').filter({ hasText: '7 ft (Door)' }).click();
    await page.locator('#modalAddBtn').click();

    await page.locator('#openCart').click();
    await expect(page.locator('#cartLines .drawer-item')).toHaveCount(5);
    await expect(page.locator('#cartTotal')).toHaveText('₹3245');
    const cartKeys = await page.evaluate(() =>
      Object.keys(JSON.parse(localStorage.getItem('de_cart_v1') || '{}'))
    );
    expect(cartKeys).toEqual([
      'p2::Double / Queen',
      'p2::Single',
      'p2::King Size',
      'p1::5 ft (Window)',
      'p1::7 ft (Door)'
    ]);
    await page.locator('#closeCart').click();

    // Clear cart and test Owner editing p1 price 499 -> 599 keeps card & Quick-View synchronized
    await page.evaluate(() => localStorage.removeItem('de_cart_v1'));
    await page.reload();

    await openUnlockedOwnerPanel(page);
    await page.locator('#ownerProductRows tr').first().getByRole('button', { name: 'Edit' }).click();
    await page.locator('#pfPrice').fill('599');
    await page.locator('#pfSubmit').click();
    await page.locator('#closeOwner').click();

    const updatedP1 = page.locator('.product-card').filter({ hasText: 'Ready Made Curtain' }).first();
    await expect(updatedP1).toContainText('₹599');

    // Card Add to cart must add ₹599
    await updatedP1.getByRole('button', { name: 'Add to cart' }).click();
    await page.locator('#openCart').click();
    await expect(page.locator('#cartTotal')).toHaveText('₹599');
    await page.locator('#closeCart').click();

    // Quick-View must also show ₹599 for the default variant
    await updatedP1.locator('.product-title').click();
    await expect(page.locator('#modalPrice')).toHaveText('₹599');
    await expect(page.locator('#modalAddBtn')).toContainText('599');
  });

  test('C3. CSV escaping (commas, quotes, newlines) and malformed/invalid JSON import protection', async ({
    page
  }) => {
    const pageErrors = [];
    page.on('pageerror', err => pageErrors.push(String(err)));

    await page.addInitScript(() => {
      window.open = () => null;
    });
    await page.goto('/');

    // Create a cart order with commas, quotes, and newlines in customer name/address
    await page.locator('.product-card').first().getByRole('button', { name: 'Add to cart' }).click();
    await page.locator('#openCart').click();
    await page.locator('#who').fill('Ramesh "Kumar", Traders');
    await page.locator('#addr').fill('Shop 12, "Mangaldas" Bldg\nMumbai 400002');
    await page.locator('#sendOrder').click();
    await page.locator('#closeCart').click();

    // Add product with commas, quotes, and newlines in description & MOQ
    await openUnlockedOwnerPanel(page);
    await page.getByRole('tab', { name: '+ Add Product' }).click();
    await page.locator('#pfName').fill('Curtain "Royal", Silk');
    await page.locator('#pfCategory').fill('Home, "VIP"');
    await page.locator('#pfPrice').fill('1250');
    await page.locator('#pfDesc').fill('Line 1, with comma\nLine 2 with "quotes"');
    await page.locator('#pfMoq').fill('10+ pcs, "bulk"');
    await page.locator('#pfSubmit').click();

    await page.getByRole('tab', { name: 'Settings & Excel' }).click();

    const prodDlPromise = page.waitForEvent('download');
    await page.locator('#exportProductsCsv').click();
    const prodDl = await prodDlPromise;
    const prodCsvBuf = await fs.readFile(await prodDl.path());
    expect(prodCsvBuf.slice(0, 3)).toEqual(Buffer.from([0xef, 0xbb, 0xbf]));
    const prodRows = parseCSV(prodCsvBuf.toString('utf8'));
    const royalRow = prodRows.find(r => r[1] === 'Curtain "Royal", Silk');
    expect(royalRow).toBeTruthy();
    expect(royalRow[2]).toBe('Home, "VIP"');
    expect(royalRow[7]).toBe('Line 1, with comma\nLine 2 with "quotes"');
    expect(royalRow[8]).toBe('10+ pcs, "bulk"');

    const leadsDlPromise = page.waitForEvent('download');
    await page.locator('#exportLeadsCsv').click();
    const leadsDl = await leadsDlPromise;
    const leadsCsvBuf = await fs.readFile(await leadsDl.path());
    expect(leadsCsvBuf.slice(0, 3)).toEqual(Buffer.from([0xef, 0xbb, 0xbf]));
    const leadsRows = parseCSV(leadsCsvBuf.toString('utf8'));
    const orderRow = leadsRows.find(r => r[1] === 'Cart Order');
    expect(orderRow).toBeTruthy();
    expect(orderRow[2]).toContain('Ramesh "Kumar", Traders');
    expect(orderRow[2]).toContain('Shop 12, "Mangaldas" Bldg\nMumbai 400002');

    // Invalid JSON payloads must fail with "Invalid JSON file" without corrupting localStorage
    const beforeProducts = await page.evaluate(() => localStorage.getItem('de_products_v1'));
    const beforeSettings = await page.evaluate(() => localStorage.getItem('de_settings_v1'));

    const badPayloads = [
      ['malformed.json', '{bad json!!!'],
      ['missing.json', '{"hello":"world"}'],
      ['empty-products.json', '{"products":[]}'],
      ['null-element.json', '{"products":[null]}'],
      ['array-settings.json', '{"settings":[1,2,3]}']
    ];

    for (const [name, content] of badPayloads) {
      await page.locator('#importData').setInputFiles({
        name,
        mimeType: 'application/json',
        buffer: Buffer.from(content)
      });
      await expect(page.locator('#toast')).toHaveText('Invalid JSON file');
      expect(await page.evaluate(() => localStorage.getItem('de_products_v1'))).toBe(beforeProducts);
      expect(await page.evaluate(() => localStorage.getItem('de_settings_v1'))).toBe(beforeSettings);
    }

    expect(pageErrors).toEqual([]);
  });

  test('C4. Corrupted localStorage syntax and structurally invalid arrays recover safely', async ({
    page
  }) => {
    const pageErrors = [];
    const consoleErrors = [];
    page.on('pageerror', err => pageErrors.push(String(err)));
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    // Invalid JSON syntax across all keys
    await page.addInitScript(() => {
      localStorage.setItem('de_products_v1', '{broken-json');
      localStorage.setItem('de_cart_v1', '{broken-json');
      localStorage.setItem('de_wish_v1', '{broken-json');
      localStorage.setItem('de_settings_v1', '{broken-json');
      localStorage.setItem('de_leads_v1', '{broken-json');
      localStorage.setItem('de_lang_v1', '{broken-json');
    });
    await page.goto('/');
    await expect(page.locator('.product-card')).toHaveCount(20);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);

    // Valid JSON with structurally invalid entries ([null, 123, {}], null settings, bad cart/wish)
    await page.evaluate(() => {
      localStorage.setItem('de_products_v1', '[null, 123, {}]');
      localStorage.setItem('de_cart_v1', '{"p1": null, "p2": "bad", "p3": {"id": "p3", "qty": 0}}');
      localStorage.setItem('de_wish_v1', '[null, 123]');
      localStorage.setItem('de_settings_v1', 'null');
      localStorage.setItem('de_leads_v1', '[null, 42]');
    });
    await page.reload();
    await expect(page.locator('.product-card')).toHaveCount(20);
    await expect(page.locator('#cartCount')).toHaveText('0');
    await expect(page.locator('#wishCount')).toHaveText('0');
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('C5. Interactive stress across desktop & mobile viewports with zero horizontal overflow or errors', async ({
    page
  }) => {
    const pageErrors = [];
    const consoleErrors = [];
    page.on('pageerror', err => pageErrors.push(String(err)));
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/');
    await expect(page.locator('.product-card').first()).toBeVisible();

    const assertNoOverflow = async () => {
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);
    };

    await assertNoOverflow();

    // Rapid language toggles
    for (let i = 0; i < 10; i++) {
      await page.locator('#langToggle').click();
    }
    await assertNoOverflow();

    // Rapidly cycle drawers, Quick-View, and Owner Panel
    await page.locator('#openWishlist').click();
    await assertNoOverflow();
    await page.locator('#closeWish').click();

    await page.locator('#openCart').click();
    await assertNoOverflow();
    await page.locator('#closeCart').click();

    await page.locator('.product-card .product-title').first().click();
    await assertNoOverflow();
    await page.locator('#closeModal').click();

    await openUnlockedOwnerPanel(page);
    await assertNoOverflow();
    await page.locator('#closeOwner').click();

    // Scroll through DotGrid / StarBorder / Footer and trigger ClickSpark
    await page.locator('#bulkForm').scrollIntoViewIfNeeded();
    await assertNoOverflow();
    const vp = page.viewportSize();
    await page.mouse.click(vp.width / 2, vp.height / 2);
    await page.locator('#stores').scrollIntoViewIfNeeded();
    await assertNoOverflow();
    await page.evaluate(() => window.scrollTo(0, 0));
    await assertNoOverflow();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
