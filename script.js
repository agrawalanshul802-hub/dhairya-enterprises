// Default store settings (editable inside Owner Panel)
const DEFAULT_SETTINGS = {
  brandName: 'Dhairya Enterprises',
  phone: '919819363079',
  techPhone: '919892331703',
  email: 'dhairyauniform@gmail.com',
  address: 'B-432 Ground Floor, Mangaldas Market, Bldg. No. 6, Mumbai 400002',
  pin: '1234'
};

// Default catalogue based on Dhairya Enterprises banners & flyers
const DEFAULT_PRODUCTS = [
  {
    id: 'p1', section: 'furnishing', category: 'Home', name: 'Ready Made Curtain',
    price: 499, fromPrice: 0, imgIdx: 0, inStock: true,
    desc: 'Ready-to-hang window and door curtains available in multiple prints and lengths.',
    variantLabel: 'Select length',
    variants: [
      { label: '5 ft (Window)', price: 499 },
      { label: '7 ft (Door)', price: 649 },
      { label: '9 ft (Long door)', price: 849 }
    ],
    moq: 'Wholesale rate available on 10+ pieces. Delivery all over India.'
  },
  {
    id: 'p2', section: 'furnishing', category: 'Home', name: 'Bedsheet',
    price: 699, fromPrice: 0, imgIdx: 1, inStock: true,
    desc: 'Soft breathable cotton-blend bedsheets with matching pillow covers.',
    variantLabel: 'Select size',
    variants: [
      { label: 'Single', price: 499 },
      { label: 'Double / Queen', price: 699 },
      { label: 'King Size', price: 899 }
    ],
    moq: 'Special pricing for hotels, PGs & bulk orders.'
  },
  {
    id: 'p3', section: 'furnishing', category: 'Home', name: 'Bedcover',
    price: 0, fromPrice: 799, imgIdx: 1, inStock: true,
    desc: 'Quilted & decorative bedcovers for everyday elegance and festive gifting.',
    moq: 'Multiple colours available — enquire on WhatsApp for latest designs.'
  },
  {
    id: 'p4', section: 'furnishing', category: 'Home', name: 'Cushion Cover',
    price: 199, fromPrice: 0, imgIdx: 2, inStock: true,
    desc: 'Decorative cushion covers with smooth zipper finish for living rooms and sofas.',
    variantLabel: 'Select size',
    variants: [
      { label: '16 × 16 in', price: 199 },
      { label: '18 × 18 in', price: 249 }
    ],
    moq: 'Sets of 5 & wholesale bundles available on WhatsApp.'
  },
  {
    id: 'p5', section: 'furnishing', category: 'Home', name: 'Doormat',
    price: 149, fromPrice: 0, imgIdx: 3, inStock: true,
    desc: 'Durable anti-slip entrance doormats suited for homes, shops and offices.',
    variantLabel: 'Select pack',
    variants: [
      { label: 'Single piece', price: 149 },
      { label: 'Pack of 2', price: 279 }
    ],
    moq: 'Wholesale cartons available for retailers.'
  },
  {
    id: 'p6', section: 'furnishing', category: 'Home', name: 'Bathmat',
    price: 249, fromPrice: 0, imgIdx: 4, inStock: true,
    desc: 'Quick-dry absorbent bathroom mats with comfortable soft texture.',
    variantLabel: 'Select size',
    variants: [
      { label: 'Standard', price: 249 },
      { label: 'Large', price: 349 }
    ],
    moq: 'Ask on WhatsApp for hotel & bulk quantities.'
  },
  {
    id: 'p7', section: 'furnishing', category: 'Furniture', name: 'Sofa & Sofa cum Bed',
    price: 0, fromPrice: 0, imgIdx: 5, inStock: true,
    desc: 'Custom-built sofas and space-saving sofa cum beds with choice of fabric.',
    variantLabel: 'Type',
    variants: [{ label: '3-Seater' }, { label: 'Sofa cum Bed' }, { label: 'L-Shape' }],
    moq: 'Price depends on size and fabric — request a WhatsApp quote.'
  },
  {
    id: 'p8', section: 'furnishing', category: 'Furniture', name: 'Sofa Repairing',
    price: 0, fromPrice: 0, imgIdx: 6, inStock: true,
    desc: 'Complete re-upholstery, foam replacement and fabric refresh for old sofas.',
    moq: 'Send a photo of your sofa on WhatsApp for an instant estimate.'
  },
  {
    id: 'p9', section: 'furnishing', category: 'Home', name: 'Curtain Fabrics & Blinds',
    price: 0, fromPrice: 0, imgIdx: 7, inStock: true,
    desc: 'Cut-to-length curtain fabrics, wooden, roller & zebra blinds for homes and offices.',
    moq: 'Custom measurements supported — enquire on WhatsApp.'
  },
  {
    id: 'p10', section: 'furnishing', category: 'Furniture', name: 'Mattresses',
    price: 0, fromPrice: 0, imgIdx: 8, inStock: true,
    desc: 'Orthopedic, foam and coir mattresses in single, double and custom sizes.',
    moq: 'Pan-India & Mumbai delivery arranged.'
  },
  {
    id: 'p11', section: 'furnishing', category: 'Furniture', name: 'Cotton Mattresses',
    price: 0, fromPrice: 0, imgIdx: 8, inStock: true,
    desc: 'Traditional soft cotton mattresses (gaddi) ideal for homes, hostels and events.',
    moq: 'Wholesale bulk orders welcome.'
  },
  {
    id: 'p12', section: 'furnishing', category: 'Home', name: 'Carpet',
    price: 0, fromPrice: 0, imgIdx: 9, inStock: true,
    desc: 'Room carpets, hall runners and festive flooring mats in varied patterns.',
    moq: 'Per sq. ft. & roll rates available for events and bulk buyers.'
  },
  {
    id: 'p13', section: 'events', category: 'Events', name: 'Mandap Clothes',
    price: 0, fromPrice: 0, imgIdx: 10, inStock: true,
    desc: 'Full range of wedding mandap cloth, backdrops, drapes and stage fabrics.',
    moq: 'Wholesale event-planner rates on roll & bulk orders.'
  },
  {
    id: 'p14', section: 'events', category: 'Events', name: 'Decoration Items',
    price: 0, fromPrice: 0, imgIdx: 10, inStock: true,
    desc: 'Wedding, stage, home and festive decoration essentials ready for bulk dispatch.',
    moq: 'Delivery all over India for decorators & retailers.'
  },
  {
    id: 'p15', section: 'events', category: 'Events', name: 'Electric Decoration',
    price: 0, fromPrice: 0, imgIdx: 11, inStock: true,
    desc: 'Festive lighting, decorative string lights and event electric decor essentials.',
    moq: 'Bulk Diwali, wedding & function orders welcome.'
  },
  {
    id: 'p16', section: 'events', category: 'Uniforms', name: 'All Kind of Uniforms',
    price: 0, fromPrice: 0, imgIdx: 12, inStock: true,
    desc: 'School, hotel, chef, hospital, security and corporate uniforms stitched to order.',
    moq: 'Custom logo/colour orders accepted for 20+ sets.'
  },
  // Sister counter: Krishna Enterprises (kept neatly under Mobile & Tech section)
  {
    id: 'p17', section: 'tech', category: 'Mobiles', name: 'New Mobiles & Accessories',
    price: 0, fromPrice: 6999, imgIdx: 13, inStock: true,
    desc: 'Latest 4G/5G smartphones and accessories at Krishna Enterprises (Lohar Chawl).',
    moq: 'Ask for today’s counter price on WhatsApp (98923 31703).'
  },
  {
    id: 'p18', section: 'tech', category: 'Accessories', name: 'Phone Accessories',
    price: 0, fromPrice: 99, imgIdx: 14, inStock: true,
    desc: 'Tempered glass, fast chargers, cables, covers, earphones and power banks.',
    moq: 'Retail & bulk counter supply at Lohar Chawl.'
  },
  {
    id: 'p19', section: 'tech', category: 'Computers', name: 'Laptop Accessories & Computers',
    price: 0, fromPrice: 299, imgIdx: 15, inStock: true,
    desc: 'Desktop PCs, chargers, keyboards, mice, laptop bags and office supplies.',
    moq: 'Custom config quotes on WhatsApp.'
  },
  {
    id: 'p20', section: 'tech', category: 'Services', name: 'Mobile Repairing & Recharge',
    price: 0, fromPrice: 299, imgIdx: 13, inStock: true,
    desc: 'All types of mobile repairing & servicing, prepaid/postpaid recharge & money transfer.',
    moq: 'Walk in at 34 Kitchen Garden Lane (Lohar Chawl) or WhatsApp.'
  }
];

