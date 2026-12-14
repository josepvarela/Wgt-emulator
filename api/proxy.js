// GET/POST /api/proxy?url=<url codificada> -> proxy CORS limitado a hosts de Twitch y emotes.
// Para permitir cualquier host (p. ej. listas IPTV) define PROXY_ALLOW_ALL=1 en Vercel.
const ALLOW = [
  /(^|\.)ttvnw\.net$/, /(^|\.)twitch\.tv$/, /(^|\.)twitchcdn\.net$/, /(^|\.)jtvnw\.net$/,
  /(^|\.)betterttv\.net$/, /(^|\.)frankerfacez\.com$/, /(^|\.)7tv\.io$/, /(^|\.)7tv\.app$/
];
const FORWARD = ['accept', 'content-type', 'authorization', 'client-id', 'client-integrity',
  'x-device-id', 'client-session-id', 'client-version', 'range'];

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Expose-Headers', '*');
  if (req.method === 'OPTIONS') return res.status(204).end();

  let target;
  try { target = new URL(String(req.query.url || '')); } catch { return res.status(400).send('url inválida'); }
  if (!/^https?:$/.test(target.protocol)) return res.status(400).send('protocolo no permitido');
  if (process.env.PROXY_ALLOW_ALL !== '1' && !ALLOW.some(rx => rx.test(target.hostname))) {
    return res.status(403).send('host no permitido: ' + target.hostname);
  }

  const headers = {};
  for (const h of FORWARD) if (req.headers[h]) headers[h] = req.headers[h];
  headers['user-agent'] = 'Mozilla/5.0 (Web0S; SMART-TV) AppleWebKit/537.36 Chrome/94.0 Safari/537.36';

  let body;
  if (req.method === 'POST') {
    body = typeof req.body === 'string' || Buffer.isBuffer(req.body) ? req.body : JSON.stringify(req.body);
  }
  try {
    const r = await fetch(target.href, { method: req.method, headers, body, redirect: 'follow' });
    const buf = Buffer.from(await r.arrayBuffer());
    const ct = r.headers.get('content-type');
    if (ct) res.setHeader('Content-Type', ct);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(r.status).send(buf);
  } catch (e) {
    return res.status(502).send('proxy error: ' + String(e && e.message || e));
  }
}
