import { expect, test } from '@playwright/test';

const SUPABASE_HOST_PATTERN = /supabase\.co/;

const MOCK_PRODUCTS = [
  {
    id: 'p1',
    name: 'Ready Made Curtain',
    category: 'Home',
    section: 'furnishing',
    price: 499,
    from_price: 0,
    description: 'Premium pleated window and door curtains.',
    moq: 'Bulk rate available on 10+ pcs',
    variants: [
      { label: '5 ft (Window)', price: 499 },
      { label: '7 ft (Door)', price: 649 }
    ],
    variant_label: 'Select size',
    image_url: '/cat-home.jpg',
    extra_images: ['/cat-furniture.jpg', '/hero-home.jpg'],
    img_idx: 0,
    in_stock: true,
    created_at: '2026-01-01T10:00:00Z'
  },
  {
    id: 'p2',
    name: 'Bedsheet',
    category: 'Home',
    section: 'furnishing',
    price: 699,
    from_price: 0,
    description: 'Soft cotton printed bedsheet with pillow covers.',
    moq: 'Retail & wholesale',
    variants: [
      { label: 'Single', price: 499 },
      { label: 'Double / Queen', price: 699 },
      { label: 'King Size', price: 899 }
    ],
    variant_label: 'Select size',
    image_url: '/cat-home.jpg',
    extra_images: [],
    img_idx: 1,
    in_stock: true,
    created_at: '2026-01-02T10:00:00Z'
  },
  {
    id: 'p3',
    name: 'Mandap Clothes',
    category: 'Events',
    section: 'events',
    price: 0,
    from_price: 1200,
    description: 'Mandap drapes and tent decoration fabrics.',
    moq: 'Wholesale rolls available',
    variants: [],
    variant_label: '',
    image_url: '/cat-events.jpg',
    extra_images: [],
    img_idx: 2,
    in_stock: true,
    created_at: '2026-01-03T10:00:00Z'
  },
  {
    id: 'p4',
    name: 'Hotel Chef Uniform',
    category: 'Uniforms',
    section: 'events',
    price: 0,
    from_price: 0,
    description: 'Custom stitched uniforms for staff and hospitality.',
    moq: 'Minimum 10 sets',
    variants: [],
    variant_label: '',
    image_url: '/cat-uniforms.jpg',
    extra_images: [],
    img_idx: 3,
    in_stock: false,
    created_at: '2026-01-04T10:00:00Z'
  },
  {
    id: 'p5',
    name: 'Laptop Accessories & Computers',
    category: 'Computers',
    section: 'tech',
    price: 350,
    from_price: 0,
    description: 'Keyboards, mice, cables, and mobile service counter.',
    moq: 'Counter warranty',
    variants: [],
    variant_label: '',
    image_url: '/cat-computers.jpg',
    extra_images: [],
    img_idx: 4,
    in_stock: true,
    created_at: '2026-01-05T10:00:00Z'
  }
];

const MOCK_SETTINGS = {
  id: 1,
  brand_name: 'Dhairya Enterprises',
  phone: '919819363079',
  tech_phone: '919892331703',
  email: 'dhairyauniform@gmail.com',
  address: 'B-432 Ground Floor, Mangaldas Market, Bldg. No. 6, Mumbai 400002'
};

const MOCK_ORDERS = [
  {
    id: 1042,
    type: 'Cart Order',
    status: 'Confirmed',
    estimated_total: 1198,
    created_at: '2026-03-15T11:30:00Z'
  },
  {
    id: 1043,
    type: 'Bulk Enquiry',
    status: 'Dispatched',
    estimated_total: 4500,
    created_at: '2026-03-18T14:15:00Z'
  }
];

const MOCK_LEADS = [
  {
    id: 1042,
    created_at: '2026-03-15T11:30:00Z',
    type: 'Cart Order',
    customer_name: 'Anshul Test',
    customer_phone: '9876543210',
    address: 'Mangaldas Market, Mumbai 400002',
    estimated_total: 1198,
    status: 'Confirmed',
    message: 'Ready Made Curtain x 2'
  }
];

const MOCK_SESSION = {
  access_token: 'mock-jwt-access-token',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  refresh_token: 'mock-refresh-token',
  user: {
    id: 'owner-user-1',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'dhairyauniform@gmail.com'
  }
};

function createDeferred() {
  let resolve;
  const promise = new Promise(res => {
    resolve = res;
  });
  return { promise, resolve };
}

