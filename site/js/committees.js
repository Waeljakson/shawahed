// منصة الشواهد — اللجان والسجلات الموحّدة وملفات المعايير (النسب التلقائي)
/* global S, $, $$, h, pct, bar, badge, svg, shell, fx, count, toast, errMsg, refresh, canReview, canEditItem, isAdmin, previewFile, downloadFile, ago, size, ext, STATUS */
'use strict';

/* ---------- بناء الخريطة: السجل الموحّد ← كل الوثائق المطلوبة في الفقرات ---------- */
function indexStructure(D) {
  const st = S.struct || { committees: [], records: [], files: [] };
  const comById = Object.fromEntries(st.committees.map((c) => [c.key, { ...c, members: (D.cmembers || {})[c.key] || [], urecs: [] }]));
  const other = { key: 'other', name: 'سجلات أخرى', icon: '📎', color: '#66796f', desc: 'وثائق أضافها مدير النظام', members: [], urecs: [] };
  const alias = {};
  st.records.forEach((r) => r.aliases.forEach((a) => { alias[a] = r; }));
  const U = {};
  for (const rec of D.records) {
    const def = alias[rec.name];
    const key = def ? def.key : 'x' + Array.from(rec.name).reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36);
    if (!U[key]) {
      const c = def ? comById[def.committee] : other;
      U[key] = { key, title: def ? def.title : rec.name, c, records: [], items: [] };
      c.urecs.push(U[key]);
    }
    U[key].records.push(rec);
    rec._u = U[key];
  }
  for (const u of Object.values(U)) {
    u.items = [...new Set(u.records.map((r) => D.itemById[r.item_id]).filter(Boolean))].sort((a, b) => a.num - b.num);
    u.stds = [...new Set(u.items.map((i) => i._std))];
    const rows = u.records.flatMap((r) => D.evByRecord[r.$id] || []);
    const byFile = {};
    rows.forEach((ev) => { (byFile[ev.file_id] ||= []).push(ev); });
    u.files = Object.values(byFile).map((g) => ({ ev: g[0], rows: g, missing: u.records.length - new Set(g.map((x) => x.record_id)).size }));
    u.files.sort((a, b) => new Date(b.ev.$createdAt) - new Date(a.ev.$createdAt));
    u.cnt = count(u.records);
    const c = u.cnt;
    u.st = c.total && c.approved === c.total ? 'approved' : c.rejected ? 'rejected' : c.uploaded || (c.approved && c.pending) ? 'uploaded' : c.pending === c.total ? 'pending' : 'uploaded';
    u.needsSync = u.files.some((f) => f.missing > 0);
  }
  D.urecs = U;
  D.committees = [...st.committees.map((c) => comById[c.key]), ...(other.urecs.length ? [other] : [])];
  D.committees.forEach((c) => { c.cnt = count(c.urecs.flatMap((u) => u.records)); c.done = c.urecs.filter((u) => u.st === 'approved').length; });
  D.files = st.files.map((f) => {
    const std = D.standards.find((s) => s.code === f.code);
    const items = D.items.filter((i) => i._std === std);
    const urecs = [...new Set(items.flatMap((i) => i._recs.map((r) => r._u)))].filter(Boolean);
    return { ...f, std, items, urecs, cnt: count(items.flatMap((i) => i._recs)) };
  }).filter((f) => f.std);
}
window.indexStructure = indexStructure;

const canEditU = (u) => canReview() || u.items.some((it) => canEditItem(it));
const avatars = (members, n = 5) => `<span class="avs">${members.slice(0, n).map((m) => `<i title="${h(m.name)} — ${h(m.role)}">${h(m.name.slice(0, 1))}</i>`).join('')}${members.length > n ? `<i class="more">+${members.length - n}</i>` : ''}</span>`;
const stdChips = (u) => u.stds.map((s) => `<span class="chip">${h(s.name)}</span>`).join('');

