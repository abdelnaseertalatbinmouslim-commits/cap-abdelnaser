const webpush = require('web-push');
module.exports = async (req, res) => {
  if (req.method !== 'POST' || req.headers['x-push-secret'] !== process.env.PUSH_SECRET) return res.status(401).end();
  webpush.setVapidDetails('mailto:noreply@capabdelnaser.vercel.app', process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
  const b = req.body || {}, payload = JSON.stringify({ title: String(b.title || '').slice(0, 120), body: String(b.body || '').slice(0, 300), tag: b.tag, open: b.open });
  const r = await Promise.allSettled((b.subs || []).slice(0, 500).map(s => webpush.sendNotification(s, payload, { TTL: 86400 })));
  res.status(200).json({ sent: r.filter(x => x.status === 'fulfilled').length, failed: r.filter(x => x.status === 'rejected').map(x => x.reason && x.reason.statusCode) });
};