const SECTION_LABELS = {
  furnishing: { label: 'Home & Decor', tagClass: 'tag-d' },
  events: { label: 'Mandap & Uniforms', tagClass: 'tag-d' },
  tech: { label: 'Krishna Tech', tagClass: 'tag-k' }
};

const I18N = {
  en: {
    utilityLeft: 'Mangaldas Market, Mumbai 400002 · Wholesaler & Retailer',
    utilityShip: 'Delivery All Over India',
    contactLink: 'Contact',
    tabAll: 'All',
    tabHome: 'Home & Decor',
    tabEvents: 'Mandap & Uniforms',
    tabTech: 'Mobile & Tech',
    savedLabel: 'Saved',
    cartLabel: 'Cart',
    searchPh: 'Search curtains, bedsheets, sofa, mandap, uniforms...',
    heroTitle: 'Quality you trust. Service you deserve.',
    heroDesc: 'Sofas, curtains, bedsheets, bedcovers, carpets, mattresses, mandap cloth, electric decoration & all kinds of uniforms. Catalogue & instant WhatsApp ordering with delivery all over India.',
    heroBtn: 'Browse Catalogue',
    bulkLink: 'Wholesale / Bulk Quote →',
    sideTitle: 'Order in 2 taps & get delivery poore India mein',
    sideDesc: 'Select your items, add to cart, and send your order straight to our Mangaldas Market counter on WhatsApp.',
    sideBtn: 'Chat on WhatsApp',
    trust1T: 'Delivery All Over India',
    trust1S: 'Dispatched from Mumbai',
    trust2T: 'Wholesale & Retail',
    trust2S: 'Competitive market prices',
    trust3T: 'WhatsApp Catalogue',
    trust3S: 'Instant reply & booking',
    pinPh: 'Enter 6-digit pincode',
    checkBtn: 'Check',
    catHeading: 'Shop by category',
    catSub: 'Tap any category to filter the catalogue',
    readyOnly: 'Fixed price only',
    bulkEyebrow: 'Wholesale & Bulk Orders',
    bulkTitle: 'Need mandap cloth, uniforms or bulk home furnishings?',
    bulkDesc: 'Hotels, schools, offices, wedding decorators and retailers get direct Mangaldas Market wholesale rates with pan-India dispatch.',
    bulkBtn: 'Send Quote on WhatsApp',
    whyHeading: 'Why Dhairya Enterprises',
    whySub: 'Quality products · Competitive prices · Customer satisfaction',
    hl1T: 'Direct Market Rates',
    hl1D: 'Buy single pieces for your home or wholesale lots for events, offices and hotels straight from Mangaldas Market.',
    hl2T: 'Custom Sizes & Repair',
    hl2D: 'Tailored curtains, blinds, uniforms (all kinds) and complete sofa repairing with new fabric & foam.',
    hl3T: 'Sister Counter: Mobile & Tech',
    hl3D: 'Krishna Enterprises (Lohar Chawl) handles new mobiles, accessories, computers, repairing, recharge & money transfer.',
    backTop: 'Back to top ↑',
    yourCart: 'Your Cart',
    totalLabel: 'Estimated Total',
    shippingNote: 'Pan-India shipping confirmed on WhatsApp based on pincode & quantity.',
    savedItems: 'Saved Items',
    addToCart: 'Add to cart',
    enquireWa: 'Enquire on WhatsApp',
    priceOnEnquiry: 'Price on enquiry',
    toggleText: 'हिन्दी'
  },
  hi: {
    utilityLeft: 'मंगलदास मार्केट, मुंबई 400002 · थोक एवं खुदरा',
    utilityShip: 'पूरे भारत में डिलीवरी',
    contactLink: 'संपर्क',
    tabAll: 'सभी',
    tabHome: 'होम व डेकोर',
    tabEvents: 'मंडप व यूनिफॉर्म',
    tabTech: 'मोबाइल व टेक',
    savedLabel: 'पसंद',
    cartLabel: 'कार्ट',
    searchPh: 'पर्दे, बेडशीट, सोफा, मंडप, यूनिफॉर्म खोजें...',
    heroTitle: 'भरोसे की क्वालिटी, बेहतरीन सेवा।',
    heroDesc: 'सोफा, पर्दे, बेडशीट, बेडकवर, कालीन, गद्दे, मंडप क्लॉथ, इलेक्ट्रिक डेकोरेशन और सभी प्रकार की यूनिफॉर्म। कैटलॉग देखें और सीधे WhatsApp पर ऑर्डर करें — पूरे भारत में डिलीवरी।',
    heroBtn: 'कैटलॉग देखें',
    bulkLink: 'थोक कोटेशन →',
    sideTitle: '2 क्लिक में ऑर्डर करें, डिलीवरी पूरे भारत में',
    sideDesc: 'सामान चुनें, कार्ट में जोड़ें और सीधे हमारे मंगलदास मार्केट काउंटर पर WhatsApp से ऑर्डर भेजें।',
    sideBtn: 'WhatsApp पर बात करें',
    trust1T: 'पूरे भारत में डिलीवरी',
    trust1S: 'मुंबई से डिस्पैच',
    trust2T: 'थोक एवं खुदरा',
    trust2S: 'सही मार्केट रेट',
    trust3T: 'WhatsApp कैटलॉग',
    trust3S: 'तुरंत जवाब व बुकिंग',
    pinPh: '6 अंकों का पिनकोड डालें',
    checkBtn: 'जाँचें',
    catHeading: 'कैटेगरी से चुनें',
    catSub: 'नीचे कैटलॉग फ़िल्टर करने के लिए कैटेगरी चुनें',
    readyOnly: 'केवल फिक्स्ड प्राइस',
    bulkEyebrow: 'थोक एवं बल्क ऑर्डर',
    bulkTitle: 'मंडप क्लॉथ, यूनिफॉर्म या थोक होम फर्निशिंग चाहिए?',
    bulkDesc: 'होटल, स्कूल, ऑफिस, डेकोरेटर और दुकानदारों के लिए सीधे मंगलदास मार्केट के थोक रेट और पूरे भारत में डिलीवरी।',
    bulkBtn: 'WhatsApp पर कोटेशन भेजें',
    whyHeading: 'धैर्य एंटरप्राइजेज ही क्यों',
    whySub: 'क्वालिटी प्रोडक्ट्स · सही कीमत · ग्राहक संतुष्टि',
    hl1T: 'सीधे मार्केट रेट',
    hl1D: 'घर के लिए एक पीस या इवेंट/होटल/ऑफिस के लिए थोक में सीधे मंगलदास मार्केट से खरीदें।',
    hl2T: 'कस्टम साइज और रिपेयर',
    hl2D: 'नाप के अनुसार पर्दे, ब्लाइंड्स, सभी प्रकार की यूनिफॉर्म और पूरा सोफा रिपेयरिंग।',
    hl3T: 'मोबाइल व टेक काउंटर',
    hl3D: 'कृष्णा एंटरप्राइजेज (लोहार चॉल) पर नए मोबाइल, एक्सेसरीज़, कंप्यूटर, रिपेयरिंग, रिचार्ज व मनी ट्रांसफर।',
    backTop: 'ऊपर जाएं ↑',
    yourCart: 'आपका कार्ट',
    totalLabel: 'अनुमानित कुल',
    shippingNote: 'पिनकोड और मात्रा के अनुसार शिपिंग चार्ज WhatsApp पर बताया जाएगा।',
    savedItems: 'सेव किए गए आइटम',
    addToCart: 'कार्ट में जोड़ें',
    enquireWa: 'WhatsApp पर पूछें',
    priceOnEnquiry: 'रेट पूछताछ पर',
    toggleText: 'English'
  }
};

