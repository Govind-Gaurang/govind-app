const ZONES = [
  [/^364001/, 'Bhavnagar GPO / City, Gujarat'], [/^364002/, 'Bhavnagar Takhteshwar / Waghawadi, Gujarat'], [/^364/, 'Bhavnagar District, Gujarat'],
  [/^360/, 'Rajkot, Gujarat'], [/^361/, 'Jamnagar, Gujarat'], [/^362/, 'Junagadh, Gujarat'], [/^363/, 'Surendranagar, Gujarat'], [/^365/, 'Amreli, Gujarat'],
  [/^370/, 'Kutch (Bhuj), Gujarat'], [/^380/, 'Ahmedabad, Gujarat'], [/^382/, 'Gandhinagar, Gujarat'], [/^384/, 'Mehsana, Gujarat'],
  [/^388/, 'Anand, Gujarat'], [/^390/, 'Vadodara, Gujarat'], [/^395/, 'Surat, Gujarat'], [/^396/, 'Valsad / Vapi, Gujarat'],
  [/^400/, 'Mumbai, Maharashtra'], [/^411/, 'Pune, Maharashtra'], [/^110/, 'New Delhi, Delhi'], [/^302/, 'Jaipur, Rajasthan'],
  [/^700/, 'Kolkata, West Bengal'], [/^560/, 'Bengaluru, Karnataka'], [/^600/, 'Chennai, Tamil Nadu'], [/^500/, 'Hyderabad, Telangana']
];

export const QUICK_APPS = [
  { k: 'bank account saving loan credit', t: '🏦 Govind Bank (0% A/C)', href: '/bank' },
  { k: 'pay upi scan money transfer', t: '💠 Govind Pay (UPI)', href: '/pay' },
  { k: 'go ride bike auto cab taxi', t: '⚡ Govind Go (Bike ₹19 • Cab ₹79)', href: '/ride' },
  { k: '108 ambulance doctor nurse medical dava', t: '🏥 Govind 108, Dr & Nurse', href: '/ambulance' },
  { k: 'astro jyotish kundli love marriage', t: '🔮 AI Jyotish & Love Guru', href: '/astro' },
  { k: 'share market stock nifty sensex', t: '📈 Govind Share Market', href: '/stocks' },
  { k: 'petrol diesel cng gas fuel', t: '⛽ Govind Petroleum & Gas', href: '/fuel' },
  { k: 'shop store bazaar gujari kirana dudh', t: '🛒 Slide 2: Gujari & All Shops', slide: 1 },
  { k: 'earn money ads channel family', t: '👑 Slide 3: Earn Family Channel', slide: 2 },
  { k: 'pm cm mla vote election politics', t: '🗳️ Slide 4: PM / CM / MLA Poll', slide: 3 },
  { k: 'school college tuition kg 10th 12th', t: '🎓 Slide 5: Online School & Tuition', slide: 4 },
  { k: 'bus hotel flight car travel ticket', t: '✈️ Slide 6: Govind Bus, Hotel & Flight', slide: 5 },
  { k: 'cricket ipl dhoni virat score', t: '🏏 Slide 7: Govind Cricket Show', slide: 6 },
  { k: 'movie bhavai drama show ticket', t: '🎭 Slide 8: Monthly Movie & Ki Bhavai', slide: 7 },
  { k: 'jeans clothes baby pani govt exam mock test', t: '👑 Slide 9: Govind Brands & Govt Exam', slide: 8 }
];

export function resolvePinInstant(pin) {
  const p = String(pin || '').trim();
  if (!/^\d{6}$/.test(p)) return '';
  const hit = ZONES.find(([rx]) => rx.test(p));
  return hit ? hit[1] : `India (${p})`;
}

export async function detectRealLocation() {
  return new Promise((resolve) => {
    const ipFallback = async () => {
      try {
        const d = await (await fetch('https://ipapi.co')).json();
        resolve({ pin: d.postal || '364001', label: `${d.city || 'Bhavnagar'}, ${d.region || 'Gujarat'}` });
      } catch {
        resolve({ pin: '364001', label: 'Bhavnagar, Gujarat' });
      }
    };
    if (!navigator.geolocation) return ipFallback();
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const r = await (await fetch(`https://openstreetmap.org{pos.coords.latitude}&lon=${pos.coords.longitude}`)).json();
          const a = r.address || {};
          const pin = a.postcode || '364001';
          const label = [a.suburb || a.town || a.city || a.state_district, a.state].filter(Boolean).join(', ') || resolvePinInstant(pin);
          resolve({ pin, label });
        } catch { ipFallback(); }
      },
      () => ipFallback(),
      { timeout: 6000, enableHighAccuracy: true }
    );
  });
}