/* ---------- شريط اللجان في لوحة الإنجاز ---------- */
window.committeeStrip = function () {
  const D = S.data; if (!D.committees?.length) return '';
  return `<section class="card cm-strip" data-reveal><div class="card-title"><span class="ic gold">${svg('users')}</span><h3>إنجاز اللجان</h3><a class="btn ghost sm" href="#/committees">كل اللجان</a></div>
    <div class="cm-mini">${D.committees.map((c) => { const p = pct(c.cnt.submitted, c.cnt.total); return `<a href="#/committee/${c.key}" class="cm-m" style="--cc:${c.color}"><div class="ring" style="--p:${p};--c:${c.color};--sz:64px"><span>${c.icon}</span></div><b>${h(c.name.replace(/^لجنة |^فريق /, ''))}</b><small>${p}%</small></a>`; }).join('')}</div></section>`;
};

/* ---------- اللجان ---------- */
function viewCommittees() {
  const v = shell('committees', 'اللجان والسجلات');
  const D = S.data;
  const totalU = Object.keys(D.urecs).length; const doneU = Object.values(D.urecs).filter((u) => u.st === 'approved').length;
  const sharedU = Object.values(D.urecs).filter((u) => u.items.length > 1).length;
  v.innerHTML = `
  <section class="hero" data-reveal><div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
    <div class="hero-grid"><div>
      <span class="hello"><i class="pulse"></i> ارفع مرة واحدة… ويُنسب تلقائيًا</span>
      <h2>${D.committees.length} لجان · <span class="grad-text">${totalU}</span> سجلًا موحّدًا</h2>
      <p>كل سجل ترفعه من لجنته يُنسب آليًا لكل الفقرات والمعايير التي تطلبه في الدليل الاسترشادي. ${sharedU} سجلًا مشتركًا بين أكثر من فقرة — ارفعه مرة واحدة فقط.</p>
      <div class="ctas"><a class="btn gold shine" href="#/files">${svg('file')} ملفات المعايير</a><a class="btn glass" href="#/tasks">${svg('tasks')} مهامي</a></div>
    </div>
    <div class="flow-viz" aria-hidden="true">
      <div class="fv-col"><span class="fv-node gold">📤 رفع</span></div>
      <svg viewBox="0 0 120 160" class="fv-lines"><path d="M0 80 C60 80 60 20 120 20"/><path d="M0 80 C60 80 60 80 120 80"/><path d="M0 80 C60 80 60 140 120 140"/></svg>
      <div class="fv-col"><span class="fv-node">📁 معيار</span><span class="fv-node">📄 فقرة</span><span class="fv-node">📊 تقرير</span></div>
    </div></div>
    <div class="hero-legend" style="justify-content:flex-start;margin-top:14px"><span>✅ ${doneU} سجل معتمد بالكامل</span></div>
  </section>
  <section class="cm-grid">${D.committees.map((c, i) => { const p = pct(c.cnt.submitted, c.cnt.total); const ap = pct(c.cnt.approved, c.cnt.total);
    return `<a class="cm-card" href="#/committee/${c.key}" data-reveal data-delay="${(i % 4) * 70}" style="--cc:${c.color}">
      <span class="cm-glow"></span>
      <div class="cm-top"><span class="cm-ic">${c.icon}</span><div class="ring" style="--p:${p};--c:${c.color};--sz:70px"><span>${p}%</span></div></div>
      <h3>${h(c.name)}</h3><p>${h(c.desc)}</p>
      <div class="kv"><span>الاعتماد</span>${bar(ap, 'green')}<b>${ap}%</b></div>
      <div class="cm-foot"><span>📂 ${c.urecs.length} سجل</span><span>✅ ${c.done}</span>${c.members.length ? avatars(c.members, 4) : ''}</div></a>`; }).join('')}</section>`;
  fx(v);
}

