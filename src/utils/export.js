import { DEFAULT_SETTINGS } from '../data/catalog.js';

export function isPlainObject(v) {
  return Boolean(v && typeof v === 'object' && !Array.isArray(v));
}

export function isValidProduct(p) {
  return Boolean(
    isPlainObject(p) &&
    typeof p.id === 'string' &&
    p.id.trim() &&
    typeof p.name === 'string' &&
    p.name.trim() &&
    typeof p.category === 'string' &&
    p.category.trim()
  );
}

export function resolveDefaultVariant(item) {
  if (!item || !Array.isArray(item.variants) || item.variants.length === 0) {
    return null;
  }
  const itemPrice = Number(item.price) || 0;
  if (itemPrice > 0) {
    const exact = item.variants.find(v => Number(v?.price) === itemPrice);
    if (exact) return exact;
    return { label: item.variants[0]?.label || '', price: itemPrice };
  }
  return item.variants.find(v => Number(v?.price) > 0) || null;
}

export function resolveDefaultPrice(item) {
  const itemPrice = Number(item?.price) || 0;
  if (itemPrice > 0) return itemPrice;
  return Number(resolveDefaultVariant(item)?.price) || 0;
}

export function getPhoneForItem(item, settings = DEFAULT_SETTINGS) {
  if (item?.section === 'tech') {
    return settings?.techPhone || DEFAULT_SETTINGS.techPhone;
  }
  return settings?.phone || DEFAULT_SETTINGS.phone;
}

export function cleanPhoneDigits(phone) {
  return String(phone || '').replace(/\D/g, '');
}

export function formatDisplayPhone(phone) {
  const clean = cleanPhoneDigits(phone);
  if (clean.startsWith('91') && clean.length === 12) {
    return `+91 ${clean.slice(2, 7)} ${clean.slice(7)}`;
  }
  return `+${clean}`;
}

export function buildWhatsAppUrl(phone, text = '') {
  const clean = cleanPhoneDigits(phone);
  return text ? `https://wa.me/${clean}?text=${encodeURIComponent(text)}` : `https://wa.me/${clean}`;
}

export function openWhatsApp(phone, text = '') {
  window.open(buildWhatsAppUrl(phone, text), '_blank', 'noopener');
}

export function buildOrderWhatsAppText({ brandName, entries, getItem, who, phone = '', addr }) {
  const lines = entries.map(e => {
    const item = getItem(e.id);
    const opt = e.variant ? ` (${e.variant})` : '';
    return `${item.name}${opt} x ${e.qty} = Rs ${e.price * e.qty}`;
  });
  const total = entries.reduce((sum, e) => sum + e.price * e.qty, 0);
  return `New Order — ${brandName}:\n${lines.join('\n')}\nEstimated Total: Rs ${total} + shipping\nName: ${who}${phone ? `\nPhone: ${phone}` : ''}\nAddress: ${addr}`;
}

export function buildOrderQuoteText({ brandName, phone, entries, getItem }) {
  const lines = entries.map(e => {
    const item = getItem(e.id);
    const opt = e.variant ? ` (${e.variant})` : '';
    return `${item.name}${opt} x ${e.qty} = Rs ${e.price * e.qty}`;
  });
  const total = entries.reduce((sum, e) => sum + e.price * e.qty, 0);
  return `Quote — ${brandName}\n${lines.join('\n')}\nEstimated Total: Rs ${total} + shipping\nWhatsApp: +${cleanPhoneDigits(phone)}`;
}

export function buildBulkWhatsAppText({ brandName, name, need }) {
  return `Wholesale / Bulk Enquiry — ${brandName}:\nName/Business: ${name}\nRequirement: ${need}`;
}

export function csvEscape(val) {
  const s = String(val ?? '');
  return `"${s.replace(/"/g, '""')}"`;
}

export function downloadCSV(filename, headers, rows) {
  const lines = [
    headers.map(csvEscape).join(','),
    ...rows.map(row => row.map(csvEscape).join(','))
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportProductsCSV(products) {
  const headers = [
    'ID',
    'Product Name',
    'Category',
    'Section',
    'Price (INR)',
    'Starting From (INR)',
    'In Stock',
    'Description',
    'Wholesale/MOQ Note'
  ];
  const rows = products.map(p => [
    p.id,
    p.name,
    p.category,
    p.section,
    p.price || 0,
    p.fromPrice || 0,
    p.inStock ? 'Yes' : 'No',
    p.desc || '',
    p.moq || ''
  ]);
  downloadCSV('dhairya-enterprises-products.csv', headers, rows);
}

export function exportLeadsCSV(leads) {
  const headers = ['Time', 'Type', 'Details'];
  const rows = leads.map(l => [l.time, l.type, l.text]);
  downloadCSV('dhairya-enterprises-orders-leads.csv', headers, rows);
}

export function exportCatalogueJSON({ settings, products }) {
  const payload = JSON.stringify({ settings, products }, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'dhairya-enterprises-catalogue.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseCatalogueJSON(jsonString) {
  const parsed = JSON.parse(jsonString);
  if (!isPlainObject(parsed)) {
    throw new Error('Invalid catalogue JSON root');
  }

  const hasProductsKey = 'products' in parsed && parsed.products !== undefined;
  const hasSettingsKey = 'settings' in parsed && parsed.settings !== undefined;

  let validProducts = null;
  if (hasProductsKey) {
    if (!Array.isArray(parsed.products) || parsed.products.length === 0 || !parsed.products.every(isValidProduct)) {
      throw new Error('Invalid products array in JSON');
    }
    validProducts = parsed.products;
  }

  let validSettings = null;
  if (hasSettingsKey) {
    if (!isPlainObject(parsed.settings)) {
      throw new Error('Invalid settings object in JSON');
    }
    validSettings = parsed.settings;
  }

  if (!validProducts && !validSettings) {
    throw new Error('No valid catalogue data in JSON');
  }

  return {
    products: validProducts,
    settings: validSettings
  };
}
