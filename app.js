import { api, LIVE, normPhone, hasSession } from './api.js';
import { tilt } from './fx.js';
import { ic } from './icons.js';
const OWNER = 'Captain Abdelnaser Talaat Abdelnaser', WA = '201098227150';
const NAME = (window.APP_CONFIG || {}).PLATFORM_NAME || 'منصة الكابتن عبد الناصر';
const $ = s => document.querySelector(s), app = $('#app');
// safe DOM builder: text is always textContent, never innerHTML
const h = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [n, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (n === 'class') e.className = v; else if (n.startsWith('on')) e.addEventListener(n.slice(2), v); else if (n === 'value') e.value = v; else e.setAttribute(n, v === true ? '' : v); } for (const c of k.flat(Infinity)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.i); toast.i = setTimeout(() => t.classList.remove('show'), 3400); };
const fail = e => { console.warn(e); toast((e && e.message ? e.message : 'حصلت مشكلة')); };
const run = fn => async (...a) => { try { await fn(...a); } catch (e) { fail(e); } };
const fmtD = s => s ? new Date(s).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }) : '';
const fmtNT = s => { if (!s) return ''; const d = new Date(s), n = new Date(); const same = d.toDateString() === n.toDateString(); return same ? d.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }) : fmtD(s); };
const ST = { pending: 'في انتظار الموافقة', code_verified: 'في انتظار الموافقة', active: 'مفعّل', rejected: 'مرفوض', blocked: 'مقفول' };
const badge = s => h('span', { class: 'badge b-' + s }, ST[s] || s);
const avatar = (p, big) => p && p.avatar ? h('img', { class: 'av' + (big ? ' lg' : ''), src: p.avatar, alt: '' }) : h('div', { class: 'av' + (big ? ' lg' : '') }, (p && p.full_name || '?').trim()[0]);
const isStaff = u => u && (u.role === 'owner' || u.role === 'admin') && u.status === 'active';
function modal(content) { const m = $('#modal'); m.replaceChildren(h('div', { class: 'card' }, content)); m.classList.remove('hidden'); m.onclick = e => { if (e.target === m) closeModal(); }; }
function closeModal() { $('#modal').classList.add('hidden'); $('#modal').replaceChildren(); }
const field = (l, i) => h('div', {}, h('label', {}, l), i);
const toEmbed = u => { try { const x = new URL(u), hn = x.hostname.replace('www.', ''); if (/youtube\.com$|youtu\.be$/.test(hn)) { const id = hn.includes('youtu.be') ? x.pathname.slice(1) : (x.searchParams.get('v') || (x.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/) || [])[1]); if (id) return { t: 'f', src: 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?rel=0&modestbranding=1&playsinline=1' }; } if (hn === 'drive.google.com') { const m = x.pathname.match(/\/d\/([^/]+)/) || (x.searchParams.get('id') ? [0, x.searchParams.get('id')] : null); if (m) return { t: 'f', src: 'https://drive.google.com/file/d/' + m[1] + '/preview' }; } if (hn === 'vimeo.com') { const m = x.pathname.match(/\/(\d+)/); if (m) return { t: 'f', src: 'https://player.vimeo.com/video/' + m[1] }; } if (/\.(mp4|webm|ogg|m4v|mov)$/i.test(x.pathname)) return { t: 'v', src: u }; if (/\.(mp3|m4a|wav|aac)$/i.test(x.pathname)) return { t: 'a', src: u }; if (/\.(png|jpe?g|webp|gif)$/i.test(x.pathname)) return { t: 'i', src: u }; if (/\.(pdf|docx?|pptx?|xlsx?)$/i.test(x.pathname)) return { t: 'f', src: 'https://docs.google.com/viewer?embedded=true&url=' + encodeURIComponent(u) }; return { t: 'f', src: u }; } catch (e) { } return null; };
const goodUrl = u => /^https:\/\/[^\s]+$/.test(u);
let user = null, view = '';

// theme + light-data mode. Lite = no video, no particles, no floating icons (default on mobile data / data-saver).
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };
const conn = navigator.connection || {};
const isLite = () => { const l = store.get('lite'); return l === null ? !!(conn.saveData || conn.type === 'cellular' || (conn.effectiveType && conn.effectiveType !== '4g') || (conn.downlink && conn.downlink < 5)) : l === '1'; };
const setTheme = t => { document.documentElement.dataset.theme = t; store.set('theme', t); document.querySelector('meta[name=theme-color]').content = t === 'light' ? '#eef3ff' : '#050914'; };
const bgv = $('#bgv');
function applyMedia() {
  const lite = isLite() || matchMedia('(prefers-reduced-motion: reduce)').matches; document.body.classList.toggle('lite', lite);
  if (lite) { bgv.classList.remove('on'); bgv.pause(); return; }
  if (!bgv.getAttribute('src')) { if (document.readyState !== 'complete') return addEventListener('load', () => setTimeout(applyMedia, 2500), { once: true }); bgv.preload = 'auto'; bgv.src = 'https://upload.wikimedia.org/wikipedia/commons/transcoded/9/98/UNC_chapel_hill_kenan_football_stadium_aerial.webm/UNC_chapel_hill_kenan_football_stadium_aerial.webm.240p.vp9.webm'; bgv.addEventListener('canplay', () => { bgv.classList.add('on'); bgv.play().catch(() => { }); }, { once: true }); bgv.addEventListener('error', () => bgv.remove(), { once: true }); }
  else { bgv.classList.add('on'); bgv.play().catch(() => { }); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) bgv.pause(); else if (bgv.classList.contains('on')) bgv.play().catch(() => { }); });
(function () { const s = $('#sports'); ['trophy', 'activity', 'target', 'heart', 'award', 'zap', 'star', 'cap'].forEach((n, i) => { const x = document.createElement('span'); x.append(ic(n, 30)); x.style.left = (6 + i * 12) + '%'; x.style.animationDuration = (16 + (i * 5) % 11) + 's'; x.style.animationDelay = (-i * 3) + 's'; s.append(x); }); })();
applyMedia();
addEventListener('load', () => setTimeout(() => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap'; document.head.append(l); }, 600), { once: true });

const clock = () => { const t = h('b', { class: 'ck-t' }), d = h('span', { class: 'ck-d' }); const tick = () => { const n = new Date(); t.textContent = n.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); d.textContent = n.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }; tick(); const id = setInterval(() => { if (!t.isConnected) return clearInterval(id); tick(); }, 1000); return h('div', { class: 'clock' }, ic('clock', 18), h('div', {}, t, d)); };
const sw = (label, on, fn) => { const b = h('button', { class: 'sw' + (on ? ' on' : ''), role: 'switch', 'aria-checked': on ? 'true' : 'false', onclick: () => { const n = !b.classList.contains('on'); b.classList.toggle('on', n); b.setAttribute('aria-checked', n); fn(n); } }, h('i', {})); return h('div', { class: 'srow' }, h('span', {}, label), b); };
// Web push: permission is asked from a button (required on iPhone), the subscription is saved for the signed-in student.
const VAPID = 'BGSm8IiRu8lNF2WLI9-VkfF_YnrMkWZZ1fe0HJ8dC-UTNR4g3yo9pvxGTKsn4tma5PMBehhDzr5moteZmX2nO4c';
const pushOK = () => LIVE && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const b64u = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
async function pushSubscribe(ask) {
  if (!pushOK()) return false;
  if (Notification.permission === 'default' && ask) await Notification.requestPermission();
  if (Notification.permission !== 'granted') return false;
  const reg = await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID) });
  await api.savePush(sub); return true;
}
function pushBanner() {
  if (!pushOK() || Notification.permission === 'denied') return null;
  if (Notification.permission === 'granted') { pushSubscribe(false).catch(() => { }); return null; }
  const b = h('div', { class: 'note', style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px' }, h('span', { style: 'flex:1' }, 'فعّل الإشعارات عشان توصلك رسايل الكابتن والاختبارات على الجهاز.'),
    h('button', { class: 'btn sm', onclick: async () => { try { if (await pushSubscribe(true)) { b.remove(); toast('تم تفعيل الإشعارات'); } else toast('الإشعارات مش متفعلة'); } catch (e) { toast('تعذر التفعيل: ' + e.message); } } }, 'تفعيل'));
  return b;
}

function settings() {
  modal([h('h2', {}, h('span', { class: 'hi' }, ic('gear', 22)), 'الإعدادات'),
    sw('الوضع الليلي', document.documentElement.dataset.theme !== 'light', n => setTheme(n ? 'dark' : 'light')),
    sw('توفير الداتا (من غير فيديو وحركة)', isLite(), n => { store.set('lite', n ? '1' : '0'); applyMedia(); }),
    deferred && h('button', { class: 'btn sec', style: 'margin-top:14px;display:flex;width:100%', onclick: run(async () => { closeModal(); await installApp(); }) }, ic('arrow', 18), 'تثبيت التطبيق'), h('a', { class: 'btn wa', style: 'margin-top:14px;display:flex;justify-content:center', href: waLink(), target: '_blank', rel: 'noopener' }, ic('chat', 18), 'الدعم على واتساب'),
    h('button', { class: 'btn sec sm', style: 'margin-top:12px', onclick: closeModal }, 'إغلاق')]);
}
const waLink = () => 'https://wa.me/' + WA + '?text=' + encodeURIComponent('أهلا كابتن عبد الناصر، محتاج مساعدة بخصوص المنصة');
const BOT = [
  ['التسجيل وتفعيل الحساب', 'سجّل بالاسم ورقم الموبايل وكلمة سر من اختيارك. بعدها الكابتن يوافق على حسابك، وتدخل بالرقم وكلمة السر. لو اتأخرت الموافقة كلّمه على واتساب.'],
  ['مش قادر أدخل / نسيت كلمة السر', 'اتأكد إن الرقم مكتوب صح وكلمة السر نفسها اللي سجلت بيها. لو نسيتها ابعت للكابتن على واتساب برقمك وهو يساعدك.'],
  ['الكورسات والفيديوهات', 'الكورسات بتظهر في صفحة "الكورسات" بعد تفعيل حسابك. دوس "شغّل" والفيديو أو الملف يفتح جوه المنصة. لو مفيش كورسات ظاهرة، يمكن لسه الكابتن مضافهالكش.'],
  ['الاختبارات والنتايج', 'الاختبارات في صفحة "الاختبارات"، وبتتصحح فوراً. نتايجك في "نتايجي" لما الكابتن ينشرها.'],
  ['الإشعارات وتثبيت التطبيق', 'من جوه حسابك دوس "تفعيل" على الإشعارات وسمح للمتصفح. للتثبيت: دوس "تثبيت" في الشريط، وفي الآيفون من زر المشاركة اختار "إضافة للشاشة الرئيسية".'],
  ['مشكلة تانية', 'اكتبلي مشكلتك للكابتن مباشرة على واتساب وهيرد عليك.']];
const waBtn = () => h('a', { class: 'btn sm', style: 'background:linear-gradient(135deg,#25d366,#128c7e);margin-top:8px;height:auto;padding:10px 14px;flex-wrap:wrap;justify-content:center;text-align:center', href: waLink(), target: '_blank', rel: 'noopener' }, ic('chat', 16), 'كلّم الكابتن على واتساب ', h('bdi', { dir: 'ltr' }, '+' + WA));
const fab = () => {
  const box = h('div', { class: 'botp hidden' }), log = h('div', { class: 'botl' }), menu = h('div', { class: 'botm' });
  const say = (t, me) => { log.append(h('div', { class: 'bm ' + (me ? 'me' : '') }, t)); log.scrollTop = 1e6; };
  const pick = i => { say(BOT[i][0], true); say(BOT[i][1]); log.append(waBtn()); log.scrollTop = 1e6; };
  menu.append(...BOT.map((b, i) => h('button', { class: 'bopt', onclick: () => pick(i) }, b[0])));
  box.append(h('div', { class: 'both' }, h('b', {}, 'مساعد الكابتن'), h('button', { class: 'x', 'aria-label': 'إغلاق', onclick: () => box.classList.add('hidden') }, '✕')), log, menu);
  say('أهلاً! اختار من القايمة تحت وهرد عليك، ولأي مشكلة هوصلك بالكابتن على واتساب.');
  const b = h('button', { class: 'fab', 'aria-label': 'المساعد', onclick: () => box.classList.toggle('hidden') }, ic('chat', 22), h('span', {}, 'المساعد'));
  return h('div', {}, box, b);
};
const applyTheme = t => { document.documentElement.dataset.theme = t; try { localStorage.setItem('theme', t); } catch (e) { } };
const themeBtn = () => { const dark = (document.documentElement.dataset.theme || 'dark') !== 'light'; const b = h('button', { class: 'ib', 'aria-label': 'الوضع الليلي والنهاري', title: dark ? 'الوضع النهاري' : 'الوضع الليلي' }, ic(dark ? 'moon' : 'sun', 20)); b.onclick = () => { const goLight = (document.documentElement.dataset.theme || 'dark') !== 'light'; applyTheme(goLight ? 'light' : 'dark'); b.replaceChildren(ic(goLight ? 'sun' : 'moon', 20)); b.classList.add('turn'); setTimeout(() => b.classList.remove('turn'), 620); }; return b; };
const bellBtn = () => {
  const dot = h('span', { class: 'dot hidden' }), b = h('button', { class: 'ib', 'aria-label': 'الإشعارات', title: 'الإشعارات' }, ic('bell', 20), dot);
  b.onclick = () => { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 650); if (!user) return go('login'); if (isStaff(user)) return go('admin'); view = 'notifs'; if (location.hash === '#/app') student(); else go('app'); };
  if (user && !isStaff(user)) api.latestNotif().then(r => { const id = r && r[0] ? r[0].id : 0, seen = +(localStorage.getItem('seenNotif') || 0); if (id > seen) dot.classList.remove('hidden'); }).catch(() => { });
  return b;
};
const nav = () => h('header', { class: 'nav' },
  h('div', { class: 'brand', onclick: () => go('') }, h('span', { class: 'bph' }, h('img', { src: 'assets/owner.webp', alt: OWNER })), h('span', { class: 'bn' }, OWNER)),
  h('div', { class: 'sp' }),
  h('div', { class: 'acts' }, bellBtn(), themeBtn(),
    h('button', { class: 'ib', 'aria-label': 'settings', title: 'الإعدادات', onclick: settings }, ic('gear', 20)),
    user ? h('button', { class: 'ib av-btn', 'aria-label': 'حسابي', title: user.full_name, onclick: () => go(isStaff(user) ? 'admin' : 'app') }, avatar(user))
      : [h('button', { class: 'btn sm sec glow', onclick: () => go('login') }, ic('login', 16), 'دخول'), h('button', { class: 'btn sm glow', onclick: () => go('signup') }, 'تسجيل جديد')]));
