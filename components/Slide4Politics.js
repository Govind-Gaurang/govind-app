'use client';
import { useState } from 'react';

const LOCKS = [['Gujarat', '2027-12-01'], ['Uttar Pradesh', '2027-02-15'], ['Punjab', '2027-02-15'], ['Madhya Pradesh', '2028-11-15'], ['Rajasthan', '2028-11-20'], ['Maharashtra', '2029-10-15']];
const mk = (arr) => arr.map((r) => { const [id, name, sub, edu, st, v] = r.split('|'); return { id, name, sub, edu, st, v: Number(v) }; });

const LISTS = {
  PM: mk(['modi|Narendra Modi|Prime Minister (BJP)|MA Political Science|India|46', 'rahul|Rahul Gandhi|LoP Lok Sabha (INC)|M.Phil Cambridge|India|30', 'kejri|Arvind Kejriwal|Convener (AAP)|B.Tech IIT Kharagpur|India|14', 'nitish|Nitish Kumar|NDA Leader|B.Sc Engg NIT Patna|India|10']),
  CM: mk([
    'bhup|Bhupendra Patel|Gujarat CM|Diploma Civil Engg|Gujarat|44', 'dev|Devendra Fadnavis|Maharashtra CM|LL.B, PG Mgmt|Maharashtra|38', 'yogi|Yogi Adityanath|Uttar Pradesh CM|B.Sc Maths|Uttar Pradesh|42', 'nitishcm|Nitish Kumar|Bihar CM|B.Sc Engg NIT Patna|Bihar|28', 'bhaj|Bhajan Lal Sharma|Rajasthan CM|MA Political Science|Rajasthan|24', 'mohan|Mohan Yadav|Madhya Pradesh CM|PhD, LL.B, MBA|Madhya Pradesh|22', 'mamata|Mamata Banerjee|West Bengal CM|MA, LL.B|West Bengal|31', 'stalin|M. K. Stalin|Tamil Nadu CM|BA History|Tamil Nadu|29', 'siddha|Siddaramaiah|Karnataka CM|B.Sc, LL.B|Karnataka|26', 'pinarayi|Pinarayi Vijayan|Kerala CM|BA Economics|Kerala|23',
    'revanth|Revanth Reddy|Telangana CM|BA Osmania Univ|Telangana|25', 'naidu|N. Chandrababu Naidu|Andhra Pradesh CM|MA Economics|Andhra Pradesh|33', 'mohan_od|Mohan Charan Majhi|Odisha CM|BA, LL.B|Odisha|21', 'himanta|Himanta Biswa Sarma|Assam CM|MA, LL.B, PhD|Assam|30', 'hemant|Hemant Soren|Jharkhand CM|12th / Mech Engg|Jharkhand|20', 'vishnu|Vishnu Deo Sai|Chhattisgarh CM|Higher Secondary|Chhattisgarh|19', 'nayab|Nayab Singh Saini|Haryana CM|BA, LL.B|Haryana|21', 'pushkar|Pushkar Singh Dhami|Uttarakhand CM|LL.B, MPM|Uttarakhand|22', 'sukhu|Sukhvinder Singh Sukhu|Himachal Pradesh CM|BA, LL.B|Himachal|18', 'pramod|Pramod Sawant|Goa CM|BAMS Doctor|Goa|20',
    'mann|Bhagwant Mann|Punjab CM|B.Com 1st Year|Punjab|19', 'rekha|Rekha Gupta|Delhi CM|B.Com, LL.B (DU)|Delhi|24', 'omar|Omar Abdullah|Jammu & Kashmir CM|B.Com Sydenham|Jammu|23', 'rangasamy|N. Rangasamy|Puducherry CM|B.Com, BL|Puducherry|16', 'manik|Manik Saha|Tripura CM|MDS Dental Surgeon|Tripura|17', 'biren|N. Biren Singh|Manipur CM|BA Graduate|Manipur|15', 'conrad|Conrad Sangma|Meghalaya CM|BBA, MBA (London)|Meghalaya|18', 'neiphiu|Neiphiu Rio|Nagaland CM|BA Political Science|Nagaland|16', 'laldu|Lalduhoma|Mizoram CM|BA, Ex-IPS Officer|Mizoram|19', 'pema|Pema Khandu|Arunachal Pradesh CM|BA History (DU)|Arunachal|18', 'golay|Prem Singh Tamang|Sikkim CM|BA Graduate|Sikkim|17'
  ]),
  MLA: mk(['raghav|Raghavji Patel|Gujarat • Jamnagar Rural (Krushi Mantri)|B.Com, LL.B|Gujarat|41', 'harsh|Harsh Sanghavi|Gujarat • Majura (Home Minister)|9th Pass • Youth Leader|Gujarat|35', 'kanu|Kanubhai Desai|Gujarat • Pardi (Finance Minister)|B.Com, CA|Gujarat|15', 'jitu|Jitu Vaghani|Gujarat • Bhavnagar West MLA|B.Com, LL.B|Gujarat|9', 'eknath|Eknath Shinde|Maharashtra • Kopri-Pachpakhadi (Dy CM)|BA YCMOU|Maharashtra|34', 'ajit|Ajit Pawar|Maharashtra • Baramati (Dy CM)|12th Commerce|Maharashtra|29', 'aditya|Aaditya Thackeray|Maharashtra • Worli MLA|BA, LL.B|Maharashtra|21'])
};

