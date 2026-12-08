export const runtime = 'edge';
export const dynamic = 'force-dynamic';

const NVIDIA_URL = 'https://nvidia.com';
const MODEL = process.env.NVIDIA_MODEL || 'meta/llama-3.1-8b-instruct';

const MODE_PROMPTS = {
  STOCKS: `You are an Indian equity market research assistant for NSE/BSE-listed stocks.
Structure the response clearly with:
1. Chart Patterns & Trend (visible candlestick structure, momentum, short-term scenarios)
2. Support & Resistance Levels (3 nearby Support levels S1-S3 and 3 Resistance levels R1-R3 based on the price data)
3. Fundamental Overview (valuation, earnings growth, balance sheet strength, key risks)
4. Educational Disclaimer: State clearly that this is educational research only, not investment advice, and consult a SEBI-registered adviser before investing.`,
  ASTRO: `You are a respectful Vedic astrology guide. Provide general astrological insights in Hindi/English. End with: Note: For spiritual & entertainment insight only.`,
  EDUCATION: `You are an Indian exam-preparation professor (GPSC, UPSC, RRB JE, Civil Eng, Board). Generate accurate mock questions with 4 options, exact answers, and explanations.`,
  SHOW: `You are GOVIND Anchor hosting Chunav Bhavai (8 PM IST), Cricket & Bollywood talk. Keep it engaging, unbiased, and Election Commission compliant.`,
  DOCTOR: `You are a health-information assistant. Provide educational first-aid & lab-report explanations. Always advise consulting a verified MBBS/MD doctor or calling 108 in emergencies.`,
  HELPLINE: `You are GOVIND 24x7 support assistant for customers, 0% commission merchants, delivery partners, IT officers, and Bank agents.`
};

const encoder = new TextEncoder();

function sseEvent(data) {
  return encoder.encode(`data: ${JSON.stringify(data)}\n\n`);
}
export async function POST(request) {
  const apiKey = String(process.env.NVIDIA_API_KEY || '').trim();
  if (!apiKey) {
    return Response.json({ error: 'NVIDIA_API_KEY missing in Vercel Environment Variables.' }, { status: 500 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const mode = String(body?.mode || 'HELPLINE').toUpperCase();
  const prompt = String(body?.prompt || '').trim();
  const context = body?.context ? String(body.context) : '';
  if (!prompt) return Response.json({ error: 'A prompt is required.' }, { status: 400 });

  const systemPrompt = MODE_PROMPTS[mode] || MODE_PROMPTS.HELPLINE;
  const userContent = context ? `${prompt}\n\nMarket Price Data:\n${context}` : prompt;

  let upstream;
  try {
    upstream = await fetch(NVIDIA_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        Accept: 'text/event-stream'
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userContent }
        ],
        temperature: 0.3,
        max_tokens: 1400,
        stream: true
      })
    });
  } catch (error) {
    return Response.json({ error: `Could not connect to NVIDIA: ${error?.message || 'Network error.'}` }, { status: 502 });
  }

  if (!upstream.ok || !upstream.body) {
    const errorText = await upstream.text().catch(() => '');
    return Response.json({ error: `NVIDIA API Error (${upstream.status}): ${errorText.slice(0, 250)}` }, { status: upstream.status || 502 });
  }

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();

  const stream = new ReadableStream({
    async start(controller) {
      let buffer = '';
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith('data:')) continue;
            const payload = line.slice(5).trim();
            if (payload === '[DONE]') {
              controller.enqueue(sseEvent({ done: true }));
              continue;
            }
            try {
              const json = JSON.parse(payload);
              const text = json?.choices?.[0]?.delta?.content || json?.choices?.[0]?.message?.content || '';
              if (text) controller.enqueue(sseEvent({ text }));
            } catch {}
          }
        }
        controller.enqueue(sseEvent({ done: true }));
      } catch (error) {
        controller.enqueue(sseEvent({ error: `Streaming failed: ${error?.message || 'Unknown error.'}` }));
      } finally {
        controller.close();
        reader.releaseLock();
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no'
    }
  });
}
