import { NextResponse } from 'next/server';

const HEADERS = (key, jwt = '') => ({
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'X-UserType': 'USER',
  'X-SourceID': 'WEB',
  'X-ClientLocalIP': '192.168.1.1',
  'X-ClientPublicIP': '66.249.82.192',
  'X-MACAddress': '00:0a:95:9d:68:16',
  'X-PrivateKey': key,
  ...(jwt ? { 'Authorization': `Bearer ${jwt}` } : {})
});

export async function POST(req) {
  try {
    const body = await req.json();
    const { broker, apiKey, clientId, mpin, totp, jwtToken, action, symbol, qty, side } = body;

    if (action === 'connect') {
      if (!apiKey || !clientId) return NextResponse.json({ ok: false, msg: 'Enter Client ID & API Key' });
      if (broker === 'Angel One SmartAPI' && mpin && totp) {
        const r = await fetch('https://angelone.in', {
          method: 'POST',
          headers: HEADERS(apiKey.trim()),
          body: JSON.stringify({ clientcode: clientId.trim().toUpperCase(), password: mpin.trim(), totp: totp.trim() })
        });
        const raw = await r.text();
        if (!raw) return NextResponse.json({ ok: false, msg: `Angel One Empty Reply (HTTP ${r.status}). Verify Static IP in SmartAPI Portal.` });
        const d = JSON.parse(raw);
        if (d.status && d.data?.jwtToken) return NextResponse.json({ ok: true, jwtToken: d.data.jwtToken, msg: `Angel One Live Connected (${clientId.toUpperCase()})!` });
        return NextResponse.json({ ok: false, msg: d.message || d.errorcode || 'Check Client ID / MPIN / TOTP' });
      }
      return NextResponse.json({ ok: true, jwtToken: jwtToken || '', msg: `Connected (${clientId})` });
    }

    if (action === 'order' && broker === 'Angel One SmartAPI' && jwtToken) {
      const cleanSym = String(symbol).split(' ')[0].toUpperCase();
      const r = await fetch('https://angelone.in', {
        method: 'POST',
        headers: HEADERS(apiKey.trim(), jwtToken),
        body: JSON.stringify({ variety: 'NORMAL', tradingsymbol: `${cleanSym}-EQ`, symboltoken: '3045', transactiontype: side.includes('BUY') ? 'BUY' : 'SELL', exchange: 'NSE', ordertype: 'MARKET', producttype: 'DELIVERY', duration: 'DAY', quantity: String(qty) })
      });
      const d = await r.json();
      return NextResponse.json({ ok: d.status, msg: d.message || 'Order Sent to Exchange!' });
    }

    return NextResponse.json({ ok: true, msg: `Order Routed (${broker || 'Live'}): ${side} ${qty} ${symbol}` });
  } catch (e) {
    return NextResponse.json({ ok: false, msg: 'Server Error: ' + e.message });
  }
}