function viewCommittee(key) {
  const D = S.data; const c = D.committees.find((x) => x.key === key);
  if (!c) { location.hash = '#/committees'; return; }
  const v = shell('committees', c.name);
  const p = pct(c.cnt.submitted, c.cnt.total);
  const order = { rejected: 0, pending: 1, uploaded: 2, approved: 3 };
  const list = [...c.urecs].sort((a, b) => order[a.st] - order[b.st] || b.items.length - a.items.length);
  v.innerHTML = `
  <nav class="crumbs"><a href="#/committees">اللجان</a> › ${h(c.name)}</nav>
  <section class="cm-hero" data-reveal style="--cc:${c.color}">
    <div class="blob b1"></div><div class="blob b2"></div>
    <div class="cm-hero-in">
      <span class="cm-ic xl">${c.icon}</span>
      <div style="flex:1"><h2>${h(c.name)}</h2><p>${h(c.desc)}</p>
        <div class="ih-stats"><span><b>${c.urecs.length}</b>سجل</span><span><b>${c.cnt.submitted}/${c.cnt.total}</b>وثيقة منسوبة</span><span><b>${c.done}</b>معتمد بالكامل</span></div></div>
      <div class="ring" style="--p:${p};--c:#f7e3a3;--sz:110px"><span>${p}%</span></div>
    </div>
    <div class="members">${c.members.map((m, i) => `<span class="mem" style="animation-delay:${i * 60}ms"><i>${h(m.name.slice(0, 1))}</i><span><b>${h(m.name)}</b><small>${h(m.role)}</small></span></span>`).join('')}
      ${c.key !== 'other' && isAdmin() ? `<button class="mem add" id="editMem">${c.members.length ? '✎ تعديل الأعضاء' : '＋ إضافة أعضاء اللجنة'}</button>` : ''}
      ${!c.members.length && !isAdmin() ? '<small style="opacity:.7">لم يُضف أعضاء اللجنة بعد</small>' : ''}</div>
  </section>
  <div class="pills"><button class="pill on" data-f="">الكل <b>${list.length}</b></button>${['pending', 'rejected', 'uploaded', 'approved'].map((k) => `<button class="pill" data-f="${k}">${STATUS[k]} <b>${list.filter((u) => u.st === k).length}</b></button>`).join('')}</div>
  <section class="u-grid">${list.map((u, i) => urecCard(u, i)).join('')}</section>`;
  fx(v);
  const em = $('#editMem', v);
  if (em) em.onclick = () => editMembers(c);
  $$('[data-f]', v).forEach((b) => (b.onclick = () => { $$('[data-f]', v).forEach((x) => x.classList.toggle('on', x === b)); $$('.u-card', v).forEach((card) => { card.style.display = !b.dataset.f || card.dataset.st === b.dataset.f ? '' : 'none'; }); }));
}

function urecCard(u, i = 0) {
  const p = pct(u.cnt.submitted, u.cnt.total);
  return `<a class="u-card s-${u.st}" href="#/rec/${u.key}" data-st="${u.st}" data-reveal data-delay="${(i % 3) * 60}" style="--cc:${u.c.color}">
    <div class="u-top"><span class="u-ic">${u.st === 'approved' ? '✓' : u.c.icon}</span><h4>${h(u.title)}</h4>${badge(u.st)}</div>
    <div class="u-link">🔗 يُنسب إلى <b>${u.items.length}</b> ${u.items.length > 2 ? 'فقرات' : 'فقرة'} في <b>${u.stds.length}</b> ${u.stds.length > 2 ? 'معايير' : 'معيار'}</div>
    <div class="u-nums">${u.items.map((it) => `<span class="n-dot st-${it._recs.find((r) => r._u === u)?._st || 'pending'}">${it.num}</span>`).join('')}</div>
    <div class="kv" style="margin:0">${bar(p, u.st === 'approved' ? 'green' : 'gold')}<b>${u.files.length} 📎</b></div></a>`;
}

