'use client';
export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { C } from '../../../lib/tiles/theme';
import { SIZES, FINISHES, SHADES, shortSize, packingFor } from '../../../lib/tiles/specs';
import { INDIA_STATES } from '../../../lib/captain/india';
import { jitsiUrl } from '../LiveVideoHelpModal';
import { waLink } from '../itemUtils';
import PdfImporter from './PdfImporter';
import DesignStudio, { matchSizeLabel } from './DesignStudio';

const API = '/api/tiles/partner/factory';
const GOVIND_WA = process.env.NEXT_PUBLIC_GOVIND_WHATSAPP || '';
const NL = String.fromCharCode(10);

const LANGS = [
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

const CATS = [
  ['TILES', 'Tiles & Sanitary'],
  ['CIVIL', 'Civil'],
  ['COLOUR', 'Colour'],
  ['FURNITURE', 'Furniture'],
  ['OTHER', 'Other'],
];

const CIVIL_SUBS = [
  ['CEMENT_STEEL', 'Cement & Steel'],
  ['SAND_BRICKS', 'Sand / Kapchi / Bricks / AAC'],
  ['PLUMBING', 'Plumbing & Pipes'],
  ['ELECTRICAL', 'Electrical & Hardware'],
  ['CONTRACTOR', 'Civil Contractor / Engineer'],
  ['OTHER', 'Other'],
];

const COLOUR_SUBS = [
  ['PAINT', 'Paint & Putty'],
  ['PRIMER', 'Primer & Waterproofing'],
  ['HARDWARE', 'Hardware & Tools'],
  ['OTHER', 'Other'],
];

const FURNITURE_SUBS = [
  ['DOORS', 'Doors & Windows'],
  ['PLYWOOD', 'Plywood & Glass'],
  ['HARDWARE', 'Hardware'],
  ['OTHER', 'Other'],
];

const OTHER_SUBS = [
  ['TRADING', 'Trading'],
  ['SERVICE', 'Service'],
  ['OTHER', 'Other'],
];

const HUBS = [
  ['NH_8A', '8A National Highway, Morbi'],
  ['JETPAR_ROAD', 'Jetpar Road, Morbi'],
  ['LAKHDHIRPUR_ROAD', 'Lakhdhirpur Road, Morbi'],
  ['RAFALESHWAR', 'Rafaleshwar, Morbi'],
  ['THANGADH', 'Thangadh Sanitaryware Hub'],
  ['OTHER', 'Other'],
];

const KIND_IDS = ['FACTORY', 'SHOWROOM', 'DEALER'];
const KIND_LABEL = {
  FACTORY: 'Manufacturer / Factory',
  SHOWROOM: 'Showroom',
  DEALER: 'Dealer / Retail Shop',
};

const T = {
  en: {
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
    saved: 'Saved.', dash: 'Dashboard', verify: 'Verification', plan: 'Plan & Wallet',
    pdf: 'PDF Importer', catalog: 'Catalog & Rates', leads: 'Dealer Leads', orders: 'Orders',
    studioTab: '3D Studio', rates: 'My Rates', profile: 'Profile', logout: 'Switch',
    live: 'Live', pending: 'Pending', rejected: 'Rejected', verified: 'Verified',
    wallet: 'Wallet', recharge: 'Recharge', renew: 'Renew Plan', changePlan: 'Change Plan',
    noDesigns: 'No designs yet. Use PDF Importer.', noLeads: 'No leads yet.', noOrders: 'No orders yet.',
    call: 'Call', join: 'Join Video', save: 'Save', update: 'Update',
    designCode: 'Design Code', size: 'Size', finish: 'Finish', rate: 'Rate / Box',
    stock: 'Stock / Box', shade: 'Shade', pcs: 'Pcs / Box', sqft: 'Sq.Ft / Box', all: 'All',
  },
  gu: {
    portal: 'ગોવિંદ પાર્ટનર પોર્ટલ', studio: 'પાર્ટનર સ્ટુડિયો',
    step1: 'ભાષા', step2: 'લોગિન', step3: 'વ્યવસાય', step4: 'લોકેશન', step5: 'KYC',
    chooseLang: 'તમારી ભાષા પસંદ કરો', loginTitle: 'લોગિન અથવા નોંધણી',
    loginSub: 'તમારો મોબાઇલ નંબર અને ઇમેઇલ લખો. નવા પાર્ટનર? નોંધણી આગળ ચાલશે.',
    mobile: 'માલિકનો 10 અંકનો મોબાઇલ', email: 'ઇમેઇલ સરનામું', google: 'Google સાથે આગળ વધો',
    cont: 'આગળ', back: 'પાછા', catTitle: 'તમારો વ્યવસાય કયો છે?',
    tilesKind: 'તમે ઉત્પાદક છો કે શોરૂમ?', hub: 'તમારો રોડ / હબ પસંદ કરો',
    sub: 'તમારી સબ-કેટેગરી પસંદ કરો', state: 'રાજ્ય', city: 'શહેર', address: 'પૂરું સરનામું',
    kycTitle: 'વ્યવસાય KYC', card1: 'GST / ઉદ્યમ ચકાસણી',
    gst: 'GSTIN નંબર', gstOk: 'GSTIN ચેકસમ સાચો છે', gstBad: 'GSTIN સાચો નથી. દરેક અક્ષર તપાસો.',
    gstDoc: 'GST પ્રમાણપત્ર', udyam: 'મારી પાસે ઉદ્યમ / શોપ એક્ટ છે',
    card2: 'ફર્મ અને શોરૂમ', firm: 'ફર્મ / ફેક્ટરી / શોરૂમનું નામ',
    fullAddress: 'પૂરું સરનામું', shopPhoto: 'બહારનો / શોરૂમનો ફોટો',
    card3: 'માલિક અને બેંક', ownerName: 'માલિકનું નામ', upi: 'બેંક / UPI ID', ownerKyc: 'માલિકનો સેલ્ફી / ID પુરાવો',
    terms: 'હું ગોવિંદ પાર્ટનરની શરતો અને નિયમો સ્વીકારું છું', submit: 'ચકાસણી માટે મોકલો',
    submitting: 'સેવ થાય છે...', photo: 'કેમેરા અથવા ગેલેરી', done: 'અપલોડ થયું',
    required: 'બધી જરૂરી વિગતો ભરો.', badPhone: 'માન્ય 10 અંકનો મોબાઇલ નંબર લખો.',
    badEmail: 'માન્ય ઇમેઇલ સરનામું લખો.', termsRequired: 'શરતો અને નિયમો સ્વીકારો.',
    saved: 'સેવ થયું.', dash: 'ડેશબોર્ડ', verify: 'ચકાસણી', plan: 'પ્લાન અને વોલેટ',
    pdf: 'PDF ઇમ્પોર્ટર', catalog: 'કેટલોગ અને ભાવ', leads: 'ડીલર લીડ્સ', orders: 'ઓર્ડર',
    studioTab: '3D સ્ટુડિયો', rates: 'મારા ભાવ', profile: 'પ્રોફાઇલ', logout: 'બદલો',
    live: 'લાઇવ', pending: 'બાકી', rejected: 'નામંજૂર', verified: 'ચકાસાયેલ',
    wallet: 'વોલેટ', recharge: 'રિચાર્જ', renew: 'પ્લાન રિન્યુ', changePlan: 'પ્લાન બદલો',
    noDesigns: 'હજી ડિઝાઇન નથી. PDF ઇમ્પોર્ટર વાપરો.', noLeads: 'હજી લીડ નથી.', noOrders: 'હજી ઓર્ડર નથી.',
    call: 'ફોન', join: 'વિડિયો જોડાઓ', save: 'સેવ', update: 'અપડેટ',
    designCode: 'ડિઝાઇન કોડ', size: 'સાઇઝ', finish: 'ફિનિશ', rate: 'ભાવ / બોક્સ',
    stock: 'સ્ટોક / બોક્સ', shade: 'શેડ', pcs: 'પીસ / બોક્સ', sqft: 'ચો.ફૂટ / બોક્સ', all: 'બધા',
  },
  hi: {
    portal: 'गोविंद पार्टनर पोर्टल', studio: 'पार्टनर स्टूडियो',
    step1: 'भाषा', step2: 'लॉगिन', step3: 'व्यवसाय', step4: 'लोकेशन', step5: 'KYC',
    chooseLang: 'अपनी भाषा चुनें', loginTitle: 'लॉगिन या साइन अप',
    loginSub: 'अपना मोबाइल नंबर और ईमेल लिखें। नए पार्टनर? रजिस्ट्रेशन आगे चलेगा।',
    mobile: 'मालिक का 10 अंकों का मोबाइल', email: 'ईमेल पता', google: 'Google से आगे बढ़ें',
    cont: 'आगे', back: 'वापस', catTitle: 'आपका व्यवसाय कौन सा है?',
    tilesKind: 'आप निर्माता हैं या शोरूम?', hub: 'अपना रोड / हब चुनें',
    sub: 'अपनी उप-श्रेणी चुनें', state: 'राज्य', city: 'शहर', address: 'पूरा पता',
    kycTitle: 'व्यवसाय KYC', card1: 'GST / उद्यम सत्यापन',
    gst: 'GSTIN नंबर', gstOk: 'GSTIN चेकसम सही है', gstBad: 'GSTIN सही नहीं है। हर अक्षर जाँचें।',
    gstDoc: 'GST प्रमाणपत्र', udyam: 'मेरे पास उद्यम / शॉप एक्ट है',
    card2: 'फर्म और शोरूम', firm: 'फर्म / फैक्ट्री / शोरूम का नाम',
    fullAddress: 'पूरा पता', shopPhoto: 'बाहर / शोरूम की फोटो',
    card3: 'मालिक और बैंक', ownerName: 'मालिक का नाम', upi: 'बैंक / UPI ID', ownerKyc: 'मालिक की सेल्फी / ID प्रमाण',
    terms: 'मैं गोविंद पार्टनर की शर्तें और नियम स्वीकार करता हूँ', submit: 'सत्यापन के लिए भेजें',
    submitting: 'सेव हो रहा है...', photo: 'कैमरा या गैलरी', done: 'अपलोड हुआ',
    required: 'सभी जरूरी जानकारी भरें।', badPhone: 'सही 10 अंकों का मोबाइल नंबर लिखें।',
    badEmail: 'सही ईमेल पता लिखें।', termsRequired: 'शर्तें और नियम स्वीकार करें।',
    saved: 'सेव हुआ।', dash: 'डैशबोर्ड', verify: 'सत्यापन', plan: 'प्लान और वॉलेट',
    pdf: 'PDF इम्पोर्टर', catalog: 'कैटलॉग और भाव', leads: 'डीलर लीड्स', orders: 'ऑर्डर',
    studioTab: '3D स्टूडियो', rates: 'मेरे भाव', profile: 'प्रोफाइल', logout: 'बदलें',
    live: 'लाइव', pending: 'लंबित', rejected: 'अस्वीकृत', verified: 'सत्यापित',
    wallet: 'वॉलेट', recharge: 'रिचार्ज', renew: 'प्लान रिन्यू', changePlan: 'प्लान बदलें',
    noDesigns: 'अभी डिज़ाइन नहीं है। PDF इम्पोर्टर इस्तेमाल करें।', noLeads: 'अभी लीड नहीं है।', noOrders: 'अभी ऑर्डर नहीं है।',
    call: 'कॉल', join: 'वीडियो जॉइन', save: 'सेव', update: 'अपडेट',
    designCode: 'डिज़ाइन कोड', size: 'साइज़', finish: 'फिनिश', rate: 'भाव / बॉक्स',
    stock: 'स्टॉक / बॉक्स', shade: 'शेड', pcs: 'पीस / बॉक्स', sqft: 'वर्ग फुट / बॉक्स', all: 'सभी',
  },
};
T.mr = { ...T.en, portal: 'गोविंद पार्टनर पोर्टल', studio: 'पार्टनर स्टुडिओ', step1: 'भाषा', step2: 'लॉगिन', step3: 'व्यवसाय', step4: 'स्थान', step5: 'KYC', chooseLang: 'तुमची भाषा निवडा', loginTitle: 'लॉगिन किंवा नोंदणी', mobile: 'मालकाचा 10 अंकी मोबाइल', email: 'ईमेल पत्ता', google: 'Google सह पुढे जा', cont: 'पुढे', back: 'मागे', catTitle: 'तुमचा व्यवसाय कोणता आहे?', tilesKind: 'तुम्ही उत्पादक आहात की शोरूम?', hub: 'तुमचा रोड / हब निवडा', sub: 'तुमची उप-श्रेणी निवडा', state: 'राज्य', city: 'शहर', address: 'पूर्ण पत्ता', kycTitle: 'व्यवसाय KYC', card1: 'GST / उद्यम पडताळणी', card2: 'फर्म आणि शोरूम', card3: 'मालक आणि बँक', gst: 'GSTIN क्रमांक', gstOk: 'GSTIN चेकसम बरोबर आहे', gstBad: 'GSTIN बरोबर नाही.', gstDoc: 'GST प्रमाणपत्र', udyam: 'माझ्याकडे उद्यम / शॉप ॲक्ट आहे', firm: 'फर्म / कारखाना / शोरूमचे नाव', fullAddress: 'पूर्ण पत्ता', shopPhoto: 'बाहेरचा / शोरूमचा फोटो', ownerName: 'मालकाचे नाव', upi: 'बँक / UPI ID', ownerKyc: 'मालकाची सेल्फी / ID पुरावा', terms: 'मी गोविंद पार्टनरच्या अटी व शर्ती स्वीकारतो', submit: 'पडताळणीसाठी पाठवा', submitting: 'सेव होत आहे...', photo: 'कॅमेरा किंवा गॅलरी', done: 'अपलोड झाले', saved: 'सेव झाले.', plan: 'प्लॅन आणि वॉलेट', pdf: 'PDF इम्पोर्टर', catalog: 'कॅटलॉग आणि दर', leads: 'डीलर लीड्स', orders: 'ऑर्डर', studioTab: '3D स्टुडिओ', rates: 'माझे दर', profile: 'प्रोफाइल', logout: 'बदला', pending: 'प्रलंबित', rejected: 'नाकारले', verified: 'पडताळले', wallet: 'वॉलेट', renew: 'प्लॅन नूतनीकरण', call: 'कॉल', join: 'व्हिडिओ जॉइन', save: 'सेव', update: 'अपडेट' };
T.ml = { ...T.en, portal: 'ഗോവിന്ദ് പാർട്ണർ പോർട്ടൽ', studio: 'പാർട്ണർ സ്റ്റുഡിയോ', step1: 'ഭാഷ', step2: 'ലോഗിൻ', step3: 'ബിസിനസ്', step4: 'ലൊക്കേഷൻ', step5: 'KYC', chooseLang: 'നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക', loginTitle: 'ലോഗിൻ അല്ലെങ്കിൽ സൈൻ അപ്പ്', mobile: 'ഉടമയുടെ 10 അക്ക മൊബൈൽ', email: 'ഇമെയിൽ', google: 'Google ഉപയോഗിച്ച് തുടരുക', cont: 'തുടരുക', back: 'പിന്നോട്ട്', catTitle: 'നിങ്ങളുടെ ബിസിനസ് ഏതാണ്?', tilesKind: 'നിർമ്മാതാവോ ഷോറൂമോ?', hub: 'റോഡ് / ഹബ് തിരഞ്ഞെടുക്കുക', sub: 'ഉപവിഭാഗം തിരഞ്ഞെടുക്കുക', state: 'സംസ്ഥാനം', city: 'നഗരം', address: 'പൂർണ്ണ വിലാസം', kycTitle: 'ബിസിനസ് KYC', card1: 'GST / ഉദ്യം പരിശോധന', card2: 'ഫേം & ഷോറൂം', card3: 'ഉടമ & ബാങ്ക്', gst: 'GSTIN നമ്പർ', gstDoc: 'GST സർട്ടിഫിക്കറ്റ്', udyam: 'എനിക്ക് ഉദ്യം / ഷോപ്പ് ആക്ട് ഉണ്ട്', firm: 'ഫേം / ഫാക്ടറി / ഷോറൂം പേര്', fullAddress: 'പൂർണ്ണ വിലാസം', shopPhoto: 'ഷോറൂം ഫോട്ടോ', ownerName: 'ഉടമയുടെ പേര്', upi: 'ബാങ്ക് / UPI ID', ownerKyc: 'ഉടമയുടെ സെൽഫി / ID', terms: 'ഗോവിന്ദ് പാർട്ണർ നിബന്ധനകൾ അംഗീകരിക്കുന്നു', submit: 'പരിശോധനയ്ക്ക് അയക്കുക', photo: 'ക്യാമറ അല്ലെങ്കിൽ ഗാലറി', done: 'അപ്‌ലോഡ് ചെയ്തു', saved: 'സേവ് ചെയ്തു.', plan: 'പ്ലാൻ & വാലറ്റ്', pdf: 'PDF ഇമ്പോർട്ടർ', catalog: 'കാറ്റലോഗ് & നിരക്ക്', leads: 'ഡീലർ ലീഡ്സ്', orders: 'ഓർഡറുകൾ', studioTab: '3D സ്റ്റുഡിയോ', rates: 'എന്റെ നിരക്ക്', profile: 'പ്രൊഫൈൽ', logout: 'മാറ്റുക', pending: 'തീർച്ചയാക്കിയിട്ടില്ല', rejected: 'നിരസിച്ചു', verified: 'സ്ഥിരീകരിച്ചു', wallet: 'വാലറ്റ്', renew: 'പ്ലാൻ പുതുക്കുക', call: 'കോൾ', join: 'വീഡിയോ ജോയിൻ', save: 'സേവ്', update: 'അപ്ഡേറ്റ്' };
T.kn = { ...T.en, portal: 'ಗೋವಿಂದ್ ಪಾರ್ಟನರ್ ಪೋರ್ಟಲ್', studio: 'ಪಾರ್ಟನರ್ ಸ್ಟುಡಿಯೋ', step1: 'ಭಾಷೆ', step2: 'ಲಾಗಿನ್', step3: 'ವ್ಯಾಪಾರ', step4: 'ಸ್ಥಳ', step5: 'KYC', chooseLang: 'ನಿಮ್ಮ ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ', loginTitle: 'ಲಾಗಿನ್ ಅಥವಾ ಸೈನ್ ಅಪ್', mobile: 'ಮಾಲೀಕರ 10 ಅಂಕಿ ಮೊಬೈಲ್', email: 'ಇಮೇಲ್', google: 'Google ನೊಂದಿಗೆ ಮುಂದುವರಿಸಿ', cont: 'ಮುಂದುವರಿಸಿ', back: 'ಹಿಂದೆ', catTitle: 'ನಿಮ್ಮ ವ್ಯಾಪಾರ ಯಾವುದು?', tilesKind: 'ತಯಾರಕರು ಅಥವಾ ಶೋರೂಮ್?', hub: 'ರಸ್ತೆ / ಹಬ್ ಆಯ್ಕೆಮಾಡಿ', sub: 'ಉಪವರ್ಗ ಆಯ್ಕೆಮಾಡಿ', state: 'ರಾಜ್ಯ', city: 'ನಗರ', address: 'ಪೂರ್ಣ ವಿಳಾಸ', kycTitle: 'ವ್ಯಾಪಾರ KYC', card1: 'GST / ಉದ್ಯಮ ಪರಿಶೀಲನೆ', card2: 'ಫರ್ಮ್ ಮತ್ತು ಶೋರೂಮ್', card3: 'ಮಾಲೀಕ ಮತ್ತು ಬ್ಯಾಂಕ್', gst: 'GSTIN ಸಂಖ್ಯೆ', gstDoc: 'GST ಪ್ರಮಾಣಪತ್ರ', udyam: 'ನನ್ನ ಬಳಿ ಉದ್ಯಮ / ಶಾಪ್ ಆಕ್ಟ್ ಇದೆ', firm: 'ಫರ್ಮ್ / ಫ್ಯಾಕ್ಟರಿ / ಶೋರೂಮ್ ಹೆಸರು', fullAddress: 'ಪೂರ್ಣ ವಿಳಾಸ', shopPhoto: 'ಶೋರೂಮ್ ಫೋಟೋ', ownerName: 'ಮಾಲೀಕರ ಹೆಸರು', upi: 'ಬ್ಯಾಂಕ್ / UPI ID', ownerKyc: 'ಮಾಲೀಕರ ಸೆಲ್ಫಿ / ID', terms: 'ಗೋವಿಂದ್ ಪಾರ್ಟನರ್ ನಿಯಮಗಳನ್ನು ಒಪ್ಪುತ್ತೇನೆ', submit: 'ಪರಿಶೀಲನೆಗೆ ಕಳುಹಿಸಿ', photo: 'ಕ್ಯಾಮೆರಾ ಅಥವಾ ಗ್ಯಾಲರಿ', done: 'ಅಪ್ಲೋಡ್ ಆಗಿದೆ', saved: 'ಉಳಿಸಲಾಗಿದೆ.', plan: 'ಯೋಜನೆ ಮತ್ತು ವಾಲೆಟ್', pdf: 'PDF ಇಂಪೋರ್ಟರ್', catalog: 'ಕ್ಯಾಟಲಾಗ್ ಮತ್ತು ದರ', leads: 'ಡೀಲರ್ ಲೀಡ್ಸ್', orders: 'ಆರ್ಡರ್‌ಗಳು', studioTab: '3D ಸ್ಟುಡಿಯೋ', rates: 'ನನ್ನ ದರ', profile: 'ಪ್ರೊಫೈಲ್', logout: 'ಬದಲಿಸಿ', pending: 'ಬಾಕಿ', rejected: 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ', verified: 'ಪರಿಶೀಲಿಸಲಾಗಿದೆ', wallet: 'ವಾಲೆಟ್', renew: 'ಯೋಜನೆ ನವೀಕರಿಸಿ', call: 'ಕಾಲ್', join: 'ವೀಡಿಯೊ ಸೇರಿ', save: 'ಉಳಿಸಿ', update: 'ಅಪ್ಡೇಟ್' };
T.te = { ...T.en, portal: 'గోవింద్ పార్టనర్ పోర్టల్', studio: 'పార్టనర్ స్టూడియో', step1: 'భాష', step2: 'లాగిన్', step3: 'వ్యాపారం', step4: 'స్థానం', step5: 'KYC', chooseLang: 'మీ భాషను ఎంచుకోండి', loginTitle: 'లాగిన్ లేదా సైన్ అప్', mobile: 'యజమాని 10 అంకెల మొబైల్', email: 'ఇమెయిల్', google: 'Google తో కొనసాగండి', cont: 'కొనసాగించు', back: 'వెనుక', catTitle: 'మీ వ్యాపారం ఏమిటి?', tilesKind: 'తయారీదారు లేదా షోరూమ్?', hub: 'రోడ్ / హబ్ ఎంచుకోండి', sub: 'ఉప వర్గం ఎంచుకోండి', state: 'రాష్ట్రం', city: 'నగరం', address: 'పూర్తి చిరునామా', kycTitle: 'వ్యాపార KYC', card1: 'GST / ఉద్యమ్ ధృవీకరణ', card2: 'ఫర్మ్ & షోరూమ్', card3: 'యజమాని & బ్యాంక్', gst: 'GSTIN నంబర్', gstDoc: 'GST సర్టిఫికెట్', udyam: 'నా దగ్గర ఉద్యమ్ / షాప్ యాక్ట్ ఉంది', firm: 'ఫర్మ్ / ఫ్యాక్టరీ / షోరూమ్ పేరు', fullAddress: 'పూర్తి చిరునామా', shopPhoto: 'షోరూమ్ ఫోటో', ownerName: 'యజమాని పేరు', upi: 'బ్యాంక్ / UPI ID', ownerKyc: 'యజమాని సెల్ఫీ / ID', terms: 'గోవింద్ పార్టనర్ నిబంధనలను అంగీకరిస్తున్నాను', submit: 'ధృవీకరణకు పంపండి', photo: 'కెమెరా లేదా గ్యాలరీ', done: 'అప్‌లోడ్ అయింది', saved: 'సేవ్ అయింది.', plan: 'ప్లాన్ & వాలెట్', pdf: 'PDF ఇంపోర్టర్', catalog: 'కేటలాగ్ & రేటు', leads: 'డీలర్ లీడ్స్', orders: 'ఆర్డర్లు', studioTab: '3D స్టూడియో', rates: 'నా రేట్లు', profile: 'ప్రొఫైల్', logout: 'మార్చు', pending: 'పెండింగ్', rejected: 'తిరస్కరించబడింది', verified: 'ధృవీకరించబడింది', wallet: 'వాలెట్', renew: 'ప్లాన్ రెన్యూ', call: 'కాల్', join: 'వీడియో జాయిన్', save: 'సేవ్', update: 'అప్డేట్' };
T.bn = { ...T.en, portal: 'গোবিন্দ পার্টনার পোর্টাল', studio: 'পার্টনার স্টুডিও', step1: 'ভাষা', step2: 'লগইন', step3: 'ব্যবসা', step4: 'অবস্থান', step5: 'KYC', chooseLang: 'আপনার ভাষা বেছে নিন', loginTitle: 'লগইন বা সাইন আপ', mobile: 'মালিকের ১০ সংখ্যার মোবাইল', email: 'ইমেল', google: 'Google দিয়ে চালিয়ে যান', cont: 'চালিয়ে যান', back: 'পিছনে', catTitle: 'আপনার ব্যবসা কী?', tilesKind: 'নির্মাতা না শোরুম?', hub: 'রোড / হাব বেছে নিন', sub: 'উপ-শ্রেণি বেছে নিন', state: 'রাজ্য', city: 'শহর', address: 'সম্পূর্ণ ঠিকানা', kycTitle: 'ব্যবসা KYC', card1: 'GST / উদ্যাম যাচাই', card2: 'ফার্ম ও শোরুম', card3: 'মালিক ও ব্যাংক', gst: 'GSTIN নম্বর', gstDoc: 'GST সার্টিফিকেট', udyam: 'আমার উদ্যাম / শপ অ্যাক্ট আছে', firm: 'ফার্ম / ফ্যাক্টরি / শোরুমের নাম', fullAddress: 'সম্পূর্ণ ঠিকানা', shopPhoto: 'শোরুমের ছবি', ownerName: 'মালিকের নাম', upi: 'ব্যাংক / UPI ID', ownerKyc: 'মালিকের সেলফি / ID', terms: 'আমি গোবিন্দ পার্টনার শর্তাবলী গ্রহণ করি', submit: 'যাচাইয়ের জন্য পাঠান', photo: 'ক্যামেরা বা গ্যালারি', done: 'আপলোড হয়েছে', saved: 'সেভ হয়েছে.', plan: 'প্ল্যান ও ওয়ালেট', pdf: 'PDF ইমপোর্টার', catalog: 'ক্যাটালগ ও দর', leads: 'ডিলার লিডস', orders: 'অর্ডার', studioTab: '3D স্টুডিও', rates: 'আমার দর', profile: 'প্রোফাইল', logout: 'পরিবর্তন', pending: 'বাকি', rejected: 'বাতিল', verified: 'যাচাইকৃত', wallet: 'ওয়ালেট', renew: 'প্ল্যান নবায়ন', call: 'কল', join: 'ভিডিও জয়েন', save: 'সেভ', update: 'আপডেট' };
T.ta = { ...T.en, portal: 'கோவிந்த் பார்ட்னர் போர்ட்டல்', studio: 'பார்ட்னர் ஸ்டுடியோ', step1: 'மொழி', step2: 'உள்நுழை', step3: 'வணிகம்', step4: 'இடம்', step5: 'KYC', chooseLang: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்', loginTitle: 'உள்நுழை அல்லது பதிவு செய்', mobile: 'உரிமையாளர் 10 இலக்க மொபைல்', email: 'மின்னஞ்சல்', google: 'Google உடன் தொடரவும்', cont: 'தொடரவும்', back: 'பின்', catTitle: 'உங்கள் வணிகம் எது?', tilesKind: 'உற்பத்தியாளரா அல்லது ஷோரூமா?', hub: 'சாலை / ஹப்பைத் தேர்ந்தெடுக்கவும்', sub: 'துணை வகையைத் தேர்ந்தெடுக்கவும்', state: 'மாநிலம்', city: 'நகரம்', address: 'முழு முகவரி', kycTitle: 'வணிக KYC', card1: 'GST / உத்யம் சரிபார்ப்பு', card2: 'நிறுவனம் & ஷோரூம்', card3: 'உரிமையாளர் & வங்கி', gst: 'GSTIN எண்', gstDoc: 'GST சான்றிதழ்', udyam: 'என்னிடம் உத்யம் / ஷாப் ஆக்ட் உள்ளது', firm: 'நிறுவனம் / தொழிற்சாலை / ஷோரூம் பெயர்', fullAddress: 'முழு முகவரி', shopPhoto: 'ஷோரூம் புகைப்படம்', ownerName: 'உரிமையாளர் பெயர்', upi: 'வங்கி / UPI ID', ownerKyc: 'உரிமையாளர் செல்ஃபி / ID', terms: 'கோவிந்த் பார்ட்னர் விதிமுறைகளை ஏற்கிறேன்', submit: 'சரிபார்ப்புக்கு அனுப்பு', photo: 'கேமரா அல்லது கேலரி', done: 'பதிவேற்றப்பட்டது', saved: 'சேமிக்கப்பட்டது.', plan: 'திட்டம் & வாலெட்', pdf: 'PDF இம்போர்ட்டர்', catalog: 'கேட்டலாக் & விலை', leads: 'டீலர் லீட்ஸ்', orders: 'ஆர்டர்கள்', studioTab: '3D ஸ்டுடியோ', rates: 'என் விலைகள்', profile: 'சுயவிவரம்', logout: 'மாற்று', pending: 'நிலுவை', rejected: 'நிராகரிக்கப்பட்டது', verified: 'சரிபார்க்கப்பட்டது', wallet: 'வாலெட்', renew: 'திட்டத்தை புதுப்பி', call: 'அழை', join: 'வீடியோவில் சேர்', save: 'சேமி', update: 'புதுப்பி' };
T.pa = { ...T.en, portal: 'ਗੋਵਿੰਦ ਪਾਰਟਨਰ ਪੋਰਟਲ', studio: 'ਪਾਰਟਨਰ ਸਟੂਡੀਓ', step1: 'ਭਾਸ਼ਾ', step2: 'ਲੌਗਇਨ', step3: 'ਕਾਰੋਬਾਰ', step4: 'ਟਿਕਾਣਾ', step5: 'KYC', chooseLang: 'ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ', loginTitle: 'ਲੌਗਇਨ ਜਾਂ ਸਾਈਨ ਅੱਪ', mobile: 'ਮਾਲਕ ਦਾ 10 ਅੰਕਾਂ ਵਾਲਾ ਮੋਬਾਈਲ', email: 'ਈਮੇਲ', google: 'Google ਨਾਲ ਜਾਰੀ ਰੱਖੋ', cont: 'ਜਾਰੀ ਰੱਖੋ', back: 'ਪਿੱਛੇ', catTitle: 'ਤੁਹਾਡਾ ਕਾਰੋਬਾਰ ਕੀ ਹੈ?', tilesKind: 'ਨਿਰਮਾਤਾ ਜਾਂ ਸ਼ੋਰੂਮ?', hub: 'ਸੜਕ / ਹੱਬ ਚੁਣੋ', sub: 'ਉਪ-ਸ਼੍ਰੇਣੀ ਚੁਣੋ', state: 'ਰਾਜ', city: 'ਸ਼ਹਿਰ', address: 'ਪੂਰਾ ਪਤਾ', kycTitle: 'ਕਾਰੋਬਾਰ KYC', card1: 'GST / ਉਦਯਮ ਜਾਂਚ', card2: 'ਫਰਮ ਅਤੇ ਸ਼ੋਰੂਮ', card3: 'ਮਾਲਕ ਅਤੇ ਬੈਂਕ', gst: 'GSTIN ਨੰਬਰ', gstDoc: 'GST ਸਰਟੀਫਿਕੇਟ', udyam: 'ਮੇਰੇ ਕੋਲ ਉਦਯਮ / ਸ਼ਾਪ ਐਕਟ ਹੈ', firm: 'ਫਰਮ / ਫੈਕਟਰੀ / ਸ਼ੋਰੂਮ ਦਾ ਨਾਮ', fullAddress: 'ਪੂਰਾ ਪਤਾ', shopPhoto: 'ਸ਼ੋਰੂਮ ਦੀ ਫੋਟੋ', ownerName: 'ਮਾਲਕ ਦਾ ਨਾਮ', upi: 'ਬੈਂਕ / UPI ID', ownerKyc: 'ਮਾਲਕ ਦੀ ਸੈਲਫੀ / ID', terms: 'ਮੈਂ ਗੋਵਿੰਦ ਪਾਰਟਨਰ ਦੀਆਂ ਸ਼ਰਤਾਂ ਮੰਨਦਾ ਹਾਂ', submit: 'ਜਾਂਚ ਲਈ ਭੇਜੋ', photo: 'ਕੈਮਰਾ ਜਾਂ ਗੈਲਰੀ', done: 'ਅੱਪਲੋਡ ਹੋਇਆ', saved: 'ਸੇਵ ਹੋਇਆ.', plan: 'ਪਲਾਨ ਅਤੇ ਵਾਲਿਟ', pdf: 'PDF ਇੰਪੋਰਟਰ', catalog: 'ਕੈਟਾਲਾਗ ਅਤੇ ਰੇਟ', leads: 'ਡੀਲਰ ਲੀਡਸ', orders: 'ਆਰਡਰ', studioTab: '3D ਸਟੂਡੀਓ', rates: 'ਮੇਰੇ ਰੇਟ', profile: 'ਪ੍ਰੋਫਾਈਲ', logout: 'ਬਦਲੋ', pending: 'ਬਾਕੀ', rejected: 'ਰੱਦ', verified: 'ਜਾਂਚਿਆ', wallet: 'ਵਾਲਿਟ', renew: 'ਪਲਾਨ ਰੀਨਿਊ', call: 'ਕਾਲ', join: 'ਵੀਡੀਓ ਜੁਆਇਨ', save: 'ਸੇਵ', update: 'ਅੱਪਡੇਟ' };
function say(lang, key, vars) {
  const d = T[lang] || T.en;
  let s = d[key] || T.en[key] || key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] === undefined ? '' : String(vars[k])));
  return s;
}

