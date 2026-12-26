// Default store settings (editable inside Owner Panel)
export const DEFAULT_SETTINGS = {
  brandName: 'Dhairya Enterprises',
  phone: '919819363079',
  techPhone: '919892331703',
  email: 'dhairyauniform@gmail.com',
  address: 'B-432 Ground Floor, Mangaldas Market, Bldg. No. 6, Mumbai 400002',
  pin: '1234'
};

// Default catalogue based on Dhairya Enterprises banners & flyers
export const DEFAULT_PRODUCTS = [
  {
    id: 'p1',
    section: 'furnishing',
    category: 'Home',
    name: 'Ready Made Curtain',
    price: 499,
    fromPrice: 0,
    imgIdx: 0,
    inStock: true,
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
    id: 'p2',
    section: 'furnishing',
    category: 'Home',
    name: 'Bedsheet',
    price: 699,
    fromPrice: 0,
    imgIdx: 1,
    inStock: true,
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
    id: 'p3',
    section: 'furnishing',
    category: 'Home',
    name: 'Bedcover',
    price: 0,
    fromPrice: 799,
    imgIdx: 1,
    inStock: true,
    desc: 'Quilted & decorative bedcovers for everyday elegance and festive gifting.',
    moq: 'Multiple colours available — enquire on WhatsApp for latest designs.'
  },
  {
    id: 'p4',
    section: 'furnishing',
    category: 'Home',
    name: 'Cushion Cover',
    price: 199,
    fromPrice: 0,
    imgIdx: 2,
    inStock: true,
    desc: 'Decorative cushion covers with smooth zipper finish for living rooms and sofas.',
    variantLabel: 'Select size',
    variants: [
      { label: '16 × 16 in', price: 199 },
      { label: '18 × 18 in', price: 249 }
    ],
    moq: 'Sets of 5 & wholesale bundles available on WhatsApp.'
  },
  {
    id: 'p5',
    section: 'furnishing',
    category: 'Home',
    name: 'Doormat',
    price: 149,
    fromPrice: 0,
    imgIdx: 3,
    inStock: true,
    desc: 'Durable anti-slip entrance doormats suited for homes, shops and offices.',
    variantLabel: 'Select pack',
    variants: [
      { label: 'Single piece', price: 149 },
      { label: 'Pack of 2', price: 279 }
    ],
    moq: 'Wholesale cartons available for retailers.'
  },
  {
    id: 'p6',
    section: 'furnishing',
    category: 'Home',
    name: 'Bathmat',
    price: 249,
    fromPrice: 0,
    imgIdx: 4,
    inStock: true,
    desc: 'Quick-dry absorbent bathroom mats with comfortable soft texture.',
    variantLabel: 'Select size',
    variants: [
      { label: 'Standard', price: 249 },
      { label: 'Large', price: 349 }
    ],
    moq: 'Ask on WhatsApp for hotel & bulk quantities.'
  },
  {
    id: 'p7',
    section: 'furnishing',
    category: 'Furniture',
    name: 'Sofa & Sofa cum Bed',
    price: 0,
    fromPrice: 0,
    imgIdx: 5,
    inStock: true,
    desc: 'Custom-built sofas and space-saving sofa cum beds with choice of fabric.',
    variantLabel: 'Type',
    variants: [{ label: '3-Seater' }, { label: 'Sofa cum Bed' }, { label: 'L-Shape' }],
    moq: 'Price depends on size and fabric — request a WhatsApp quote.'
  },
  {
    id: 'p8',
    section: 'furnishing',
    category: 'Furniture',
    name: 'Sofa Repairing',
    price: 0,
    fromPrice: 0,
    imgIdx: 6,
    inStock: true,
    desc: 'Complete re-upholstery, foam replacement and fabric refresh for old sofas.',
    moq: 'Send a photo of your sofa on WhatsApp for an instant estimate.'
  },
  {
    id: 'p9',
    section: 'furnishing',
    category: 'Home',
    name: 'Curtain Fabrics & Blinds',
    price: 0,
    fromPrice: 0,
    imgIdx: 7,
    inStock: true,
    desc: 'Cut-to-length curtain fabrics, wooden, roller & zebra blinds for homes and offices.',
    moq: 'Custom measurements supported — enquire on WhatsApp.'
  },
  {
    id: 'p10',
    section: 'furnishing',
    category: 'Furniture',
    name: 'Mattresses',
    price: 0,
    fromPrice: 0,
    imgIdx: 8,
    inStock: true,
    desc: 'Orthopedic, foam and coir mattresses in single, double and custom sizes.',
    moq: 'Pan-India & Mumbai delivery arranged.'
  },
  {
    id: 'p11',
    section: 'furnishing',
    category: 'Furniture',
    name: 'Cotton Mattresses',
    price: 0,
    fromPrice: 0,
    imgIdx: 8,
    inStock: true,
    desc: 'Traditional soft cotton mattresses (gaddi) ideal for homes, hostels and events.',
    moq: 'Wholesale bulk orders welcome.'
  },
  {
    id: 'p12',
    section: 'furnishing',
    category: 'Home',
    name: 'Carpet',
    price: 0,
    fromPrice: 0,
    imgIdx: 9,
    inStock: true,
    desc: 'Room carpets, hall runners and festive flooring mats in varied patterns.',
    moq: 'Per sq. ft. & roll rates available for events and bulk buyers.'
  },
  {
    id: 'p13',
    section: 'events',
    category: 'Events',
    name: 'Mandap Clothes',
    price: 0,
    fromPrice: 0,
    imgIdx: 10,
    inStock: true,
    desc: 'Full range of wedding mandap cloth, backdrops, drapes and stage fabrics.',
    moq: 'Wholesale event-planner rates on roll & bulk orders.'
  },
  {
    id: 'p14',
    section: 'events',
    category: 'Events',
    name: 'Decoration Items',
    price: 0,
    fromPrice: 0,
    imgIdx: 10,
    inStock: true,
    desc: 'Wedding, stage, home and festive decoration essentials ready for bulk dispatch.',
    moq: 'Delivery all over India for decorators & retailers.'
  },
  {
    id: 'p15',
    section: 'events',
    category: 'Events',
    name: 'Electric Decoration',
    price: 0,
    fromPrice: 0,
    imgIdx: 11,
    inStock: true,
    desc: 'Festive lighting, decorative string lights and event electric decor essentials.',
    moq: 'Bulk Diwali, wedding & function orders welcome.'
  },
  {
    id: 'p16',
    section: 'events',
    category: 'Uniforms',
    name: 'All Kind of Uniforms',
    price: 0,
    fromPrice: 0,
    imgIdx: 12,
    inStock: true,
    desc: 'School, hotel, chef, hospital, security and corporate uniforms stitched to order.',
    moq: 'Custom logo/colour orders accepted for 20+ sets.'
  },
  // Sister counter: Krishna Enterprises (kept neatly under Mobile & Tech section)
  {
    id: 'p17',
    section: 'tech',
    category: 'Mobiles',
    name: 'New Mobiles & Accessories',
    price: 0,
    fromPrice: 6999,
    imgIdx: 13,
    inStock: true,
    desc: 'Latest 4G/5G smartphones and accessories at Krishna Enterprises (Lohar Chawl).',
    moq: 'Ask for today’s counter price on WhatsApp (98923 31703).'
  },
  {
    id: 'p18',
    section: 'tech',
    category: 'Accessories',
    name: 'Phone Accessories',
    price: 0,
    fromPrice: 99,
    imgIdx: 14,
    inStock: true,
    desc: 'Tempered glass, fast chargers, cables, covers, earphones and power banks.',
    moq: 'Retail & bulk counter supply at Lohar Chawl.'
  },
  {
    id: 'p19',
    section: 'tech',
    category: 'Computers',
    name: 'Laptop Accessories & Computers',
    price: 0,
    fromPrice: 299,
    imgIdx: 15,
    inStock: true,
    desc: 'Desktop PCs, chargers, keyboards, mice, laptop bags and office supplies.',
    moq: 'Custom config quotes on WhatsApp.'
  },
  {
    id: 'p20',
    section: 'tech',
    category: 'Services',
    name: 'Mobile Repairing & Recharge',
    price: 0,
    fromPrice: 299,
    imgIdx: 13,
    inStock: true,
    desc: 'All types of mobile repairing & servicing, prepaid/postpaid recharge & money transfer.',
    moq: 'Walk in at 34 Kitchen Garden Lane (Lohar Chawl) or WhatsApp.'
  }
];

export const SECTION_LABELS = {
  furnishing: { label: 'Home & Decor', tagClass: 'tag-d' },
  events: { label: 'Mandap & Uniforms', tagClass: 'tag-d' },
  tech: { label: 'Krishna Tech', tagClass: 'tag-k' }
};
