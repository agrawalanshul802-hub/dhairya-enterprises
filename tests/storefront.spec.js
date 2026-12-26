import fs from 'node:fs/promises';
import { expect, test } from '@playwright/test';

async function installBrowserSpies(page) {
  await page.addInitScript(() => {
    window.__openedUrls = [];
    window.__copiedTexts = [];

    window.open = (url, target, features) => {
      window.__openedUrls.push({ url: String(url || ''), target, features });
      return null;
    };

    try {
      Object.defineProperty(navigator, 'share', {
        value: undefined,
        configurable: true
      });
    } catch {
      // Ignore if non-configurable
    }

    const clipboardMock = {
      writeText: async text => {
        window.__copiedTexts.push(String(text || ''));
      },
      readText: async () => window.__copiedTexts[window.__copiedTexts.length - 1] || ''
    };

    try {
      Object.defineProperty(navigator, 'clipboard', {
        value: clipboardMock,
        configurable: true
      });
    } catch {
      if (navigator.clipboard) {
        navigator.clipboard.writeText = clipboardMock.writeText;
      }
    }
  });
}

function getHeaderWishButton(page) {
  return page.locator('header button:has(#wishCount)');
}

function getHeaderCartButton(page) {
  return page.locator('header button:has(#cartCount)');
}

function productCardByName(page, name) {
  return page.locator('.product-card, article').filter({ hasText: name }).first();
}