async function mockSupabase(page, options = {}) {
  const {
    products = MOCK_PRODUCTS,
    settings = MOCK_SETTINGS,
    orders = MOCK_ORDERS,
    leads = MOCK_LEADS,
    authenticated = false,
    productsGate = null,
    trackGate = null,
    authGate = null,
    leadsGate = null
  } = options;

  if (authenticated) {
    const initialSession = authGate
      ? { ...MOCK_SESSION, expires_at: Math.floor(Date.now() / 1000) - 60 }
      : MOCK_SESSION;
    await page.addInitScript(session => {
      localStorage.setItem('de_supabase_auth', JSON.stringify(session));
    }, initialSession);
  }

  await page.route(SUPABASE_HOST_PATTERN, async route => {
    const req = route.request();
    const url = req.url();
    const accept = (req.headers()['accept'] || '').toLowerCase();

    if (url.includes('/auth/v1/')) {
      if (authGate) await authGate;
      if (url.includes('/token')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(MOCK_SESSION)
        });
        return;
      }
      if (url.includes('/user')) {
        await route.fulfill({
          status: authenticated ? 200 : 401,
          contentType: 'application/json',
          body: JSON.stringify(authenticated ? MOCK_SESSION.user : { message: 'Unauthorized' })
        });
        return;
      }
      if (url.includes('/logout')) {
        await route.fulfill({ status: 204, body: '' });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ user: authenticated ? MOCK_SESSION.user : null })
      });
      return;
    }

    if (url.includes('/rest/v1/rpc/track_orders_by_phone')) {
      if (trackGate) await trackGate;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(orders)
      });
      return;
    }

    if (url.includes('/rest/v1/products')) {
      if (productsGate) await productsGate;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(products)
      });
      return;
    }

    if (url.includes('/rest/v1/settings')) {
      const singleObject = accept.includes('application/vnd.pgrst.object+json');
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(singleObject ? settings : [settings])
      });
      return;
    }

    if (url.includes('/rest/v1/orders_leads')) {
      if (req.method() === 'GET') {
        if (leadsGate) await leadsGate;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(leads)
        });
        return;
      }
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify([])
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({})
    });
  });
}

async function assertNoHorizontalOverflow(page, label = 'page') {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth
  }));
  expect(
    metrics.scrollWidth,
    `${label}: scrollWidth (${metrics.scrollWidth}) must be <= innerWidth (${metrics.innerWidth})`
  ).toBeLessThanOrEqual(metrics.innerWidth);
}

async function checkInteractiveTarget(locator, label) {
  await expect(locator, `${label} should be visible`).toBeVisible();
  const box = await locator.boundingBox();
  expect(box, `${label} should have a bounding box`).toBeTruthy();
  const viewportWidth = await locator.page().evaluate(() => window.innerWidth);
  expect(box.width, `${label} width (${box.width}) >= 44px`).toBeGreaterThanOrEqual(43.5);
  expect(box.height, `${label} height (${box.height}) >= 44px`).toBeGreaterThanOrEqual(43.5);
  expect(box.x, `${label} left (${box.x}) >= 0`).toBeGreaterThanOrEqual(-0.5);
  expect(box.x + box.width, `${label} right (${box.x + box.width}) <= ${viewportWidth}`).toBeLessThanOrEqual(
    viewportWidth + 0.5
  );
  return box;
}

function boxesOverlap(a, b, tolerance = 1) {
  return !(
    a.x + a.width <= b.x + tolerance ||
    b.x + b.width <= a.x + tolerance ||
    a.y + a.height <= b.y + tolerance ||
    b.y + b.height <= a.y + tolerance
  );
}

function parseRgb(colorStr) {
  const m = String(colorStr || '').match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (!m) return null;
  return {
    r: Number(m[1]),
    g: Number(m[2]),
    b: Number(m[3]),
    a: m[4] === undefined ? 1 : Number(m[4])
  };
}

