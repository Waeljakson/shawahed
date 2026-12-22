// منصة الشواهد — محرك الحركة والمؤثرات (بدون مكتبات خارجية)
'use strict';
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  /* ---- جزيئات متحركة متصلة داخل الأقسام الداكنة ---- */
  function particles(host) {
    if (reduce || host.querySelector(':scope > canvas.px')) return;
    const cv = document.createElement('canvas'); cv.className = 'px'; cv.setAttribute('aria-hidden', 'true');
    host.prepend(cv);
    const ctx = cv.getContext('2d'); const dpr = Math.min(2, devicePixelRatio || 1);
    let W = 0, H = 0, pts = [], mouse = null, visible = true;
    const resize = () => {
      W = host.clientWidth; H = host.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(18, Math.min(60, Math.round((W * H) / 14000)));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, r: Math.random() * 1.8 + 0.6, g: Math.random() < 0.35 }));
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(host);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(host);
    host.addEventListener('mousemove', (e) => { const r = host.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    host.addEventListener('mouseleave', () => { mouse = null; });
    const tick = () => {
      if (!cv.isConnected) { ro.disconnect(); io.disconnect(); return; }
      if (visible && !document.hidden) {
        ctx.clearRect(0, 0, W, H);
        for (const p of pts) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
          if (mouse) { const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy); if (d < 110) { p.x += dx / d * 0.9; p.y += dy / d * 0.9; } }
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = p.g ? 'rgba(247,227,163,.9)' : 'rgba(255,255,255,.55)'; ctx.fill();
        }
        for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 105) { ctx.strokeStyle = `rgba(212,165,55,${(1 - d / 105) * 0.28})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---- ميلان ثلاثي الأبعاد مع لمعة ---- */
  function tilt(el) {
    if (reduce || !fine || el.dataset.tilt) return; el.dataset.tilt = 1;
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5; const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-4px)`;
      el.style.setProperty('--mx', (x + 0.5) * 100 + '%'); el.style.setProperty('--my', (y + 0.5) * 100 + '%');
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  }

  /* ---- تعبئة الحلقات والأشرطة من الصفر ---- */
  function animateFill(root) {
    if (reduce) return;
    root.querySelectorAll('.ring:not([data-fx])').forEach((r) => {
      r.dataset.fx = 1; const p = r.style.getPropertyValue('--p'); if (!p) return;
      r.style.setProperty('--p', 0); setTimeout(() => r.style.setProperty('--p', p), 120 + Math.random() * 250);
    });
    root.querySelectorAll('.progress > span:not([data-fx]), .stack-bar > i:not([data-fx])').forEach((s) => {
      s.dataset.fx = 1; const w = s.style.width; s.style.width = '0'; setTimeout(() => { s.style.width = w; }, 150 + Math.random() * 300);
    });
    root.querySelectorAll('.heatmap .cell:not([data-fx])').forEach((c, i) => { c.dataset.fx = 1; c.style.animationDelay = (i * 18) + 'ms'; c.classList.add('pop-in'); });
    root.querySelectorAll('.n-dot:not([data-fx])').forEach((c, i) => { c.dataset.fx = 1; c.style.animationDelay = (i % 30) * 25 + 'ms'; c.classList.add('pop-in'); });
  }

  function apply(root = document) {
    root.querySelectorAll('.hero, .cm-hero, .auth-art, .item-hero').forEach(particles);
    root.querySelectorAll('.cm-card, .folder, .domain, .u-card, .icard').forEach(tilt);
    animateFill(root);
  }


  /* ---- المجموعة الشمسية: الشعار في المركز والمجالات والمعايير تدور حوله ---- */
  function solar(host, logo, files) {
    if (!host) return;
    const DOM = [['الإدارة المدرسية', '#2fd393', '#0e7a57', '🏫'], ['التعليم والتعلم', '#7fb2ff', '#2f6fd3', '📘'], ['نواتج التعلم', '#ffe08a', '#c8901a', '🎓'], ['البيئة المدرسية', '#ff958a', '#c23b30', '🛡️']];
    const STD = (files.length ? files : [{ name: 'ملف التخطيط', icon: '🗺️' }, { name: 'ملف قيادة العملية التعليمية', icon: '🧑‍🏫' }, { name: 'ملف المجتمع المدرسي', icon: '👨‍👩‍👦' }, { name: 'ملف التطوير المؤسسي', icon: '📈' }, { name: 'ملف بناء خبرات التعلم', icon: '💡' }, { name: 'ملف تقويم التعلم', icon: '📝' }, { name: 'ملف التطور الشخصي والصحي والاجتماعي', icon: '🌱' }, { name: 'ملف الأمن والسلامة', icon: '🛡️' }])
      .map((f) => [f.name.replace(/^ملف /, '').replace('الشخصي والصحي والاجتماعي', 'الشخصي والاجتماعي'), f.icon]);
    const MOONS = ['📁', '📊', '✅', '⭐', '📝', '🏆', '🔗', '📎', '🧭', '🤝'];
    host.innerHTML = `<div class="sol-stage">
      <div class="sol-ring r1"></div><div class="sol-ring r2"></div><div class="sol-ring r3"></div>
      <div class="sol-sun"><div class="sol-rays"></div><div class="sol-core"><img src="${logo}" alt="شعار المدرسة"></div></div>
      <div class="sol-title"><b>لجنة التميز المدرسي</b><small>المجالات · المعايير · الشواهد</small></div>
      ${DOM.map(([n, a, b, ic]) => `<div class="sol-p sol-dom" style="--a:${a};--b:${b}"><span class="orb">${ic}</span><span class="lbl">${n}</span></div>`).join('')}
      ${STD.map(([n, ic]) => `<div class="sol-p sol-std"><span class="ic">${ic}</span><span class="lbl">${n}</span></div>`).join('')}
      ${MOONS.map((m) => `<div class="sol-p sol-moon">${m}</div>`).join('')}
      <i class="shoot s1"></i><i class="shoot s2"></i></div>`;
    const stage = host.querySelector('.sol-stage');
    const groups = [
      { els: [...host.querySelectorAll('.sol-dom')], r: 0.29, speed: 0.11, phase: 0 },
      { els: [...host.querySelectorAll('.sol-std')], r: 0.43, speed: -0.06, phase: 0.4 },
      { els: [...host.querySelectorAll('.sol-moon')], r: 0.5, speed: 0.035, phase: 1.1 },
    ];
    const K = 0.4; let W = 0, H = 0, tiltX = 0, tiltY = 0;
    const size = () => { W = stage.clientWidth; H = stage.clientHeight; host.style.setProperty('--sun', Math.round(W * 0.25) + 'px'); host.style.setProperty('--stageW', W + 'px'); host.querySelectorAll('.sol-ring').forEach((el, i) => { const r = [0.29, 0.43, 0.5][i] * W * 2; el.style.width = r + 'px'; el.style.height = r * K + 'px'; }); };
    size(); new ResizeObserver(size).observe(stage);
    host.addEventListener('mousemove', (e) => { const r = host.getBoundingClientRect(); tiltX = ((e.clientX - r.left) / r.width - 0.5) * 2; tiltY = ((e.clientY - r.top) / r.height - 0.5) * 2; });
    host.addEventListener('mouseleave', () => { tiltX = tiltY = 0; });
    let t0 = performance.now(), cx = 0, cy = 0;
    const place = (t) => {
      cx += (tiltX - cx) * 0.05; cy += (tiltY - cy) * 0.05;
      stage.style.transform = `rotateX(${(-cy * 4).toFixed(2)}deg) rotateY(${(cx * 6).toFixed(2)}deg)`;
      for (const g of groups) {
        const n = g.els.length;
        g.els.forEach((el, i) => {
          const a = g.phase + (i / n) * Math.PI * 2 + t * g.speed;
          const x = Math.cos(a) * g.r * W; const y = Math.sin(a) * g.r * W * K;
          const depth = (Math.sin(a) + 1) / 2;
          const sc = 0.62 + depth * 0.55;
          el.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(3)})`;
          el.style.zIndex = Math.round(depth * 100) + (Math.sin(a) > 0 ? 60 : 0);
          el.style.opacity = (0.45 + depth * 0.55).toFixed(2);
          el.style.filter = depth < 0.35 ? `blur(${((0.35 - depth) * 3).toFixed(2)}px)` : 'none';
        });
      }
    };
    if (reduce) { place(0); return; }
    const tick = (now) => { if (!host.isConnected) return; if (!document.hidden) place((now - t0) / 1000); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  /* ---- قصاصات احتفالية ---- */
  function confetti(x = innerWidth / 2, y = innerHeight / 3, n = 140) {
    if (reduce) return;
    const cv = document.createElement('canvas'); cv.className = 'confetti'; document.body.appendChild(cv);
    const ctx = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
    const cols = ['#f7e3a3', '#d4a537', '#19a676', '#2fd393', '#dc4a3d', '#2f6fd3', '#ffffff'];
    const ps = Array.from({ length: n }, () => { const a = Math.random() * Math.PI * 2, v = Math.random() * 9 + 4; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, w: Math.random() * 8 + 4, h: Math.random() * 5 + 3, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: cols[(Math.random() * cols.length) | 0] }; });
    const t0 = performance.now();
    const tick = (t) => {
      const k = (t - t0) / 1000; ctx.clearRect(0, 0, cv.width, cv.height);
      for (const p of ps) { p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.max(0, 1 - k / 2.4); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); }
      if (k < 2.4) requestAnimationFrame(tick); else cv.remove();
    };
    requestAnimationFrame(tick);
  }

  /* ---- نافذة نجاح متحركة: الملف يتوزع على الفقرات ---- */
  function celebrate(title, sub, nums = []) {
    const o = document.createElement('div'); o.className = 'celebrate'; o.setAttribute('role', 'status');
    o.innerHTML = `<div class="cel-box"><div class="cel-check"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M14 27l8 8 16-17"/></svg></div>
      <h3>${title}</h3><p>${sub || ''}</p>${nums.length ? `<div class="cel-nums">${nums.map((n, i) => `<span style="animation-delay:${0.35 + i * 0.07}s">${n}</span>`).join('')}</div>` : ''}</div>`;
    document.body.appendChild(o);
    confetti(innerWidth / 2, innerHeight / 2.6);
    const close = () => { o.classList.add('out'); setTimeout(() => o.remove(), 350); };
    o.addEventListener('click', close); setTimeout(close, 2600 + nums.length * 70);
  }

  /* ---- شريط تقدم التمرير ---- */
  const sp = document.createElement('div'); sp.className = 'scroll-progress'; document.documentElement.appendChild(sp);
  addEventListener('scroll', () => { const h = document.documentElement.scrollHeight - innerHeight; sp.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + '%'; }, { passive: true });

  /* ---- تطبيق تلقائي عند تغير المحتوى ---- */
  let tm = null;
  new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(() => apply(document), 30); }).observe(document.documentElement, { childList: true, subtree: true });

  window.FX = { apply, confetti, celebrate, solar };
})();
