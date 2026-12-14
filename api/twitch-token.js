// GET /api/twitch-token -> token de app (client credentials) para la API Helix.
// Variables de entorno en Vercel: TWITCH_CLIENT_ID y TWITCH_CLIENT_SECRET
let cache = { token: null, exp: 0 };

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const id = process.env.TWITCH_CLIENT_ID;
  const secret = process.env.TWITCH_CLIENT_SECRET;
  if (!id || !secret) {
    return res.status(500).json({ error: 'Faltan TWITCH_CLIENT_ID / TWITCH_CLIENT_SECRET en Vercel' });
  }
  try {
    if (!cache.token || Date.now() > cache.exp - 60000) {
      const r = await fetch('https://id.twitch.tv/oauth2/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ client_id: id, client_secret: secret, grant_type: 'client_credentials' })
      });
      const j = await r.json();
      if (!r.ok) return res.status(r.status).json(j);
      cache = { token: j.access_token, exp: Date.now() + j.expires_in * 1000 };
    }
    return res.status(200).json({
      access_token: cache.token,
      token_type: 'bearer',
      expires_in: Math.floor((cache.exp - Date.now()) / 1000),
      client_id: id
    });
  } catch (e) {
    return res.status(502).json({ error: String(e && e.message || e) });
  }
}