// LocalStorage Keys
const KEYS = {
  products: 'de_products_v1',
  settings: 'de_settings_v1',
  leads: 'de_leads_v1',
  cart: 'de_cart_v1',
  wish: 'de_wish_v1',
  lang: 'de_lang_v1'
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore quota errors
  }
}

// App State
let settings = { ...DEFAULT_SETTINGS, ...loadJSON(KEYS.settings, {}) };
let products = loadJSON(KEYS.products, null);
if (!Array.isArray(products) || !products.length) {
  products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
}
let leads = loadJSON(KEYS.leads, []);
let cart = loadJSON(KEYS.cart, {});
let wishlist = new Set(loadJSON(KEYS.wish, []));
let lang = loadJSON(KEYS.lang, 'en');
if (!I18N[lang]) lang = 'en';

let activeSection = 'all';
let activeCat = 'All';
let activeSort = 'featured';
let onlyPriced = false;
let modalItemId = null;
let modalVariantIdx = 0;
let ownerUnlocked = false;
let uploadedDataUrl = '';
let toastTimer = null;

const $ = id => document.getElementById(id);

function t(k) {
  return (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
}

function getItem(id) {
  return products.find(p => p.id === id) || null;
}

function getImgSrc(item) {
  if (item.customImg) return item.customImg;
  return IMG[item.imgIdx] || IMG[0];
}

function getPhoneForItem(item) {
  return item.section === 'tech' ? settings.techPhone : settings.phone;
}

function logLead(type, text) {
  leads.unshift({
    id: Date.now(),
    time: new Date().toLocaleString('en-IN'),
    type,
    text
  });
  if (leads.length > 50) leads = leads.slice(0, 50);
  saveJSON(KEYS.leads, leads);
}

function openWA(phone, text) {
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}

function showToast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

function heartIcon(filled) {
  return filled
    ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.5-9.2A5.3 5.3 0 0 1 12 6.8a5.3 5.3 0 0 1 9.5 4.5c-2 4.6-9.5 9.2-9.5 9.2z"></path></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.5-9.2A5.3 5.3 0 0 1 12 6.8a5.3 5.3 0 0 1 9.5 4.5c-2 4.6-9.5 9.2-9.5 9.2z"></path></svg>';
}

function applySettingsToUI() {
  $('footerAddress').textContent = settings.address;
  $('footerEmail').textContent = settings.email;
  $('footerEmail').href = `mailto:${settings.email}`;
  const cleanPhone = settings.phone.replace(/\D/g, '');
  const displayPhone = cleanPhone.startsWith('91') && cleanPhone.length === 12
    ? `+91 ${cleanPhone.slice(2, 7)} ${cleanPhone.slice(7)}`
    : `+${cleanPhone}`;
  $('footerPhoneLink').textContent = displayPhone;
  $('footerPhoneLink').href = `tel:+${cleanPhone}`;
  $('footerWaLink').href = `https://wa.me/${cleanPhone}`;
  $('wa').href = `https://wa.me/${cleanPhone}`;
}

function applyLanguage() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  $('q').placeholder = t('searchPh');
  $('pinInput').placeholder = t('pinPh');
  $('langToggle').textContent = t('toggleText');
  document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
}

function renderHeroMedia() {
  $('slideMedia1').innerHTML = [0, 1, 5, 9].map(idx => `<img src="${IMG[idx]}" alt="">`).join('');
  $('slideMedia2').innerHTML = [10, 11, 12, 7].map(idx => `<img src="${IMG[idx]}" alt="">`).join('');
  $('slideMedia3').innerHTML = `<img src="${IMG[13]}" alt="">`;
}

