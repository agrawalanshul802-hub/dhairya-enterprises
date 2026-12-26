import { createClient } from '@supabase/supabase-js';
import { DEFAULT_SETTINGS } from '../data/catalog.js';

let clientInstance = null;
let clientConfigKey = '';

function readSupabaseConfig() {
  const envUrl = import.meta?.env?.VITE_SUPABASE_URL || '';
  const envKey = import.meta?.env?.VITE_SUPABASE_ANON_KEY || '';
  const winConfig = typeof window !== 'undefined' ? window.DHAIRYA_CONFIG || {} : {};

  const url = String(envUrl || winConfig.SUPABASE_URL || '').trim();
  const anonKey = String(envKey || winConfig.SUPABASE_ANON_KEY || '').trim();

  return { url, anonKey };
}

export function isSupabaseEnabled() {
  const { url, anonKey } = readSupabaseConfig();
  return Boolean(url && anonKey);
}

export function getSupabaseClient() {
  const { url, anonKey } = readSupabaseConfig();
  if (!url || !anonKey) return null;

  const key = `${url}::${anonKey}`;
  if (!clientInstance || clientConfigKey !== key) {
    clientInstance = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'de_supabase_auth'
      }
    });
    clientConfigKey = key;
  }
  return clientInstance;
}

function mapRemoteProduct(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    section: row.section,
    price: Number(row.price) || 0,
    fromPrice: Number(row.from_price) || 0,
    desc: row.description || '',
    moq: row.moq || '',
    variants: Array.isArray(row.variants) && row.variants.length ? row.variants : undefined,
    variantLabel: row.variant_label || '',
    customImg: row.image_url || '',
    extraImages: Array.isArray(row.extra_images) ? row.extra_images.filter(Boolean) : [],
    imgIdx: Number.isFinite(Number(row.img_idx)) ? Number(row.img_idx) : 0,
    inStock: row.in_stock !== false
  };
}

function mapRemoteSettings(row, localSettings = {}) {
  const base = { ...DEFAULT_SETTINGS, ...localSettings };
  if (!row) return base;
  return {
    ...base,
    brandName: row.brand_name || base.brandName,
    phone: row.phone || base.phone,
    techPhone: row.tech_phone || base.techPhone,
    email: row.email || base.email,
    address: row.address || base.address,
    // Keep local SHA-256 passcode hash; never overwrite with empty or legacy plaintext
    pinHash: localSettings.pinHash || base.pinHash || DEFAULT_SETTINGS.pinHash
  };
}

function mapRemoteLead(row) {
  return {
    id: row.id,
    time: row.created_at ? new Date(row.created_at).toLocaleString('en-IN') : '',
    type: row.type || 'Enquiry',
    customerName: row.customer_name || '',
    customerPhone: row.customer_phone || '',
    address: row.address || '',
    estimatedTotal: Number(row.estimated_total) || 0,
    status: row.status || 'New',
    text: row.message || '',
    remote: true
  };
}

export async function fetchPublicCatalog(localSettings = {}) {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const [{ data: prodRows, error: prodErr }, { data: settingsRow, error: settingsErr }] = await Promise.all([
      client.from('products').select('*').order('created_at', { ascending: false }),
      client.from('settings').select('*').eq('id', 1).single()
    ]);

    if (prodErr && settingsErr) {
      return null;
    }

    return {
      products: !prodErr && Array.isArray(prodRows) ? prodRows.map(mapRemoteProduct) : null,
      settings: !settingsErr ? mapRemoteSettings(settingsRow, localSettings) : null
    };
  } catch {
    return null;
  }
}

export async function submitPublicLead({
  type,
  customerName = '',
  customerPhone = '',
  address = '',
  message,
  estimatedTotal = 0
}) {
  const client = getSupabaseClient();
  if (!client) return { ok: false, skipped: true };

  try {
    const payload = {
      type,
      customer_name: customerName,
      customer_phone: customerPhone,
      address,
      message,
      estimated_total: Number(estimatedTotal) || 0
    };
    const { error } = await client.from('orders_leads').insert([payload]);
    if (!error) {
      // Fire-and-forget instant alert (Telegram / Email via Edge Function)
      client.functions.invoke('order-notify', { body: { record: payload } }).catch(() => {});
    }
    return error ? { ok: false, error } : { ok: true };
  } catch (error) {
    return { ok: false, error };
  }
}