const GST_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const GST_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function gstValid(raw) {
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

const card = { background: '#fff', borderRadius: 16, padding: 14, border: '1px solid ' + C.line, marginBottom: 10 };
const inp = { width: '100%', padding: 11, minHeight: 44, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 14, boxSizing: 'border-box', marginTop: 4, background: '#fff' };
const btn = { width: '100%', padding: 14, minHeight: 46, borderRadius: 12, border: 0, background: C.red, color: '#fff', fontWeight: 900, fontSize: 14.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxSizing: 'border-box', textDecoration: 'none' };
const btnDark = { ...btn, background: C.ink, color: '#FACC15' };
const btnLight = { ...btn, background: '#fff', color: C.ink, border: '1.5px solid #CBD5E1' };
const mini = { padding: 6, marginTop: 1, width: '100%', boxSizing: 'border-box', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12.5 };
const miniLb = { fontSize: 10.5, color: C.sub, display: 'block', fontWeight: 700 };

function StepBar({ step, lang }) {
  const names = [say(lang, 'step1'), say(lang, 'step2'), say(lang, 'step3'), say(lang, 'step4'), say(lang, 'step5')];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 5, marginBottom: 12 }}>
      {names.map((label, i) => {
        const n = i + 1;
        const on = step === n;
        const done = step > n;
        return (
          <div key={n} style={{ textAlign: 'center', padding: '7px 3px', borderRadius: 9, background: on ? C.ink : done ? '#dcfce7' : '#fff', color: on ? '#FACC15' : done ? '#166534' : C.sub, border: '1px solid ' + (on ? C.ink : done ? '#86efac' : C.line), fontSize: 10.5, fontWeight: 800 }}>
            {n}. {label}
          </div>
        );
      })}
    </div>
  );
}
function CityStep({ lang, stateName, setStateName, city, setCity, address, setAddress }) {
  const [query, setQuery] = useState('');
  const states = Object.keys(INDIA_STATES);
  const cities = (INDIA_STATES[stateName] || []).filter((c) => c.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <div>
        <span style={miniLb}>{say(lang, 'state')}</span>
        <select value={stateName} onChange={(e) => { setStateName(e.target.value); setQuery(''); }} style={inp}>
          {states.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <span style={miniLb}>{say(lang, 'city')}</span>
        <input value={query} onChange={(e) => { setQuery(e.target.value); setCity(e.target.value); }} placeholder="Search city..." style={inp} />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6, maxHeight: 150, overflowY: 'auto' }}>
          {cities.map((c) => (
            <button key={c} type="button" onClick={() => { setCity(c); setQuery(''); }} style={{ padding: '7px 12px', borderRadius: 99, border: '1.5px solid ' + (city === c ? C.ink : '#CBD5E1'), background: city === c ? '#FACC15' : '#fff', fontWeight: 700, fontSize: 12.5, cursor: 'pointer' }}>{c}</button>
          ))}
        </div>
      </div>
      <div>
        <span style={miniLb}>{say(lang, 'address')}</span>
        <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Plot / road / shop address" style={inp} />
      </div>
    </div>
  );
}

