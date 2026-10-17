// Proxy CORS para el emulador: /api/proxy?url=<URL codificada>
// Opcional: PROXY_ALLOW="sufijo1.com,sufijo2.net" limita los hosts permitidos.
const dns = require('dns').promises;
const net = require('net');
const { Readable } = require('stream');

const FWD = ['content-type', 'accept', 'authorization', 'range', 'client-id', 'client-integrity', 'client-session-id', 'client-version', 'x-device-id'];
const BACK = ['content-type', 'content-range', 'accept-ranges'];
const ALLOW = (process.env.PROXY_ALLOW || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

function isPrivate(ip) {
  if (net.isIPv6(ip)) return /^(::1?$|f[cd]|fe[89ab])/i.test(ip) || /^::ffff:/i.test(ip) && isPrivate(ip.slice(7));
  const [a, b] = ip.split('.').map(Number);
  return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || a >= 224;
}

async function check(u) {
  if (!/^https?:$/.test(u.protocol)) throw new Error('Protocolo no permitido');
  const h = u.hostname.toLowerCase();
  if (ALLOW.length && !ALLOW.some((d) => h === d || h.endsWith('.' + d))) throw new Error('Host no permitido');
  const ips = net.isIP(h) ? [h] : (await dns.lookup(h, { all: true })).map((x) => x.address);
  if (!ips.length || ips.some(isPrivate)) throw new Error('Destino no permitido');
}

// Convierte a absolutas las rutas de una lista M3U/M3U8
function rewrite(text, base) {
  const abs = (v) => { try { return new URL(v, base).href; } catch { return v; } };
  return text.split(/\r?\n/).map((l) => {
    if (!l.trim()) return l;
    if (l[0] === '#') return l.replace(/URI="([^"]+)"/g, (m, v) => 'URI="' + abs(v) + '"');
    return abs(l.trim());
  }).join('\n');
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', req.headers['access-control-request-headers'] || '*');
  res.setHeader('Access-Control-Expose-Headers', 'content-range,accept-ranges');
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  try {
    let t;
    try { t = new URL(req.query.url); } catch { res.statusCode = 400; return res.end('URL no válida'); }
    const headers = {};
    FWD.forEach((k) => { if (req.headers[k]) headers[k] = req.headers[k]; });
    headers['user-agent'] = req.headers['user-agent'] || 'Mozilla/5.0';
    let body;
    if (req.method === 'POST') { const c = []; for await (const x of req) c.push(x); body = Buffer.concat(c); }
    let r;
    for (let i = 0; i < 6; i++) {
      await check(t);
      r = await fetch(t, { method: req.method, headers, body, redirect: 'manual' });
      const loc = r.headers.get('location');
      if (r.status >= 300 && r.status < 400 && loc) { t = new URL(loc, t); continue; }
      break;
    }
    res.statusCode = r.status;
    BACK.forEach((k) => { const v = r.headers.get(k); if (v) res.setHeader(k, v); });
    res.setHeader('cache-control', 'no-store');
    const ct = (r.headers.get('content-type') || '').toLowerCase();
    const list = /mpegurl/.test(ct) || /\.m3u8?$/i.test(t.pathname);
    if (list) {
      const txt = await r.text();
      res.setHeader('content-type', ct || 'application/vnd.apple.mpegurl');
      return res.end(/^\s*#EXTM3U/.test(txt) ? rewrite(txt, t.href) : txt);
    }
    if (!r.body) return res.end();
    Readable.fromWeb(r.body).on('error', () => res.end()).pipe(res);
  } catch (e) {
    res.statusCode = e.message.includes('permitido') ? 403 : 502;
    res.end('Error del proxy: ' + e.message);
  }
};
module.exports.rewrite = rewrite;
    
