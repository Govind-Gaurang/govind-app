'use client';

import { useCallback, useEffect, useState } from 'react';
import Script from 'next/script';
import { capApi } from '../../lib/partner/client';
import CaptainSetup from './CaptainSetup';
import CaptainDashboard from './CaptainDashboard';
import SupportSheet from '../rider/SupportSheet';

const SCHEME = 'https:' + '//';
const RZP_SCRIPT = SCHEME + 'checkout.' + 'razorpay.com' + '/v1/checkout.js';

export default function GovindCaptainPage() {
  const [step, setStep] = useState(1);
  const [driver, setDriver] = useState(null);
  const [docs, setDocs] = useState([]);
  const [gps, setGps] = useState({ lat: 21.7565, lon: 72.1445, city: 'Bhavnagar' });
  const [helpOpen, setHelpOpen] = useState(false);

  const detectGps = useCallback(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      setGps((g) => ({ ...g, lat, lon }));
      try {
        const res = await fetch('/api/geo/reverse?lat=' + lat + '&lon=' + lon);
        const d = await res.json();
        if (d?.name) setGps({ lat, lon, city: d.name.split(',').slice(-2)[0]?.trim() || 'Bhavnagar' });
      } catch {}
    });
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const d = await capApi('/api/partner/profile');
      setDriver(d.driver || null);
      setDocs(d.docs || []);
      if (d.driver) setStep(d.driver.kyc_status === 'approved' ? 9 : 8);
    } catch {}
  }, []);

  useEffect(() => {
    detectGps();
    refreshProfile();
  }, [detectGps, refreshProfile]);

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100dvh', background: '#F8FAFC', color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Script src={RZP_SCRIPT} strategy="lazyOnload" />

      <div style={{ background: '#FACC15', color: '#0F172A', padding: '6px 10px', fontSize: 11.5, fontWeight: 800, textAlign: 'center' }}>
        🎉 0% Commission Pass Available! Refer fellow Captains & Riders (Earn ₹49 Bonus)
      </div>

      <header style={{ background: '#0F172A', color: '#fff', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><b style={{ fontSize: 16, color: '#FACC15' }}>🧢 GOVIND CAPTAIN</b><br /><small style={{ fontSize: 10.5, color: '#94A3B8' }}>0% Commission Driver App</small></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={() => setHelpOpen(true)} style={{ padding: '7px 11px', borderRadius: 999, border: '1px solid #334155', background: '#1E293B', color: '#fff', fontSize: 11.5, fontWeight: 700 }}>Help</button>
          <a href="tel:112" style={{ padding: '7px 11px', borderRadius: 999, background: '#DC2626', color: '#fff', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>SOS 112</a>
        </div>
      </header>

      {step === 9 && driver ? (
        <CaptainDashboard driver={driver} gps={gps} onRefresh={refreshProfile} onEditSetup={() => setStep(8)} />
      ) : (
        <CaptainSetup step={step} setStep={setStep} gps={gps} onDetectGps={detectGps} driver={driver} docs={docs} onRefresh={refreshProfile} />
      )}

      <SupportSheet open={helpOpen} onClose={() => setHelpOpen(false)} />
    </main>
  );
}