// Hero Slider Logic
let currentSlide = 0;
let sliderTimer = null;

function goToSlide(idx) {
  currentSlide = (idx + 3) % 3;
  $('heroTrack').style.transform = `translateX(-${currentSlide * 100}%)`;
  document.querySelectorAll('.s-dot').forEach((d, i) => {
    d.classList.toggle('active', i === currentSlide);
  });
}

function startSlider() {
  clearInterval(sliderTimer);
  sliderTimer = setInterval(() => goToSlide(currentSlide + 1), 5000);
}

function getScopedItems() {
  if (activeSection === 'all') return products;
  return products.filter(p => p.section === activeSection);
}

function renderCategoryBubbles() {
  const scoped = getScopedItems();
  const cats = ['All', ...new Set(scoped.map(p => p.category))];
  if (!cats.includes(activeCat)) activeCat = 'All';

  $('catBubbles').innerHTML = cats.map(cat => {
    const sample = cat === 'All' ? null : scoped.find(p => p.category === cat);
    const active = cat === activeCat ? 'active' : '';
    const media = sample
      ? `<div class="cat-card-img"><img src="${getImgSrc(sample)}" alt="${cat}"></div>`
      : `<div class="cat-card-img cat-card-all">${lang === 'hi' ? 'सभी' : 'ALL'}</div>`;
    return `<button type="button" class="cat-card ${active}" data-cat="${cat}" role="listitem">
      ${media}
      <span class="cat-card-label">${cat}</span>
    </button>`;
  }).join('');
}

function productCardHTML(item) {
  const isSaved = wishlist.has(item.id);
  const meta = SECTION_LABELS[item.section] || SECTION_LABELS.furnishing;

  let priceHTML;
  if (item.price) {
    priceHTML = `<span class="price">₹${item.price}</span>`;
  } else if (item.fromPrice) {
    priceHTML = `<span class="price-from">From ₹${item.fromPrice}</span>`;
  } else {
    priceHTML = `<span class="price-enquiry">${t('priceOnEnquiry')}</span>`;
  }

  let btnHTML;
  if (!item.inStock) {
    btnHTML = `<button type="button" class="btn btn-outline-dark" data-enquire="${item.id}">ASK AVAILABILITY</button>`;
  } else if (item.price) {
    btnHTML = `<button type="button" class="btn btn-pink" data-add="${item.id}">${t('addToCart')}</button>`;
  } else {
    btnHTML = `<button type="button" class="btn btn-outline-dark" data-enquire="${item.id}">${t('enquireWa')}</button>`;
  }

  return `<article class="product-card">
    <div class="product-media" data-quick="${item.id}">
      ${!item.inStock ? '<span class="stock-badge">Out of stock</span>' : ''}
      <img src="${getImgSrc(item)}" alt="${item.name}" loading="lazy">
      <button type="button" class="wish-btn ${isSaved ? 'saved' : ''}" data-wish="${item.id}" aria-label="${isSaved ? 'Remove from wishlist' : 'Add to wishlist'}">
        ${heartIcon(isSaved)}
      </button>
    </div>
    <div class="product-body">
      <span class="product-brand">${meta.label}</span>
      <h3 class="product-title" data-quick="${item.id}">${item.name}</h3>
      <span class="product-cat-line">${item.category}</span>
      <div class="price-row">${priceHTML}</div>
      <div class="card-action">${btnHTML}</div>
    </div>
  </article>`;
}

function renderCatalog() {
  const query = $('q').value.trim().toLowerCase();
  $('clearSearch').hidden = !query;

  let items = getScopedItems().filter(item => {
    if (onlyPriced && !item.price) return false;
    if (activeCat !== 'All' && item.category !== activeCat) return false;
    if (query) {
      const hay = `${item.name} ${item.category} ${item.desc || ''}`.toLowerCase();
      return hay.includes(query);
    }
    return true;
  });

  if (activeSort === 'price-asc') {
    items = [...items].sort((a, b) => (a.price || a.fromPrice || 1e9) - (b.price || b.fromPrice || 1e9));
  } else if (activeSort === 'price-desc') {
    items = [...items].sort((a, b) => (b.price || b.fromPrice || 0) - (a.price || a.fromPrice || 0));
  } else if (activeSort === 'enquiry') {
    items = [...items].sort((a, b) => (!a.price ? -1 : 1) - (!b.price ? -1 : 1));
  }

  $('catalogTitle').textContent = activeCat === 'All' ? 'Product Catalogue' : `${activeCat}`;
  $('catalogMeta').textContent = `${items.length} item${items.length === 1 ? '' : 's'} shown${query ? ` for "${$('q').value.trim()}"` : ''}`;

  $('list').innerHTML = items.length
    ? items.map(productCardHTML).join('')
    : `<div class="empty-state">
        <p>No product matched your search or filter.</p>
        <button type="button" class="btn btn-outline-dark" id="resetFilters">Reset filters</button>
      </div>`;

  const resetBtn = $('resetFilters');
  if (resetBtn) {
    resetBtn.onclick = () => {
      activeSection = 'all';
      activeCat = 'All';
      onlyPriced = false;
      $('pricedOnly').checked = false;
      $('q').value = '';
      syncSectionTabs();
      renderAll();
    };
  }
}

function syncSectionTabs() {
  document.querySelectorAll('.nav-tab').forEach(btn => {
    const isCatTab = Boolean(btn.dataset.jumpCat);
    const isActive = isCatTab
      ? activeCat === btn.dataset.jumpCat
      : (activeCat !== 'Uniforms' && btn.dataset.section === activeSection);
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });
}

function renderCart() {
  const entries = Object.entries(cart).filter(([, v]) => getItem(v.id));
  let total = 0;
  let count = 0;

  if (!entries.length) {
    $('cartLines').innerHTML = '<div class="drawer-empty">Your cart is empty. Add items from the catalogue to order on WhatsApp.</div>';
  } else {
    $('cartLines').innerHTML = entries.map(([cartKey, entry]) => {
      const item = getItem(entry.id);
      const lineTotal = entry.price * entry.qty;
      total += lineTotal;
      count += entry.qty;
      return `<div class="drawer-item">
        <img src="${getImgSrc(item)}" alt="${item.name}">
        <div>
          <h4>${item.name}${entry.variant ? ` <small style="color:var(--muted);font-weight:600">(${entry.variant})</small>` : ''}</h4>
          <div class="drawer-item-meta">₹${entry.price} each &middot; <strong>₹${lineTotal}</strong></div>
          <div class="qty-controls">
            <button type="button" class="qty-btn" data-dec="${cartKey}" aria-label="Decrease quantity">−</button>
            <span class="qty-val">${entry.qty}</span>
            <button type="button" class="qty-btn" data-inc="${cartKey}" aria-label="Increase quantity">+</button>
            <button type="button" class="remove-link" data-del="${cartKey}">Remove</button>
          </div>
        </div>
      </div>`;
    }).join('');
  }

  $('cartCount').textContent = count;
  $('cartTotal').textContent = `₹${total}`;
}

