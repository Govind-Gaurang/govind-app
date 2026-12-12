import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';
import { db } from '../partner/server';

const cache = new Map();

function encKey() {
  const k = process.env.SETTINGS_ENC_KEY || '';
  if (/^[0-9a-fA-F]{64}$/.test(k)) return Buffer.from(k, 'hex');
  const seed = process.env.ADMIN_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return seed ? createHash('sha256').update(`govind-vault:${seed}`).digest() : null;
}

function encrypt(plain) {
  const key = encKey();
  if (!key) throw new Error('Server encryption secret missing.');
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key, iv);
  const ct = Buffer.concat([c.update(String(plain), 'utf8'), c.final()]);
  return ['v1', iv.toString('base64'), c.getAuthTag().toString('base64'), ct.toString('base64')].join(':');
}

function decrypt(stored) {
  const key = encKey();
  const [v, iv, tag, ct] = String(stored || '').split(':');
  if (!key || v !== 'v1' || !iv || !tag || !ct) return null;
  try {
    const d = createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64'));
    d.setAuthTag(Buffer.from(tag, 'base64'));
    return Buffer.concat([d.update(Buffer.from(ct, 'base64')), d.final()]).toString('utf8');
  } catch {
    return null;
  }
}

export async function setSecret(name, value) {
  const row = { key: name, value: encrypt(value), is_secret: true, hint: String(value).slice(-4), updated_at: new Date().toISOString() };
  const { error } = await db.from('platform_settings').upsert(row, { onConflict: 'key' });
  if (error) throw new Error('Could not save the secret.');
  cache.delete(name);
}

export async function secretHint(name) {
  const { data } = await db.from('platform_settings').select('hint,updated_at').eq('key', name).eq('is_secret', true).maybeSingle();
  return data ? { set: true, hint: data.hint, updatedAt: data.updated_at } : { set: !!process.env[name], hint: process.env[name] ? String(process.env[name]).slice(-4) : '', updatedAt: null, fromEnv: !!process.env[name] };
}

export async function getSecret(name) {
  const hit = cache.get(name);
  if (hit && hit.exp > Date.now()) return hit.value;
  const { data } = await db.from('platform_settings').select('value').eq('key', name).eq('is_secret', true).maybeSingle();
  const value = (data && decrypt(data.value)) || process.env[name] || null;
  cache.set(name, { value, exp: Date.now() + 60000 });
  return value;
}
