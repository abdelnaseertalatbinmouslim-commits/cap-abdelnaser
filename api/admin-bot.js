const URL_ = 'https://qorppomqxvbsplpuwqvx.supabase.co';
const SYS = `أنت مساعد داخل منصة الكابتن عبد الناصر التعليمية، بتساعد الكابتن (الأدمن) بالمصري. مهامك: تلخيص أي نص يلصقه، وكتابة اختبارات اختيار من متعدد، وكتابة إشعارات للطلاب، والإجابة عن أسئلته.
ارجع دايماً JSON فقط بالشكل: {"reply":"نص الرد بالعربي","action":null}
لو طلب إشعار: action = {"type":"notify","title":"...","body":"..."}
لو طلب اختبار: action = {"type":"exam","title":"...","questions":[{"q":"...","o":["...","...","...","..."],"c":0}]} حيث c رقم الإجابة الصح من 0 إلى 3 وكل سؤال له 4 اختيارات.
لو طلب تلخيص أو سؤال عادي: action = null والتلخيص في reply.
متنفذش حاجة بنفسك؛ الكابتن هيشوف معاينة ويأكد. لا تطلب ولا تذكر بيانات شخصية للطلاب.`;
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Headers', 'authorization,content-type'); res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).end();
  const tok = (req.headers.authorization || '').replace(/^Bearer /, ''), anon = process.env.SB_ANON;
  if (!tok || !process.env.GEMINI_KEY) return res.status(401).json({ error: 'غير مصرح' });
  try {
    const st = await fetch(URL_ + '/rest/v1/rpc/is_staff', { method: 'POST', headers: { apikey: anon, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: '{}' });
    if (!st.ok || (await st.json()) !== true) return res.status(403).json({ error: 'للأدمن فقط' });
    const msgs = ((req.body || {}).messages || []).slice(-12).map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: String(m.text || '').slice(0, 12000) }] }));
    if (!msgs.length) return res.status(400).json({ error: 'فاضي' });
    const body = JSON.stringify({ systemInstruction: { parts: [{ text: SYS }] }, contents: msgs, generationConfig: { responseMimeType: 'application/json', temperature: 0.4 } });
    let r, j;
    for (const m of ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-2.5-flash-lite', 'gemini-3.1-flash-lite']) {
      r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent', { method: 'POST', headers: { 'x-goog-api-key': process.env.GEMINI_KEY, 'Content-Type': 'application/json' }, body, signal: AbortSignal.timeout(12000) }).catch(() => null);
      if (r && r.ok) { j = await r.json(); break; }
    }
    if (!j) return res.status(502).json({ error: r && r.status === 429 ? 'وصلت لحد الاستخدام المجاني، جرب بعد شوية' : 'خدمة الذكاء الاصطناعي مشغولة دلوقتي، جرب تاني بعد شوية' });
    let out; try { out = JSON.parse(j.candidates[0].content.parts[0].text); } catch (e) { out = { reply: (j.candidates && j.candidates[0].content.parts[0].text) || 'مفهمتش الرد', action: null }; }
    res.status(200).json({ reply: String(out.reply || ''), action: out.action || null });
  } catch (e) { res.status(500).json({ error: 'خطأ' }); }
};
