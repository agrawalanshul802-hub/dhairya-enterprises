import { DEFAULT_PIN_HASH } from '../utils/security.js';

// Default store settings (editable inside Owner Panel)
export const DEFAULT_SETTINGS = {
  brandName: 'Dhairya Enterprises',
  phone: '919819363079',
  techPhone: '919892331703',
  email: 'dhairyauniform@gmail.com',
  address: 'B-432 Ground Floor, Mangaldas Market, Bldg. No. 6, Mumbai 400002',
  pinHash: DEFAULT_PIN_HASH
};

// Categories displayed on the storefront even when no products are added yet
export const DEFAULT_CATEGORIES = [
  { name: 'Home', section: 'furnishing', imgIdx: 0 },
  { name: 'Furniture', section: 'furnishing', imgIdx: 5 },
  { name: 'Events', section: 'events', imgIdx: 10 },
  { name: 'Uniforms', section: 'events', imgIdx: 12 },
  { name: 'Mobiles', section: 'tech', imgIdx: 13 },
  { name: 'Accessories', section: 'tech', imgIdx: 14 },
  { name: 'Computers', section: 'tech', imgIdx: 15 },
  { name: 'Services', section: 'tech', imgIdx: 13 }
];

// Default items removed for now — owner can add real items anytime via #owner
export const DEFAULT_PRODUCTS = [];

export const SECTION_LABELS = {
  furnishing: { label: 'Home & Decor', tagClass: 'tag-d' },
  events: { label: 'Mandap & Uniforms', tagClass: 'tag-d' },
  tech: { label: 'Krishna Tech', tagClass: 'tag-k' }
};