const TI = { library: 'book', lib: 'book', courses: 'cap', items: 'file', exams: 'edit', results: 'trophy', notifs: 'bell', support: 'chat', profile: 'user', pend: 'clock', studs: 'users', send: 'send', res: 'trophy', xl: 'sheet', tix: 'chat', team: 'shield', me: 'user', bot: 'zap' };
const go = v => { location.hash = '#/' + v; };
const foot = () => h('div', { class: 'foot' }, OWNER + ' © ', new Date().getFullYear(), h('br'), 'خلفية الفيديو: UNC Kenan Stadium (CramBetter.com), CC BY 4.0 عبر Wikimedia Commons');
const mount = (...k) => { document.body.classList.remove('nolock'); document.body.classList.toggle('in-app', /^#\/(app|admin)/.test(location.hash)); const r = location.hash.replace(/^#\/?/, '').split('?')[0]; app.replaceChildren(nav(), ...k, ['', 'login', 'signup', 'app'].includes(r) ? fab() : null); tilt(app); scrollTo(0, 0); };

// ---------- home / CV ----------
function home() {
  const tile = (n, t, d) => h('div', { class: 'card tile rv', 'data-tilt': 1 }, h('div', { class: 'tic' }, ic(n, 24)), h('div', {}, h('h3', {}, t), h('div', { class: 'mut' }, d)));
  const stat = (n, big, l) => h('div', { class: 'card stat rv', 'data-tilt': 1 }, h('div', { class: 'tic c' }, ic(n, 24)), h('b', {}, big), h('div', { class: 'mut' }, l));
  const sec = (id, t, sub) => h('div', { class: 'sh rv', id }, h('h2', {}, t), sub && h('div', { class: 'mut' }, sub));
  const tl = (n, t, d, k) => h('div', { class: 'tli rv' }, h('div', { class: 'dot' }, ic(n, 18)), h('div', {}, h('b', {}, t), h('div', { class: 'mut' }, d), k && h('div', { class: 'chips s' }, k.map(x => h('span', { class: 'chip' }, x)))));
  mount(h('div', { class: 'wrap' },
    h('section', { class: 'hero' },
      h('div', { class: 'photo' }, h('i', { class: 'orbit' }), h('img', { src: 'assets/owner.webp', alt: OWNER, width: 320, height: 320 })),
      h('div', {}, h('div', { class: 'tag' }, h('span', { class: 'ln' }), 'PLATFORM OWNER'),
        h('h1', { class: 'name' }, OWNER),
        h('div', { class: 'role' }, 'طالب بكلية علوم الرياضة، جامعة أسيوط'),
        h('div', { class: 'role mut' }, 'منصة تعليمية للشرح والمذكرات والاختبارات والنتائج'),
        h('div', { class: 'cta' }, user ? h('button', { class: 'btn', onclick: () => go(isStaff(user) ? 'admin' : 'app') }, ic('user', 18), 'ادخل لحسابك') : [h('button', { class: 'btn', onclick: () => go('signup') }, ic('cap', 18), 'سجّل دلوقتي'), h('button', { class: 'btn sec', onclick: () => go('login') }, ic('login', 18), 'عندي حساب')],
          h('a', { class: 'btn wa', href: waLink(), target: '_blank', rel: 'noopener' }, ic('chat', 18), 'الدعم')))),
    h('div', { class: 'grid stats' }, stat('cap', 'علوم الرياضة', 'الكلية'), stat('book', 'جامعة أسيوط', 'الجامعة'), stat('target', '4', 'مجالات تخصص'), stat('zap', 'خفيفة', 'تفتح حتى على النت الضعيف')),
    sec('about', 'عني', 'About me'),
    h('div', { class: 'card rv about', 'data-tilt': 1 }, h('p', {}, 'أنا الكابتن عبد الناصر طلعت عبد الناصر، طالب بكلية علوم الرياضة بجامعة أسيوط، ومؤسس المنصة. بحب التدريب والياقة البدنية، وعملت المنصة عشان أجمع الشرح والمذكرات والاختبارات والنتايج في مكان واحد يسهّل على الطلاب المذاكرة والمتابعة.'),
      h('div', { class: 'chips' }, ['التدريب الرياضي', 'المهارات الحركية', 'فسيولوجيا التمرين', 'اللياقة البدنية'].map(t => h('span', { class: 'chip' }, t)))),
    sec('cv', 'السيرة الذاتية', 'Curriculum Vitae'),
    h('div', { class: 'card rv timeline' },
      tl('cap', 'كلية علوم الرياضة، جامعة أسيوط', 'طالب حالي بالكلية.'),
      tl('activity', 'مجالات التخصص', 'التدريب والتخطيط للأحمال، المهارات الحركية، فسيولوجيا التمرين، واللياقة البدنية.'),
      tl('award', 'مؤسس منصة الكابتن عبد الناصر', 'منصة أونلاين للطلاب فيها كورسات واختبارات ونتايج ودعم مباشر.')),
    sec('students', 'للطلاب', 'كل اللي محتاجه في حساب واحد'),
    h('div', { class: 'grid' }, [['book', 'كورسات وشرح', 'فيديوهات ومذكرات مترتبة وسهلة الوصول.'], ['edit', 'اختبارات', 'اختبارات أونلاين بتصحيح فوري.'], ['trophy', 'نتايج', 'تابع درجاتك وتقدمك.'], ['bell', 'إشعارات', 'أي جديد يوصلك مباشرة.'], ['file', 'ملفات ليك', 'الكابتن يبعتلك ملفات خاصة بيك.'], ['chat', 'دعم مباشر', 'تواصل مع الكابتن في أي وقت.']].map(([a, b, c]) => tile(a, b, c))),
    h('div', { class: 'card rv join', 'data-tilt': 1 }, h('div', {}, h('h2', {}, 'ابدأ دلوقتي'), h('div', { class: 'mut' }, 'سجّل حسابك وابعت الكود للكابتن عشان يفعّله.')), h('button', { class: 'btn', onclick: () => go(user ? (isStaff(user) ? 'admin' : 'app') : 'signup') }, ic('arrow', 18), user ? 'حسابي' : 'سجّل دلوقتي')),
    foot()));
}

// ---------- auth ----------
function authForm(signup) {
  const inp = (icn, el, tail) => h('div', { class: 'inp' }, h('span', { class: 'ii' }, ic(icn, 18)), el, tail);
  const ph = h('input', { type: 'tel', inputmode: 'tel', placeholder: '01xxxxxxxxx', autocomplete: 'username', dir: 'ltr' }), pw = h('input', { type: 'password', placeholder: '٨ حروف على الأقل', autocomplete: signup ? 'new-password' : 'current-password', dir: 'ltr' }), nm = h('input', { placeholder: 'اسمك الثلاثي', autocomplete: 'name' }), er = h('div', { class: 'err' }); let yearV = null;
  const yBtns = [1, 2].map(n => h('button', { type: 'button', class: 'btn sec yopt', onclick: () => { yearV = n; yBtns.forEach((b, i) => b.classList.toggle('on', i + 1 === n)); } }, n === 1 ? 'الفرقة الأولى' : 'الفرقة الثانية'));
  const eye = h('button', { type: 'button', class: 'eye', 'aria-label': 'show', onclick: () => { const v = pw.type === 'password'; pw.type = v ? 'text' : 'password'; eye.replaceChildren(ic(v ? 'eyeoff' : 'eye', 18)); } }, ic('eye', 18));
  const submit = async () => {
    er.textContent = '';
    const p = normPhone(ph.value);
    if (!/^\+[0-9]{8,15}$/.test(p)) return er.textContent = 'رقم التليفون مش مظبوط';
    if (pw.value.length < 8) return er.textContent = 'كلمة السر لازم ٨ حروف على الأقل';
    if (signup && nm.value.trim().length < 2) return er.textContent = 'اكتب اسمك';
    if (signup && !yearV) return er.textContent = 'اختار فرقتك';
    btn.disabled = true;
    try { if (signup) await api.signUp(p, pw.value, nm.value.trim(), yearV); await api.signIn(p, pw.value); user = await api.me(); go(isStaff(user) ? 'admin' : 'app'); } catch (e) { er.textContent = /Invalid login/i.test(e.message) ? 'الرقم أو كلمة السر غلط' : e.message; btn.disabled = false; }
  };
  const btn = h('button', { class: 'btn big', onclick: submit }, signup ? 'إنشاء الحساب' : 'تسجيل الدخول', ic('arrow', 18));
  [ph, pw, nm].forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); }));
  mount(h('div', { class: 'wrap' }, h('div', { class: 'card form auth', 'data-tilt': 0 },
    h('div', { class: 'ah' }, h('div', { class: 'photo sm' }, h('i', { class: 'orbit' }), h('img', { src: 'assets/owner.webp', alt: OWNER, width: 96, height: 96 })), h('div', { class: 'at' }, OWNER), h('h2', {}, signup ? 'إنشاء حساب طالب' : 'أهلا بعودتك'), h('div', { class: 'mut' }, signup ? 'سجّل بياناتك وهتوصلك الموافقة من الكابتن' : 'سجّل دخولك لمتابعة كورساتك')),
    h('div', { class: 'gatedform' }, signup && field('الاسم', inp('user', nm)), field('رقم التليفون', inp('phone', ph)), field('كلمة السر', inp('lock', pw, eye)), signup && field('الفرقة', h('div', { class: 'yrow' }, yBtns)), er, btn,
      signup && h('div', { class: 'note' }, 'بعد التسجيل، الكابتن بيراجع بياناتك ويفعّل حسابك. وتدخل بعد كده برقمك وكلمة السر بس.')),
    h('div', { class: 'alt' }, signup ? 'عندك حساب؟ ' : 'ملكش حساب؟ ', h('a', { href: signup ? '#/login' : '#/signup' }, signup ? 'ادخل' : 'سجّل دلوقتي')),
    h('a', { class: 'back', href: '#/' }, ic('home', 16), 'الرئيسية'))), foot());
}

