'use client';
import { useState, useRef } from 'react';

const RASHIS = [
  ['मेष (Aries)', 'आज नए काम की शुरुआत शुभ है, आर्थिक लाभ होगा।', 'Great day for new beginnings and financial gains.'],
  ['वृषभ (Taurus)', 'परिवार में सुख-शांति रहेगी, रुका धन मिलेगा।', 'Peace at home; stuck money may return today.'],
  ['मिथुन (Gemini)', 'व्यापार और नौकरी में तरक्की के प्रबल योग हैं।', 'Strong growth in business and career today.'],
  ['कर्क (Cancer)', 'स्वास्थ्य उत्तम रहेगा, नई साझेदारी से लाभ होगा।', 'Good health; new partnerships bring profit.'],
  ['सिंह (Leo)', 'मान-सम्मान बढ़ेगा, बड़े फैसले लेने का शुभ समय।', 'Rise in respect; auspicious time for big decisions.'],
  ['कन्या (Virgo)', 'मेहनत का पूरा फल मिलेगा, छात्रों के लिए शुभ दिन।', 'Hard work pays off; great day for students.'],
  ['तुला (Libra)', 'प्रेम संबंधों में मधुरता आएगी, यात्रा के योग हैं।', 'Sweetness in love life; auspicious travel ahead.'],
  ['वृश्चिक (Scorpio)', 'धैर्य रखें, शाम तक कोई शुभ समाचार मिलेगा।', 'Stay patient; good news expected by evening.'],
  ['धनु (Sagittarius)', 'भाग्य का पूरा साथ मिलेगा, धार्मिक रुचि बढ़ेगी।', 'Luck favors you; spiritual interest increases.'],
  ['मकर (Capricorn)', 'नई जिम्मेदारी मिलेगी, खर्च पर नियंत्रण रखें।', 'New responsibility at work; control expenses.'],
  ['कुंभ (Aquarius)', 'नए आइडिया से बड़ा फायदा और जीवनसाथी का साथ।', 'New ideas bring profit; partner supports you.'],
  ['मीन (Pisces)', 'मन प्रसन्न रहेगा, पुरानी चिंताएं दूर होंगी।', 'Happy mind; old worries fade and success follows.']
];

const ALL_STATES = [
  'Gujarat', 'Maharashtra', 'Rajasthan', 'Delhi (NCT)', 'Uttar Pradesh', 'Madhya Pradesh',
  'Bihar', 'Punjab', 'Haryana', 'West Bengal', 'Karnataka', 'Tamil Nadu', 'Telangana',
  'Andhra Pradesh', 'Kerala', 'Odisha', 'Jharkhand', 'Chhattisgarh', 'Assam', 'Uttarakhand',
  'Himachal Pradesh', 'Goa', 'Jammu & Kashmir', 'Chandigarh', 'Puducherry', 'Tripura',
  'Meghalaya', 'Manipur', 'Nagaland', 'Mizoram', 'Arunachal Pradesh', 'Sikkim', 'Ladakh',
  'Dadra & Nagar Haveli and Daman & Diu', 'Andaman & Nicobar Islands', 'Lakshadweep'
];

const ALL_LANGS = [
  'ગુજરાતી (Gujarati)', 'हिंदी (Hindi)', 'मराठी (Marathi)', 'ਪੰਜਾਬੀ (Punjabi)',
  'বাংলা (Bengali)', 'தமிழ் (Tamil)', 'తెలుగు (Telugu)', 'ಕನ್ನಡ (Kannada)',
  'മലയാളം (Malayalam)', 'ଓଡ଼ିଆ (Odia)', 'اردو (Urdu)', 'Only English'
];

