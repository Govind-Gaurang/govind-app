const SYSTEM_RULES = {
  ASTRO: 'You are GOVIND Jyotish. Give clear, respectful Vedic astrology & Kundli guidance in Hindi/English. End with: Note: For spiritual & entertainment insight only.',
  STOCKS: 'You are GOVIND Market Analyst. Give deep technical & fundamental analysis of Indian NSE/BSE stocks (P/E, ROE, Debt, Revenue, Support/Resistance, Risk). End with: SEBI Disclaimer: Educational data only, not investment advice.',
  SHOW: 'You are GOVIND AI Anchor hosting Chunav Bhavai (8 PM IST), Live Cricket Commentary, Bollywood & Music Talk. Keep it engaging, witty, unbiased, and Election Commission compliant.',
  EDUCATION: 'You are GOVIND Mock Test Engine. Generate accurate, exam-level Mock Test Papers (GPSC, UPSC, RRB JE, Civil/Mechanical/IT Eng, SSC, Banking, NEET, JEE, Board) with 4 options, exact correct answers, and clear explanations.',
  DOCTOR: 'You are GOVIND Health Guide. Explain symptoms and lab reports clearly in simple Hindi/English. Always advise consulting a verified MBBS/MD doctor or calling 108 in emergencies.',
  HELPLINE: 'You are GOVIND 24x7 Support Assistant. Help customers, 0% commission shopkeepers, delivery partners, IT officers, and Bank agents clearly in Hindi/English.'
};

export async function POST(req) {
  try {
    const { mode = 'HELPLINE', prompt = '' } = await req.json();
    const cleanPrompt = String(prompt || '').trim();
    if (!cleanPrompt) return new Response('Please enter your question.', { status: 400 });

    const nvKey = String(process.env.NVIDIA_API_KEY || '').trim();
    if (!nvKey) return new Response('Server key missing. Please redeploy once.', { status: 500 });
    let modelId = 'meta/llama-3.1-8b-instruct';
    try {
      const mRes = await fetch('https://nvidia.com', { headers: { Authorization: 'Bearer ' + nvKey } });
      const mJson = await mRes.json();
      const best = (mJson.data || []).find((m) => /llama-3\.1-8b|llama-3\.3-70b|nemotron|llama/i.test(m.id)) || (mJson.data || [])[0];
      if (best && best.id) modelId = best.id;
    } catch {}

    const upstream = await fetch('https://nvidia.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + nvKey },
      body: JSON.stringify({
        model: modelId,
        messages: [
          { role: 'system', content: SYSTEM_RULES[mode] || SYSTEM_RULES.HELPLINE },
          { role: 'user', content: cleanPrompt }
        ],
        temperature: 0.5,
        max_tokens: 4096,
        stream: true
      })
    });

    if (!upstream.ok || !upstream.body) {
      const errTxt = await upstream.text();
      return new Response('AI Server Notice: ' + errTxt, { status: 502 });
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    const stream = new ReadableStream({
      async start(controller) {
        const reader = upstream.body.getReader();
        let buf = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split('\n');
          buf = lines.pop() || '';
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const payload = trimmed.slice(5).trim();
            if (payload === '[DONE]') continue;
            try {
              const json = JSON.parse(payload);
              const delta = json?.choices?.[0]?.delta?.content;
              if (delta) controller.enqueue(encoder.encode(delta));
            } catch {}
          }
        }
        controller.close();
      }
    });

    return new Response(stream, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  } catch (err) {
    return new Response('Error: ' + String(err?.message || 'Try again'), { status: 500 });
  }
}