function sideNav(tabs, onPick) {
  const cur = h('div', { class: 'cur' }), scrim = h('div', { class: 'scrim' });
  const open = v => { drawer.classList.toggle('open', v); scrim.classList.toggle('open', v); document.body.classList.toggle('nolock', v); };
  const items = tabs.map(([k, l], i) => { const b = h('button', { class: 'ni', style: '--i:' + i, onclick: () => { view = k; paint(); onPick(k); open(false); } }, h('span', { class: 'nic' }, ic(TI[k], 20)), h('span', { class: 'nl' }, l), h('span', { class: 'nb' })); b.dataset.k = k; return b; });
  const paint = () => { items.forEach(b => b.classList.toggle('on', b.dataset.k === view)); const t = tabs.find(x => x[0] === view); cur.replaceChildren(ic(TI[view], 20), h('b', {}, t ? t[1] : '')); };
  const act = (n, l, fn, extra) => h(extra ? 'a' : 'button', Object.assign({ class: 'ni sm2', onclick: fn }, extra || {}), h('span', { class: 'nic' }, ic(n, 20)), h('span', { class: 'nl' }, l));
  const drawer = h('aside', { class: 'drawer', 'aria-label': 'menu' },
    h('div', { class: 'dh' }, avatar(user, true), h('div', {}, h('b', {}, user.full_name), h('div', { class: 'mut' }, isStaff(user) ? (user.role === 'owner' ? 'المالك' : 'مشرف') : user.phone)), h('button', { class: 'dx', 'aria-label': 'close', onclick: () => open(false) }, ic('x', 20))),
    h('nav', { class: 'dn' }, items),
    h('div', { class: 'df' },
      act('gear', 'الإعدادات', () => { open(false); settings(); }),
      !isStaff(user) && act('chat', 'الدعم على واتساب', null, { href: waLink(), target: '_blank', rel: 'noopener' }),
      act('home', 'الصفحة الرئيسية', () => go('')),
      act('out', 'تسجيل الخروج', run(async () => { await api.signOut(); user = null; go(''); }))));
  addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
  paint();
  return h('div', { class: 'shell' }, h('div', { class: 'sub' }, h('button', { class: 'hb', 'aria-label': 'القائمة', onclick: () => open(true) }, ic('menu', 22)), cur), scrim, drawer);
}

