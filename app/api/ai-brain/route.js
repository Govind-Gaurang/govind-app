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
          model: 'meta/llama3-70b-instruct',
          messages: [
            { role: 'system', content: SYSTEM_RULES[mode] || SYSTEM_RULES.HELPLINE },
            { role: 'user', content: cleanPrompt }
          ],
          temperature: 0.5,
          max_tokens: 450
        })
      });
      const rawText = await res.text();
      if (rawText.startsWith('{')) {
        const data = JSON.parse(rawText);
        const text = data?.choices?.[0]?.message?.content;
        if (text) return NextResponse.json({ source: 'NVIDIA_NIM', reply: text });
      }
    }

    return NextResponse.json({
      source: 'SMART_CORE',
      reply: `📚 GOVIND AI (${mode}):\nQ1. Which article of Indian Constitution deals with Right to Equality?\n(A) Art 14  (B) Art 19  (C) Art 21  (D) Art 32\n✅ Answer: (A) Article 14.\n\nQ2. Who is known as the Iron Man of India?\n(A) Sardar Vallabhbhai Patel  (B) Subhas Chandra Bose\n✅ Answer: (A) Sardar Vallabhbhai Patel.`
    });
  } catch (err) {
    return NextResponse.json({ source: 'SAFE_FALLBACK', reply: 'GOVIND AI Core Active: ' + String(err?.message || 'Ready') });
  }
}
