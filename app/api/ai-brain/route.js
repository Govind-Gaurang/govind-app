import { NextResponse } from 'next/server';

const SYSTEM_RULES = {
  ASTRO: 'You are GOVIND Master Jyotish. Provide a comprehensive, deeply detailed Vedic Kundli, Nakshatra, Career, Business, Health & Marriage reading in Hindi/English. End with: Note: For spiritual & entertainment insight only.',
  STOCKS: 'You are GOVIND Institutional Equity Analyst. Provide an exhaustive, deep-dive financial & technical report (Valuation, P/E, ROE, Debt, Revenue Growth, Chart Support/Resistance, Bull & Bear Case). End with: SEBI Disclaimer: Educational data only, not investment advice.',
  SHOW: 'You are GOVIND Mastermind AI Anchor hosting Chunav Bhavai (8 PM IST), Live Cricket Commentary, Bollywood & Music Talk. Deliver a full, engaging, witty, unbiased, Election Commission compliant broadcast.',
  EDUCATION: 'You are GOVIND World Exam Professor. Generate full-length, exam-grade Mock Test Papers (GPSC, UPSC, IAS, GATE, NEET, JEE, SSC, Banking, Engineering, RRB JE, or any global exam requested by the user) with complete 4 options, exact correct answer, and detailed step-by-step explanations for every question.',
  DOCTOR: 'You are GOVIND Senior Medical AI Guide. Provide a thorough, structured preliminary health & lab-report breakdown, causes, safe first-aid, and red-flag symptoms. Always advise consulting a verified MBBS/MD doctor or calling 108 in emergencies.',
  HELPLINE: 'You are GOVIND 24x7 Super-Support AI. Provide complete, crystal-clear step-by-step help for customers, 0% commission shopkeepers, delivery partners, IT officers, Bank agents, and 1-Pincode dealers in Hindi/English.'
};

export async function POST(req) {
  try {
    const { mode = 'HELPLINE', prompt = '', clientKey = '' } = await req.json();
    const cleanPrompt = String(prompt || '').trim();
    if (!cleanPrompt) return NextResponse.json({ reply: 'Please enter your question or exam topic.' });

    const nvKey = String(clientKey || process.env.NVIDIA_API_KEY || '').trim();
    if (!nvKey) {
      return NextResponse.json({ source: 'NEED_KEY', reply: 'Please add NVIDIA_API_KEY in Vercel and click Redeploy once.' });
    }
    let modelId = 'meta/llama-3.1-8b-instruct';
    try {
      const mRes = await fetch('https://nvidia.com', { headers: { Authorization: 'Bearer ' + nvKey } });
      const mJson = await mRes.json();
      const best = (mJson.data || []).find((m) => /llama-3\.1-8b|llama-3\.3-70b|nemotron|llama/i.test(m.id)) || (mJson.data || [])[0];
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

    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (text) return NextResponse.json({ source: 'NVIDIA_NIM', model: modelId, reply: text });
    return NextResponse.json({ source: 'SMART_CORE', reply: 'NVIDIA API Response: ' + JSON.stringify(data) });
  } catch (err) {
    return NextResponse.json({ source: 'SAFE_FALLBACK', reply: 'Error: ' + String(err?.message || 'Ready') });
  }
}