// ---------- student ----------
async function student() {
  if (!user) return go('login');
  if (isStaff(user)) return go('admin');
  if (user.status !== 'active') return gate();
  if (!user.followed_channel) return channelStep();
  mount(h('div', { class: 'wrap' }, h('div', { class: 'loader' })));
  const tabs = [['library', 'المكتبة'], ['courses', 'الكورسات'], ['items', 'ليا أنا'], ['exams', 'الاختبارات'], ['results', 'نتايجي'], ['notifs', 'الإشعارات'], ['support', 'الدعم'], ['profile', 'بروفايلي']];
  view = view || 'library'; if (!tabs.some(t => t[0] === view)) view = 'library';
  const body = h('div', {});
  const draw = async () => {
    body.replaceChildren(h('div', { class: 'loader' }));
    try { const c = await ({ library: sLibrary, courses: sCourses, items: sItems, exams: sExams, results: sResults, notifs: sNotifs, support: sSupport, profile: () => profileView(false) })[view](); body.replaceChildren(...(Array.isArray(c) ? c.flat(Infinity) : [c])); tilt(body); } catch (e) { body.replaceChildren(h('div', { class: 'note' }, 'مقدرناش نحمّل الصفحة: ' + e.message)); }
  };
  mount(h('div', { class: 'wrap' }, sideNav(tabs, () => draw()), h('div', {}, pushBanner(), body)), foot()); draw();
  function tabBar(ts, on) { const bar = h('div', { class: 'tabs' }); const paint = () => bar.replaceChildren(...ts.map(([k, l]) => h('button', { class: 'tab' + (k === view ? ' on' : ''), onclick: () => { on(k); paint(); } }, ic(TI[k], 16), l))); paint(); return bar; }
}
const CHANNEL_URL = 'https://whatsapp.com/channel/0029VbDGX1rJpe8ZM6H5h02T';
function channelStep() {
  const confirmBtn = h('button', { class: 'btn big', disabled: true, onclick: run(async () => { await api.markChannel(); user.followed_channel = true; toast('تمام، أهلا بيك'); student(); }) }, ic('check', 18), 'اشتركت، ادخل المكتبة');
  mount(h('div', { class: 'wrap' }, h('div', { class: 'card form auth', 'data-tilt': 0 },
    h('div', { class: 'ah' }, h('div', { class: 'tic c', style: 'width:64px;height:64px;background:rgba(37,211,102,.18)' }, ic('chat', 30)), h('h2', { style: 'margin-top:10px' }, 'تم تفعيل حسابك'), h('div', { class: 'mut' }, 'خطوة أخيرة قبل ما تدخل المكتبة')),
    h('div', { class: 'card', style: 'background:linear-gradient(160deg,rgba(37,211,102,.14),rgba(37,211,102,.04));border:1px solid rgba(37,211,102,.35);padding:16px;margin:14px 0' },
      h('b', { style: 'display:block;font-size:15px;margin-bottom:6px' }, 'اشترك في قناة الكابتن على واتساب'),
      h('div', { class: 'mut', style: 'font-size:13px;line-height:1.6' }, 'كل الملفات والإعلانات بتنزل على القناة الأول. افتح القناة واشترك، وبعدها اضغط "اشتركت".'),
      h('a', { class: 'btn wa big', style: 'display:flex;justify-content:center;margin-top:12px', href: CHANNEL_URL, target: '_blank', rel: 'noopener', onclick: () => { confirmBtn.disabled = false; } }, ic('chat', 18), 'افتح القناة على واتساب'),
      h('div', { class: 'mut', style: 'font-size:11.5px;margin-top:8px;text-align:center' }, 'واتساب مش بيقولنا مين اشترك فعلاً، فالتأكيد هنا على مسؤوليتك.')),
    confirmBtn,
    h('button', { class: 'btn sec sm', style: 'margin:14px auto 0;display:flex', onclick: run(async () => { await api.signOut(); user = null; go(''); }) }, ic('out', 16), 'خروج'))), foot());
}
function gate() {
  const msg = { pending: 'تم إنشاء حسابك. الكابتن هيراجع بياناتك ويفعّل الحساب. اضغط تحديث الحالة بعد شوية، أو كلّم الكابتن عشان يسرّع التفعيل.', code_verified: 'تم إنشاء حسابك. مستني موافقة الكابتن.', rejected: 'تم رفض الحساب. تواصل مع الكابتن.', blocked: 'الحساب مقفول. تواصل مع الكابتن.' }[user.status];
  mount(h('div', { class: 'wrap' }, h('div', { class: 'card form auth', 'data-tilt': 0 }, h('div', { class: 'ah' }, h('div', { class: 'tic c', style: 'width:64px;height:64px' }, ic('clock', 30)), h('h2', { style: 'margin-top:10px' }, 'حسابك في انتظار الموافقة'), h('div', {}, badge(user.status))), h('p', { class: 'mut', style: 'text-align:center' }, msg),
    h('button', { class: 'btn big', onclick: run(async () => { user = await api.me(); isStaff(user) ? go('admin') : student(); }) }, 'تحديث الحالة', ic('arrow', 18)),
    h('a', { class: 'btn wa big', href: waLink(), target: '_blank', rel: 'noopener' }, ic('chat', 18), 'كلّم الكابتن على واتساب'),
    h('button', { class: 'btn sec sm', style: 'margin:14px auto 0;display:flex', onclick: run(async () => { await api.signOut(); user = null; go(''); }) }, ic('out', 16), 'خروج'))), foot());
}
const lessonRow = l => { let emb = toEmbed(l.url); const box = h('div', {}); const open = async () => { if (box.firstChild) return box.replaceChildren(); const m = (l.url || '').match(/\/storage\/v1\/object\/public\/library\/([^?#]+)/); if (m) { try { emb = { t: 'f', src: await api.signed(m[1]) }; } catch (e) { } } const p = emb.t === 'v' ? h('video', { class: 'frame', src: emb.src, controls: true, playsinline: true, preload: 'metadata', controlslist: 'nodownload' }) : emb.t === 'a' ? h('audio', { src: emb.src, controls: true, preload: 'metadata', style: 'width:100%' }) : emb.t === 'i' ? h('img', { src: emb.src, loading: 'lazy', style: 'max-width:100%;border-radius:12px' }) : h('iframe', { class: 'frame', src: emb.src, allowfullscreen: true, allow: 'fullscreen; autoplay; encrypted-media; picture-in-picture', loading: 'lazy', referrerpolicy: 'no-referrer' }); box.append(p); }; const row = h('div', { class: 'lesson' }, h('span', {}, ic(l.kind === 'pdf' ? 'file' : 'play', 20)), h('b', { style: 'flex:1' }, l.title), emb ? h('button', { class: 'btn sm', onclick: open }, 'شغّل') : null); return h('div', {}, row, box); };
async function sCourses() { const cs = await api.courses(); if (!cs.length) return h('div', { class: 'note' }, 'مفيش كورسات لسه. هتظهر هنا أول ما الكابتن يضيفها.'); return h('div', { class: 'grid' }, cs.map(c => h('div', { class: 'card', 'data-tilt': 1, 'data-spin': 0 }, h('h3', {}, c.title), h('div', { class: 'mut' }, c.description), h('button', { class: 'btn sm', style: 'margin-top:10px', onclick: run(async () => { const ls = await api.lessons(c.id); modal([h('h2', {}, c.title), ls.length ? ls.map(lessonRow) : h('p', { class: 'mut' }, 'مفيش محتوى لسه.'), h('button', { class: 'btn sec sm', onclick: closeModal }, 'إغلاق')]); }) }, 'افتح')))); }
async function sItems() { const it = await api.myItems(); return it.length ? h('div', { class: 'card' }, it.map(i => h('div', {}, lessonRow(i), i.note && h('div', { class: 'mut', style: 'margin:0 10px' }, i.note)))) : h('div', { class: 'note' }, 'مفيش ملفات مبعوتة ليك لسه.'); }
async function sExams() {
  const [ex, rs] = await Promise.all([api.exams(), api.myResults()]); const done = new Set(rs.map(r => r.title));
  if (!ex.length) return h('div', { class: 'note' }, 'مفيش اختبارات حاليًا.');
  return h('div', { class: 'grid' }, ex.map(e => h('div', { class: 'card', 'data-tilt': 1 }, h('h3', {}, e.title), h('div', { class: 'mut' }, e.questions.length + ' سؤال'), done.has(e.title) ? h('div', { class: 'badge b-active' }, 'اتحل') : h('button', { class: 'btn sm', style: 'margin-top:10px', onclick: () => takeExam(e) }, 'ابدأ'))));
}
function takeExam(e) {
  const ans = new Array(e.questions.length).fill(null);
  modal([h('h2', {}, e.title), e.questions.map((q, i) => h('div', { class: 'q' }, h('b', {}, (i + 1) + '. ' + q.q), q.o.map((o, j) => h('label', {}, h('input', { type: 'radio', name: 'q' + i, onchange: () => { ans[i] = j; } }), o)))),
    h('button', { class: 'btn', onclick: run(async ev => { if (ans.includes(null) && !confirm('في أسئلة لسه ما اتجاوبتش. تبعت برضه؟')) return; const r = await api.submitExam(e.id, ans.map(a => a == null ? -1 : a)); modal([h('h2', {}, 'نتيجتك'), h('div', { class: 'name', style: 'text-align:center' }, r.score + ' / ' + r.max), h('button', { class: 'btn', onclick: () => { closeModal(); student(); } }, 'تمام')]); }) }, 'إرسال الإجابات')]);
}
async function sResults() { const r = await api.myResults(); return r.length ? h('div', { class: 'card' }, r.map(x => h('div', { class: 'row' }, h('b', { style: 'flex:1' }, x.title), h('span', { class: 'chip' }, x.score + ' / ' + x.max), x.note && h('span', { class: 'mut' }, x.note), h('span', { class: 'mut' }, fmtD(x.created_at))))) : h('div', { class: 'note' }, 'مفيش نتايج لسه.'); }
async function sNotifs() {
  const n = await api.notifications();
  try { if (n[0]) localStorage.setItem('seenNotif', n[0].id); } catch (e) { }
  if (!n.length) return h('div', { class: 'note' }, 'مفيش إشعارات.');
  return h('div', { class: 'pn-list' }, n.map((x, i) => h('div', { class: 'pn', style: 'animation-delay:' + Math.min(i * 70, 420) + 'ms' },
    h('div', { class: 'pn-ic' }, ic('bell', 18)),
    h('div', { class: 'pn-bd' },
      h('div', { class: 'pn-hd' }, h('span', { class: 'pn-app' }, 'Captain Abdelnaser Talaat Abdelnaser'), h('span', { class: 'pn-t' }, fmtNT(x.created_at))),
      h('div', { class: 'pn-tt' }, x.title),
      h('div', { class: 'pn-tx' }, x.body)))));
}
async function sSupport() {
  const ts = await api.tickets(), s = h('input', { placeholder: 'العنوان' }), m = h('textarea', { placeholder: 'اكتب مشكلتك' });
  return h('div', {}, h('div', { class: 'card' }, field('العنوان', s), field('الرسالة', m), h('button', { class: 'btn sm', style: 'margin-top:10px', onclick: run(async () => { if (!s.value.trim() || !m.value.trim()) return toast('املا الخانتين'); await api.newTicket(s.value.trim(), m.value.trim(), user.id); toast('اتبعتت'); student(); }) }, 'إرسال')),
    ts.map(t => h('div', { class: 'card', style: 'margin-top:10px' }, h('b', {}, t.subject), h('div', {}, t.message), t.reply ? h('div', { class: 'note' }, ic('msg', 16), ' ' + t.reply) : h('div', { class: 'mut' }, 'مستني الرد'))));
}
function resizeImage(file, max = 256) { return new Promise((res, rej) => { if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return rej(new Error('الصورة لازم jpg أو png')); const img = new Image(), u = URL.createObjectURL(file); img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); let q = .85, d = c.toDataURL('image/jpeg', q); while (d.length > 55000 && q > .3) { q -= .1; d = c.toDataURL('image/jpeg', q); } res(d); }; img.onerror = () => rej(new Error('مقدرناش نقرأ الصورة')); img.src = u; }); }
function profileView(staff) {
  let av = user.avatar || null; const nm = h('input', { value: user.full_name }), em = h('input', { type: 'email', value: user.email || '', placeholder: 'اختياري', autocomplete: 'email' }), pre = h('div', {}, avatar({ ...user, avatar: av }, true));
  const file = h('input', { type: 'file', accept: 'image/*', class: 'hidden', onchange: run(async () => { if (file.files[0]) { av = await resizeImage(file.files[0]); pre.replaceChildren(avatar({ ...user, avatar: av }, true)); } }) });
  const p1 = h('input', { type: 'password', placeholder: 'كلمة سر جديدة (٨+)', autocomplete: 'new-password' });
  return h('div', { class: 'card' }, h('div', { class: 'row' }, pre, h('button', { class: 'btn sec sm', onclick: () => file.click() }, 'غيّر الصورة'), av && h('button', { class: 'btn sm bad', onclick: () => { av = null; pre.replaceChildren(avatar({ ...user, avatar: null }, true)); } }, 'شيل الصورة'), file),
    field('الاسم', nm), field('الإيميل', em), field('رقم التليفون', h('input', { value: user.phone, disabled: true, style: 'direction:ltr' })),
    h('button', { class: 'btn', style: 'margin-top:12px', onclick: run(async () => { await api.updateProfile(nm.value, em.value, av); user = await api.me(); toast('اتحفظ'); }) }, 'حفظ'),
    h('hr', { style: 'border-color:rgba(255,255,255,.1);margin:18px 0' }), field('تغيير كلمة السر', p1),
    h('button', { class: 'btn sec sm', style: 'margin-top:10px', onclick: run(async () => { if (p1.value.length < 8) return toast('٨ حروف على الأقل'); await api.changePassword(p1.value); p1.value = ''; toast('اتغيرت'); }) }, 'تغيير'));
}

// ---------- admin ----------
async function admin() {
  if (!user) return go('login'); if (!isStaff(user)) return go('app');
  const owner = user.role === 'owner';
  const tabs = [['lib', 'المكتبة'], ['pend', 'طلبات جديدة'], ['studs', 'الطلاب'], ['courses', 'الكورسات'], ['send', 'إرسال'], ['exams', 'الاختبارات'], ['res', 'النتايج'], ['xl', 'Excel'], ['tix', 'الدعم'], ['bot', 'المساعد الذكي'], ['team', 'الفريق'], ['me', 'حسابي']];
  view = tabs.some(t => t[0] === view) ? view : 'lib';
  const body = h('div', {});
  const draw = async () => { body.replaceChildren(h('div', { class: 'loader' })); try { const c = await ({ lib: aLib, pend: aPend, studs: aStuds, courses: aCourses, send: aSend, exams: aExams, res: aRes, xl: aXl, tix: aTix, bot: aBot, team: () => aTeam(owner), me: () => aMe(owner) })[view](); body.replaceChildren(...(Array.isArray(c) ? c.flat(Infinity) : [c])); tilt(body); } catch (e) { body.replaceChildren(h('div', { class: 'note' }, 'خطأ: ' + e.message)); } };
  window._redraw = draw;
  mount(h('div', { class: 'wrap' }, sideNav(tabs, () => draw()), body), foot()); draw();
}
const redraw = () => window._redraw && window._redraw();
async function aPend() {
  const ps = await api.pending(); if (!ps.length) return h('div', { class: 'note' }, 'مفيش طلبات جديدة.');
  return h('div', {}, h('div', { class: 'note' }, 'راجع الاسم والرقم قبل الموافقة. الطلاب اللي في كشف الأسماء متعلمين بـ "في كشف الأسماء".'),
    ps.map(p => h('div', { class: 'card', style: 'margin-bottom:10px' }, h('div', { class: 'row' }, h('b', {}, p.full_name), h('span', { style: 'direction:ltr' }, p.phone), badge(p.status), p.on_roster && h('span', { class: 'chip' }, 'في كشف الأسماء')),
      h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: run(async () => { await api.decide(p.id, 'active'); toast('تم التفعيل'); redraw(); }) }, 'موافقة'), h('button', { class: 'btn sm bad', onclick: run(async () => { await api.decide(p.id, 'rejected'); redraw(); }) }, 'رفض')))));
}
async function aStuds() {
  const ss = await api.students(), q = h('input', { placeholder: 'ابحث بالاسم أو الرقم' }), list = h('div', {});
  const paint = () => { const t = q.value.trim(); list.replaceChildren(...ss.filter(s => !t || (s.full_name + s.phone).includes(t)).map(s => h('div', { class: 'row' }, avatar(s), h('div', { style: 'flex:1;min-width:140px' }, h('b', {}, s.full_name), h('div', { class: 'mut', style: 'direction:ltr;text-align:right' }, s.phone)), badge(s.status), h('span', { class: 'chip' }, s.year ? LY[s.year - 1] : 'بدون فرقة'),
    h('button', { class: 'btn sm sec', onclick: () => studentModal(s) }, 'إدارة')))); }; q.oninput = paint; paint();
  return h('div', { class: 'card' }, q, h('div', { class: 'mut', style: 'margin:6px 0' }, ss.length + ' طالب'), list);
}
async function studentModal(s) {
  const [cs, mine] = await Promise.all([api.courses(), api.studentCourses(s.id)]), on = new Set(mine);
  const t = h('input', { placeholder: 'عنوان الإشعار' }), b = h('textarea', { placeholder: 'نص الإشعار' });
  modal([h('div', { class: 'row' }, avatar(s, true), h('div', {}, h('h2', {}, s.full_name), h('div', { style: 'direction:ltr' }, s.phone), s.email && h('div', { class: 'mut' }, s.email), badge(s.status))),
    h('div', { class: 'row' }, h('b', {}, 'الفرقة:'), (() => { const sel = h('select', { style: 'width:auto' }, h('option', { value: '' }, 'مش محددة (بيشوف كل الفرق)'), LY.map((l, i) => h('option', { value: i + 1 }, l))); sel.value = s.year || ''; sel.onchange = run(async () => { await api.setStudentYear(s.id, sel.value ? +sel.value : null); s.year = sel.value ? +sel.value : null; toast('اتحدّثت الفرقة'); }); return sel; })()),
    h('div', { class: 'row' }, s.status === 'active' ? h('button', { class: 'btn sm bad', onclick: run(async () => { await api.decide(s.id, 'blocked'); closeModal(); toast('اتقفل'); redraw(); }) }, 'قفل الحساب') : h('button', { class: 'btn sm', onclick: run(async () => { await api.decide(s.id, 'active'); closeModal(); toast('اتفتح'); redraw(); }) }, 'فتح / تفعيل الحساب')),
    h('h3', {}, 'الكورسات الظاهرة للطالب'), h('div', { class: 'mut' }, 'الكورسات المتعلّمة "مختارين" بس هي اللي بتتحدد هنا. كورسات "للكل" ظاهرة دايمًا.'),
    cs.map(c => h('label', { style: 'display:flex;gap:8px;align-items:center' }, h('input', { type: 'checkbox', style: 'width:auto', checked: on.has(c.id), onchange: run(async ev => { await api.setStudentCourse(s.id, c.id, ev.target.checked); }) }), c.title, c.visibility === 'all' ? h('span', { class: 'chip' }, 'للكل') : h('span', { class: 'chip' }, 'مختارين'))),
    h('h3', {}, 'إشعار للطالب ده'), t, b, h('button', { class: 'btn sm', style: 'margin-top:8px', onclick: run(async () => { if (!t.value.trim()) return toast('اكتب عنوان'); await api.notify(s.id, t.value.trim(), b.value.trim()); toast('اتبعت'); }) }, 'إرسال'),
    h('div', {}, h('button', { class: 'btn sec sm', style: 'margin-top:14px', onclick: closeModal }, 'إغلاق'))]);
}
async function aCourses() {
  const cs = await api.courses(), t = h('input', { placeholder: 'اسم الكورس' }), d = h('input', { placeholder: 'وصف قصير' }), v = h('select', {}, h('option', { value: 'all' }, 'ظاهر لكل الطلاب'), h('option', { value: 'selected' }, 'ظاهر لطلاب مختارين بس'));
  return h('div', {}, h('div', { class: 'card' }, h('h3', {}, 'كورس جديد'), t, d, v, h('button', { class: 'btn sm', style: 'margin-top:10px', onclick: run(async () => { if (!t.value.trim()) return toast('اكتب الاسم'); await api.addCourse(t.value.trim(), d.value.trim(), v.value); redraw(); }) }, 'إضافة')),
    cs.map(c => h('div', { class: 'card', style: 'margin-top:10px' }, h('div', { class: 'row' }, h('b', { style: 'flex:1' }, c.title), h('span', { class: 'chip' }, c.visibility === 'all' ? 'للكل' : 'مختارين'),
      h('button', { class: 'btn sm sec', onclick: run(async () => { await api.updateCourse(c.id, { visibility: c.visibility === 'all' ? 'selected' : 'all' }); redraw(); }) }, 'غيّر الظهور'), h('button', { class: 'btn sm bad', onclick: run(async () => { if (confirm('حذف الكورس ومحتواه؟')) { await api.delCourse(c.id); redraw(); } }) }, 'حذف')),
      h('button', { class: 'btn sm', onclick: run(async () => lessonsModal(c)) }, 'المحتوى'))));
}
async function lessonsModal(c) {
  const ls = await api.lessons(c.id), t = h('input', { placeholder: 'عنوان الدرس' }), u = h('input', { placeholder: 'https://… (يوتيوب أو درايف أو PDF)', style: 'direction:ltr' }), k = h('select', {}, h('option', { value: 'video' }, 'فيديو'), h('option', { value: 'pdf' }, 'PDF / ملف'));
  modal([h('h2', {}, c.title), h('div', { class: 'note' }, 'المنصة بتخزّن لينكات بس. الخصوصية بتعتمد على مكان الرفع (مثلًا فيديو يوتيوب "غير مدرج" أو ملف درايف مشارك بالرابط).'), ls.map(l => h('div', { class: 'row' }, h('span', { style: 'flex:1' }, l.title), h('button', { class: 'btn sm bad', onclick: run(async () => { await api.delLesson(l.id); closeModal(); lessonsModal(c); }) }, 'حذف'))),
    h('h3', {}, 'إضافة'), t, u, k, h('button', { class: 'btn sm', style: 'margin-top:8px', onclick: run(async () => { if (!t.value.trim() || !goodUrl(u.value.trim())) return toast('العنوان والرابط (https) مطلوبين'); await api.addLesson(c.id, t.value.trim(), k.value, u.value.trim()); closeModal(); lessonsModal(c); }) }, 'إضافة'), h('button', { class: 'btn sec sm', onclick: closeModal }, 'إغلاق')]);
}
async function aSend() {
  const ss = (await api.students()).filter(s => s.status === 'active'), to = h('select', {}, h('option', { value: '' }, 'كل الطلاب المفعّلين'), ss.map(s => h('option', { value: s.id }, s.full_name + ' ' + s.phone)));
  const t = h('input', { placeholder: 'العنوان' }), u = h('input', { placeholder: 'https://…', style: 'direction:ltr' }), k = h('select', {}, h('option', { value: 'link' }, 'رابط'), h('option', { value: 'pdf' }, 'ملف PDF'), h('option', { value: 'video' }, 'فيديو')), n = h('input', { placeholder: 'ملاحظة (اختياري)' });
  const nt = h('input', { placeholder: 'عنوان الإشعار' }), nb = h('textarea', { placeholder: 'نص الإشعار' }), nto = h('select', {}, h('option', { value: '' }, 'للكل'), ss.map(s => h('option', { value: s.id }, s.full_name)));
  return h('div', { class: 'grid' }, h('div', { class: 'card' }, h('h3', {}, 'ابعت ملف أو رابط'), field('إلى', to), field('العنوان', t), field('الرابط', u), field('النوع', k), field('ملاحظة', n), h('button', { class: 'btn sm', style: 'margin-top:10px', onclick: run(async () => { if (!t.value.trim() || !goodUrl(u.value.trim())) return toast('العنوان ورابط https مطلوبين'); const c = await api.sendItem(to.value || null, t.value.trim(), k.value, u.value.trim(), n.value.trim()); toast('اتبعت لـ ' + c + ' طالب'); t.value = u.value = n.value = ''; }) }, 'إرسال')),
    h('div', { class: 'card' }, h('h3', {}, 'إشعار'), field('إلى', nto), field('العنوان', nt), field('النص', nb), h('button', { class: 'btn sm', style: 'margin-top:10px', onclick: run(async () => { if (!nt.value.trim()) return toast('اكتب عنوان'); await api.notify(nto.value || null, nt.value.trim(), nb.value.trim()); toast('اتبعت'); nt.value = nb.value = ''; }) }, 'إرسال')));
}
// Admin assistant: sends only the owner's typed text to the AI (never student data). Anything that publishes or sends needs the owner's confirmation.
async function aBot() {
  const hist = [], log = h('div', { class: 'botl', style: 'max-height:55vh;min-height:220px' }), inp = h('textarea', { placeholder: 'اكتب أمر: اعمل اختبار عن … / اعمل إشعار لكل الطلاب … / لخّصلي النص ده …', rows: 3 });
  const say = (t, me) => { const d = h('div', { class: 'bm ' + (me ? 'me' : '') }, t); log.append(d); log.scrollTop = 1e6; return d; };
  const preview = a => {
    const c = h('div', { class: 'card', style: 'margin:6px 0' }); let done = false;
    const ok = (label, fn) => h('button', { class: 'btn sm', onclick: async ev => { if (done) return; done = true; ev.target.disabled = true; try { await fn(); say('تم ✅ ' + label); } catch (e) { done = false; ev.target.disabled = false; toast(e.message); } } }, 'تأكيد ونشر');
    const no = h('button', { class: 'btn sm sec', onclick: () => { done = true; c.remove(); say('اتلغى.'); } }, 'إلغاء');
    if (a.type === 'notify') { c.append(h('h3', {}, 'معاينة إشعار لكل الطلاب'), h('b', {}, a.title), h('div', { class: 'mut' }, a.body), h('div', { class: 'row' }, ok('الإشعار اتبعت لكل الطلاب', () => api.notify(null, String(a.title).slice(0, 120), String(a.body || '').slice(0, 500))), no)); }
    else if (a.type === 'exam' && Array.isArray(a.questions) && a.questions.length && a.questions.every(q => q && q.q && Array.isArray(q.o) && q.o.length === 4 && [0, 1, 2, 3].includes(+q.c))) {
      c.append(h('h3', {}, 'معاينة اختبار (هيتنشر لكل الطلاب)'), h('b', {}, a.title), ...a.questions.map((q, i) => h('div', { class: 'q' }, h('b', {}, (i + 1) + '. ' + q.q), ...q.o.map((o, j) => h('div', { class: 'mut' }, (j === +q.c ? '✓ ' : '• ') + o)))), h('div', { class: 'row' }, ok('الاختبار اتنشر', () => api.addExam(String(a.title).slice(0, 120), null, a.questions.map(q => ({ q: String(q.q), o: q.o.map(String) })), a.questions.map(q => +q.c))), no));
    } else return say('مقدرتش أجهز الاختبار بشكل سليم، جرب تاني.');
    log.append(c); log.scrollTop = 1e6;
  };
  const send = run(async () => { const t = inp.value.trim(); if (!t) return; inp.value = ''; say(t, true); hist.push({ role: 'user', text: t }); const w = say('بفكر…'); try { const r = await api.askBot(hist); w.remove(); hist.push({ role: 'model', text: r.reply }); say(r.reply); if (r.action) preview(r.action); } catch (e) { w.remove(); say('⚠️ ' + e.message); } });
  say('أهلاً يا كابتن. اطلب مني تلخيص، اختبار، أو إشعار. أي حاجة هتتنشر هعرضهالك الأول وتأكدها انت. متكتبش بيانات طلاب هنا.');
  return h('div', { class: 'card' }, h('h3', {}, 'المساعد الذكي'), log, inp, h('button', { class: 'btn sm', style: 'margin-top:8px', onclick: send }, 'إرسال'));
}

