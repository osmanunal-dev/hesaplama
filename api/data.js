export default async function handler(req, res) {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) return res.status(503).json({ error: 'Ortak veri bağlantısı henüz yapılandırılmadı.' });
  const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  try {
    if (req.method === 'GET') {
      const r = await fetch(`${base}/rest/v1/app_data?id=eq.main&select=payload`, { headers });
      if (r.status === 404) return res.status(404).json({ error: 'Kayıt bulunamadı' });
      if (!r.ok) return res.status(502).json({ error: await r.text() });
      const rows = await r.json();
      return rows[0]?.payload ? res.status(200).json(rows[0].payload) : res.status(404).json({ error: 'Kayıt bulunamadı' });
    }
    if (req.method === 'PUT') {
      const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const r = await fetch(`${base}/rest/v1/app_data`, {
        method: 'POST',
        headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ id: 'main', payload, updated_at: new Date().toISOString() })
      });
      if (!r.ok) return res.status(502).json({ error: await r.text() });
      return res.status(204).end();
    }
    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) { return res.status(500).json({ error: e.message }); }
}