export async function fetchLeadsSupabase() {
  const client = getSupabaseClient();
  if (!client) return { ok: false, leads: [] };
  const session = await getSupabaseSession();
  if (!session) return { ok: false, leads: [] };

  try {
    const { data, error } = await client
      .from('orders_leads')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);
    if (error || !Array.isArray(data)) return { ok: false, error, leads: [] };
    return { ok: true, leads: data.map(mapRemoteLead) };
  } catch (error) {
    return { ok: false, error, leads: [] };
  }
}

export async function updateLeadStatusSupabase(id, status) {
  const client = getSupabaseClient();
  if (!client) return { ok: false, skipped: true };
  const session = await getSupabaseSession();
  if (!session) return { ok: false, skipped: true };

  const { error } = await client
    .from('orders_leads')
    .update({ status })
    .eq('id', id);
  return error ? { ok: false, error } : { ok: true };
}

export async function uploadProductImageSupabase(file) {
  const client = getSupabaseClient();
  if (!client || !file) return { ok: false, skipped: true };
  const session = await getSupabaseSession();
  if (!session) return { ok: false, skipped: true };

  try {
    const ext = (file.name?.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await client.storage.from('product-images').upload(path, file, {
      cacheControl: '3600',
      upsert: false
    });
    if (error) return { ok: false, error };
    const { data } = client.storage.from('product-images').getPublicUrl(path);
    return data?.publicUrl ? { ok: true, url: data.publicUrl } : { ok: false };
  } catch (error) {
    return { ok: false, error };
  }
}

export async function getSupabaseSession() {
  const client = getSupabaseClient();
  if (!client) return null;
  try {
    const { data } = await client.auth.getSession();
    return data?.session || null;
  } catch {
    return null;
  }
}

export async function signInOwnerSupabase(email, password) {
  const client = getSupabaseClient();
  if (!client) return { ok: false, error: 'Supabase not configured' };
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: error.message || 'Sign-in failed' };
  return { ok: true, session: data.session };
}

export async function signOutOwnerSupabase() {
  const client = getSupabaseClient();
  if (!client) return;
  await client.auth.signOut();
}

export async function upsertProductSupabase(product) {
  const client = getSupabaseClient();
  if (!client) return { ok: false, skipped: true };
  const session = await getSupabaseSession();
  if (!session) return { ok: false, skipped: true };

  const { error } = await client.from('products').upsert({
    id: product.id,
    name: product.name,
    category: product.category,
    section: product.section,
    price: Number(product.price) || 0,
    from_price: Number(product.fromPrice) || 0,
    description: product.desc || '',
    moq: product.moq || '',
    variants: Array.isArray(product.variants) ? product.variants : [],
    variant_label: product.variantLabel || '',
    image_url: product.customImg || '',
    extra_images: Array.isArray(product.extraImages) ? product.extraImages.slice(0, 3) : [],
    img_idx: Number(product.imgIdx) || 0,
    in_stock: product.inStock !== false,
    updated_at: new Date().toISOString()
  });

  return error ? { ok: false, error } : { ok: true };
}

export async function deleteProductSupabase(id) {
  const client = getSupabaseClient();
  if (!client) return { ok: false, skipped: true };
  const session = await getSupabaseSession();
  if (!session) return { ok: false, skipped: true };

  const { error } = await client.from('products').delete().eq('id', id);
  return error ? { ok: false, error } : { ok: true };
}

export async function saveSettingsSupabase(settings) {
  const client = getSupabaseClient();
  if (!client) return { ok: false, skipped: true };
  const session = await getSupabaseSession();
  if (!session) return { ok: false, skipped: true };

  const { error } = await client
    .from('settings')
    .update({
      brand_name: settings.brandName,
      phone: settings.phone,
      tech_phone: settings.techPhone,
      email: settings.email,
      address: settings.address,
      updated_at: new Date().toISOString()
    })
    .eq('id', 1);

  return error ? { ok: false, error } : { ok: true };
}