export default function AstroApnaGovindPage() {
  const [lang, setLang] = useState('HI');
  const [tab, setTab] = useState('LOVE');
  const [liveGuru, setLiveGuru] = useState(null);
  const [chatMsg, setChatMsg] = useState('');
  const [chatLog, setChatLog] = useState([
    { from: 'GURU', text: '🙏 जय गोविंद! मैं हूँ Astro Govind AI Love & Life Guru (100% Free). प्यार, ब्रेकअप या शादी का सवाल पूछें!' }
  ]);
  const [bName, setBName] = useState('');
  const [gName, setGName] = useState('');
  const [dob, setDob] = useState('2000-05-15');
  const [tob, setTob] = useState('10:30');
  const [place, setPlace] = useState('Bhavnagar, Gujarat');
  const [kundliRes, setKundliRes] = useState(null);
  const [groomName, setGroomName] = useState('');
  const [groomAge, setGroomAge] = useState('');
  const [brideName, setBrideName] = useState('');
  const [brideAge, setBrideAge] = useState('');
  const [mrgState, setMrgState] = useState('Gujarat');
  const [affLang, setAffLang] = useState('ગુજરાતી (Gujarati)');
  const [mrgPlan, setMrgPlan] = useState('2499');
  const [docs, setDocs] = useState({ groomDoc: '', brideDoc: '', couplePhoto: '', witnessDocs: '', addressDoc: '' });
  const [signed, setSigned] = useState(false);
  const [mrgRes, setMrgRes] = useState(null);
  const sigRef = useRef(null);
  const drawing = useRef(false);
  function addToHome() {
    alert('📲 "Astro Apna Govind" Ready! Tap Chrome Menu (⋮) → "Add to Home screen" to install as a separate App.');
  }

  function startDraw(e) {
    drawing.current = true;
    const c = sigRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const touch = e.touches ? e.touches[0] : e;
    const ctx = c.getContext('2d');
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#1E3A8A';
    ctx.beginPath();
    ctx.moveTo(touch.clientX - rect.left, touch.clientY - rect.top);
  }

  function moveDraw(e) {
    if (!drawing.current || !sigRef.current) return;
    const c = sigRef.current;
    const rect = c.getBoundingClientRect();
    const touch = e.touches ? e.touches[0] : e;
    const ctx = c.getContext('2d');
    ctx.lineTo(touch.clientX - rect.left, touch.clientY - rect.top);
    ctx.stroke();
    setSigned(true);
  }

  function clearSig() {
    if (!sigRef.current) return;
    sigRef.current.getContext('2d').clearRect(0, 0, sigRef.current.width, sigRef.current.height);
    setSigned(false);
  }

  function askLoveGuru() {
    if (!chatMsg.trim()) return;
    const q = chatMsg.trim();
    const low = q.toLowerCase();
    let reply = lang === 'HI'
      ? '✨ धैर्य और सच्चा संवाद रखने से रिश्ता फिर मजबूत होगा। शुक्रवार को सफेद वस्तु का दान करें!'
      : '✨ Patience and honest communication will heal and strengthen your bond.';
    if (low.includes('breakup') || q.includes('दिल') || q.includes('ब्रेकअप')) {
      reply = lang === 'HI'
        ? '💛 घबराएं नहीं! 11 दिन शांत रहें, सामने से बातचीत का रास्ता खुलेगा। Astro Govind आपके साथ है!'
        : '💛 Do not panic! Stay calm for 11 days; communication will reopen soon.';
    } else if (low.includes('shadi') || low.includes('marriage') || q.includes('शादी')) {
      reply = lang === 'HI'
        ? '💍 आपकी कुंडली में विवाह के प्रबल योग हैं। कानूनी सहायता के लिए ऊपर Court Mrg टैब देखें!'
        : '💍 Strong marriage yogas active. Check the Court Mrg tab above for legal assistance!';
    }
    setChatLog([...chatLog, { from: 'YOU', text: q }, { from: 'GURU', text: reply }]);
    setChatMsg('');
  }

  function makeKundli() {
    if (!bName.trim()) { alert('Please enter Full Name!'); return; }
    const idx = (bName.length + (gName ? gName.length : 5)) % 12;
    const gun = 25 + ((bName.length * 3) % 11);
    setKundliRes({ rashi: RASHIS[idx][0], gun: gun > 36 ? 33 : gun, manglik: idx % 3 === 0 ? 'आंशिक मांगलिक (उपाय उपलब्ध)' : 'मांगलिक दोष नहीं (100% शुभ)' });
  }

  function pickDoc(key, e) {
    const f = e.target.files && e.target.files[0];
    if (f) setDocs({ ...docs, [key]: f.name });
  }

  function applyCourtMrg() {
    if (!groomName.trim() || !brideName.trim()) { alert('⚠️ दूल्हा और दुल्हन दोनों का पूरा नाम भरें!'); return; }
    if (Number(groomAge) < 21 || Number(brideAge) < 18) {
      alert('🛑 LEGAL RULE: लड़के की उम्र 21+ वर्ष और लड़की की उम्र 18+ वर्ष होनी अनिवार्य है!');
      return;
    }
    if (!docs.groomDoc || !docs.brideDoc || !docs.couplePhoto || !docs.witnessDocs || !docs.addressDoc) {
      alert('⚠️ कृपया सभी 5 अनिवार्य दस्तावेज़ अपलोड करें!');
      return;
    }
    if (!signed) {
      alert('✍️ कृपया नीचे Signature Pad पर उंगली से हस्ताक्षर (Signature) करें!');
      return;
    }
    setMrgRes({
      id: 'GOV-MRG-' + Date.now().toString().slice(-6),
      adv: 'GOVIND Verified State Advocate (' + mrgState + ' Bar Council)',
      langCopy: affLang === 'Only English' ? 'Only English Official Copy' : 'English (Mandatory) + ' + affLang,
      fee: '₹' + mrgPlan
    });
  }

  const inp = { width: '100%', padding: 9, marginBottom: 7, borderRadius: 9, border: '1px solid #CBD5E1', fontSize: 12, boxSizing: 'border-box' };

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#FFFBEB', color: '#1E1B4B', fontFamily: 'sans-serif', paddingBottom: 30 }}>
      <div style={{ background: 'linear-gradient(135deg,#4C1D95,#7C2D12)', color: '#fff', padding: '12px 14px', borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <a href="/" style={{ fontSize: 11.5, fontWeight: 'bold', color: '#FACC15', textDecoration: 'none' }}>← Back to Govind</a>
          <div style={{ display: 'flex', gap: 5 }}>
            <button onClick={addToHome} style={{ padding: '3px 8px', borderRadius: 8, border: 'none', fontSize: 10, fontWeight: 'bold', background: '#16A34A', color: '#fff' }}>➕ Home Screen</button>
            <button onClick={() => setLang('HI')} style={{ padding: '3px 7px', borderRadius: 8, border: 'none', fontSize: 10, fontWeight: 'bold', background: lang === 'HI' ? '#FACC15' : '#312E81', color: lang === 'HI' ? '#111' : '#fff' }}>हिंदी</button>
            <button onClick={() => setLang('EN')} style={{ padding: '3px 7px', borderRadius: 8, border: 'none', fontSize: 10, fontWeight: 'bold', background: lang === 'EN' ? '#FACC15' : '#312E81', color: lang === 'EN' ? '#111' : '#fff' }}>EN</button>
          </div>
        </div>
        <b style={{ fontSize: 15.5, color: '#FACC15' }}>🕉️ ASTRO APNA GOVIND</b><br />
        <small style={{ fontSize: 10.5, color: '#FDE68A' }}>1st Chat FREE • Live Kundli • Panchang • All-India Court Marriage</small>
      </div>
      <div style={{ padding: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 9 }}>
          {[['Acharya Dev', 'Vedic • 14 Yr'], ['Guru Maa Meera', 'Love & Breakup'], ['Pandit Raghav', 'Kundli & Law']].map(([n, s]) => (
            <div key={n} onClick={() => setLiveGuru({ name: n, spec: s })} style={{ background: '#fff', border: '1px solid #FDE68A', borderRadius: 10, padding: 7, textAlign: 'center', cursor: 'pointer' }}>
              <b style={{ fontSize: 10.5, color: '#4C1D95' }}>{n}</b><br />
              <small style={{ fontSize: 9, color: '#6B7280' }}>{s}</small><br />
              <span style={{ display: 'inline-block', marginTop: 3, background: '#DCFCE7', color: '#166534', fontSize: 9, fontWeight: 'bold', padding: '1px 6px', borderRadius: 6 }}>🟢 LIVE FREE</span>
            </div>
          ))}
        </div>

        {liveGuru && (
          <div style={{ background: '#1E1B4B', color: '#fff', borderRadius: 12, padding: 11, marginBottom: 10, border: '2px solid #FACC15' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <b style={{ color: '#FACC15', fontSize: 12.5 }}>🎥 LIVE SESSION: {liveGuru.name} ({liveGuru.spec})</b>
              <button onClick={() => setLiveGuru(null)} style={{ background: '#DC2626', color: '#fff', border: 'none', borderRadius: 6, padding: '2px 7px', fontSize: 10 }}>✕ End</button>
            </div>
            <p style={{ fontSize: 11, color: '#E0E7FF', margin: '6px 0' }}>🟢 Live Darbar Connected! आपका पहला 5-मिनट का परामर्श ₹0 (FREE) है — नीचे अपना सवाल लिखें।</p>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 5, marginBottom: 10 }}>
          {[['LOVE', '💖 Love Guru'], ['KUNDLI', '📜 Kundli'], ['PANCHANG', '🌞 Panchang'], ['COURT', '⚖️ Court Mrg']].map(([k, lbl]) => (
            <button key={k} onClick={() => setTab(k)} style={{ padding: '8px 4px', borderRadius: 9, border: 'none', fontWeight: 'bold', fontSize: 10.5, background: tab === k ? '#6D28D9' : '#EDE9FE', color: tab === k ? '#fff' : '#4C1D95' }}>{lbl}</button>
          ))}
        </div>

        {tab === 'LOVE' && (
          <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #DDD6FE' }}>
            <b style={{ fontSize: 13, color: '#6D28D9' }}>💖 {lang === 'HI' ? 'फ्री AI लव और लाइफ गुरु' : 'Free AI Love & Life Guru'}</b>
            <div style={{ maxHeight: 200, overflowY: 'auto', margin: '8px 0', padding: 8, background: '#FAF5FF', borderRadius: 9 }}>
              {chatLog.map((m, i) => (
                <div key={i} style={{ marginBottom: 7, textAlign: m.from === 'YOU' ? 'right' : 'left' }}>
                  <span style={{ display: 'inline-block', padding: '7px 10px', borderRadius: 10, fontSize: 11.5, background: m.from === 'YOU' ? '#6D28D9' : '#fff', color: m.from === 'YOU' ? '#fff' : '#1E1B4B', border: '1px solid #E9D5FF' }}>{m.text}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input placeholder={lang === 'HI' ? 'प्यार या शादी का सवाल लिखें...' : 'Ask love or marriage question...'} value={chatMsg} onChange={(e) => setChatMsg(e.target.value)} style={{ ...inp, marginBottom: 0 }} />
              <button onClick={askLoveGuru} style={{ padding: '0 14px', background: '#6D28D9', color: '#fff', border: 'none', borderRadius: 9, fontWeight: 'bold', fontSize: 12 }}>Ask</button>
            </div>
          </div>
        )}

        {tab === 'KUNDLI' && (
          <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #DDD6FE' }}>
            <b style={{ fontSize: 13, color: '#6D28D9' }}>📜 Free Live Kundli &amp; 36-Gun Milan</b>
            <input placeholder="Your Full Name" value={bName} onChange={(e) => setBName(e.target.value)} style={{ ...inp, marginTop: 7 }} />
            <input placeholder="Partner Name (Optional)" value={gName} onChange={(e) => setGName(e.target.value)} style={inp} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} style={inp} />
              <input type="time" value={tob} onChange={(e) => setTob(e.target.value)} style={inp} />
            </div>
            <input placeholder="Birth City" value={place} onChange={(e) => setPlace(e.target.value)} style={inp} />
            <button onClick={makeKundli} style={{ width: '100%', padding: 10, background: '#6D28D9', color: '#fff', border: 'none', borderRadius: 9, fontWeight: 'bold' }}>🔮 Generate Free Kundli →</button>
            {kundliRes && (
              <div style={{ marginTop: 9, padding: 10, background: '#F5F3FF', borderRadius: 10, fontSize: 11.5, lineHeight: 1.6 }}>
                <div><b>🌙 चंद्र राशि:</b> {kundliRes.rashi}</div>
                <div><b>💍 गुण मिलान:</b> <span style={{ color: '#16A34A', fontWeight: 'bold' }}>{kundliRes.gun} / 36 गुण</span></div>
                <div><b>🔥 मांगलिक:</b> {kundliRes.manglik}</div>
                <button onClick={() => window.print()} style={{ marginTop: 6, background: '#1E3A8A', color: '#fff', border: 'none', borderRadius: 7, padding: '5px 10px', fontSize: 11 }}>🖨️ Print / Save Kundli PDF</button>
              </div>
            )}
          </div>
        )}
        {tab === 'PANCHANG' && (
          <div style={{ background: '#fff', borderRadius: 12, padding: 11, border: '1px solid #DDD6FE' }}>
            <b style={{ fontSize: 13, color: '#7C2D12' }}>🌞 आज का पंचांग व सभी 12 राशियाँ</b>
            <div style={{ background: '#FFFBEB', padding: 8, borderRadius: 9, margin: '7px 0', fontSize: 11.5 }}>
              <b>अभिजीत मुहूर्त:</b> 12:08 PM - 12:52 PM • <b>राहुकाल:</b> 07:30 AM - 09:00 AM
            </div>
            {RASHIS.map(([r, hi, en]) => (
              <div key={r} style={{ padding: '6px 0', borderBottom: '1px solid #F3F4F6', fontSize: 11.5 }}>
                <b>{r}:</b> <span style={{ color: '#4B5563' }}>{lang === 'HI' ? hi : en}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'COURT' && (
          <div style={{ background: '#fff', borderRadius: 12, padding: 12, border: '1px solid #CBD5E1' }}>
            <b style={{ fontSize: 13.5, color: '#1E3A8A' }}>⚖️ All-India Legal Court Marriage &amp; E-Sign</b>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 6, marginTop: 7 }}>
              <input placeholder="Groom Name (लड़का)" value={groomName} onChange={(e) => setGroomName(e.target.value)} style={inp} />
              <input type="number" placeholder="Age 21+" value={groomAge} onChange={(e) => setGroomAge(e.target.value)} style={inp} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 6 }}>
              <input placeholder="Bride Name (लड़की)" value={brideName} onChange={(e) => setBrideName(e.target.value)} style={inp} />
              <input type="number" placeholder="Age 18+" value={brideAge} onChange={(e) => setBrideAge(e.target.value)} style={inp} />
            </div>
            <select value={mrgState} onChange={(e) => setMrgState(e.target.value)} style={inp}>
              {ALL_STATES.map((st) => <option key={st} value={st}>State/UT: {st} (Auto-Assign Advocate)</option>)}
            </select>
            <select value={affLang} onChange={(e) => setAffLang(e.target.value)} style={inp}>
              {ALL_LANGS.map((lg) => <option key={lg} value={lg}>Affidavit Copy 2: {lg} (+ English Mandatory)</option>)}
            </select>
            <div style={{ background: '#EFF6FF', border: '1px dashed #2563EB', borderRadius: 9, padding: 8, marginBottom: 8, fontSize: 11 }}>
              <b style={{ color: '#1E3A8A' }}>📂 Upload 5 Mandatory Documents:</b>
              <div style={{ marginTop: 4 }}>1. Groom Aadhaar + Age Proof (21+): <input type="file" onChange={(e) => pickDoc('groomDoc', e)} /> {docs.groomDoc && '✅'}</div>
              <div style={{ marginTop: 4 }}>2. Bride Aadhaar + Age Proof (18+): <input type="file" onChange={(e) => pickDoc('brideDoc', e)} /> {docs.brideDoc && '✅'}</div>
              <div style={{ marginTop: 4 }}>3. Couple Joint &amp; Passport Photo: <input type="file" onChange={(e) => pickDoc('couplePhoto', e)} /> {docs.couplePhoto && '✅'}</div>
              <div style={{ marginTop: 4 }}>4. 3 Witnesses Aadhaar + PAN: <input type="file" onChange={(e) => pickDoc('witnessDocs', e)} /> {docs.witnessDocs && '✅'}</div>
              <div style={{ marginTop: 4 }}>5. {mrgState} Residence Proof: <input type="file" onChange={(e) => pickDoc('addressDoc', e)} /> {docs.addressDoc && '✅'}</div>
            </div>
            <div style={{ background: '#F8FAFC', border: '1px solid #94A3B8', borderRadius: 9, padding: 8, marginBottom: 8, fontSize: 11 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <b>✍️ Digital Touch Signature (Groom/Bride Consent):</b>
                <button onClick={clearSig} style={{ background: '#E2E8F0', border: 'none', borderRadius: 6, padding: '2px 7px', fontSize: 10 }}>Clear</button>
              </div>
              <canvas ref={sigRef} width={300} height={70} onMouseDown={startDraw} onMouseMove={moveDraw} onMouseUp={() => (drawing.current = false)} onTouchStart={startDraw} onTouchMove={moveDraw} onTouchEnd={() => (drawing.current = false)} style={{ background: '#fff', border: '1px dashed #2563EB', borderRadius: 7, width: '100%', touchAction: 'none' }} />
              <small style={{ color: '#64748B', fontSize: 9.5 }}>* नोट: Registrar Office में विवाह तिथि पर वर-वधू व 3 गवाहों के प्रत्यक्ष हस्ताक्षर भी अनिवार्य हैं।</small>
            </div>
            <select value={mrgPlan} onChange={(e) => setMrgPlan(e.target.value)} style={inp}>
              <option value="499">₹499 — AI Self-Apply Kit</option>
              <option value="2499">₹2,499 — Online Filing &amp; Slot</option>
              <option value="7499">₹7,499 — VIP Advocate Full Support</option>
            </select>
            <button onClick={applyCourtMrg} style={{ width: '100%', padding: 11, background: '#1D4ED8', color: '#fff', border: 'none', borderRadius: 9, fontWeight: 'bold' }}>⚖️ Verify Docs, E-Sign &amp; Assign Advocate (₹{mrgPlan}) →</button>
            {mrgRes && (
              <div style={{ marginTop: 9, padding: 10, background: '#F0FDF4', border: '1px solid #86EFAC', borderRadius: 10, fontSize: 11.5, color: '#166534' }}>
                <div><b>✅ Verified &amp; E-Signed • Case ID:</b> {mrgRes.id} ({mrgRes.fee})</div>
                <div><b>👨‍⚖️ Advocate:</b> {mrgRes.adv}</div>
                <div><b>📄 Affidavit:</b> {mrgRes.langCopy}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