/* ---------- السجل الموحّد: رفع مرة واحدة ونسب تلقائي ---------- */
function viewURec(key) {
  const D = S.data; const u = D.urecs[key];
  if (!u) { location.hash = '#/committees'; return; }
  const v = shell('committees', u.title);
  const edit = canEditU(u); const rev = canReview();
  const maxMb = D.settings.max_upload_mb || 30;
  const p = pct(u.cnt.submitted, u.cnt.total);
  const byStd = u.stds.map((s) => ({ s, its: u.items.filter((i) => i._std === s) }));
  const note = u.records.find((r) => r._st === 'rejected' && r.review_note)?.review_note;
  v.innerHTML = `
  <nav class="crumbs"><a href="#/committees">اللجان</a> › <a href="#/committee/${u.c.key}">${h(u.c.name)}</a> › ${h(u.title)}</nav>
  <section class="cm-hero" data-reveal style="--cc:${u.c.color}">
    <div class="blob b1"></div><div class="blob b2"></div>
    <div class="cm-hero-in">
      <span class="cm-ic xl">${u.c.icon}</span>
      <div style="flex:1"><span class="hello">${h(u.c.name)}</span><h2 style="margin-top:8px">${h(u.title)}</h2>
        <div class="ih-stats"><span><b>${u.items.length}</b>فقرة مرتبطة</span><span><b>${u.stds.length}</b>معيار</span><span><b>${u.files.length}</b>ملف</span><span>${badge(u.st)}</span></div></div>
      <div class="ring" style="--p:${p};--c:#f7e3a3;--sz:110px"><span>${p}%</span></div>
    </div>
  </section>

  <div class="grid-2 urec-grid">
    <div>
      ${note ? `<div class="note err" style="margin-bottom:14px">✎ ملاحظة المراجع: ${h(note)}</div>` : ''}
      ${edit ? `<div class="card upl-card" data-reveal>
        <div class="card-title"><span class="ic">${svg('upload')}</span><h3>رفع الشواهد</h3></div>
        <form id="uUp"><label class="drop big"><input type="file" multiple aria-label="اختيار ملفات"><span class="ic gold">${svg('upload')}</span><span class="dt">اسحب الملفات هنا أو اضغط للاختيار<small>PDF · Word · Excel · PowerPoint · صور · فيديو — حتى ${h(maxMb)} م.ب للملف</small></span></label>
          <div class="auto-note">⚡ سيُنسب كل ملف تلقائيًا إلى <b>${u.items.length}</b> ${u.items.length > 2 ? 'فقرات' : 'فقرة'}: ${u.items.map((i) => `<span class="n-dot">${i.num}</span>`).join('')}</div>
          <div class="uprog"><i></i></div>
          <button class="btn gold shine lg block" style="margin-top:12px">${svg('upload')} رفع ونسب تلقائي</button></form></div>` : ''}
      <div class="card" data-reveal><div class="card-title"><span class="ic blue">${svg('file')}</span><h3>الملفات المرفوعة (${u.files.length})</h3>
        ${u.needsSync && (rev || edit) ? `<button class="btn ghost sm" id="sync">🔗 إكمال النسب لكل الفقرات</button>` : ''}</div>
        ${u.files.length ? `<ul class="files">${u.files.map((f) => { const e = ext(f.ev.name); return `<li><span class="ext ext-${h(e)}">${h(e.toUpperCase().slice(0, 4))}</span>
          <span class="fn"><button data-pv="${f.ev.$id}">${h(f.ev.name)}</button><small>${size(f.ev.size || 0)} · ${h(f.ev.uploader_name || '—')} · ${ago(f.ev.$createdAt)} · 🔗 ${f.rows.length}/${u.records.length}</small></span>
          <button class="icon-btn" data-pv="${f.ev.$id}" aria-label="معاينة">${svg('eye')}</button><button class="icon-btn" data-dl="${f.ev.$id}" aria-label="تنزيل">${svg('download')}</button>
          ${rev || (edit && f.ev.uploader_id === S.me.id) ? `<button class="icon-btn danger" data-del="${f.ev.file_id}" aria-label="حذف">${svg('trash')}</button>` : ''}</li>`; }).join('')}</ul>` : '<div class="empty"><span class="big">📭</span>لم تُرفع ملفات لهذا السجل بعد</div>'}
        ${rev && u.files.length ? `<form class="review" id="uRev" style="margin-top:14px"><input name="note" placeholder="ملاحظة المراجع (مطلوبة عند طلب التعديل)"><button value="approve" class="btn green sm">${svg('check')} اعتماد في كل الفقرات</button><button value="reject" class="btn red sm">طلب تعديل</button></form>` : ''}
      </div>
    </div>
    <div class="card map-card" data-reveal>
      <div class="card-title"><span class="ic gold">${svg('map')}</span><h3>خريطة النسب التلقائي</h3></div>
      <div class="nmap">
        <div class="nm-src" style="--cc:${u.c.color}"><span>${u.c.icon}</span><b>${h(u.title)}</b></div>
        ${byStd.map(({ s, its }, k) => `<div class="nm-branch" style="--d:${k * 0.15}s"><div class="nm-std">📁 ${h(D.files?.find((f) => f.std === s)?.name || 'معيار ' + s.name)}</div>
          <div class="nm-items">${its.map((it) => { const r = it._recs.find((x) => x._u === u); return `<a class="nm-item st-${r?._st || 'pending'}" href="#/item/${it.$id}"><span class="li-n">${it.num}</span><span>${h(it.text.length > 70 ? it.text.slice(0, 70) + '…' : it.text)}</span>${badge(r?._st || 'pending')}</a>`; }).join('')}</div></div>`).join('')}
      </div>
    </div>
  </div>`;
  fx(v);
  const act = async (fn, okMsg, btn, after) => {
    if (btn) btn.disabled = true;
    try { await fn(); await refresh(); if (okMsg) toast(okMsg); viewURec(key); if (after) after(); }
    catch (e) { toast(errMsg(e), 'err'); if (btn) btn.disabled = false; }
  };
  const form = $('#uUp', v);
  if (form) {
    const drop = $('.drop', form); const input = $('input', form); const label = $('.dt', drop); const orig = label.innerHTML;
    ['dragenter', 'dragover'].forEach((e) => drop.addEventListener(e, () => drop.classList.add('over')));
    ['dragleave', 'drop'].forEach((e) => drop.addEventListener(e, () => drop.classList.remove('over')));
    input.onchange = () => { const n = input.files.length; if (!n) { label.innerHTML = orig; drop.classList.remove('has'); return; } label.innerHTML = `${n === 1 ? 'ملف واحد' : n + ' ملفات'} جاهزة<small>${h([...input.files].slice(0, 3).map((x) => x.name).join('، '))}${n > 3 ? '…' : ''}</small>`; drop.classList.add('has'); };
    form.onsubmit = (e) => {
      e.preventDefault(); const files = [...input.files]; const btn = $('button', form);
      if (!files.length) { toast('اختر ملفًا واحدًا على الأقل', 'err'); return; }
      const big = files.find((x) => x.size > maxMb * 1048576); if (big) { toast(`الملف «${big.name}» أكبر من ${maxMb} م.ب`, 'err'); return; }
      const pr = $('.uprog', form); pr.classList.add('on'); btn.textContent = 'جارٍ الرفع والنسب…';
      act(async () => {
        await S.api.uploadFiles(u.records, files, S.me, (i, n, pp) => { $('i', pr).style.width = ((i + (pp || 0) / 100) / n) * 100 + '%'; btn.textContent = `${i + 1}/${n} · ${Math.round(pp || 0)}%`; });
        await S.api.log(S.me, 'upload', u.items[0], `رفع ${files.length} ملف في «${u.title}» ونسبه إلى ${u.items.length} فقرة`);
      }, null, btn, () => window.FX?.celebrate('تم الرفع والنسب التلقائي ✨', `«${h(u.title)}» نُسب إلى ${u.items.length} فقرة في ${u.stds.length} معيار`, u.items.map((i) => i.num)));
    };
  }
  const evById = (id) => u.files.find((f) => f.ev.$id === id)?.ev;
  $$('[data-pv]', v).forEach((b) => (b.onclick = () => previewFile(evById(b.dataset.pv))));
  $$('[data-dl]', v).forEach((b) => (b.onclick = () => downloadFile(evById(b.dataset.dl))));
  $$('[data-del]', v).forEach((b) => (b.onclick = () => {
    const f = u.files.find((x) => x.ev.file_id === b.dataset.del);
    const all = D.evidence.filter((x) => x.file_id === f.ev.file_id);
    if (!confirm(`حذف «${f.ev.name}» من كل الفقرات المرتبطة (${all.length})؟`)) return;
    act(async () => { await S.api.deleteEvidence(all); await S.api.log(S.me, 'delete_file', u.items[0], `حذف «${f.ev.name}» من «${u.title}»`); }, 'تم حذف الملف', b);
  }));
  const sync = $('#sync', v);
  if (sync) sync.onclick = () => act(async () => {
    let n = 0;
    for (const f of u.files) { const have = new Set(f.rows.map((x) => x.record_id)); const miss = u.records.filter((r) => !have.has(r.$id)); if (miss.length) { await S.api.linkFile({ file_id: f.ev.file_id, name: f.ev.name, size: f.ev.size, mime: f.ev.mime }, miss, S.me); n += miss.length; } }
    await S.api.log(S.me, 'upload', u.items[0], `إكمال نسب ملفات «${u.title}» (${n} ربط)`);
  }, 'تم نسب الملفات لكل الفقرات المرتبطة 🔗', sync);
  const rf = $('#uRev', v);
  if (rf) $$('button', rf).forEach((b) => (b.onclick = (e) => {
    e.preventDefault(); const noteV = rf.note.value.trim(); const d = b.value;
    if (d === 'reject' && !noteV) { toast('اكتب ملاحظة توضح المطلوب تعديله', 'err'); rf.note.focus(); return; }
    act(async () => {
      const now = new Date().toISOString();
      for (const r of u.records) if ((D.evByRecord[r.$id] || []).length) await S.api.updateRecord(r.$id, { status: d === 'approve' ? 'approved' : 'rejected', review_note: noteV || null, reviewed_by_name: S.me.name, reviewed_at: now });
      await S.api.log(S.me, d, u.items[0], `${d === 'approve' ? 'اعتماد' : 'طلب تعديل'} «${u.title}» في ${u.items.length} فقرة${noteV ? ' — ' + noteV : ''}`);
    }, d === 'approve' ? null : 'تم إرسال طلب التعديل', b, d === 'approve' ? () => window.FX?.celebrate('تم الاعتماد ✅', `اعتُمد «${h(u.title)}» في ${u.items.length} فقرة`, u.items.map((i) => i.num)) : null);
  }));
}

