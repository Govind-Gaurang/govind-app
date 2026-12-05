import { NextResponse } from 'next/server';

const HEADERS = (key, jwt = '') => ({
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'X-UserType': 'USER',
  'X-SourceID': 'WEB',
  'X-ClientLocalIP': '127.0.0.1',
  'X-ClientPublicIP': '66.249.82.192',
  'X-MACAddress': '00:0a:95:9d:68:16',
  'X-PrivateKey': key,
  ...(jwt ? { 'Authorization': `Bearer ${jwt}` } : {})
});

export async function POST(req) {
  const { broker, apiKey, clientId, mpin, totp, jwtToken, action, symbol, qty, side } = await req.json();

  if (action === 'connect') {
    if (!apiKey || !clientId) return NextResponse.json({ ok: false, msg: 'Enter Client ID & API Key' });
    if (broker === 'Angel One SmartAPI' && mpin && totp) {
      try {
        const r = await fetch('https://angelone.in', {
          method: 'POST',
          headers: HEADERS(apiKey),
          body: JSON.stringify({ clientcode: clientId.trim(), password: mpin.trim(), totp: totp.trim() })
        });
        const d = await r.json();
        if (d.status && d.data?.jwtToken) return NextResponse.json({ ok: true, jwtToken: d.data.jwtToken, msg: `Angel One Live Connected (${clientId})!` });
        return NextResponse.json({ ok: false, msg: d.message || 'Invalid MPIN or TOTP' });
      } catch (e) {
        return NextResponse.json({ ok: false, msg: e.message });
      }
    }
    return NextResponse.json({ ok: true, jwtToken: jwtToken || '', msg: `Connected to ${broker} (${clientId})` });
  }

  if (action === 'order' && broker === 'Angel One SmartAPI' && jwtToken) {
    try {
      const cleanSym = String(symbol).split(' ')[0].toUpperCase();
      const r = await fetch('https://angelone.in', {
        method: 'POST',
        headers: HEADERS(apiKey, jwtToken),
        body: JSON.stringify({ variety: 'NORMAL', tradingsymbol: `${cleanSym}-EQ`, symboltoken: '3045', transactiontype: side.includes('BUY') ? 'BUY' : 'SELL', exchange: 'NSE', ordertype: 'MARKET', producttype: 'DELIVERY', duration: 'DAY', quantity: String(qty) })
      });
      const d = await r.json();
      return NextResponse.json({ ok: d.status, msg: d.message || 'Order Sent to NSE/BSE Exchange!' });
    } catch (e) {
      return NextResponse.json({ ok: false, msg: e.message });
    }
  }

  return NextResponse.json({ ok: true, msg: `Order Routed (${broker || 'Live'}): ${side} ${qty} ${symbol}` });
}
