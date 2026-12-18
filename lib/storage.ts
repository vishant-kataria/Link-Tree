import { neon } from '@neondatabase/serverless';
import { currentConfig, type Config } from './config';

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

  async readWallpaper(id: string) {
    const sql = database();
    const [row] = await sql`SELECT value FROM public.settings WHERE id = ${id}`;
    return row?.value as string | undefined;
  },

  async saveProfile(value: Config & {linksRevision:number;profileRevision:number}, uploads: Map<string,string>) {
    const sql = database();
    const ids = value.gallery.items.map(item => item.source).filter(id => id.startsWith('upload-'));
    // Commit the profile and its image set together. Reject a stale edit with missing images.
    const [rows] = await sql.transaction([
      sql`
        WITH images AS (
          SELECT * FROM jsonb_each_text(${JSON.stringify(Object.fromEntries(uploads))}::jsonb)
        ), saved AS (
          INSERT INTO public.settings (id, value)
          SELECT 'profile', ${JSON.stringify(value)}
          WHERE NOT EXISTS (
            SELECT FROM unnest(${ids}::text[]) AS wanted(id)
            WHERE NOT EXISTS (SELECT FROM images WHERE images.key = wanted.id)
              AND NOT EXISTS (SELECT FROM public.settings s WHERE s.id = wanted.id)
          )
          ON CONFLICT (id) DO UPDATE SET value = EXCLUDED.value RETURNING id
        ), added AS (
          INSERT INTO public.settings (id, value)
          SELECT key, value FROM images WHERE EXISTS (SELECT FROM saved)
          ON CONFLICT DO NOTHING
        ), removed AS (
          DELETE FROM public.settings WHERE id ~ '^upload-[a-f0-9]{64}$'
            AND id <> ALL(${ids}::text[]) AND EXISTS (SELECT FROM saved)
        )
        SELECT id FROM saved
      `
    ], {isolationLevel:'Serializable'});
    return rows.length > 0;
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