/* ---------- ملفات المعايير ---------- */
function viewFiles() {
  const v = shell('files', 'ملفات المعايير');
  const D = S.data;
  v.innerHTML = `
  <section class="hero" data-reveal><div class="blob b1"></div><div class="blob b2"></div>
    <div class="hero-grid"><div><span class="hello"><i class="pulse"></i> ملفات التقويم المدرسي</span>
      <h2><span class="grad-text">${D.files.length}</span> ملفات وفق معايير الدليل</h2>
      <p>كل ملف يتجمّع تلقائيًا من السجلات التي ترفعها اللجان. افتح الملف لترى ما اكتمل وما ينقصه.</p></div></div></section>
  <section class="folders">${D.files.map((f, i) => { const p = pct(f.cnt.submitted, f.cnt.total); const ap = pct(f.cnt.approved, f.cnt.total); const dc = f.std ? D.domainById[f.std.domain_id]?._c : ['#19a676', '#0a3a2d'];
    return `<a class="folder" href="#/file/${f.code}" data-reveal data-delay="${(i % 4) * 70}" style="--c1:${dc[0]};--c2:${dc[1]}">
      <span class="tab"></span><div class="paper p1"></div><div class="paper p2"></div>
      <div class="f-body"><div class="f-top"><span class="f-ic">${f.icon}</span><span class="f-code">${h(f.code)}</span></div>
        <h3>${h(f.name)}</h3><small>${f.items.length} فقرة · ${f.urecs.length} سجل</small>
        <div class="kv" style="margin:8px 0 2px"><span>الرفع</span>${bar(p, 'gold')}<b>${p}%</b></div>
        <div class="kv" style="margin:0"><span>الاعتماد</span>${bar(ap, 'green')}<b>${ap}%</b></div></div></a>`; }).join('')}</section>`;
  fx(v);
}