function UploadBox({ lang, label, file, onFile, preview, busy }) {
  const handle = (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) onFile(f);
  };
  return (
    <div style={{ border: '1.5px dashed ' + (file ? '#16A34A' : '#9CA3AF'), borderRadius: 12, padding: 10, background: file ? '#F0FDF4' : '#fff', textAlign: 'center' }}>
      {preview ? <img src={preview} alt={label} style={{ width: '100%', maxHeight: 100, objectFit: 'cover', borderRadius: 8, marginBottom: 6 }} /> : (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={file ? '#16A34A' : '#64748B'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 4 }}>
          {file ? <path d="M20 6L9 17l-5-5" /> : <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M8 13h8" /><path d="M8 17h5" /></>}
        </svg>
      )}
      <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 11.5, color: file ? '#15803D' : C.sub, marginBottom: 6 }}>{busy ? 'Uploading...' : file ? say(lang, 'done') : say(lang, 'photo')}</div>
      <div style={{ display: 'flex', gap: 6 }}>
        <label style={{ flex: 1, padding: '8px 4px', borderRadius: 8, background: C.ink, color: '#FACC15', fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>
          Camera
          <input type="file" accept="image/*" capture="environment" style={{ display: 'none' }} disabled={busy} onChange={handle} />
        </label>
        <label style={{ flex: 1, padding: '8px 4px', borderRadius: 8, background: '#E2E8F0', color: C.ink, fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>
          Gallery
          <input type="file" accept="image/*" style={{ display: 'none' }} disabled={busy} onChange={handle} />
        </label>
      </div>
    </div>
  );
}
const TERMS = [
  '1. GOVIND ENTERPRISE operates strictly as an independent B2B/B2C digital marketplace and technology facilitator. Manufacturing quality, shade/batch consistency, and GST compliance rest with the verified Partner.',
  '2. Transparent direct pricing: the Partner must disclose the basic rate, GST, loading charges, and freight separately. No hidden charges are allowed.',
  '3. Morbi Transit & Breakage Policy: the Partner is responsible up to factory-gate loading and the weighbridge slip. The buyer must record a continuous, unedited unloading video at delivery for any transit breakage claim.',
  '4. 3D Studio & 3D House visuals are digital representations. A 5%-10% shade difference between the digital screen and the physical batch is normal and accepted.',
  '5. Orders cannot be cancelled once invoiced, loaded, or the E-Way Bill is generated.',
  '6. Data privacy: personal data is processed under the DPDP Act. Data is used only for verification, orders, and support.',
  '7. Exclusive legal jurisdiction: all disputes are subject to the courts of Gujarat, India.',
  '8. By submitting, you confirm that you are the owner or an authorised representative of this business and that all documents are genuine.',
];

function TermsModal({ open, onClose }) {
  if (!open) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.65)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
      <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 560, maxHeight: '88vh', overflow: 'auto', padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <b style={{ fontSize: 16 }}>Govind Partner Terms & Conditions</b>
          <button type="button" onClick={onClose} style={{ border: 0, background: '#F1F5F9', borderRadius: 8, padding: '6px 10px', fontWeight: 800, cursor: 'pointer' }}>Close</button>
        </div>
        {TERMS.map((t) => <p key={t} style={{ fontSize: 12.5, lineHeight: 1.55, color: '#334155' }}>{t}</p>)}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button type="button" onClick={() => window.print()} style={btnDark}>Print / Save PDF</button>
          <button type="button" onClick={onClose} style={btnLight}>I Accept</button>
        </div>
      </div>
    </div>
  );
}