function renderWishlist() {
  const ids = [...wishlist].filter(id => getItem(id));
  $('wishCount').textContent = ids.length;

  if (!ids.length) {
    $('wishLines').innerHTML = '<div class="drawer-empty">Tap the heart on any item to save it for later.</div>';
    return;
  }

  $('wishLines').innerHTML = ids.map(id => {
    const item = getItem(id);
    const priceText = item.price ? `₹${item.price}` : (item.fromPrice ? `From ₹${item.fromPrice}` : t('priceOnEnquiry'));
    const action = item.price && item.inStock
      ? `<button type="button" class="btn btn-pink" style="padding:6px 10px;font-size:12px" data-add="${id}">${t('addToCart')}</button>`
      : `<button type="button" class="btn btn-outline-dark" style="padding:6px 10px;font-size:12px" data-enquire="${id}">Enquire</button>`;
    return `<div class="drawer-item">
      <img src="${getImgSrc(item)}" alt="${item.name}">
      <div>
        <h4>${item.name}</h4>
        <div class="drawer-item-meta">${priceText} &middot; ${item.category}</div>
        <div style="display:flex;gap:8px;align-items:center">
          ${action}
          <button type="button" class="remove-link" data-wish="${id}">Remove</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function renderAll() {
  applySettingsToUI();
  renderCategoryBubbles();
  renderCatalog();
  renderCart();
  renderWishlist();
}

// Quick View Modal
function openQuickView(id) {
  const item = getItem(id);
  if (!item) return;
  modalItemId = id;
  modalVariantIdx = 0;

  closeOverlays();
  const meta = SECTION_LABELS[item.section] || SECTION_LABELS.furnishing;
  $('modalImg').src = getImgSrc(item);
  $('modalImg').alt = item.name;
  $('modalStoreTag').textContent = meta.label;
  $('modalStoreTag').className = `store-tag ${meta.tagClass}`;
  $('modalCat').textContent = item.category;
  $('modalTitle').textContent = item.name;
  $('modalDesc').textContent = item.desc || '';
  $('modalMoq').textContent = item.moq || 'Delivery all over India. Contact us on WhatsApp for bulk rates.';

  renderModalVariantState();

  $('backdrop').hidden = false;
  $('productModal').hidden = false;
  $('productModal').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function renderModalVariantState() {
  const item = getItem(modalItemId);
  if (!item) return;

  const hasVariants = Array.isArray(item.variants) && item.variants.length > 0;
  $('variantGroup').hidden = !hasVariants;

  let activeVariant = null;
  if (hasVariants) {
    activeVariant = item.variants[modalVariantIdx] || item.variants[0];
    $('variantLabel').textContent = item.variantLabel || 'Select option';
    $('variantOptions').innerHTML = item.variants.map((v, idx) =>
      `<button type="button" class="variant-btn ${idx === modalVariantIdx ? 'active' : ''}" data-vidx="${idx}">${v.label}${v.price ? ` · ₹${v.price}` : ''}</button>`
    ).join('');
  }

  const finalPrice = activeVariant && activeVariant.price ? activeVariant.price : item.price;
  if (finalPrice) {
    $('modalPrice').textContent = `₹${finalPrice}`;
  } else if (item.fromPrice) {
    $('modalPrice').textContent = `Starting from ₹${item.fromPrice}`;
  } else {
    $('modalPrice').textContent = t('priceOnEnquiry');
  }

  const isSaved = wishlist.has(item.id);
  const primaryBtn = finalPrice && item.inStock
    ? `<button type="button" class="btn btn-pink btn-block" id="modalAddBtn">${t('addToCart')} — ₹${finalPrice}</button>`
    : `<button type="button" class="btn btn-pink btn-block" id="modalEnqBtn">${t('enquireWa')}</button>`;
  const secondaryBtn = `<button type="button" class="btn btn-outline-dark btn-block" data-wish="${item.id}">${isSaved ? 'SAVED IN WISHLIST' : 'WISHLIST'}</button>`;
  const shareBtn = `<button type="button" class="btn btn-outline-dark btn-block" id="modalShareBtn">SHARE PRODUCT LINK</button>`;

  $('modalActions').innerHTML = primaryBtn + secondaryBtn + shareBtn;

  const shareEl = $('modalShareBtn');
  if (shareEl) {
    shareEl.onclick = async () => {
      const url = `${window.location.origin}${window.location.pathname}?item=${encodeURIComponent(item.id)}`;
      const shareText = `${item.name} — Dhairya Enterprises`;
      if (navigator.share) {
        try {
          await navigator.share({ title: shareText, text: shareText, url });
          return;
        } catch {
          // fall back to clipboard
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        showToast('Product link copied!');
      } catch {
        openWA(getPhoneForItem(item), `${shareText}\n${url}`);
      }
    };
  }

  const addBtn = $('modalAddBtn');
  if (addBtn) {
    addBtn.onclick = () => {
      addToCart(item.id, activeVariant ? activeVariant.label : '', finalPrice);
      closeOverlays();
    };
  }
  const enqBtn = $('modalEnqBtn');
  if (enqBtn) {
    enqBtn.onclick = () => {
      const opt = activeVariant ? ` (${activeVariant.label})` : '';
      const msg = `Hello ${settings.brandName}, I want to enquire about ${item.name}${opt}.`;
      logLead('Enquiry', msg);
      openWA(getPhoneForItem(item), msg);
    };
  }
}

// Overlays
function openDrawer(drawerId) {
  closeOverlays();
  $('backdrop').hidden = false;
  const el = $(drawerId);
  el.classList.add('open');
  el.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeOverlays() {
  $('backdrop').hidden = true;
  ['productModal', 'ownerModal'].forEach(id => {
    $(id).hidden = true;
    $(id).setAttribute('aria-hidden', 'true');
  });
  ['cartDrawer', 'wishDrawer'].forEach(id => {
    $(id).classList.remove('open');
    $(id).setAttribute('aria-hidden', 'true');
  });
  modalItemId = null;
  document.body.style.overflow = '';
}

function addToCart(id, variant = '', priceOverride = null) {
  const item = getItem(id);
  if (!item) return;
  const price = priceOverride || item.price;
  const chosenVariant = variant || (item.variants && item.variants[0] && item.variants[0].price ? item.variants[0].label : '');
  const cartKey = chosenVariant ? `${id}::${chosenVariant}` : id;

  if (!cart[cartKey]) {
    cart[cartKey] = { id, variant: chosenVariant, price, qty: 0 };
  }
  cart[cartKey].qty += 1;
  saveJSON(KEYS.cart, cart);
  renderCart();
  showToast(`Added ${item.name}${chosenVariant ? ` (${chosenVariant})` : ''} to cart`);
}

function toggleWish(id) {
  if (wishlist.has(id)) {
    wishlist.delete(id);
    showToast('Removed from saved items');
  } else {
    wishlist.add(id);
    showToast(`Saved ${getItem(id).name}`);
  }
  saveJSON(KEYS.wish, [...wishlist]);
  renderCatalog();
  renderWishlist();
  if (modalItemId === id) renderModalVariantState();
}

// =========================
// OWNER PANEL LOGIC
// =========================
function openOwnerPanel() {
  closeOverlays();
  $('backdrop').hidden = false;
  $('ownerModal').hidden = false;
  $('ownerModal').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  $('ownerPinMsg').textContent = '';

  if (ownerUnlocked) {
    $('ownerLogin').hidden = true;
    $('ownerBody').hidden = false;
    renderOwnerDashboard();
  } else {
    $('ownerLogin').hidden = false;
    $('ownerBody').hidden = true;
    $('ownerPinInput').value = '';
    setTimeout(() => $('ownerPinInput').focus(), 50);
  }
}

function switchOwnerTab(tabName) {
  document.querySelectorAll('.owner-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.otab === tabName);
  });
  document.querySelectorAll('.owner-pane').forEach(pane => {
    pane.hidden = pane.id !== `pane-${tabName}`;
  });
  if (tabName === 'leads') renderOwnerLeads();
  if (tabName === 'settings') populateSettingsForm();
}

function renderOwnerStats() {
  const priced = products.filter(p => p.price > 0).length;
  const outOfStock = products.filter(p => !p.inStock).length;
  $('ownerStats').innerHTML = `
    <div class="stat-box"><strong>${products.length}</strong><span>Total Products</span></div>
    <div class="stat-box"><strong>${priced}</strong><span>Fixed Price Items</span></div>
    <div class="stat-box"><strong>${outOfStock}</strong><span>Out of Stock</span></div>
    <div class="stat-box"><strong>${leads.length}</strong><span>Orders / Leads</span></div>
  `;
}

function renderOwnerProducts() {
  $('ownerProductRows').innerHTML = products.map(item => {
    const meta = SECTION_LABELS[item.section] || SECTION_LABELS.furnishing;
    const priceLabel = item.price ? `₹${item.price}` : (item.fromPrice ? `From ₹${item.fromPrice}` : 'Enquiry');
    return `<tr>
      <td>
        <div class="owner-prod-cell">
          <img src="${getImgSrc(item)}" alt="">
          <div><strong>${item.name}</strong><br><small style="color:var(--muted)">${item.category}</small></div>
        </div>
      </td>
      <td><span class="store-tag ${meta.tagClass}">${meta.label}</span></td>
      <td><strong>${priceLabel}</strong></td>
      <td>${item.inStock ? 'In Stock' : '<span style="color:#b4234a;font-weight:700">Out</span>'}</td>
      <td>
        <div class="owner-row-actions">
          <button type="button" class="mini-btn" data-oedit="${item.id}">Edit</button>
          <button type="button" class="mini-btn" data-otoggle="${item.id}">${item.inStock ? 'Hide' : 'Show'}</button>
          <button type="button" class="mini-btn mini-btn-del" data-odel="${item.id}">Delete</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function populateImageSelect() {
  $('pfImgIdx').innerHTML = IMG.map((_, i) =>
    `<option value="${i}">Gallery Image #${i + 1}</option>`
  ).join('');
}

function clearProductForm() {
  $('pfId').value = '';
  $('pfName').value = '';
  $('pfCategory').value = '';
  $('pfSection').value = 'furnishing';
  $('pfPrice').value = '0';
  $('pfFrom').value = '0';
  $('pfDesc').value = '';
  $('pfMoq').value = '';
  $('pfImgIdx').value = '0';
  $('pfImgFile').value = '';
  $('pfInStock').checked = true;
  $('pfSubmit').textContent = 'Save Product';
  uploadedDataUrl = '';
}

function editProductInForm(id) {
  const item = getItem(id);
  if (!item) return;
  $('pfId').value = item.id;
  $('pfName').value = item.name;
  $('pfCategory').value = item.category;
  $('pfSection').value = item.section;
  $('pfPrice').value = item.price || 0;
  $('pfFrom').value = item.fromPrice || 0;
  $('pfDesc').value = item.desc || '';
  $('pfMoq').value = item.moq || '';
  $('pfImgIdx').value = String(item.imgIdx || 0);
  $('pfInStock').checked = item.inStock !== false;
  uploadedDataUrl = item.customImg || '';
  $('pfSubmit').textContent = 'Update Product';
  switchOwnerTab('add');
}

function renderOwnerLeads() {
  const el = $('ownerLeadsList');
  if (!leads.length) {
    el.innerHTML = '<div class="drawer-empty">No orders or enquiries logged in this browser yet.</div>';
    return;
  }
  el.innerHTML = leads.map(lead => `
    <div class="lead-card">
      <div class="lead-card-head">
        <strong>${lead.type}</strong>
        <span>${lead.time}</span>
      </div>
      <pre>${lead.text}</pre>
    </div>
  `).join('');
}

function populateSettingsForm() {
  $('stPhone').value = settings.phone;
  $('stEmail').value = settings.email;
  $('stAddress').value = settings.address;
  $('stPin').value = settings.pin;
}

function renderOwnerDashboard() {
  renderOwnerStats();
  renderOwnerProducts();
  populateImageSelect();
  renderOwnerLeads();
  populateSettingsForm();
}

// =========================
// EVENTS
// =========================
document.addEventListener('click', e => {
  const oTab = e.target.closest('.owner-tab');
  if (oTab) {
    switchOwnerTab(oTab.dataset.otab);
    return;
  }

  const oEdit = e.target.closest('[data-oedit]');
  if (oEdit) {
    editProductInForm(oEdit.dataset.oedit);
    return;
  }

  const oToggle = e.target.closest('[data-otoggle]');
  if (oToggle) {
    const item = getItem(oToggle.dataset.otoggle);
    if (item) {
      item.inStock = !item.inStock;
      saveJSON(KEYS.products, products);
      renderOwnerDashboard();
      renderAll();
    }
    return;
  }

  const oDel = e.target.closest('[data-odel]');
  if (oDel) {
    const id = oDel.dataset.odel;
    products = products.filter(p => p.id !== id);
    saveJSON(KEYS.products, products);
    renderOwnerDashboard();
    renderAll();
    showToast('Product deleted');
    return;
  }

  const vBtn = e.target.closest('[data-vidx]');
  if (vBtn) {
    modalVariantIdx = Number(vBtn.dataset.vidx);
    renderModalVariantState();
    return;
  }

  const addBtn = e.target.closest('[data-add]');
  if (addBtn) {
    addToCart(addBtn.dataset.add);
    return;
  }

  const enqBtn = e.target.closest('[data-enquire]');
  if (enqBtn) {
    const item = getItem(enqBtn.dataset.enquire);
    const msg = `Hello ${settings.brandName}, I want to enquire about ${item.name}.`;
    logLead('Enquiry', msg);
    openWA(getPhoneForItem(item), msg);
    return;
  }

  const wishBtn = e.target.closest('[data-wish]');
  if (wishBtn) {
    toggleWish(wishBtn.dataset.wish);
    return;
  }

  const quickEl = e.target.closest('[data-quick]');
  if (quickEl) {
    openQuickView(quickEl.dataset.quick);
    return;
  }

  const catBtn = e.target.closest('[data-cat]');
  if (catBtn) {
    activeCat = catBtn.dataset.cat;
    renderCategoryBubbles();
    renderCatalog();
    return;
  }

  const incBtn = e.target.closest('[data-inc]');
  if (incBtn) {
    cart[incBtn.dataset.inc].qty += 1;
    saveJSON(KEYS.cart, cart);
    renderCart();
    return;
  }

  const decBtn = e.target.closest('[data-dec]');
  if (decBtn) {
    const k = decBtn.dataset.dec;
    if (!--cart[k].qty) delete cart[k];
    saveJSON(KEYS.cart, cart);
    renderCart();
    return;
  }

  const delBtn = e.target.closest('[data-del]');
  if (delBtn) {
    delete cart[delBtn.dataset.del];
    saveJSON(KEYS.cart, cart);
    renderCart();
  }
});

// Section nav tabs + Hero slide buttons
document.querySelectorAll('.nav-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    activeSection = btn.dataset.section;
    activeCat = btn.dataset.jumpCat || 'All';
    syncSectionTabs();
    renderCategoryBubbles();
    renderCatalog();
    $('catalog').scrollIntoView({ behavior: 'smooth' });
  });
});

