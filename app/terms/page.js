'use client';

export default function TermsPdfPage() {
  const sec = { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 14, marginBottom: 12 };

  return (
    <main style={{ maxWidth: 680, margin: '0 auto', padding: 16, fontFamily: 'system-ui, -apple-system, sans-serif', color: '#0F172A', background: '#F8FAFC', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 8 }}>
        <a href="/rider" style={{ fontSize: 13.5, fontWeight: 800, color: '#2563EB', textDecoration: 'none' }}>← Back to Govind App</a>
        <button type="button" onClick={() => window.print()} style={{ padding: '9px 14px', borderRadius: 10, border: 0, background: '#0F172A', color: '#FACC15', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}>
          🖨️ Save / Print PDF
        </button>
      </div>

      <div style={{ background: '#0F172A', color: '#fff', borderRadius: 16, padding: 18, marginBottom: 14 }}>
        <div style={{ fontSize: 11, color: '#FACC15', fontWeight: 800, letterSpacing: 1 }}>LEGAL TERMS, PRIVACY &amp; REFUND POLICY</div>
        <h1 style={{ fontSize: 22, margin: '6px 0 4px' }}>GOVIND SUPER APP (govind.shop)</h1>
        <p style={{ fontSize: 12.5, color: '#CBD5E1', margin: 0 }}>Applicable to All Customers (Riders / Shippers) &amp; Independent Captains (Vehicle Owners / Drivers) across India</p>
      </div>

      <div style={sec}>
        <h2 style={{ fontSize: 16, margin: '0 0 6px', color: '#1E3A8A' }}>1. IT / SaaS Software Platform Role (0% Commission)</h2>
        <p style={{ fontSize: 13.5, lineHeight: 1.55, margin: '0 0 6px' }}>
          <b>Govind (govind.shop)</b> is strictly an Information Technology (IT) &amp; SaaS Software Platform that connects customers with independent third-party vehicle owners and drivers (Captains). Govind does NOT own any bikes, autos, cabs, Eeco, Chhota Hathi, Bolero, trucks, or containers, nor does it employ any drivers.
        </p>
        <p style={{ fontSize: 13, lineHeight: 1.55, margin: 0, color: '#334155' }}>
          <b>ગુજરાતી સ્પષ્ટતા:</b> ગોવિંદ માત્ર એક IT / SaaS સોફ્ટવેર પ્લેટફોર્મ છે જે ગ્રાહક અને સ્વતંત્ર વાહન માલિક/ડ્રાઇવરને જોડે છે. કંપની કોઈ વાહનની માલિક નથી અને રાઇડ/લોડ પર <b>0% કમિશન</b> લે છે (ડ્રાઇવર પાસેથી માત્ર સોફ્ટવેર એક્સેસ રિચાર્જ લેવામાં આવે છે).
        </p>
      </div>

      <div style={sec}>
        <h2 style={{ fontSize: 16, margin: '0 0 6px', color: '#B91C1C' }}>2. Zero Liability for Accident, Theft, Damage &amp; Delay</h2>
        <p style={{ fontSize: 13.5, lineHeight: 1.55, margin: '0 0 6px' }}>
          Any road accident, bodily injury, traffic violation, parcel theft, cargo damage, leakage, or transit delay is the <b>sole legal and financial responsibility of the independent Vehicle Owner / Driver and the Customer</b>. No legal claim, consumer complaint, or compensation demand shall lie against Govind or its founders.
        </p>
        <p style={{ fontSize: 13, lineHeight: 1.55, margin: 0, color: '#334155' }}>
          <b>અકસ્માત અને માલ ચોરી અંગે કાયદાકીય શરત:</b> મુસાફરી કે માલ પરિવહન દરમિયાન કોઈ અકસ્માત થાય, માલસામાન/પાર્સલ ચોરાય, તૂટે કે નુકસાન થાય, તો તેની સંપૂર્ણ જવાબદારી સ્વતંત્ર વાહન માલિક/ડ્રાઇવર અને ગ્રાહકની રહેશે. ગોવિંદ કંપની પર કોઈ પણ પ્રકારનો કેસ કે વળતર દાવો કરી શકાશે નહીં.
        </p>
      </div>
      <div style={sec}>
        <h2 style={{ fontSize: 16, margin: '0 0 6px', color: '#15803D' }}>3. Passenger &amp; Goods Transport Safety Rules</h2>
        <ul style={{ fontSize: 13.5, lineHeight: 1.6, margin: 0, paddingLeft: 18 }}>
          <li>Helmet (Bike) and Seatbelt (Cab) are mandatory. Verify the 4-digit OTP and vehicle plate before boarding.</li>
          <li><b>No Prohibited Items:</b> Cash, gold/jewelry, narcotics, alcohol, weapons, explosives, or illegal goods are strictly banned.</li>
          <li><b>No Passengers in Goods Vehicles:</b> Riding inside Chhota Hathi, Bolero Pickup, Medium/Heavy Trucks, or Containers is prohibited under the Motor Vehicles Act.</li>
          <li><b>Commercial Documents:</b> Shippers sending industrial/export loads must carry valid GST Invoice &amp; E-Way Bill and arrange their own transit insurance.</li>
        </ul>
      </div>

      <div id="privacy" style={sec}>
        <h2 style={{ fontSize: 16, margin: '0 0 6px', color: '#1D4ED8' }}>4. Privacy Policy</h2>
        <p style={{ fontSize: 13.5, lineHeight: 1.55, margin: 0 }}>
          We collect only essential details (Name, Phone Number, Live GPS Location during active trips, and Captain KYC documents) solely to provide software matchmaking, safety verification, and regulatory compliance. We never sell user data to third parties.
        </p>
      </div>

      <div id="refund" style={sec}>
        <h2 style={{ fontSize: 16, margin: '0 0 6px', color: '#B45309' }}>5. Refund &amp; Cancellation Policy</h2>
        <ul style={{ fontSize: 13.5, lineHeight: 1.6, margin: 0, paddingLeft: 18 }}>
          <li><b>Captain SaaS Platform Pass:</b> Software access passes (Shift / Day / Monthly) are digital services activated immediately upon payment and are non-refundable once activated. If payment is debited but the pass is not activated due to a technical error, a full refund is processed within 5–7 business days to the original payment source.</li>
          <li><b>Customer Rides &amp; Loads:</b> Customers pay drivers directly via Cash/UPI upon service completion; rides can be cancelled free of charge before Captain arrival.</li>
          <li><b>Support Contact:</b> support@govind.shop • Bhavnagar, Gujarat, India.</li>
        </ul>
      </div>

      <div style={sec}>
        <h2 style={{ fontSize: 16, margin: '0 0 6px' }}>6. Governing Law &amp; Jurisdiction</h2>
        <p style={{ fontSize: 13, lineHeight: 1.55, margin: 0, color: '#475569' }}>
          All disputes are governed by Indian law and are subject to the exclusive jurisdiction of courts in <b>Bhavnagar, Gujarat, India</b>.
        </p>
      </div>
    </main>
  );
}
