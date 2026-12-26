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
  { name: 'Home', section: 'furnishing', image: '/cat-home.jpg', imgIdx: 0 },
  { name: 'Furniture', section: 'furnishing', image: '/cat-furniture.jpg', imgIdx: 5 },
  { name: 'Events', section: 'events', image: '/cat-events.jpg', imgIdx: 10 },
  { name: 'Uniforms', section: 'events', image: '/cat-uniforms.jpg', imgIdx: 12 },
  { name: 'Mobiles', section: 'tech', image: '/cat-mobiles.jpg', imgIdx: 13 },
  { name: 'Accessories', section: 'tech', image: '/cat-accessories.jpg', imgIdx: 14 },
  { name: 'Computers', section: 'tech', image: '/cat-computers.jpg', imgIdx: 15 },
  { name: 'Services', section: 'tech', image: '/cat-services.jpg', imgIdx: 13 }
];

// Default items removed for now — owner can add real items anytime via #owner
export const DEFAULT_PRODUCTS = [];

export const SECTION_LABELS = {
  furnishing: { label: 'Home & Decor', tagClass: 'tag-d' },
  events: { label: 'Mandap & Uniforms', tagClass: 'tag-d' },
  tech: { label: 'Krishna Tech', tagClass: 'tag-k' }
};
