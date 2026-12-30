'use client';
export const dynamic = 'force-dynamic';


import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { C } from '../../../lib/tiles/theme';
import { SIZES, FINISHES, SHADES, shortSize, packingFor } from '../../../lib/tiles/specs';
import { jitsiUrl } from '../LiveVideoHelpModal';
import { waLink } from '../itemUtils';
import PdfImporter from './PdfImporter';
import DesignStudio, { matchSizeLabel } from './DesignStudio';

const NL = String.fromCharCode(10);
const GOVIND_WA = process.env.NEXT_PUBLIC_GOVIND_WHATSAPP || '';
const API = '/api/tiles/partner/factory';
const LANGS = [['en', 'English'], ['gu', 'ગુજરાતી'], ['hi', 'हिन्दी']];
const LOCALE = { en: 'en-IN', gu: 'gu-IN', hi: 'hi-IN' };
const CLUSTER_IDS = ['NH_8A', 'JETPAR_ROAD', 'LAKHDHIRPUR_ROAD', 'RAFALESHWAR', 'THANGADH', 'OTHER'];
const KIND_IDS = ['FACTORY', 'SHOWROOM', 'SHOP'];
const SEGS = ['BOTH', 'TILES', 'SANITARYWARE'];
const UNIT_IDS = ['unit', 'bag', 'ton', 'kg', 'piece', 'sqft', 'cuft', 'm', 'litre', 'sheet', 'day'];
const GROUPS = [
  { id: 'tiles', icon: 'tiles', title: 'typeTiles', sub: 'typeTilesSub' },
  { id: 'civil', icon: 'civil', title: 'typeCivil', sub: 'typeCivilSub' },
  { id: 'colour', icon: 'colour', title: 'typeColour', sub: 'typeColourSub' },
  { id: 'furniture', icon: 'furniture', title: 'typeFurniture', sub: 'typeFurnitureSub' },
];
const GST_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const GST_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DEFAULT_SETTINGS = { free_trial_days: 30, commission_enabled: true, commission_percent: 15, recharge_packs: '500,1000,2500,5000,10000' };
const DICT = {
  en: {
    portal: 'GOVIND PARTNER PORTAL', studioTitle: 'Partner Studio', showroomBtn: '3D Showroom',
    st1: 'Language', st2: 'Login', st3: 'Business', st4: 'Verify',
    chooseLang: 'Choose your language', loginTitle: 'Login or Register',
    loginSub: 'Enter your mobile number and email. If your shop is already registered, you will go straight to your dashboard.',
    mobile: 'Owner 10-digit mobile', email: 'Email address', emailHint: 'We use your email for plan and payment updates.',
    cont: 'Continue', back: 'Back', loading: 'Please wait...',
    badPhone: 'Enter a valid 10-digit mobile number.', badEmail: 'Enter a valid email address.',
    typeTitle: 'What is your business?', typeTiles: 'Tiles & Sanitaryware', typeCivil: 'Civil & Building Materials', typeColour: 'Colour & Paint Store', typeFurniture: 'Furniture, Doors & Windows',
    typeTilesSub: 'Showroom, 3D Design Studio, PDF catalog', typeCivilSub: 'Cement, steel, sand, bricks, pipes', typeColourSub: 'Paint, putty, primer, waterproofing', typeFurnitureSub: 'Doors, windows, plywood, glass, hardware',
    segTitle: 'What do you sell?', segBOTH: 'Tiles + Sanitaryware', segTILES: 'Tiles only', segSANITARYWARE: 'Sanitaryware only',
    choosePlan: 'Choose your plan', pickItems: 'Tick the items you sell', perMonth: '/month', perYear: '/year',
    totalRent: 'Total rent', itemsSelected: '{n} items selected', tierTrial: '{d}-day free trial',
    trialBar: 'First {d} days FREE! Then {a} + {c}% commission on confirmed orders',
    trialBarNoComm: 'First {d} days FREE! Then {a}', selectToContinue: 'Select an option to see your rent.',
    verifyTitle: 'Verify your business', shopName: 'Shop / Factory name', bizKind: 'Business type',
    kFACTORY: 'Manufacturing Factory', kSHOWROOM: 'Display Showroom', kSHOP: 'Retail Shop / Dealer',
    cluster: 'Cluster / City', address: 'Full road / plot / shop address',
    cl_NH_8A: '8A National Highway, Morbi', cl_JETPAR_ROAD: 'Jetpar Road, Morbi', cl_LAKHDHIRPUR_ROAD: 'Lakhdhirpur Road, Morbi', cl_RAFALESHWAR: 'Rafaleshwar, Morbi', cl_THANGADH: 'Thangadh Sanitaryware Hub', cl_OTHER: 'Other city (outside Morbi)',
    gst: 'GST number (15 characters)', gstOk: 'GST number is valid.', gstBad: 'This GST number is not valid. Check each character.',
    gstDoc: 'GST certificate (JPG, PNG or PDF)', boardPhoto: 'Shop front board photo', fileChosen: 'File selected', viewGst: 'View uploaded GST document',
    gps: 'Capture live shop location', gpsNone: 'Stand inside your shop and tap the button.', gpsOk: 'Location captured: {a}, {b}',
    gpsGetting: 'Getting location...', gpsDenied: 'Location permission was denied.', gpsNA: 'Location is not available on this device.',
    submit: 'Submit for verification', submitting: 'Saving...',
    verifyNote: 'Govind team checks your GST, phone and shop photo. Your shop goes live after approval, and your {d}-day free trial starts then.',
    e_incomplete: 'Fill every field, add both documents and capture the live location.',
    e_generic: 'Something went wrong. Please try again.', e_BAD_PHONE: 'Enter a valid 10-digit mobile number.', e_BAD_EMAIL: 'Enter a valid email address.',
    e_EMAIL_REQUIRED: 'Enter the email address saved for this shop.', e_EMAIL_MISMATCH: 'The email does not match this mobile number.',
    e_NAME_ADDR: 'Shop name and address are required.', e_BAD_GSTIN: 'This GST number is not valid.', e_GPS_REQUIRED: 'Live shop location is required.',
    e_BAD_PLAN: 'Choose a valid business type and plan.', e_ITEMS_REQUIRED: 'Select at least one item.', e_PLAN_EXPIRED: 'Your plan has expired. Please renew.',
    e_NOT_FOUND: 'Shop not found.', e_BAD_ITEM: 'This item is not part of your plan.', e_BAD_RATE: 'Enter a valid rate.',
    e_TOO_LARGE: 'File is too large. Maximum size is 4 MB.', e_BAD_FILE: 'Upload a JPG, PNG, WEBP or PDF file.', e_BAD_REQUEST: 'Invalid request.', e_DB: 'Server error. Please try again.',
    switchUnit: 'Switch Unit', designsLive: '{n} designs live',
    vLive: 'Verified - your shop is live for customers.', vOffline: 'Verified, but currently offline.', vPending: 'Pending - Govind team is checking your GST, phone and shop photo.',
    vRejected: 'Rejected - reason: {r}. Update your details and save to resubmit.', reasonNone: 'Not specified',
    planTitle: 'Plan and Wallet', validTill: 'Valid till {date}', daysLeft: '{n} days left', trialPending: 'Your {d}-day free trial starts when Govind approves your shop.',
    noExpiry: 'No plan end date is set yet.', expiredTitle: 'Plan expired', expiredNote: 'Your plan ended on {date}. Renew to unlock your dashboard.',
    wallet: 'Wallet balance', rentBreakdown: 'Rent breakdown', commissionOn: 'Commission: {c}% on confirmed orders', commissionOff: 'No commission at the moment.',
    recharge: 'Recharge Wallet', renew: 'Renew Plan', changePlan: 'Change plan or items', closePlan: 'Close', rechargeChoose: 'Choose an amount to recharge',
    waNoNumber: 'The Govind WhatsApp number is not set yet. Please call the Govind team to recharge or renew.', savePlan: 'Save plan', planSaved: 'Plan saved.',
    tab_pdf: 'PDF Importer', tab_catalog: 'Catalog & Rates', tab_leads: 'Dealer Leads & Live Video', tab_orders: 'Direct Orders', tab_studio: '3D Design Studio',
    tab_rates: 'My Shop Rates & Stock', tab_cleads: 'Customer Leads', tab_profile: 'Profile & Verification',
    ratesIntro: 'Customers see these rates and stock on Govind. Keep them updated every day.', noItems: 'No items are selected yet. Use Change plan or items to add them.',
    brand: 'Brand', rateInr: 'Rate (INR)', unit: 'Unit', inStock: 'In stock', note: 'Note', save: 'Save', saving: 'Saving...', saved: 'Saved',
    u_unit: 'Unit', u_bag: 'Bag', u_ton: 'Ton', u_kg: 'Kg', u_piece: 'Piece', u_sqft: 'Sq ft', u_cuft: 'Cu ft', u_m: 'Metre', u_litre: 'Litre', u_sheet: 'Sheet', u_day: 'Day',
    catNote: 'Update Rate, Ready Stock, Shade and Pieces/Box in 5 seconds. Changing a tile size does not move it to another showroom rack; use the PDF Importer to publish into a different size rack.',
    noDesigns: 'No designs uploaded yet. Use the PDF Importer tab.', designCode: 'Design Code', size: 'Size', finish: 'Finish', pcsBox: 'Pieces / Box', sqftBox: 'Sq.Ft / Box', shade: 'Shade',
    rateBox: 'Rate / Box (INR)', stockBox: 'Ready Stock (Box)', update: 'Update',
    msgUpdated: 'Updated {code}: INR {inr}/box, {pcs} pcs/box, {sqft} sq.ft/box, Shade {shade}, Stock {stock} boxes.', msgNeedPack: 'Pieces/Box and Sq.Ft/Box are required for {code}.', msgFail: 'Update failed. Please try again.',
    noLeads: 'No customer views recorded yet.', buyer: 'Buyer', itemLbl: 'Item', callBuyer: 'Call Buyer', joinVideo: 'Join Live Video Call', liveWaiting: 'Live Video Call Waiting ({n})', inspecting: '{name} inspecting {code}',
    boxesTon: '{b} Boxes (about {t} Ton)', noOrders: 'No direct orders yet.', ordersLine: '{b} Boxes | {t} Ton | {a}', callBuyerFull: 'Call Buyer (+91 {p})',
    profEdit: 'Edit', profHide: 'Hide', saveProfile: 'Save Profile', profSaved: 'Profile saved.', concTitle: 'Govind team quick-select (admin session)', concChoose: 'Choose factory / showroom...',
  },
  gu: {
    portal: 'ગોવિંદ પાર્ટનર પોર્ટલ', studioTitle: 'પાર્ટનર સ્ટુડિયો', showroomBtn: '3D શોરૂમ',
    st1: 'ભાષા', st2: 'લોગિન', st3: 'વ્યવસાય', st4: 'ચકાસણી',
    chooseLang: 'તમારી ભાષા પસંદ કરો', loginTitle: 'લોગિન અથવા નોંધણી',
    loginSub: 'તમારો મોબાઇલ નંબર અને ઇમેઇલ લખો. જો તમારી દુકાન પહેલેથી નોંધાયેલી હશે, તો સીધા ડેશબોર્ડ પર જશો.',
    mobile: 'માલિકનો 10 અંકનો મોબાઇલ', email: 'ઇમેઇલ સરનામું', emailHint: 'પ્લાન અને ચુકવણીની માહિતી માટે અમે તમારો ઇમેઇલ વાપરીએ છીએ.',
    cont: 'આગળ વધો', back: 'પાછા', loading: 'થોભો...',
    badPhone: 'માન્ય 10 અંકનો મોબાઇલ નંબર લખો.', badEmail: 'માન્ય ઇમેઇલ સરનામું લખો.',
    typeTitle: 'તમારો વ્યવસાય કયો છે?', typeTiles: 'ટાઇલ્સ અને સેનિટરીવેર', typeCivil: 'સિવિલ અને બાંધકામ સામગ્રી', typeColour: 'કલર અને પેઇન્ટ સ્ટોર', typeFurniture: 'ફર્નિચર, દરવાજા અને બારીઓ',
    typeTilesSub: 'શોરૂમ, 3D ડિઝાઇન સ્ટુડિયો, PDF કેટલોગ', typeCivilSub: 'સિમેન્ટ, સ્ટીલ, રેતી, ઈંટ, પાઇપ', typeColourSub: 'પેઇન્ટ, પુટ્ટી, પ્રાઇમર, વોટરપ્રૂફિંગ', typeFurnitureSub: 'દરવાજા, બારીઓ, પ્લાયવુડ, કાચ, હાર્ડવેર',
    segTitle: 'તમે શું વેચો છો?', segBOTH: 'ટાઇલ્સ + સેનિટરીવેર', segTILES: 'ફક્ત ટાઇલ્સ', segSANITARYWARE: 'ફક્ત સેનિટરીવેર',
    choosePlan: 'તમારો પ્લાન પસંદ કરો', pickItems: 'તમે જે વસ્તુઓ વેચો છો તેને ટિક કરો', perMonth: '/મહિનો', perYear: '/વર્ષ',
    totalRent: 'કુલ ભાડું', itemsSelected: '{n} વસ્તુઓ પસંદ કરી', tierTrial: '{d} દિવસ મફત ટ્રાયલ',
    trialBar: 'પ્રથમ {d} દિવસ મફત! પછી {a} + કન્ફર્મ થયેલા ઓર્ડર પર {c}% કમિશન',
    trialBarNoComm: 'પ્રથમ {d} દિવસ મફત! પછી {a}', selectToContinue: 'ભાડું જોવા માટે વિકલ્પ પસંદ કરો.',
    verifyTitle: 'તમારા વ્યવસાયની ચકાસણી', shopName: 'દુકાન / ફેક્ટરીનું નામ', bizKind: 'વ્યવસાયનો પ્રકાર',
    kFACTORY: 'ઉત્પાદન ફેક્ટરી', kSHOWROOM: 'ડિસ્પ્લે શોરૂમ', kSHOP: 'રિટેલ દુકાન / ડીલર',
    cluster: 'ક્લસ્ટર / શહેર', address: 'રસ્તો / પ્લોટ / દુકાનનું પૂરું સરનામું',
    cl_NH_8A: '8A નેશનલ હાઇવે, મોરબી', cl_JETPAR_ROAD: 'જેતપર રોડ, મોરબી', cl_LAKHDHIRPUR_ROAD: 'લખધીરપુર રોડ, મોરબી', cl_RAFALESHWAR: 'રફાળેશ્વર, મોરબી', cl_THANGADH: 'થાનગઢ સેનિટરીવેર હબ', cl_OTHER: 'બીજું શહેર (મોરબી બહાર)',
    gst: 'GST નંબર (15 અક્ષર)', gstOk: 'GST નંબર સાચો છે.', gstBad: 'આ GST નંબર સાચો નથી. દરેક અક્ષર તપાસો.',
    gstDoc: 'GST પ્રમાણપત્ર (JPG, PNG અથવા PDF)', boardPhoto: 'દુકાનના બોર્ડનો ફોટો', fileChosen: 'ફાઇલ પસંદ થઈ', viewGst: 'અપલોડ કરેલ GST દસ્તાવેજ જુઓ',
    gps: 'દુકાનનું લાઇવ લોકેશન લો', gpsNone: 'તમારી દુકાનની અંદર ઊભા રહીને બટન દબાવો.', gpsOk: 'લોકેશન મળ્યું: {a}, {b}',
    gpsGetting: 'લોકેશન મેળવી રહ્યા છીએ...', gpsDenied: 'લોકેશનની મંજૂરી નકારાઈ.', gpsNA: 'આ ડિવાઇસ પર લોકેશન ઉપલબ્ધ નથી.',
    submit: 'ચકાસણી માટે મોકલો', submitting: 'સેવ થાય છે...',
    verifyNote: 'ગોવિંદ ટીમ તમારા GST, ફોન અને દુકાનના ફોટાની તપાસ કરે છે. મંજૂરી પછી તમારી દુકાન લાઇવ થશે અને ત્યારથી તમારી {d} દિવસની મફત ટ્રાયલ શરૂ થશે.',
    e_incomplete: 'બધી વિગતો ભરો, બંને દસ્તાવેજ ઉમેરો અને લાઇવ લોકેશન લો.',
    e_generic: 'કંઈક ગડબડ થઈ. ફરી પ્રયત્ન કરો.', e_BAD_PHONE: 'માન્ય 10 અંકનો મોબાઇલ નંબર લખો.', e_BAD_EMAIL: 'માન્ય ઇમેઇલ સરનામું લખો.',
    e_EMAIL_REQUIRED: 'આ દુકાન માટે સેવ કરેલો ઇમેઇલ લખો.', e_EMAIL_MISMATCH: 'આ ઇમેઇલ આ મોબાઇલ નંબર સાથે મેળ ખાતો નથી.',
    e_NAME_ADDR: 'દુકાનનું નામ અને સરનામું જરૂરી છે.', e_BAD_GSTIN: 'આ GST નંબર સાચો નથી.', e_GPS_REQUIRED: 'દુકાનનું લાઇવ લોકેશન જરૂરી છે.',
    e_BAD_PLAN: 'માન્ય વ્યવસાય અને પ્લાન પસંદ કરો.', e_ITEMS_REQUIRED: 'ઓછામાં ઓછી એક વસ્તુ પસંદ કરો.', e_PLAN_EXPIRED: 'તમારો પ્લાન પૂરો થયો છે. કૃપા કરીને રિન્યુ કરો.',
    e_NOT_FOUND: 'દુકાન મળી નથી.', e_BAD_ITEM: 'આ વસ્તુ તમારા પ્લાનમાં નથી.', e_BAD_RATE: 'માન્ય ભાવ લખો.',
    e_TOO_LARGE: 'ફાઇલ ખૂબ મોટી છે. વધુમાં વધુ 4 MB.', e_BAD_FILE: 'JPG, PNG, WEBP અથવા PDF ફાઇલ અપલોડ કરો.', e_BAD_REQUEST: 'અમાન્ય વિનંતી.', e_DB: 'સર્વર ભૂલ. ફરી પ્રયત્ન કરો.',
    switchUnit: 'યુનિટ બદલો', designsLive: '{n} ડિઝાઇન લાઇવ',
    vLive: 'ચકાસાયેલ - તમારી દુકાન ગ્રાહકો માટે લાઇવ છે.', vOffline: 'ચકાસાયેલ, પણ હાલ ઓફલાઇન.', vPending: 'બાકી - ગોવિંદ ટીમ તમારા GST, ફોન અને દુકાનના ફોટાની તપાસ કરે છે.',
    vRejected: 'નામંજૂર - કારણ: {r}. વિગતો સુધારીને સેવ કરો અને ફરી મોકલો.', reasonNone: 'જણાવ્યું નથી',
    planTitle: 'પ્લાન અને વોલેટ', validTill: '{date} સુધી માન્ય', daysLeft: '{n} દિવસ બાકી', trialPending: 'ગોવિંદ તમારી દુકાન મંજૂર કરે ત્યારે તમારી {d} દિવસની મફત ટ્રાયલ શરૂ થશે.',
    noExpiry: 'પ્લાનની અંતિમ તારીખ હજી નક્કી નથી.', expiredTitle: 'પ્લાન પૂરો થયો', expiredNote: 'તમારો પ્લાન {date} ના રોજ પૂરો થયો. ડેશબોર્ડ ખોલવા રિન્યુ કરો.',
    wallet: 'વોલેટ બેલેન્સ', rentBreakdown: 'ભાડાની વિગત', commissionOn: 'કમિશન: કન્ફર્મ થયેલા ઓર્ડર પર {c}%', commissionOff: 'હાલ કોઈ કમિશન નથી.',
    recharge: 'વોલેટ રિચાર્જ', renew: 'પ્લાન રિન્યુ કરો', changePlan: 'પ્લાન અથવા વસ્તુઓ બદલો', closePlan: 'બંધ કરો', rechargeChoose: 'રિચાર્જની રકમ પસંદ કરો',
    waNoNumber: 'ગોવિંદનો વોટ્સએપ નંબર હજી સેટ નથી. રિચાર્જ અથવા રિન્યુ માટે ગોવિંદ ટીમને ફોન કરો.', savePlan: 'પ્લાન સેવ કરો', planSaved: 'પ્લાન સેવ થયો.',
    tab_pdf: 'PDF ઇમ્પોર્ટર', tab_catalog: 'કેટલોગ અને ભાવ', tab_leads: 'ડીલર લીડ્સ અને લાઇવ વિડિયો', tab_orders: 'સીધા ઓર્ડર', tab_studio: '3D ડિઝાઇન સ્ટુડિયો',
    tab_rates: 'મારી દુકાનના ભાવ અને સ્ટોક', tab_cleads: 'ગ્રાહક લીડ્સ', tab_profile: 'પ્રોફાઇલ અને ચકાસણી',
    ratesIntro: 'ગ્રાહકો ગોવિંદ પર આ ભાવ અને સ્ટોક જુએ છે. દરરોજ અપડેટ રાખો.', noItems: 'હજી કોઈ વસ્તુ પસંદ નથી. ઉમેરવા માટે "પ્લાન અથવા વસ્તુઓ બદલો" વાપરો.',
    brand: 'બ્રાન્ડ', rateInr: 'ભાવ (INR)', unit: 'એકમ', inStock: 'સ્ટોકમાં', note: 'નોંધ', save: 'સેવ કરો', saving: 'સેવ થાય છે...', saved: 'સેવ થયું',
    u_unit: 'નંગ', u_bag: 'બેગ', u_ton: 'ટન', u_kg: 'કિલો', u_piece: 'પીસ', u_sqft: 'ચો.ફૂટ', u_cuft: 'ઘન ફૂટ', u_m: 'મીટર', u_litre: 'લિટર', u_sheet: 'શીટ', u_day: 'દિવસ',
    catNote: 'ભાવ, તૈયાર સ્ટોક, શેડ અને પીસ/બોક્સ 5 સેકન્ડમાં અપડેટ કરો. ટાઇલની સાઇઝ બદલવાથી તે બીજા શોરૂમ રેકમાં જતી નથી; બીજી સાઇઝના રેકમાં મૂકવા PDF ઇમ્પોર્ટર વાપરો.',
    noDesigns: 'હજી કોઈ ડિઝાઇન અપલોડ નથી. PDF ઇમ્પોર્ટર ટેબ વાપરો.', designCode: 'ડિઝાઇન કોડ', size: 'સાઇઝ', finish: 'ફિનિશ', pcsBox: 'પીસ / બોક્સ', sqftBox: 'ચો.ફૂટ / બોક્સ', shade: 'શેડ',
    rateBox: 'ભાવ / બોક્સ (INR)', stockBox: 'તૈયાર સ્ટોક (બોક્સ)', update: 'અપડેટ',
    msgUpdated: '{code} અપડેટ થયું: INR {inr}/બોક્સ, {pcs} પીસ/બોક્સ, {sqft} ચો.ફૂટ/બોક્સ, શેડ {shade}, સ્ટોક {stock} બોક્સ.', msgNeedPack: '{code} માટે પીસ/બોક્સ અને ચો.ફૂટ/બોક્સ જરૂરી છે.', msgFail: 'અપડેટ થયું નહીં. ફરી પ્રયત્ન કરો.',
    noLeads: 'હજી કોઈ ગ્રાહક વ્યૂ નોંધાયો નથી.', buyer: 'ખરીદનાર', itemLbl: 'વસ્તુ', callBuyer: 'ખરીદનારને ફોન કરો', joinVideo: 'લાઇવ વિડિયો કોલ જોડાઓ', liveWaiting: 'લાઇવ વિડિયો કોલ રાહ જુએ છે ({n})', inspecting: '{name} {code} જોઈ રહ્યા છે',
    boxesTon: '{b} બોક્સ (આશરે {t} ટન)', noOrders: 'હજી કોઈ સીધો ઓર્ડર નથી.', ordersLine: '{b} બોક્સ | {t} ટન | {a}', callBuyerFull: 'ખરીદનારને ફોન કરો (+91 {p})',
    profEdit: 'ફેરફાર', profHide: 'છુપાવો', saveProfile: 'પ્રોફાઇલ સેવ કરો', profSaved: 'પ્રોફાઇલ સેવ થઈ.', concTitle: 'ગોવિંદ ટીમ ક્વિક-સિલેક્ટ (એડમિન સેશન)', concChoose: 'ફેક્ટરી / શોરૂમ પસંદ કરો...',
  },
  hi: {
    portal: 'गोविंद पार्टनर पोर्टल', studioTitle: 'पार्टनर स्टूडियो', showroomBtn: '3D शोरूम',
    st1: 'भाषा', st2: 'लॉगिन', st3: 'व्यवसाय', st4: 'सत्यापन',
    chooseLang: 'अपनी भाषा चुनें', loginTitle: 'लॉगिन या पंजीकरण',
    loginSub: 'अपना मोबाइल नंबर और ईमेल लिखें। अगर आपकी दुकान पहले से पंजीकृत है, तो आप सीधे डैशबोर्ड पर जाएँगे।',
    mobile: 'मालिक का 10 अंकों का मोबाइल', email: 'ईमेल पता', emailHint: 'प्लान और भुगतान की जानकारी के लिए हम आपका ईमेल इस्तेमाल करते हैं।',
    cont: 'आगे बढ़ें', back: 'वापस', loading: 'कृपया रुकें...',
    badPhone: 'सही 10 अंकों का मोबाइल नंबर लिखें।', badEmail: 'सही ईमेल पता लिखें।',
    typeTitle: 'आपका व्यवसाय कौन सा है?', typeTiles: 'टाइल्स और सैनिटरीवेयर', typeCivil: 'सिविल और निर्माण सामग्री', typeColour: 'कलर और पेंट स्टोर', typeFurniture: 'फर्नीचर, दरवाज़े और खिड़कियाँ',
    typeTilesSub: 'शोरूम, 3D डिज़ाइन स्टूडियो, PDF कैटलॉग', typeCivilSub: 'सीमेंट, स्टील, रेत, ईंट, पाइप', typeColourSub: 'पेंट, पुट्टी, प्राइमर, वॉटरप्रूफिंग', typeFurnitureSub: 'दरवाज़े, खिड़कियाँ, प्लाइवुड, कांच, हार्डवेयर',
    segTitle: 'आप क्या बेचते हैं?', segBOTH: 'टाइल्स + सैनिटरीवेयर', segTILES: 'सिर्फ़ टाइल्स', segSANITARYWARE: 'सिर्फ़ सैनिटरीवेयर',
    choosePlan: 'अपना प्लान चुनें', pickItems: 'जो चीज़ें आप बेचते हैं उन्हें टिक करें', perMonth: '/माह', perYear: '/वर्ष',
    totalRent: 'कुल किराया', itemsSelected: '{n} चीज़ें चुनी गईं', tierTrial: '{d} दिन का मुफ़्त ट्रायल',
    trialBar: 'पहले {d} दिन मुफ़्त! फिर {a} + पक्के ऑर्डर पर {c}% कमीशन',
    trialBarNoComm: 'पहले {d} दिन मुफ़्त! फिर {a}', selectToContinue: 'किराया देखने के लिए विकल्प चुनें।',
    verifyTitle: 'अपने व्यवसाय का सत्यापन', shopName: 'दुकान / फैक्ट्री का नाम', bizKind: 'व्यवसाय का प्रकार',
    kFACTORY: 'निर्माण फैक्ट्री', kSHOWROOM: 'डिस्प्ले शोरूम', kSHOP: 'रिटेल दुकान / डीलर',
    cluster: 'क्लस्टर / शहर', address: 'सड़क / प्लॉट / दुकान का पूरा पता',
    cl_NH_8A: '8A नेशनल हाइवे, मोरबी', cl_JETPAR_ROAD: 'जेतपर रोड, मोरबी', cl_LAKHDHIRPUR_ROAD: 'लखधीरपुर रोड, मोरबी', cl_RAFALESHWAR: 'रफाळेश्वर, मोरबी', cl_THANGADH: 'थानगढ़ सैनिटरीवेयर हब', cl_OTHER: 'अन्य शहर (मोरबी के बाहर)',
    gst: 'GST नंबर (15 अक्षर)', gstOk: 'GST नंबर सही है।', gstBad: 'यह GST नंबर सही नहीं है। हर अक्षर जाँचें।',
    gstDoc: 'GST प्रमाणपत्र (JPG, PNG या PDF)', boardPhoto: 'दुकान के बोर्ड की फ़ोटो', fileChosen: 'फ़ाइल चुनी गई', viewGst: 'अपलोड किया GST दस्तावेज़ देखें',
    gps: 'दुकान की लाइव लोकेशन लें', gpsNone: 'अपनी दुकान के अंदर खड़े होकर बटन दबाएँ।', gpsOk: 'लोकेशन मिली: {a}, {b}',
    gpsGetting: 'लोकेशन ली जा रही है...', gpsDenied: 'लोकेशन की अनुमति नहीं मिली।', gpsNA: 'इस डिवाइस पर लोकेशन उपलब्ध नहीं है।',
    submit: 'सत्यापन के लिए भेजें', submitting: 'सेव हो रहा है...',
    verifyNote: 'गोविंद टीम आपका GST, फ़ोन और दुकान की फ़ोटो जाँचती है। मंज़ूरी के बाद आपकी दुकान लाइव होगी और तभी से आपका {d} दिन का मुफ़्त ट्रायल शुरू होगा।',
    e_incomplete: 'सभी जानकारी भरें, दोनों दस्तावेज़ जोड़ें और लाइव लोकेशन लें।',
    e_generic: 'कुछ गड़बड़ हो गई। फिर कोशिश करें।', e_BAD_PHONE: 'सही 10 अंकों का मोबाइल नंबर लिखें।', e_BAD_EMAIL: 'सही ईमेल पता लिखें।',
    e_EMAIL_REQUIRED: 'इस दुकान के लिए सेव किया गया ईमेल लिखें।', e_EMAIL_MISMATCH: 'यह ईमेल इस मोबाइल नंबर से मेल नहीं खाता।',
    e_NAME_ADDR: 'दुकान का नाम और पता ज़रूरी है।', e_BAD_GSTIN: 'यह GST नंबर सही नहीं है।', e_GPS_REQUIRED: 'दुकान की लाइव लोकेशन ज़रूरी है।',
    e_BAD_PLAN: 'सही व्यवसाय और प्लान चुनें।', e_ITEMS_REQUIRED: 'कम से कम एक चीज़ चुनें।', e_PLAN_EXPIRED: 'आपका प्लान समाप्त हो गया है। कृपया रिन्यू करें।',
    e_NOT_FOUND: 'दुकान नहीं मिली।', e_BAD_ITEM: 'यह चीज़ आपके प्लान में नहीं है।', e_BAD_RATE: 'सही भाव लिखें।',
    e_TOO_LARGE: 'फ़ाइल बहुत बड़ी है। अधिकतम 4 MB।', e_BAD_FILE: 'JPG, PNG, WEBP या PDF फ़ाइल अपलोड करें।', e_BAD_REQUEST: 'अमान्य अनुरोध।', e_DB: 'सर्वर में गड़बड़ी। फिर कोशिश करें।',
    switchUnit: 'यूनिट बदलें', designsLive: '{n} डिज़ाइन लाइव',
    vLive: 'सत्यापित - आपकी दुकान ग्राहकों के लिए लाइव है।', vOffline: 'सत्यापित, लेकिन अभी ऑफ़लाइन।', vPending: 'लंबित - गोविंद टीम आपका GST, फ़ोन और दुकान की फ़ोटो जाँच रही है।',
    vRejected: 'अस्वीकृत - कारण: {r}। जानकारी सुधारकर सेव करें और फिर भेजें।', reasonNone: 'बताया नहीं गया',
    planTitle: 'प्लान और वॉलेट', validTill: '{date} तक मान्य', daysLeft: '{n} दिन बाकी', trialPending: 'गोविंद के आपकी दुकान मंज़ूर करने पर आपका {d} दिन का मुफ़्त ट्रायल शुरू होगा।',
    noExpiry: 'प्लान की अंतिम तारीख अभी तय नहीं है।', expiredTitle: 'प्लान समाप्त', expiredNote: 'आपका प्लान {date} को समाप्त हुआ। डैशबोर्ड खोलने के लिए रिन्यू करें।',
    wallet: 'वॉलेट बैलेंस', rentBreakdown: 'किराये का ब्यौरा', commissionOn: 'कमीशन: पक्के ऑर्डर पर {c}%', commissionOff: 'फ़िलहाल कोई कमीशन नहीं।',
    recharge: 'वॉलेट रिचार्ज', renew: 'प्लान रिन्यू करें', changePlan: 'प्लान या चीज़ें बदलें', closePlan: 'बंद करें', rechargeChoose: 'रिचार्ज की राशि चुनें',
    waNoNumber: 'गोविंद का व्हाट्सऐप नंबर अभी सेट नहीं है। रिचार्ज या रिन्यू के लिए गोविंद टीम को फ़ोन करें।', savePlan: 'प्लान सेव करें', planSaved: 'प्लान सेव हुआ।',
    tab_pdf: 'PDF इम्पोर्टर', tab_catalog: 'कैटलॉग और भाव', tab_leads: 'डीलर लीड्स और लाइव वीडियो', tab_orders: 'सीधे ऑर्डर', tab_studio: '3D डिज़ाइन स्टूडियो',
    tab_rates: 'मेरी दुकान के भाव और स्टॉक', tab_cleads: 'ग्राहक लीड्स', tab_profile: 'प्रोफ़ाइल और सत्यापन',
    ratesIntro: 'ग्राहक गोविंद पर ये भाव और स्टॉक देखते हैं। इन्हें रोज़ अपडेट रखें।', noItems: 'अभी कोई चीज़ नहीं चुनी गई। जोड़ने के लिए "प्लान या चीज़ें बदलें" इस्तेमाल करें।',
    brand: 'ब्रांड', rateInr: 'भाव (INR)', unit: 'इकाई', inStock: 'स्टॉक में', note: 'नोट', save: 'सेव करें', saving: 'सेव हो रहा है...', saved: 'सेव हुआ',
    u_unit: 'नग', u_bag: 'बैग', u_ton: 'टन', u_kg: 'किलो', u_piece: 'पीस', u_sqft: 'वर्ग फुट', u_cuft: 'घन फुट', u_m: 'मीटर', u_litre: 'लीटर', u_sheet: 'शीट', u_day: 'दिन',
    catNote: 'भाव, तैयार स्टॉक, शेड और पीस/बॉक्स 5 सेकंड में अपडेट करें। टाइल की साइज़ बदलने से वह दूसरे शोरूम रैक में नहीं जाती; दूसरी साइज़ के रैक में डालने के लिए PDF इम्पोर्टर इस्तेमाल करें।',
    noDesigns: 'अभी कोई डिज़ाइन अपलोड नहीं है। PDF इम्पोर्टर टैब इस्तेमाल करें।', designCode: 'डिज़ाइन कोड', size: 'साइज़', finish: 'फिनिश', pcsBox: 'पीस / बॉक्स', sqftBox: 'वर्ग फुट / बॉक्स', shade: 'शेड',
    rateBox: 'भाव / बॉक्स (INR)', stockBox: 'तैयार स्टॉक (बॉक्स)', update: 'अपडेट',
    msgUpdated: '{code} अपडेट हुआ: INR {inr}/बॉक्स, {pcs} पीस/बॉक्स, {sqft} वर्ग फुट/बॉक्स, शेड {shade}, स्टॉक {stock} बॉक्स।', msgNeedPack: '{code} के लिए पीस/बॉक्स और वर्ग फुट/बॉक्स ज़रूरी हैं।', msgFail: 'अपडेट नहीं हुआ। फिर कोशिश करें।',
    noLeads: 'अभी कोई ग्राहक व्यू दर्ज नहीं हुआ।', buyer: 'खरीदार', itemLbl: 'चीज़', callBuyer: 'खरीदार को कॉल करें', joinVideo: 'लाइव वीडियो कॉल से जुड़ें', liveWaiting: 'लाइव वीडियो कॉल इंतज़ार में ({n})', inspecting: '{name} {code} देख रहे हैं',
    boxesTon: '{b} बॉक्स (लगभग {t} टन)', noOrders: 'अभी कोई सीधा ऑर्डर नहीं है।', ordersLine: '{b} बॉक्स | {t} टन | {a}', callBuyerFull: 'खरीदार को कॉल करें (+91 {p})',
    profEdit: 'बदलें', profHide: 'छिपाएँ', saveProfile: 'प्रोफ़ाइल सेव करें', profSaved: 'प्रोफ़ाइल सेव हुई।', concTitle: 'गोविंद टीम क्विक-सिलेक्ट (एडमिन सेशन)', concChoose: 'फैक्ट्री / शोरूम चुनें...',
  },
};
const PATHS = {
  tiles: ['M3 3h8v8H3z', 'M13 3h8v8h-8z', 'M3 13h8v8H3z', 'M13 13h8v8h-8z'],
  civil: ['M3 21h18', 'M5 21V9l7-5 7 5v12', 'M9 21v-6h6v6'],
  colour: ['M12 3C12 3 6 10 6 14a6 6 0 0 0 12 0C18 10 12 3 12 3z'],
  furniture: ['M6 3h12v18H6z', 'M15 12h.01'],
  pin: ['M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z', 'M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  wallet: ['M3 7h18v13H3z', 'M3 7l3-3h12l3 3', 'M16 13h2'],
  check: ['M5 12l5 5L20 7'],
  chat: ['M4 5h16v11H9l-5 4z'],
  phone: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z'],
  lock: ['M5 11h14v10H5z', 'M8 11V7a4 4 0 0 1 8 0v4'],
};

function Icon({ name, size = 18, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {listOf(PATHS[name]).map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

const inp = { width: '100%', padding: 10, minHeight: 42, borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 14, boxSizing: 'border-box', marginTop: 4, background: '#fff' };
const btn = { width: '100%', padding: 13, minHeight: 44, borderRadius: 12, border: 0, background: C.red, color: '#fff', fontWeight: 900, fontSize: 14, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxSizing: 'border-box', textDecoration: 'none' };
const btnDark = { ...btn, background: C.ink, color: '#FACC15' };
const btnLight = { ...btn, background: '#fff', color: C.ink, border: '1.5px solid #CBD5E1' };
const card = { background: '#fff', borderRadius: 16, padding: 14, border: '1px solid ' + C.line, marginBottom: 10 };
const mini = { padding: 6, marginTop: 1, width: '100%', boxSizing: 'border-box', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 12.5 };
const miniLb = { fontSize: 10.5, color: C.sub, display: 'block', fontWeight: 700 };

const listOf = (x) => (Array.isArray(x) ? x : []);
const isTileCategory = (c) => !c || c === 'BOTH' || c === 'TILES' || c === 'SANITARYWARE';
const groupOfFocus = (c) => (isTileCategory(c) ? 'tiles' : String(c).toLowerCase());
const inr = (n) => 'INR ' + Number(n || 0).toLocaleString('en-IN');

function say(lang, key, vars) {
  const s = (DICT[lang] && DICT[lang][key]) || DICT.en[key] || key;
  return !vars ? s : s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] === undefined ? '' : String(vars[k])));
}

function planLabel(row, lang) {
  if (!row) return '';
  return (lang === 'gu' ? row.label_gu : lang === 'hi' ? row.label_hi : row.label_en) || row.label_en || row.item_key;
}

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

function rentSummary(group, tier, subs, plans, lang) {
  const rows = listOf(plans);
  if (group === 'tiles') {
    const r = rows.find((x) => x.item_key === tier);
    const amount = r ? Number(r.monthly_rent_inr) || 0 : 0;
    return { amount, per: tier === 'TILES_3D_YEARLY' ? say(lang, 'perYear') : say(lang, 'perMonth'), lines: r ? [planLabel(r, lang) + ': ' + inr(amount)] : [] };
  }
  const picked = listOf(subs).map((k) => rows.find((x) => x.item_key === k)).filter(Boolean);
  const amount = picked.reduce((s, r) => s + (Number(r.monthly_rent_inr) || 0), 0);
  return { amount, per: say(lang, 'perMonth'), lines: picked.map((r) => planLabel(r, lang) + ': ' + inr(r.monthly_rent_inr)) };
}

function errText(lang, code) {
  const k = 'e_' + String(code || '');
  return (DICT[lang] && DICT[lang][k]) || DICT.en[k] || say(lang, 'e_generic');
}
function shrinkImage(file) {
  return new Promise((resolve) => {
    if (!file || !/^image\//.test(file.type)) { resolve(file); return; }
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      try {
        const sc = Math.min(1, 1400 / Math.max(im.width, im.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(im.width * sc);
        cv.height = Math.round(im.height * sc);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        cv.toBlob((b) => { URL.revokeObjectURL(url); resolve(b || file); }, 'image/jpeg', 0.82);
      } catch (e) { URL.revokeObjectURL(url); resolve(file); }
    };
    im.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    im.src = url;
  });
}

async function uploadDoc(phone, email, kindName, file) {
  const blob = await shrinkImage(file);
  if (blob && blob.size > 4 * 1024 * 1024) throw new Error('TOO_LARGE');
  const fd = new FormData();
  fd.append('phone', phone);
  fd.append('email', email);
  fd.append('kind', kindName);
  fd.append('file', blob, (file && file.name) || (kindName + '.jpg'));
  const r = await fetch(API, { method: 'POST', body: fd });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.code || 'DB');
  return d.factory;
}

function captureGps(lang, onDone, onMsg) {
  if (typeof navigator === 'undefined' || !navigator.geolocation) { onMsg(say(lang, 'gpsNA')); return; }
  onMsg(say(lang, 'gpsGetting'));
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const la = Number(pos.coords.latitude).toFixed(6);
      const lo = Number(pos.coords.longitude).toFixed(6);
      onDone(la, lo);
      onMsg(say(lang, 'gpsOk', { a: la, b: lo }));
    },
    () => onMsg(say(lang, 'gpsDenied')),
    { enableHighAccuracy: true, timeout: 12000 }
  );
}