function VerifyBadge({ factory, lang }) {
  const s = String((factory && factory.verify_status) || 'PENDING').toUpperCase();
  const map = {
    VERIFIED: ['#dcfce7', '#16a34a', '#166534', say(lang, 'verified')],
    PENDING: ['#fef3c7', '#d97706', '#92400e', say(lang, 'pending')],
    REJECTED: ['#fee2e2', '#dc2626', '#991b1b', say(lang, 'rejected')],
  };
  const m = map[s] || map.PENDING;
  return <div style={{ padding: 11, marginBottom: 10, borderRadius: 12, background: m[0], border: '1.5px solid ' + m[1], color: m[2], fontSize: 12.5, fontWeight: 800 }}>{m[3]}{s === 'REJECTED' && factory.reject_reason ? ' — ' + factory.reject_reason : ''}</div>;
}
function PlanWalletCard({ factory, lang, settings, phone }) {
  const st = settings || {};
  const exp = factory.plan_expires_at ? new Date(factory.plan_expires_at) : null;
  const expired = exp && exp.getTime() < Date.now();
  const packs = String(st.recharge_packs || '500,1000,2500,5000,10000').split(',').map((x) => Number(String(x).trim())).filter((n) => n > 0);
  const wa = (amount, text) => {
    if (!GOVIND_WA) return '';
    return waLink(GOVIND_WA, ['Govind Partner ' + text, 'Shop: ' + factory.business_name, 'Phone: +91' + phone, 'Amount: INR ' + amount].join(NL));
  };
  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <b style={{ fontSize: 15 }}>{say(lang, 'plan')}</b>
        <span style={{ fontSize: 13, fontWeight: 900 }}>{say(lang, 'wallet')}: INR {Number(factory.wallet_balance || 0).toLocaleString('en-IN')}</span>
      </div>
      <div style={{ padding: 10, borderRadius: 12, background: expired ? '#fee2e2' : '#f8fafc', border: '1px solid ' + (expired ? '#ef4444' : '#e5e5ea'), marginBottom: 10 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: expired ? '#991b1b' : '#166534' }}>
          {exp ? (expired ? 'Plan expired on ' : 'Valid till ') + exp.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : say(lang, 'pending')}
        </div>
        <div style={{ fontSize: 12, color: C.sub, marginTop: 3 }}>{st.commission_enabled ? 'Commission: ' + st.commission_percent + '% on confirmed orders' : 'No commission at the moment.'}</div>
      </div>
      {GOVIND_WA ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <a href={wa(0, 'Plan Renewal')} target="_blank" rel="noreferrer" style={{ ...btnDark, width: 'auto', padding: '9px 14px' }}>{say(lang, 'renew')}</a>
          {packs.map((amt) => <a key={amt} href={wa(amt, 'Wallet Recharge')} target="_blank" rel="noreferrer" style={{ ...btnLight, width: 'auto', padding: '9px 14px' }}>INR {amt}</a>)}
        </div>
      ) : <div style={{ fontSize: 12.5, color: C.red, fontWeight: 700 }}>WhatsApp number not configured.</div>}
    </div>
  );
}

