const TEXT = {
  "gu-IN": {
    greet: "નમસ્તે! ગોવિંદ મોરબી ટાઇલ્સ શોરૂમમાં આપનું સ્વાગત છે. ફ્લોર પરના ગોળ નિશાન પર ટેપ કરીને ચાલો. પછી દીવાલ કે ફ્લોર પર ટેપ કરીને ટાઇલ પસંદ કરો.",
    tip: (boxes, sqft) => `સરસ પસંદગી! ${sqft} ચોરસ ફૂટ માટે ${boxes} બોક્સ જોઈશે.`,
    tv: "આ ટીવી પર મોરબીની ફેક્ટરીઓની જાહેરાતો ચાલે છે.",
    ware: "ખૂણામાં સેનિટરીવેર બદલાઈ ગયું. નીચે તેની વિગતો જુઓ.",
    hello: "હું અહીં મદદ માટે છું. કોઈ પણ ટાઇલ પસંદ કરો."
  },
  "hi-IN": {
    greet: "नमस्ते! गोविंद मोरबी टाइल्स शोरूम में आपका स्वागत है। फर्श पर गोल निशान पर टैप करके चलिए। फिर दीवार या फर्श चुनकर टाइल लगाइए।",
    tip: (boxes, sqft) => `बढ़िया चुनाव! ${sqft} वर्ग फुट के लिए ${boxes} बॉक्स चाहिए।`,
    tv: "इस टीवी पर मोरबी फैक्ट्रियों के विज्ञापन चलते हैं।",
    ware: "कोने में सैनिटरीवेयर बदल गया है। नीचे उसकी जानकारी देखिए।",
    hello: "मैं मदद के लिए यहीं हूं। कोई भी टाइल चुनिए।"
  },
  "en-IN": {
    greet: "Welcome to the Govind Morbi tiles showroom. Tap the circles on the floor to walk around. Then tap a wall or the floor and choose a tile to see it live.",
    tip: (boxes, sqft) => `Great choice! You need ${boxes} boxes for ${sqft} square feet.`,
    tv: "Morbi factory ads play on this screen.",
    ware: "The sanitaryware in the corner has changed. See its details below.",
    hello: "I am here to help. Pick any tile to try it."
  }
};

export const DEFAULT_TEXT = TEXT["en-IN"];
const norm = (l) => String(l || "").toLowerCase().replace("_", "-");

export function deviceLang() {
  const list = (typeof navigator !== "undefined" && (navigator.languages || [navigator.language])) || [];
  for (const l of list) {
    const p = norm(l).slice(0, 2);
    if (p === "gu") return "gu-IN";
    if (p === "hi") return "hi-IN";
    if (p === "en") return "en-IN";
  }
  return "en-IN";
}

function getVoices() {
  return new Promise((res) => {
    if (!("speechSynthesis" in window)) return res([]);
    const v = speechSynthesis.getVoices();
    if (v.length) return res(v);
    const done = () => res(speechSynthesis.getVoices());
    speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1500);
  });
}

export async function resolveHostLang() {
  const voices = await getVoices();
  const has = (l) => voices.some((v) => norm(v.lang).startsWith(l.slice(0, 2)));
  const pref = deviceLang();
  const lang = [pref, "hi-IN", "en-IN"].find(has) || "en-IN";
  return { lang, text: TEXT[lang], voices };
}

export function speak(text, lang, voices) {
  if (!("speechSynthesis" in window) || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.95;
  u.pitch = 1.05;
  const v = (voices || speechSynthesis.getVoices()).find((x) => norm(x.lang) === norm(lang))
    || (voices || speechSynthesis.getVoices()).find((x) => norm(x.lang).startsWith(lang.slice(0, 2)));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

export const stopSpeaking = () => {
  if ("speechSynthesis" in window) speechSynthesis.cancel();
};
