import {originals,uploadId} from '@/lib/gallery';
import {createHash} from 'node:crypto';
import { authorized, sameOrigin, missingDatabase } from '@/lib/server';
import { defaults } from '@/lib/config';
import {storage} from '@/lib/storage';
import { z } from 'zod';
const url=z.string().max(2048).refine(v=>/^(https?:\/\/|mailto:)/i.test(v),'Use an https, http, or mailto link');
const schema=z.object({gallery:z.object({fixedIndex:z.number().int().min(-1),items:z.array(z.object({name:z.string().trim().min(1,'Give each wallpaper a name.').max(60),source:z.string(),chance:z.number().min(0).max(100)})).min(1).max(24)}),name:z.string().min(1).max(60),handle:z.string().max(60),bio:z.string().max(500),tagline:z.string().max(200),avatar:z.union([z.literal(''),z.literal('/vishant-profile.jpeg'),z.string().url().refine(v=>v.startsWith('https://'))]),accent:z.string().regex(/^#[0-9a-f]{6}$/i),theme:z.enum(['dusk','midnight','forest']),petals:z.boolean(),intensity:z.number().min(0).max(100),status:z.string().max(100),footer:z.string().max(200),links:z.array(z.object({id:z.string().max(100),title:z.string().min(1).max(100),subtitle:z.string().max(200),url,icon:z.enum(['sparkles','instagram','github','music','mail','globe','youtube','heart','linkedin','chat','coffee']),featured:z.boolean(),visible:z.boolean()})).max(40)});
export async function GET(){ if(missingDatabase())return Response.json(defaults,{headers:{'Cache-Control':'no-store'}}); return Response.json(await storage.profile(),{headers:{'Cache-Control':'no-store'}}); }
export async function PUT(req: Request) {
  if (!sameOrigin(req) || !await authorized(req)) return Response.json({error:'Please sign in again.'},{status:401});
  const fail = (error: string) => Response.json({error},{status:400});
  const raw = await req.text();
  if (raw.length > 4200000) return fail('Save fewer uploads at once.');
  const result = schema.safeParse(await Promise.resolve().then(() => JSON.parse(raw)).catch(() => null));
  if (!result.success) return fail(result.error.issues[0].message);
  const {items, fixedIndex} = result.data.gallery;
  if (fixedIndex >= items.length || Math.abs(items.reduce((n,i) => n+i.chance,0)-100)>0.0001)
    return fail('Check your wallpaper selection and percentages.');
  const uploads = new Map<string,string>();
  for (const item of items) {
    if (item.source.startsWith('data:image/webp;base64,')) {
      const bytes = Buffer.from(item.source.slice(23),'base64');
      if (bytes.toString('ascii',0,4)!=='RIFF' || bytes.toString('ascii',8,12)!=='WEBP' ||
          bytes.length<30 || bytes.readUInt32LE(4)!==bytes.length-8) return fail('Invalid WebP image.');
      item.source = 'upload-' + createHash('sha256').update(bytes).digest('hex');
      uploads.set(item.source,bytes.toString('base64'));
    } else if (!originals.some(o => o.source === item.source) && !uploadId.test(item.source)) {
      return fail('Unknown wallpaper.');
    }
  }
  if (new Set(items.map(i=>i.source)).size !== items.length) return fail('Duplicate wallpaper. Choose a different image.');
  const gallery = {items, fixed:items[fixedIndex]?.source ?? ''};
  const saved = await storage.saveProfile({...result.data,gallery,linksRevision:3,profileRevision:3},uploads);
  if (!saved) return fail('A wallpaper was removed elsewhere. Refresh and try again.');
  return Response.json({ok:true,gallery});
}
