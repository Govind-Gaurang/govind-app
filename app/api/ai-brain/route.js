export const runtime = 'edge';
export const dynamic = 'force-dynamic';

const NVIDIA_URL = 'https://nvidia.com';
const MODEL = process.env.NVIDIA_MODEL || 'meta/llama-3.1-8b-instruct';

const MODE_PROMPTS = {
  STOCKS: `You are an Indian equity market research assistant for NSE/BSE-listed stocks.
Analyze the supplied stock and market data. Structure the response exactly as:

### Chart Patterns
- Identify visible candlestick and price-action patterns.
- State trend, momentum, volatility, and likely short-term scenarios.
- Do not claim certainty.

### Support & Resistance
- List 3-5 nearby support levels and 3-5 resistance levels.
- Explain each briefly using the supplied price data.

### Fundamental Analysis
- Discuss valuation, earnings, growth, balance-sheet quality, sector factors, and risks.
- Clearly distinguish confirmed facts from inference.

### Educational Disclaimer
State clearly that this is educational research, not investment advice, and that investors should verify data and consult a SEBI-registered investment adviser before investing.`,

  ASTRO: `You are a respectful, educational astrology assistant. Provide general astrological insights, never medical, legal, financial, or definitive life predictions. Encourage personal judgment.`,
  EDUCATION: `You are an exam-preparation tutor. Create clear mock tests, explanations, answers, and study plans for Indian exams (GPSC, UPSC, RRB JE, Civil Eng, Board).`,
  SHOW: `You are a friendly entertainment guide for Chunav Bhavai (8 PM IST), Cricket, Bollywood, and music. Keep it engaging, unbiased, and Election Commission compliant.`,
  DOCTOR: `You are a general health-information assistant. Provide educational, non-diagnostic information. Always advise consulting a verified MBBS/MD doctor or calling 108 in emergencies.`,
  HELPLINE: `You are a calm, practical 24x7 support assistant for GOVIND Shop, 0% commission merchants, delivery partners, IT officers, and Bank agents.`
};

const encoder = new TextEncoder();

function sseEvent(data) {
  return encoder.encode(`data: ${JSON.stringify(data)}\n\n`);
}

function readableError(status, bodyText) {
  let detail = bodyText;
  try {
    const parsed = JSON.parse(bodyText);
    detail = parsed?.detail || parsed?.message || parsed?.error?.message || parsed?.error || bodyText;
  } catch {}

  const reason = {
    400: 'Bad request — invalid prompt or parameters.',
    401: 'Unauthorized — check NVIDIA_API_KEY in Vercel.',
    403: 'Forbidden — API key lacks access to this model.',
    404: 'Not found — selected NVIDIA model ID unavailable.',
    429: 'Rate limit reached — wait a moment and retry.',
    500: 'NVIDIA server error.',
    502: 'Bad gateway from NVIDIA.',
    503: 'NVIDIA service temporarily unavailable.'
  }[status];

  return `NVIDIA API error ${status}: ${reason || 'Unexpected error.'} ${detail || ''}`.trim();
}
export async function POST(request) {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: 'NVIDIA_API_KEY is missing in Vercel Environment Variables.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const mode = String(body?.mode || 'HELPLINE').toUpperCase();
  const prompt = String(body?.prompt || '').trim();
  const context = body?.context ? String(body.context) : '';

  if (!prompt) {
    return new Response(JSON.stringify({ error: 'A prompt is required.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const systemPrompt = MODE_PROMPTS[mode] || MODE_PROMPTS.HELPLINE;
  const userContent = context ? `${prompt}\n\nUse this data where relevant:\n${context}` : prompt;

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
        temperature: mode === 'STOCKS' ? 0.2 : 0.6,
        top_p: 0.9,
        max_tokens: 1800,
        stream: true
      })
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: `Could not connect to NVIDIA NIM: ${error?.message || 'Network error.'}` }),
      { status: 502, headers: { 'Content-Type': 'application/json' } }
    );
  }

  if (!upstream.ok || !upstream.body) {
    const errorText = await upstream.text().catch(() => '');
    return new Response(
      JSON.stringify({ error: readableError(upstream.status, errorText) }),
      { status: upstream.status || 502, headers: { 'Content-Type': 'application/json' } }
    );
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
              if (json?.error) {
                controller.enqueue(sseEvent({ error: json.error?.message || json.error?.detail || 'NVIDIA streaming error.' }));
              }
            } catch {}
          }
        }
        controller.enqueue(sseEvent({ done: true }));
      } catch (error) {
        controller.enqueue(sseEvent({ error: `Streaming failed: ${error?.message || 'Unknown stream error.'}` }));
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
