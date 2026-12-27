// iPhones stream video only from a server that can send part of a file, which plain Pages hosting can't.
// /s/<name> answers those requests from the file at /m/<name>. Only /s/ runs this script (_routes.json).
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const asset = await env.ASSETS.fetch(new URL(url.pathname.replace(/^\/s\//, '/m/'), url));
    if (asset.status !== 200) return new Response('not found', { status: 404 });
    const headers = new Headers({ 'Content-Type': asset.headers.get('content-type'), 'Access-Control-Allow-Origin': '*', 'Accept-Ranges': 'bytes', 'ETag': '"' + url.pathname.slice(3) + '"', 'Cache-Control': 'public, max-age=31536000, immutable' });
    const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
    if (!m || !(m[1] + m[2])) return new Response(asset.body, { headers });
    const all = await asset.arrayBuffer(), size = all.byteLength;
    const start = m[1] ? +m[1] : Math.max(0, size - +m[2]);
    const end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
    if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    return new Response(new Uint8Array(all, start, end - start + 1), { status: 206, headers });
  },
};
