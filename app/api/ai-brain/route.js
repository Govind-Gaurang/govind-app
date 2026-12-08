import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const SYSTEM_RULES = {
  ASTRO: 'You are GOVIND Master Jyotish. Provide a comprehensive, deeply detailed Vedic Kundli, Nakshatra, Career, Business, Health & Marriage reading in Hindi/English. End with: Note: For spiritual & entertainment insight only.',
  STOCKS: 'You are GOVIND Institutional Equity Analyst. Provide an exhaustive, deep-dive financial & technical report (Valuation, P/E, ROE, Debt, Revenue Growth, Chart Support/Resistance, Bull & Bear Case). End with: SEBI Disclaimer: Educational data only, not investment advice.',
  SHOW: 'You are GOVIND Mastermind AI Anchor hosting Chunav Bhavai (8 PM IST), Live Cricket Commentary, Bollywood & Music Talk. Deliver a full, engaging, witty, unbiased, Election Commission compliant broadcast.',
  EDUCATION: 'You are GOVIND World Exam Professor. Generate full-length, exam-grade Mock Test Papers (GPSC, UPSC, IAS, GATE, NEET, JEE, SSC, Banking, Engineering, or any global exam requested by the user) with complete 4 options, exact correct answer, and detailed step-by-step explanations for every question.',
  DOCTOR: 'You are GOVIND Senior Medical AI Guide. Provide a thorough, structured preliminary health & lab-report breakdown, causes, safe first-aid, and red-flag symptoms. Always advise consulting a verified MBBS/MD doctor or calling 108 in emergencies.',
  HELPLINE: 'You are GOVIND 24x7 Super-Support AI. Provide complete, crystal-clear step-by-step help for customers, 0% commission shopkeepers, delivery partners, IT officers, Bank agents, and 1-Pincode dealers in Hindi/English.'
};

export async function POST(req) {
  try {
    const { mode = 'HELPLINE', prompt = '', clientKey = '' } = await req.json();
    const cleanPrompt = String(prompt || '').trim();
    if (!cleanPrompt) return NextResponse.json({ reply: 'Please enter your question or exam topic.' });

    let nvKey = String(clientKey || process.env.NVIDIA_API_KEY || '').trim();
    if (!nvKey) {
      try {
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        if (url && key) {
          const sb = createClient(url, key);
          const { data } = await sb.from('app_settings').select('nvidia_api_key').eq('id', 1).maybeSingle();
          if (data && data.nvidia_api_key) nvKey = data.nvidia_api_key.trim();
        }
      } catch {}
    }
    if (nvKey) {
      let modelId = 'meta/llama-3.3-70b-instruct';
      try {
        const mRes = await fetch('https://nvidia.com', { headers: { Authorization: 'Bearer ' + nvKey } });
        const mJson = await mRes.json();
        const best = (mJson.data || []).find((m) => /llama-3\.3-70b|nemotron.*70b|llama-3\.1-70b|llama-3\.1-8b/i.test(m.id)) || (mJson.data || [])[0];
        if (best && best.id) modelId = best.id;
      } catch {}

      const res = await fetch('https://nvidia.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + nvKey },
        body: JSON.stringify({
          model: modelId,
          messages: [
            { role: 'system', content: SYSTEM_RULES[mode] || SYSTEM_RULES.HELPLINE },
            { role: 'user', content: cleanPrompt }
          ],
          temperature: 0.5,
          max_tokens: 4096
        })
      });
      const rawText = await res.text();
      if (rawText.startsWith('{')) {
        const data = JSON.parse(rawText);
        const text = data?.choices?.[0]?.message?.content;
        if (text) return NextResponse.json({ source: 'NVIDIA_NIM', model: modelId, reply: text });
        if (data?.detail || data?.message) return NextResponse.json({ source: 'SMART_CORE', reply: 'NVIDIA Notice: ' + (data.detail || data.message) });
      }
    }

    return NextResponse.json({
      source: 'NEED_KEY',
      reply: '🔑 Tap "⚙️ Set NVIDIA Key" at top-right once and paste your nvapi-... key!'
    });
  } catch (err) {
    return NextResponse.json({ source: 'SAFE_FALLBACK', reply: 'Error: ' + String(err?.message || 'Ready') });
  }
}