function relativeLuminance({ r, g, b }) {
  const toLinear = v => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fgStr, bgStr) {
  const fg = parseRgb(fgStr);
  const bg = parseRgb(bgStr);
  if (!fg || !bg) return 0;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// ============================================================================
// 1. Mobile Responsiveness & Zero Horizontal Overflow (360px, 390px, 430px)
// ============================================================================
test.describe('1. Mobile Responsiveness & Zero Horizontal Overflow', () => {
  const MOBILE_VIEWPORTS = [
    { name: '360x800', width: 360, height: 800 },
    { name: '390x844', width: 390, height: 844 },
    { name: '430x932', width: 430, height: 932 }
  ];

  for (const vp of MOBILE_VIEWPORTS) {
    test(`Zero horizontal overflow across /, overlays, /track, and /owner at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await mockSupabase(page, { authenticated: false });

      // Storefront /
      await page.goto('/');
      await expect(page.locator('.product-card').first()).toBeVisible();
      await assertNoHorizontalOverflow(page, `/ initial @ ${vp.name}`);

      // Scroll through sections
      for (const selector of ['.value-bar', '#categories', '#catalog', '#bulk', '#stores']) {
        await page.locator(selector).scrollIntoViewIfNeeded();
        await assertNoHorizontalOverflow(page, `/ scrolled ${selector} @ ${vp.name}`);
      }

      // Search typed -> clear button visible
      await page.locator('#q').scrollIntoViewIfNeeded();
      await page.locator('#q').fill('Curtain');
      await expect(page.locator('#clearSearch')).toBeVisible();
      await assertNoHorizontalOverflow(page, `/ search active @ ${vp.name}`);
      await page.locator('#clearSearch').click();

      // Custom sort dropdown open
      await page.locator('#sortSelect').scrollIntoViewIfNeeded();
      await page.locator('#sortSelect').click();
      const sortMenu = page.locator('.sort-dd-menu');
      await expect(sortMenu).toBeVisible();
      const sortBox = await sortMenu.boundingBox();
      expect(sortBox.x).toBeGreaterThanOrEqual(0);
      expect(sortBox.x + sortBox.width).toBeLessThanOrEqual(vp.width + 0.5);
      await assertNoHorizontalOverflow(page, `/ sort dropdown open @ ${vp.name}`);
      await page.keyboard.press('Escape');

      // Quick-View modal (#productModal) with multi-photo thumbnails & variants
      const firstCard = page.locator('.product-card').filter({ hasText: 'Ready Made Curtain' }).first();
      await firstCard.locator('.product-title').click();
      const modal = page.locator('#productModal');
      await expect(modal).toBeVisible();
      await assertNoHorizontalOverflow(page, `/ quick-view modal open @ ${vp.name}`);
      await page.locator('#modalAddBtn').click();

      // Wishlist drawer (#wishDrawer)
      await firstCard.locator('.wish-btn').click();
      await page.locator('#openWishlist').click();
      await expect(page.locator('#wishDrawer')).toHaveClass(/open/);
      await assertNoHorizontalOverflow(page, `/ wishlist drawer open @ ${vp.name}`);
      await page.locator('#closeWish').click();

      // Bag drawer (#cartDrawer)
      await page.locator('#openCart').click();
      await expect(page.locator('#cartDrawer')).toHaveClass(/open/);
      await assertNoHorizontalOverflow(page, `/ bag drawer open @ ${vp.name}`);
      await page.locator('#closeCart').click();

      // /track initial + populated states
      await page.goto('/track');
      await expect(page.locator('#trackPhone')).toBeVisible();
      await assertNoHorizontalOverflow(page, `/track initial @ ${vp.name}`);
      await page.locator('#trackPhone').fill('9876543210');
      await page.getByRole('button', { name: /Track Status/i }).click();
      await expect(page.getByText(/Order #1042/)).toBeVisible();
      await assertNoHorizontalOverflow(page, `/track populated @ ${vp.name}`);

      // /owner login screen
      await page.goto('/owner');
      await expect(page.locator('#admEmail')).toBeVisible();
      await assertNoHorizontalOverflow(page, `/owner login @ ${vp.name}`);
    });
  }

  test('Authenticated /owner tabs have zero horizontal overflow on 360x800 and 390x844', async ({ page }) => {
    for (const vp of [
      { width: 360, height: 800 },
      { width: 390, height: 844 }
    ]) {
      await page.setViewportSize(vp);
      await mockSupabase(page, { authenticated: true });
      await page.goto('/owner');
      await expect(page.locator('.adm-shell')).toBeVisible();
      await assertNoHorizontalOverflow(page, `/owner products tab @ ${vp.width}`);

      await page.locator('.adm-nav-btn', { hasText: 'Add Product' }).click();
      await assertNoHorizontalOverflow(page, `/owner add tab @ ${vp.width}`);

      await page.locator('.adm-nav-btn', { hasText: 'Orders' }).click();
      await expect(page.locator('.adm-lead-card').first()).toBeVisible();
      await assertNoHorizontalOverflow(page, `/owner leads tab @ ${vp.width}`);

      await page.locator('.adm-nav-btn', { hasText: 'Settings' }).click();
      await assertNoHorizontalOverflow(page, `/owner settings tab @ ${vp.width}`);
    }
  });
});

// ============================================================================
// 2. Mobile Touch Targets (>= 44x44), Non-Clipping, Safe-Area & Trust/Footer
// ============================================================================
test.describe('2. Mobile Touch Targets, Non-Overlap, Safe-Area & Trust/Footer Alignment', () => {
  for (const vp of [
    { width: 360, height: 800 },
    { width: 390, height: 844 }
  ]) {
    test(`Interactive mobile controls meet >=44x44px, stay unclipped & non-overlapping @ ${vp.width}px`, async ({
      page
    }) => {
      await page.setViewportSize(vp);
      await mockSupabase(page, { authenticated: false });
      await page.goto('/');
      await expect(page.locator('.product-card').first()).toBeVisible();

      // Viewport-fit meta
      const vpMeta = await page.locator('meta[name="viewport"]').getAttribute('content');
      expect(vpMeta).toContain('viewport-fit=cover');

      // Header controls
      await checkInteractiveTarget(page.locator('#langToggle'), 'header #langToggle');
      await checkInteractiveTarget(page.locator('#themeToggle'), 'header #themeToggle');
      await checkInteractiveTarget(page.locator('#openWishlist'), 'header #openWishlist');
      await checkInteractiveTarget(page.locator('#openCart'), 'header #openCart');

      const tabCount = await page.locator('.nav-tab').count();
      expect(tabCount).toBeGreaterThanOrEqual(5);
      for (let i = 0; i < tabCount; i++) {
        await checkInteractiveTarget(page.locator('.nav-tab').nth(i), `.nav-tab[${i}]`);
      }

      // Search clear button
      await page.locator('#q').fill('Curtain');
      await checkInteractiveTarget(page.locator('#clearSearch'), '#clearSearch');
      await page.locator('#clearSearch').click();

      // Hero slider dots must be >=44x44 and NOT overlap active slide CTA buttons
      const dots = page.locator('.s-dot');
      const dotCount = await dots.count();
      expect(dotCount).toBe(3);
      await dots.first().click();
      const firstSlideCta = page.locator('.hero-slide').first().locator('.slide-actions .btn').first();
      await expect
        .poll(async () => (await firstSlideCta.boundingBox())?.x ?? -1)
        .toBeGreaterThanOrEqual(0);
      const ctaBox = await checkInteractiveTarget(firstSlideCta, 'hero slide primary CTA');
      for (let i = 0; i < dotCount; i++) {
        const dotBox = await checkInteractiveTarget(dots.nth(i), `.s-dot[${i}]`);
        expect(boxesOverlap(dotBox, ctaBox), `.s-dot[${i}] must not overlap hero CTA`).toBe(false);
      }

      // Product card wishlist button vs out-of-stock badge non-overlap + card action button
      const oosCard = page.locator('.product-card').filter({ hasText: 'Hotel Chef Uniform' }).first();
      await oosCard.scrollIntoViewIfNeeded();
      const wishBox = await checkInteractiveTarget(oosCard.locator('.wish-btn'), 'card .wish-btn');
      const badgeBox = await oosCard.locator('.stock-badge').boundingBox();
      expect(badgeBox).toBeTruthy();
      expect(boxesOverlap(wishBox, badgeBox), '.wish-btn must not overlap .stock-badge').toBe(false);
      await checkInteractiveTarget(oosCard.locator('.card-action .btn'), 'card action .btn');

      // Catalog filter toggle & Sort dropdown
      await checkInteractiveTarget(page.locator('.filter-toggle'), '.filter-toggle');
      await checkInteractiveTarget(page.locator('#sortSelect'), '#sortSelect');
      await page.locator('#sortSelect').click();
      const optCount = await page.locator('.sort-dd-opt').count();
      for (let i = 0; i < optCount; i++) {
        await checkInteractiveTarget(page.locator('.sort-dd-opt').nth(i), `.sort-dd-opt[${i}]`);
      }
      await page.keyboard.press('Escape');

      // Quick-View modal controls
      const curtainCard = page.locator('.product-card').filter({ hasText: 'Ready Made Curtain' }).first();
      await curtainCard.locator('.product-title').click();
      await expect(page.locator('#productModal')).toBeVisible();
      await checkInteractiveTarget(page.locator('#closeModal'), '#closeModal');
      await checkInteractiveTarget(page.locator('#qvShare'), '#qvShare');
      await checkInteractiveTarget(page.locator('#modalAddBtn'), '#modalAddBtn');
      await checkInteractiveTarget(page.locator('#variantOptions .variant-btn').first(), '.variant-btn');
      await page.locator('#modalAddBtn').click();

      // Cart drawer controls
      await page.locator('#openCart').click();
      await expect(page.locator('#cartDrawer')).toHaveClass(/open/);
      await checkInteractiveTarget(page.locator('#closeCart'), '#closeCart');
      await checkInteractiveTarget(page.locator('#cartDrawer .qty-btn').first(), 'cart .qty-btn');
      await checkInteractiveTarget(page.locator('#cartDrawer .remove-link').first(), 'cart .remove-link');
      await checkInteractiveTarget(page.locator('#sendOrder'), '#sendOrder');
      await checkInteractiveTarget(page.locator('#copyQuote'), '#copyQuote');
      await page.locator('#closeCart').click();

      // Wishlist drawer controls
      await curtainCard.locator('.wish-btn').click();
      await page.locator('#openWishlist').click();
      await expect(page.locator('#wishDrawer')).toHaveClass(/open/);
      await checkInteractiveTarget(page.locator('#closeWish'), '#closeWish');
      await checkInteractiveTarget(page.locator('#wishDrawer .remove-link').first(), 'wish .remove-link');
      await page.locator('#closeWish').click();

      // Scroll to bottom and verify FAB does not occlude footer bottom link
      await page.locator('.site-footer').scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      const fabBox = await checkInteractiveTarget(page.locator('.wa-fab'), '.wa-fab');
      const backTopBox = await checkInteractiveTarget(
        page.locator('.footer-bottom a'),
        'footer back-to-top link'
      );
      expect(boxesOverlap(fabBox, backTopBox), '.wa-fab must not occlude footer bottom link').toBe(false);

      // /track controls
      await page.goto('/track');
      const trackVp = await page.locator('meta[name="viewport"]').getAttribute('content');
      expect(trackVp).toContain('viewport-fit=cover');
      await checkInteractiveTarget(page.locator('#themeToggle'), '/track #themeToggle');
      await checkInteractiveTarget(page.locator('#trackPhone'), '/track #trackPhone');
      await checkInteractiveTarget(page.getByRole('button', { name: /Track Status/i }), '/track submit');
      await checkInteractiveTarget(page.getByRole('link', { name: /Back to Shop/i }), '/track Back to Shop');

      // /owner controls
      await page.goto('/owner');
      const ownerVp = await page.locator('meta[name="viewport"]').getAttribute('content');
      expect(ownerVp).toContain('viewport-fit=cover');
      await checkInteractiveTarget(page.locator('#themeToggle'), '/owner #themeToggle');
      await checkInteractiveTarget(page.locator('#admEmail'), '/owner #admEmail');
      await checkInteractiveTarget(page.locator('#admPass'), '/owner #admPass');
      await checkInteractiveTarget(page.getByRole('button', { name: /Sign In/i }), '/owner Sign In');
    });
  }

  test('Trust strip & Footer (with Mon–Sat store hours) align cleanly on desktop (1440x900) and mobile (390x844, 360x800)', async ({
    page
  }) => {
    for (const vp of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
      { width: 360, height: 800 }
    ]) {
      await page.setViewportSize(vp);
      await mockSupabase(page, { authenticated: false });
      await page.goto('/');

      // ValueStrip alignment
      const valueBar = page.locator('.value-bar');
      await valueBar.scrollIntoViewIfNeeded();
      await expect(valueBar).toBeVisible();
      const vItems = page.locator('.value-bar .v-item');
      expect(await vItems.count()).toBe(3);
      const vBoxes = await vItems.evaluateAll(els => els.map(el => el.getBoundingClientRect().toJSON()));
      for (const box of vBoxes) {
        expect(box).toBeTruthy();
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(vp.width + 0.5);
      }
      for (let i = 0; i < vBoxes.length - 1; i++) {
        expect(boxesOverlap(vBoxes[i], vBoxes[i + 1]), `v-item[${i}] & [${i + 1}] must not overlap`).toBe(false);
      }

      // Footer alignment & Mon-Sat store hours
      const footer = page.locator('#stores');
      await footer.scrollIntoViewIfNeeded();
      await expect(footer).toBeVisible();
      await expect(footer).toContainText(/Mon–Sat|Mon-Sat/i);
      await expect(footer).toContainText(/10:30/);
      await assertNoHorizontalOverflow(page, `footer @ ${vp.width}x${vp.height}`);

      const cols = footer.locator('.footer-col');
      const colCount = await cols.count();
      expect(colCount).toBe(3);
      const colBoxes = [];
      for (let i = 0; i < colCount; i++) {
        const box = await cols.nth(i).boundingBox();
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(vp.width + 0.5);
        colBoxes.push(box);
      }
      for (let i = 0; i < colBoxes.length - 1; i++) {
        expect(boxesOverlap(colBoxes[i], colBoxes[i + 1]), `footer-col[${i}] & [${i + 1}] must not overlap`).toBe(
          false
        );
      }
    }
  });
});

// ============================================================================
// 3. Warm Editorial Light & Dark Theme (FOUC-Free, Persistence, Contrast, Logo)
// ============================================================================
test.describe('3. Warm Editorial Light & Dark Theme (FOUC-Free)', () => {
  for (const route of ['/', '/track', '/owner']) {
    test(`${route}: applies stored dark theme before first paint (FOUC-free) and honors prefers-color-scheme`, async ({
      page
    }) => {
      await mockSupabase(page, { authenticated: false });

      // 1) Stored 'dark' in localStorage -> immediate dark before DOMContentLoaded, zero light->dark mutation
      await page.addInitScript(() => {
        localStorage.setItem('de_theme_v1', 'dark');
        window.__themeMutations = [];
        window.__initialAttr = document.documentElement.getAttribute('data-theme');
        const observer = new MutationObserver(() => {
          window.__themeMutations.push(document.documentElement.getAttribute('data-theme'));
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      });

      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const themeAtDomLoaded = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
      expect(themeAtDomLoaded).toBe('dark');
      await page.waitForLoadState('networkidle');
      const mutations = await page.evaluate(() => window.__themeMutations);
      expect(mutations.includes('light')).toBe(false);

      // 2) Clear localStorage and emulate prefers-color-scheme: dark
      await page.addInitScript(() => {
        localStorage.removeItem('de_theme_v1');
      });
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme'))).toBe('dark');
    });

    test(`${route}: toggle updates data-theme, aria-pressed, persists across reload, keeps contrast & logo visibility`, async ({
      page
    }) => {
      await mockSupabase(page, { authenticated: false });
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto(route);

      const toggle = page.locator('#themeToggle');
      await expect(toggle).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');

      // Switch to dark
      await toggle.click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      expect(await page.evaluate(() => localStorage.getItem('de_theme_v1'))).toBe('dark');

      // Reload preserves dark theme
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await expect(page.locator('#themeToggle')).toHaveAttribute('aria-pressed', 'true');

      // Readable foreground/background contrast in dark mode
      const darkStyleCheck = await page.evaluate(() => {
        const bodyStyle = getComputedStyle(document.body);
        const btn = document.querySelector('.btn-pink, .btn-dark, .adm-btn-primary');
        const btnStyle = btn ? getComputedStyle(btn) : null;
        return {
          bodyColor: bodyStyle.color,
          bodyBg: bodyStyle.backgroundColor,
          btnColor: btnStyle?.color || '',
          btnBg: btnStyle?.backgroundColor || ''
        };
      });

      const bodyBgRgb = parseRgb(darkStyleCheck.bodyBg);
      expect(bodyBgRgb.r).toBeLessThan(45);
      expect(bodyBgRgb.g).toBeLessThan(40);
      expect(bodyBgRgb.b).toBeLessThan(40);
      expect(contrastRatio(darkStyleCheck.bodyColor, darkStyleCheck.bodyBg)).toBeGreaterThanOrEqual(7);
      if (darkStyleCheck.btnColor && darkStyleCheck.btnBg) {
        expect(contrastRatio(darkStyleCheck.btnColor, darkStyleCheck.btnBg)).toBeGreaterThanOrEqual(4.5);
      }

      // Header/brand logo visible in dark mode with non-multiply blend & bright medallion backing
      const logoImg = page.locator('img[src*="logo-de.jpg"]').first();
      await expect(logoImg).toBeVisible();
      await expect.poll(() => logoImg.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
      const logoInfo = await logoImg.evaluate(img => {
        const style = getComputedStyle(img);
        const rect = img.getBoundingClientRect();
        return {
          complete: img.complete,
          naturalWidth: img.naturalWidth,
          width: rect.width,
          height: rect.height,
          mixBlendMode: style.mixBlendMode,
          backgroundColor: style.backgroundColor
        };
      });
      expect(logoInfo.complete).toBe(true);
      expect(logoInfo.naturalWidth).toBeGreaterThan(0);
      expect(logoInfo.width).toBeGreaterThan(20);
      expect(logoInfo.height).toBeGreaterThan(20);
      expect(logoInfo.mixBlendMode).not.toBe('multiply');
      const logoBgRgb = parseRgb(logoInfo.backgroundColor);
      expect(logoBgRgb && logoBgRgb.a > 0 && logoBgRgb.r > 200).toBe(true);

      // Toggle back to light
      await page.locator('#themeToggle').click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      expect(await page.evaluate(() => localStorage.getItem('de_theme_v1'))).toBe('light');
    });
  }

  test('Handles corrupted de_theme_v1 values and repeated toggling when localStorage throws SecurityError', async ({
    page
  }) => {
    await mockSupabase(page, { authenticated: false });
    await page.emulateMedia({ colorScheme: 'light' });

    // Corrupted stored value falls back cleanly without leaving data-theme="invalid"
    await page.addInitScript(() => {
      try {
        localStorage.setItem('de_theme_v1', 'invalid');
      } catch {}
    });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // Restricted localStorage (SecurityError on getItem/setItem): repeated toggling must still flip back and forth
    await page.addInitScript(() => {
      const blocked = {
        getItem() {
          throw new DOMException('Blocked', 'SecurityError');
        },
        setItem() {
          throw new DOMException('Blocked', 'SecurityError');
        },
        removeItem() {
          throw new DOMException('Blocked', 'SecurityError');
        },
        clear() {},
        key() {
          return null;
        },
        length: 0
      };
      try {
        Object.defineProperty(window, 'localStorage', { value: blocked, configurable: true });
      } catch {}
    });

    await page.goto('/');
    const toggle = page.locator('#themeToggle');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });
});

// ============================================================================
// 4. Loading Skeletons (Delayed Supabase Responses)
// ============================================================================
test.describe('4. Loading Skeletons', () => {
  test('Storefront (/) renders .skeleton-card while Supabase products load, then resolves to products', async ({
    page
  }) => {
    const productsGate = createDeferred();
    await mockSupabase(page, { productsGate: productsGate.promise });

    try {
      await page.goto('/');
      const skeletons = page.locator('.skeleton-card');
      await expect(skeletons.first()).toBeVisible();
      await expect(page.locator('.product-grid [aria-busy="true"]').first()).toBeVisible();
      await expect(page.locator('.empty-state')).toHaveCount(0);
    } finally {
      productsGate.resolve();
    }

    await expect(page.locator('.skeleton-card')).toHaveCount(0);
    await expect(page.locator('.product-card').first()).toBeVisible();
  });

  test('Track Order (/track) renders .track-skeleton-card while RPC is pending, then renders orders', async ({
    page
  }) => {
    const trackGate = createDeferred();
    await mockSupabase(page, { trackGate: trackGate.promise });

    await page.goto('/track');
    await page.locator('#trackPhone').fill('9876543210');

    try {
      await page.getByRole('button', { name: /Track Status/i }).click();
      await expect(page.locator('.track-skeleton-card').first()).toBeVisible();
      await expect(page.locator('[aria-busy="true"]').first()).toBeVisible();
    } finally {
      trackGate.resolve();
    }

    await expect(page.locator('.track-skeleton-card')).toHaveCount(0);
    await expect(page.getByText(/Order #1042/)).toBeVisible();
  });

  test('Owner Admin (/owner) renders .adm-skeleton-card during auth check and .adm-skeleton-row / .adm-skeleton-lead during fetch', async ({
    page
  }) => {
    const authGate = createDeferred();
    const productsGate = createDeferred();
    const leadsGate = createDeferred();

    await mockSupabase(page, {
      authenticated: true,
      authGate: authGate.promise,
      productsGate: productsGate.promise,
      leadsGate: leadsGate.promise
    });

    try {
      await page.goto('/owner');
      await expect(page.locator('.adm-skeleton-card').first()).toBeVisible();
    } finally {
      authGate.resolve();
    }

    try {
      await expect(page.locator('.adm-shell')).toBeVisible();
      await expect(page.locator('.adm-skeleton-row').first()).toBeVisible();
    } finally {
      productsGate.resolve();
    }

    await expect(page.locator('.adm-skeleton-row')).toHaveCount(0);
    await expect(page.locator('.adm-table tbody tr', { hasText: 'Ready Made Curtain' })).toBeVisible();

    try {
      await page.locator('.adm-nav-btn', { hasText: 'Orders' }).click();
      await expect(page.locator('.adm-skeleton-lead').first()).toBeVisible();
    } finally {
      leadsGate.resolve();
    }

    await expect(page.locator('.adm-skeleton-lead')).toHaveCount(0);
    await expect(page.locator('.adm-lead-card').first()).toBeVisible();
  });
});

// ============================================================================
// 5. Accessibility (aria-labels, :focus-visible Rings, Inert Closed Drawers)
// ============================================================================
test.describe('5. Accessibility (aria-labels, :focus-visible Rings & Inert Drawers)', () => {
  test('Interactive controls across /, /track, and /owner have accessible labels and inert closed drawers', async ({
    page
  }) => {
    await mockSupabase(page, { authenticated: false });
    await page.goto('/');
    await expect(page.locator('.product-card').first()).toBeVisible();

    // Closed drawers must be inert
    expect(await page.locator('#cartDrawer').evaluate(el => el.inert === true)).toBe(true);
    expect(await page.locator('#wishDrawer').evaluate(el => el.inert === true)).toBe(true);

    // Key aria-labels on /
    for (const selector of ['#themeToggle', '#langToggle', '#openWishlist', '#openCart', '#bulkName', '#bulkNeed']) {
      const label = await page.locator(selector).getAttribute('aria-label');
      expect(label && label.trim().length > 0, `${selector} should have non-empty aria-label`).toBe(true);
    }

    await page.locator('#q').fill('Curtain');
    expect((await page.locator('#clearSearch').getAttribute('aria-label'))?.trim()).toBeTruthy();
    await page.locator('#clearSearch').click();

    // Modal close aria-label
    await page.locator('.product-card .product-title').first().click();
    await expect(page.locator('#productModal')).toBeVisible();
    expect((await page.locator('#closeModal').getAttribute('aria-label'))?.trim()).toBeTruthy();
    await page.locator('#closeModal').click();

    // Cart drawer inputs & close aria-labels
    await page.locator('#openCart').click();
    expect(await page.locator('#cartDrawer').evaluate(el => el.inert === true)).toBe(false);
    for (const selector of ['#closeCart', '#who', '#cphone', '#addr']) {
      const label = await page.locator(selector).getAttribute('aria-label');
      expect(label && label.trim().length > 0, `${selector} should have non-empty aria-label`).toBe(true);
    }
    await page.locator('#closeCart').click();

    // Wishlist close aria-label
    await page.locator('#openWishlist').click();
    expect((await page.locator('#closeWish').getAttribute('aria-label'))?.trim()).toBeTruthy();
    await page.locator('#closeWish').click();

    // /track accessible labels
    await page.goto('/track');
    expect((await page.locator('#themeToggle').getAttribute('aria-label'))?.trim()).toBeTruthy();
    const trackPhoneName = await page.locator('#trackPhone').evaluate(
      el => el.getAttribute('aria-label') || el.labels?.[0]?.textContent?.trim() || ''
    );
    expect(trackPhoneName.length).toBeGreaterThan(0);

    // /owner accessible labels
    await page.goto('/owner');
    expect((await page.locator('#themeToggle').getAttribute('aria-label'))?.trim()).toBeTruthy();
    for (const selector of ['#admEmail', '#admPass']) {
      const accName = await page.locator(selector).evaluate(
        el => el.getAttribute('aria-label') || el.labels?.[0]?.textContent?.trim() || ''
      );
      expect(accName.length, `${selector} should have accessible label`).toBeGreaterThan(0);
    }
  });

  test('Keyboard Tab navigation triggers visible :focus-visible rings and skips inert drawers', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await mockSupabase(page, { authenticated: false });
    await page.goto('/');
    await expect(page.locator('.product-card').first()).toBeVisible();

    let focusVisibleCount = 0;
    let landedInClosedDrawer = false;

    for (let i = 0; i < 24; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const style = getComputedStyle(el);
        const insideClosedDrawer = Boolean(
          el.closest('#cartDrawer:not(.open), #wishDrawer:not(.open)')
        );
        const matchesFocusVisible = el.matches(':focus-visible');
        const hasOutline = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 1.5;
        const hasShadow = style.boxShadow && style.boxShadow !== 'none';
        return {
          tag: el.tagName,
          id: el.id,
          insideClosedDrawer,
          matchesFocusVisible,
          hasVisualRing: hasOutline || hasShadow
        };
      });

      if (!info) continue;
      if (info.insideClosedDrawer) landedInClosedDrawer = true;
      if (info.matchesFocusVisible) {
        expect(
          info.hasVisualRing,
          `Focused element ${info.tag}#${info.id} matching :focus-visible must show outline or boxShadow`
        ).toBe(true);
        focusVisibleCount++;
      }
    }

    expect(landedInClosedDrawer).toBe(false);
    expect(focusVisibleCount).toBeGreaterThanOrEqual(8);
  });
});