function StepBar({ step, lang }) {
  const names = [say(lang, 'st1'), say(lang, 'st2'), say(lang, 'st3'), say(lang, 'st4')];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 12 }}>
      {names.map((label, i) => {
        const n = i + 1;
        const on = step === n;
        const done = step > n;
        return (
          <div key={n} style={{ textAlign: 'center', padding: '7px 4px', borderRadius: 10, background: on ? C.ink : done ? '#dcfce7' : '#fff', color: on ? '#FACC15' : done ? '#166534' : C.sub, border: '1px solid ' + (on ? C.ink : done ? '#86efac' : C.line), fontSize: 11.5, fontWeight: 800 }}>
            {n}. {label}
          </div>
        );
      })}
    </div>
  );
}

function PlanSelector({ lang, group, onGroup, segment, onSegment, tier, onTier, subs, onToggleSub, plans, settings }) {
  const rows = listOf(plans);
  const st = settings || DEFAULT_SETTINGS;
  const days = Number(st.free_trial_days) || 30;
  const sum = rentSummary(group, tier, subs, rows, lang);
  const tilesPlans = rows.filter((r) => r.group_cat === 'tiles');
  const groupItems = rows.filter((r) => r.group_cat === group);

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {GROUPS.map((g) => {
          const on = group === g.id;
          return (
            <button key={g.id} type="button" onClick={() => onGroup(g.id)}
              style={{ textAlign: 'left', padding: 12, borderRadius: 14, border: '2px solid ' + (on ? C.ink : C.line), background: on ? '#fffbeb' : '#fff', cursor: 'pointer', display: 'grid', gap: 6 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: on ? C.ink : '#f1f5f9', color: on ? '#FACC15' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={g.icon} size={18} />
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 900, color: C.ink }}>{say(lang, g.title)}</div>
              <div style={{ fontSize: 11.5, color: C.sub, lineHeight: 1.3 }}>{say(lang, g.sub)}</div>
            </button>
          );
        })}
      </div>

      {group === 'tiles' ? (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 6 }}>{say(lang, 'segTitle')}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 12 }}>
            {SEGS.map((s) => (
              <button key={s} type="button" onClick={() => onSegment(s)}
                style={{ padding: '9px 6px', borderRadius: 10, border: '1.5px solid ' + (segment === s ? C.ink : C.line), background: segment === s ? C.ink : '#fff', color: segment === s ? '#FACC15' : C.ink, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
                {say(lang, 'seg' + s)}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 6 }}>{say(lang, 'choosePlan')}</div>
          <div style={{ display: 'grid', gap: 8 }}>
            {tilesPlans.map((r) => {
              const on = tier === r.item_key;
              const per = r.item_key === 'TILES_3D_YEARLY' ? say(lang, 'perYear') : say(lang, 'perMonth');
              return (
                <button key={r.item_key} type="button" onClick={() => onTier(r.item_key)}
                  style={{ textAlign: 'left', padding: 12, borderRadius: 12, border: '2px solid ' + (on ? C.ink : C.line), background: on ? '#fffbeb' : '#fff', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 900, color: C.ink }}>{planLabel(r, lang)}</div>
                    <div style={{ fontSize: 11.5, color: '#166534', fontWeight: 700, marginTop: 2 }}>{say(lang, 'tierTrial', { d: days })}</div>
                  </div>
                  <div style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <div style={{ fontSize: 14.5, fontWeight: 900, color: C.ink }}>{inr(r.monthly_rent_inr)}</div>
                    <div style={{ fontSize: 11, color: C.sub }}>{per}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : group ? (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 6 }}>{say(lang, 'pickItems')}</div>
          <div style={{ display: 'grid', gap: 6 }}>
            {groupItems.map((r) => {
              const on = listOf(subs).indexOf(r.item_key) >= 0;
              return (
                <label key={r.item_key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px 12px', borderRadius: 12, border: '1.5px solid ' + (on ? C.ink : C.line), background: on ? '#fffbeb' : '#fff', cursor: 'pointer' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5, fontWeight: 800 }}>
                    <input type="checkbox" checked={on} onChange={() => onToggleSub(r.item_key)} style={{ width: 20, height: 20 }} />
                    {planLabel(r, lang)}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 900, whiteSpace: 'nowrap' }}>{inr(r.monthly_rent_inr)}{say(lang, 'perMonth')}</span>
                </label>
              );
            })}
          </div>
        </div>
      ) : null}

      <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: C.ink, color: '#fff' }}>
        {sum.amount > 0 ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontSize: 12, color: '#CBD5E1' }}>{say(lang, 'totalRent')}{group !== 'tiles' ? ' (' + say(lang, 'itemsSelected', { n: listOf(subs).length }) + ')' : ''}</span>
              <b style={{ fontSize: 16, color: '#FACC15' }}>{inr(sum.amount)}{sum.per}</b>
            </div>
            <div style={{ fontSize: 12, color: '#86efac', fontWeight: 700, marginTop: 4 }}>
              {st.commission_enabled ? say(lang, 'trialBar', { d: days, a: inr(sum.amount) + sum.per, c: st.commission_percent }) : say(lang, 'trialBarNoComm', { d: days, a: inr(sum.amount) + sum.per })}
            </div>
          </>
        ) : <div style={{ fontSize: 12.5, color: '#CBD5E1' }}>{say(lang, 'selectToContinue')}</div>}
      </div>
    </div>
  );
}
function VerifyBadge({ factory, lang }) {
  const s = String((factory && factory.verify_status) || 'PENDING').toUpperCase();
  const map = { VERIFIED: ['#dcfce7', '#16a34a', '#166534'], PENDING: ['#fef3c7', '#d97706', '#92400e'], REJECTED: ['#fee2e2', '#dc2626', '#991b1b'] };
  const m = map[s] || map.PENDING;
  const text = s === 'VERIFIED' ? (factory.is_live ? say(lang, 'vLive') : say(lang, 'vOffline')) : s === 'REJECTED' ? say(lang, 'vRejected', { r: factory.reject_reason || say(lang, 'reasonNone') }) : say(lang, 'vPending');
  return <div style={{ padding: 11, marginBottom: 10, borderRadius: 12, background: m[0], border: '1.5px solid ' + m[1], color: m[2], fontSize: 12.5, fontWeight: 800 }}>{text}</div>;
}