async function aExams() {
  const ex = await api.adminExams(), cs = await api.courses(); const t = h('input', { placeholder: 'عنوان الاختبار' }), cc = h('select', {}, h('option', { value: '' }, 'مش مربوط بكورس'), cs.map(c => h('option', { value: c.id }, c.title))), qs = [], box = h('div', {});
  const addQ = () => { const q = { q: h('input', { placeholder: 'نص السؤال' }), o: [0, 1, 2, 3].map(i => h('input', { placeholder: 'اختيار ' + (i + 1) })), c: h('select', {}, [0, 1, 2, 3].map(i => h('option', { value: i }, 'الإجابة الصح: ' + (i + 1)))) }; qs.push(q); box.append(h('div', { class: 'q' }, q.q, q.o, q.c)); }; addQ();
  return h('div', {}, h('div', { class: 'card' }, h('h3', {}, 'اختبار جديد'), t, cc, box, h('div', { class: 'row' }, h('button', { class: 'btn sec sm', onclick: addQ }, '+ سؤال'), h('button', { class: 'btn sm', onclick: run(async () => { const Q = qs.filter(q => q.q.value.trim() && q.o.every(o => o.value.trim())); if (!t.value.trim() || !Q.length) return toast('العنوان وسؤال كامل على الأقل'); await api.addExam(t.value.trim(), cc.value ? +cc.value : null, Q.map(q => ({ q: q.q.value.trim(), o: q.o.map(o => o.value.trim()) })), Q.map(q => +q.c.value)); toast('اتنشر'); redraw(); }) }, 'نشر'))),
    h('div', { class: 'note' }, 'التصحيح بيحصل على السيرفر والطالب مبيشوفش الإجابات الصح. النتيجة بتنزل لحسابه تلقائي.'),
    ex.map(e => h('div', { class: 'row' }, h('b', { style: 'flex:1' }, e.title), h('span', { class: 'mut' }, e.questions.length + ' سؤال'), h('button', { class: 'btn sm bad', onclick: run(async () => { if (confirm('حذف الاختبار؟')) { await api.delExam(e.id); redraw(); } }) }, 'حذف'))));
}
async function aRes() {
  const [rs, ss] = await Promise.all([api.results(), api.students()]), nm = Object.fromEntries(ss.map(s => [s.phone, s.full_name]));
  const to = h('select', {}, ss.map(s => h('option', { value: s.phone }, s.full_name + ' ' + s.phone))), t = h('input', { placeholder: 'اسم الاختبار' }), sc = h('input', { type: 'number', placeholder: 'الدرجة' }), mx = h('input', { type: 'number', placeholder: 'من' }), nt = h('input', { placeholder: 'ملاحظة' });
  return h('div', {}, h('div', { class: 'card' }, h('h3', {}, 'إضافة نتيجة وإرسالها'), field('الطالب', to), t, sc, mx, nt, h('button', { class: 'btn sm', style: 'margin-top:10px', onclick: run(async () => { if (!t.value.trim() || sc.value === '' || !(+mx.value > 0)) return toast('املا الخانات'); await api.addResult({ phone: to.value, title: t.value.trim(), score: +sc.value, max: +mx.value, note: nt.value.trim() || null, published: true }); const s = ss.find(x => x.phone === to.value); if (s) await api.notify(s.id, 'نتيجة جديدة', t.value.trim() + ': ' + sc.value + '/' + mx.value); toast('اتبعتت'); redraw(); }) }, 'حفظ وإرسال')),
    h('div', { class: 'card', style: 'margin-top:10px' }, rs.map(r => h('div', { class: 'row' }, h('b', { style: 'flex:1' }, (nm[r.phone] || r.phone) + ' - ' + r.title), h('span', { class: 'chip' }, r.score + '/' + r.max), h('button', { class: 'btn sm bad', onclick: run(async () => { await api.delResult(r.id); redraw(); }) }, 'حذف')))));
}
const loadXlsx = () => window.XLSX ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'vendor/xlsx.mini.min.js'; s.onload = res; s.onerror = () => rej(new Error('تعذر تحميل مكتبة Excel')); document.head.append(s); });
function sheet(file) { return loadXlsx().then(() => new Promise((res, rej) => { const r = new FileReader(); r.onerror = () => rej(new Error('مقدرناش نقرأ الملف')); r.onload = () => { try { const wb = XLSX.read(r.result, { type: 'array' }); res(wb); } catch (e) { rej(new Error('الملف مش Excel سليم')); } }; r.readAsArrayBuffer(file); })); }
const pick = (row, ...keys) => { for (const k of Object.keys(row)) if (keys.includes(k.trim().toLowerCase())) return row[k]; return ''; };
async function aXl() {
  const f1 = h('input', { type: 'file', accept: '.xlsx,.xls,.csv' }), f2 = h('input', { type: 'file', accept: '.xlsx,.xls,.csv' }), out = h('div', { class: 'mut' });
  return h('div', { class: 'grid' },
    h('div', { class: 'card' }, h('h3', {}, 'رفع أسماء الطلاب'), h('div', { class: 'note' }, 'عمودين: phone (أو التليفون) و name (أو الاسم). الأرقام بتتحوّل لصيغة +20 تلقائيًا. اللي في الكشف بيظهر عليه علامة "في كشف الأسماء" وقت الموافقة.'), f1, h('button', { class: 'btn sm', style: 'margin-top:10px', onclick: run(async () => { if (!f1.files[0]) return toast('اختار ملف'); const wb = await sheet(f1.files[0]), rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' }); const data = rows.map(r => ({ phone: normPhone(pick(r, 'phone', 'التليفون', 'الموبايل', 'رقم التليفون')), full_name: String(pick(r, 'name', 'الاسم', 'full_name')).trim() })).filter(r => /^\+[0-9]{8,15}$/.test(r.phone) && r.full_name); await api.importRoster(data.map(r => ({ phone: r.phone, full_name: r.full_name }))); toast('اتضاف ' + data.length + ' من ' + rows.length); }) }, 'رفع')),
    h('div', { class: 'card' }, h('h3', {}, 'رفع النتايج'), h('div', { class: 'note' }, 'أعمدة: phone, title (اسم الاختبار), score, max, note (اختياري). النتيجة بتتربط بحساب الطالب بالرقم.'), f2, h('button', { class: 'btn sm', style: 'margin-top:10px', onclick: run(async () => { if (!f2.files[0]) return toast('اختار ملف'); const wb = await sheet(f2.files[0]), rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' }); const data = rows.map(r => ({ phone: normPhone(pick(r, 'phone', 'التليفون', 'الموبايل')), title: String(pick(r, 'title', 'الاختبار', 'العنوان')).trim(), score: Number(pick(r, 'score', 'الدرجة')), max: Number(pick(r, 'max', 'من', 'الدرجة الكلية')), note: String(pick(r, 'note', 'ملاحظة')).trim() || null, published: true })).filter(r => /^\+[0-9]{8,15}$/.test(r.phone) && r.title && isFinite(r.score) && r.max > 0); await api.importResults(data); toast('اتضاف ' + data.length + ' من ' + rows.length); }) }, 'رفع')),
    h('div', { class: 'card' }, h('h3', {}, 'تصدير Excel'), h('p', { class: 'mut' }, 'ملف واحد فيه شيتين: الطلاب والنتايج.'), h('button', { class: 'btn', onclick: run(async () => { await loadXlsx(); const [ss, rs] = await Promise.all([api.students(), api.results()]); const nm = Object.fromEntries(ss.map(s => [s.phone, s.full_name])); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(ss.map(s => ({ phone: s.phone, name: s.full_name, email: s.email || '', status: ST[s.status] || s.status }))), 'Students'); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rs.map(r => ({ phone: r.phone, name: nm[r.phone] || '', title: r.title, score: r.score, max: r.max, note: r.note || '' }))), 'Results'); XLSX.writeFile(wb, 'platform-export.xlsx'); }) }, 'تنزيل')), out);
}
async function aTix() { const ts = await api.tickets(); return ts.length ? h('div', {}, ts.map(t => { const r = h('input', { placeholder: 'ردك', value: t.reply || '' }); return h('div', { class: 'card', style: 'margin-bottom:10px' }, h('b', {}, t.subject), h('div', {}, t.message), r, h('button', { class: 'btn sm', style: 'margin-top:8px', onclick: run(async () => { await api.reply(t.id, r.value.trim()); redraw(); }) }, 'رد')); })) : h('div', { class: 'note' }, 'مفيش رسايل دعم.'); }
async function aTeam(owner) {
  const st = await api.staff(), p = h('input', { placeholder: 'رقم الطالب المفعّل (01…)', style: 'direction:ltr' });
  return h('div', { class: 'card' }, st.map(s => h('div', { class: 'row' }, h('b', { style: 'flex:1' }, s.full_name), h('span', { class: 'chip' }, s.role === 'owner' ? 'مالك' : 'مشرف'), owner && s.role === 'admin' && h('button', { class: 'btn sm bad', onclick: run(async () => { await api.setRole(s.phone, 'student'); redraw(); }) }, 'إزالة'))),
    owner ? [h('h3', {}, 'إضافة مشرف'), h('div', { class: 'mut' }, 'الشخص لازم يكون مسجّل ومتفعّل كطالب الأول.'), p, h('button', { class: 'btn sm', style: 'margin-top:8px', onclick: run(async () => { await api.setRole(p.value, 'admin'); toast('اتضاف'); redraw(); }) }, 'ترقية لمشرف')] : h('div', { class: 'mut' }, 'إدارة المشرفين للمالك بس.'));
}
function aMe(owner) {
  const ph = h('input', { placeholder: 'رقم جديد (01…)', style: 'direction:ltr' });
  return h('div', {}, profileView(true), owner && h('div', { class: 'card', style: 'margin-top:12px' }, h('h3', {}, 'تغيير رقم الدخول'), ph, h('button', { class: 'btn sec sm', style: 'margin-top:8px', onclick: run(async () => { if (!confirm('هتدخل بالرقم الجديد من دلوقتي. متأكد؟')) return; await api.changePhone(ph.value); await api.signOut(); user = null; toast('ادخل بالرقم الجديد'); go('login'); }) }, 'تغيير')));
}


// ---------- PWA: service worker + install banner ----------
let deferred = null; const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
async function installApp() { if (!deferred) return false; deferred.prompt(); const r = await deferred.userChoice.catch(() => ({})); deferred = null; document.querySelector('.ibar')?.remove(); return r.outcome === 'accepted'; }
function installBanner() {
  if (standalone() || document.querySelector('.ibar')) return;
  const t = +store.get('inst_no') || 0; if (Date.now() - t < 7 * 864e5) return;
  const close = () => { store.set('inst_no', Date.now()); bar.remove(); };
  const bar = h('div', { class: 'ibar' }, h('img', { src: 'icons/icon-192.png', alt: '', width: 44, height: 44 }),
    h('div', { class: 'it' }, h('b', {}, 'ثبّت تطبيق الكابتن'), h('span', {}, ios && !deferred ? 'اضغط زرار المشاركة ثم "إضافة إلى الشاشة الرئيسية"' : 'افتحه من شاشة موبايلك أو الكمبيوتر بدون متصفح')),
    !ios || deferred ? h('button', { class: 'btn sm', onclick: run(async () => { await installApp(); }) }, ic('arrow', 16), 'تثبيت') : null,
    h('button', { class: 'dx', 'aria-label': 'close', onclick: close }, ic('x', 18)));
  document.body.append(bar);
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; setTimeout(installBanner, 2500); });
addEventListener('appinstalled', () => { deferred = null; document.querySelector('.ibar')?.remove(); });
if (ios) addEventListener('load', () => setTimeout(installBanner, 4000), { once: true });
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }), { once: true });


// ---------- library (year -> term -> subject -> section) ----------
const LY = ['الفرقة الأولى', 'الفرقة التانية', 'الفرقة التالتة', 'الفرقة الرابعة'];
const LT = ['الترم الأول', 'الترم الثاني'];
const LS = [['summary', 'تلخيصات', 'file'], ['sheet', 'شيتات', 'sheet'], ['exam', 'امتحانات', 'edit'], ['lesson', 'دروس', 'play']];
const secName = k => (LS.find(x => x[0] === k) || [, 'ملفات'])[1];
const secIcon = k => (LS.find(x => x[0] === k) || [, '', 'file'])[2];
const kindName = k => ({ pdf: 'PDF', image: 'صورة', video: 'فيديو', audio: 'صوت', doc: 'مستند', link: 'رابط' })[k] || 'ملف';
const fmtSize = b => !b ? '' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' ميجا' : Math.max(1, Math.round(b / 1024)) + ' كيلو';
const extOf = n => { const m = /(\.[a-z0-9]{2,5})$/i.exec(n || ''); return m ? m[1].toLowerCase() : ''; };
const kindOfFile = f => { const t = (f.type || '') + ' ' + extOf(f.name); if (/pdf/i.test(t)) return 'pdf'; if (/image/i.test(t)) return 'image'; if (/video/i.test(t)) return 'video'; if (/audio/i.test(t)) return 'audio'; if (/\.(docx?|pptx?|xlsx?)$/i.test(t)) return 'doc'; return 'pdf'; };

async function openLib(it, btn) {
  const was = btn ? btn.textContent : '';
  const back = () => { if (btn) { btn.disabled = false; btn.textContent = was; } };
  try {
    if (!it.url && it.storage_path) {
      if (btn) { btn.disabled = true; btn.textContent = 'بنجهز اللينك…'; }
      const name = (it.title || 'file').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) + (it.kind === 'pdf' ? '.pdf' : '');
      const dl = await api.signed(it.storage_path, 120, name);
      const a = h('a', { href: dl, download: name }); document.body.append(a); a.click(); a.remove();
      toast('بدأ التحميل');
      back();
      return;
    }
    let u = it.url || null;
    if (!u) { if (btn) { btn.disabled = true; btn.textContent = 'بنجهز…'; } u = await api.signed(it.storage_path); }
    const emb = toEmbed(u);
    if (it.kind === 'image') {
      modal([h('h2', {}, it.title), h('img', { src: u, loading: 'lazy', style: 'max-width:100%;border-radius:14px' }), h('div', { class: 'row' }, h('a', { class: 'btn sm sec', href: u, target: '_blank', rel: 'noopener' }, ic('file', 16), 'تحميل'), h('button', { class: 'btn sec sm', onclick: closeModal }, 'إغلاق'))]);
    } else if (emb && (emb.t === 'v' || emb.t === 'a')) {
      modal([h('h2', {}, it.title), emb.t === 'v' ? h('video', { class: 'frame', src: emb.src, controls: true, playsinline: true, preload: 'metadata' }) : h('audio', { src: emb.src, controls: true, style: 'width:100%' }), h('button', { class: 'btn sec sm', style: 'margin-top:10px', onclick: closeModal }, 'إغلاق')]);
    } else {
      const a = h('a', { href: u, target: '_blank', rel: 'noopener' }); document.body.append(a); a.click(); a.remove();
    }
    back();
  } catch (e) { back(); fail(e); }
}

async function sLibrary() {
  const tree = await api.tree();
  const st = { y: (user && user.year) || null, t: null, s: null }; const fy = (user && user.year) || null;
  const root = h('div', {});
  const nameOf = sid => (tree.find(r => r.subject_id === sid) || {}).name || '';
  const subjIds = (y, t) => [...new Set(tree.filter(r => r.year === y && r.term === t).map(r => r.subject_id))];
  const total = (y, t, sid) => tree.filter(r => (y == null || r.year === y) && (t == null || r.term === t) && (sid == null || r.subject_id === sid)).reduce((a, r) => a + (+r.n || 0), 0);
  const count = (sid, sec) => tree.filter(r => r.subject_id === sid && (!sec || r.section === sec)).reduce((a, r) => a + (+r.n || 0), 0);

  const crumb = () => {
    const bits = [h('button', { class: 'cb', onclick: () => { st.y = fy; st.t = st.s = null; paint(); } }, 'المكتبة')];
    if (st.y && !fy) bits.push(h('span', { class: 'csep' }, '‹'), h('button', { class: 'cb', onclick: () => { st.t = st.s = null; paint(); } }, LY[st.y - 1]));
    if (st.t) bits.push(h('span', { class: 'csep' }, '‹'), h('button', { class: 'cb', onclick: () => { st.s = null; paint(); } }, LT[st.t - 1]));
    if (st.s) bits.push(h('span', { class: 'csep' }, '‹'), h('span', { class: 'cb on' }, nameOf(st.s)));
    return h('div', { class: 'crumbs' }, ...bits);
  };
  const pickCard = (label, sub, n, fn, o) => { o = o || {}; return h('div', { class: 'hcard', style: 'animation-delay:' + ((o.i || 0) * 55) + 'ms', role: 'button', tabindex: 0, onclick: fn, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') fn(); } },
    o.num ? h('div', { class: 'num' }, o.num) : h('div', { class: 'orb' }, ic(o.icon || 'book', 24)),
    h('div', { class: 'ht' }, label), h('div', { class: 'hs' }, sub),
    h('span', { class: 'hn' }, n ? n + ' ملف' : 'لسه فاضية'),
    h('span', { class: 'go' }, ic('arrow', 18))); };
  const itemRow = it => h('div', { class: 'lesson' }, h('span', {}, ic(it.kind === 'video' ? 'play' : it.kind === 'image' ? 'eye' : 'file', 20)),
    h('div', { style: 'flex:1;min-width:0' }, h('b', { class: 'lrow-t' }, it.title), h('div', { class: 'mut', style: 'font-size:12px' }, [kindName(it.kind), fmtSize(it.size_bytes), fmtDate(it.created_at)].filter(Boolean).join(' • ')), it.note ? h('div', { class: 'mut', style: 'font-size:12px' }, it.note) : null),
    h('button', { class: 'btn sm', onclick: ev => openLib(it, ev.currentTarget) }, 'افتح'));
  const fmtDate = d => d ? new Date(d).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }) : '';

  async function ui() {
    if (!st.y) {
      return [h('h2', { class: 'libh' }, ic('book', 22), ' المكتبة'), h('p', { class: 'mut', style: 'margin-top:-6px' }, 'كل التلخيصات والشيتات والامتحانات في مكان واحد، مرتبة بالفرقة والترم والمادة.'),
        h('div', { class: 'hub' }, LY.map((l, i) => pickCard(l, 'الترم الأول والتاني', total(i + 1, null, null), () => { st.y = i + 1; paint(); }, { num: ['١', '٢', '٣', '٤'][i], i })))];
    }
    if (!st.t) return [crumb(), h('div', { class: 'hub two' }, LT.map((l, i) => pickCard(l, LY[st.y - 1], total(st.y, i + 1, null), () => { st.t = i + 1; paint(); }, { icon: 'cal', i })))];
    if (!st.s) {
      const ids = subjIds(st.y, st.t);
      if (!ids.length) return [crumb(), h('div', { class: 'note' }, 'مفيش مواد في الترم ده لسه.')];
      return [crumb(), h('div', { class: 'hub' }, ids.map((id, i) => pickCard(nameOf(id), LS.map(x => (count(id, x[0]) ? x[1] : null)).filter(Boolean).join(' • ') || 'لسه فاضية', count(id, null), () => { st.s = id; paint(); }, { icon: 'book', i })))];
    }
    const items = await api.libItems(st.s);
    const cov = await api.covers(items.filter(x => x.cover_path).map(x => x.cover_path));
    const card = it => h('div', { class: 'bcard' },
      h('div', { class: 'bcov' }, it.cover_path && cov[it.cover_path] ? h('img', { src: cov[it.cover_path], loading: 'lazy', alt: it.title }) : h('div', { class: 'bcph' }, ic('book', 30), h('span', {}, kindName(it.kind)))),
      h('div', { class: 'bbody' },
        h('b', { class: 'btitle' }, it.title),
        h('div', { class: 'bmeta' }, [LY[(st.y || 1) - 1], LT[(st.t || 1) - 1], nameOf(st.s)].filter(Boolean).join(' • ')),
        h('div', { class: 'bmeta' }, [secName(it.section), it.pages ? it.pages + ' صفحة' : null, fmtSize(it.size_bytes)].filter(Boolean).join(' • ')),
        it.note ? h('div', { class: 'bmeta' }, it.note) : null,
        (it.url || it.storage_path)
          ? h('button', { class: 'btn sm bbtn', onclick: ev => openLib(it, ev.currentTarget) }, ic('file', 15), it.url ? (/t\.me\//.test(it.url) ? (/\?start=/.test(it.url) ? 'استلم الملف على تيليجرام' : 'افتح على تليجرام') : 'افتح الرابط') : 'تحميل')
          : h('button', { class: 'btn sm sec bbtn', disabled: true, title: 'الرابط لسه مش متاح' }, ic('clock', 15), 'الرابط قريبًا')));
    const groups = LS.map(([k, l, i]) => [k, l, i, items.filter(x => x.section === k)]).filter(g => g[3].length);
    return [crumb(), h('h2', { class: 'libh' }, nameOf(st.s)), groups.length ? groups.map(([k, l, i, arr]) => h('div', { style: 'margin-bottom:18px' }, h('h3', { class: 'sech' }, ic(i, 18), ' ' + l, h('span', { class: 'chip', style: 'margin-inline-start:8px' }, arr.length)), h('div', { class: 'bgrid' }, arr.map(card)))) : h('div', { class: 'note' }, 'المادة دي لسه فاضية.')];
  }
  const paint = () => { root.replaceChildren(h('div', { class: 'loader' })); ui().then(k => { root.replaceChildren(h('div', { class: 'lvl' }, ...(Array.isArray(k) ? k.flat(Infinity) : [k]))); tilt(root); }).catch(fail); };
  paint();
  return root;
}

async function aLib() {
  const [subs, items] = await Promise.all([api.subjects(), api.staffLib()]);
  const subjName = id => (subs.find(x => x.id === id) || {}).name || '—';
  const ySel = h('select', {}, LY.map((l, i) => h('option', { value: i + 1 }, l)));
  const tSel = h('select', {}, LT.map((l, i) => h('option', { value: i + 1 }, l)));
  ySel.value = '2'; tSel.value = '1';
  const sIn = h('input', { placeholder: 'اسم المادة (مثال: فسيولوجيا التمرين)', list: 'subjlist' });
  const dl = h('datalist', { id: 'subjlist' }, [...new Set(subs.map(x => x.name))].map(n => h('option', { value: n })));
  const secSel = h('select', {}, LS.map(([k, l]) => h('option', { value: k }, l)));
  const title = h('input', { placeholder: 'عنوان الملف (لو فاضي هياخد اسم الملف)' });
  const fileIn = null;
  const linkIn = h('input', { placeholder: 'أو رابط https (لو مفيش ملف)', style: 'direction:ltr' });
  const noteIn = h('input', { placeholder: 'ملاحظة قصيرة للطلاب (اختياري)' });
  const pgIn = h('input', { type: 'number', inputmode: 'numeric', placeholder: 'عدد الصفحات (اختياري)' });
  const covIn = h('input', { type: 'file', accept: 'image/*' });
  const covInfo = h('div', { class: 'mut', style: 'font-size:12px' }, 'صورة الغلاف (اختياري): أول صفحة من الكتاب كصورة، بتظهر على الكارت.');
  const notifyIn = h('input', { type: 'checkbox', style: 'width:auto' });
  const info = h('div', { class: 'mut', style: 'font-size:12px' });
  const btn = h('button', { class: 'btn', style: 'margin-top:12px;width:100%' }, 'انشر للطلاب');
  const doPublish = run(async () => {
    const yv = +ySel.value, tv = +tSel.value, name = sIn.value.trim(), secv = secSel.value;
    if (!name) return toast('اكتب اسم المادة');
    const link = linkIn.value.trim();
    if (!goodUrl(link)) return toast('حط رابط https للملف');
    const ttl = title.value.trim() || 'ملف';
    btn.disabled = true; btn.textContent = 'بنرفع… استنى شوية';
    try {
      let cover = null;
      const cf = covIn.files && covIn.files[0];
      if (cf) { cover = 'covers/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + extOf(cf.name || '.jpg'); await api.upload(cover, cf); }
      await api.publishItem({ p_year: yv, p_term: tv, p_subject: name, p_section: secv, p_title: ttl, p_kind: 'link', p_url: link, p_storage_path: null, p_size: null, p_note: noteIn.value.trim() || null, p_pages: pgIn.value ? +pgIn.value : null, p_cover: cover });
      if (notifyIn.checked) await api.notify(null, 'محتوى جديد: ' + name, ttl);
      toast('اتنشر لكل الطلاب ✅');
      redraw();
    } finally { btn.disabled = false; btn.textContent = 'انشر للطلاب'; }
  });
  btn.onclick = doPublish;

  const del = it => run(async () => {
    if (!confirm('حذف "' + it.title + '" من المكتبة؟')) return;
    await api.delItem(it.id); if (it.storage_path) await api.delFile(it.storage_path); toast('اتحذف'); redraw();
  });
  const list = items.length ? h('div', {}, items.map(it => {
    const sub = subs.find(x => x.id === it.subject_id) || {};
    return h('div', { class: 'row' }, h('span', {}, ic(it.kind === 'video' ? 'play' : 'file', 18)), h('div', { style: 'flex:1;min-width:140px' }, h('b', {}, it.title), h('div', { class: 'mut', style: 'font-size:12px' }, [LY[(sub.year || 1) - 1], LT[(sub.term || 1) - 1], sub.name, secName(it.section), fmtSize(it.size_bytes)].filter(Boolean).join(' • '))), h('button', { class: 'btn sm bad', onclick: del(it) }, 'حذف'));
  })) : h('div', { class: 'note' }, 'المكتبة فاضية. ارفع أول ملف من الفورم اللي فوق.');
  const subjectsBox = subs.length ? h('div', { class: 'mut', style: 'font-size:12px' }, subs.map(x => LY[x.year - 1] + ' • ' + LT[x.term - 1] + ' • ' + x.name).join('   |   ')) : null;

  return h('div', { class: 'grid' },
    h('div', { class: 'card' }, h('h3', {}, ic('send', 18), ' انشر ملف جديد'), h('div', { class: 'note' }, 'الموقع بيخزّن العنوان والبيانات والغلاف والرابط بس — الملف نفسه بيفضل على تليجرام أو درايف. الكارت بيظهر لكل الطلاب المفعّلين، واللي هيسجلوا بعدين كمان.'),
      field('الفرقة', ySel), field('الترم', tSel), field('المادة', sIn), dl, field('النوع', secSel), field('العنوان', title), field('رابط الملف (تليجرام أو درايف أو أي رابط)', linkIn), field('عدد الصفحات', pgIn), field('الغلاف', covIn), covInfo, field('ملاحظة', noteIn),
      h('label', { style: 'display:flex;gap:8px;align-items:center;margin-top:10px' }, notifyIn, 'ابعت إشعار للطلاب بالمحتوى الجديد'), btn,
      h('button', { class: 'btn sec sm', style: 'margin-top:8px;width:100%', onclick: run(async () => { if (!sIn.value.trim()) return toast('اكتب اسم المادة'); await api.addSubject(+ySel.value, +tSel.value, sIn.value.trim()); toast('اتضافت المادة'); redraw(); }) }, 'أضف المادة من غير ملف')),
    h('div', { class: 'card' }, h('h3', {}, ic('book', 18), ' اللي في المكتبة (' + items.length + ')'), subjectsBox, h('div', { style: 'margin-top:8px' }, list)));
}

// pointer light + ripple for every button
addEventListener('pointermove', e => { const b = e.target && e.target.closest && e.target.closest('.btn'); if (!b) return; const r = b.getBoundingClientRect(); b.style.setProperty('--mx', (e.clientX - r.left) + 'px'); b.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true });
addEventListener('pointerdown', e => { const b = e.target && e.target.closest && e.target.closest('.btn'); if (!b) return; const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height); const s = document.createElement('span'); s.className = 'ripple'; s.style.width = s.style.height = d + 'px'; s.style.left = (e.clientX - r.left - d / 2) + 'px'; s.style.top = (e.clientY - r.top - d / 2) + 'px'; b.append(s); setTimeout(() => s.remove(), 650); }, { passive: true });

// ---------- router ----------
async function route() {
  closeModal(); const r = (location.hash.replace(/^#\/?/, '') || '').split('?')[0];
  try { user = (LIVE && !hasSession()) ? null : await api.me(); } catch (e) { user = null; }
  const R = { '': home, login: () => authForm(false), signup: () => authForm(true), app: student, admin }; (R[r] || home)();
}
addEventListener('hashchange', route);
addEventListener('error', e => console.warn('app error', e.message));
addEventListener('unhandledrejection', e => { console.warn(e.reason); e.preventDefault(); });
route();
