// منصة الشواهد والأدلة — الواجهة (الإصدار 2)
/* global Chart, createBackend, ROLES */
'use strict';

const STATUS = { pending: 'لم يُرفع', uploaded: 'بانتظار المراجعة', approved: 'معتمد', rejected: 'يحتاج تعديل' };
const LEVELS = { 4: 'متميز', 3: 'متقدم', 2: 'منجز', 1: 'يحتاج تحسين' };
const LEVEL_EMOJI = { 4: '🏆', 3: '⭐', 2: '👍', 1: '🛠️' };
const ACTIONS = { upload: 'رفع ملفات', delete_file: 'حذف ملف', approve: 'اعتماد', reject: 'طلب تعديل', evaluate: 'تقييم ذاتي', add_record: 'إضافة وثيقة', delete_record: 'حذف وثيقة', user_add: 'إضافة مستخدم', user_edit: 'تعديل مستخدم', user_delete: 'حذف مستخدم', settings: 'الإعدادات' };
const ACTION_COLOR = { upload: '#2f6fd3', approve: '#19a676', reject: '#dc4a3d', delete_file: '#dc4a3d', delete_record: '#dc4a3d', evaluate: '#d4a537' };
const PREVIEW_EXT = ['pdf', 'jpg', 'jpeg', 'png', 'gif', 'webp', 'mp4'];
const DOMAIN_COLORS = [['#19a676', '#0a3a2d'], ['#2f6fd3', '#0f2c5c'], ['#d4a537', '#5c430a'], ['#dc4a3d', '#5c1a14']];

const I = {
  home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  tasks: 'M19 3h-4.2A3 3 0 0 0 12 1a3 3 0 0 0-2.8 2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm-2 14-4-4 1.4-1.4 2.6 2.6 6.6-6.6L18 9z',
  items: 'M3 5h2v2H3zm4 0h14v2H7zM3 11h2v2H3zm4 0h14v2H7zm-4 6h2v2H3zm4 0h14v2H7z',
  report: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM8 18v-5h2v5zm3 0V9h2v9zm3 0v-3h2v3zm-1-9V3.5L18.5 9z',
  activity: 'M13 3a9 9 0 1 0 9 9h-2a7 7 0 1 1-7-7zm-1 5v5l4.2 2.5.8-1.3-3.5-2.1V8z',
  users: 'M16 11a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm-8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13zm8 0c-.3 0-.6 0-1 .1a4.2 4.2 0 0 1 2 3.4V19h6v-2.5c0-2.3-4.7-3.5-7-3.5z',
  settings: 'M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3h-4l-.4 2.7a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.4 7.4 0 0 0 1.7 1L11 21h4l.4-2.7a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 3.5-3.5 3.5 3.5 0 0 1-3.5 3.5z',
  search: 'M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14z',
  menu: 'M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z',
  upload: 'M5 20h14v-2H5zm7-18-5.5 5.5 1.4 1.4L11 5.8V16h2V5.8l3.1 3.1 1.4-1.4z',
  check: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
  alert: 'M1 21h22L12 2zm12-3h-2v-2h2zm0-4h-2v-4h2z',
  clock: 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm.5 5H11v6l5.2 3.2.8-1.3-4.5-2.7z',
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm-1 7V3.5L18.5 9z',
  eye: 'M12 4.5C7 4.5 2.7 7.6 1 12c1.7 4.4 6 7.5 11 7.5s9.3-3.1 11-7.5c-1.7-4.4-6-7.5-11-7.5zM12 17a5 5 0 1 1 5-5 5 5 0 0 1-5 5zm0-8a3 3 0 1 0 3 3 3 3 0 0 0-3-3z',
  download: 'M5 20h14v-2H5zM19 9h-4V3H9v6H5l7 7z',
  trash: 'M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6zM19 4h-3.5l-1-1h-5l-1 1H5v2h14z',
  moon: 'M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z',
  sun: 'M12 7a5 5 0 1 0 5 5 5 5 0 0 0-5-5zM11 1h2v3h-2zm0 19h2v3h-2zM3.5 4.9l1.4-1.4 2.1 2.1-1.4 1.4zm12.5 12.5 1.4-1.4 2.1 2.1-1.4 1.4zM1 11h3v2H1zm19 0h3v2h-3zM3.5 19.1l2.1-2.1 1.4 1.4-2.1 2.1zM16 6.6l2.1-2.1 1.4 1.4-2.1 2.1z',
  text: 'M9 4v3h5v12h3V7h5V4zm-6 8h3v7h3v-7h3V9H3z',
  grid: 'M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z',
  list: 'M3 4h18v4H3zm0 6h18v4H3zm0 6h18v4H3z',
  star: 'M12 17.3 18.2 21l-1.6-7L22 9.2l-7.2-.6L12 2 9.2 8.6 2 9.2 7.4 14l-1.6 7z',
  map: 'M3 3h4v4H3zm7 0h4v4h-4zm7 0h4v4h-4zM3 10h4v4H3zm7 0h4v4h-4zm7 0h4v4h-4zM3 17h4v4H3zm7 0h4v4h-4zm7 0h4v4h-4z',
  chart: 'M5 9h3v11H5zm5.5-5h3v16h-3zM16 13h3v7h-3z',
  close: 'M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z',
  plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z',
  print: 'M19 8H5a3 3 0 0 0-3 3v6h4v4h12v-4h4v-6a3 3 0 0 0-3-3zm-3 11H8v-5h8zm3-7a1 1 0 1 1 1-1 1 1 0 0 1-1 1zM18 3H6v4h12z',
  user: 'M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4z',
  arrowL: 'M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z',
  arrowR: 'M8.6 16.6 10 18l6-6-6-6-1.4 1.4 4.6 4.6z',
};
const svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;

const S = { cfg: null, api: null, me: null, data: null, charts: [] };
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const h = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (a, b) => (b > 0 ? Math.round((a * 100) / b) : 0);
const bar = (p, cls = '') => `<div class="progress ${cls}" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><span style="width:${p}%"></span></div>`;
const badge = (s) => `<span class="badge st-${s}">${STATUS[s]}</span>`;
const fmtDate = (d, time) => { if (!d) return ''; const x = new Date(d); const p = (n) => String(n).padStart(2, '0'); return `${x.getFullYear()}/${p(x.getMonth() + 1)}/${p(x.getDate())}${time ? ` ${p(x.getHours())}:${p(x.getMinutes())}` : ''}`; };
const ago = (d) => { const s = (Date.now() - new Date(d)) / 1000; if (s < 60) return 'الآن'; if (s < 3600) return `قبل ${Math.round(s / 60)} دقيقة`; if (s < 86400) return `قبل ${Math.round(s / 3600)} ساعة`; if (s < 86400 * 7) return `قبل ${Math.round(s / 86400)} يوم`; return fmtDate(d); };
const size = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' م.ب' : b >= 1024 ? Math.round(b / 1024) + ' ك.ب' : b + ' بايت');
const ext = (n) => (n.split('.').pop() || '').toLowerCase();
const pref = { get: (k, d) => { try { return localStorage.getItem('shw-' + k) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('shw-' + k, v); } catch { /* */ } } };
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function applyPrefs() {
  document.documentElement.dataset.theme = pref.get('theme', 'light');
  document.documentElement.dataset.size = pref.get('size', 'md');
}
function toast(msg, type = 'ok') {
  $$('.toast').forEach((t) => t.remove());
  const t = document.createElement('div');
  t.className = `toast ${type === 'err' ? 'err' : ''}`; t.setAttribute('role', 'status');
  t.innerHTML = `${svg(type === 'err' ? 'alert' : 'check')}<span>${h(msg)}</span>`;
  t.querySelector('svg').style.cssText = 'width:20px;height:20px;fill:#fff;flex:none';
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('hide'), 3800); setTimeout(() => t.remove(), 4300);
}
function errMsg(e) {
  const m = e?.message || String(e);
  if (/Invalid credentials|user_invalid_credentials/i.test(m)) return 'اسم الدخول أو كلمة المرور غير صحيحة.';
  if (/rate limit/i.test(m)) return 'محاولات كثيرة، انتظر قليلًا ثم حاول مجددًا.';
  if (/not authorized|unauthorized|missing scope/i.test(m)) return 'لا تملك صلاحية تنفيذ هذه العملية.';
  if (/storage_file_type_unsupported|extension/i.test(m)) return 'نوع الملف غير مسموح.';
  if (/storage_invalid_file_size|file size/i.test(m)) return 'حجم الملف أكبر من المسموح.';
  if (/Failed to fetch|NetworkError/i.test(m)) return 'تعذر الاتصال بقاعدة البيانات. تحقق من الإنترنت أو من تفعيل المشروع في Appwrite.';
  return m;
}

/* ---------------- البيانات المشتقة ---------------- */
function index(data) {
  const by = (arr) => Object.fromEntries(arr.map((x) => [x.$id, x]));
  const D = data;
  D.domains.sort((a, b) => a.sort - b.sort);
  D.standards.sort((a, b) => (D.domains.findIndex((d) => d.$id === a.domain_id) - D.domains.findIndex((d) => d.$id === b.domain_id)) || a.sort - b.sort);
  D.indicators.sort((a, b) => a.sort - b.sort);
  D.items.sort((a, b) => a.num - b.num); D.records.sort((a, b) => (a.sort || 0) - (b.sort || 0));
  D.domainById = by(D.domains); D.standardById = by(D.standards); D.indicatorById = by(D.indicators); D.itemById = by(D.items); D.recordById = by(D.records);
  D.partyByCode = Object.fromEntries(D.parties.map((p) => [p.code, p]));
  D.evByRecord = {};
  D.evidence.sort((a, b) => new Date(a.$createdAt) - new Date(b.$createdAt));
  for (const ev of D.evidence) (D.evByRecord[ev.record_id] ||= []).push(ev);
  D.recsByItem = {};
  for (const r of D.records) {
    (D.recsByItem[r.item_id] ||= []).push(r);
    const evs = D.evByRecord[r.$id] || [];
    if (!evs.length) r._st = 'pending';
    else if (r.status === 'approved') r._st = 'approved';
    else if (r.status === 'rejected') r._st = evs.some((e) => new Date(e.$createdAt) > new Date(r.reviewed_at || 0)) ? 'uploaded' : 'rejected';
    else r._st = 'uploaded';
  }
  D.domains.forEach((d, i) => { d._c = DOMAIN_COLORS[i % 4]; });
  for (const it of D.items) {
    const ind = D.indicatorById[it.indicator_id]; const st = D.standardById[ind?.standard_id]; const dm = D.domainById[st?.domain_id];
    it._ind = ind; it._std = st; it._dom = dm;
    it._parties = (it.parties || '').split(',').filter(Boolean);
    it._recs = D.recsByItem[it.$id] || [];
  }
  D.settings ||= {};
  if (window.indexStructure) indexStructure(D);
  return D;
}
function count(recs) {
  const c = { pending: 0, uploaded: 0, approved: 0, rejected: 0, total: recs.length };
  recs.forEach((r) => c[r._st]++);
  c.submitted = c.total - c.pending;
  return c;
}
function itemState(it) { const c = count(it._recs); if (c.total && c.approved === c.total) return 'done'; if (c.rejected) return 'rej'; if (c.uploaded) return 'wait'; if (c.submitted) return 'part'; return 'none'; }
function itemsFor(partyCode) { return S.data.items.filter((it) => !partyCode || it._parties.includes(partyCode)); }

function linkedRecords(rec) { return rec._u ? rec._u.records : [rec]; }

