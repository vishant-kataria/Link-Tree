import {storage} from './storage';
export {missingDatabase} from './storage';
export async function hash(value:string) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(v=>v.toString(16).padStart(2,'0')).join(''); }
export async function authorized(req:Request) { const token=req.headers.get('cookie')?.match(/(?:^|; )connect_session_v2=([^;]+)/)?.[1];return token?storage.session(await sessionKey(token)):false; }
export function sameOrigin(req:Request) { const origin = req.headers.get('origin'); return origin === new URL(req.url).origin || origin === 'https://vishant.me'; }

export function sessionKey(token:string) {
  const key = process.env.ADMIN_PASSWORD_HASH;
  return hash(key?.startsWith('scrypt:') ? 'session-v3:'+key+':'+token : 'session-v2:'+token);
}
