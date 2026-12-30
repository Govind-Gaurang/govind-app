import crypto from 'crypto';
import { db } from '../partner/server';

export const ACTIVE_STATUSES = new Array('SEARCHING', 'ACCEPTED', 'ARRIVING', 'ARRIVED', 'STARTED');
const TO_DB = { SEARCHING: 'searching', ACCEPTED: 'accepted', ARRIVING: 'accepted', ARRIVED: 'arrived', STARTED: 'started', COMPLETED: 'completed', CANCELLED: 'cancelled' };
const FROM_DB = { searching: 'SEARCHING', accepted: 'ACCEPTED', arrived: 'ARRIVED', started: 'STARTED', completed: 'COMPLETED', cancelled: 'CANCELLED' };

export function getCustomerId(request) {
  const hdr = String(request?.headers?.get('x-customer-id') || '').trim();
  if (hdr) return hdr.slice(0, 64);
  const ip = (request?.headers?.get('x-forwarded-for') || 'guest').split(',')[0].trim();
  const ua = request?.headers?.get('user-agent') || '';
  return 'cust_' + crypto.createHash('sha256').update(ip + '|' + ua).digest('hex').slice(0, 20);
}

export async function getOrCreateCustomer(customerId, refCode = '') {
  const { data: existing } = await db.from('customer_pins').select('*').eq('customer_id', customerId).maybeSingle();
  if (existing) return existing;

  const hash = crypto.createHash('sha256').update(customerId).digest('hex');
  const pin = String((parseInt(hash.slice(0, 8), 16) % 9000) + 1000);
  let referred_by = null;
  const code = String(refCode || '').trim().toUpperCase();
  if (code) {
    const { data: ref } = await db.from('customer_pins').select('customer_id').eq('referral_code', code).maybeSingle();
    if (ref) referred_by = code;
  }
  const { data } = await db.from('customer_pins').insert({ customer_id: customerId, pin, referred_by }).select().single();
  return data || { customer_id: customerId, pin, wallet_paise: 0 };
}

export async function publicRide(row) {
  if (!row) return null;
  let driver = null;
  if (row.driver_id) {
    const { data: d } = await db.from('drivers').select('id,full_name,phone,vehicle_number,upi_id,lat,lon').eq('id', row.driver_id).maybeSingle();
    if (d) {
      driver = { id: d.id, name: d.full_name || 'Govind Captain', phone: d.phone, vehicleNo: d.vehicle_number, upi: d.upi_id, upiId: d.upi_id, lat: d.lat, lon: d.lon };
    }
  }
  return {
    id: row.id,
    status: FROM_DB[row.status] || String(row.status || '').toUpperCase(),
    otp: row.start_pin,
    vehicle: String(row.vehicle || 'bike').toUpperCase(),
    fare: Math.round((Number(row.fare_paise) + Number(row.tip_paise || 0)) / 100),
    walletUsed: Math.round(Number(row.wallet_used_paise || 0) / 100),
    tip: Math.round(Number(row.tip_paise || 0) / 100),
    km: Number(row.km),
    pickup: { lat: row.pickup_lat, lon: row.pickup_lon },
    drop: { lat: row.drop_lat, lon: row.drop_lon },
    pickupText: row.pickup_text || 'Pickup Location',
    dropText: row.drop_text || 'Drop Location',
    stopText: row.stop_text || '',
    payMode: String(row.pay_mode || 'upi').toUpperCase(),
    driver,
    createdAt: row.created_at
  };
}
export async function createDbRide({ quote, payMode, pickupText, dropText, stopText, customerId, refCode }) {
  const cust = await getOrCreateCustomer(customerId, refCode);
  const rawPaise = Math.round(Number(quote.fare) * 100);
  const walletAvail = Number(cust?.wallet_paise || 0);
  const walletUsed = walletAvail > 0 ? Math.min(walletAvail, Math.max(0, rawPaise - 1000)) : 0;
  const netFarePaise = rawPaise - walletUsed;

  const { data, error } = await db.from('rides').insert({
    customer_id: customerId,
    status: 'searching',
    vehicle: String(quote.vehicle || 'BIKE').toLowerCase(),
    pickup_lat: quote.pickup.lat,
    pickup_lon: quote.pickup.lon,
    pickup_text: String(pickupText || '').trim() || 'Pickup Location',
    drop_lat: quote.drop.lat,
    drop_lon: quote.drop.lon,
    drop_text: String(dropText || '').trim() || 'Drop Location',
    has_stop: Boolean(quote.stop),
    stop_text: String(stopText || '').trim(),
    km: quote.km,
    fare_paise: netFarePaise,
    wallet_used_paise: walletUsed,
    pay_mode: payMode === 'CASH' ? 'cash' : 'upi',
    start_pin: cust.pin,
    city: String(quote.city || '').trim() || null,
    state_name: String(quote.state || '').trim() || null
  }).select().single();

  if (error || !data) throw new Error(error?.message || 'Could not create ride.');
  if (walletUsed > 0) {
    await db.from('customer_pins').update({ wallet_paise: walletAvail - walletUsed }).eq('customer_id', customerId);
  }
  return publicRide(data);
}

export async function getDbRide(id) {
  const { data } = await db.from('rides').select('*').eq('id', String(id || '')).maybeSingle();
  return data;
}

export async function getActiveDbRide(customerId) {
  const { data } = await db.from('rides').select('*').eq('customer_id', customerId).in('status', ['searching', 'accepted', 'arrived', 'started']).order('created_at', { ascending: false }).limit(1).maybeSingle();
  return publicRide(data);
}

export async function updateDbRide(id, patch) {
  const mapped = { ...patch };
  if (mapped.status && TO_DB[mapped.status]) mapped.status = TO_DB[mapped.status];
  const { data } = await db.from('rides').update(mapped).eq('id', String(id || '')).select().single();
  return publicRide(data);
}
