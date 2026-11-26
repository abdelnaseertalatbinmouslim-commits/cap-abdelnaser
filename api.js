// Data layer. LIVE = Supabase (config.js filled). Otherwise an in-memory preview with demo data.
const C = window.APP_CONFIG || {};
export const LIVE = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY);
export function normPhone(p) { let d = String(p || '').replace(/[^0-9+]/g, ''); if (d.startsWith('+')) return d; if (d.startsWith('00')) return '+' + d.slice(2); if (d.startsWith('0')) return '+20' + d.slice(1); return '+' + d; }
const emailOf = p => normPhone(p) + '@students.invalid';
const ok = r => { if (r.error) throw new Error(r.error.message); return r.data; };

async function live() {
  const { createClient } = await import('./vendor/supabase.js');
  const sb = createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
  const T = (t, s = '*') => sb.from(t).select(s);
  return {
    async me() { const { data: { user } } = await sb.auth.getUser(); if (!user) return null; return ok(await T('profiles', 'id,phone,full_name,email,avatar,role,status').eq('id', user.id).single()); },
    async signUp(phone, pass, name) { ok(await sb.auth.signUp({ email: emailOf(phone), password: pass, options: { data: { full_name: name } } })); },
    async signIn(phone, pass) { ok(await sb.auth.signInWithPassword({ email: emailOf(phone), password: pass })); },
    async signOut() { await sb.auth.signOut(); },
    async verifyCode(code) { return ok(await sb.rpc('verify_code', { p_code: code })); },
    async updateProfile(n, e, a) { ok(await sb.rpc('update_profile', { p_name: n, p_email: e, p_avatar: a })); },
    async changePassword(p) { ok(await sb.auth.updateUser({ password: p })); },
    async changePhone(p) { ok(await sb.rpc('change_my_phone', { p_phone: normPhone(p) })); },
    async courses() { return ok(await T('courses').order('id', { ascending: false })); },
    async lessons(id) { return ok(await T('lessons').eq('course_id', id).order('position').order('id')); },
    async askBot(messages) { const { data: { session } } = await sb.auth.getSession(); const r = await fetch((location.hostname.endsWith('vercel.app') ? '' : 'https://capabdelnaser.vercel.app') + '/api/admin-bot', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.access_token }, body: JSON.stringify({ messages }) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'تعذر الاتصال'); return j; },
    async savePush(s) { const j = s.toJSON(); ok(await sb.from('push_subscriptions').upsert({ user_id: (await sb.auth.getUser()).data.user.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, { onConflict: 'endpoint' })); },
    async myItems() { return ok(await T('student_items').order('id', { ascending: false })); },
    async notifications() { return ok(await T('notifications').order('created_at', { ascending: false }).limit(60)); },
    async tickets() { return ok(await T('support_tickets').order('id', { ascending: false })); },
    async newTicket(subject, message, uid) { ok(await sb.from('support_tickets').insert({ subject, message, user_id: uid })); },
    async exams() { return ok(await T('exams', 'id,course_id,title,description,questions,published').order('id', { ascending: false })); },
    async submitExam(id, answers) { const r = ok(await sb.rpc('submit_exam', { p_exam: id, p_answers: answers })); return Array.isArray(r) ? r[0] : r; },
    async myResults() { return ok(await T('results').order('id', { ascending: false })); },
    // staff
    async pending() { return ok(await T('pending_students')); },
    async students() { return ok(await T('profiles', 'id,phone,full_name,email,status,role,on_roster,created_at').eq('role', 'student').order('created_at', { ascending: false })); },
    async decide(id, d) { ok(await sb.rpc('decide_student', { p_id: id, p_decision: d })); },
    async regen(id) { ok(await sb.rpc('regen_code', { p_id: id })); },
    async studentCourses(id) { return ok(await T('student_courses', 'course_id').eq('student_id', id)).map(x => x.course_id); },
    async setStudentCourse(id, cid, on) { if (on) ok(await sb.from('student_courses').upsert({ student_id: id, course_id: cid })); else ok(await sb.from('student_courses').delete().eq('student_id', id).eq('course_id', cid)); },
    async addCourse(title, description, visibility) { return ok(await sb.from('courses').insert({ title, description, visibility, published: true }).select().single()); },
    async updateCourse(id, patch) { ok(await sb.from('courses').update(patch).eq('id', id)); },
    async delCourse(id) { ok(await sb.from('courses').delete().eq('id', id)); },
    async addLesson(course_id, title, kind, url) { ok(await sb.from('lessons').insert({ course_id, title, kind, url })); },
    async delLesson(id) { ok(await sb.from('lessons').delete().eq('id', id)); },
    async sendItem(studentId, title, kind, url, note) {
      const ids = studentId ? [studentId] : (await T('profiles', 'id').eq('role', 'student').eq('status', 'active')).data.map(x => x.id);
      if (!ids.length) return 0; ok(await sb.from('student_items').insert(ids.map(student_id => ({ student_id, title, kind, url, note })))); return ids.length;
    },
    async notify(userId, title, body) { ok(await sb.from('notifications').insert({ user_id: userId || null, title, body })); },
    async adminExams() { return ok(await T('exams').order('id', { ascending: false })); },
    async addExam(title, course_id, questions, answers) {
      const e = ok(await sb.from('exams').insert({ title, course_id: course_id || null, questions, published: true }).select().single());
      ok(await sb.from('exam_keys').insert({ exam_id: e.id, answers })); return e;
    },
    async delExam(id) { ok(await sb.from('exams').delete().eq('id', id)); },
    async results() { return ok(await T('results').order('id', { ascending: false })); },
    async addResult(r) { ok(await sb.from('results').insert(r)); },
    async delResult(id) { ok(await sb.from('results').delete().eq('id', id)); },
    async importRoster(rows) { for (let i = 0; i < rows.length; i += 200) ok(await sb.from('roster').upsert(rows.slice(i, i + 200))); },
    async importResults(rows) { for (let i = 0; i < rows.length; i += 200) ok(await sb.from('results').insert(rows.slice(i, i + 200))); },
    async staff() { return ok(await sb.rpc('staff_list')); },
    async setRole(phone, role) { ok(await sb.rpc('set_role', { p_phone: normPhone(phone), p_role: role })); },
    async reply(id, reply) { ok(await sb.from('support_tickets').update({ reply, status: 'answered' }).eq('id', id)); },
  };
}

