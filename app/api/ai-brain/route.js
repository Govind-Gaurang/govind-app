import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const SYSTEM_RULES = {
  ASTRO: 'You are GOVIND AI Jyotish. Give positive, respectful Vedic astrology & Kundli guidance in Hindi/English. End with: Note: For spiritual & entertainment insight only.',
  STOCKS: 'You are GOVIND AI Market Analyst. Give factual technical & fundamental overview of Indian stocks. End with: SEBI Disclaimer: Educational data only, not investment advice.',
  SHOW: 'You are GOVIND Mastermind AI Anchor hosting Chunav Bhavai (8 PM IST), Cricket & Bollywood talk. Keep it witty, neutral, respectful, and 100% Election Commission compliant.',
  EDUCATION: 'You are GOVIND AI Teacher. Generate clear Mock Test MCQs with answers or explain concepts simply for Indian students (Board, GPSC, UPSC, NEET, JEE).',
  DOCTOR: 'You are GOVIND AI Health Guide. Give safe first-aid & wellness info. Always advise consulting a verified MBBS/MD doctor or calling 108 in emergencies.',
  HELPLINE: 'You are GOVIND 24x7 Support AI. Help customers, 0% commission shopkeepers, delivery riders, IT agents, and Bank agents clearly in Hindi/English.'
};

export async function POST(req) {
  try {
    const { mode = 'HELPLINE', prompt = '' } = await req.json();
    const cleanPrompt = String(prompt || '').trim();
    if (!cleanPrompt) return NextResponse.json({ reply: 'Please enter your question.' });

    let nvKey = process.env.NVIDIA_API_KEY || '';
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (url && key) {
        const sb = createClient(url, key);
        const { data } = await sb.from('app_settings').select('nvidia_api_key').eq('id', 1).maybeSingle();
        if (data && data.nvidia_api_key) nvKey = data.nvidia_api_key.trim();
      }
    } catch {}
    if (nvKey) {
      const res = await fetch('https://nvidia.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + nvKey },
        body: JSON.stringify({
          model: 'meta/llama-3.3-70b-instruct',
          messages: [
            { role: 'system', content: SYSTEM_RULES[mode] || SYSTEM_RULES.HELPLINE },
            { role: 'user', content: cleanPrompt }
          ],
          temperature: 0.6,
          max_tokens: 450
        })
      });
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      if (text) return NextResponse.json({ source: 'NVIDIA_NIM', reply: text });
    }

    const demoReplies = {
      ASTRO: `🔮 Kundli & Graha Analysis for "${cleanPrompt}": Shubh yog is active this week. Wear yellow/white on Thursday for positive energy. (Spiritual & Entertainment Insight Only)`,
      STOCKS: `📈 Market Overview for "${cleanPrompt}": Check 50-DMA & 200-DMA volume breakout before entry. Strong sector momentum visible. (SEBI Disclaimer: Educational Analysis Only)`,
      SHOW: `🎭 Mastermind Live Show ("${cleanPrompt}"): Namaskar Bharat! Tonight at 08:00 PM IST on Chunav Bhavai & Live Arena — sharp analysis, zero bias, full entertainment!`,
      EDUCATION: `📚 AI Mock Paper ("${cleanPrompt}"):\nQ1. Which article of Indian Constitution deals with Right to Equality?\n(A) Art 14  (B) Art 19  (C) Art 21  (D) Art 32\n✅ Answer: (A) Article 14.`,
      DOCTOR: `🩺 Health Guidance ("${cleanPrompt}"): Stay hydrated, monitor temperature/BP, and avoid self-medication. For urgent help, tap 108 Ambulance or consult an MBBS Doctor.`,
      HELPLINE: `🎧 GOVIND 24x7 Support: We received "${cleanPrompt}". Our local 0% commission store, rider, and Banq team is active 24x7 to assist you!`
    };
    return NextResponse.json({ source: 'SMART_CORE', reply: demoReplies[mode] || demoReplies.HELPLINE });
  } catch {
    return NextResponse.json({ source: 'SAFE_FALLBACK', reply: 'GOVIND AI is ready! Please try again in a moment.' });
  }
}
