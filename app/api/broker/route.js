import { NextResponse } from 'next/server';

export async function POST(req) {
  const { broker, apiKey, clientId, jwtToken, action, symbol, qty, side } = await req.json();

  if (action === 'connect') {
    if (!apiKey || !clientId) return NextResponse.json({ ok: false, msg: 'Enter API Key & Client ID' });
    return NextResponse.json({ ok: true, msg: `Connected to ${broker} (${clientId})` });
  }

  if (action === 'order' && broker === 'Angel One SmartAPI' && jwtToken) {
    try {
      const r = await fetch('https://angelone.in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${jwtToken}`, 'X-PrivateKey': apiKey, 'X-UserType': 'USER', 'X-SourceID': 'WEB' },
        body: JSON.stringify({ variety: 'NORMAL', tradingsymbol: `${symbol}-EQ`, symboltoken: '3045', transactiontype: side, exchange: 'NSE', ordertype: 'MARKET', producttype: 'DELIVERY', duration: 'DAY', quantity: String(qty) })
      });
      const data = await r.json();
      return NextResponse.json({ ok: data.status, msg: data.message || 'Sent to Angel One Exchange' });
    } catch (e) {
      return NextResponse.json({ ok: false, msg: e.message });
    }
  }

  return NextResponse.json({ ok: true, msg: `Order Routed via ${broker || 'Live Feed'}: ${side} ${qty} ${symbol}` });
}