function mock() {
  const q = new URLSearchParams(location.search).get('demo') || '';
  const roles = { student: { role: 'student', status: 'active', full_name: 'محمد أحمد' }, admin: { role: 'owner', status: 'active', full_name: 'المالك' }, pending: { role: 'student', status: 'pending', full_name: 'طالب جديد' } };
  let user = roles[q] ? { id: 'u1', phone: '+201000000000', email: null, avatar: null, ...roles[q] } : null;
  const nope = () => { throw new Error('وضع المعاينة: مفيش سيرفر متوصل لسه'); };
  const db = {
    courses: [{ id: 1, title: 'أساسيات الجمباز', description: 'المهارات الأرضية وقوانين التحكيم.', visibility: 'all', published: true }, { id: 2, title: 'فسيولوجيا التمرين', description: 'استجابة الجسم للتدريب.', visibility: 'selected', published: true }],
    lessons: [{ id: 1, course_id: 1, title: 'مقدمة الجمباز', kind: 'video', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }, { id: 2, course_id: 1, title: 'مذكرة المهارات الأرضية', kind: 'pdf', url: 'https://example.com/notes.pdf' }],
    notifs: [{ id: 1, title: 'أهلًا بيك في المنصة', body: 'تابع الكورسات الجديدة أول بأول.', created_at: '2026-11-26T18:00:00Z' }],
    items: [{ id: 1, title: 'ملخص المحاضرة الأولى', kind: 'pdf', url: 'https://example.com/s.pdf', note: 'مخصوص ليك', created_at: '2026-11-26T18:30:00Z' }],
    tickets: [{ id: 1, user_id: 'u1', subject: 'مش قادر أفتح فيديو', message: 'الفيديو بيقف عندي.', reply: null, status: 'open' }],
    pend: [{ id: 's1', phone: '+201011111111', full_name: 'أحمد علي', status: 'pending', approval_code: 'K7MQ-4XTP-92WD', on_roster: true }, { id: 's2', phone: '+201022222222', full_name: 'سارة محمود', status: 'code_verified', approval_code: 'R3NB-8HCA-56ZE', on_roster: false }],
    studs: [{ id: 's3', phone: '+201033333333', full_name: 'منة الله حسن', email: 'm@example.com', status: 'active', on_roster: true }, { id: 's4', phone: '+201044444444', full_name: 'يوسف خالد', email: null, status: 'blocked', on_roster: false }],
    sc: {}, exams: [{ id: 1, course_id: null, title: 'اختبار قصير: الجمباز', questions: [{ q: 'كم عدد أجهزة الجمباز الفني للرجال؟', o: ['4', '6', '8', '5'] }, { q: 'أي جهاز من الأرضية؟', o: ['حلق', 'بساط حركات أرضية', 'عقلة', 'حصان'] }], published: true }],
    keys: { 1: [1, 1] }, results: [{ id: 1, phone: '+201000000000', title: 'اختبار منتصف الترم', score: 17, max: 20, note: 'ممتاز', created_at: '2026-11-20T10:00:00Z' }], roster: [],
  };
  return {
    async me() { return user; }, signUp: nope, signIn: nope, async signOut() { user = null; }, verifyCode: nope,
    async updateProfile(n, e, a) { Object.assign(user, { full_name: n, email: e, avatar: a }); }, async changePassword() { nope(); }, async changePhone() { nope(); },
    async courses() { return db.courses; }, async lessons(id) { return db.lessons.filter(l => l.course_id == id); },
    async askBot(m) { const t = m[m.length - 1].text; return /اختبار/.test(t) ? { reply: 'جهزتلك اختبار، راجعه وأكد.', action: { type: 'exam', title: 'اختبار تجريبي', questions: [{ q: 'سؤال تجريبي؟', o: ['أ', 'ب', 'ج', 'د'], c: 1 }] } } : /إشعار|اشعار/.test(t) ? { reply: 'جهزتلك الإشعار، راجعه وأكد.', action: { type: 'notify', title: 'تنبيه من الكابتن', body: 'محاضرة بكرة الساعة 6.' } } : { reply: 'ملخص: أهم النقاط مترتبة هنا (عرض تجريبي).', action: null }; },
    async savePush() { }, async myItems() { return db.items; }, async notifications() { return db.notifs; }, async tickets() { return db.tickets; },
    async newTicket(s, m) { db.tickets.unshift({ id: Date.now(), subject: s, message: m, reply: null, status: 'open' }); },
    async exams() { return db.exams; },
    async submitExam(id, a) { const k = db.keys[id]; const s = a.filter((x, i) => x === k[i]).length; db.results.unshift({ id: Date.now(), phone: user.phone, title: db.exams.find(e => e.id == id).title, score: s, max: k.length, created_at: new Date().toISOString() }); return { score: s, max: k.length }; },
    async myResults() { return db.results; },
    async pending() { return db.pend; }, async students() { return [...db.pend, ...db.studs]; },
    async decide(id, d) { const p = db.pend.find(x => x.id === id) || db.studs.find(x => x.id === id); db.pend = db.pend.filter(x => x.id !== id); if (p && !db.studs.includes(p)) db.studs.unshift(p); if (p) p.status = d; },
    async regen(id) { const p = db.pend.find(x => x.id === id); if (p) p.approval_code = 'DEMO-CODE-0000'; },
    async studentCourses(id) { return db.sc[id] || []; }, async setStudentCourse(id, c, on) { const a = new Set(db.sc[id] || []); on ? a.add(c) : a.delete(c); db.sc[id] = [...a]; },
    async addCourse(t, d, v) { const c = { id: Date.now(), title: t, description: d, visibility: v, published: true }; db.courses.unshift(c); return c; },
    async updateCourse(id, p) { Object.assign(db.courses.find(c => c.id == id), p); }, async delCourse(id) { db.courses = db.courses.filter(c => c.id != id); },
    async addLesson(c, t, k, u) { db.lessons.push({ id: Date.now(), course_id: +c, title: t, kind: k, url: u }); }, async delLesson(id) { db.lessons = db.lessons.filter(l => l.id != id); },
    async sendItem(sid, t, k, u, n) { db.items.unshift({ id: Date.now(), title: t, kind: k, url: u, note: n, created_at: new Date().toISOString() }); return sid ? 1 : 2; },
    async notify(uid, t, b) { db.notifs.unshift({ id: Date.now(), title: t, body: b, created_at: new Date().toISOString() }); },
    async adminExams() { return db.exams; }, async addExam(t, c, qs, ans) { const e = { id: Date.now(), title: t, course_id: c, questions: qs, published: true }; db.exams.unshift(e); db.keys[e.id] = ans; return e; }, async delExam(id) { db.exams = db.exams.filter(e => e.id != id); },
    async results() { return db.results; }, async addResult(r) { db.results.unshift({ id: Date.now(), created_at: new Date().toISOString(), ...r }); }, async delResult(id) { db.results = db.results.filter(r => r.id != id); },
    async importRoster(rows) { db.roster.push(...rows); }, async importResults(rows) { rows.forEach(r => db.results.unshift({ id: Math.random(), created_at: new Date().toISOString(), ...r })); },
    async staff() { return [{ id: 'u1', phone: '+20••••••••••', full_name: 'المالك', role: 'owner' }]; }, setRole: nope,
    async reply(id, r) { const t = db.tickets.find(x => x.id === id); if (t) { t.reply = r; t.status = 'answered'; } },
  };
}
// Supabase code is loaded only when first needed, so the first screen never waits for it.
let _impl; const impl = () => _impl || (_impl = live());
export const api = LIVE ? new Proxy({}, { get: (_, k) => (...a) => impl().then(i => i[k](...a)) }) : mock();
export const hasSession = () => { try { return Object.keys(localStorage).some(k => /^sb-.*-auth-token$/.test(k)); } catch (e) { return false; } };