test.describe('Dhairya Enterprises Storefront E2E', () => {
  test('1. Initial render: zero console/page errors, valid images, React Bits rendered, zero Owner links', async ({ page }) => {
    const consoleErrors = [];
    const pageErrors = [];

    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', err => {
      pageErrors.push(String(err));
    });

    await page.goto('/');
    await expect(productCardByName(page, 'Ready Made Curtain')).toBeVisible();

    // React Bits components rendered cleanly across storefront
    expect(await page.locator('.spotlight-card').count()).toBeGreaterThan(0);
    expect(await page.locator('.glare-hover').count()).toBeGreaterThan(0);
    expect(await page.locator('.star-border').count()).toBeGreaterThan(0);
    expect(await page.locator('.shiny-text').count()).toBeGreaterThan(0);
    expect(await page.locator('.dot-grid').count()).toBeGreaterThan(0);

    // Scroll visible images into view to trigger loading="lazy" and verify naturalWidth > 0
    const imgCount = await page.locator('img').count();
    for (let i = 0; i < imgCount; i++) {
      const img = page.locator('img').nth(i);
      if (await img.isVisible()) {
        await img.scrollIntoViewIfNeeded();
      }
    }
    await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll('img')).filter(img => {
        const rect = img.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      });
      await Promise.all(
        imgs.map(img =>
          img.complete
            ? Promise.resolve()
            : new Promise(resolve => {
                img.addEventListener('load', resolve, { once: true });
                img.addEventListener('error', resolve, { once: true });
                setTimeout(resolve, 3000);
              })
        )
      );
    });

    // Every visible image loaded with naturalWidth > 0
    const brokenImages = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('img'))
        .filter(img => {
          const rect = img.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        })
        .filter(img => !img.complete || img.naturalWidth === 0)
        .map(img => img.alt || img.src.slice(0, 60));
    });
    expect(brokenImages).toEqual([]);

    // Owner Panel must NEVER be linked or exposed in customer-facing UI
    expect(await page.locator('a[href*="#owner"]').count()).toBe(0);
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/Owner Panel|Unlock Owner|Enter PIN/i);

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('2. English <-> Hindi toggle updates <html lang> and visible copy across sections', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('header')).toContainText('ALL');
    await expect(page.locator('header')).toContainText('UNIFORMS');
    await expect(page.getByText('SHOP BY CATEGORY')).toBeVisible();
    await expect(productCardByName(page, 'Ready Made Curtain')).toContainText('Add to cart');

    // Switch to Hindi
    await expect(page.locator('#langToggle')).toHaveText('हिन्दी');
    await page.locator('#langToggle').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
    await expect(page.locator('header')).toContainText('सभी');
    await expect(page.locator('header')).toContainText('यूनिफॉर्म');
    await expect(page.getByText('होम फर्निशिंग कलेक्शन')).toBeVisible();
    await expect(page.getByText('कैटेगरी से चुनें')).toBeVisible();
    await expect(page.locator('.cat-card').first()).toContainText('सभी');
    await expect(productCardByName(page, 'Ready Made Curtain')).toContainText('कार्ट में जोड़ें');

    // Persists across reload
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
    await expect(page.locator('header')).toContainText('सभी');

    // Toggle back to English
    await expect(page.locator('#langToggle')).toHaveText('English');
    await page.locator('#langToggle').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('header')).toContainText('ALL');
  });

  test('3. Hero slider dot navigation & section CTA scroll/filter', async ({ page }) => {
    await page.goto('/');
    const dots = page.locator('.hero-dots button, .slider-dots button, [aria-label*="Slide" i]');
    expect(await dots.count()).toBeGreaterThanOrEqual(3);

    await dots.nth(1).click();
    await expect(page.getByText('Mandap Decor & All Uniforms')).toBeVisible();

    await dots.nth(2).click();
    await expect(page.getByText('Mobiles, Accessories & Repair')).toBeVisible();

    await page.getByRole('button', { name: 'EXPLORE TECH' }).click();
    await expect(productCardByName(page, 'New Mobiles & Accessories')).toBeVisible();
    await expect(productCardByName(page, 'Ready Made Curtain')).toHaveCount(0);
  });

  test('4. Shop by Category cards & nav tab filtering', async ({ page }) => {
    await page.goto('/');

    // Nav tab UNIFORMS filters to Uniforms
    await page.locator('header').getByRole('tab', { name: 'UNIFORMS' }).click();
    await expect(productCardByName(page, 'All Kind of Uniforms')).toBeVisible();
    await expect(productCardByName(page, 'Ready Made Curtain')).toHaveCount(0);

    // Nav tab TECH filters to Krishna Tech
    await page.locator('header').getByRole('tab', { name: 'TECH' }).click();
    await expect(productCardByName(page, 'Mobile Repairing & Recharge')).toBeVisible();
    await expect(productCardByName(page, 'All Kind of Uniforms')).toHaveCount(0);

    // Nav tab ALL restores full catalog
    await page.locator('header').getByRole('tab', { name: 'ALL' }).click();
    await expect(productCardByName(page, 'Ready Made Curtain')).toBeVisible();

    // Category card click filters to Furniture
    await page.locator('.cat-card').filter({ hasText: 'Furniture' }).click();
    await expect(productCardByName(page, 'Sofa & Sofa cum Bed')).toBeVisible();
    await expect(productCardByName(page, 'Ready Made Curtain')).toHaveCount(0);
  });

  test('5. Search (#q), Fixed price only (#pricedOnly), Sort (#sortSelect) & Reset filters', async ({ page }) => {
    await page.goto('/');

    await page.locator('#q').fill('curtain');
    await expect(productCardByName(page, 'Ready Made Curtain')).toBeVisible();
    await expect(productCardByName(page, 'Curtain Fabrics & Blinds')).toBeVisible();
    await expect(productCardByName(page, 'Bedsheet')).toHaveCount(0);

    // Clear search
    await page.locator('#clearSearch').click();
    await expect(page.locator('#q')).toHaveValue('');
    await expect(productCardByName(page, 'Bedsheet')).toBeVisible();

    // Fixed price only filter
    await page.locator('#pricedOnly').check();
    await expect(productCardByName(page, 'Mandap Clothes')).toHaveCount(0);
    await expect(productCardByName(page, 'Doormat')).toBeVisible();

    // Sort price ascending vs descending
    await page.locator('#sortSelect').selectOption('price-asc');
    const firstAsc = await page.locator('.product-card, article').first().innerText();
    expect(firstAsc).toContain('Doormat');

    await page.locator('#sortSelect').selectOption('price-desc');
    const firstDesc = await page.locator('.product-card, article').first().innerText();
    expect(firstDesc).toContain('Bedsheet');

    // Empty state + Reset filters
    await page.locator('#q').fill('nonexistent-xyz-item-999');
    const resetBtn = page.getByRole('button', { name: /Reset filters/i });
    await expect(resetBtn).toBeVisible();
    await resetBtn.click();

    await expect(page.locator('#q')).toHaveValue('');
    await expect(page.locator('#pricedOnly')).not.toBeChecked();
    await expect(productCardByName(page, 'Ready Made Curtain')).toBeVisible();
    await expect(productCardByName(page, 'Mandap Clothes')).toBeVisible();
  });

  test('6. Quick-View modal (?item=p1 & card), variants, Share link, and p2 Add to cart ₹699 parity', async ({ page }) => {
    await installBrowserSpies(page);
    await page.goto('/');

    // Card-level Add to cart on p2 Bedsheet must add Double / Queen ₹699
    const bedsheetCard = productCardByName(page, 'Bedsheet');
    await expect(bedsheetCard).toContainText('699');
    await bedsheetCard.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.locator('#cartCount')).toHaveText('1');

    await getHeaderCartButton(page).click();
    const cartDrawer = page.locator('#cartDrawer');
    await expect(cartDrawer).toBeVisible();
    await expect(cartDrawer).toContainText('Bedsheet');
    await expect(cartDrawer).toContainText('Double / Queen');
    await expect(cartDrawer).toContainText('699');
    await cartDrawer.getByRole('button', { name: /Close|×/i }).first().click();

    // Open Quick-View via p1 Ready Made Curtain card
    await productCardByName(page, 'Ready Made Curtain').locator('img, h3, .product-title').first().click();
    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();
    await expect(modal).toContainText('Ready Made Curtain');
    await expect(modal).toContainText('499');

    // Select 7 ft (Door) -> ₹649
    await modal.getByRole('button', { name: /7 ft \(Door\)/i }).click();
    await expect(modal).toContainText('649');

    // Share Product Link -> ?item=p1
    await modal.getByRole('button', { name: /Share Product Link/i }).click();
    const copied = await page.evaluate(() => window.__copiedTexts);
    expect(copied.some(text => text.includes('?item=p1'))).toBe(true);

    // Add selected variant to Bag
    await modal.getByRole('button', { name: /Add to cart/i }).click();
    await expect(page.locator('#cartCount')).toHaveText('2');

    // Direct ?item=p1 deep link opens Quick-View modal
    await page.goto('/?item=p1');
    const deepModal = page.getByRole('dialog');
    await expect(deepModal).toBeVisible();
    await expect(deepModal).toContainText('Ready Made Curtain');
  });

  test('7. Wishlist drawer (#wishDrawer): toggle, persist across reload, tech Enquire WhatsApp, Remove', async ({ page }) => {
    await installBrowserSpies(page);
    await page.goto('/');

    // Toggle heart on Ready Made Curtain (p1) and Laptop Accessories & Computers (p19)
    await productCardByName(page, 'Ready Made Curtain').locator('.wish-btn, button[aria-label*="wishlist" i], button[title*="wishlist" i]').first().click();
    await productCardByName(page, 'Laptop Accessories & Computers').locator('.wish-btn, button[aria-label*="wishlist" i], button[title*="wishlist" i]').first().click();
    await expect(page.locator('#wishCount')).toHaveText('2');

    // Persists across reload
    await page.reload();
    await expect(page.locator('#wishCount')).toHaveText('2');

    await getHeaderWishButton(page).click();
    const wishDrawer = page.locator('#wishDrawer');
    await expect(wishDrawer).toBeVisible();
    await expect(wishDrawer).toContainText('Ready Made Curtain');
    await expect(wishDrawer).toContainText('Laptop Accessories & Computers');

    // Enquire on tech item routes to Krishna Enterprises WhatsApp (919892331703)
    const techRow = wishDrawer.locator('.drawer-item').filter({ hasText: 'Laptop Accessories & Computers' });
    await techRow.getByRole('button', { name: /Enquire/i }).click();
    const opened = await page.evaluate(() => window.__openedUrls);
    expect(opened.length).toBeGreaterThan(0);
    const lastUrl = opened[opened.length - 1].url;
    expect(lastUrl).toMatch(/^https:\/\/wa\.me\/919892331703\?text=/);
    expect(decodeURIComponent(lastUrl)).toContain('Laptop Accessories & Computers');

    // Remove Ready Made Curtain
    const curtainRow = wishDrawer.locator('.drawer-item').filter({ hasText: 'Ready Made Curtain' });
    await curtainRow.getByRole('button', { name: /Remove/i }).click();
    await expect(page.locator('#wishCount')).toHaveText('1');
    await expect(wishDrawer).not.toContainText('Ready Made Curtain');
  });

  test('8. Bag drawer (#cartDrawer): qty +/-, Copy Order Quote, Place Order on WhatsApp', async ({ page }) => {
    await installBrowserSpies(page);
    await page.goto('/?item=p1');

    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();
    await modal.getByRole('button', { name: /7 ft \(Door\)/i }).click();
    await modal.getByRole('button', { name: /Add to cart/i }).click();

    await getHeaderCartButton(page).click();
    const cartDrawer = page.locator('#cartDrawer');
    await expect(cartDrawer).toBeVisible();
    await expect(cartDrawer).toContainText('Ready Made Curtain');
    await expect(cartDrawer).toContainText('7 ft (Door)');

    // Increase qty to 2 -> total 1298
    await cartDrawer.getByRole('button', { name: /^\+$|increase/i }).first().click();
    await expect(page.locator('#cartCount')).toHaveText('2');
    await expect(cartDrawer).toContainText(/1,?298/);

    // Copy Order Quote
    await cartDrawer.getByRole('button', { name: /Copy Order Quote/i }).click();
    const copied = await page.evaluate(() => window.__copiedTexts);
    const quote = copied[copied.length - 1];
    expect(quote).toContain('Quote — Dhairya Enterprises');
    expect(quote).toContain('Ready Made Curtain (7 ft (Door)) x 2 = Rs 1298');
    expect(quote).toContain('Estimated Total: Rs 1298 + shipping');
    expect(quote).toContain('WhatsApp: +919819363079');

    // Validation blocks checkout when customer name/address missing
    await cartDrawer.getByRole('button', { name: /Place Order on WhatsApp/i }).click();
    await expect(cartDrawer.locator('#msg')).toBeVisible();
    expect(await page.evaluate(() => window.__openedUrls.length)).toBe(0);

    // Fill checkout fields and submit
    const textInputs = cartDrawer.locator('input[type="text"], input:not([type]), textarea');
    await cartDrawer.getByPlaceholder(/name/i).fill('Anshul Test');
    const phoneInput = cartDrawer.getByPlaceholder(/phone|mobile|whatsapp/i);
    if (await phoneInput.count()) {
      await phoneInput.first().fill('9876543210');
    }
    await cartDrawer.locator('textarea, input[placeholder*="address" i]').last().fill('12 MG Road, Mumbai 400001');
    expect(await textInputs.count()).toBeGreaterThan(0);

    await cartDrawer.getByRole('button', { name: /Place Order on WhatsApp/i }).click();
    const opened = await page.evaluate(() => window.__openedUrls);
    expect(opened.length).toBe(1);
    const waUrl = opened[0].url;
    expect(waUrl).toMatch(/^https:\/\/wa\.me\/919819363079\?text=/);
    const decoded = decodeURIComponent(waUrl);
    expect(decoded).toContain('Ready Made Curtain (7 ft (Door)) x 2 = Rs 1298');
    expect(decoded).toContain('Name: Anshul Test');
    expect(decoded).toContain('Address: 12 MG Road, Mumbai 400001');
  });

  test('9. Bulk quote form (#bulkForm) generates WhatsApp bulk enquiry URL', async ({ page }) => {
    await installBrowserSpies(page);
    await page.goto('/');

    await page.locator('#bulkName').fill('Hotel Taj');
    await page.locator('#bulkNeed').fill('50 chef uniforms and 20 curtains');
    await page.locator('#bulkForm button[type="submit"]').click();

    const opened = await page.evaluate(() => window.__openedUrls);
    expect(opened.length).toBe(1);
    const url = opened[0].url;
    expect(url).toMatch(/^https:\/\/wa\.me\/919819363079\?text=/);
    const decoded = decodeURIComponent(url);
    expect(decoded).toContain('Wholesale / Bulk Enquiry');
    expect(decoded).toContain('Hotel Taj');
    expect(decoded).toContain('50 chef uniforms and 20 curtains');
  });

  test('10. Pincode checker (#pinForm): Mumbai 400002, pan-India 110001, invalid 123', async ({ page }) => {
    await page.goto('/');
    const pinForm = page.locator('#pinForm');
    const pinInput = pinForm.locator('input');

    await pinInput.fill('123');
    await pinForm.locator('button[type="submit"]').click();
    await expect(page.getByText('Enter a valid 6-digit Indian pincode.')).toBeVisible();

    await pinInput.fill('400002');
    await pinForm.locator('button[type="submit"]').click();
    await expect(page.getByText('Mumbai (400002): Same / next-day dispatch available.')).toBeVisible();

    await pinInput.fill('110001');
    await pinForm.locator('button[type="submit"]').click();
    await expect(page.getByText('Pincode 110001: Delivery poore India mein (3–6 working days).')).toBeVisible();
  });

  test('11. Hidden #owner panel: PIN gate, CountUp KPIs, add/edit product, CSV/JSON downloads, hash cleanup', async ({ page }) => {
    await installBrowserSpies(page);
    await page.goto('/');

    // Create a lead first so Orders & Leads CSV has data
    await page.locator('#bulkName').fill('Lead Check Co');
    await page.locator('#bulkNeed').fill('100 bedsheets');
    await page.locator('#bulkForm button[type="submit"]').click();

    // Navigate to #owner
    await page.goto('/#owner');
    const ownerDialog = page.getByRole('dialog');
    await expect(ownerDialog).toBeVisible();

    // Wrong PIN rejected
    const pinInput = ownerDialog.locator('input[type="password"], input[placeholder*="PIN" i]').first();
    await pinInput.fill('0000');
    await ownerDialog.getByRole('button', { name: /Unlock|Open|Login|Submit/i }).click();
    await expect(ownerDialog).toContainText('Wrong PIN. Try again.');

    // Correct PIN 1234 unlocks
    await pinInput.fill('1234');
    await ownerDialog.getByRole('button', { name: /Unlock|Open|Login|Submit/i }).click();

    // CountUp KPIs render
    await expect(ownerDialog.locator('.owner-stats')).toBeVisible();
    await expect(ownerDialog.locator('.owner-stats')).toContainText('20');

    // Add a product
    await ownerDialog.getByRole('tab', { name: /\+ Add Product/i }).click();
    await ownerDialog.locator('#pfName').fill('Velvet Stage Drape');
    await ownerDialog.locator('#pfCategory').fill('Events');
    await ownerDialog.locator('#pfSection').selectOption('events');
    await ownerDialog.locator('#pfPrice').fill('999');
    await ownerDialog.locator('#pfSubmit').click();

    // Product appears in Owner Products table
    await expect(ownerDialog).toContainText('Velvet Stage Drape');

    // Edit newly added product price to 1099
    const addedRow = ownerDialog.locator('tr').filter({ hasText: 'Velvet Stage Drape' }).first();
    await addedRow.getByRole('button', { name: /Edit/i }).click();
    await ownerDialog.locator('#pfPrice').fill('1099');
    await ownerDialog.locator('#pfSubmit').click();

    // Switch to Settings & Excel tab and verify downloads
    await ownerDialog.getByRole('tab', { name: /Settings & Excel/i }).click();

    const productsDownloadPromise = page.waitForEvent('download');
    await ownerDialog.getByRole('button', { name: /Export Products \(Excel CSV\)/i }).click();
    const productsDownload = await productsDownloadPromise;
    expect(productsDownload.suggestedFilename()).toBe('dhairya-enterprises-products.csv');
    const productsCsvPath = await productsDownload.path();
    const productsCsvBuf = await fs.readFile(productsCsvPath);
    expect(productsCsvBuf[0]).toBe(0xef);
    expect(productsCsvBuf[1]).toBe(0xbb);
    expect(productsCsvBuf[2]).toBe(0xbf);
    const productsCsvText = productsCsvBuf.toString('utf8');
    expect(productsCsvText).toContain('Product Name');
    expect(productsCsvText).toContain('Velvet Stage Drape');
    expect(productsCsvText).toContain('1099');

    const leadsDownloadPromise = page.waitForEvent('download');
    await ownerDialog.getByRole('button', { name: /Export Orders & Leads \(Excel CSV\)/i }).click();
    const leadsDownload = await leadsDownloadPromise;
    expect(leadsDownload.suggestedFilename()).toBe('dhairya-enterprises-orders-leads.csv');
    const leadsCsvPath = await leadsDownload.path();
    const leadsCsvBuf = await fs.readFile(leadsCsvPath);
    expect(leadsCsvBuf[0]).toBe(0xef);
    expect(leadsCsvBuf[1]).toBe(0xbb);
    expect(leadsCsvBuf[2]).toBe(0xbf);
    expect(leadsCsvBuf.toString('utf8')).toContain('Lead Check Co');

    const jsonDownloadPromise = page.waitForEvent('download');
    await ownerDialog.getByRole('button', { name: /Export JSON/i }).click();
    const jsonDownload = await jsonDownloadPromise;
    expect(jsonDownload.suggestedFilename()).toBe('dhairya-enterprises-catalogue.json');
    const jsonPath = await jsonDownload.path();
    const jsonData = JSON.parse(await fs.readFile(jsonPath, 'utf8'));
    expect(Array.isArray(jsonData.products)).toBe(true);
    expect(jsonData.settings?.brandName).toBe('Dhairya Enterprises');
    expect(jsonData.products.some(p => p.name === 'Velvet Stage Drape' && Number(p.price) === 1099)).toBe(true);

    // Close Owner Panel -> hash cleared, and product change reflects in catalog
    await ownerDialog.getByRole('button', { name: /Close|×/i }).first().click();
    await expect(ownerDialog).toHaveCount(0);
    expect(await page.evaluate(() => window.location.hash)).toBe('');
    await expect(productCardByName(page, 'Velvet Stage Drape')).toContainText(/1,?099/);

    // Re-navigating to #owner re-opens panel
    await page.evaluate(() => {
      window.location.hash = '#owner';
    });
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('12. Responsive layout has zero horizontal overflow and clean bounds', async ({ page }) => {
    await page.goto('/');
    await expect(productCardByName(page, 'Ready Made Curtain')).toBeVisible();

    const overflowInitial = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth
    }));
    expect(overflowInitial.scrollWidth).toBeLessThanOrEqual(overflowInitial.innerWidth);

    // Scroll to #bulk and #stores to verify DotGrid / StarBorder / Footer don't overflow
    await page.locator('#bulkForm').scrollIntoViewIfNeeded();
    const overflowBulk = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth
    }));
    expect(overflowBulk.scrollWidth).toBeLessThanOrEqual(overflowBulk.innerWidth);

    await page.locator('#stores').scrollIntoViewIfNeeded();
    const overflowFooter = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth
    }));
    expect(overflowFooter.scrollWidth).toBeLessThanOrEqual(overflowFooter.innerWidth);
  });
});
