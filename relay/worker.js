// Khemia relay for Cloudflare Workers (free plan is enough).
// Enka and Akasha don't answer other websites directly. This passes on a UID lookup and nothing else, and only for Khemia.
// Setup: dash.cloudflare.com > Workers > Create > paste this file > Deploy. Then put the address it gives you in RELAY, in app.js.
const ALLOWED = ['https://moqxi.github.io'];

export default {
  async fetch(request) {
    const origin = request.headers.get('Origin') || '', q = new URL(request.url).searchParams;
    const head = { 'Access-Control-Allow-Origin': ALLOWED.includes(origin) ? origin : ALLOWED[0], 'Vary': 'Origin', 'Content-Type': 'application/json' };
    if (request.method === 'OPTIONS') return new Response(null, { headers: head });
    const no = (status, text) => new Response(JSON.stringify({ error: text }), { status, headers: head });
    if (request.method !== 'GET' || !ALLOWED.includes(origin)) return no(403, 'Only Khemia can use this');

    const uid = q.get('enka') || q.get('akasha') || '';
    if (!/^[1-9]\d{8,9}$/.test(uid)) return no(400, 'Not a UID');
    let url = `https://enka.network/api/uid/${uid}/`;
    if (q.get('akasha')) {
      const kind = q.get('kind') === 'a' ? 'artifacts' : 'builds/', page = Math.min(20, Math.max(1, parseInt(q.get('page')) || 1));
      url = `https://akasha.cv/api/${kind}?sort=critValue&order=-1&size=50&page=${page}&uid=${uid}`;
    }
    const r = await fetch(url, { headers: { 'User-Agent': 'Khemia/14 (github.com/Moqxi/Khemia)', 'Accept': 'application/json' }, cf: { cacheTtl: 60, cacheEverything: true } });
    if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) return no(r.status === 200 ? 502 : r.status, 'No answer');
    return new Response(r.body, { headers: { ...head, 'Cache-Control': 'public, max-age=60' } });
  }
};
