import { neon } from '@neondatabase/serverless';
import { currentConfig } from './config';

export function missingDatabase() {
  return !process.env.DATABASE_URL;
}

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('Set DATABASE_URL to connect admin storage.');
  }
  return neon(url);
}

export const storage = {
  async profile() {
    const sql = database();
    const [row] = await sql`
      SELECT value FROM public.settings WHERE id = 'profile'
    `;
    return currentConfig(row?.value ? JSON.parse(row.value) : null);
  },

  async saveProfile(value: unknown) {
    const sql = database();
    return sql`
      INSERT INTO public.settings (id, value)
      VALUES ('profile', ${JSON.stringify(value)})
      ON CONFLICT (id) DO UPDATE SET value = EXCLUDED.value
    `;
  },

  async session(token: string) {
    const sql = database();
    const rows = await sql`
      SELECT token FROM public.sessions
      WHERE token = ${token} AND expires > ${Date.now()}
    `;
    return rows.length > 0;
  },

  async attempt(ip: string) {
    const sql = database();
    const [row] = await sql`
      SELECT count, until FROM public.attempts WHERE ip = ${ip}
    `;
    if (row) {
      return { count: Number(row.count), until: Number(row.until) };
    }
    return undefined;
  },

  async saveAttempt(ip: string, count: number, until: number) {
    const sql = database();
    return sql`
      INSERT INTO public.attempts (ip, count, until)
      VALUES (${ip}, ${count}, ${until})
      ON CONFLICT (ip) DO UPDATE
      SET count = EXCLUDED.count, until = EXCLUDED.until
    `;
  },

  async clearAttempt(ip: string) {
    const sql = database();
    return sql`DELETE FROM public.attempts WHERE ip = ${ip}`;
  },

  async clearExpired(now: number) {
    const sql = database();
    return sql`DELETE FROM public.sessions WHERE expires < ${now}`;
  },

  async saveSession(token: string, expires: number) {
    const sql = database();
    return sql`
      INSERT INTO public.sessions (token, expires)
      VALUES (${token}, ${expires})
    `;
  },

  async deleteSession(token: string) {
    const sql = database();
    return sql`DELETE FROM public.sessions WHERE token = ${token}`;
  },
};