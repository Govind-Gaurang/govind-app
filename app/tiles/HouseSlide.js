'use client';
import { GOLD } from './lib';
import { useHousePlan } from './housePlanStore';

const L = {
  en: { title: 'My House Plan', empty: 'No tiles planned yet. Choose tiles from Catalog or Showrooms.', go: 'Open Catalog', rooms: 'Rooms', area: 'Area (sq.ft)', boxes: 'Boxes', tons: 'Load (Ton)', saved: 'Shortlisted tiles', veh: 'Suggested vehicle', trips: 'trips', book: 'Open Rider (then tap Truck tab)', note: 'Estimate uses the box weight saved in your plan.', loading: 'Loading...' },
  gu: { title: 'મારા ઘરનો પ્લાન', empty: 'હજી કોઈ ટાઇલ પસંદ કરી નથી. Catalog કે Showrooms માંથી ટાઇલ પસંદ કરો.', go: 'Catalog ખોલો', rooms: 'રૂમ', area: 'એરિયા (ચો.ફૂટ)', boxes: 'બોક્સ', tons: 'વજન (ટન)', saved: 'શોર્ટલિસ્ટ ટાઇલ', veh: 'સૂચવેલી ગાડી', trips: 'ફેરા', book: 'Rider ખોલો (પછી Truck ટેબ દબાવો)', note: 'અંદાજ તમારા પ્લાનમાં સાચવેલા બોક્સના વજન પ્રમાણે છે.', loading: 'લોડ થાય છે...' },
  hi: { title: 'मेरे घर का प्लान', empty: 'अभी कोई टाइल नहीं चुनी। Catalog या Showrooms से टाइल चुनें।', go: 'Catalog खोलें', rooms: 'कमरे', area: 'एरिया (वर्ग फुट)', boxes: 'बॉक्स', tons: 'वज़न (टन)', saved: 'शॉर्टलिस्ट टाइल', veh: 'सुझाया गया वाहन', trips: 'फेरे', book: 'Rider खोलें (फिर Truck टैब दबाएँ)', note: 'अनुमान आपके प्लान में सेव बॉक्स वज़न पर आधारित है।', loading: 'लोड हो रहा है...' },
};

export function recommendVehicle(tons) {
  const t = Number(tons) || 0;
  if (t <= 0) return null;
  if (t <= 1) return { name: 'Chhota Hathi (Tata Ace)', cap: '750 kg - 1 Ton', trips: 1 };
  if (t <= 2) return { name: 'Bolero Pickup', cap: '1.5 - 2 Ton', trips: 1 };
  if (t <= 9) return { name: 'Eicher / Medium Truck', cap: '4 - 9 Ton', trips: 1 };
  if (t <= 42) return { name: 'Heavy Multi-Axle Truck (10-16 Chakka)', cap: '16 - 42 Ton', trips: 1 };
  return { name: 'Heavy Multi-Axle Truck (10-16 Chakka)', cap: '16 - 42 Ton', trips: Math.ceil(t / 42) };
}

const card = { background: '#fff', borderRadius: 14, padding: 12, border: '1px solid #e5e5ea', marginBottom: 10 };
const btnA = { display: 'inline-block', padding: '10px 14px', minHeight: 40, boxSizing: 'border-box', borderRadius: 10, background: '#14110c', color: GOLD, fontSize: 13, fontWeight: 800, textDecoration: 'none', border: 0, cursor: 'pointer' };

export default function HouseSlide({ lang, onGo }) {
  const t = L[lang] || L.en;
  const { ready, totals, shortlist } = useHousePlan();
  if (!ready) return <div style={{ padding: 12, fontSize: 13 }}>{t.loading}</div>;

  const has = totals.entries > 0;
  const veh = recommendVehicle(totals.tons);
  const stat = (label, val) => (
    <div style={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
      <div style={{ fontSize: 17, fontWeight: 900 }}>{val}</div>
      <div style={{ fontSize: 12, color: '#555' }}>{label}</div>
    </div>
  );

  return (
    <div style={{ padding: 12 }}>
      <div style={{ ...card, background: '#14110c', color: '#fff', borderColor: GOLD }}>
        <div style={{ fontSize: 16, fontWeight: 900, color: GOLD }}>{t.title}</div>
      </div>

      {!has ? (
        <div style={card}>
          <div style={{ fontSize: 13.5, marginBottom: 10 }}>{t.empty}</div>
          <button type="button" style={btnA} onClick={() => onGo(0)}>{t.go}</button>
        </div>
      ) : (
        <>
          <div style={{ ...card, display: 'flex', gap: 6 }}>
            {stat(t.rooms, totals.rooms)}
            {stat(t.area, totals.sqft)}
            {stat(t.boxes, totals.boxes)}
            {stat(t.tons, totals.tons)}
          </div>
          {veh ? (
            <div style={card}>
              <div style={{ fontSize: 12.5, color: '#555' }}>{t.veh}</div>
              <div style={{ fontSize: 15, fontWeight: 800, marginTop: 2 }}>{veh.name}</div>
              <div style={{ fontSize: 13, marginTop: 2 }}>{veh.cap}{veh.trips > 1 ? ' · ' + veh.trips + ' ' + t.trips : ''}</div>
              <div style={{ fontSize: 12, color: '#666', margin: '6px 0 10px' }}>{t.note}</div>
              <a href="/rider" style={btnA}>{t.book}</a>
            </div>
          ) : null}
        </>
      )}

      <div style={{ ...card, fontSize: 13 }}>{t.saved}: <b>{shortlist.length}</b></div>
    </div>
  );
}
