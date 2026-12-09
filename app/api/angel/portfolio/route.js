import { angelCall, getActiveSession, jsonError } from '../../../../lib/angel/core';

export const dynamic = 'force-dynamic';

const P = '/rest/secure/angelbroking';
const PATHS = {
  orders: `${P}/order/v1/getOrderBook`,
  positions: `${P}/order/v1/getPosition`,
  holdings: `${P}/portfolio/v1/getAllHolding`,
  margin: `${P}/user/v1/getRMS`
};
const n = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const OPEN = /open|pending|trigger|received|validation|put order|modify/i;

const shape = {
  orders: (d) =>
    (Array.isArray(d) ? d : []).map((o) => ({
      orderid: o.orderid, symbol: o.tradingsymbol, exchange: o.exchange, side: o.transactiontype, type: o.ordertype,
      product: o.producttype, qty: n(o.quantity), filled: n(o.filledshares), price: n(o.price), status: o.orderstatus || o.status,
      text: o.text || '', time: o.updatetime || o.ordertime || '', open: OPEN.test(String(o.orderstatus || o.status || '')) && !/reject|cancel|complete/i.test(String(o.orderstatus || o.status || ''))
    })),
  positions: (d) =>
    (Array.isArray(d) ? d : []).map((p) => ({
      symbol: p.tradingsymbol, exchange: p.exchange, product: p.producttype, netqty: n(p.netqty), avg: n(p.avgnetprice),
      ltp: n(p.ltp), pnl: n(p.pnl), unrealised: n(p.unrealised), realised: n(p.realised)
    })),
  holdings: (d) =>
    (Array.isArray(d?.holdings) ? d.holdings : Array.isArray(d) ? d : []).map((h) => ({
      symbol: h.tradingsymbol, exchange: h.exchange, qty: n(h.quantity), avg: n(h.averageprice), ltp: n(h.ltp), pnl: n(h.profitandloss), pnlPct: n(h.pnlpercentage)
    })),
  margin: (d) => ({ net: n(d?.net), available: n(d?.availablecash), used: n(d?.utiliseddebits), collateral: n(d?.collateral), raw: d || {} })
};

export async function GET(request) {
  const type = new URL(request.url).searchParams.get('type');
  if (!PATHS[type]) return jsonError('type must be orders, positions, holdings or margin.', 400);

  const s = await getActiveSession(request);
  if (!s?.j) return jsonError('Angel One auto-login failed. Check ANGEL_CLIENT_ID, ANGEL_MPIN & ANGEL_TOTP_SECRET in Vercel.', 401);

  const r = await angelCall(request, PATHS[type], { jwt: s.j });
  if (!r.ok) return jsonError(r.message, r.status);
  return Response.json({ type, data: shape[type](r.data), fetchedAt: Date.now() });
}