function viewFile(code) {
  const D = S.data; const f = D.files.find((x) => x.code === code);
  if (!f) { location.hash = '#/files'; return; }
  const v = shell('files', f.name);
  const p = pct(f.cnt.submitted, f.cnt.total);
  const groups = D.committees.map((c) => ({ c, us: f.urecs.filter((u) => u.c === c) })).filter((g) => g.us.length);
  const missing = f.urecs.filter((u) => u.st === 'pending' || u.st === 'rejected').length;
  v.innerHTML = `
  <nav class="crumbs"><a href="#/files">ملفات المعايير</a> › ${h(f.name)}</nav>
  <section class="cm-hero" data-reveal style="--cc:${D.domainById[f.std.domain_id]?._c[0] || '#19a676'}"><div class="blob b1"></div><div class="blob b2"></div>
    <div class="cm-hero-in"><span class="cm-ic xl">${f.icon}</span>
      <div style="flex:1"><span class="hello">مجال ${h(D.domainById[f.std.domain_id]?.name)} · معيار ${h(f.code)}</span><h2 style="margin-top:8px">${h(f.name)}</h2>
        <div class="ih-stats"><span><b>${f.items.length}</b>فقرة</span><span><b>${f.urecs.length}</b>سجل مطلوب</span><span><b>${missing}</b>ينقص</span><span><b>${f.cnt.approved}/${f.cnt.total}</b>معتمد</span></div></div>
      <div class="ring" style="--p:${p};--c:#f7e3a3;--sz:110px"><span>${p}%</span></div></div></section>
  <div class="grid-2">
    <div class="card" data-reveal><div class="card-title"><span class="ic">${svg('users')}</span><h3>السجلات المطلوبة حسب اللجنة</h3></div>
      ${groups.map(({ c, us }) => `<div class="fg"><div class="fg-h" style="--cc:${c.color}"><span>${c.icon}</span><b>${h(c.name)}</b><small>${us.filter((u) => u.st === 'approved').length}/${us.length}</small></div>
        ${us.map((u) => `<a class="list-item" href="#/rec/${u.key}"><span class="dot st-${u.st}"></span><span class="li-t">${h(u.title)}<br><small class="muted">🔗 ${u.items.length} فقرة · 📎 ${u.files.length} ملف</small></span>${badge(u.st)}</a>`).join('')}</div>`).join('')}
    </div>
    <div class="card" data-reveal><div class="card-title"><span class="ic gold">${svg('items')}</span><h3>فقرات الملف</h3></div>
      ${f.items.map((it) => { const c = count(it._recs); const pp = pct(c.submitted, c.total); return `<a class="list-item" href="#/item/${it.$id}"><span class="li-n">${it.num}</span><span class="li-t">${h(it.text)}</span><span class="li-p">${bar(pp, c.approved === c.total ? 'green' : '')}${pp}%</span></a>`; }).join('')}
    </div>
  </div>`;
  fx(v);
}

