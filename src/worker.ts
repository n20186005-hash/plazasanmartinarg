interface Env {
  ASSETS: { fetch: (req: Request) => Promise<Response> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.hostname === 'plazasanmartinarg.com' && url.protocol === 'http:') {
      url.protocol = 'https:';
      return Response.redirect(url.href, 308);
    }
    if (url.pathname === '/404' || url.pathname === '/404/' || url.pathname === '/404.html') {
      return errorPage(request, env);
    }
    if (url.pathname === '/api/weather') {
      return new Response(
        request.method === 'HEAD' ? null : JSON.stringify({ error: 'Use the official SMN forecast linked from the site.' }),
        { status: 410, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } },
      );
    }
    const response = await env.ASSETS.fetch(request);
    if (response.status === 404) return errorPage(request, env);
    return response;
  },
};

async function errorPage(request: Request, env: Env): Promise<Response> {
  const url = new URL('/404.html', request.url);
  const response = await env.ASSETS.fetch(new Request(url));
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', 'noindex, follow');
  headers.set('Cache-Control', 'no-store');
  return new Response(request.method === 'HEAD' ? null : await response.text(), { status: 404, headers });
}
