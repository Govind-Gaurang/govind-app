export const LANGS = [
  ['gu', 'ગુજરાતી'],
  ['hi', 'हिन्दी'],
  ['en', 'English'],
  ['mr', 'मराठी'],
  ['ml', 'മലയാളം'],
  ['kn', 'ಕನ್ನಡ'],
  ['te', 'తెలుగు'],
  ['bn', 'বাংলা'],
  ['ta', 'தமிழ்'],
  ['pa', 'ਪੰਜਾਬੀ'],
];

export const CATS = [
  ['TILES', 'Tiles & Sanitary'],
  ['CIVIL', 'Civil'],
  ['COLOUR', 'Colour'],
  ['FURNITURE', 'Furniture'],
  ['OTHER', 'Other'],
];

export const SUBS_MAP = {
  CIVIL: [
    ['CEMENT_STEEL', 'Cement & Steel'],
    ['SAND_BRICKS', 'Sand / Kapchi / Bricks / AAC'],
    ['PLUMBING', 'Plumbing & Pipes'],
    ['ELECTRICAL', 'Electrical & Hardware'],
    ['CONTRACTOR', 'Civil Contractor / Engineer'],
    ['OTHER', 'Other'],
  ],
  COLOUR: [
    ['PAINT', 'Paint & Putty'],
    ['PRIMER', 'Primer & Waterproofing'],
    ['HARDWARE', 'Hardware & Tools'],
    ['OTHER', 'Other'],
  ],
  FURNITURE: [
    ['DOORS', 'Doors & Windows'],
    ['PLYWOOD', 'Plywood & Glass'],
    ['HARDWARE', 'Hardware'],
    ['OTHER', 'Other'],
  ],
  OTHER: [
    ['TRADING', 'Trading'],
    ['SERVICE', 'Service'],
    ['OTHER', 'Other'],
  ],
};

export const HUBS = [
  ['NH_8A', '8A National Highway, Morbi'],
  ['JETPAR_ROAD', 'Jetpar Road, Morbi'],
  ['LAKHDHIRPUR_ROAD', 'Lakhdhirpur Road, Morbi'],
  ['RAFALESHWAR', 'Rafaleshwar, Morbi'],
  ['THANGADH', 'Thangadh Sanitaryware Hub'],
  ['OTHER', 'Other'],
];

export const KIND_IDS = ['FACTORY', 'SHOWROOM', 'DEALER'];
export const KIND_LABEL = {
  FACTORY: 'Manufacturer / Factory',
  SHOWROOM: 'Showroom',
  DEALER: 'Dealer / Retail Shop',
};

export const TERMS = [
  '1. GOVIND ENTERPRISE operates strictly as an independent B2B/B2C digital marketplace and technology facilitator. Manufacturing quality, shade/batch consistency, and GST compliance rest with the verified Partner.',
  '2. Transparent direct pricing: the Partner must disclose the basic rate, GST, loading charges, and freight separately. No hidden charges are allowed.',
  '3. Morbi Transit & Breakage Policy: the Partner is responsible up to factory-gate loading and the weighbridge slip. The buyer must record a continuous, unedited unloading video at delivery for any transit breakage claim.',
  '4. 3D Studio & 3D House visuals are digital representations. A 5%-10% shade difference between the digital screen and the physical batch is normal and accepted.',
  '5. Orders cannot be cancelled once invoiced, loaded, or the E-Way Bill is generated.',
  '6. Data privacy: personal data is processed under the DPDP Act. Data is used only for verification, orders, and support.',
  '7. Exclusive legal jurisdiction: all disputes are subject to the courts of Gujarat, India.',
  '8. By submitting, you confirm that you are the owner or an authorised representative of this business and that all documents are genuine.',
];
const EN = {
  portal: 'GOVIND PARTNER PORTAL', studio: 'Partner Studio',
  step1: 'Language', step2: 'Login', step3: 'Business', step4: 'Location', step5: 'KYC',
  chooseLang: 'Choose your language', loginTitle: 'Login or Sign Up',
  loginSub: 'Enter your mobile number and email. New partner? You will continue to registration.',
  mobile: 'Owner 10-digit mobile', email: 'Email address', google: 'Continue with Google',
  cont: 'Continue', back: 'Back', catTitle: 'What is your business?',
  tilesKind: 'Manufacturer or Showroom?', hub: 'Select your road / hub',
  sub: 'Select your sub-category', state: 'State', city: 'City', address: 'Full address',
  kycTitle: 'Business KYC', card1: 'GST / Udyam Verification',
  gst: 'GSTIN number', gstOk: 'GSTIN checksum is valid', gstBad: 'Invalid GSTIN. Check every character.',
  gstDoc: 'GST Certificate', udyam: 'I have Udyam / Shop Act instead',
  card2: 'Firm & Showroom', firm: 'Firm / Factory / Showroom name',
  fullAddress: 'Full address', shopPhoto: 'Exterior / Showroom photo',
  card3: 'Owner & Bank', ownerName: 'Owner name', upi: 'Bank / UPI ID', ownerKyc: 'Owner selfie / ID proof',
  terms: 'I accept Govind Partner Terms & Conditions', submit: 'Submit for Verification',
  submitting: 'Saving...', photo: 'Camera or Gallery', done: 'Uploaded',
  required: 'Please complete every required field.', badPhone: 'Enter a valid 10-digit mobile number.',
  badEmail: 'Enter a valid email address.', termsRequired: 'Please accept the Terms & Conditions.',
  saved: 'Saved.', plan: 'Plan & Wallet', pdf: 'PDF Importer', catalog: 'Catalog & Rates',
  leads: 'Dealer Leads', orders: 'Orders', studioTab: '3D Studio', rates: 'My Rates',
  profile: 'Profile & GPS', logout: 'Switch', pending: 'Pending Verification',
  rejected: 'Rejected', verified: 'Verified & Live', wallet: 'Wallet',
  renew: 'Renew Plan', noDesigns: 'No designs yet. Use PDF Importer.',
  noLeads: 'No leads yet.', noOrders: 'No orders yet.', call: 'Call', join: 'Join Video',
  save: 'Save', update: 'Update', designCode: 'Design Code', size: 'Size', finish: 'Finish',
  rate: 'Rate / Box', stock: 'Stock / Box', shade: 'Shade', pcs: 'Pcs / Box', sqft: 'Sq.Ft / Box',
  brand: 'Brand', unit: 'Unit', note: 'Note', gps: 'Capture Live Shop GPS',
  adminPick: 'Admin Quick-Select Unit', addItem: 'Add Item to Rate List',
};