document.querySelectorAll('[data-slide-section]').forEach(btn => {
  btn.addEventListener('click', () => {
    activeSection = btn.dataset.slideSection;
    activeCat = 'All';
    syncSectionTabs();
    renderCategoryBubbles();
    renderCatalog();
    $('catalog').scrollIntoView({ behavior: 'smooth' });
  });
});

document.querySelectorAll('.s-dot').forEach(dot => {
  dot.addEventListener('click', () => {
    goToSlide(Number(dot.dataset.slide));
    startSlider();
  });
});

// Language toggle
$('langToggle').addEventListener('click', () => {
  lang = lang === 'en' ? 'hi' : 'en';
  saveJSON(KEYS.lang, lang);
  applyLanguage();
  renderAll();
});

// Hero WhatsApp CTA
$('heroWaBtn').addEventListener('click', () => {
  const msg = `Hello ${settings.brandName}, I want to see your catalogue / place an order.`;
  logLead('Chat', msg);
  openWA(settings.phone, msg);
});

// Pincode delivery checker
$('pinForm').addEventListener('submit', e => {
  e.preventDefault();
  const pin = $('pinInput').value.trim();
  const out = $('pinResult');
  if (!/^\d{6}$/.test(pin)) {
    out.textContent = 'Enter a valid 6-digit Indian pincode.';
    out.classList.add('error');
    return;
  }
  out.classList.remove('error');
  if (pin.startsWith('400')) {
    out.textContent = `Mumbai (${pin}): Same / next-day dispatch available.`;
  } else {
    out.textContent = `Pincode ${pin}: Delivery poore India mein (3–6 working days).`;
  }
});

