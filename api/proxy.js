// Proxy CORS solo para Twitch / 7TV (uso: /api/proxy?url=<URL codificada>)
const ALLOW = /(^|\.)(twitch\.tv|ttvnw\.net|jtvnw\.net|twitchcdn\.net|7tv\.io|7tv\.app|betterttv\.net|frankerfacez\.com)$/;
const FWD = ['content-type', 'accept', 'authorization', 'client-id', 'client-integrity', 'client-session-id', 'client-version', 'x-device-id'];

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', req.headers['access-control-request-headers'] || '*');
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  try {
    let t;
    try { t = new URL(req.query.url); } catch { res.statusCode = 400; return res.end('URL no válida'); }
    if (!/^https?:$/.test(t.protocol) || !ALLOW.test(t.hostname)) { res.statusCode = 403; return res.end('Host no permitido'); }
    const headers = {};
    FWD.forEach((k) => { if (req.headers[k]) headers[k] = req.headers[k]; });
    headers['user-agent'] = req.headers['user-agent'] || 'Mozilla/5.0';
    let body;
    if (req.method === 'POST') { const c = []; for await (const x of req) c.push(x); body = Buffer.concat(c); }
    const r = await fetch(t, { method: req.method, headers, body, redirect: 'follow' });
    res.statusCode = r.status;
    const ct = r.headers.get('content-type');
    if (ct) res.setHeader('content-type', ct);
    res.setHeader('cache-control', 'no-store');
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    res.statusCode = 502;
    res.end('Error del proxy: ' + e.message);
  }
};