/* ---------------- الصلاحيات ---------------- */
const isAdmin = () => S.me?.role === 'admin';
const canReview = () => ['admin', 'reviewer'].includes(S.me?.role);
const canEditItem = (it) => canReview() || (S.me?.role === 'editor' && it._parties.some((p) => S.me.parties.includes(p)));
function myTasks() {
  const out = { rejected: [], pending: [], review: [] };
  for (const it of S.data.items) {
    const mine = S.me.role === 'editor' ? it._parties.some((p) => S.me.parties.includes(p)) : canReview();
    for (const r of it._recs) {
      if (mine && r._st === 'rejected') out.rejected.push([it, r]);
      if (mine && r._st === 'pending' && S.me.role === 'editor') out.pending.push([it, r]);
      if (canReview() && r._st === 'uploaded') out.review.push([it, r]);
    }
  }
  return out;
}
function taskCount() { if (!S.data || !S.me) return 0; const t = myTasks(); return t.rejected.length + t.review.length + (S.me.role === 'editor' ? t.pending.length : 0); }

/* ---------------- مؤثرات ---------------- */
function fx(root = document) {
  const els = $$('[data-reveal]', root);
  if (reduceMotion || !('IntersectionObserver' in window)) els.forEach((e) => e.classList.add('in'));
  else {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.style.transitionDelay = (en.target.dataset.delay || 0) + 'ms'; en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: 0.05 });
    els.forEach((e) => io.observe(e));
  }
  $$('[data-count]', root).forEach((el) => {
    const to = parseFloat(el.dataset.count) || 0; const suf = el.dataset.suffix || '';
    if (reduceMotion || to === 0) { el.textContent = to + suf; return; }
    const t0 = performance.now(); const dur = 1200;
    const step = (t) => { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
  $$('.tile', root).forEach((t) => t.addEventListener('mousemove', (e) => { const r = t.getBoundingClientRect(); t.style.setProperty('--mx', e.clientX - r.left + 'px'); t.style.setProperty('--my', e.clientY - r.top + 'px'); }));
  $$('.hero-ring [data-dash]', root).forEach((c) => setTimeout(() => { c.style.strokeDashoffset = c.dataset.dash; }, 60));
}

/* ---------------- الهيكل العام ---------------- */
const NAV = [
  ['الرئيسية', [['dashboard', '#/', 'لوحة الإنجاز', 'home'], ['tasks', '#/tasks', 'مهامي', 'tasks']]],
  ['العمل', [['committees', '#/committees', 'اللجان والسجلات', 'users'], ['files', '#/files', 'ملفات المعايير', 'file'], ['items', '#/items', 'الفقرات (52)', 'items'], ['report', '#/report', 'التقرير الشامل', 'report'], ['activity', '#/activity', 'سجل النشاط', 'activity']]],
  ['الإدارة', [['users', '#/users', 'المستخدمون', 'users'], ['settings', '#/settings', 'الإعدادات', 'settings']], true],
];
const DEFAULT_LOGO = 'assets/logo.png?v=2';
function logoUrl() { return S.api.logoUrl(S.data?.settings?.logo || S.publicSettings?.logo) || DEFAULT_LOGO; }
function schoolName() { return S.data?.settings?.school_name || S.publicSettings?.school_name || S.cfg.schoolName || 'المدرسة'; }

function shell(active, title) {
  const logo = logoUrl(); const tc = taskCount();
  const dark = document.documentElement.dataset.theme === 'dark';
  document.body.innerHTML = `
  <a href="#view" class="skip">تخطَّ إلى المحتوى</a>
  ${S.api.demo ? '<div class="demo-bar">وضع تجريبي — البيانات محفوظة في هذا المتصفح فقط</div>' : ''}
  <aside class="sidebar" id="sidebar" aria-label="القائمة الرئيسية">
    <a class="brand" href="#/">${logo ? `<img src="${h(logo)}" alt="شعار المدرسة">` : '<div class="brand-mark">ش</div>'}<div><strong>${h(schoolName())}</strong><small>منصة الشواهد والأدلة</small></div></a>
    <nav class="side-nav">${NAV.filter((g) => !g[2] || isAdmin()).map(([gname, links]) => `<div class="grp">${gname}</div>${links.map(([k, href, label, ic]) => `<a href="${href}" class="${k === active ? 'active' : ''}" ${k === active ? 'aria-current="page"' : ''}>${svg(ic)}${label}${k === 'tasks' && tc ? `<span class="count">${tc}</span>` : ''}</a>`).join('')}`).join('')}</nav>
    <div class="side-foot">
      <a href="#/profile" class="me"><span class="avatar">${h(S.me.name.slice(0, 1))}</span><span>${h(S.me.name)}<small>${ROLES[S.me.role]}</small></span></a>
      <div class="side-tools">
        <button id="tTheme" title="الوضع الليلي/النهاري">${dark ? '☀️ نهاري' : '🌙 ليلي'}</button>
        <button id="tSize" title="حجم الخط">A<sup>+</sup> الخط</button>
        <button id="tOut" title="تسجيل الخروج">↩ خروج</button>
      </div>
    </div>
  </aside>
  <main class="main">
    <header class="topbar">
      <button class="icon-btn menu-btn" id="menuBtn" aria-label="فتح القائمة">${svg('menu')}</button>
      <h1>${h(title)}</h1>
      <button class="search-btn" id="openPal" aria-label="بحث سريع">${svg('search')}<span>ابحث عن فقرة أو وثيقة…</span><kbd>Ctrl K</kbd></button>
      <span class="year">${h(S.data.settings.academic_year || '')}</span>
    </header>
    <div id="view" tabindex="-1"></div>
    <footer class="foot">منصة الشواهد والأدلة — وفق الدليل الاسترشادي لأخصائي التقويم المدرسي (هيئة تقويم التعليم والتدريب)</footer>
  </main>
  <nav class="bottom-nav" aria-label="تنقل سريع">
    <a href="#/" class="${active === 'dashboard' ? 'active' : ''}">${svg('home')}الرئيسية</a>
    <a href="#/committees" class="${active === 'committees' ? 'active' : ''}">${svg('users')}اللجان</a>
    <a href="#/tasks" class="${active === 'tasks' ? 'active' : ''}">${svg('tasks')}مهامي${tc ? ` (${tc})` : ''}</a>
    <a href="#/report" class="${active === 'report' ? 'active' : ''}">${svg('report')}التقرير</a>
    <a href="#" id="bnMore">${svg('menu')}المزيد</a>
  </nav>`;
  const side = $('#sidebar');
  $('#menuBtn').onclick = () => side.classList.toggle('open');
  $('#bnMore').onclick = (e) => { e.preventDefault(); side.classList.toggle('open'); };
  $$('.side-nav a', side).forEach((a) => a.addEventListener('click', () => side.classList.remove('open')));
  $('#tOut').onclick = async () => { await S.api.logout(); S.me = null; S.data = null; location.hash = '#/'; render(); };
  $('#tTheme').onclick = () => { pref.set('theme', dark ? 'light' : 'dark'); applyPrefs(); render(); };
  $('#tSize').onclick = () => { const order = ['md', 'lg', 'xl']; const n = order[(order.indexOf(pref.get('size', 'md')) + 1) % 3]; pref.set('size', n); applyPrefs(); toast(n === 'md' ? 'حجم الخط: عادي' : n === 'lg' ? 'حجم الخط: كبير' : 'حجم الخط: كبير جدًا'); };
  $('#openPal').onclick = openPalette;
  return $('#view');
}

function loading(msg = 'جارٍ التحميل…') { document.body.innerHTML = `<div class="loading"><div class="spinner"></div><p class="muted">${msg}</p></div>`; }
async function refresh() { S.data = index(await S.api.loadAll()); }

/* ---------------- البحث السريع ---------------- */
function openPalette() {
  if ($('.modal')) return;
  const D = S.data;
  const pages = [['لوحة الإنجاز', '#/', 'home'], ['مهامي', '#/tasks', 'tasks'], ['اللجان والسجلات', '#/committees', 'users'], ['ملفات المعايير', '#/files', 'file'], ['الفقرات والشواهد', '#/items', 'items'], ['التقرير الشامل', '#/report', 'report'], ['سجل النشاط', '#/activity', 'activity'], ...(isAdmin() ? [['المستخدمون', '#/users', 'users'], ['الإعدادات', '#/settings', 'settings']] : [])];
  const m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'بحث سريع');
  m.innerHTML = `<div class="modal-box palette"><input id="palQ" placeholder="اكتب رقم الفقرة أو كلمة من نصها أو اسم سجل…" autocomplete="off"><div class="pal-list" id="palL"></div><div class="pal-hint">↑ ↓ للتنقل · Enter للفتح · Esc للإغلاق</div></div>`;
  document.body.appendChild(m);
  const q = $('#palQ', m); const L = $('#palL', m); let sel = 0; let results = [];
  const close = () => m.remove();
  const draw = () => {
    const v = q.value.trim();
    if (!v) results = pages.map(([t, href, ic]) => ({ href, html: `<span class="ic sm">${svg(ic)}</span><span>${t}</span>` }));
    else {
      results = D.items.filter((it) => String(it.num) === v || it.text.includes(v) || it._recs.some((r) => r.name.includes(v))).slice(0, 12).map((it) => {
        const rec = it._recs.find((r) => r.name.includes(v));
        return { href: `#/item/${it.$id}`, html: `<span class="li-n">${it.num}</span><span>${h(it.text.slice(0, 90))}${it.text.length > 90 ? '…' : ''}<small>${rec ? '📄 ' + h(rec.name) : 'مجال ' + h(it._dom.name)}</small></span>` };
      });
      pages.filter(([t]) => t.includes(v)).forEach(([t, href, ic]) => results.push({ href, html: `<span class="ic sm">${svg(ic)}</span><span>${t}</span>` }));
    }
    sel = Math.min(sel, Math.max(0, results.length - 1));
    L.innerHTML = results.length ? results.map((r, i) => `<a class="pal-item ${i === sel ? 'on' : ''}" href="${r.href}">${r.html}</a>`).join('') : '<p class="muted" style="padding:16px">لا توجد نتائج.</p>';
    $$('.pal-item', L).forEach((a) => a.addEventListener('click', close));
  };
  q.oninput = () => { sel = 0; draw(); };
  q.onkeydown = (e) => {
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, results.length - 1); draw(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); draw(); e.preventDefault(); }
    if (e.key === 'Enter' && results[sel]) { location.hash = results[sel].href; close(); }
    if (e.key === 'Escape') close();
  };
  m.addEventListener('click', (e) => { if (e.target === m) close(); });
  draw(); q.focus();
}

