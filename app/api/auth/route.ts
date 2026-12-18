import {scrypt,timingSafeEqual} from 'node:crypto';
import {hash,sessionKey,authorized,sameOrigin,missingDatabase} from '@/lib/server';
import {storage} from '@/lib/storage';
const passwordHash = process.env.ADMIN_PASSWORD_HASH;
export async function GET(req:Request){return Response.json({authenticated:await authorized(req)},{headers:{'Cache-Control':'no-store'}})}
export async function POST(req:Request){
 if(!sameOrigin(req))return Response.json({error:'Sign in using the same address as the server. For the local preview, open http://localhost:3000/link-tree/admin.'},{status:403});
 if(missingDatabase()||!passwordHash)return Response.json({error:'Admin login needs DATABASE_URL and ADMIN_PASSWORD_HASH in the server environment.'},{status:503});
 try {
   return await login(req);
 } catch {
   return Response.json({error:'Could not complete the login database request. Check the server connection to Neon and try again.'},{status:503});
 }
}
async function login(req:Request){
 const ip=await hash(req.headers.get('x-real-ip')||req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'local');const now=Date.now();
 const attempt=await storage.attempt(ip);
 if(attempt&&attempt.until>now&&attempt.count>=5)return Response.json({error:'Too many attempts. Try again in 15 minutes.'},{status:429});
 let body;try{body=await req.json() as {password:string}}catch{return Response.json({error:'The sign-in request was incomplete. Refresh the page and try again.'},{status:400})}
 if(typeof body?.password!=='string'||body.password.length>200||!await matches(body.password)){
 await storage.saveAttempt(ip,attempt&&attempt.until>now?attempt.count+1:1,attempt&&attempt.until>now?attempt.until:now+900000);
 return Response.json({error:'That password doesn’t match. Try again.'},{status:401});}
 await Promise.all([storage.clearAttempt(ip),storage.clearExpired(now)]);
 const token=crypto.randomUUID()+crypto.randomUUID();
 await storage.saveSession(await sessionKey(token),now+86400000);
 return Response.json({ok:true},{headers:{'Set-Cookie':'connect_session_v2='+token+'; Path=/link-tree; HttpOnly; SameSite=Strict; Max-Age=86400'+(new URL(req.url).protocol==='https:'?'; Secure':'')}});
}
export async function DELETE(req:Request){if(!sameOrigin(req))return new Response(null,{status:403});const token=req.headers.get('cookie')?.match(/(?:^|; )connect_session_v2=([^;]+)/)?.[1];if(token)await storage.deleteSession(await sessionKey(token));return Response.json({ok:true},{headers:{'Set-Cookie':'connect_session_v2=; Path=/link-tree; HttpOnly; SameSite=Strict; Max-Age=0'}});}


async function matches(password:string) {
  const stored = passwordHash || '';
  if (/^[a-f0-9]{64}$/.test(stored)) {
    return timingSafeEqual(Buffer.from(await hash('connect-admin-v2:'+password)),Buffer.from(stored));
  }
  if (!/^scrypt:[a-f0-9]{32}:[a-f0-9]{64}$/.test(stored)) return false;
  const [,salt,expected] = stored.split(':');
  const actual = await new Promise<Buffer>((resolve,reject) => {
    scrypt(password,salt,32,{N:131072,maxmem:268435456},(err,key)=>err?reject(err):resolve(key));
  });
  return timingSafeEqual(actual,Buffer.from(expected,'hex'));
}