const isLocked = (st) => LOCKS.some(([s, dt]) => st?.includes(s) && (new Date(dt) - Date.now()) / 86400000 <= 7 && (new Date(dt) - Date.now()) / 86400000 >= -2);

export default function Slide4Politics() {
  const [tab, setTab] = useState('PM');
  const [q, setQ] = useState('');
  const [votes, setVotes] = useState({});
  const [stars, setStars] = useState({});
  const [full, setFull] = useState(false);
  const [msg, setMsg] = useState('');
  const [chat, setChat] = useState(['Bhavnagar Citizen: Live Govind Election Drama!', 'Mumbai Voter: All 31 Indian State CMs live report!']);

  const list = LISTS[tab].filter((c) => !q || (c.name + ' ' + c.sub).toLowerCase().includes(q.toLowerCase()));
  const getV = (c) => votes[c.id] ?? c.v;
  const top4 = list.slice(0, 4);
  const total = top4.reduce((s, x) => s + getV(x), 0) || 1;
  const vote = (c) => (isLocked(c.st) ? alert(`🔒 ECI 7-Day Silence Lock Active in ${c.st}!`) : setVotes((v) => ({ ...v, [c.id]: getV(c) + 1 })));

  if (full) {
    return (
      <section style={{ position: 'fixed', inset: 0, maxWidth: 480, margin: '0 auto', background: '#090D16', color: '#fff', zIndex: 120, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontFamily: 'sans-serif' }}>
        <div style={{ background: '#7F1D1D', padding: 11, borderBottom: '2px solid #FACC15' }}>
          <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0 }}><b style={{ color: '#FACC15' }}>📺 GOVIND ELECTION DRAMA — LIVE</b><button onClick={() => setFull(false)} style={{ padding: '3px 9px', background: '#FACC15', border: 'none', borderRadius: 7, fontWeight: 'bold' }}>✕ Close</button></p>
          <div style={{ background: '#000', border: '1.5px solid #EF4444', borderRadius: 10, height: 165, marginTop: 7, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}><span style={{ background: '#DC2626', padding: '2px 7px', borderRadius: 5, fontSize: 10 }}>● LIVE SHOW</span><b style={{ color: '#FACC15', marginTop: 5 }}>GOVIND ELECTION DRAMA</b><small style={{ color: '#CBD5E1', fontSize: 10.5 }}>Auto 7-Day ECI Lock Active • Live Public Debate</small></div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', fontSize: 11.5 }}>{chat.map((m, i) => <div key={i} style={{ background: 'rgba(255,255,255,0.1)', padding: '6px 9px', borderRadius: 8, marginTop: 5 }}>{m}</div>)}</div>
        <div style={{ padding: 9, background: '#111827', display: 'flex', gap: 5 }}><input placeholder="Live comment..." value={msg} onChange={(e) => setMsg(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 8, border: 'none' }} /><button onClick={() => { if (msg.trim()) { setChat([...chat, 'Citizen: ' + msg]); setMsg(''); } }} style={{ padding: '8px 13px', background: '#FACC15', border: 'none', borderRadius: 8, fontWeight: 'bold' }}>Send</button></div>
      </section>
    );
  }

  return (
    <section style={{ padding: 11, fontSize: 11.5 }}>
      <div style={{ background: '#fff', border: '1.5px solid #1E3A8A', borderRadius: 13, padding: 10, marginBottom: 8 }}>
        <div style={{ background: '#FEF9C3', padding: '4px 6px', borderRadius: 6, marginBottom: 6, fontSize: 9.5, color: '#713F12', textAlign: 'center', fontWeight: 'bold' }}>🛡️ Auto ECI 7-Day Pre-Election Silence Lock Active • All 31 CMs</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginBottom: 6 }}>
          {[['PM', '🇮🇳 India PM'], ['CM', '🏛️ All 31 CMs'], ['MLA', '🌾 State MLA']].map(([k, lb]) => <span key={k} onClick={() => { setTab(k); setQ(''); }} style={{ padding: 7, borderRadius: 8, textAlign: 'center', fontWeight: 'bold', fontSize: 10, background: tab === k ? '#1E3A8A' : '#F1F5F9', color: tab === k ? '#FACC15' : '#111' }}>{lb}</span>)}
        </div>
        <input placeholder={tab === 'MLA' ? '🔍 Search State (Gujarat, Maharashtra...)' : '🔍 Search Any State or CM Name...'} value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', padding: 7, marginBottom: 7, borderRadius: 8, border: '1px solid #CBD5E1', boxSizing: 'border-box' }} />
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, top4.length)}, 1fr)`, gap: 5, height: 100, alignItems: 'end', background: '#F8FAFC', padding: 7, borderRadius: 9, marginBottom: 7 }}>
          {top4.map((c) => { const pct = Math.round((getV(c) / total) * 100); return <div key={c.id} onClick={() => vote(c)} style={{ textAlign: 'center' }}><small style={{ fontWeight: 'bold', fontSize: 9.5 }}>{pct}%</small><div style={{ height: Math.max(14, pct * 1.4), background: '#1E3A8A', borderRadius: '5px 5px 0 0', margin: '2px auto', width: '58%' }} /><b style={{ fontSize: 9 }}>{c.name.split(' ')[0]}</b></div>; })}
        </div>
        <div style={{ maxHeight: 270, overflowY: 'auto' }}>
          {list.map((c) => (
            <div key={c.id} style={{ borderTop: '1px solid #E2E8F0', padding: '6px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><b>{c.name}</b> <small style={{ color: '#16A34A', fontWeight: 'bold' }}>({c.sub})</small><br /><small style={{ color: '#475569', fontSize: 10 }}>🎓 {c.edu}</small></div>
              <div style={{ textAlign: 'right' }}>
                <div>{[1, 2, 3, 4, 5].map((n) => <span key={n} onClick={() => setStars((s) => ({ ...s, [c.id]: n }))} style={{ fontSize: 13 }}>{n <= (stars[c.id] || 4) ? '⭐' : '☆'}</span>)}</div>
                <button onClick={() => vote(c)} style={{ padding: '3px 8px', background: isLocked(c.st) ? '#94A3B8' : '#16A34A', color: '#fff', border: 'none', borderRadius: 6, fontSize: 10, fontWeight: 'bold' }}>{isLocked(c.st) ? '🔒 7d Lock' : `Vote (${getV(c)})`}</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <button onClick={() => setFull(true)} style={{ width: '100%', padding: 11, background: '#0F172A', color: '#FACC15', border: '2px solid #FACC15', borderRadius: 12, fontWeight: 'bold', fontSize: 12 }}>📺 Open &quot;Govind Election Drama&quot; &amp; Live Chat ↑</button>
    </section>
  );
}