/* ---------------- معاينة الملفات ---------------- */
async function previewFile(ev) {
  const e = ext(ev.name); const canPrev = PREVIEW_EXT.includes(e);
  const m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role', 'dialog');
  m.innerHTML = `<div class="modal-box"><div class="modal-head"><span class="ext ext-${h(e)}">${h(e.toUpperCase().slice(0, 4))}</span><h3>${h(ev.name)}</h3>
    <button class="btn sm" id="mDl">${svg('download')} تنزيل</button><button class="icon-btn" id="mX" aria-label="إغلاق">${svg('close')}</button></div>
    <div class="modal-body"><div class="spinner"></div></div></div>`;
  document.body.appendChild(m);
  let url = null;
  const esc = (k) => { if (k.key === 'Escape') close(); };
  const close = () => { m.remove(); if (url) setTimeout(() => URL.revokeObjectURL(url), 1000); document.removeEventListener('keydown', esc); };
  document.addEventListener('keydown', esc);
  $('#mX', m).onclick = close; m.addEventListener('click', (x) => { if (x.target === m) close(); });
  $('#mDl', m).onclick = () => downloadFile(ev);
  try {
    if (!canPrev) { $('.modal-body', m).innerHTML = `<div class="empty" style="border:0;background:none"><span class="big">📄</span>لا تتوفر معاينة لهذا النوع من الملفات داخل المتصفح.<br><br><button class="btn gold" id="mDl2">${svg('download')} تنزيل الملف</button></div>`; $('#mDl2', m).onclick = () => downloadFile(ev); return; }
    const blob = await S.api.fileBlob(ev, true);
    const typed = e === 'pdf' ? new Blob([blob], { type: 'application/pdf' }) : blob;
    url = URL.createObjectURL(typed);
    const body = $('.modal-body', m);
    if (e === 'pdf') body.innerHTML = `<iframe src="${url}" title="${h(ev.name)}"></iframe>`;
    else if (e === 'mp4') body.innerHTML = `<video src="${url}" controls autoplay></video>`;
    else body.innerHTML = `<img src="${url}" alt="${h(ev.name)}">`;
  } catch (err) { $('.modal-body', m).innerHTML = `<div class="alert alert-err">${h(errMsg(err))}</div>`; }
}
async function downloadFile(ev) {
  try {
    const blob = await S.api.fileBlob(ev, false); const url = URL.createObjectURL(blob);
    const l = document.createElement('a'); l.href = url; l.download = ev.name; document.body.appendChild(l); l.click(); l.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (err) { toast(errMsg(err), 'err'); }
}

/* ---------------- تسجيل الدخول ---------------- */
async function viewLogin() {
  S.publicSettings = await S.api.publicSettings();
  const logo = S.api.logoUrl(S.publicSettings.logo) || DEFAULT_LOGO;
  document.body.innerHTML = `
  ${S.api.demo ? '<div class="demo-bar">وضع تجريبي: ادخل بأي كلمة مرور — جرّب "admin" أو "vt1"</div>' : ''}
  <main class="auth">
    <section class="auth-art" aria-hidden="true">
      <div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
      <div class="orbit-wrap"><div class="orbit"><span>📁</span><span>📊</span><span>✅</span></div><div class="orbit o2"><span>⭐</span><span>📝</span><span>🏆</span></div></div>
      <div><span class="auth-chip"><i class="pulse"></i> التقويم المدرسي ${h(S.publicSettings.academic_year || '')}</span></div>
      <h1>شواهد مدرستك<br><span class="grad-text">في مكان واحد</span></h1>
      <div class="type"><span id="typeT"></span><span class="caret"></span></div>
      <p>منصة ${h(schoolName())} لرفع شواهد التقويم المدرسي ومتابعتها وتحليل الأداء، وفق الدليل الاسترشادي لهيئة تقويم التعليم والتدريب.</p>
      <div class="auth-stats"><div><b data-count="52">52</b><span>فقرة</span></div><div><b data-count="149">149</b><span>وثيقة مطلوبة</span></div><div><b data-count="4">4</b><span>مجالات</span></div><div><b data-count="6">6</b><span>جهات مسؤولة</span></div></div>
    </section>
    <section class="auth-form">
      <form class="login-card" id="loginForm" novalidate>
        <div class="logo">${logo ? `<img src="${h(logo)}" alt="شعار المدرسة">` : '<div class="brand-mark" style="width:72px;height:72px;font-size:32px;border-radius:18px">ش</div>'}<div><h2>أهلًا بعودتك 👋</h2><p class="muted" style="margin:0">${h(schoolName())}</p></div></div>
        <div id="loginErr" role="alert"></div>
        <label>اسم الدخول<input name="u" required autofocus dir="ltr" autocomplete="username" placeholder="admin"></label>
        <label>كلمة المرور<div class="pw"><input type="password" name="p" ${S.api.demo ? '' : 'required'} dir="ltr" autocomplete="current-password" placeholder="••••••••"><button type="button" id="pwT">إظهار</button></div></label>
        <button class="btn gold shine lg block" type="submit">دخول إلى المنصة</button>
        <div class="secure">🔒 اتصال آمن · الحسابات يُنشئها مدير النظام فقط</div>
      </form>
    </section>
  </main>`;
  fx();
  const words = ['ارفع الشواهد بسهولة', 'تابع الإنجاز لحظة بلحظة', 'حلّل الأداء بالرسوم', 'اطبع تقريرك بضغطة'];
  let wi = 0, ci = 0, del = false; const T = $('#typeT');
  const tick = () => { if (!T.isConnected) return; const w = words[wi]; T.textContent = w.slice(0, ci); if (!del && ci < w.length) ci++; else if (!del) { del = true; setTimeout(tick, 1600); return; } else if (ci > 0) ci--; else { del = false; wi = (wi + 1) % words.length; } setTimeout(tick, del ? 35 : 75); };
  if (reduceMotion) T.textContent = words[0]; else tick();
  $('#pwT').onclick = (e) => { const i = e.target.previousElementSibling; i.type = i.type === 'password' ? 'text' : 'password'; e.target.textContent = i.type === 'password' ? 'إظهار' : 'إخفاء'; };
  $('#loginForm').onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target; const b = $('button[type=submit]', f);
    if (!f.u.value.trim()) { $('#loginErr').innerHTML = '<div class="alert alert-err">اكتب اسم الدخول.</div>'; return; }
    b.disabled = true; b.textContent = 'جارٍ الدخول…';
    try { S.me = await S.api.login(f.u.value, f.p.value); render(); }
    catch (err) { $('#loginErr').innerHTML = `<div class="alert alert-err">${h(errMsg(err))}</div>`; b.disabled = false; b.textContent = 'دخول إلى المنصة'; }
  };
}