// Search / filter / sort
$('q').addEventListener('input', renderCatalog);
$('clearSearch').addEventListener('click', () => {
  $('q').value = '';
  renderCatalog();
  $('q').focus();
});
$('pricedOnly').addEventListener('change', e => {
  onlyPriced = e.target.checked;
  renderCatalog();
});
$('sortSelect').addEventListener('change', e => {
  activeSort = e.target.value;
  renderCatalog();
});

// Drawers & Modals
$('openCart').addEventListener('click', () => openDrawer('cartDrawer'));
$('closeCart').addEventListener('click', closeOverlays);
$('openWishlist').addEventListener('click', () => openDrawer('wishDrawer'));
$('closeWish').addEventListener('click', closeOverlays);
$('closeModal').addEventListener('click', closeOverlays);
if ($('openOwnerTop')) $('openOwnerTop').addEventListener('click', openOwnerPanel);
if ($('openOwnerFoot')) $('openOwnerFoot').addEventListener('click', openOwnerPanel);
$('closeOwner').addEventListener('click', closeOverlays);
if (window.location.hash === '#owner') openOwnerPanel();
window.addEventListener('hashchange', () => {
  if (window.location.hash === '#owner') openOwnerPanel();
});
$('backdrop').addEventListener('click', closeOverlays);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeOverlays();
});

// WhatsApp Checkout
$('sendOrder').addEventListener('click', () => {
  const entries = Object.values(cart).filter(e => getItem(e.id));
  const who = $('who').value.trim();
  const phone = $('phoneInput').value.trim();
  const addr = $('addr').value.trim();
  if (!entries.length || !who || !addr) {
    $('msg').textContent = 'Add a product, your name, and delivery address first.';
    return;
  }
  const lines = entries.map(e => {
    const item = getItem(e.id);
    const opt = e.variant ? ` (${e.variant})` : '';
    return `${item.name}${opt} x ${e.qty} = Rs ${e.price * e.qty}`;
  });
  const total = entries.reduce((sum, e) => sum + e.price * e.qty, 0);
  const text = `New Order — ${settings.brandName}:\n${lines.join('\n')}\nEstimated Total: Rs ${total} + shipping\nName: ${who}${phone ? `\nPhone: ${phone}` : ''}\nAddress: ${addr}`;
  logLead('Cart Order', text);
  $('msg').textContent = '';
  openWA(settings.phone, text);
});

