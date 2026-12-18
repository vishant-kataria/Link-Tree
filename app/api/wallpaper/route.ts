import {storage} from '@/lib/storage';
import {uploadId} from '@/lib/gallery';

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('id') ?? '';
  const data = uploadId.test(id) ? await storage.readWallpaper(id) : undefined;
  if (!data) return new Response(null,{status:404});
  return new Response(new Uint8Array(Buffer.from(data,'base64')), {headers:{
    'Content-Type':'image/webp',
    'X-Content-Type-Options':'nosniff',
    'Cache-Control':'public, max-age=3600, s-maxage=86400'
  }});
}
