import { angelCall, getActiveSession, resolveInstrument, jsonError } from '../../../../lib/angel/core';

export const dynamic = 'force-dynamic';

const TYPES = ['MARKET', 'LIMIT', 'STOPLOSS_LIMIT', 'STOPLOSS_MARKET'];
const PRODUCTS = ['INTRADAY', 'DELIVERY'];

export async function POST(request) {
  let b;
  try { b = await request.json(); } catch { return jsonError('Invalid JSON body.', 400); }

  const s = await getActiveSession(request);
  if (!s?.j) return jsonError('Angel One auto-login failed. Verify Vercel credentials.', 401);
  if (b?.confirm !== true) return jsonError('Order confirmation required.', 400);

  const base = '/rest/secure/angelbroking/order/v1';

  if (b.action === 'cancel') {
    if (!b.orderid) return jsonError('orderid is required.', 400);
    const r = await angelCall(request, `${base}/cancelOrder`, { method: 'POST', jwt: s.j, body: { variety: 'NORMAL', orderid: String(b.orderid) } });
    return r.ok ? Response.json({ ok: true, data: r.data }) : jsonError(r.message, r.status);
  }

  const side = String(b.side || '').toUpperCase();
  const qty = Number(b.qty);
  const orderType = String(b.orderType || 'MARKET').toUpperCase();
  const product = String(b.product || 'INTRADAY').toUpperCase();
  const price = Number(b.price || 0);
  const trigger = Number(b.triggerPrice || 0);
  const maxQty = Number(process.env.ANGEL_MAX_QTY || 1000);

  if (!['BUY', 'SELL'].includes(side)) return jsonError('side must be BUY or SELL.', 400);
  if (!Number.isInteger(qty) || qty < 1 || qty > maxQty) return jsonError(`qty must be between 1 and ${maxQty}.`, 400);
  if (!TYPES.includes(orderType)) return jsonError(`Invalid orderType.`, 400);
  if (!PRODUCTS.includes(product)) return jsonError('product must be INTRADAY or DELIVERY.', 400);

  const inst = await resolveInstrument(request, String(b.symbol || ''), s.j);
  if (!inst) return jsonError(`Symbol ${b.symbol} not found in Angel One.`, 404);

  const body = {
    variety: orderType.startsWith('STOPLOSS') ? 'STOPLOSS' : 'NORMAL',
    tradingsymbol: inst.tradingsymbol,
    symboltoken: inst.token,
    transactiontype: side,
    exchange: inst.exchange,
    ordertype: orderType,
    producttype: product,
    duration: 'DAY',
    price: String(orderType === 'MARKET' || orderType === 'STOPLOSS_MARKET' ? 0 : price),
    squareoff: '0',
    stoploss: '0',
    quantity: String(qty)
  };
  if (trigger > 0) body.triggerprice = String(trigger);

  const r = await angelCall(request, `${base}/placeOrder`, { method: 'POST', jwt: s.j, body });
  return r.ok ? Response.json({ ok: true, data: r.data }) : jsonError(r.message, r.status);
}