// Copy formatted order quote (handy for wholesale buyers)
$('copyQuote').addEventListener('click', async () => {
  const entries = Object.values(cart).filter(e => getItem(e.id));
  if (!entries.length) {
    $('msg').textContent = 'Add a product to your bag first.';
    return;
  }
  const lines = entries.map(e => {
    const item = getItem(e.id);
    const opt = e.variant ? ` (${e.variant})` : '';
    return `${item.name}${opt} x ${e.qty} = Rs ${e.price * e.qty}`;
  });
  const total = entries.reduce((sum, e) => sum + e.price * e.qty, 0);
  const quote = `Quote — ${settings.brandName}\n${lines.join('\n')}\nEstimated Total: Rs ${total} + shipping\nWhatsApp: +${settings.phone}`;
  try {
    await navigator.clipboard.writeText(quote);
    $('msg').textContent = '';
    showToast('Order quote copied!');
  } catch {
    $('msg').textContent = 'Could not copy automatically — please use WhatsApp order.';
  }
});

// Bulk quote form
$('bulkForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('bulkName').value.trim();
  const need = $('bulkNeed').value.trim();
  if (!name || !need) return;
  const text = `Wholesale / Bulk Enquiry — ${settings.brandName}:\nName/Business: ${name}\nRequirement: ${need}`;
  logLead('Bulk Enquiry', text);
  openWA(settings.phone, text);
});

// Owner Panel PIN Login
$('ownerPinForm').addEventListener('submit', e => {
  e.preventDefault();
  const entered = $('ownerPinInput').value;
  if (entered === settings.pin) {
    ownerUnlocked = true;
    $('ownerLogin').hidden = true;
    $('ownerBody').hidden = false;
    $('ownerPinMsg').textContent = '';
    renderOwnerDashboard();
  } else {
    $('ownerPinMsg').textContent = 'Wrong PIN. Try again.';
  }
});

// Image upload inside Owner Panel
$('pfImgFile').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    uploadedDataUrl = reader.result;
    showToast('Photo ready — click Save Product');
  };
  reader.readAsDataURL(file);
});

// Save Product in Owner Panel
$('productForm').addEventListener('submit', e => {
  e.preventDefault();
  const editId = $('pfId').value;
  const data = {
    id: editId || `p-${Date.now()}`,
    name: $('pfName').value.trim(),
    category: $('pfCategory').value.trim(),
    section: $('pfSection').value,
    price: Number($('pfPrice').value) || 0,
    fromPrice: Number($('pfFrom').value) || 0,
    desc: $('pfDesc').value.trim(),
    moq: $('pfMoq').value.trim(),
    imgIdx: Number($('pfImgIdx').value) || 0,
    customImg: uploadedDataUrl || '',
    inStock: $('pfInStock').checked
  };

  if (editId) {
    const idx = products.findIndex(p => p.id === editId);
    if (idx >= 0) {
      data.variants = products[idx].variants;
      data.variantLabel = products[idx].variantLabel;
      products[idx] = data;
    }
    showToast('Product updated');
  } else {
    products.unshift(data);
    showToast('New product added');
  }

  saveJSON(KEYS.products, products);
  clearProductForm();
  renderOwnerDashboard();
  renderAll();
  switchOwnerTab('products');
});

$('pfCancel').addEventListener('click', clearProductForm);

// Clear Leads Log
$('clearLeads').addEventListener('click', () => {
  leads = [];
  saveJSON(KEYS.leads, leads);
  renderOwnerStats();
  renderOwnerLeads();
  showToast('Order/lead log cleared');
});

// Settings Save
$('settingsForm').addEventListener('submit', e => {
  e.preventDefault();
  settings.phone = $('stPhone').value.replace(/\D/g, '') || DEFAULT_SETTINGS.phone;
  settings.email = $('stEmail').value.trim() || DEFAULT_SETTINGS.email;
  settings.address = $('stAddress').value.trim() || DEFAULT_SETTINGS.address;
  const newPin = $('stPin').value.trim();
  if (newPin.length >= 4) settings.pin = newPin;
  saveJSON(KEYS.settings, settings);
  applySettingsToUI();
  showToast('Store settings saved');
});

// CSV (Excel) Export Helpers (UTF-8 BOM so Hindi & ₹ render cleanly in Excel)
function csvEscape(val) {
  const s = String(val ?? '');
  return `"${s.replace(/"/g, '""')}"`;
}

function downloadCSV(filename, headers, rows) {
  const lines = [
    headers.map(csvEscape).join(','),
    ...rows.map(row => row.map(csvEscape).join(','))
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

$('exportProductsCsv').addEventListener('click', () => {
  const headers = ['ID', 'Product Name', 'Category', 'Section', 'Price (INR)', 'Starting From (INR)', 'In Stock', 'Description', 'Wholesale/MOQ Note'];
  const rows = products.map(p => [
    p.id, p.name, p.category, p.section, p.price || 0, p.fromPrice || 0,
    p.inStock ? 'Yes' : 'No', p.desc || '', p.moq || ''
  ]);
  downloadCSV('dhairya-enterprises-products.csv', headers, rows);
  showToast('Products exported for Excel');
});

$('exportLeadsCsv').addEventListener('click', () => {
  if (!leads.length) {
    showToast('No orders or leads to export yet');
    return;
  }
  const headers = ['Time', 'Type', 'Details'];
  const rows = leads.map(l => [l.time, l.type, l.text]);
  downloadCSV('dhairya-enterprises-orders-leads.csv', headers, rows);
  showToast('Orders & leads exported for Excel');
});

// Export / Import / Reset Catalogue
$('exportData').addEventListener('click', () => {
  const payload = JSON.stringify({ settings, products }, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'dhairya-enterprises-catalogue.json';
  a.click();
  URL.revokeObjectURL(a.href);
});

$('importData').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (Array.isArray(parsed.products) && parsed.products.length) {
        products = parsed.products;
        saveJSON(KEYS.products, products);
      }
      if (parsed.settings) {
        settings = { ...settings, ...parsed.settings };
        saveJSON(KEYS.settings, settings);
      }
      renderOwnerDashboard();
      renderAll();
      showToast('Catalogue imported');
    } catch {
      showToast('Invalid JSON file');
    }
  };
  reader.readAsText(file);
});

$('resetCatalog').addEventListener('click', () => {
  products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
  settings = { ...DEFAULT_SETTINGS };
  saveJSON(KEYS.products, products);
  saveJSON(KEYS.settings, settings);
  renderOwnerDashboard();
  renderAll();
  showToast('Default catalogue restored');
});

// Initialize
renderHeroMedia();
startSlider();
applyLanguage();
syncSectionTabs();
renderAll();

// Support shareable product links (?item=p1)
const sharedItemId = new URLSearchParams(window.location.search).get('item');
if (sharedItemId && getItem(sharedItemId)) {
  openQuickView(sharedItemId);
}
