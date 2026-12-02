const upstream = 'https://link-tree-dtfm.vercel.app';

const worker = {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== '/link-tree' && !url.pathname.startsWith('/link-tree/')) {
      return fetch(request);
    }
    const headers = new Headers(request.headers);
    const session = headers.get('cookie')?.split(/;\s*/).find(cookie => cookie.startsWith('connect_session_v2='));
    headers.delete('cookie');
    headers.delete('authorization');
    if (session) headers.set('cookie', session);
    const response = await fetch(upstream + url.pathname + url.search, {
      method: request.method,
      headers,
      body: request.body,
      redirect: 'manual',
    });
    const result = new Response(response.body, response);
    const location = result.headers.get('location');
    if (location && new URL(location, upstream).origin === upstream) {
      const target = new URL(location, upstream);
      result.headers.set('location', url.origin + target.pathname + target.search + target.hash);
    }
    return result;
  },
};

export default worker;
