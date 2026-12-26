import { supabase } from '../../lib/supabase';
import { normSize } from './itemUtils';

export function getSessionId() {
  try {
    let s = window.localStorage.getItem('morbi_sid');
    if (!s) {
      s = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      window.localStorage.setItem('morbi_sid', s);
    }
    return s;
  } catch (e) { return 'anon'; }
}

export function getBuyer() {
  try { return JSON.parse(window.localStorage.getItem('morbi_buyer') || '{}') || {}; } catch (e) { return {}; }
}

export function saveBuyer(b) {
  try { window.localStorage.setItem('morbi_buyer', JSON.stringify(b || {})); } catch (e) {}
}

export function trackActivity(factory, item, action, extra) {
  try {
    const ex = extra || {};
    const buyer = getBuyer();
    const payload = {
      session_id: getSessionId(),
      buyer_name: buyer.name || null,
      buyer_phone: buyer.phone || null,
      factory_id: factory && factory.id !== undefined ? String(factory.id) : '',
      factory_name: factory ? (factory.business_name || factory.name || '') : '',
      design_code: item ? String(item.design_code || item.name || '') : '',
      product_name: item ? (item.name || '') : '',
      size_key: item ? normSize(item) : '',
      finish: item ? (item.finish || '') : '',
      action_type: action,
      calculated_boxes: ex.boxes !== undefined && ex.boxes !== null ? String(ex.boxes) : '',
      room_type: ex.roomType || '',
      room_area_sqft: ex.area !== undefined && ex.area !== null ? String(ex.area) : '',
    };
    Promise.resolve(supabase.rpc('track_buyer_activity', { p: payload })).then(function () {}, function () {});
  } catch (e) {}
}
