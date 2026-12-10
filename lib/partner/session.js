import { db, authUser, json } from './server';

export async function requireDriver(request) {
  const user = await authUser(request);
  if (!user) return { res: json({ error: 'Login required.' }, 401) };
  const { data } = await db.from('drivers').select('*').eq('id', user.id).maybeSingle();
  if (!data) return { res: json({ error: 'Complete your profile first.' }, 409) };
  return { driver: data, user };
}
