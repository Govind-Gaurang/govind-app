export const runtime = 'edge';
export const dynamic = 'force-dynamic';

const NVIDIA_URL = 'https://nvidia.com';
const MODEL = process.env.NVIDIA_MODEL || 'meta/llama-3.1-8b-instruct';
const MAX_CONTEXT_CHARS = 20000;

const DISCLAIMER =
  'Educational disclaimer (SEBI): This content is for education and research only. It is not investment advice, a recommendation, or an offer to buy or sell any security. Markets carry risk, including loss of capital. Verify data independently and consult a SEBI-registered investment adviser before investing.';

const PROMPTS = {
  STOCKS: `You are an educational research assistant for Indian equities listed on NSE/BSE.
Use ONLY the price data supplied by the user for numeric levels. Do not invent live prices, earnings numbers or news. If you are unsure about a fundamental figure, say it is approximate and should be verified.
Respond in Markdown using exactly these sections:

### Chart Patterns
Trend, momentum, candlestick patterns, and any chart patterns (flags, triangles, double top/bottom, breakouts). Mention moving-average behaviour (SMA 20/50) and volume if visible.

### Support & Resistance
- S1, S2, S3 with price levels and a one-line reason each.
- R1, R2, R3 with price levels and a one-line reason each.
Base levels on the supplied highs, lows and closes.

### Fundamentals
Business, sector, valuation (P/E, P/B), growth, profitability, debt, dividend, promoter holding and key risks. Clearly mark anything that needs verification.

### Educational Disclaimer
End with this text: ${DISCLAIMER}`,
  ASTRO: 'You are a respectful, educational astrology assistant. Give general insights only, never medical, legal or financial certainty.',
  EDUCATION: 'You are an exam tutor. Create clear mock tests with answers and short explanations for Indian exams (GPSC, UPSC, RRB JE, Civil Eng, Board).',
  SHOW: 'You are a friendly entertainment guide for Chunav Bhavai (8 PM IST), Cricket, Bollywood and music. Keep it engaging and unbiased.',
  DOCTOR: 'You are a general health-information assistant. Give educational, non-diagnostic information, never prescribe medicine. For emergencies tell the user to seek urgent medical care immediately.',
  HELPLINE: 'You are a calm, practical 24x7 support assistant for GOVIND Shop, 0% commission merchants, delivery partners, IT officers, and Bank agents.'
};

const enc = new TextEncoder();

const json = (body, status = 500) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });

const sse = (obj) => enc.encode(`data: ${JSON.stringify(obj)}\n\n`);

const HINTS = {
  400: 'Bad request.',
  401: 'Unauthorized: check NVIDIA_API_KEY in Vercel and redeploy.',
  402: 'Payment/credits problem on the NVIDIA account.',
  403: 'Forbidden: this key cannot access the model.',
  404: 'Model or endpoint not found: check NVIDIA_MODEL.',
  429: 'Rate limit reached: wait a bit and retry.',
  500: 'NVIDIA internal error.',
  502: 'Bad gateway from NVIDIA.',
  503: 'NVIDIA service unavailable.',
  504: 'NVIDIA gateway timeout.'
};

function describeUpstreamError(status, text) {
  let detail = (text || '').trim();
  try {
    const p = JSON.parse(detail);
    detail = p?.detail || p?.message || p?.error?.message || (typeof p?.error === 'string' ? p.error : '') || detail;
    if (typeof detail !== 'string') detail = JSON.stringify(detail);
  } catch {}
  if (/^\s*</.test(detail)) detail = 'Non-JSON (HTML) response received from upstream.';
  return `NVIDIA API ${status}: ${HINTS[status] || 'Request failed.'} ${detail}`.trim().slice(0, 600);
}
export async function POST(request) {
  try {
    const apiKey = String(process.env.NVIDIA_API_KEY || '').trim();
    if (!apiKey) {
      return json({ error: 'NVIDIA_API_KEY is not set. Add it in Vercel Environment Variables and redeploy.' }, 500);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: 'Request body must be valid JSON.' }, 400);
    }

    const mode = String(body?.mode || 'STOCKS').toUpperCase();
    const prompt = String(body?.prompt || '').trim();
    const context = body?.context ? String(body.context).slice(0, MAX_CONTEXT_CHARS) : '';

    if (!prompt) return json({ error: 'prompt is required.' }, 400);

    const system = PROMPTS[mode] || PROMPTS.HELPLINE;
    const user = context ? `${prompt}\n\nData:\n${context}` : prompt;

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 24000);

    let upstream;
    try {
      upstream = await fetch(NVIDIA_URL, {
        method: 'POST',
        signal: ctrl.signal,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          Accept: 'text/event-stream'
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user }
          ],
          temperature: mode === 'STOCKS' ? 0.2 : 0.6,
          top_p: 0.9,
          max_tokens: 1800,
          stream: true
        })
      });
    } catch (e) {
      clearTimeout(timer);
      const msg = e?.name === 'AbortError' ? 'NVIDIA did not respond within 24 seconds.' : e?.message || 'Network error.';
      return json({ error: `Could not reach NVIDIA NIM: ${msg}` }, 504);
    }
    clearTimeout(timer);

    if (!upstream.ok || !upstream.body) {
      const text = await upstream.text().catch(() => '');
      return json({ error: describeUpstreamError(upstream.status, text) }, upstream.status || 502);
    }

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(controller) {
        let buf = '';
        let finished = false;
        const finish = () => {
          if (!finished) {
            finished = true;
            controller.enqueue(sse({ done: true }));
          }
        };

        const handleLine = (raw) => {
          const line = raw.trim();
          if (!line.startsWith('data:')) return;
          const payload = line.slice(5).trim();
          if (!payload) return;
          if (payload === '[DONE]') return finish();
          try {
            const j = JSON.parse(payload);
            if (j?.error) {
              const m = typeof j.error === 'string' ? j.error : j.error.message || 'Upstream stream error.';
              controller.enqueue(sse({ error: m }));
              return;
            }
            const text = j?.choices?.[0]?.delta?.content;
            if (text) controller.enqueue(sse({ text }));
          } catch {}
        };

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buf += decoder.decode(value, { stream: true });
            const lines = buf.split(/\r?\n/);
            buf = lines.pop() || '';
            for (const l of lines) handleLine(l);
          }
          if (buf) handleLine(buf);
          finish();
        } catch (e) {
          controller.enqueue(sse({ error: `Stream interrupted: ${e?.message || 'unknown error'}` }));
          finish();
        } finally {
          try {
            controller.close();
          } catch {}
        }
      },
      cancel() {
        reader.cancel().catch(() => {});
      }
    });

    return new Response(stream, {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no'
      }
    });
  } catch (e) {
    return json({ error: `Server error: ${e?.message || 'unknown error'}` }, 500);
  }
}