function editMembers(c) {
  const m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role', 'dialog');
  m.innerHTML = `<div class="modal-box" style="width:min(560px,100%)"><div class="modal-head"><span class="cm-dot" style="background:${c.color}">${c.icon}</span><h3>أعضاء ${h(c.name)}</h3><button class="icon-btn" id="mx" aria-label="إغلاق">${svg('close')}</button></div>
    <form class="form" style="padding:18px" id="mf"><label>اكتب كل عضو في سطر: الاسم - الصفة<textarea name="t" rows="9" placeholder="مثال:&#10;فلان الفلاني - رئيس اللجنة&#10;فلان الفلاني - مقرر&#10;فلان الفلاني - عضو">${h(c.members.map((x) => `${x.name} - ${x.role}`).join('\n'))}</textarea></label>
    <small class="muted">🔒 تُحفظ الأسماء في قاعدة البيانات المحمية، ولا تظهر إلا لمستخدمي المنصة.</small>
    <div><button class="btn gold">${svg('check')} حفظ الأعضاء</button></div></form></div>`;
  document.body.appendChild(m);
  const close = () => m.remove();
  $('#mx', m).onclick = close; m.addEventListener('click', (e) => { if (e.target === m) close(); });
  $('#mf', m).onsubmit = async (e) => {
    e.preventDefault(); const b = $('button', e.target); b.disabled = true;
    const members = e.target.t.value.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [name, ...r] = l.split(/\s+[-–—]\s+/); return { name: name.trim().slice(0, 80), role: (r.join(' - ') || 'عضو').trim().slice(0, 60) }; }).slice(0, 30);
    try { await S.api.saveMembers(c.key, members); await refresh(); close(); toast('تم حفظ أعضاء اللجنة 👥'); viewCommittee(c.key); window.FX?.confetti(); }
    catch (err) { toast(errMsg(err), 'err'); b.disabled = false; }
  };
}
