import crypto from 'crypto';
import { db, json } from '../../../../../lib/partner/server';

export const dynamic = 'force-dynamic';

const SECRET = process.env.QUOTE_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || 'govind_wp_otp_2026';

function signOtp(phone, code, exp) {
  const payload = `${phone}.${code}.${exp}`;
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  return `${exp}.${sig}`;
}

export async function POST(request) {
  const b = await request.json().catch(() => null);
  const action = String(b?.action || '');
  const phone = String(b?.phone || '').replace(/\D/g, '').slice(-10);

  if (!/^[6-9][0-9]{9}$/.test(phone)) {
    return json({ error: 'Enter a valid 10-digit Indian mobile number.' }, 422);
  }

  if (action === 'send') {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const exp = Date.now() + 10 * 60 * 1000;
    const token = signOtp(phone, code, exp);
    const waText = `GOVIND CAPTAIN OTP: ${code} (Valid 10 mins). Send this message to verify +91${phone}.`;
    const u = new URL(`https://whatsapp.com`);
    u.searchParams.set('phone', `91${phone}`);
    u.searchParams.set('text', waText);
    return json({ ok: true, token, waUrl: u.toString(), phone: `+91${phone}` });
  }

  if (action === 'verify') {
    const code = String(b?.code || '').trim();
    const token = String(b?.token || '');
    const [expStr, sig] = token.split('.');
    const exp = Number(expStr);

    if (!exp || !sig || Date.now() > exp) {
      return json({ error: 'OTP expired. Please send a new WhatsApp OTP.' }, 400);
    }
    const expected = signOtp(phone, code, exp);
    if (expected !== token) {
      return json({ error: 'Wrong 6-digit OTP. Check your WhatsApp message.' }, 401);
    }

    const email = `cap_${phone}@govind.shop`;
    const password = crypto.createHmac('sha256', SECRET).update(`pwd_${phone}`).digest('hex').slice(0, 24) + 'Aa1!';

    const { data: created } = await db.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { phone: `+91${phone}` }
    });

    if (!created?.user) {
      const { data: list } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
      const existing = (list?.users || []).find((u) => u.email === email);
      if (existing) {
        await db.auth.admin.updateUserById(existing.id, { password, email_confirm: true });
      }
    }

    return json({ ok: true, email, password, phone: `+91${phone}` });
  }

  return json({ error: 'Invalid action.' }, 400);
}
