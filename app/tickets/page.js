'use client';
import { useState, useEffect } from 'react';

export default function BookApnaGovindPage() {
  const [mode, setMode] = useState('BUS');
  const [from, setFrom] = useState('Bhavnagar');
  const [to, setTo] = useState('Ahmedabad');
  const [date, setDate] = useState('2026-12-07');
  const [pax, setPax] = useState('1');
  const [results, setResults] = useState([]);
  const [selItem, setSelItem] = useState(null);
  const [passengerName, setPassengerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    try { setTickets(JSON.parse(localStorage.getItem('govind_booked_tickets') || '[]')); } catch {}
    searchNow('BUS');
  }, []);

  async function searchNow(m) {
    const activeMode = m || mode;
    setSelItem(null);
    const res = await (await fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'search', mode: activeMode, from, to, date, pax })
    })).json();
    if (res.ok) setResults(res.results);
  }

  async function confirmBooking() {
    const res = await (await fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'confirm', item: selItem, passengerName, mobile })
    })).json();
    if (!res.ok) return alert('⚠️ ' + res.msg);
    const next = [res.ticket, ...tickets];
    setTickets(next);
    localStorage.setItem('govind_booked_tickets', JSON.stringify(next));
    setSelItem(null);
    alert('✅ E-Ticket Confirmed! PNR: ' + res.ticket.pnr);
  }

  function addToPhoneHome() {
    const pinned = JSON.parse(localStorage.getItem('govind_pinned_apps') || '[]');
    if (!pinned.includes('book_apna_govind')) {
      pinned.push('book_apna_govind');
      localStorage.setItem('govind_pinned_apps', JSON.stringify(pinned));
    }
    alert('📲 "Book Apna Govind" pinned for your Phone Home Screen!\nTap Chrome Menu (⋮) → "Add to Home screen" to launch it independently.');
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'sans-serif', paddingBottom: 25 }}>
      <div style={{ background: 'linear-gradient(135deg,#0F172A,#1E3A8A)', color: '#fff', padding: '11px 12px 14px', borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <a href="/" style={{ fontSize: 11.5, fontWeight: 'bold', color: '#FACC15', textDecoration: 'none' }}>← Back to Govind</a>
          <button onClick={addToPhoneHome} style={{ background: '#FACC15', color: '#111', padding: '4px 10px', borderRadius: 12, fontSize: 10.5, fontWeight: 'bold', border: 'none' }}>➕ Add to Home Screen</button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: '#FACC15', color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: 20 }}>G</div>
          <div><b style={{ fontSize: 15, color: '#FACC15' }}>✈️ BOOK APNA GOVIND</b><br /><small style={{ fontSize: 10.5, color: '#CBD5E1' }}>Book your flight, bus, hotel • Instant PNR E-Ticket</small></div>
        </div>
      </div>

      <div style={{ padding: 11 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 9 }}>
          {[['FLIGHT', '✈️ Flight'], ['BUS', '🚌 Bus'], ['HOTEL', '🏨 Hotel']].map(([k, lbl]) => (
            <button key={k} onClick={() => { setMode(k); searchNow(k); }} style={{ padding: 9, borderRadius: 9, border: 'none', fontWeight: 'bold', fontSize: 12, background: mode === k ? '#2563EB' : '#E2E8F0', color: mode === k ? '#fff' : '#0F172A' }}>{lbl}</button>
          ))}
        </div>

        <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #CBD5E1', marginBottom: 9 }}>
          <div style={{ display: 'grid', gridTemplateColumns: mode === 'HOTEL' ? '1fr' : '1fr 1fr', gap: 6 }}>
            <input placeholder={mode === 'HOTEL' ? 'City / Area *' : 'From City *'} value={from} onChange={(e) => setFrom(e.target.value)} style={inp} />
            {mode !== 'HOTEL' && <input placeholder="To City *" value={to} onChange={(e) => setTo(e.target.value)} style={inp} />}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 6 }}>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inp} />
            <input type="number" min="1" max="9" placeholder="Guests" value={pax} onChange={(e) => setPax(e.target.value)} style={inp} />
          </div>
          <button onClick={() => searchNow(mode)} style={{ width: '100%', padding: 10, background: '#111', color: '#FACC15', border: 'none', borderRadius: 9, fontWeight: 'bold' }}>🔍 Search Live {mode} →</button>
        </div>

        {results.map((r) => (
          <div key={r.id} style={{ background: '#fff', borderRadius: 11, padding: 10, marginBottom: 7, border: '1px solid #CBD5E1', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><b style={{ fontSize: 12.5 }}>{r.title}</b><br /><small style={{ color: '#475569', fontSize: 10.5 }}>{r.time} • Base ₹{r.sub} + Fee/GST ₹{r.conv + r.gst}</small></div>
            <button onClick={() => setSelItem(r)} style={{ padding: '7px 10px', background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold', fontSize: 11.5 }}>₹{r.total} Book</button>
          </div>
        ))}

        {selItem && (
          <div style={{ background: '#FEF9C3', border: '1.5px solid #F59E0B', borderRadius: 12, padding: 11, marginBottom: 9 }}>
            <b style={{ fontSize: 12.5 }}>🎫 Confirm Booking: {selItem.title} (Total ₹{selItem.total})</b>
            <input placeholder="Passenger / Guest Full Name *" value={passengerName} onChange={(e) => setPassengerName(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            <input type="tel" maxLength={10} placeholder="10-Digit Mobile (for PNR SMS) *" value={mobile} onChange={(e) => setMobile(e.target.value)} style={inp} />
            <button onClick={confirmBooking} style={{ width: '100%', padding: 10, background: '#16A34A', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>✅ Issue Confirmed E-Ticket (₹{selItem.total}) →</button>
          </div>
        )}

        {tickets.length > 0 && (
          <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #CBD5E1' }}>
            <b style={{ fontSize: 12 }}>🎟️ My Confirmed PNR E-Tickets ({tickets.length})</b>
            {tickets.slice(0, 4).map((t) => (
              <div key={t.pnr} style={{ borderTop: '1px solid #E2E8F0', padding: '6px 0', fontSize: 11 }}>
                <b>PNR: {t.pnr}</b> • {t.title} ({t.passengerName})<br /><small style={{ color: '#16A34A' }}>{t.route} • {t.date} • Paid ₹{t.total}</small>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
