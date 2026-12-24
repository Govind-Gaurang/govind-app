'use client';

export default function GovindSrujanPitchPage() {
  const slides = [
    {
      no: '01',
      tag: 'i-HUB GUJARAT • SRUJAN SCREENING ROUND',
      title: 'GOVIND SUPER APP (govind.shop)',
      sub: "India's 0% Commission Mobility, Heavy Logistics, Travel & Ceramic SaaS Platform",
      points: [
        'Founder: Gaurang Chavda (B.E. Civil Engineering, L.E. College, Morbi)',
        'Headquarters: Bhavnagar & Morbi, Gujarat',
        'Live MVP Platform: https://govind.shop (100% Working Prototype)'
      ]
    },
    {
      no: '02',
      tag: 'THE PROBLEM',
      title: 'High 20%–30% Commissions & Fragmented Logistics',
      sub: 'Critical market gaps in Tier-2 & Tier-3 cities like Bhavnagar, Morbi & Jamnagar',
      points: [
        'Aggregators deduct 20%–30% commission per ride, cutting driver net income.',
        'No unified digital app for Local Bike/Auto/Cab + Chhota Hathi + 26–42 Ton Heavy Trucks.',
        'Morbi ceramic factories (1,000+ units) rely on manual middlemen for truck loads & catalogs.'
      ]
    },
    {
      no: '03',
      tag: 'THE SOLUTION',
      title: '0% Commission SaaS Super App Ecosystem',
      sub: 'Drivers keep 100% of every fare — Govind earns via affordable daily SaaS passes',
      points: [
        'Rider Govind: City & Intercity Bike, Auto, Cab Economy & Cab Premium with live GPS.',
        'Heavy Logistics: Parcel, Eeco, Chhota Hathi, Bolero & 26–42 Ton Morbi Trucks.',
        'Captain Govind: ₹15–₹50/day SaaS subscription pass — zero commission cuts.',
        'Safety & AI: 112 Emergency SOS + Gujarati/Hindi/English Two-Way AI Voice Support.'
      ]
    },
    {
      no: '04',
      tag: 'POST-APPLICATION EXPANSION (NEW LIVE MODULE)',
      title: 'MORBI TILES & SANITARYWARE (govind.shop/tiles)',
      sub: 'Direct B2B2C Ceramic Showcase & 3D Room Designer integrated with Heavy Trucks',
      points: [
        'Built & launched after our initial Srujan application based on Morbi ground research.',
        '3D Room Tile Designer: Buyers enter room shape & size to preview walls & floor in 3D.',
        'Morbi Pull-Out Display Racks & Clean-Cut Factory Catalog with instant box & tonnage math.',
        'Direct truck booking handoff connects ceramic orders directly to our 26–42 Ton fleet.'
      ]
    }
  ];
  const slides2 = [
    {
      no: '05',
      tag: 'REVENUE MODEL',
      title: 'Multi-Stream SaaS & B2B Monetization',
      sub: 'Predictable, high-margin recurring revenue without hurting drivers',
      points: [
        'Driver SaaS Pass: ₹15–₹50/day (1,000 active drivers = ₹7.5 Lakh/month recurring).',
        'Morbi Factory & Showroom Plans: ₹10,000–₹15,000 digital catalog & rack listing.',
        'Travel & Ticket Margin + Verified B2B In-App Advertising.'
      ]
    },
    {
      no: '06',
      tag: 'SRUJAN GRANT UTILIZATION (₹2,50,000)',
      title: 'Milestone-Based Fund Allocation Plan',
      sub: 'Focused on Play Store scaling, driver safety, and Bhavnagar-Morbi onboarding',
      points: [
        '₹80,000 — Google Play Store Scaling, Maps/Routing APIs & Cloud Infrastructure.',
        '₹60,000 — Driver KYC Verification Engine & 112 Emergency SOS Integration.',
        '₹70,000 — Ground Onboarding of 500 Captains & 50 Morbi Ceramic Factories.',
        '₹40,000 — Trademark Registration, Legal Compliance & ISO Standards.'
      ]
    }
  ];

  const all = [...slides, ...slides2];

  return (
    <div style={{ minHeight: '100dvh', background: '#0F172A', color: '#F8FAFC', fontFamily: 'Inter, system-ui, sans-serif', padding: '16px 14px 40px' }}>
      <style>{`@media print { .no-print { display: none !important; } body { background: #fff !important; } }`}</style>
      <div style={{ maxWidth: 860, margin: '0 auto' }}>
        <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, background: '#1E293B', padding: '12px 14px', borderRadius: 16, marginBottom: 16, border: '1px solid #334155' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <a href="/" style={{ width: 34, height: 34, borderRadius: 10, background: '#0F172A', color: '#FACC15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 18, textDecoration: 'none', flexShrink: 0 }}>←</a>
            <div>
              <b style={{ color: '#FACC15', fontSize: 14.5 }}>GOVIND PITCH DECK (i-Hub Srujan)</b>
              <div style={{ fontSize: 11, color: '#CBD5E1' }}>Share this screen on Google Meet • Slot: 03:15 PM</div>
            </div>
          </div>
          <button type="button" onClick={() => window.print()}
            style={{ padding: '9px 14px', borderRadius: 12, border: 0, background: '#FACC15', color: '#0F172A', fontWeight: 900, fontSize: 12.5, cursor: 'pointer', flexShrink: 0 }}>
            Save PDF
          </button>
        </div>

        <div style={{ display: 'grid', gap: 16 }}>
          {all.map((s) => (
            <section key={s.no} style={{ background: '#FFFFFF', color: '#0F172A', borderRadius: 20, padding: '22px 20px', boxShadow: '0 8px 24px rgba(0,0,0,.25)', breakInside: 'avoid' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ background: '#FEF3C7', color: '#92400E', fontSize: 11, fontWeight: 900, padding: '4px 10px', borderRadius: 99 }}>{s.tag}</span>
                <span style={{ fontSize: 13, fontWeight: 900, color: '#64748B' }}>SLIDE {s.no} / 06</span>
              </div>
              <h2 style={{ margin: '4px 0', fontSize: 22, fontWeight: 900, color: '#0F172A' }}>{s.title}</h2>
              <p style={{ margin: '0 0 14px', fontSize: 13.5, fontWeight: 600, color: '#475569' }}>{s.sub}</p>
              <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 8, fontSize: 14.5, lineHeight: 1.5, color: '#1E293B' }}>
                {s.points.map((pt, i) => <li key={i}><b>{pt.split(':')[0]}{pt.includes(':') ? ':' : ''}</b>{pt.includes(':') ? pt.slice(pt.indexOf(':') + 1) : ''}</li>)}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