function ItemRateCard({ itemKey, label, saved, phone, email, lang, onSaved }) {
  const [brand, setBrand] = useState((saved && saved.brand_name) || '');
  const [rate, setRate] = useState(saved && saved.rate_inr != null ? String(saved.rate_inr) : '');
  const [unit, setUnit] = useState((saved && saved.unit) || 'unit');
  const [stock, setStock] = useState(!saved || saved.in_stock !== false);
  const [note, setNote] = useState((saved && saved.note) || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [bad, setBad] = useState(false);

  async function save() {
    setBusy(true); setMsg('');
    try {
      const r = await fetch(API, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save_item', phone, email, item_key: itemKey, brand_name: brand, rate_inr: rate, unit, in_stock: stock, note }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.code || 'DB');
      onSaved(d.item);
      setBad(false); setMsg(say(lang, 'saved')); setTimeout(() => setMsg(''), 2500);
    } catch (e) { setBad(true); setMsg(String(e.message || e)); }
    setBusy(false);
  }

  return (
    <div style={card}>
      <div style={{ fontSize: 14.5, fontWeight: 900, marginBottom: 6 }}>{label}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div><span style={miniLb}>{say(lang, 'brand')}</span><input value={brand} onChange={(e) => setBrand(e.target.value)} maxLength={60} style={inp} /></div>
        <div><span style={miniLb}>{say(lang, 'rate')}</span><input value={rate} onChange={(e) => setRate(e.target.value)} inputMode="decimal" style={inp} /></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, alignItems: 'end', marginTop: 8 }}>
        <div>
          <span style={miniLb}>{say(lang, 'unit')}</span>
          <select value={unit} onChange={(e) => setUnit(e.target.value)} style={inp}>
            {['unit','bag','ton','kg','piece','sqft','cuft','m','litre','sheet'].map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 42, fontSize: 13, fontWeight: 800 }}>
          <input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} style={{ width: 20, height: 20 }} /> {say(lang, 'stock')}
        </label>
      </div>
      <div style={{ marginTop: 8 }}><span style={miniLb}>{say(lang, 'profile')}</span><input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} style={inp} /></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
        <button type="button" onClick={save} disabled={busy} style={{ ...btnDark, width: 'auto', padding: '10px 18px', opacity: busy ? 0.6 : 1 }}>{busy ? '...' : say(lang, 'save')}</button>
        {msg ? <span style={{ fontSize: 12.5, fontWeight: 800, color: bad ? C.red : '#166534' }}>{msg}</span> : null}
      </div>
    </div>
  );
}

