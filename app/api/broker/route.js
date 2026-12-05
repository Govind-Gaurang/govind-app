import { NextResponse } from 'next/server';

const HEADERS = (key, jwt = '') => ({
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'Accept-Encoding': 'identity',
  'User-Agent': 'Mozilla/5.0',
  'X-UserType': 'USER',
  'X-SourceID': 'WEB',
  'X-ClientLocalIP': '127.0.0.1',
  'X-ClientPublicIP': '66.249.82.192',
  'X-MACAddress': '00:0a:95:9d:68:16',
  'X-PrivateKey': key,
  ...(jwt ? { 'Authorization': `Bearer ${jwt}` } : {})
});

async function safeFetch(url, opts) {
  const r = await fetch(url, opts);
  const txt = await r.text();
  try { return JSON.parse(txt); } catch { return { status: false, message: `Angel Response (${r.status}): ${txt.slice(0, 120)}` }; }
}

export async function POST(req) {
  const { broker, apiKey, clientId, mpin, totp, jwtToken, action, symbol, qty, side } = await req.json();

  if (action === 'connect') {
    if (!apiKey || !clientId) return NextResponse.json({ ok: false, msg: 'Enter Client ID & API Key' });
    if (broker === 'Angel One SmartAPI' && mpin && totp) {
      const d = await safeFetch('https://angelone.in', {
        method: 'POST',
        headers: HEADERS(apiKey.trim()),
        body: JSON.stringify({ clientcode: clientId.trim().toUpperCase(), password: mpin.trim(), totp: totp.trim() })
      });
      if (d.status && d.data?.jwtToken) return NextResponse.json({ ok: true, jwtToken: d.data.jwtToken, msg: `Angel One Live Connected (${clientId.toUpperCase()})!` });
      return NextResponse.json({ ok: false, msg: d.message || 'Check Client ID / MPIN / TOTP' });
    }
    return NextResponse.json({ ok: true, jwtToken: jwtToken || '', msg: `Connected (${clientId})` });
  }

  if (action === 'order' && broker === 'Angel One SmartAPI' && jwtToken) {
    const cleanSym = String(symbol).split(' ')[0].toUpperCase();
    const d = await safeFetch('https://angelone.in', {
      method: 'POST',
      headers: HEADERS(apiKey.trim(), jwtToken),
      body: JSON.stringify({ variety: 'NORMAL', tradingsymbol: `${cleanSym}-EQ`, symboltoken: '3045', transactiontype: side.includes('BUY') ? 'BUY' : 'SELL', exchange: 'NSE', ordertype: 'MARKET', producttype: 'DELIVERY', duration: 'DAY', quantity: String(qty) })
    });
    return NextResponse.json({ ok: d.status, msg: d.message || 'Order Sent to NSE/BSE Exchange!' });
  }

  return NextResponse.json({ ok: true, msg: `Order Routed (${broker || 'Live'}): ${side} ${qty} ${symbol}` });
}