/* ---------------- لوحة الإنجاز ---------------- */
function viewDashboard(params) {
  const party = params.get('party') || '';
  const v = shell('dashboard', 'لوحة الإنجاز وتحليل الأداء');
  const D = S.data;
  const items = itemsFor(party);
  const recs = items.flatMap((it) => it._recs);
  const t = count(recs);
  const recSet = new Set(recs.map((r) => r.$id));
  const evs = D.evidence.filter((e) => recSet.has(e.record_id));
  let done = 0, none = 0, prog = 0;
  items.forEach((it) => { const c = count(it._recs); if (c.total && c.approved === c.total) done++; else if (c.pending === c.total) none++; else prog++; });
  const subP = pct(t.submitted, t.total), appP = pct(t.approved, t.total);
  const hr = new Date().getHours(); const greet = hr < 12 ? 'صباح الخير' : 'مساء الخير';
  const avg = (its) => { const l = its.map((i) => i.self_level).filter(Boolean); return l.length ? (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1) : null; };
  const days = [...Array(30)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (29 - i)); return d; });
  const timeline = days.map((d) => evs.filter((e) => { const x = new Date(e.$createdAt); return x >= d && x < new Date(d.getTime() + 864e5); }).length);
  const spark = timeline.slice(-14); const spMax = Math.max(1, ...spark);
  const C = 2 * Math.PI * 80, C2 = 2 * Math.PI * 62;
  const stdRows = D.standards.map((s) => ({ s, c: count(items.filter((i) => i._std?.$id === s.$id).flatMap((i) => i._recs)) })).filter((x) => x.c.total);
  const partyRows = D.parties.map((p) => ({ p, c: count(itemsFor(p.code).flatMap((i) => i._recs)) }));
  const lv = { 4: 0, 3: 0, 2: 0, 1: 0, 0: 0 }; items.forEach((i) => lv[i.self_level || 0]++);
  const lagging = items.map((it) => ({ it, c: count(it._recs) })).filter((x) => x.c.approved < x.c.total)
    .sort((a, b) => a.c.submitted / a.c.total - b.c.submitted / b.c.total || b.c.rejected - a.c.rejected || a.it.num - b.it.num).slice(0, 7);
  const up = {}; D.evidence.forEach((e) => { up[e.uploader_name || '—'] = (up[e.uploader_name || '—'] || 0) + 1; });
  const top = Object.entries(up).sort((a, b) => b[1] - a[1]).slice(0, 5); const maxTop = top[0]?.[1] || 1;
  const pctItems = D.items.filter((i) => i.is_pct);
  const tc = taskCount();
  const STC = { done: '#19a676', rej: '#dc4a3d', wait: '#e8a317', part: '#2f6fd3', none: '#c9d4ce' };
  const firstName = S.me.name.split(' ').slice(0, 2).join(' ');

  v.innerHTML = `
  <section class="hero" data-reveal>
    <div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
    <div class="hero-grid">
      <div>
        <span class="hello"><i class="pulse"></i> ${greet}، ${h(firstName)}</span>
        <h2>أنجزتم <span class="grad-text">${subP}%</span> من شواهد التقويم${party ? ` — ${h(D.partyByCode[party]?.name)}` : ''}</h2>
        <p>${t.submitted} وثيقة مرفوعة من ${t.total}، اعتُمد منها ${t.approved}. ${done ? `اكتملت ${done} فقرة بالكامل 🎉` : 'ابدأ برفع أول الشواهد لتظهر هنا.'}</p>
        <div class="ctas">
          <a class="btn gold shine" href="#/tasks">${svg('tasks')} مهامي${tc ? ` (${tc})` : ''}</a>
          <a class="btn glass" href="#/committees">${svg('upload')} رفع الشواهد باللجان</a>
          <a class="btn glass" href="#/report${party ? '?party=' + party : ''}">${svg('print')} التقرير</a>
        </div>
      </div>
      <div>
        <div class="hero-ring">
          <svg viewBox="0 0 190 190"><defs><linearGradient id="gGold" x1="0" x2="1"><stop offset="0" stop-color="#f7e3a3"/><stop offset="1" stop-color="#d4a537"/></linearGradient></defs>
            <circle class="bg" cx="95" cy="95" r="80"/><circle class="a" cx="95" cy="95" r="80" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-dash="${C * (1 - subP / 100)}"/>
            <circle class="bg" cx="95" cy="95" r="62" style="stroke-width:8"/><circle class="b" cx="95" cy="95" r="62" stroke-dasharray="${C2}" stroke-dashoffset="${C2}" data-dash="${C2 * (1 - appP / 100)}"/></svg>
          <div class="val"><div><b data-count="${subP}" data-suffix="%">0%</b><small>نسبة الرفع</small></div></div>
        </div>
        <div class="hero-legend"><span><i style="background:#d4a537"></i>الرفع ${subP}%</span><span><i style="background:#3ddc97"></i>الاعتماد ${appP}%</span></div>
      </div>
    </div>
  </section>

  ${window.committeeStrip ? committeeStrip(items) : ''}
  <div class="pills" role="tablist" aria-label="تصفية حسب الجهة">
    <button class="pill ${!party ? 'on' : ''}" data-party="">كل الجهات</button>
    ${D.parties.map((p) => `<button class="pill ${p.code === party ? 'on' : ''}" data-party="${p.code}">${h(p.name)}</button>`).join('')}
  </div>

  <section class="tiles">
    <a class="tile" href="#/items?status=approved" data-reveal><div class="top"><span class="ic">${svg('check')}</span><span class="badge st-approved plain">${pct(done, items.length)}%</span></div><div class="num"><span data-count="${done}">0</span><small> / ${items.length} فقرة</small></div><div class="lbl">مكتملة ومعتمدة</div><div class="sub">${prog} قيد العمل · ${none} لم تبدأ</div></a>
    <a class="tile" href="#/tasks" data-reveal data-delay="80"><div class="top"><span class="ic amber">${svg('clock')}</span></div><div class="num" data-count="${t.uploaded}">0</div><div class="lbl">بانتظار المراجعة</div><div class="sub">وثائق رُفعت ولم تُراجع بعد</div></a>
    <a class="tile" href="#/items?status=rejected" data-reveal data-delay="160"><div class="top"><span class="ic red">${svg('alert')}</span></div><div class="num" data-count="${t.rejected}">0</div><div class="lbl">تحتاج تعديل</div><div class="sub">أعادها المراجع بملاحظات</div></a>
    <a class="tile" href="#/activity" data-reveal data-delay="240"><div class="top"><span class="ic blue">${svg('file')}</span></div><div class="num" data-count="${evs.length}">0</div><div class="lbl">ملف مرفوع</div><div class="spark" title="الرفع خلال آخر 14 يومًا">${spark.map((x) => `<i style="height:${Math.max(8, (x / spMax) * 100)}%"></i>`).join('')}</div></a>
  </section>

  <section class="domains">
    ${D.domains.map((d, i) => {
      const its = items.filter((x) => x._dom?.$id === d.$id); const c = count(its.flatMap((x) => x._recs)); if (!c.total) return '';
      const a = avg(its); const sp = pct(c.submitted, c.total);
      return `<a class="domain" href="#/items?domain=${d.$id}" data-reveal data-delay="${i * 80}" style="--c:${d._c[0]}"><span class="band"></span>
        <div class="d-head"><div class="ring" style="--p:${sp};--c:${d._c[0]}"><span>${sp}%</span></div><div><span class="tag">المجال ${h(d.code)} · ${its.length} فقرة</span><h3>${h(d.name)}</h3></div></div>
        <div class="kv"><span>الاعتماد</span>${bar(pct(c.approved, c.total), 'green')}<b>${pct(c.approved, c.total)}%</b></div>
        <small class="muted">${c.total} وثيقة · التقييم الذاتي: ${a ? a + ' / 4' : '—'}</small></a>`;
    }).join('')}
  </section>

  <section class="card" data-reveal>
    <div class="card-title"><span class="ic gold">${svg('map')}</span><h3>خريطة الفقرات (${items.length})</h3><small class="muted">اضغط أي مربع لفتح الفقرة</small></div>
    <div class="heatmap">${items.map((it) => { const st = itemState(it); const c = count(it._recs); return `<a class="cell ${st}" href="#/item/${it.$id}" title="${it.num}. ${h(it.text)} — ${c.submitted}/${c.total} مرفوعة" aria-label="الفقرة ${it.num}: ${c.submitted} من ${c.total} مرفوعة" style="--c:${STC[st]}"><i style="height:${st === 'done' ? 0 : pct(c.submitted, c.total)}%"></i><span>${it.num}</span></a>`; }).join('')}</div>
    <div class="legend"><span><i style="background:linear-gradient(135deg,#2fd393,#0e7a57)"></i>مكتملة</span><span><i style="border:2px solid #e8a317"></i>بانتظار المراجعة</span><span><i style="border:2px solid #dc4a3d"></i>فيها تعديل</span><span><i style="background:rgba(47,111,211,.3)"></i>رفع جزئي</span><span><i style="background:var(--card2);border:1px solid var(--line)"></i>لم تبدأ</span></div>
  </section>

  <section class="charts">
    <div class="card" data-reveal><div class="card-title"><span class="ic sm">${svg('chart')}</span><h3>حالة الوثائق</h3></div><div class="chart-box sm"><canvas id="chStatus" role="img" aria-label="رسم حالة الوثائق"></canvas></div></div>
    <div class="card wide" data-reveal><div class="card-title"><span class="ic sm blue">${svg('chart')}</span><h3>الإنجاز حسب المعيار</h3></div><div class="chart-box"><canvas id="chStandards" role="img" aria-label="رسم الإنجاز حسب المعيار"></canvas></div></div>
    <div class="card wide" data-reveal><div class="card-title"><span class="ic sm violet">${svg('users')}</span><h3>أداء الجهات المسؤولة</h3></div><div class="chart-box"><canvas id="chParties" role="img" aria-label="رسم أداء الجهات"></canvas></div></div>
    <div class="card" data-reveal><div class="card-title"><span class="ic sm gold">${svg('star')}</span><h3>التقييم الذاتي</h3></div><div class="chart-box sm"><canvas id="chLevels" role="img" aria-label="رسم التقييم الذاتي"></canvas></div></div>
    <div class="card full" data-reveal><div class="card-title"><span class="ic sm">${svg('activity')}</span><h3>نشاط الرفع خلال آخر 30 يومًا</h3></div><div class="chart-box xs"><canvas id="chTimeline" role="img" aria-label="رسم نشاط الرفع"></canvas></div></div>
  </section>

  <section class="grid-2">
    <div class="card" data-reveal><div class="card-title"><span class="ic red sm">${svg('alert')}</span><h3>فقرات تحتاج متابعة</h3><a href="#/items" class="btn ghost sm">الكل</a></div>
      ${lagging.length ? lagging.map(({ it, c }) => { const p = pct(c.submitted, c.total); return `<a class="list-item" href="#/item/${it.$id}"><span class="li-n">${it.num}</span><span class="li-t">${h(it.text.length > 75 ? it.text.slice(0, 75) + '…' : it.text)} ${c.rejected ? badge('rejected') : ''}</span><span class="li-p">${bar(p)}${p}%</span></a>`; }).join('') : '<div class="empty"><span class="big">🎉</span>كل الفقرات مكتملة ومعتمدة</div>'}</div>
    <div class="card" data-reveal><div class="card-title"><span class="ic gold sm">${svg('star')}</span><h3>نواتج التعلم والأكثر نشاطًا</h3></div>
      ${pctItems.map((i) => `<div style="margin-bottom:14px"><a href="#/item/${i.$id}" style="font-weight:700;text-decoration:none;color:var(--ink)">${i.num}. ${h(i.text)}</a>${i.pct_value == null ? '<div class="muted"><small>لم تُدخل النسبة بعد</small></div>' : `<div class="kv" style="margin-top:4px">${bar(Math.round(i.pct_value), i.pct_value >= 90 ? 'green' : i.pct_value >= 75 ? 'gold' : 'red')}<b>${+Number(i.pct_value).toFixed(2)}%</b></div>`}</div>`).join('')}
      <h4 style="margin:18px 0 10px">🏅 الأكثر رفعًا للشواهد</h4>
      ${top.length ? top.map(([n, c], k) => `<div class="kv"><span style="width:auto;min-width:150px;color:var(--ink)">${['🥇', '🥈', '🥉', '④', '⑤'][k]} ${h(n)}</span>${bar(pct(c, maxTop), 'gold')}<b>${c}</b></div>`).join('') : '<p class="muted">لا توجد ملفات مرفوعة بعد.</p>'}
    </div>
  </section>`;
  $$('[data-party]', v).forEach((b) => (b.onclick = () => { location.hash = '#/' + (b.dataset.party ? '?party=' + b.dataset.party : ''); }));
  fx(v);
  renderCharts({
    status: [t.approved, t.uploaded, t.rejected, t.pending],
    standards: { labels: stdRows.map((x) => x.s.name), approved: stdRows.map((x) => x.c.approved), uploaded: stdRows.map((x) => x.c.uploaded), rejected: stdRows.map((x) => x.c.rejected), pending: stdRows.map((x) => x.c.pending) },
    parties: { labels: partyRows.map((x) => x.p.name), submitted: partyRows.map((x) => pct(x.c.submitted, x.c.total)), approved: partyRows.map((x) => pct(x.c.approved, x.c.total)) },
    levels: { labels: ['متميز', 'متقدم', 'منجز', 'يحتاج تحسين', 'لم يُقيَّم'], values: [lv[4], lv[3], lv[2], lv[1], lv[0]] },
    timeline: { labels: days.map((d) => `${d.getDate()}/${d.getMonth() + 1}`), values: timeline },
  });
}