function ProfilePanel({ factory, lang, onTerms }) {
  return (
    <div style={card}>
      <b style={{ fontSize: 15 }}>{say(lang, 'profile')}</b>
      <div style={{ marginTop: 8, fontSize: 12.5, color: '#334155', lineHeight: 1.7 }}>
        <div><b>Name:</b> {factory.business_name}</div>
        <div><b>Category:</b> {factory.business_category || 'TILES'}{factory.sub_category ? ' / ' + factory.sub_category : ''}</div>
        <div><b>Address:</b> {factory.full_address || factory.address}</div>
        <div><b>GST:</b> {factory.gst_number || factory.gstin || '-'}</div>
        <div><b>Owner:</b> {factory.owner_name || '-'}</div>
        <div><b>UPI:</b> {factory.upi_id || '-'}</div>
        <div><b>Status:</b> {factory.verify_status || 'PENDING'}</div>
      </div>
      <button type="button" onClick={onTerms} style={{ ...btnLight, marginTop: 12 }}>View Legal Terms & Conditions</button>
    </div>
  );
}
export default function PartnerPortalPage() {
  const [lang, setLang] = useState('gu');
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('TILES');
  const [subCategory, setSubCategory] = useState('');
  const [hubRoad, setHubRoad] = useState('NH_8A');
  const [bizKind, setBizKind] = useState('FACTORY');
  const [stateName, setStateName] = useState('Gujarat');
  const [city, setCity] = useState('');
  const [bizName, setBizName] = useState('');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [gstDoc, setGstDoc] = useState(null);
  const [shopPhoto, setShopPhoto] = useState(null);
  const [ownerName, setOwnerName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [ownerKyc, setOwnerKyc] = useState(null);
  const [terms, setTerms] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [bad, setBad] = useState(false);

  const [factory, setFactory] = useState(null);
  const [products, setProducts] = useState([]);
  const [leads, setLeads] = useState([]);
  const [orders, setOrders] = useState([]);
  const [plans, setPlans] = useState([]);
  const [settings, setSettings] = useState({ free_trial_days: 30, commission_enabled: true, commission_percent: 15, recharge_packs: '500,1000,2500,5000,10000' });
  const [tab, setTab] = useState('pdf');
  const [savingId, setSavingId] = useState('');

  const subList = category === 'CIVIL' ? CIVIL_SUBS : category === 'COLOUR' ? COLOUR_SUBS : category === 'FURNITURE' ? FURNITURE_SUBS : category === 'OTHER' ? OTHER_SUBS : [];
  const needsCity = category !== 'TILES' || hubRoad === 'OTHER';
  const gstState = gstin ? (gstValid(gstin) ? 'ok' : 'bad') : '';

  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const session = data && data.session;
        if (session && session.user) {
          const em = session.user.email || '';
          const ph = (session.user.phone || '').replace(/\D/g, '').slice(-10);
          if (em) setEmail(em);
          if (ph.length === 10) setPhone(ph);
          if (ph.length === 10) loadFactory(ph, em, true);
        }
      } catch (e) {}
    };
    initAuth();
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session && session.user) {
        const em = session.user.email || '';
        const ph = (session.user.phone || '').replace(/\D/g, '').slice(-10);
        if (em) setEmail(em);
        if (ph.length === 10) setPhone(ph);
      }
    });
    const l = localStorage.getItem('partner_lang');
    if (l && T[l]) setLang(l);
    fetch(API + '?view=plans').then((r) => r.json()).then((d) => {
      if (Array.isArray(d.plans)) setPlans(d.plans);
      if (d.settings) setSettings(d.settings);
    }).catch(() => {});
    const sp = localStorage.getItem('govind_partner_phone') || '';
    const se = localStorage.getItem('govind_partner_email') || '';
    if (sp) { setPhone(sp); setEmail(se); loadFactory(sp, se, true); }
    return () => { try { sub && sub.subscription && sub.subscription.unsubscribe(); } catch (e) {} };
  }, []);

  function pickLang(l) {
    setLang(l);
    localStorage.setItem('partner_lang', l);
  }
  async function loadFactory(ph, em, silent) {
    const clean = String(ph).replace(/\D/g, '').slice(-10);
    const mail = String(em || '').trim().toLowerCase();
    if (clean.length !== 10) { if (!silent) { setBad(true); setMsg(say(lang, 'badPhone')); } return; }
    if (!silent && mail && !EMAIL_RE.test(mail)) { setBad(true); setMsg(say(lang, 'badEmail')); return; }
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch(API + '?phone=' + clean + '&email=' + encodeURIComponent(mail));
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { if (!silent) { setBad(true); setMsg(d.code || 'Error'); } return; }
      if (Array.isArray(d.plans)) setPlans(d.plans);
      if (d.settings) setSettings(d.settings);
      localStorage.setItem('govind_partner_phone', clean);
      if (mail) localStorage.setItem('govind_partner_email', mail);
      if (d.factory) {
        setFactory(d.factory);
        await loadExtras(d.factory);
      } else if (!silent) {
        setStep(3);
      }
    } catch (e) {
      if (!silent) { setBad(true); setMsg('Something went wrong.'); }
    } finally {
      setBusy(false);
    }
  }

  async function loadExtras(fac) {
    if (!fac || !fac.id) return;
    const [pRes, lRes, oRes] = await Promise.all([
      supabase.from('tile_products').select('*, tile_skus(*), tile_media(*)').eq('factory_id', fac.id).order('created_at', { ascending: false }).limit(200),
      supabase.from('tile_buyer_activity').select('*').eq('factory_id', String(fac.id)).order('updated_at', { ascending: false }).limit(100),
      supabase.from('tile_orders').select('*').eq('factory_id', fac.id).order('created_at', { ascending: false }).limit(100),
    ]);
    if (Array.isArray(pRes.data)) {
      setProducts(pRes.data.map((p) => {
        const sku = Array.isArray(p.tile_skus) && p.tile_skus[0] ? p.tile_skus[0] : {};
        const size = matchSizeLabel(p);
        const pack = packingFor(size);
        return {
          ...p, _skuId: sku.id || null, _code: p.design_code || '', _size: size, _finish: p.finish || '',
          _rate: sku.price_per_box_inr || sku.price_inr || 650,
          _stock: sku.stock_boxes !== undefined && sku.stock_boxes !== null ? sku.stock_boxes : 500,
          _shade: p.grade || 'S1', _pcs: sku.pcs_per_box || pack.pcs_per_box, _sqft: sku.sqft_per_box || pack.sqft_per_box,
        };
      }));
    }
    if (Array.isArray(lRes.data)) setLeads(lRes.data);
    if (Array.isArray(oRes.data)) setOrders(oRes.data);
  }

  async function uploadDoc(kind, file) {
    if (!file) return null;
    const fd = new FormData();
    fd.append('phone', phone);
    fd.append('email', email);
    fd.append('kind', kind);
    fd.append('file', file);
    const r = await fetch(API, { method: 'POST', body: fd });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.code || 'UPLOAD_FAILED');
    return d.factory;
  }

  async function submitKyc() {
    const clean = String(phone).replace(/\D/g, '').slice(-10);
    if (clean.length !== 10) { setBad(true); setMsg(say(lang, 'badPhone')); return; }
    if (!terms) { setBad(true); setMsg(say(lang, 'termsRequired')); return; }
    if (!category || !address || (!gstDoc && !ownerKyc) || !shopPhoto) { setBad(true); setMsg(say(lang, 'required')); return; }

    setBusy(true);
    setMsg('');
    try {
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'register', owner_phone: clean, owner_email: email,
          business_name: bizName || address.split(',')[0] || 'Partner',
          kind: bizKind, cluster: hubRoad, address, full_address: address,
          gstin, gst_number: gstin, business_category: category, sub_category: subCategory,
          hub_road: hubRoad, city, state: stateName, owner_name: ownerName, upi_id: upiId, terms_accepted: terms,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.code || 'DB');

      let fac = d.factory;
      if (gstDoc) fac = (await uploadDoc('gst', gstDoc)) || fac;
      if (shopPhoto) fac = (await uploadDoc('photo', shopPhoto)) || fac;
      if (ownerKyc) fac = (await uploadDoc('owner_kyc', ownerKyc)) || fac;

      localStorage.setItem('govind_partner_phone', clean);
      localStorage.setItem('govind_partner_email', email);
      setFactory(fac);
      await loadExtras(fac);
    } catch (e) {
      setBad(true);
      setMsg(String(e.message || e));
    } finally {
      setBusy(false);
    }
  }
  const canStep2 = String(phone).replace(/\D/g, '').length === 10 && (!email || EMAIL_RE.test(email));
  const canStep3 = Boolean(category);
  const canStep4 = category === 'TILES' ? Boolean(bizKind && hubRoad) : Boolean(subCategory && stateName && city && address);

  const updateProduct = (id, k, v) => setProducts((ps) => ps.map((x) => (x.id === id ? { ...x, [k]: v } : x)));
  const updateSize = (id, size) => {
    const pack = packingFor(size);
    setProducts((ps) => ps.map((x) => (x.id === id ? { ...x, _size: size, _pcs: pack.pcs_per_box, _sqft: pack.sqft_per_box } : x)));
  };

  async function saveProduct(p) {
    setSavingId(p.id);
    try {
      const pr = await supabase.from('tile_products').update({
        design_code: p._code, size_code: shortSize(p._size), size_label: p._size, finish: p._finish, grade: p._shade || 'S1',
      }).eq('id', p.id);
      if (pr.error) throw pr.error;
      const sku = {
        price_per_box_inr: Number(p._rate) || 0, price_inr: Number(p._rate) || 0,
        price_usd: Number(((Number(p._rate) || 0) / 84.5).toFixed(2)), stock_boxes: Number(p._stock) || 0,
        pcs_per_box: Number(p._pcs) || 0, sqft_per_box: Number(p._sqft) || 0,
      };
      const res = p._skuId
        ? await supabase.from('tile_skus').update(sku).eq('id', p._skuId)
        : await supabase.from('tile_skus').insert({ ...sku, product_id: p.id, sku_code: p._code + '-' + (p._shade || 'S1') });
      if (res.error) throw res.error;
      setMsg(say(lang, 'saved'));
      setTimeout(() => setMsg(''), 2500);
    } catch (e) {
      setMsg('Update failed.');
    }
    setSavingId('');
  }

  const expired = Boolean(factory && factory.plan_expires_at && new Date(factory.plan_expires_at).getTime() < Date.now());
  const bizCat = String((factory && factory.business_category) || 'TILES').toUpperCase();
  const isTiles = bizCat === 'TILES';
  const dashboardTabs = isTiles
    ? [['pdf', say(lang, 'pdf')], ['catalog', say(lang, 'catalog')], ['leads', say(lang, 'leads')], ['orders', say(lang, 'orders')], ['studio', say(lang, 'studioTab')], ['plan', say(lang, 'plan')], ['profile', say(lang, 'profile')]]
    : [['rates', say(lang, 'rates')], ['cleads', say(lang, 'leads')], ['orders', say(lang, 'orders')], ['plan', say(lang, 'plan')], ['profile', say(lang, 'profile')]];
  const activeTab = dashboardTabs.some(([k]) => k === tab) ? tab : dashboardTabs[0][0];
  const liveCalls = leads.filter((l) => l.action_type === 'live_call_request' && Date.now() - new Date(l.updated_at).getTime() < 30 * 60 * 1000);
  return (
    <main style={{ maxWidth: 560, margin: '0 auto', minHeight: '100vh', background: C.bg, padding: 14, fontFamily: 'Inter, system-ui, sans-serif', color: C.ink }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 900, color: C.red, letterSpacing: 0.6 }}>{say(lang, 'portal')}</span>
          <h1 style={{ margin: '2px 0 0', fontSize: 18.5, fontWeight: 900 }}>{say(lang, 'studio')}</h1>
        </div>
        <a href="/tiles" style={{ padding: '7px 12px', borderRadius: 10, background: C.ink, color: '#FACC15', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>3D Showroom</a>
      </div>

      {!factory ? (
        <>
          <StepBar step={step} lang={lang} />

          {step === 1 ? (
            <div style={card}>
              <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>{say(lang, 'chooseLang')}</h3>
              <div style={{ display: 'grid', gap: 8 }}>
                {LANGS.map((l) => (
                  <button key={l[0]} type="button" onClick={() => pickLang(l[0])}
                    style={{ padding: 13, borderRadius: 12, border: '2px solid ' + (lang === l[0] ? C.ink : C.line), background: lang === l[0] ? '#fffbeb' : '#fff', fontSize: 15.5, fontWeight: 900, textAlign: 'left', cursor: 'pointer', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{l[1]}</span><span>{lang === l[0] ? '✓' : ''}</span>
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setStep(2)} style={{ ...btn, marginTop: 12 }}>{say(lang, 'cont')}</button>
            </div>
          ) : null}

          {step === 2 ? (
            <div style={card}>
              <h3 style={{ margin: '0 0 4px', fontSize: 16 }}>{say(lang, 'loginTitle')}</h3>
              <p style={{ margin: '0 0 10px', fontSize: 12.5, color: C.sub }}>{say(lang, 'loginSub')}</p>
              <input type="tel" inputMode="numeric" placeholder={say(lang, 'mobile')} value={phone} onChange={(e) => setPhone(e.target.value)} style={inp} />
              <input type="email" placeholder={say(lang, 'email')} value={email} onChange={(e) => setEmail(e.target.value)} style={inp} />
              {msg ? <p style={{ margin: '8px 0 0', color: C.red, fontSize: 12.5, fontWeight: 700 }}>{msg}</p> : null}
              <button type="button" disabled={busy || !canStep2} onClick={() => loadFactory(phone, email, false)} style={{ ...btn, marginTop: 12, opacity: busy || !canStep2 ? 0.55 : 1 }}>{busy ? '...' : say(lang, 'cont')}</button>
              <button type="button" onClick={async () => {
                try {
                  const { error } = await supabase.auth.signInWithOAuth({
                    provider: 'google',
                    options: { redirectTo: window.location.origin + '/tiles/partner' },
                  });
                  if (error) throw error;
                } catch (e) {
                  setBad(true);
                  setMsg(String(e.message || e));
                }
              }} style={{ ...btnLight, marginTop: 8 }}>
                {say(lang, 'google')}
              </button>
              <button type="button" onClick={() => setStep(1)} style={{ ...btnLight, marginTop: 8 }}>{say(lang, 'back')}</button>
            </div>
          ) : null}

          {step === 3 ? (
            <div style={card}>
              <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>{say(lang, 'catTitle')}</h3>
              <div style={{ display: 'grid', gap: 8 }}>
                {CATS.map((c) => (
                  <button key={c[0]} type="button" onClick={() => { setCategory(c[0]); setSubCategory(''); }}
                    style={{ padding: 13, borderRadius: 12, border: '2px solid ' + (category === c[0] ? C.ink : C.line), background: category === c[0] ? '#fffbeb' : '#fff', fontSize: 14.5, fontWeight: 800, textAlign: 'left', cursor: 'pointer' }}>
                    {c[1]}
                  </button>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => setStep(2)} style={btnLight}>{say(lang, 'back')}</button>
                <button type="button" disabled={!canStep3} onClick={() => setStep(4)} style={{ ...btn, opacity: canStep3 ? 1 : 0.5 }}>{say(lang, 'cont')}</button>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div style={card}>
              <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>{say(lang, 'step4')}</h3>
              {category === 'TILES' ? (
                <>
                  <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 6 }}>{say(lang, 'tilesKind')}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10 }}>
                    {KIND_IDS.map((k) => (
                      <button key={k} type="button" onClick={() => setBizKind(k)}
                        style={{ padding: '10px 6px', borderRadius: 10, border: '1.5px solid ' + (bizKind === k ? C.ink : C.line), background: bizKind === k ? C.ink : '#fff', color: bizKind === k ? '#FACC15' : C.ink, fontSize: 11.5, fontWeight: 800, cursor: 'pointer' }}>
                        {KIND_LABEL[k]}
                      </button>
                    ))}
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 6 }}>{say(lang, 'hub')}</div>
                  <div style={{ display: 'grid', gap: 6 }}>
                    {HUBS.map((h) => (
                      <button key={h[0]} type="button" onClick={() => setHubRoad(h[0])}
                        style={{ padding: 10, borderRadius: 10, border: '1.5px solid ' + (hubRoad === h[0] ? C.ink : C.line), background: hubRoad === h[0] ? '#fffbeb' : '#fff', fontSize: 12.5, fontWeight: 700, textAlign: 'left', cursor: 'pointer' }}>
                        {h[1]}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 6 }}>{say(lang, 'sub')}</div>
                  <div style={{ display: 'grid', gap: 6, marginBottom: 10 }}>
                    {subList.map((s) => (
                      <button key={s[0]} type="button" onClick={() => setSubCategory(s[0])}
                        style={{ padding: 10, borderRadius: 10, border: '1.5px solid ' + (subCategory === s[0] ? C.ink : C.line), background: subCategory === s[0] ? '#fffbeb' : '#fff', fontSize: 12.5, fontWeight: 700, textAlign: 'left', cursor: 'pointer' }}>
                        {s[1]}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {needsCity ? (
                <CityStep lang={lang} stateName={stateName} setStateName={setStateName} city={city} setCity={setCity} address={address} setAddress={setAddress} />
              ) : null}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => setStep(3)} style={btnLight}>{say(lang, 'back')}</button>
                <button type="button" disabled={!canStep4} onClick={() => setStep(5)} style={{ ...btn, opacity: canStep4 ? 1 : 0.5 }}>{say(lang, 'cont')}</button>
              </div>
            </div>
          ) : null}
                            <select style={mini} value={p._finish} onChange={(e) => updateProduct(p.id, '_finish', e.target.value)}>
                              {FINISHES.map((f) => <option key={f} value={f}>{f}</option>)}
                            </select>
                          </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 6 }}>
                          <div><span style={miniLb}>{say(lang, 'pcs')}</span><input style={mini} type="number" value={p._pcs} onChange={(e) => updateProduct(p.id, '_pcs', e.target.value)} /></div>
                          <div><span style={miniLb}>{say(lang, 'sqft')}</span><input style={mini} type="number" step="0.01" value={p._sqft} onChange={(e) => updateProduct(p.id, '_sqft', e.target.value)} /></div>
                          <div><span style={miniLb}>{say(lang, 'shade')}</span><input style={mini} value={p._shade} onChange={(e) => updateProduct(p.id, '_shade', e.target.value)} /></div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 6, marginTop: 6, alignItems: 'end' }}>
                          <div><span style={miniLb}>{say(lang, 'rate')}</span><input style={mini} type="number" value={p._rate} onChange={(e) => updateProduct(p.id, '_rate', e.target.value)} /></div>
                          <div><span style={miniLb}>{say(lang, 'stock')}</span><input style={mini} type="number" value={p._stock} onChange={(e) => updateProduct(p.id, '_stock', e.target.value)} /></div>
                          <button type="button" disabled={savingId === p.id} onClick={() => saveProduct(p)} style={{ padding: '9px 14px', borderRadius: 8, border: 0, background: C.ink, color: '#FACC15', fontWeight: 800, fontSize: 12 }}>
                            {savingId === p.id ? '...' : say(lang, 'update')}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}
              {activeTab === 'leads' || activeTab === 'cleads' ? (
                <div style={{ display: 'grid', gap: 8 }}>
                  {leads.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>{say(lang, 'noLeads')}</p> : leads.map((l) => {
                    const ph = String(l.buyer_phone || '').replace(/\D/g, '').slice(-10);
                    return (
                      <div key={l.id} style={{ ...card, borderColor: l.action_type === 'live_call_request' ? '#ef4444' : C.line }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, gap: 8 }}>
                          <b>{l.buyer_name || 'Buyer'}</b>
                          <span style={{ color: C.red, fontWeight: 800 }}>{l.action_type}</span>
                        </div>
                        <div style={{ fontSize: 12, color: C.sub, marginTop: 3 }}>
                          {l.design_code || l.product_name || '-'}{l.size_key ? ' (' + l.size_key + ' mm)' : ''}{l.calculated_boxes ? ' | ' + l.calculated_boxes + ' boxes' : ''}
                        </div>
                        <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                          {l.action_type === 'live_call_request' ? <a href={jitsiUrl(factory.id, l.session_id)} target="_blank" rel="noreferrer" style={{ padding: '7px 11px', borderRadius: 8, background: '#dc2626', color: '#fff', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>{say(lang, 'join')}</a> : null}
                          {ph ? <a href={'tel:+91' + ph} style={{ padding: '7px 11px', borderRadius: 8, background: C.ink, color: '#FACC15', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>{say(lang, 'call')} ({ph})</a> : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}
              {activeTab === 'orders' ? (
                <div style={{ display: 'grid', gap: 10 }}>
                  {orders.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>{say(lang, 'noOrders')}</p> : orders.map((o) => (
                    <div key={o.id} style={card}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <b>{o.buyer_name} ({o.buyer_type})</b>
                        <span style={{ color: C.green, fontWeight: 900 }}>INR {Number(o.total_inr || 0).toLocaleString('en-IN')}</span>
                      </div>
                      <p style={{ margin: '4px 0', fontSize: 12.5 }}>{o.boxes} Boxes | {o.total_tonnes} Ton | {o.drop_address}</p>
                      <a href={'tel:+91' + o.buyer_phone} style={{ display: 'inline-block', padding: '7px 12px', borderRadius: 8, background: C.ink, color: '#fff', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>{say(lang, 'call')} (+91 {o.buyer_phone})</a>
                    </div>
                  ))}
                </div>
              ) : null}
            </>
          )}
        </>
      )}
      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </main>
  );
}