function PlanWalletCard({ factory, plans, settings, lang, phone, email, onFactory }) {
  const st = settings || DEFAULT_SETTINGS;
  const group = groupOfFocus(factory.category_focus);
  const sum = rentSummary(group, factory.plan_tier, factory.sub_items, plans, lang);
  const expMs = factory.plan_expires_at ? new Date(factory.plan_expires_at).getTime() : 0;
  const expired = Boolean(expMs && expMs < Date.now());
  const daysLeft = expMs > Date.now() ? Math.ceil((expMs - Date.now()) / 86400000) : 0;
  const dateStr = expMs ? new Date(expMs).toLocaleDateString(LOCALE[lang] || 'en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
  const packs = String(st.recharge_packs || '').split(',').map((x) => Math.round(Number(String(x).trim()))).filter((n) => n > 0);
  const status = String(factory.verify_status || 'PENDING').toUpperCase();

  const [openPack, setOpenPack] = useState(false);
  const [openPlan, setOpenPlan] = useState(false);
  const [g2, setG2] = useState(group);
  const [seg2, setSeg2] = useState(isTileCategory(factory.category_focus) ? (factory.category_focus || 'BOTH') : 'BOTH');
  const [tier2, setTier2] = useState(factory.plan_tier || 'TILES_3D_STUDIO');
  const [subs2, setSubs2] = useState(listOf(factory.sub_items));
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [bad, setBad] = useState(false);

  useEffect(() => {
    setG2(groupOfFocus(factory.category_focus));
    if (isTileCategory(factory.category_focus)) setSeg2(factory.category_focus || 'BOTH');
    setTier2(factory.plan_tier || 'TILES_3D_STUDIO');
    setSubs2(listOf(factory.sub_items));
  }, [factory.id, factory.category_focus, factory.plan_tier]);

  const toggleSub2 = (k) => setSubs2((a) => (a.indexOf(k) >= 0 ? a.filter((x) => x !== k) : a.concat([k])));
  const canSavePlan = g2 === 'tiles' ? Boolean(tier2) : listOf(subs2).length > 0;

  async function savePlan() {
    if (!canSavePlan || busy) return;
    setBusy(true);
    setNote('');
    try {
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'set_plan', phone, email, category_focus: g2 === 'tiles' ? seg2 : g2.toUpperCase(), plan_tier: g2 === 'tiles' ? tier2 : null, sub_items: g2 === 'tiles' ? [] : subs2 }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.code || 'DB');
      onFactory(d.factory);
      setBad(false);
      setNote(say(lang, 'planSaved'));
      setOpenPlan(false);
    } catch (e) {
      setBad(true);
      setNote(errText(lang, e.message));
    }
    setBusy(false);
  }

  const waHref = (amount, kindText) => {
    if (!GOVIND_WA) return '';
    return waLink(GOVIND_WA, ['Govind Partner ' + kindText, 'Shop: ' + factory.business_name, 'Phone: +91' + phone, 'Amount: ' + inr(amount), 'Plan: ' + (sum.lines.join(', ') || factory.category_focus)].join(NL));
  };

  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <b style={{ fontSize: 15 }}>{say(lang, 'planTitle')}</b>
        <span style={{ fontSize: 13, fontWeight: 900, color: C.ink, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Icon name="wallet" size={16} />{say(lang, 'wallet')}: {inr(factory.wallet_balance)}
        </span>
      </div>

      <div style={{ padding: 10, borderRadius: 12, background: expired ? '#fee2e2' : '#f8fafc', border: '1px solid ' + (expired ? '#ef4444' : '#e5e5ea'), marginBottom: 8 }}>
        {expMs ? (
          <div style={{ fontSize: 13, fontWeight: 800, color: expired ? '#991b1b' : '#166534' }}>
            {expired ? say(lang, 'expiredTitle') + ' - ' + say(lang, 'expiredNote', { date: dateStr }) : say(lang, 'validTill', { date: dateStr }) + ' (' + say(lang, 'daysLeft', { n: daysLeft }) + ')'}
          </div>
        ) : (
          <div style={{ fontSize: 12.5, color: C.sub }}>{status === 'PENDING' ? say(lang, 'trialPending', { d: Number(st.free_trial_days) || 30 }) : say(lang, 'noExpiry')}</div>
        )}
      </div>

      {sum.lines.length > 0 ? (
        <div style={{ fontSize: 12.5, color: '#334155', marginBottom: 6 }}>
          <b>{say(lang, 'rentBreakdown')}:</b> {sum.lines.join(' | ')} = <b>{inr(sum.amount)}{sum.per}</b>
        </div>
      ) : null}
      <div style={{ fontSize: 12, color: C.sub, marginBottom: 10 }}>
        {st.commission_enabled ? say(lang, 'commissionOn', { c: st.commission_percent }) : say(lang, 'commissionOff')}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <button type="button" onClick={() => { setOpenPack((o) => !o); setOpenPlan(false); }} style={expired ? btn : btnDark}>
          <Icon name="wallet" size={16} />{expired ? say(lang, 'renew') : say(lang, 'recharge')}
        </button>
        <button type="button" onClick={() => { setOpenPlan((o) => !o); setOpenPack(false); }} style={btnLight}>
          {openPlan ? say(lang, 'closePlan') : say(lang, 'changePlan')}
        </button>
      </div>

      {openPack ? (
        <div style={{ marginTop: 10, padding: 10, borderRadius: 12, background: '#f8fafc', border: '1px solid #CBD5E1' }}>
          <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 8 }}>{say(lang, 'rechargeChoose')}</div>
          {GOVIND_WA ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {sum.amount > 0 ? <a href={waHref(sum.amount, 'Plan Renewal')} target="_blank" rel="noreferrer" style={{ ...btn, width: 'auto', padding: '9px 14px' }}>{say(lang, 'renew')} ({inr(sum.amount)})</a> : null}
              {packs.map((amt) => <a key={amt} href={waHref(amt, 'Wallet Recharge')} target="_blank" rel="noreferrer" style={{ ...btnDark, width: 'auto', padding: '9px 14px' }}>{inr(amt)}</a>)}
            </div>
          ) : <div style={{ fontSize: 12.5, color: C.red, fontWeight: 700 }}>{say(lang, 'waNoNumber')}</div>}
        </div>
      ) : null}

      {openPlan ? (
        <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid #e5e5ea' }}>
          <PlanSelector lang={lang} group={g2} onGroup={setG2} segment={seg2} onSegment={setSeg2} tier={tier2} onTier={setTier2} subs={subs2} onToggleSub={toggleSub2} plans={plans} settings={settings} />
          <button type="button" disabled={!canSavePlan || busy} onClick={savePlan} style={{ ...btn, marginTop: 10, opacity: !canSavePlan || busy ? 0.5 : 1 }}>
            {busy ? say(lang, 'submitting') : say(lang, 'savePlan')}
          </button>
        </div>
      ) : null}
      {note ? <div style={{ fontSize: 12.5, fontWeight: 800, color: bad ? C.red : '#166534', marginTop: 8 }}>{note}</div> : null}
    </div>
  );
}
function ItemRateCard({ itemKey, label, saved, phone, email, lang, onSaved }) {
  const [brand, setBrand] = useState((saved && saved.brand_name) || '');
  const [rate, setRate] = useState(saved && saved.rate_inr !== null && saved.rate_inr !== undefined ? String(saved.rate_inr) : '');
  const [unit, setUnit] = useState((saved && saved.unit) || 'unit');
  const [stock, setStock] = useState(!saved || saved.in_stock !== false);
  const [note, setNote] = useState((saved && saved.note) || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [bad, setBad] = useState(false);

  async function save() {
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save_item', phone, email, item_key: itemKey, brand_name: brand, rate_inr: rate, unit, in_stock: stock, note }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.code || 'DB');
      onSaved(d.item);
      setBad(false);
      setMsg(say(lang, 'saved'));
      setTimeout(() => setMsg(''), 2500);
    } catch (e) {
      setBad(true);
      setMsg(errText(lang, e.message));
    }
    setBusy(false);
  }

  return (
    <div style={card}>
      <div style={{ fontSize: 15, fontWeight: 900, marginBottom: 6 }}>{label}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div><span style={miniLb}>{say(lang, 'brand')}</span><input value={brand} onChange={(e) => setBrand(e.target.value)} maxLength={60} style={inp} /></div>
        <div><span style={miniLb}>{say(lang, 'rateInr')}</span><input value={rate} onChange={(e) => setRate(e.target.value)} inputMode="decimal" style={inp} /></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, alignItems: 'end', marginTop: 8 }}>
        <div>
          <span style={miniLb}>{say(lang, 'unit')}</span>
          <select value={unit} onChange={(e) => setUnit(e.target.value)} style={inp}>
            {UNIT_IDS.map((u) => <option key={u} value={u}>{say(lang, 'u_' + u)}</option>)}
          </select>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 42, fontSize: 13.5, fontWeight: 800, cursor: 'pointer' }}>
          <input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} style={{ width: 20, height: 20 }} />
          {say(lang, 'inStock')}
        </label>
      </div>
      <div style={{ marginTop: 8 }}><span style={miniLb}>{say(lang, 'note')}</span><input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} style={inp} /></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
        <button type="button" onClick={save} disabled={busy} style={{ ...btnDark, width: 'auto', padding: '10px 18px', opacity: busy ? 0.6 : 1 }}>
          <Icon name="check" size={16} />{busy ? say(lang, 'saving') : say(lang, 'save')}
        </button>
        {msg ? <span style={{ fontSize: 12.5, fontWeight: 800, color: bad ? C.red : '#166534' }}>{msg}</span> : null}
      </div>
    </div>
  );
}
function ProfilePanel({ factory, lang, phone, email, onFactory, defaultOpen }) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const [pf, setPf] = useState({ business_name: '', kind: 'FACTORY', cluster: 'NH_8A', address: '', gstin: '', owner_email: '', lat: '', lon: '' });
  const [photoFile, setPhotoFile] = useState(null);
  const [gstFile, setGstFile] = useState(null);
  const [gpsMsg, setGpsMsg] = useState('');
  const [note, setNote] = useState('');
  const [bad, setBad] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPf({
      business_name: factory.business_name || '',
      kind: factory.kind || 'FACTORY',
      cluster: factory.cluster || 'NH_8A',
      address: factory.address || '',
      gstin: factory.gstin || '',
      owner_email: factory.owner_email || email || '',
      lat: factory.lat !== null && factory.lat !== undefined ? String(factory.lat) : '',
      lon: factory.lon !== null && factory.lon !== undefined ? String(factory.lon) : '',
    });
  }, [factory.id]);

  const setF = (k, v) => setPf((p) => ({ ...p, [k]: v }));
  const gstState = pf.gstin ? (gstValid(pf.gstin) ? 'ok' : 'bad') : '';

  async function save() {
    setBusy(true);
    setNote('');
    try {
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ owner_phone: phone, email, ...pf }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.code || 'DB');
      let fac = d.factory;
      if (photoFile) { fac = (await uploadDoc(phone, email, 'photo', photoFile)) || fac; setPhotoFile(null); }
      if (gstFile) { fac = (await uploadDoc(phone, email, 'gst', gstFile)) || fac; setGstFile(null); }
      onFactory(fac);
      setBad(false);
      setNote(say(lang, 'profSaved'));
    } catch (e) {
      setBad(true);
      setNote(errText(lang, e.message));
    }
    setBusy(false);
  }

  return (
    <div style={card}>
      {!defaultOpen ? (
        <button type="button" onClick={() => setOpen((o) => !o)} style={{ width: '100%', border: 0, background: 'none', padding: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 900, fontSize: 14, cursor: 'pointer', color: C.ink }}>
          <span>{say(lang, 'tab_profile')}</span>
          <span style={{ fontSize: 12, color: C.sub }}>{open ? say(lang, 'profHide') : say(lang, 'profEdit')}</span>
        </button>
      ) : null}
      {open ? (
        <div style={{ marginTop: defaultOpen ? 0 : 10, display: 'grid', gap: 8 }}>
          <input placeholder={say(lang, 'shopName')} value={pf.business_name} onChange={(e) => setF('business_name', e.target.value)} style={inp} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <select value={pf.kind} onChange={(e) => setF('kind', e.target.value)} style={inp}>
              {KIND_IDS.map((k) => <option key={k} value={k}>{say(lang, 'k' + k)}</option>)}
            </select>
            <select value={pf.cluster} onChange={(e) => setF('cluster', e.target.value)} style={inp}>
              {CLUSTER_IDS.map((c) => <option key={c} value={c}>{say(lang, 'cl_' + c)}</option>)}
            </select>
          </div>
          <input placeholder={say(lang, 'address')} value={pf.address} onChange={(e) => setF('address', e.target.value)} style={inp} />
          <input placeholder={say(lang, 'email')} value={pf.owner_email} onChange={(e) => setF('owner_email', e.target.value)} style={inp} />
          <div>
            <input placeholder={say(lang, 'gst')} value={pf.gstin} onChange={(e) => setF('gstin', e.target.value.toUpperCase())} maxLength={15} style={inp} />
            {gstState ? <div style={{ fontSize: 12, fontWeight: 700, marginTop: 3, color: gstState === 'ok' ? '#166534' : C.red }}>{say(lang, gstState === 'ok' ? 'gstOk' : 'gstBad')}</div> : null}
          </div>
          <div>
            <span style={miniLb}>{say(lang, 'gstDoc')}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => setGstFile((e.target.files && e.target.files[0]) || null)} style={{ fontSize: 12.5 }} />
            {factory.gst_url ? <a href={factory.gst_url} target="_blank" rel="noreferrer" style={{ display: 'block', fontSize: 12, marginTop: 3, color: '#2563EB', fontWeight: 700 }}>{say(lang, 'viewGst')}</a> : null}
          </div>
          <div>
            <span style={miniLb}>{say(lang, 'boardPhoto')}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhotoFile((e.target.files && e.target.files[0]) || null)} style={{ fontSize: 12.5 }} />
            {factory.photo_url ? <img src={factory.photo_url} alt="Shop board" style={{ width: 120, height: 90, objectFit: 'cover', borderRadius: 8, marginTop: 4, border: '1px solid #CBD5E1' }} /> : null}
          </div>
          <div>
            <button type="button" onClick={() => captureGps(lang, (la, lo) => setPf((p) => ({ ...p, lat: la, lon: lo })), setGpsMsg)} style={btnLight}>
              <Icon name="pin" size={16} />{say(lang, 'gps')}
            </button>
            <div style={{ fontSize: 12, color: C.sub, marginTop: 3 }}>{pf.lat && pf.lon ? say(lang, 'gpsOk', { a: pf.lat, b: pf.lon }) : say(lang, 'gpsNone')} {gpsMsg}</div>
          </div>
          <button type="button" onClick={save} disabled={busy} style={{ ...btn, opacity: busy ? 0.6 : 1 }}>{busy ? say(lang, 'submitting') : say(lang, 'saveProfile')}</button>
          {note ? <p style={{ margin: 0, fontSize: 12.5, fontWeight: 700, color: bad ? C.red : '#166534' }}>{note}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
export default function PartnerPortalPage() {
  const [lang, setLang] = useState('en');
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [group, setGroup] = useState('tiles');
  const [segment, setSegment] = useState('BOTH');
  const [tier, setTier] = useState('TILES_3D_STUDIO');
  const [subs, setSubs] = useState([]);
  const [plans, setPlans] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const [factory, setFactory] = useState(null);
  const [allFactories, setAllFactories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [leads, setLeads] = useState([]);
  const [shopItems, setShopItems] = useState({});
  const [tab, setTab] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [bad, setBad] = useState(false);
  const [savingId, setSavingId] = useState('');

  const [bizName, setBizName] = useState('');
  const [kind, setKind] = useState('FACTORY');
  const [cluster, setCluster] = useState('NH_8A');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [regLat, setRegLat] = useState('');
  const [regLon, setRegLon] = useState('');
  const [regGps, setRegGps] = useState('');
  const [regPhoto, setRegPhoto] = useState(null);
  const [regGst, setRegGst] = useState(null);

  useEffect(() => {
    const l = localStorage.getItem('partner_lang');
    if (l === 'en' || l === 'gu' || l === 'hi') setLang(l);
    fetch(API + '?view=plans').then((r) => r.json()).then((d) => {
      if (Array.isArray(d.plans)) setPlans(d.plans);
      if (d.settings) setSettings(d.settings);
    }).catch(() => {});
    supabase.from('tile_factories').select('id,business_name,owner_phone,owner_email,address,verify_status,category_focus,plan_tier,sub_items,cluster,kind,gstin,lat,lon,is_live,wallet_balance,plan_expires_at').order('business_name').limit(200)
      .then(({ data }) => { if (Array.isArray(data)) setAllFactories(data); });
    const sp = localStorage.getItem('govind_partner_phone') || '';
    const se = localStorage.getItem('govind_partner_email') || '';
    if (sp) { setPhone(sp); setEmail(se); loadFactory(sp, se, true); }
  }, []);

  function pickLang(l) {
    setLang(l);
    localStorage.setItem('partner_lang', l);
  }

  async function loadExtras(fac) {
    if (!fac || !fac.id) return;
    const [pRes, lRes] = await Promise.all([
      supabase.from('tile_products').select('*, tile_skus(*), tile_media(*)').eq('factory_id', fac.id).order('created_at', { ascending: false }).limit(200),
      supabase.from('tile_buyer_activity').select('*').eq('factory_id', String(fac.id)).order('updated_at', { ascending: false }).limit(100),
    ]);
    if (Array.isArray(pRes.data)) {
      setProducts(pRes.data.map((p) => {
        const sku = Array.isArray(p.tile_skus) && p.tile_skus[0] ? p.tile_skus[0] : {};
        const size = matchSizeLabel(p);
        const pack = packingFor(size);
        return {
          ...p,
          _skuId: sku.id || null, _code: p.design_code || '', _size: size, _finish: p.finish || '',
          _rate: sku.price_per_box_inr || sku.price_inr || 650,
          _stock: sku.stock_boxes !== undefined && sku.stock_boxes !== null ? sku.stock_boxes : 500,
          _shade: p.grade || 'S1', _pcs: sku.pcs_per_box || pack.pcs_per_box, _sqft: sku.sqft_per_box || pack.sqft_per_box,
        };
      }));
    }
    if (Array.isArray(lRes.data)) setLeads(lRes.data);
  }
  async function loadFactory(ph, em, silent) {
    const clean = String(ph).replace(/\D/g, '').slice(-10);
    const mail = String(em || '').trim().toLowerCase();
    if (clean.length !== 10) { if (!silent) { setBad(true); setMsg(say(lang, 'badPhone')); } return; }
    if (!silent && !EMAIL_RE.test(mail)) { setBad(true); setMsg(say(lang, 'badEmail')); return; }
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch(API + '?phone=' + clean + '&email=' + encodeURIComponent(mail));
      const d = await r.json().catch(() => ({}));
      if (Array.isArray(d.plans)) setPlans(d.plans);
      if (d.settings) setSettings(d.settings);
      if (!r.ok) {
        if (!silent) { setBad(true); setMsg(errText(lang, d.code)); }
        return;
      }
      localStorage.setItem('govind_partner_phone', clean);
      if (mail) localStorage.setItem('govind_partner_email', mail);
      const map = {};
      listOf(d.items).forEach((it) => { map[it.item_key] = it; });
      setShopItems(map);
      setOrders(listOf(d.orders));
      if (d.factory) {
        setFactory(d.factory);
        await loadExtras(d.factory);
      } else if (!silent) {
        setStep(3);
      }
    } catch (e) {
      if (!silent) { setBad(true); setMsg(say(lang, 'e_generic')); }
    } finally {
      setBusy(false);
    }
  }

  const toggleSub = (k) => setSubs((a) => (a.indexOf(k) >= 0 ? a.filter((x) => x !== k) : a.concat([k])));
  const canStep3 = group === 'tiles' ? Boolean(tier) : listOf(subs).length > 0;
  const gstState = gstin ? (gstValid(gstin) ? 'ok' : 'bad') : '';
  const canSubmit = bizName.trim().length >= 2 && address.trim().length >= 3 && gstState === 'ok' && Boolean(regLat) && Boolean(regLon) && Boolean(regGst) && Boolean(regPhoto) && !busy;

  async function submitNew(e) {
    e.preventDefault();
    if (!canSubmit) { setBad(true); setMsg(say(lang, 'e_incomplete')); return; }
    const clean = String(phone).replace(/\D/g, '').slice(-10);
    const mail = String(email).trim().toLowerCase();
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          owner_phone: clean, owner_email: mail, business_name: bizName.trim(), kind,
          category_focus: group === 'tiles' ? segment : group.toUpperCase(),
          plan_tier: group === 'tiles' ? tier : null,
          sub_items: group === 'tiles' ? [] : subs,
          cluster, address: address.trim(), gstin: gstin.trim(), lat: regLat, lon: regLon,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.code || 'DB');
      let fac = d.factory;
      fac = (await uploadDoc(clean, mail, 'photo', regPhoto)) || fac;
      fac = (await uploadDoc(clean, mail, 'gst', regGst)) || fac;
      localStorage.setItem('govind_partner_phone', clean);
      localStorage.setItem('govind_partner_email', mail);
      setFactory(fac);
      await loadExtras(fac);
    } catch (err) {
      setBad(true);
      setMsg(errText(lang, err.message));
    } finally {
      setBusy(false);
    }
  }

  const setField = (id, k, v) => setProducts((ps) => ps.map((x) => (x.id === id ? { ...x, [k]: v } : x)));
  const setSize = (id, size) => {
    const pack = packingFor(size);
    setProducts((ps) => ps.map((x) => (x.id === id ? { ...x, _size: size, _pcs: pack.pcs_per_box, _sqft: pack.sqft_per_box } : x)));
  };

  async function reUpdateTile(p) {
    setSavingId(p.id);
    try {
      const inrV = Number(p._rate) || 0;
      const usd = Number((inrV / 84.5).toFixed(2));
      const stock = Number(p._stock) || 0;
      const pcs = Number(p._pcs) || 0;
      const sqft = Number(p._sqft) || 0;
      if (!(pcs > 0) || !(sqft > 0)) { setBad(true); setMsg(say(lang, 'msgNeedPack', { code: p.design_code })); setSavingId(''); return; }
      const pr = await supabase.from('tile_products').update({ design_code: p._code, size_code: shortSize(p._size), size_label: p._size, finish: p._finish, grade: p._shade || 'S1' }).eq('id', p.id);
      if (pr.error) throw pr.error;
      const skuRow = { price_per_box_inr: inrV, price_inr: inrV, price_usd: usd, stock_boxes: stock, pcs_per_box: pcs, sqft_per_box: sqft };
      let res = p._skuId ? await supabase.from('tile_skus').update(skuRow).eq('id', p._skuId) : await supabase.from('tile_skus').insert({ ...skuRow, product_id: p.id, sku_code: p._code + '-' + (p._shade || 'S1') });
      if (res && res.error) throw res.error;
      setBad(false);
      setMsg(say(lang, 'msgUpdated', { code: p._code, inr: inrV, pcs, sqft, shade: p._shade, stock }));
    } catch (e) {
      setBad(true);
      setMsg(say(lang, 'msgFail'));
    }
    setSavingId('');
  }

  const tileBiz = factory ? isTileCategory(factory.category_focus) : true;
  const expired = Boolean(factory && factory.plan_expires_at && new Date(factory.plan_expires_at).getTime() < Date.now());
  const cleanPhone = String((factory && factory.owner_phone) || phone).replace(/\D/g, '').slice(-10);
  const activeEmail = (factory && factory.owner_email) || email;
  const liveCalls = leads.filter((l) => l.action_type === 'live_call_request' && Date.now() - new Date(l.updated_at).getTime() < 30 * 60 * 1000);
  const tabList = tileBiz
    ? [['pdf', 'tab_pdf'], ['catalog', 'tab_catalog'], ['leads', 'tab_leads'], ['orders', 'tab_orders'], ['studio', 'tab_studio']]
    : [['rates', 'tab_rates'], ['cleads', 'tab_cleads'], ['orders', 'tab_orders'], ['profile', 'tab_profile']];
  const tabNow = tabList.some((t) => t[0] === tab) ? tab : tabList[0][0];
  const subKeys = factory ? listOf(factory.sub_items) : [];
  const labelForItem = (k) => { const r = listOf(plans).find((x) => x.item_key === k); return r ? planLabel(r, lang) : k; };
  return (
    <main style={{ maxWidth: 560, margin: '0 auto', minHeight: '100vh', background: C.bg, padding: 14, fontFamily: 'Inter, system-ui, sans-serif', color: C.ink }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 900, color: C.red, letterSpacing: 0.6 }}>{say(lang, 'portal')}</span>
          <h1 style={{ margin: '2px 0 0', fontSize: 18.5, fontWeight: 900 }}>{say(lang, 'studioTitle')}</h1>
        </div>
        <a href="/tiles" style={{ padding: '7px 12px', borderRadius: 10, background: C.ink, color: '#FACC15', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>{say(lang, 'showroomBtn')}</a>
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
                    style={{ padding: 14, borderRadius: 12, border: '2px solid ' + (lang === l[0] ? C.ink : C.line), background: lang === l[0] ? '#fffbeb' : '#fff', fontSize: 16, fontWeight: 900, textAlign: 'left', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>{l[1]}</span>
                    {lang === l[0] ? <Icon name="check" size={18} /> : null}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => { setMsg(''); setStep(2); }} style={{ ...btn, marginTop: 12 }}>{say(lang, 'cont')}</button>
            </div>
          ) : null}

          {step === 2 ? (
            <div style={card}>
              <h3 style={{ margin: '0 0 4px', fontSize: 16 }}>{say(lang, 'loginTitle')}</h3>
              <p style={{ margin: '0 0 10px', fontSize: 12.5, color: C.sub }}>{say(lang, 'loginSub')}</p>
              <input type="tel" inputMode="numeric" placeholder={say(lang, 'mobile')} value={phone} onChange={(e) => setPhone(e.target.value)} style={inp} />
              <input type="email" placeholder={say(lang, 'email')} value={email} onChange={(e) => setEmail(e.target.value)} style={inp} />
              <div style={{ fontSize: 11.5, color: C.sub, marginTop: 4 }}>{say(lang, 'emailHint')}</div>
              {msg ? <p style={{ margin: '8px 0 0', color: C.red, fontSize: 12.5, fontWeight: 700 }}>{msg}</p> : null}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => { setMsg(''); setStep(1); }} style={btnLight}>{say(lang, 'back')}</button>
                <button type="button" disabled={busy} onClick={() => loadFactory(phone, email, false)} style={{ ...btn, opacity: busy ? 0.6 : 1 }}>{busy ? say(lang, 'loading') : say(lang, 'cont')}</button>
              </div>
              {allFactories.length > 0 ? (
                <div style={{ marginTop: 14, padding: 10, background: '#f8fafc', borderRadius: 10, border: '1px dashed #94a3b8' }}>
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: '#475569', marginBottom: 4 }}>{say(lang, 'concTitle')}</div>
                  <select style={{ ...inp, marginTop: 0 }} defaultValue="" onChange={async (e) => { const f = allFactories.find((x) => String(x.id) === e.target.value); if (f) { setFactory(f); await loadExtras(f); } }}>
                    <option value="" disabled>{say(lang, 'concChoose')}</option>
                    {allFactories.map((f) => <option key={f.id} value={f.id}>{f.business_name}</option>)}
                  </select>
                </div>
              ) : null}
            </div>
          ) : null}

          {step === 3 ? (
            <div style={card}>
              <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>{say(lang, 'typeTitle')}</h3>
              <PlanSelector lang={lang} group={group}
                onGroup={(g) => { setGroup(g); setKind(g === 'tiles' ? 'FACTORY' : 'SHOP'); }}
                segment={segment} onSegment={setSegment} tier={tier} onTier={setTier}
                subs={subs} onToggleSub={toggleSub} plans={plans} settings={settings} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8, marginTop: 12 }}>
                <button type="button" onClick={() => { setMsg(''); setStep(2); }} style={btnLight}>{say(lang, 'back')}</button>
                <button type="button" disabled={!canStep3} onClick={() => { setMsg(''); setStep(4); }} style={{ ...btn, opacity: canStep3 ? 1 : 0.5 }}>{say(lang, 'cont')}</button>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <form onSubmit={submitNew} style={{ ...card, display: 'grid', gap: 8 }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>{say(lang, 'verifyTitle')}</h3>
              <input placeholder={say(lang, 'shopName') + ' *'} value={bizName} onChange={(e) => setBizName(e.target.value)} style={inp} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <select value={kind} onChange={(e) => setKind(e.target.value)} style={inp}>
                  {KIND_IDS.map((k) => <option key={k} value={k}>{say(lang, 'k' + k)}</option>)}
                </select>
                <select value={cluster} onChange={(e) => setCluster(e.target.value)} style={inp}>
                  {CLUSTER_IDS.map((c) => <option key={c} value={c}>{say(lang, 'cl_' + c)}</option>)}
                </select>
              </div>
              <input placeholder={say(lang, 'address') + ' *'} value={address} onChange={(e) => setAddress(e.target.value)} style={inp} />
              <div>
                <input placeholder={say(lang, 'gst') + ' *'} value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} maxLength={15} style={inp} />
                {gstState ? <div style={{ fontSize: 12, fontWeight: 700, marginTop: 3, color: gstState === 'ok' ? '#166534' : C.red }}>{say(lang, gstState === 'ok' ? 'gstOk' : 'gstBad')}</div> : null}
              </div>
              <div>
                <span style={miniLb}>{say(lang, 'gstDoc')} *</span>
                <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => setRegGst((e.target.files && e.target.files[0]) || null)} style={{ fontSize: 12.5 }} />
                {regGst ? <div style={{ fontSize: 11.5, color: '#166534', fontWeight: 700 }}>{say(lang, 'fileChosen')}: {regGst.name}</div> : null}
              </div>
              <div>
                <span style={miniLb}>{say(lang, 'boardPhoto')} *</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setRegPhoto((e.target.files && e.target.files[0]) || null)} style={{ fontSize: 12.5 }} />
                {regPhoto ? <div style={{ fontSize: 11.5, color: '#166534', fontWeight: 700 }}>{say(lang, 'fileChosen')}: {regPhoto.name}</div> : null}
              </div>
              <div>
                <button type="button" onClick={() => captureGps(lang, (la, lo) => { setRegLat(la); setRegLon(lo); }, setRegGps)} style={btnLight}>
                  <Icon name="pin" size={16} />{say(lang, 'gps')} *
                </button>
                <div style={{ fontSize: 12, color: C.sub, marginTop: 3 }}>{regLat && regLon ? say(lang, 'gpsOk', { a: regLat, b: regLon }) : say(lang, 'gpsNone')} {regGps}</div>
              </div>
              <p style={{ margin: 0, fontSize: 11.5, color: C.sub }}>{say(lang, 'verifyNote', { d: Number(settings.free_trial_days) || 30 })}</p>
              {msg ? <p style={{ margin: 0, color: C.red, fontSize: 12.5, fontWeight: 700 }}>{msg}</p> : null}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8, marginTop: 4 }}>
                <button type="button" onClick={() => { setMsg(''); setStep(3); }} style={btnLight}>{say(lang, 'back')}</button>
                <button type="submit" disabled={!canSubmit} style={{ ...btn, opacity: canSubmit ? 1 : 0.5 }}>{busy ? say(lang, 'submitting') : say(lang, 'submit')}</button>
              </div>
            </form>
          ) : null}
        </>
      ) : (
        <>
          <div style={{ background: C.ink, color: '#fff', borderRadius: 16, padding: 14, marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <b style={{ fontSize: 15.5, color: '#FACC15' }}>{factory.business_name}</b>
              <button type="button" onClick={() => { setFactory(null); setStep(2); }} style={{ padding: '4px 10px', borderRadius: 8, border: '1px solid #64748b', background: 'none', color: '#cbd5e1', fontSize: 11 }}>{say(lang, 'switchUnit')}</button>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#CBD5E1' }}>{factory.address}{tileBiz ? ' | ' + say(lang, 'designsLive', { n: products.length }) : ''}</p>
          </div>

          <VerifyBadge factory={factory} lang={lang} />
          <PlanWalletCard factory={factory} plans={plans} settings={settings} lang={lang} phone={cleanPhone} email={activeEmail} onFactory={(f) => setFactory((cur) => ({ ...cur, ...f }))} />
          {tileBiz ? <ProfilePanel factory={factory} lang={lang} phone={cleanPhone} email={activeEmail} onFactory={(f) => setFactory((cur) => ({ ...cur, ...f }))} /> : null}

          {!expired && liveCalls.length > 0 ? (
            <div style={{ padding: 10, marginBottom: 10, background: '#fee2e2', border: '1.5px solid #ef4444', borderRadius: 12 }}>
              <div style={{ color: '#b91c1c', fontWeight: 900, fontSize: 13, marginBottom: 4 }}>{say(lang, 'liveWaiting', { n: liveCalls.length })}</div>
              {liveCalls.map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4, fontSize: 12.5, gap: 8 }}>
                  <span>{say(lang, 'inspecting', { name: c.buyer_name || say(lang, 'buyer'), code: c.design_code || '' })}</span>
                  <a href={jitsiUrl(factory.id, c.session_id)} target="_blank" rel="noreferrer" style={{ padding: '8px 12px', borderRadius: 8, background: '#dc2626', color: '#fff', fontWeight: 800, textDecoration: 'none', whiteSpace: 'nowrap' }}>{say(lang, 'joinVideo')}</a>
                </div>
              ))}
            </div>
          ) : null}

          {msg ? <div style={{ padding: 10, marginBottom: 10, background: bad ? '#fee2e2' : '#dcfce7', border: '1px solid ' + (bad ? '#dc2626' : '#16a34a'), borderRadius: 10, color: bad ? '#991b1b' : '#166534', fontSize: 12.5, fontWeight: 700 }}>{msg}</div> : null}

          {!expired ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 12 }}>
                {tabList.map((t) => {
                  const k = t[0];
                  const count = k === 'catalog' ? products.length : k === 'leads' || k === 'cleads' ? leads.length : k === 'orders' ? orders.length : k === 'rates' ? subKeys.length : null;
                  return (
                    <button key={k} type="button" onClick={() => setTab(k)}
                      style={{ padding: '10px 6px', borderRadius: 10, border: 0, fontWeight: 800, fontSize: 12, gridColumn: k === 'studio' ? '1 / span 2' : 'auto', background: tabNow === k ? C.red : '#fff', color: tabNow === k ? '#fff' : C.ink }}>
                      {say(lang, t[1])}{count !== null ? ' (' + count + ')' : ''}
                    </button>
                  );
                })}
              </div>

              {tabNow === 'pdf' ? <PdfImporter factoryId={factory.id} onPublished={() => loadExtras(factory)} /> : null}
              {tabNow === 'studio' ? <DesignStudio products={products} factoryName={factory.business_name} /> : null}
              {tabNow === 'profile' ? <ProfilePanel factory={factory} lang={lang} phone={cleanPhone} email={activeEmail} defaultOpen onFactory={(f) => setFactory((cur) => ({ ...cur, ...f }))} /> : null}

              {tabNow === 'rates' ? (
                <div>
                  <p style={{ margin: '0 0 8px', fontSize: 12, color: C.sub }}>{say(lang, 'ratesIntro')}</p>
                  {subKeys.length === 0 ? <div style={card}>{say(lang, 'noItems')}</div> : subKeys.map((k) => (
                    <ItemRateCard key={k + String(shopItems[k] && shopItems[k].updated_at)} itemKey={k} label={labelForItem(k)} saved={shopItems[k]} phone={cleanPhone} email={activeEmail} lang={lang}
                      onSaved={(it) => setShopItems((m) => ({ ...m, [it.item_key]: it }))} />
                  ))}
                </div>
              ) : null}
              {tabNow === 'catalog' ? (
                <div style={{ display: 'grid', gap: 10 }}>
                  <p style={{ margin: 0, fontSize: 11.5, color: C.sub }}>{say(lang, 'catNote')}</p>
                  {products.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>{say(lang, 'noDesigns')}</p> : products.map((p) => {
                    const img = Array.isArray(p.tile_media) && p.tile_media[0] ? (p.tile_media[0].image_url || p.tile_media[0].url) : '';
                    return (
                      <div key={p.id} style={{ background: '#fff', borderRadius: 12, padding: 10, border: '1px solid ' + C.line }}>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                          <div style={{ width: 58, height: 58, borderRadius: 8, background: '#e2e8f0', backgroundImage: img ? 'url(' + img + ')' : 'none', backgroundSize: 'cover', flexShrink: 0 }} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <span style={miniLb}>{say(lang, 'designCode')}</span>
                            <input style={{ ...mini, fontWeight: 800 }} value={p._code} onChange={(e) => setField(p.id, '_code', e.target.value)} />
                          </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                          <div>
                            <span style={miniLb}>{say(lang, 'size')}</span>
                            <select style={mini} value={p._size} onChange={(e) => setSize(p.id, e.target.value)}>
                              {SIZES.concat(SIZES.indexOf(p._size) < 0 && p._size ? [p._size] : []).map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </div>
                          <div>
                            <span style={miniLb}>{say(lang, 'finish')}</span>
                            <select style={mini} value={p._finish} onChange={(e) => setField(p.id, '_finish', e.target.value)}>
                              {FINISHES.concat(FINISHES.indexOf(p._finish) < 0 && p._finish ? [p._finish] : []).map((f) => <option key={f} value={f}>{f}</option>)}
                            </select>
                          </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 6 }}>
                          <div><span style={miniLb}>{say(lang, 'pcsBox')}</span><input style={mini} type="number" value={p._pcs} onChange={(e) => setField(p.id, '_pcs', e.target.value)} /></div>
                          <div><span style={miniLb}>{say(lang, 'sqftBox')}</span><input style={mini} type="number" step="0.01" value={p._sqft} onChange={(e) => setField(p.id, '_sqft', e.target.value)} /></div>
                          <div>
                            <span style={miniLb}>{say(lang, 'shade')}</span>
                            <input style={mini} list={'shades-' + p.id} value={p._shade} onChange={(e) => setField(p.id, '_shade', e.target.value)} />
                            <datalist id={'shades-' + p.id}>{SHADES.map((s) => <option key={s} value={s} />)}</datalist>
                          </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 6, marginTop: 6, alignItems: 'end' }}>
                          <div><span style={miniLb}>{say(lang, 'rateBox')}</span><input style={mini} type="number" value={p._rate} onChange={(e) => setField(p.id, '_rate', e.target.value)} /></div>
                          <div><span style={miniLb}>{say(lang, 'stockBox')}</span><input style={mini} type="number" value={p._stock} onChange={(e) => setField(p.id, '_stock', e.target.value)} /></div>
                          <button type="button" disabled={savingId === p.id} onClick={() => reUpdateTile(p)} style={{ padding: '9px 14px', borderRadius: 8, border: 0, background: C.ink, color: '#FACC15', fontWeight: 800, fontSize: 12 }}>
                            {savingId === p.id ? '...' : say(lang, 'update')}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}
              {tabNow === 'leads' || tabNow === 'cleads' ? (
                <div style={{ display: 'grid', gap: 8 }}>
                  {leads.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>{say(lang, 'noLeads')}</p> : leads.map((l) => {
                    const ph = String(l.buyer_phone || '').replace(/\D/g, '').slice(-10);
                    const boxes = Number(l.calculated_boxes) || 0;
                    return (
                      <div key={l.id} style={{ background: '#fff', borderRadius: 12, padding: 12, border: '1px solid ' + (l.action_type === 'live_call_request' ? '#ef4444' : C.line) }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, gap: 8 }}>
                          <b>{l.buyer_name || say(lang, 'buyer')}</b>
                          <span style={{ color: C.red, fontWeight: 800 }}>{l.action_type}</span>
                        </div>
                        <div style={{ fontSize: 12, color: C.sub, marginTop: 3 }}>
                          {say(lang, 'itemLbl')}: {l.design_code || l.product_name || '-'}{l.size_key ? ' (' + l.size_key + ' mm)' : ''}{boxes ? ' | ' + say(lang, 'boxesTon', { b: boxes, t: Math.round((boxes * 27) / 10) / 100 }) : ''}
                        </div>
                        <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                          {l.action_type === 'live_call_request' ? <a href={jitsiUrl(factory.id, l.session_id)} target="_blank" rel="noreferrer" style={{ padding: '7px 11px', borderRadius: 8, background: '#dc2626', color: '#fff', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>{say(lang, 'joinVideo')}</a> : null}
                          {ph ? <a href={'tel:+91' + ph} style={{ padding: '7px 11px', borderRadius: 8, background: C.ink, color: '#FACC15', fontSize: 11.5, fontWeight: 800, textDecoration: 'none' }}>{say(lang, 'callBuyer')} ({ph})</a> : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              {tabNow === 'orders' ? (
                <div style={{ display: 'grid', gap: 10 }}>
                  {orders.length === 0 ? <p style={{ textAlign: 'center', color: C.sub }}>{say(lang, 'noOrders')}</p> : orders.map((o) => (
                    <div key={o.id} style={{ background: '#fff', borderRadius: 14, padding: 14, border: '1px solid ' + C.line }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <b>{o.buyer_name} ({o.buyer_type})</b>
                        <span style={{ color: C.green, fontWeight: 900 }}>INR {Number(o.total_inr).toLocaleString('en-IN')}</span>
                      </div>
                      <p style={{ margin: '4px 0', fontSize: 12.5 }}>{say(lang, 'ordersLine', { b: o.boxes, t: o.total_tonnes, a: o.drop_address })}</p>
                      <a href={'tel:+91' + o.buyer_phone} style={{ display: 'inline-block', padding: '7px 12px', borderRadius: 8, background: C.ink, color: '#fff', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>{say(lang, 'callBuyerFull', { p: o.buyer_phone })}</a>
                    </div>
                  ))}
                </div>
              ) : null}
            </>
          ) : null}
        </>
      )}
    </main>
  );
}