const T = {
  en: EN,
  gu: { ...EN, portal: 'ગોવિંદ પાર્ટનર પોર્ટલ', studio: 'પાર્ટનર સ્ટુડિયો', step1: 'ભાષા', step2: 'લોગિન', step3: 'વ્યવસાય', step4: 'લોકેશન', step5: 'KYC', chooseLang: 'તમારી ભાષા પસંદ કરો', loginTitle: 'લોગિન અથવા નોંધણી', loginSub: 'તમારો મોબાઇલ નંબર અને ઇમેઇલ લખો. નવા પાર્ટનર? નોંધણી આગળ ચાલશે.', mobile: 'માલિકનો 10 અંકનો મોબાઇલ', email: 'ઇમેઇલ સરનામું', google: 'Google સાથે આગળ વધો', cont: 'આગળ', back: 'પાછા', catTitle: 'તમારો વ્યવસાય કયો છે?', tilesKind: 'તમે ઉત્પાદક છો કે શોરૂમ?', hub: 'તમારો રોડ / હબ પસંદ કરો', sub: 'તમારી સબ-કેટેગરી પસંદ કરો', state: 'રાજ્ય', city: 'શહેર', address: 'પૂરું સરનામું', kycTitle: 'વ્યવસાય KYC', card1: 'GST / ઉદ્યમ ચકાસણી', gst: 'GSTIN નંબર', gstOk: 'GSTIN ચેકસમ સાચો છે', gstBad: 'GSTIN સાચો નથી. દરેક અક્ષર તપાસો.', gstDoc: 'GST પ્રમાણપત્ર', udyam: 'મારી પાસે ઉદ્યમ / શોપ એક્ટ છે', card2: 'ફર્મ અને શોરૂમ', firm: 'ફર્મ / ફેક્ટરી / શોરૂમનું નામ', fullAddress: 'પૂરું સરનામું', shopPhoto: 'બહારનો / શોરૂમનો ફોટો', card3: 'માલિક અને બેંક', ownerName: 'માલિકનું નામ', upi: 'બેંક / UPI ID', ownerKyc: 'માલિકનો સેલ્ફી / ID પુરાવો', terms: 'હું ગોવિંદ પાર્ટનરની શરતો અને નિયમો સ્વીકારું છું', submit: 'ચકાસણી માટે મોકલો', submitting: 'સેવ થાય છે...', photo: 'કેમેરા અથવા ગેલેરી', done: 'અપલોડ થયું', required: 'બધી જરૂરી વિગતો ભરો.', badPhone: 'માન્ય 10 અંકનો મોબાઇલ નંબર લખો.', badEmail: 'માન્ય ઇમેઇલ સરનામું લખો.', termsRequired: 'શરતો અને નિયમો સ્વીકારો.', saved: 'સેવ થયું.', plan: 'પ્લાન અને વોલેટ', pdf: 'PDF ઇમ્પોર્ટર', catalog: 'કેટલોગ અને ભાવ', leads: 'ડીલર લીડ્સ', orders: 'ઓર્ડર', studioTab: '3D સ્ટુડિયો', rates: 'મારા ભાવ', profile: 'પ્રોફાઇલ અને GPS', logout: 'બદલો', pending: 'ચકાસણી બાકી', rejected: 'નામંજૂર', verified: 'ચકાસાયેલ અને લાઇવ', wallet: 'વોલેટ', renew: 'પ્લાન રિન્યુ', noDesigns: 'હજી ડિઝાઇન નથી. PDF ઇમ્પોર્ટર વાપરો.', noLeads: 'હજી લીડ નથી.', noOrders: 'હજી ઓર્ડર નથી.', call: 'ફોન', join: 'વિડિયો જોડાઓ', save: 'સેવ', update: 'અપડેટ', designCode: 'ડિઝાઇન કોડ', size: 'સાઇઝ', finish: 'ફિનિશ', rate: 'ભાવ / બોક્સ', stock: 'સ્ટોક / બોક્સ', shade: 'શેડ', pcs: 'પીસ / બોક્સ', sqft: 'ચો.ફૂટ / બોક્સ', brand: 'બ્રાન્ડ', unit: 'એકમ', note: 'નોંધ', gps: 'દુકાનનું લાઇવ GPS લો', adminPick: 'એડમિન ક્વિક-સિલેક્ટ યુનિટ', addItem: 'નવી વસ્તુ ઉમેરો' },
  hi: { ...EN, portal: 'गोविंद पार्टनर पोर्टल', studio: 'पार्टनर स्टूडियो', step1: 'भाषा', step2: 'लॉगिन', step3: 'व्यवसाय', step4: 'लोकेशन', step5: 'KYC', chooseLang: 'अपनी भाषा चुनें', loginTitle: 'लॉगिन या साइन अप', mobile: 'मालिक का 10 अंकों का मोबाइल', email: 'ईमेल पता', google: 'Google से आगे बढ़ें', cont: 'आगे', back: 'वापस', catTitle: 'आपका व्यवसाय कौन सा है?', tilesKind: 'आप निर्माता हैं या शोरूम?', hub: 'अपना रोड / हब चुनें', sub: 'अपनी उप-श्रेणी चुनें', state: 'राज्य', city: 'शहर', address: 'पूरा पता', kycTitle: 'व्यवसाय KYC', card1: 'GST / उद्यम सत्यापन', gst: 'GSTIN नंबर', gstOk: 'GSTIN चेकसम सही है', gstBad: 'GSTIN सही नहीं है।', gstDoc: 'GST प्रमाणपत्र', udyam: 'मेरे पास उद्यम / शॉप एक्ट है', card2: 'फर्म और शोरूम', firm: 'फर्म / फैक्ट्री / शोरूम का नाम', fullAddress: 'पूरा पता', shopPhoto: 'बाहर / शोरूम की फोटो', ownerName: 'मालिक का नाम', upi: 'बैंक / UPI ID', ownerKyc: 'मालिक की सेल्फी / ID प्रमाण', terms: 'मैं गोविंद पार्टनर की शर्तें स्वीकार करता हूँ', submit: 'सत्यापन के लिए भेजें', submitting: 'सेव हो रहा है...', photo: 'कैमरा या गैलरी', done: 'अपलोड हुआ', saved: 'सेव हुआ।', plan: 'प्लान और वॉलेट', pdf: 'PDF इम्पोर्टर', catalog: 'कैटलॉग और भाव', leads: 'डीलर लीड्स', orders: 'ऑर्डर', studioTab: '3D स्टूडियो', rates: 'मेरे भाव', profile: 'प्रोफाइल और GPS', logout: 'बदलें', pending: 'सत्यापन लंबित', rejected: 'अस्वीकृत', verified: 'सत्यापित और लाइव', wallet: 'वॉलेट', renew: 'प्लान रिन्यू', call: 'कॉल', join: 'वीडियो जॉइन', save: 'सेव', update: 'अपडेट', gps: 'लाइव GPS लें', adminPick: 'एडमिन क्विक-सिलेक्ट', addItem: 'नई वस्तु जोड़ें' },
  mr: { ...EN, portal: 'गोविंद पार्टनर पोर्टल', studio: 'पार्टनर स्टुडिओ', step1: 'भाषा', step2: 'लॉगिन', step3: 'व्यवसाय', step4: 'स्थान', step5: 'KYC', chooseLang: 'तुमची भाषा निवडा', cont: 'पुढे', back: 'मागे', submit: 'पडताळणीसाठी पाठवा', save: 'सेव', update: 'अपडेट' },
  ml: { ...EN, portal: 'ഗോവിന്ദ് പാർട്ണർ പോർട്ടൽ', studio: 'പാർട്ണർ സ്റ്റുഡിയോ', step1: 'ഭാഷ', step2: 'ലോഗിൻ', step3: 'ബിസിനസ്', step4: 'ലൊക്കേഷൻ', step5: 'KYC', chooseLang: 'നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക', cont: 'തുടരുക', back: 'പിന്നോട്ട്', submit: 'പരിശോധനയ്ക്ക് അയക്കുക', save: 'സേവ്', update: 'അപ്ഡേറ്റ്' },
  kn: { ...EN, portal: 'ಗೋವಿಂದ್ ಪಾರ್ಟನರ್ ಪೋರ್ಟಲ್', studio: 'ಪಾರ್ಟನರ್ ಸ್ಟುಡಿಯೋ', step1: 'ಭಾಷೆ', step2: 'ಲಾಗಿನ್', step3: 'ವ್ಯಾಪಾರ', step4: 'ಸ್ಥಳ', step5: 'KYC', chooseLang: 'ನಿಮ್ಮ ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ', cont: 'ಮುಂದುವರಿಸಿ', back: 'ಹಿಂದೆ', submit: 'ಪರಿಶೀಲನೆಗೆ ಕಳುಹಿಸಿ', save: 'ಉಳಿಸಿ', update: 'ಅಪ್ಡೇಟ್' },
  te: { ...EN, portal: 'గోవింద్ పార్టనర్ పోర్టల్', studio: 'పార్టనర్ స్టూడియో', step1: 'భాష', step2: 'లాగిన్', step3: 'వ్యాపారం', step4: 'స్థానం', step5: 'KYC', chooseLang: 'మీ భాషను ఎంచుకోండి', cont: 'కొనసాగించు', back: 'వెనుక', submit: 'ధృవీకరణకు పంపండి', save: 'సేవ్', update: 'అప్డేట్' },
  bn: { ...EN, portal: 'গোবিন্দ পার্টনার পোর্টাল', studio: 'পার্টনার স্টুডিও', step1: 'ভাষা', step2: 'লগইন', step3: 'ব্যবসা', step4: 'অবস্থান', step5: 'KYC', chooseLang: 'আপনার ভাষা বেছে নিন', cont: 'চালিয়ে যান', back: 'পিছনে', submit: 'যাচাইয়ের জন্য পাঠান', save: 'সেভ', update: 'আপডেট' },
  ta: { ...EN, portal: 'கோவிந்த் பார்ட்னர் போர்ட்டல்', studio: 'பார்ட்னர் ஸ்டுடியோ', step1: 'மொழி', step2: 'உள்நுழை', step3: 'வணிகம்', step4: 'இடம்', step5: 'KYC', chooseLang: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்', cont: 'தொடரவும்', back: 'பின்', submit: 'சரிபார்ப்புக்கு அனுப்பு', save: 'சேமி', update: 'புதுப்பி' },
  pa: { ...EN, portal: 'ਗੋਵਿੰਦ ਪਾਰਟਨਰ ਪੋਰਟਲ', studio: 'ਪਾਰਟਨਰ ਸਟੂਡੀਓ', step1: 'ਭਾਸ਼ਾ', step2: 'ਲੌਗਇਨ', step3: 'ਕਾਰੋਬਾਰ', step4: 'ਟਿਕਾਣਾ', step5: 'KYC', chooseLang: 'ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ', cont: 'ਜਾਰੀ ਰੱਖੋ', back: 'ਪਿੱਛੇ', submit: 'ਜਾਂਚ ਲਈ ਭੇਜੋ', save: 'ਸੇਵ', update: 'ਅੱਪਡੇਟ' },
};

export function say(lang, key, vars) {
  const d = T[lang] || EN;
  let s = d[key] || EN[key] || key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] === undefined ? '' : String(vars[k])));
  return s;
}

const GST_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const GST_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function gstValid(raw) {
  const g = String(raw || '').trim().toUpperCase();
  if (!GST_RE.test(g)) return false;
  const st = Number(g.slice(0, 2));
  if (!((st >= 1 && st <= 38) || st === 97 || st === 99)) return false;
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const prod = GST_CHARS.indexOf(g[i]) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(prod / 36) + (prod % 36);
  }
  return GST_CHARS[(36 - (sum % 36)) % 36] === g[14];
}