function renderCharts(D) {
  S.charts.forEach((c) => c.destroy()); S.charts = [];
  if (!window.Chart) return;
  const cs = getComputedStyle(document.documentElement);
  const ink = cs.getPropertyValue('--ink2').trim() || '#334155'; const grid = cs.getPropertyValue('--line').trim() || '#eef2f6'; const card = cs.getPropertyValue('--card').trim() || '#fff';
  const C = { approved: '#19a676', uploaded: '#e8a317', rejected: '#dc4a3d', pending: cs.getPropertyValue('--st-pending').trim() || '#c9d4ce', blue: '#2f6fd3', gold: '#d4a537' };
  Chart.defaults.color = ink; Chart.defaults.maintainAspectRatio = false;
  Chart.defaults.font.family = "'Cairo', sans-serif"; Chart.defaults.font.size = 13;
  Object.assign(Chart.defaults.plugins.legend, { rtl: true }); Object.assign(Chart.defaults.plugins.legend.labels, { usePointStyle: true, boxWidth: 8, padding: 14 });
  Object.assign(Chart.defaults.plugins.tooltip, { rtl: true, textDirection: 'rtl', backgroundColor: '#04211a', padding: 10, cornerRadius: 10 });
  if (reduceMotion) Chart.defaults.animation = false;
  const mk = (id, cfg) => { const el = document.getElementById(id); if (el) S.charts.push(new Chart(el, cfg)); };
  const sl = ['معتمد', 'بانتظار المراجعة', 'يحتاج تعديل', 'لم يُرفع'];
  mk('chStatus', { type: 'doughnut', data: { labels: sl, datasets: [{ data: D.status, backgroundColor: [C.approved, C.uploaded, C.rejected, C.pending], borderWidth: 3, borderColor: card, hoverOffset: 8 }] }, options: { cutout: '68%', plugins: { legend: { position: 'bottom' } } } });
  const s = D.standards;
  mk('chStandards', { type: 'bar', data: { labels: s.labels, datasets: [
    { label: sl[0], data: s.approved, backgroundColor: C.approved }, { label: sl[1], data: s.uploaded, backgroundColor: C.uploaded },
    { label: sl[2], data: s.rejected, backgroundColor: C.rejected }, { label: sl[3], data: s.pending, backgroundColor: C.pending }] },
  options: { indexAxis: 'y', plugins: { legend: { position: 'bottom' } }, datasets: { bar: { barThickness: 18, borderRadius: 4 } },
    scales: { x: { stacked: true, reverse: true, grid: { color: grid }, ticks: { precision: 0 } }, y: { stacked: true, position: 'right', grid: { display: false } } } } });
  mk('chParties', { type: 'bar', data: { labels: D.parties.labels, datasets: [
    { label: 'نسبة الرفع', data: D.parties.submitted, backgroundColor: C.gold, borderRadius: 8, maxBarThickness: 28 },
    { label: 'نسبة الاعتماد', data: D.parties.approved, backgroundColor: C.approved, borderRadius: 8, maxBarThickness: 28 }] },
  options: { plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${c.raw}%` } } },
    scales: { x: { reverse: true, grid: { display: false } }, y: { position: 'right', min: 0, max: 100, grid: { color: grid }, ticks: { callback: (x) => x + '%' } } } } });
  mk('chLevels', { type: 'polarArea', data: { labels: D.levels.labels, datasets: [{ data: D.levels.values, backgroundColor: ['rgba(25,166,118,.85)', 'rgba(95,211,165,.8)', 'rgba(232,163,23,.8)', 'rgba(220,74,61,.8)', 'rgba(150,170,160,.45)'], borderColor: card, borderWidth: 2 }] }, options: { scales: { r: { grid: { color: grid }, ticks: { display: false } } }, plugins: { legend: { position: 'bottom' } } } });
  const ctx = document.getElementById('chTimeline')?.getContext('2d');
  let fill = 'rgba(25,166,118,.15)';
  if (ctx) { const g = ctx.createLinearGradient(0, 0, 0, 210); g.addColorStop(0, 'rgba(212,165,55,.35)'); g.addColorStop(1, 'rgba(25,166,118,0)'); fill = g; }
  mk('chTimeline', { type: 'line', data: { labels: D.timeline.labels, datasets: [{ label: 'ملفات مرفوعة', data: D.timeline.values, borderColor: C.gold, backgroundColor: fill, fill: true, tension: 0.4, pointRadius: 0, pointHoverRadius: 6, borderWidth: 3 }] },
    options: { interaction: { intersect: false, mode: 'index' }, plugins: { legend: { display: false } }, scales: { x: { reverse: true, grid: { display: false } }, y: { position: 'right', beginAtZero: true, grid: { color: grid }, ticks: { precision: 0 } } } } });
}

/* ---------------- مهامي ---------------- */
function viewTasks() {
  const v = shell('tasks', 'مهامي');
  const t = myTasks();
  const row = ([it, r]) => `<a class="list-item" href="#/item/${it.$id}"><span class="li-n">${it.num}</span><span class="li-t">${h(r.name)}<br><small class="muted">${h(it.text.slice(0, 90))}${it.text.length > 90 ? '…' : ''}</small>${r._st === 'rejected' && r.review_note ? `<br><small class="danger">✎ ${h(r.review_note)}</small>` : ''}</span>${badge(r._st)}</a>`;
  const sec = (title, ic, icon, list, empty, delay) => `<div class="card" data-reveal data-delay="${delay}"><div class="card-title"><span class="ic ${ic} sm">${svg(icon)}</span><h3>${title}</h3><span class="badge plain st-pending">${list.length}</span></div>${list.length ? list.slice(0, 60).map(row).join('') + (list.length > 60 ? `<p class="muted"><small>و${list.length - 60} أخرى…</small></p>` : '') : `<div class="empty"><span class="big">✨</span>${empty}</div>`}</div>`;
  let html = '';
  if (S.me.role === 'viewer') html = '<div class="empty"><span class="big">👀</span>حسابك للاطلاع فقط، لا توجد مهام مسندة إليك.</div>';
  else {
    const total = t.rejected.length + t.review.length + (S.me.role === 'editor' ? t.pending.length : 0);
    html += `<section class="hero" data-reveal><div class="blob b1"></div><div class="blob b2"></div><div class="hero-grid"><div><span class="hello"><i class="pulse"></i> ${h(S.me.name)}</span><h2>${total ? `لديك <span class="grad-text">${total}</span> مهمة` : 'لا توجد مهام معلّقة 🎉'}</h2><p>${S.me.role === 'editor' ? `الفقرات المسندة لجهتك: ${h(S.me.parties.map((p) => S.data.partyByCode[p]?.name || p).join('، ') || '—')}` : 'بصفتك مراجعًا: اعتمد الوثائق المرفوعة أو اطلب تعديلها.'}</p></div></div></section>`;
    html += '<div class="grid-2">';
    html += sec('تحتاج تعديل', 'red', 'alert', t.rejected, 'لا توجد وثائق مطلوب تعديلها', 0);
    if (canReview()) html += sec('بانتظار مراجعتك', 'amber', 'clock', t.review, 'لا توجد وثائق بانتظار المراجعة', 80);
    if (S.me.role === 'editor') html += sec('وثائق لم تُرفع بعد', '', 'upload', t.pending, 'رفعت كل الوثائق المطلوبة منك 👏', 80);
    html += '</div>';
  }
  v.innerHTML = html; fx(v);
}

/* ---------------- الفقرات ---------------- */
function viewItems(params) {
  const v = shell('items', 'الفقرات والشواهد المطلوبة');
  const D = S.data;
  const f = { q: params.get('q') || '', domain: params.get('domain') || '', party: params.get('party') || '', status: params.get('status') || '', mine: params.get('mine') === '1' };
  let mode = pref.get('view', 'cards');
  const domCount = (id) => D.items.filter((it) => !id || it._dom?.$id === id).length;
  v.innerHTML = `
  <div class="toolbar">
    <div class="search">${svg('search')}<input type="search" id="fq" value="${h(f.q)}" placeholder="ابحث برقم الفقرة أو نصها أو اسم السجل…" aria-label="بحث"></div>
    <select id="fparty" aria-label="الجهة"><option value="">كل الجهات</option>${D.parties.map((p) => `<option value="${p.code}" ${f.party === p.code ? 'selected' : ''}>${h(p.name)}</option>`).join('')}</select>
    <select id="fstatus" aria-label="الحالة"><option value="">كل الحالات</option>${Object.entries(STATUS).map(([k, l]) => `<option value="${k}" ${f.status === k ? 'selected' : ''}>فيها: ${l}</option>`).join('')}</select>
    ${S.me.parties.length ? `<label class="chk"><input type="checkbox" id="fmine" ${f.mine ? 'checked' : ''}> المسندة إليّ</label>` : ''}
    <div class="seg" role="group" aria-label="طريقة العرض"><button data-mode="cards" class="${mode === 'cards' ? 'on' : ''}">${svg('grid')}بطاقات</button><button data-mode="list" class="${mode === 'list' ? 'on' : ''}">${svg('list')}قائمة</button></div>
  </div>
  <div class="pills" role="tablist" aria-label="المجالات"><button class="pill ${!f.domain ? 'on' : ''}" data-dom="">الكل <b>${domCount('')}</b></button>${D.domains.map((d) => `<button class="pill ${f.domain === d.$id ? 'on' : ''}" data-dom="${d.$id}">${h(d.name)} <b>${domCount(d.$id)}</b></button>`).join('')}</div>
  <p class="muted" id="cnt" aria-live="polite"></p>
  <div id="list"></div>`;
  const draw = () => {
    const q = f.q.trim();
    const list = D.items.filter((it) => (!f.domain || it._dom?.$id === f.domain) && (!f.party || it._parties.includes(f.party))
      && (!f.mine || it._parties.some((p) => S.me.parties.includes(p))) && (!f.status || it._recs.some((r) => r._st === f.status))
      && (!q || it.text.includes(q) || String(it.num) === q || it._recs.some((r) => r.name.includes(q))));
    $('#cnt').textContent = `عدد الفقرات: ${list.length}`;
    let html = ''; let cd, cs, ci; let open = false;
    for (const it of list) {
      if (cd !== it._dom.$id) {
        if (mode === 'cards' && cs) html += '</div>';
        if (open) html += '</div></section>';
        cd = it._dom.$id; cs = ci = null; open = true;
        const dc = count(D.items.filter((x) => x._dom?.$id === cd).flatMap((x) => x._recs));
        html += `<section class="group"><div class="group-title" style="--c1:${it._dom._c[0]};--c2:${it._dom._c[1]}"><h2>مجال ${h(it._dom.name)}</h2><span class="gp">${pct(dc.submitted, dc.total)}% مرفوع</span></div><div>`;
      }
      if (cs !== it._std.$id) { if (mode === 'cards' && cs) html += '</div>'; cs = it._std.$id; ci = null; html += `<h3 class="std-title">معيار ${h(it._std.name)}</h3>${mode === 'cards' ? '<div class="cards">' : ''}`; }
      if (mode === 'list' && ci !== it._ind.$id) { ci = it._ind.$id; html += `<div class="ind-title"><span class="code">${h(it._ind.code)}</span>${h(it._ind.text)}</div>`; }
      const c = count(it._recs); const p = pct(c.submitted, c.total); const done = c.total && c.approved === c.total;
      const nf = it._recs.reduce((n, r) => n + (D.evByRecord[r.$id]?.length || 0), 0);
      const stack = `<div class="stack-bar" title="${c.approved} معتمد · ${c.uploaded} بانتظار · ${c.rejected} تعديل · ${c.pending} لم يُرفع">${['approved', 'uploaded', 'rejected'].map((k) => `<i style="width:${pct(c[k], c.total)}%;background:var(--st-${k})"></i>`).join('')}</div>`;
      const chips = it._parties.map((pc) => `<span class="chip">${h(D.partyByCode[pc]?.name || pc)}</span>`).join('');
      if (mode === 'cards') html += `<a class="icard ${done ? 'done' : ''}" href="#/item/${it.$id}"><div class="ih"><span class="n">${it.num}</span><span class="t">${h(it.text)}</span></div><div>${chips}</div>${stack}<div class="ft"><span>📄 ${c.total} وثائق</span><span>📎 ${nf} ملف</span><span style="margin-inline-start:auto;font-weight:800;color:var(--ink)">${p}%</span>${it.self_level ? `<span title="${LEVELS[it.self_level]}">${LEVEL_EMOJI[it.self_level]}</span>` : ''}</div></a>`;
      else html += `<a class="irow ${done ? 'done' : ''}" href="#/item/${it.$id}"><span class="n">${it.num}</span><span class="t">${h(it.text)}<span style="display:block">${chips}</span></span><span class="m"><span class="mini">${['approved', 'uploaded', 'rejected', 'pending'].filter((k) => c[k]).map((k) => `<i class="dot st-${k}"></i>${c[k]}`).join(' ')}</span>${stack}<small>${c.total} وثائق · ${nf} ملف${it.self_level ? ' · ' + LEVELS[it.self_level] : ''}</small></span></a>`;
    }
    if (mode === 'cards' && cs) html += '</div>';
    if (open) html += '</div></section>';
    $('#list').innerHTML = list.length ? html : '<div class="empty"><span class="big">🔍</span>لا توجد فقرات مطابقة للبحث.</div>';
  };
  const sync = () => { const p = new URLSearchParams(); Object.entries(f).forEach(([k, val]) => { if (val) p.set(k, val === true ? '1' : val); }); history.replaceState(null, '', '#/items' + (p.toString() ? '?' + p : '')); draw(); };
  let tm; $('#fq').oninput = (e) => { clearTimeout(tm); tm = setTimeout(() => { f.q = e.target.value; sync(); }, 180); };
  $('#fparty').onchange = (e) => { f.party = e.target.value; sync(); };
  $('#fstatus').onchange = (e) => { f.status = e.target.value; sync(); };
  if ($('#fmine')) $('#fmine').onchange = (e) => { f.mine = e.target.checked; sync(); };
  $$('[data-dom]', v).forEach((b) => (b.onclick = () => { f.domain = b.dataset.dom; $$('[data-dom]', v).forEach((x) => x.classList.toggle('on', x === b)); sync(); }));
  $$('[data-mode]', v).forEach((b) => (b.onclick = () => { mode = b.dataset.mode; pref.set('view', mode); $$('[data-mode]', v).forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
  draw();
}

/* ---------------- صفحة الفقرة ---------------- */
function viewItem(id) {
  const D = S.data; const it = D.itemById[id];
  if (!it) { shell('items', 'غير موجود').innerHTML = '<div class="empty"><span class="big">🤔</span>الفقرة غير موجودة.</div>'; return; }
  const v = shell('items', 'الفقرة رقم ' + it.num);
  const edit = canEditItem(it); const rev = canReview();
  const c = count(it._recs);
  const idx = D.items.indexOf(it); const prev = D.items[idx - 1]; const next = D.items[idx + 1];
  const waiting = it._recs.filter((r) => r._st === 'uploaded').length;
  const sp = pct(c.submitted, c.total);
  v.innerHTML = `
  <nav class="crumbs" aria-label="المسار"><a href="#/items">الفقرات</a> › <a href="#/items?domain=${it._dom.$id}">مجال ${h(it._dom.name)}</a> › معيار ${h(it._std.name)}</nav>
  <section class="item-hero" data-reveal>
    <div class="ih-grid">
      <div class="ih-num">${it.num}</div>
      <div>
        <div class="ih-ind"><span class="code">${h(it._ind.code)}</span> المؤشر: ${h(it._ind.text)}</div>
        <h2>${h(it.text)}</h2>
        <div>${it._parties.map((p) => `<span class="chip">👤 ${h(D.partyByCode[p]?.name || p)}</span>`).join('')}</div>
        <div class="ih-stats"><span><b>${c.submitted}/${c.total}</b>مرفوعة</span><span><b>${c.approved}/${c.total}</b>معتمدة</span>${it.self_level ? `<span><b>${LEVEL_EMOJI[it.self_level]}</b>${LEVELS[it.self_level]}</span>` : ''}</div>
      </div>
      <div class="ring" style="--p:${sp}"><span>${sp}%</span></div>
    </div>
  </section>
  <div class="pager no-print">
    ${prev ? `<a class="btn ghost" href="#/item/${prev.$id}">${svg('arrowR')} الفقرة ${prev.num}</a>` : '<span></span>'}
    ${rev && waiting ? `<button class="btn green" id="approveAll">${svg('check')} اعتماد كل المرفوع (${waiting})</button>` : ''}
    ${next ? `<a class="btn ghost" href="#/item/${next.$id}">الفقرة ${next.num} ${svg('arrowL')}</a>` : '<span></span>'}
  </div>
  ${!edit && S.me.role === 'editor' ? '<div class="alert alert-info" style="margin-top:14px">هذه الفقرة غير مسندة لجهتك؛ يمكنك الاطلاع فقط.</div>' : ''}
  <h3 style="margin:22px 4px 12px">📂 الوثائق المطلوبة (${c.total})</h3>
  <div class="steps">${it._recs.map((r, k) => recordCard(r, it, edit, rev, k + 1)).join('')}</div>
  ${isAdmin() ? `<form class="card add-rec" id="addRec"><input name="name" placeholder="إضافة وثيقة/سجل مطلوب إضافي لهذه الفقرة…" required aria-label="اسم الوثيقة"><button class="btn ghost">${svg('plus')} إضافة</button></form>` : ''}
  <form class="card form" id="evalForm" style="margin-top:18px" data-reveal>
    <div class="card-title"><span class="ic gold">${svg('star')}</span><h3>التقييم الذاتي للفقرة</h3></div>
    <div class="levels" role="radiogroup" aria-label="مستوى التقييم">${[4, 3, 2, 1].map((k) => `<label class="lvl lvl-${k}"><input type="radio" name="lvl" value="${k}" ${it.self_level === k ? 'checked' : ''} ${edit ? '' : 'disabled'}><span><em>${LEVEL_EMOJI[k]}</em>${k} — ${LEVELS[k]}</span></label>`).join('')}</div>
    ${it.is_pct ? `<label>النسبة المئوية المحققة (%)<input type="number" step="0.01" min="0" max="100" name="pct" value="${it.pct_value ?? ''}" ${edit ? '' : 'disabled'} dir="ltr"></label>` : ''}
    <label>ملاحظات وجوانب التحسين<textarea name="notes" rows="3" ${edit ? '' : 'disabled'}>${h(it.notes || '')}</textarea></label>
    ${it.updated_by_name ? `<small class="muted">آخر تحديث: ${h(it.updated_by_name)} — ${fmtDate(it.updated_at, true)}</small>` : ''}
    ${edit ? `<div><button class="btn gold">${svg('check')} حفظ التقييم</button></div>` : ''}
  </form>`;
  fx(v);

  const act = async (fn, okMsg, btn, after) => {
    if (btn) btn.disabled = true;
    try { await fn(); await refresh(); if (okMsg) toast(okMsg); viewItem(id); if (after) after(); }
    catch (e) { toast(errMsg(e), 'err'); if (btn) btn.disabled = false; }
  };

  $$('.upload-form', v).forEach((form) => {
    const drop = $('.drop', form); const input = $('input[type=file]', form); const label = $('.dt', drop); const orig = label.innerHTML;
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.add('over')));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('over')));
    input.onchange = () => {
      const n = input.files.length;
      if (!n) { label.innerHTML = orig; drop.classList.remove('has'); return; }
      label.innerHTML = `${n === 1 ? 'ملف واحد' : n + ' ملفات'} جاهزة للرفع<small>${h([...input.files].slice(0, 3).map((x) => x.name).join('، '))}${n > 3 ? '…' : ''}</small>`;
      drop.classList.add('has');
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      const rec = D.recordById[form.dataset.rec]; const files = [...input.files]; const btn = $('button', form);
      if (!files.length) { toast('اختر ملفًا واحدًا على الأقل', 'err'); return; }
      const maxMb = Number(S.data.settings.max_upload_mb || 30);
      const big = files.find((x) => x.size > maxMb * 1048576);
      if (big) { toast(`الملف «${big.name}» أكبر من ${maxMb} م.ب`, 'err'); return; }
      const pr = form.nextElementSibling; pr.classList.add('on');
      btn.textContent = 'جارٍ الرفع…';
      act(async () => {
        await S.api.uploadFiles(linkedRecords(rec), files, S.me, (i, n, p) => { const tot = ((i + (p || 0) / 100) / n) * 100; $('i', pr).style.width = tot + '%'; btn.textContent = `${i + 1}/${n} · ${Math.round(p || 0)}%`; });
        await S.api.log(S.me, 'upload', it, `رفع ${files.length} ملف في: ${rec.name}`);
      }, null, btn, () => window.FX?.celebrate('تم الرفع ✨', linkedRecords(rec).length > 1 ? `نُسب تلقائيًا إلى ${linkedRecords(rec).length} فقرة` : `في «${h(rec.name)}»`, linkedRecords(rec).map((r) => D.itemById[r.item_id]?.num).filter(Boolean)));
    };
  });
  $$('[data-del-ev]', v).forEach((b) => (b.onclick = () => {
    const ev = D.evidence.find((x) => x.$id === b.dataset.delEv);
    const grp = D.evidence.filter((x) => x.file_id === ev.file_id);
    if (!confirm(`حذف الملف «${ev.name}» نهائيًا؟${grp.length > 1 ? `\nسيُحذف من كل الفقرات المرتبطة (${grp.length}).` : ''}`)) return;
    act(async () => { await S.api.deleteEvidence(grp); await S.api.log(S.me, 'delete_file', it, `حذف «${ev.name}»`); }, 'تم حذف الملف', b);
  }));
  $$('[data-open-ev]', v).forEach((a) => (a.onclick = () => previewFile(D.evidence.find((x) => x.$id === a.dataset.openEv))));
  $$('[data-dl-ev]', v).forEach((a) => (a.onclick = () => downloadFile(D.evidence.find((x) => x.$id === a.dataset.dlEv))));
  $$('.review-form', v).forEach((form) => {
    $$('button', form).forEach((b) => (b.onclick = (e) => {
      e.preventDefault();
      const rec = D.recordById[form.dataset.rec]; const note = form.note.value.trim(); const decision = b.value;
      if (decision === 'reject' && !note) { toast('اكتب ملاحظة توضح المطلوب تعديله', 'err'); form.note.focus(); return; }
      act(async () => {
        await S.api.updateRecord(rec.$id, { status: decision === 'approve' ? 'approved' : 'rejected', review_note: note || null, reviewed_by_name: S.me.name, reviewed_at: new Date().toISOString() });
        await S.api.log(S.me, decision, it, (decision === 'approve' ? 'اعتماد: ' : 'طلب تعديل: ') + rec.name + (note ? ' — ' + note : ''));
      }, decision === 'approve' ? 'تم اعتماد الوثيقة ✅' : 'تم إرسال طلب التعديل', b, decision === 'approve' ? () => window.FX?.confetti() : null);
    }));
  });
  const aa = $('#approveAll', v);
  if (aa) aa.onclick = () => {
    if (!confirm('اعتماد جميع الوثائق التي بانتظار المراجعة في هذه الفقرة؟')) return;
    const list = it._recs.filter((r) => r._st === 'uploaded');
    act(async () => {
      for (const r of list) await S.api.updateRecord(r.$id, { status: 'approved', reviewed_by_name: S.me.name, reviewed_at: new Date().toISOString() });
      await S.api.log(S.me, 'approve', it, `اعتماد جماعي لـ ${list.length} سجل`);
    }, `تم اعتماد ${list.length} وثيقة ✅`, aa, () => window.FX?.confetti());
  };
  $$('[data-del-rec]', v).forEach((b) => (b.onclick = () => {
    const rec = D.recordById[b.dataset.delRec];
    if (!confirm(`حذف الوثيقة «${rec.name}» وكل ملفاتها؟`)) return;
    act(async () => { await S.api.deleteRecord(rec, D.evByRecord[rec.$id] || [], new Set(D.evidence.filter((x) => x.record_id !== rec.$id).map((x) => x.file_id))); await S.api.log(S.me, 'delete_record', it, 'حذف وثيقة: ' + rec.name); }, 'تم حذف الوثيقة', b);
  }));
  const ar = $('#addRec', v);
  if (ar) ar.onsubmit = (e) => {
    e.preventDefault(); const name = ar.name.value.trim(); if (!name) return;
    act(async () => { await S.api.addRecord(it.$id, name.slice(0, 250), it._recs.length + 1); await S.api.log(S.me, 'add_record', it, 'إضافة وثيقة: ' + name); }, 'تمت إضافة الوثيقة', $('button', ar));
  };
  $('#evalForm', v).onsubmit = (e) => {
    e.preventDefault(); if (!edit) return;
    const f = e.target; const lvl = Number(f.lvl.value) || null;
    const pv = it.is_pct && f.pct.value !== '' ? Math.max(0, Math.min(100, Number(f.pct.value))) : null;
    act(async () => {
      await S.api.updateItem(it.$id, { self_level: lvl, pct_value: it.is_pct ? pv : it.pct_value ?? null, notes: f.notes.value.trim() || null, updated_by_name: S.me.name, updated_at: new Date().toISOString() });
      await S.api.log(S.me, 'evaluate', it, 'تحديث التقييم الذاتي' + (lvl ? ': ' + LEVELS[lvl] : ''));
    }, 'تم حفظ التقييم ⭐', $('button', f));
  };
}

function recordCard(r, it, edit, rev, k) {
  const evs = S.data.evByRecord[r.$id] || [];
  const maxMb = S.data.settings.max_upload_mb || 30;
  return `<div class="card rec s-${r._st}" id="rec-${r.$id}">
    <div class="rec-head"><span class="k">${r._st === 'approved' ? '✓' : k}</span><h3>${h(r.name)}</h3>${badge(r._st)}</div>
    <div class="rec-body">
      ${r._u ? `<a class="shared-link" href="#/rec/${r._u.key}"><span class="cm-dot" style="background:${r._u.c.color}">${r._u.c.icon}</span><span>${h(r._u.c.name)}${r._u.records.length > 1 ? ` · 🔗 مشترك مع <b>${r._u.records.length}</b> فقرة` : ''}</span><span class="go">فتح السجل ←</span></a>` : ''}
      ${r.review_note && r._st === 'rejected' ? `<div class="note err">✎ ملاحظة المراجع: ${h(r.review_note)}</div>` : r.review_note && r._st !== 'pending' ? `<div class="note info">💬 ${h(r.review_note)}</div>` : ''}
      ${r.reviewed_at && r._st !== 'pending' ? `<small class="muted">آخر مراجعة: ${h(r.reviewed_by_name || '')} — ${ago(r.reviewed_at)}</small>` : ''}
      ${evs.length ? `<ul class="files">${evs.map((ev) => { const e = ext(ev.name); return `<li><span class="ext ext-${h(e)}">${h(e.toUpperCase().slice(0, 4))}</span>
        <span class="fn"><button data-open-ev="${ev.$id}" title="معاينة">${h(ev.name)}</button><small>${size(ev.size || 0)} · ${h(ev.uploader_name || '—')} · ${ago(ev.$createdAt)}</small></span>
        <button class="icon-btn" data-open-ev="${ev.$id}" aria-label="معاينة ${h(ev.name)}" title="معاينة">${svg('eye')}</button>
        <button class="icon-btn" data-dl-ev="${ev.$id}" aria-label="تنزيل ${h(ev.name)}" title="تنزيل">${svg('download')}</button>
        ${rev || (edit && ev.uploader_id === S.me.id) ? `<button class="icon-btn danger" data-del-ev="${ev.$id}" aria-label="حذف ${h(ev.name)}" title="حذف">${svg('trash')}</button>` : ''}</li>`; }).join('')}</ul>` : (edit ? '' : '<div class="empty" style="padding:16px">لم تُرفع ملفات بعد</div>')}
      ${edit ? `<form class="upload-form" data-rec="${r.$id}"><div class="up-row"><label class="drop"><input type="file" multiple aria-label="اختيار ملفات لـ ${h(r.name)}"><span class="ic">${svg('upload')}</span><span class="dt">اسحب الملفات هنا أو اضغط للاختيار<small>PDF · Word · Excel · PowerPoint · صور · فيديو — حتى ${h(maxMb)} م.ب</small></span></label><button class="btn">رفع</button></div></form><div class="uprog"><i></i></div>` : ''}
      ${rev && evs.length ? `<form class="review-form review" data-rec="${r.$id}"><input name="note" placeholder="ملاحظة المراجع (مطلوبة عند طلب التعديل)" aria-label="ملاحظة المراجع"><button value="approve" class="btn green sm">${svg('check')} اعتماد</button><button value="reject" class="btn red sm">طلب تعديل</button></form>` : ''}
      ${isAdmin() ? `<div class="admin-del"><button class="link danger" data-del-rec="${r.$id}">حذف الوثيقة من القائمة</button></div>` : ''}
    </div></div>`;
}

/* ---------------- التقرير ---------------- */
function viewReport(params) {
  const party = params.get('party') || '';
  const v = shell('report', 'التقرير الشامل');
  const D = S.data; const items = itemsFor(party); const t = count(items.flatMap((i) => i._recs));
  let done = 0; items.forEach((i) => { const c = count(i._recs); if (c.total && c.approved === c.total) done++; });
  const logo = logoUrl(); const pName = party ? D.partyByCode[party]?.name : '';
  const stds = D.standards.map((s) => { const its = items.filter((i) => i._std?.$id === s.$id); const l = its.map((i) => i.self_level).filter(Boolean); return { s, c: count(its.flatMap((i) => i._recs)), avg: l.length ? (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1) : '—' }; }).filter((x) => x.c.total);
  let last = null;
  v.innerHTML = `
  <div class="toolbar no-print"><button class="btn gold" onclick="window.print()">${svg('print')} طباعة / حفظ PDF</button><button class="btn ghost" id="csv">${svg('download')} تنزيل Excel (CSV)</button>
    <select id="rp" style="max-width:260px" aria-label="الجهة"><option value="">كل الجهات</option>${D.parties.map((p) => `<option value="${p.code}" ${p.code === party ? 'selected' : ''}>${h(p.name)}</option>`).join('')}</select></div>
  <div class="card">
    <div class="report-head">${logo ? `<img src="${h(logo)}" alt="">` : ''}<div><h2>${h(schoolName())}</h2>
      <p>تقرير حالة الشواهد والأدلة وفق الدليل الاسترشادي لأخصائي التقويم المدرسي${pName ? ' — ' + h(pName) : ''}</p>
      <small class="muted">${h(D.settings.academic_year || '')} · تاريخ التقرير: ${fmtDate(new Date())}</small></div></div>
    <div class="report-kpis"><div><b>${pct(t.submitted, t.total)}%</b><span>نسبة الرفع</span></div><div><b>${pct(t.approved, t.total)}%</b><span>نسبة الاعتماد</span></div>
      <div><b>${done}/${items.length}</b><span>فقرات مكتملة</span></div><div><b>${t.rejected}</b><span>تحتاج تعديل</span></div><div><b>${t.pending}</b><span>لم تُرفع</span></div></div>
    <h3>ملخص المعايير</h3>
    <div class="table-wrap"><table class="table"><thead><tr><th>المجال</th><th>المعيار</th><th>الوثائق</th><th>مرفوعة</th><th>معتمدة</th><th>نسبة الإنجاز</th><th>متوسط التقييم</th></tr></thead><tbody>
      ${stds.map(({ s, c, avg }) => `<tr><td>${h(D.domainById[s.domain_id]?.name)}</td><td>${h(s.name)}</td><td>${c.total}</td><td>${c.submitted}</td><td>${c.approved}</td><td><div class="kv" style="margin:0">${bar(pct(c.submitted, c.total))}<b>${pct(c.submitted, c.total)}%</b></div></td><td>${avg}</td></tr>`).join('')}</tbody></table></div>
    <h3 style="margin-top:24px">تفاصيل الفقرات والوثائق</h3>
    <div class="table-wrap"><table class="table"><thead><tr><th>#</th><th>الفقرة</th><th>الوثائق المطلوبة وحالتها</th><th>التقييم</th></tr></thead><tbody>
      ${items.map((it) => { let sec = ''; if (last !== it._std.$id) { last = it._std.$id; sec = `<tr class="sec"><td colspan="4">مجال ${h(it._dom.name)} — معيار ${h(it._std.name)}</td></tr>`; }
        return sec + `<tr><td><b>${it.num}</b></td><td>${h(it.text)}<br><small class="muted">المؤشر ${h(it._ind.code)}</small></td>
        <td>${it._recs.map((r) => { const n = D.evByRecord[r.$id]?.length || 0; return `<div><i class="dot st-${r._st}"></i>${h(r.name)} <small class="muted">(${STATUS[r._st]}${n ? ' · ' + n + ' ملف' : ''})</small></div>`; }).join('')}</td>
        <td class="nowrap">${it.self_level ? LEVELS[it.self_level] : '—'}${it.is_pct && it.pct_value != null ? '<br>' + +it.pct_value + '%' : ''}</td></tr>`; }).join('')}</tbody></table></div>
    <div class="signatures"><div>مسؤول التقويم المدرسي<br><br>..................</div><div>مدير المدرسة<br><br>..................</div></div>
  </div>`;
  $('#rp').onchange = (e) => { location.hash = '#/report' + (e.target.value ? '?party=' + e.target.value : ''); };
  $('#csv').onclick = () => exportCsv(items);
}

function exportCsv(items) {
  const D = S.data;
  const rows = [['المجال', 'المعيار', 'المؤشر', 'رقم الفقرة', 'الفقرة', 'الوثيقة المطلوبة', 'الحالة', 'عدد الملفات', 'المسؤول', 'التقييم الذاتي', 'النسبة', 'ملاحظة المراجع']];
  for (const it of items) for (const r of it._recs) rows.push([it._dom.name, it._std.name, it._ind.code, it.num, it.text, r.name, STATUS[r._st], D.evByRecord[r.$id]?.length || 0, it._parties.map((p) => D.partyByCode[p]?.name).join(' - '), it.self_level ? LEVELS[it.self_level] : '', it.pct_value ?? '', r.review_note || '']);
  const csv = '\uFEFF' + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `shawahed-${fmtDate(new Date()).replace(/\//g, '-')}.csv`; document.body.appendChild(a); a.click(); a.remove();
}

/* ---------------- سجل النشاط ---------------- */
async function viewActivity(params) {
  const v = shell('activity', 'سجل النشاط');
  const page = Math.max(1, Number(params.get('p') || 1)); const type = ACTIONS[params.get('type')] ? params.get('type') : ''; const per = 40;
  v.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div>';
  try {
    const { rows, total } = await S.api.activity(per, (page - 1) * per, type);
    const pages = Math.ceil(total / per);
    v.innerHTML = `<div class="pills"><button class="pill ${!type ? 'on' : ''}" data-t="">كل العمليات</button>${Object.entries(ACTIONS).map(([k, l]) => `<button class="pill ${type === k ? 'on' : ''}" data-t="${k}">${l}</button>`).join('')}</div>
    <div class="card">${rows.length ? `<div class="timeline">${rows.map((r) => `<div class="tl" style="--c:${ACTION_COLOR[r.action] || '#19a676'}"><div class="tl-h"><b>${h(r.user_name || '—')}</b><span class="badge plain st-pending">${ACTIONS[r.action] || h(r.action)}</span>${r.item_id ? `<a href="#/item/${h(r.item_id)}">الفقرة ${h(r.item_num)}</a>` : ''}<time title="${fmtDate(r.$createdAt, true)}">${ago(r.$createdAt)}</time></div><div class="tl-d">${h(r.details)}</div></div>`).join('')}</div>` : '<div class="empty"><span class="big">🕊️</span>لا يوجد نشاط بعد.</div>'}
    ${pages > 1 ? `<div class="pagination">${[...Array(pages)].map((_, i) => `<a class="${i + 1 === page ? 'active' : ''}" href="#/activity?p=${i + 1}&type=${type}">${i + 1}</a>`).join('')}</div>` : ''}</div>`;
    $$('[data-t]', v).forEach((b) => (b.onclick = () => { location.hash = '#/activity' + (b.dataset.t ? '?type=' + b.dataset.t : ''); }));
  } catch (e) { v.innerHTML = `<div class="alert alert-err">${h(errMsg(e))}</div>`; }
}

/* ---------------- المستخدمون ---------------- */
async function viewUsers(params) {
  if (!isAdmin()) { location.hash = '#/'; return; }
  const v = shell('users', 'إدارة المستخدمين');
  v.innerHTML = '<div class="skeleton"></div>';
  const D = S.data;
  const profiles = (await S.api.profiles()).sort((a, b) => a.role.localeCompare(b.role) || a.name.localeCompare(b.name, 'ar'));
  const editId = params.get('edit'); const ed = profiles.find((p) => p.$id === editId);
  const edParties = ed ? (ed.parties || '').split(',') : [];
  const files = {}; D.evidence.forEach((e) => { files[e.uploader_id] = (files[e.uploader_id] || 0) + 1; });
  const roleEmoji = { admin: '👑', reviewer: '🔍', editor: '📤', viewer: '👀' };
  v.innerHTML = `<div class="grid-2" style="grid-template-columns:1.5fr 1fr">
  <div class="card"><div class="card-title"><span class="ic">${svg('users')}</span><h3>المستخدمون (${profiles.length})</h3></div>
    <div class="ucards">${profiles.map((p) => `<div class="ucard ${p.active === false ? 'off' : ''}"><div class="uh"><span class="avatar">${h(p.name.slice(0, 1))}</span><div><b>${h(p.name)}</b>${p.active === false ? ' <small class="danger">(موقوف)</small>' : ''}<br><small class="muted" dir="ltr">${h(p.username)}</small></div></div>
      <div><span class="badge plain st-approved">${roleEmoji[p.role] || ''} ${ROLES[p.role] || h(p.role)}</span></div>
      <small class="muted">${h((p.parties || '').split(',').filter(Boolean).map((c) => D.partyByCode[c]?.name || c).join('، ') || 'بدون جهة محددة')} · 📎 ${files[p.$id] || 0} ملف</small>
      <div class="acts"><a class="btn ghost sm" href="#/users?edit=${p.$id}">تعديل</a>${p.$id !== S.me.id ? `<button class="btn ghost sm danger" data-del-user="${p.$id}">حذف</button>` : ''}</div></div>`).join('')}</div>
  </div>
  <div>
  <form class="card form" id="userForm"><div class="card-title"><span class="ic gold">${svg(ed ? 'user' : 'plus')}</span><h3>${ed ? 'تعديل: ' + h(ed.name) : 'إضافة مستخدم جديد'}</h3></div>
    <label>الاسم الكامل<input name="name" value="${h(ed?.name || '')}" required></label>
    <label>اسم الدخول (بالإنجليزية)<input name="username" value="${h(ed?.username || '')}" ${ed ? 'disabled' : 'required'} dir="ltr" pattern="[A-Za-z0-9_.]{3,40}"></label>
    <label>${ed ? 'كلمة مرور جديدة (اتركها فارغة لعدم التغيير)' : 'كلمة المرور (8 أحرف فأكثر)'}<input name="password" ${ed ? '' : 'required minlength="8"'} dir="ltr" autocomplete="new-password"></label>
    <label>الصلاحية<select name="role">${Object.entries(ROLES).map(([k, l]) => `<option value="${k}" ${(ed?.role || 'editor') === k ? 'selected' : ''}>${roleEmoji[k]} ${l}</option>`).join('')}</select></label>
    <fieldset><legend>الجهات المسؤول عنها</legend>${D.parties.map((p) => `<label class="chk"><input type="checkbox" name="parties" value="${p.code}" ${edParties.includes(p.code) ? 'checked' : ''}> ${h(p.name)}</label>`).join('')}</fieldset>
    ${ed ? `<label class="chk"><input type="checkbox" name="active" ${ed.active !== false ? 'checked' : ''}> الحساب مفعّل</label>` : ''}
    <div class="row-btns"><button class="btn gold">${svg('check')} حفظ</button>${ed ? '<a class="btn ghost" href="#/users">إلغاء</a>' : ''}</div>
  </form>
  <div class="card"><h4>الصلاحيات</h4><small><p>👑 <b>مدير النظام:</b> كل شيء، وإدارة المستخدمين والإعدادات.</p><p>🔍 <b>مراجع (لجنة التميز):</b> يرفع في كل الفقرات، ويعتمد أو يطلب التعديل.</p><p>📤 <b>مسؤول رفع:</b> يرفع ويقيّم الفقرات المسندة لجهته فقط.</p><p>👀 <b>مطّلع:</b> يشاهد الإحصائيات والملفات.</p></small></div>
  </div></div>`;
  $('#userForm').onsubmit = async (e) => {
    e.preventDefault(); const f = e.target; const b = $('button', f); b.disabled = true;
    const payload = { action: ed ? 'update' : 'create', userId: ed?.$id, name: f.name.value.trim(), username: f.username.value.trim(), password: f.password.value, role: f.role.value, parties: $$('input[name=parties]:checked', f).map((x) => x.value), active: ed ? f.active.checked : true };
    try {
      await S.api.adminUsers(payload);
      await S.api.log(S.me, ed ? 'user_edit' : 'user_add', null, (ed ? 'تعديل المستخدم: ' : 'إضافة المستخدم: ') + payload.name);
      toast('تم حفظ بيانات المستخدم'); if (location.hash === '#/users') viewUsers(new URLSearchParams()); else location.hash = '#/users';
    } catch (err) { toast(errMsg(err), 'err'); b.disabled = false; }
  };
  $$('[data-del-user]', v).forEach((b) => (b.onclick = async () => {
    if (!confirm('حذف المستخدم؟ ستبقى ملفاته المرفوعة في المنصة.')) return;
    try { await S.api.adminUsers({ action: 'delete', userId: b.dataset.delUser }); await S.api.log(S.me, 'user_delete', null, 'حذف مستخدم'); toast('تم حذف المستخدم'); viewUsers(new URLSearchParams()); }
    catch (err) { toast(errMsg(err), 'err'); }
  }));
}

/* ---------------- الإعدادات وحسابي ---------------- */
function viewSettings() {
  if (!isAdmin()) { location.hash = '#/'; return; }
  const v = shell('settings', 'إعدادات المنصة'); const st = S.data.settings; const logo = logoUrl();
  const total = S.data.evidence.reduce((n, e) => n + (e.size || 0), 0); const usedP = pct(total, 2 * 1024 ** 3);
  v.innerHTML = `<div class="grid-2">
    <form class="card form" id="setForm"><div class="card-title"><span class="ic">${svg('settings')}</span><h3>بيانات المدرسة</h3></div>
      <label>اسم المدرسة<input name="school_name" value="${h(st.school_name || '')}" required></label>
      <label>العام الدراسي / الفصل<input name="academic_year" value="${h(st.academic_year || '')}"></label>
      <label>شعار المدرسة (PNG أو JPG)<input type="file" name="logo" accept="image/png,image/jpeg,image/webp"></label>
      ${logo ? `<div class="logo-preview"><img src="${h(logo)}" alt="الشعار الحالي"><label class="chk"><input type="checkbox" name="rm"> إزالة الشعار</label></div>` : ''}
      <div><button class="btn gold">${svg('check')} حفظ الإعدادات</button></div></form>
    <div class="card"><div class="card-title"><span class="ic blue">${svg('file')}</span><h3>المساحة والبيانات</h3></div>
      <div style="display:flex;align-items:center;gap:16px"><div class="ring blue" style="--p:${usedP}"><span>${usedP}%</span></div><div><b>${size(total)}</b><br><small class="muted">مستخدم من 2 جيجابايت (الخطة المجانية)</small></div></div>
      <p style="margin-top:16px"><button class="btn ghost" id="csv2">${svg('download')} تصدير حالة كل الوثائق (CSV)</button></p>
      <div class="note info">ℹ️ مشاريع Appwrite المجانية تتوقف مؤقتًا إذا لم تُستخدم أسبوعًا كاملًا، وتُعاد بضغطة زر من لوحة Appwrite.</div></div>
  </div>`;
  $('#csv2').onclick = () => exportCsv(S.data.items);
  $('#setForm').onsubmit = async (e) => {
    e.preventDefault(); const f = e.target; const b = $('button', f); b.disabled = true;
    try {
      await S.api.saveSetting('school_name', f.school_name.value.trim());
      await S.api.saveSetting('academic_year', f.academic_year.value.trim());
      if (f.logo.files[0]) await S.api.saveSetting('logo', await S.api.uploadLogo(f.logo.files[0]));
      else if (f.rm?.checked) await S.api.saveSetting('logo', '');
      await S.api.log(S.me, 'settings', null, 'تحديث الإعدادات');
      await refresh(); toast('تم حفظ الإعدادات'); viewSettings();
    } catch (err) { toast(errMsg(err), 'err'); b.disabled = false; }
  };
}

function viewProfile() {
  const v = shell('', 'حسابي'); const D = S.data;
  const dark = document.documentElement.dataset.theme === 'dark'; const sz = pref.get('size', 'md');
  v.innerHTML = `<div class="grid-2">
    <div class="card"><div class="card-title"><span class="avatar" style="width:52px;height:52px;font-size:1.3rem">${h(S.me.name.slice(0, 1))}</span><h3>${h(S.me.name)}</h3></div>
      <dl class="dl"><dt>اسم الدخول</dt><dd dir="ltr" style="text-align:right">${h(S.me.username)}</dd><dt>الصلاحية</dt><dd>${ROLES[S.me.role]}</dd>
      <dt>الجهات المسؤول عنها</dt><dd>${h(S.me.parties.map((p) => D.partyByCode[p]?.name || p).join('، ') || '—')}</dd></dl>
      <h4 style="margin-top:22px">🎨 المظهر وسهولة القراءة</h4>
      <div class="row-btns"><div class="seg"><button data-th="light" class="${!dark ? 'on' : ''}">${svg('sun')}نهاري</button><button data-th="dark" class="${dark ? 'on' : ''}">${svg('moon')}ليلي</button></div>
      <div class="seg">${[['md', 'عادي'], ['lg', 'كبير'], ['xl', 'كبير جدًا']].map(([k, l]) => `<button data-sz="${k}" class="${sz === k ? 'on' : ''}">${svg('text')}${l}</button>`).join('')}</div></div>
      <p class="muted"><small>⌨️ اختصار: اضغط <code>Ctrl + K</code> أو <code>/</code> في أي صفحة للبحث السريع.</small></p>
    </div>
    <form class="card form" id="pwForm"><div class="card-title"><span class="ic gold">${svg('settings')}</span><h3>تغيير كلمة المرور</h3></div>
      <label>كلمة المرور الحالية<input type="password" name="old" required dir="ltr" autocomplete="current-password"></label>
      <label>كلمة المرور الجديدة<input type="password" name="n1" required minlength="8" dir="ltr" autocomplete="new-password"></label>
      <label>تأكيد كلمة المرور الجديدة<input type="password" name="n2" required dir="ltr" autocomplete="new-password"></label><div><button class="btn">حفظ</button></div></form></div>`;
  $$('[data-th]', v).forEach((b) => (b.onclick = () => { pref.set('theme', b.dataset.th); applyPrefs(); viewProfile(); }));
  $$('[data-sz]', v).forEach((b) => (b.onclick = () => { pref.set('size', b.dataset.sz); applyPrefs(); viewProfile(); }));
  $('#pwForm').onsubmit = async (e) => {
    e.preventDefault(); const f = e.target;
    if (f.n1.value !== f.n2.value) { toast('تأكيد كلمة المرور غير مطابق', 'err'); return; }
    try { await S.api.changePassword(f.old.value, f.n1.value); toast('تم تغيير كلمة المرور'); f.reset(); } catch (err) { toast(errMsg(err), 'err'); }
  };
}

/* ---------------- الموجّه ---------------- */
async function render() {
  if (!S.me) { await viewLogin(); return; }
  if (!S.data) {
    loading('جارٍ تحميل البيانات…');
    try { await refresh(); }
    catch (e) {
      document.body.innerHTML = `<div class="loading"><div class="alert alert-err">${h(errMsg(e))}</div><p class="muted">إن كان مشروع Appwrite متوقفًا، أعد تشغيله من لوحة Appwrite ثم حاول مجددًا.</p><div class="row-btns"><button class="btn" onclick="location.reload()">إعادة المحاولة</button><button class="btn ghost" id="lo">تسجيل الخروج</button></div></div>`;
      $('#lo').onclick = async () => { await S.api.logout(); location.reload(); };
      return;
    }
  }
  const [path, qs] = (location.hash.slice(1) || '/').split('?');
  const params = new URLSearchParams(qs || '');
  const parts = path.split('/').filter(Boolean);
  window.scrollTo(0, 0);
  switch (parts[0]) {
    case undefined: return viewDashboard(params);
    case 'tasks': return viewTasks();
    case 'items': return viewItems(params);
    case 'item': return viewItem(parts[1]);
    case 'report': return viewReport(params);
    case 'activity': return viewActivity(params);
    case 'users': return viewUsers(params);
    case 'settings': return viewSettings();
    case 'profile': return viewProfile();
    case 'committees': return viewCommittees();
    case 'committee': return viewCommittee(decodeURIComponent(parts[1] || ''));
    case 'files': return viewFiles();
    case 'file': return viewFile(decodeURIComponent(parts[1] || ''));
    case 'rec': return viewURec(decodeURIComponent(parts[1] || ''));
    default: location.hash = '#/';
  }
}

document.addEventListener('keydown', (e) => {
  if (!S.me || !S.data) return;
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
  if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) { e.preventDefault(); openPalette(); }
});

(async function start() {
  applyPrefs();
  loading();
  try { S.cfg = await (await fetch('config.json', { cache: 'no-store' })).json(); } catch { S.cfg = {}; }
  S.cfg.loginDomain ||= 'shawahed.example.com';
  try { S.struct = await (await fetch('data/structure.json?v=4')).json(); } catch { S.struct = { committees: [], records: [], files: [] }; }
  S.api = createBackend(S.cfg);
  S.me = await S.api.me();
  window.addEventListener('hashchange', () => { $$('.modal').forEach((m) => m.remove()); render(); });
  render();
})();
