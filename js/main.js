/* Cổng thông tin Cục MTNATL. Không phụ thuộc thư viện (trừ Leaflet cho bản đồ). */
(() => {
  'use strict';
  const STATIC = /[?&]static\b/.test(location.search); // dùng khi chụp ảnh kiểm thử
  if (STATIC) document.documentElement.classList.add('static');
  const RM = STATIC || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const P = { lacquer: '#1B1411', ink: '#F3E9D7', gold: '#C9A227', cinnabar: '#C0392B', egg: '#EDE3CF', blue: '#0B4A8B', night: '#0E2238' };

  /* ---------- Ngày hiện tại ---------- */
  const d = new Date(), thu = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'], p2 = n => String(n).padStart(2, '0');
  const today = $('#today'); if (today) today.textContent = `${thu[d.getDay()]}, ${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;

  /* ---------- Thanh tiến độ cuộn ---------- */
  const bar = $('.progress');
  const onScroll = () => { const h = document.documentElement; if (bar) bar.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight || 1)})`; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  // Menu kính mờ trên ảnh; khi cuộn qua ảnh thì đậm lại cho dễ đọc
  const nav = $('nav.main'), cover = $('.hero') || $('.page-head');
  const navSolid = () => { if (!nav) return; const lim = cover ? cover.getBoundingClientRect().bottom : 0; nav.classList.toggle('solid', lim < 80); };
  addEventListener('scroll', navSolid, { passive: true }); navSolid();

  /* ---------- Bộ chọn tông màu (lưu trong trình duyệt) ---------- */
  const tones = $$('.tones button'), root = document.documentElement;
  // Mặc định tông tím; chỉ lưu khi người xem tự chọn
  const setTone = (t, save) => { if (t === 'lam') root.removeAttribute('data-tone'); else root.dataset.tone = t;
    tones.forEach(b => b.setAttribute('aria-pressed', b.dataset.tone === t));
    if (save) try { localStorage.setItem('ape-tone2', t); } catch (e) {}
    dispatchEvent(new Event('tonechange')); };
  tones.forEach(b => b.addEventListener('click', () => setTone(b.dataset.tone, true)));
  setTone(root.dataset.tone || 'lam');

  /* ---------- Hero: chữ xuất hiện từng từ (giữ aria-label nguyên câu) ---------- */
  const hero = $('.hero');
  const h1 = $('.hero h1');
  if (h1) {
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
    let i = 0;
    const wrap = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            const s = document.createElement('span'); s.className = 'w'; s.setAttribute('aria-hidden', 'true');
            s.style.transitionDelay = `${120 + i++ * 70}ms`; s.textContent = t; frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(h1);
  }
  requestAnimationFrame(() => requestAnimationFrame(() => hero && hero.classList.add('ready')));

  /* ---------- Hero: generative art – trống đồng xoay + dòng hạt theo trường nhiễu ---------- */
  const cv = $('#hero-canvas');
  if (cv) {
    const SEED = 1975; // năm thành lập Cục (gợi ý, dùng làm seed)
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, DPR = 1, t = 0, running = true, visible = true, mx = -9999, my = -9999;
    let rs = SEED; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
    // value noise 2D
    const perm = Array.from({ length: 512 }, () => Math.floor(rnd() * 256));
    const fade = x => x * x * (3 - 2 * x), lerp = (a, b, k) => a + (b - a) * k;
    const grad = (ix, iy) => perm[(ix & 255) + perm[iy & 255]] / 255;
    const noise = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = fade(x - ix), fy = fade(y - iy);
      return lerp(lerp(grad(ix, iy), grad(ix + 1, iy), fx), lerp(grad(ix, iy + 1), grad(ix + 1, iy + 1), fx), fy); };
    let parts = [];
    const cols = [P.gold, P.gold, P.egg, P.cinnabar];
    const resize = () => {
      DPR = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const n = W < 700 ? 260 : 650;
      parts = Array.from({ length: n }, () => ({ x: rnd() * W, y: rnd() * H, c: cols[Math.floor(rnd() * cols.length)], a: .25 + rnd() * .5 }));
    };
    /* Mặt trống đồng Đông Sơn (theo bố cục trống Ngọc Lũ): sao 14 cánh, xen lông công;
       vành hình học (chấm, vòng tròn tiếp tuyến, răng lược); vành người hóa trang lông chim,
       nhà sàn mái cong, giã gạo, đánh trống; vành hươu và chim; vành chim Lạc bay.
       Người, vật chuyển động ngược chiều kim đồng hồ. Vẽ một lần ra canvas phụ rồi xoay. */
    let face = null;
    // Hoa văn mặt trống lấy từ ảnh do người dùng cung cấp (tách nền, đổi màu vàng son), xoay bằng CSS cho nét sắc;
    // hình vẽ bằng mã bên dưới chỉ là dự phòng khi ảnh không tải được
    const drumImg = new Image(); drumImg.className = 'hero-drum'; drumImg.alt = ''; drumImg.decoding = 'async';
    let useImg = false;
    const placeDrum = () => { const big = W >= 980, R = Math.min(W, H) * (big ? .46 : .55);
      Object.assign(drumImg.style, { width: `${R * 2}px`, height: `${R * 2}px`, left: `${W * (big ? .72 : .5) - R}px`, top: `${H * .5 - R}px` }); };
    drumImg.onload = () => { useImg = true; placeDrum(); cv.after(drumImg); };
    // Người dùng yêu cầu bỏ trống đồng lớn trên slide ảnh (chỉ giữ trống đồng trên banner đầu trang)
    const buildFace = R => {
      const c = document.createElement('canvas'), S = Math.ceil(R * 2 * DPR) + 4;
      c.width = c.height = S; const g = c.getContext('2d');
      g.setTransform(DPR, 0, 0, DPR, S / 2, S / 2);
      const GOLD = '#C9A227', LW = Math.max(.8, R / 420);
      g.strokeStyle = GOLD; g.fillStyle = GOLD; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = LW;
      const ring = r => { g.beginPath(); g.arc(0, 0, r * R, 0, Math.PI * 2); g.stroke(); };
      const each = (n, r, fn, off = 0) => { for (let i = 0; i < n; i++) { const a = off + i * Math.PI * 2 / n; g.save(); g.rotate(a + Math.PI / 2); g.translate(0, -r * R); g.scale(-1, 1); fn(i); g.restore(); } };
      // 1. Ngôi sao 14 cánh, giữa các cánh là hình lông công chữ V
      g.beginPath(); for (let i = 0; i < 28; i++) { const r = (i % 2 ? .055 : .2) * R, a = i * Math.PI / 14 - Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill();
      each(14, .17, () => { g.beginPath(); for (let k = 0; k < 3; k++) { const y = k * .028 * R; g.moveTo(-.022 * R, y - .012 * R); g.lineTo(0, y + .006 * R); g.lineTo(.022 * R, y - .012 * R); } g.stroke(); });
      // 2. Vành hình học trong
      ring(.215); ring(.225);
      each(56, .238, () => { g.beginPath(); g.arc(0, 0, .0045 * R, 0, 7); g.fill(); });
      ring(.25);
      const tangentCircles = (n, r, rr) => { each(n, r, () => { g.beginPath(); g.arc(0, 0, rr * R, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, rr * R * .3, 0, 7); g.fill(); });
        for (let i = 0; i < n; i++) { const a1 = i * Math.PI * 2 / n, a2 = a1 + Math.PI * 2 / n, rad = r * R; g.beginPath(); g.moveTo(Math.cos(a1) * (rad - rr * R), Math.sin(a1) * (rad - rr * R)); g.lineTo(Math.cos(a2) * (rad + rr * R), Math.sin(a2) * (rad + rr * R)); g.stroke(); } };
      tangentCircles(36, .27, .012);
      ring(.29); ring(.298);
      // 3. Vành người và nhà sàn (từ .30 đến .46)
      const s = .15 * R;
      const person = () => { // người hóa trang lông chim, cầm giáo hoặc nhạc cụ
        g.beginPath(); g.arc(0, -.62 * s, .07 * s, 0, 7); g.fill();
        g.beginPath(); g.moveTo(-.02 * s, -.68 * s); g.quadraticCurveTo(-.25 * s, -1.02 * s, -.45 * s, -.86 * s); g.moveTo(-.01 * s, -.69 * s); g.quadraticCurveTo(-.18 * s, -1.08 * s, -.32 * s, -1.0 * s); g.moveTo(0, -.69 * s); g.quadraticCurveTo(-.05 * s, -1.0 * s, -.16 * s, -1.02 * s); g.stroke();
        g.beginPath(); g.moveTo(-.07 * s, -.53 * s); g.lineTo(.07 * s, -.53 * s); g.lineTo(.13 * s, -.2 * s); g.lineTo(-.15 * s, -.2 * s); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(-.15 * s, -.2 * s); g.lineTo(-.3 * s, -.12 * s); g.moveTo(-.06 * s, -.2 * s); g.lineTo(-.1 * s, 0); g.moveTo(.06 * s, -.2 * s); g.lineTo(.12 * s, 0); g.moveTo(.05 * s, -.48 * s); g.lineTo(.28 * s, -.4 * s); g.moveTo(.3 * s, -.78 * s); g.lineTo(.22 * s, .02 * s); g.stroke(); };
      const house = () => { // nhà sàn mái cong hình thuyền, có chim trên nóc
        g.beginPath(); g.moveTo(-.5 * s, -.95 * s); g.quadraticCurveTo(-.35 * s, -.55 * s, 0, -.58 * s); g.quadraticCurveTo(.35 * s, -.55 * s, .5 * s, -.95 * s); g.lineTo(.35 * s, -.62 * s); g.lineTo(-.35 * s, -.62 * s); g.closePath(); g.fill();
        g.beginPath(); g.rect(-.3 * s, -.6 * s, .6 * s, .26 * s); g.stroke();
        g.beginPath(); g.arc(-.12 * s, -.48 * s, .05 * s, 0, 7); g.arc(.12 * s, -.48 * s, .05 * s, 0, 7); g.fill();
        g.beginPath(); g.moveTo(-.38 * s, -.32 * s); g.lineTo(.38 * s, -.32 * s); [-.3, -.1, .1, .3].forEach(x => { g.moveTo(x * s, -.32 * s); g.lineTo(x * s, 0); }); g.stroke();
        g.beginPath(); g.moveTo(-.05 * s, -.7 * s); g.quadraticCurveTo(.05 * s, -.82 * s, .14 * s, -.74 * s); g.lineTo(.22 * s, -.76 * s); g.stroke(); };
      const pounders = () => { // hai người giã gạo
        [-1, 1].forEach(d => { g.save(); g.translate(d * .16 * s, 0); g.scale(-d, 1); person(); g.restore(); });
        g.beginPath(); g.moveTo(0, -.85 * s); g.lineTo(0, -.15 * s); g.stroke(); g.beginPath(); g.moveTo(-.08 * s, -.18 * s); g.lineTo(.08 * s, -.18 * s); g.lineTo(.05 * s, 0); g.lineTo(-.05 * s, 0); g.closePath(); g.fill(); };
      const drummers = () => { // sàn trống đồng có người đánh
        g.beginPath(); g.moveTo(-.4 * s, -.3 * s); g.lineTo(.4 * s, -.3 * s); g.moveTo(-.35 * s, -.3 * s); g.lineTo(-.35 * s, 0); g.moveTo(.35 * s, -.3 * s); g.lineTo(.35 * s, 0); g.stroke();
        [-.18, .18].forEach(x => { g.beginPath(); g.ellipse(x * s, -.4 * s, .1 * s, .03 * s, 0, 0, 7); g.moveTo(x * s - .1 * s, -.4 * s); g.lineTo(x * s - .08 * s, -.3 * s); g.lineTo(x * s + .08 * s, -.3 * s); g.lineTo(x * s + .1 * s, -.4 * s); g.stroke(); });
        g.save(); g.translate(.05 * s, -.3 * s); g.scale(.6, .6); person(); g.restore(); };
      const seq = ['house', 'p', 'p', 'p', 'p', 'p', 'p', 'pound', 'drum', 'p', 'p'];
      const fns = { house, p: person, pound: pounders, drum: drummers };
      const w = { house: 1.1, p: .5, pound: .9, drum: 1 };
      const unit = seq.reduce((a, k) => a + w[k], 0), circ = 2 * Math.PI * .31 * R, reps = Math.max(1, Math.round(circ / (unit * s)));
      let ang = 0; const step = Math.PI * 2 / (reps * unit);
      for (let r = 0; r < reps; r++) seq.forEach(k => { ang += w[k] * step / 2; const a = ang; g.save(); g.rotate(a + Math.PI / 2); g.translate(0, -.305 * R); g.scale(-1, 1); fns[k](); g.restore(); ang += w[k] * step / 2; });
      ring(.465); ring(.473);
      // 4. Vành răng lược
      each(120, .485, () => { g.beginPath(); g.moveTo(0, -.006 * R); g.lineTo(0, .006 * R); g.stroke(); });
      ring(.497);
      // 5. Vành hươu và chim đi
      const ds = .08 * R;
      const deer = i => {
        g.beginPath(); g.ellipse(0, -.45 * ds, .42 * ds, .17 * ds, 0, 0, 7); g.fill();
        g.beginPath(); g.moveTo(.3 * ds, -.5 * ds); g.lineTo(.48 * ds, -.85 * ds); g.lineTo(.62 * ds, -.82 * ds); g.stroke();
        g.beginPath(); g.ellipse(.55 * ds, -.86 * ds, .1 * ds, .05 * ds, -.2, 0, 7); g.fill();
        if (i % 2 === 0) { g.beginPath(); g.moveTo(.5 * ds, -.9 * ds); g.lineTo(.42 * ds, -1.15 * ds); g.lineTo(.3 * ds, -1.25 * ds); g.moveTo(.44 * ds, -1.08 * ds); g.lineTo(.56 * ds, -1.22 * ds); g.moveTo(.42 * ds, -1.15 * ds); g.lineTo(.48 * ds, -1.3 * ds); g.stroke(); }
        g.beginPath(); [-.3, -.18, .2, .32].forEach((x, j) => { g.moveTo(x * ds, -.35 * ds); g.lineTo(x * ds + (j % 2 ? .06 : -.06) * ds, 0); }); g.moveTo(-.42 * ds, -.5 * ds); g.lineTo(-.52 * ds, -.62 * ds); g.stroke(); };
      const walkBird = () => { g.beginPath(); g.ellipse(0, -.4 * ds, .22 * ds, .12 * ds, -.2, 0, 7); g.fill(); g.beginPath(); g.moveTo(.15 * ds, -.48 * ds); g.lineTo(.22 * ds, -.72 * ds); g.lineTo(.42 * ds, -.66 * ds); g.moveTo(-.22 * ds, -.36 * ds); g.lineTo(-.4 * ds, -.3 * ds); g.moveTo(0, -.3 * ds); g.lineTo(0, 0); g.moveTo(.06 * ds, -.3 * ds); g.lineTo(.1 * ds, 0); g.stroke(); };
      each(40, .515, i => (i % 2 ? walkBird() : deer(i / 2)));
      ring(.6);
      tangentCircles(48, .62, .01);
      ring(.64); ring(.648);
      // 6. Vành chim Lạc bay ngược chiều kim đồng hồ (mỏ dài, mào, cánh xòe, đuôi dài)
      const bs = .13 * R;
      const lac = () => {
        g.beginPath(); g.moveTo(-.55 * bs, -.5 * bs); g.quadraticCurveTo(-.1 * bs, -.62 * bs, .25 * bs, -.52 * bs); g.quadraticCurveTo(-.05 * bs, -.4 * bs, -.55 * bs, -.5 * bs); g.fill();
        g.beginPath(); g.arc(.27 * bs, -.53 * bs, .055 * bs, 0, 7); g.fill();
        g.beginPath(); g.moveTo(.3 * bs, -.54 * bs); g.lineTo(.85 * bs, -.6 * bs); g.stroke();
        g.beginPath(); g.moveTo(.24 * bs, -.58 * bs); g.quadraticCurveTo(.12 * bs, -.72 * bs, .02 * bs, -.7 * bs); g.stroke();
        g.beginPath(); g.moveTo(-.05 * bs, -.58 * bs); g.quadraticCurveTo(-.3 * bs, -1.0 * bs, -.6 * bs, -.98 * bs); g.quadraticCurveTo(-.32 * bs, -.78 * bs, -.25 * bs, -.56 * bs); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(-.05 * bs, -.47 * bs); g.quadraticCurveTo(-.3 * bs, -.12 * bs, -.55 * bs, -.1 * bs); g.stroke();
        g.beginPath(); for (let k = 0; k < 3; k++) { g.moveTo(-.55 * bs, -.5 * bs); g.quadraticCurveTo(-.75 * bs, (-.5 + k * .06) * bs, -.95 * bs, (-.42 + k * .08) * bs); } g.stroke(); };
      each(18, .655, lac);
      ring(.79); ring(.798);
      // 7. Vành ngoài: răng lược, vòng tròn tiếp tuyến, chấm
      each(160, .81, () => { g.beginPath(); g.moveTo(0, -.007 * R); g.lineTo(0, .007 * R); g.stroke(); });
      ring(.822);
      tangentCircles(64, .845, .011);
      ring(.868);
      each(90, .885, () => { g.beginPath(); g.arc(0, 0, .004 * R, 0, 7); g.fill(); });
      ring(.9); ring(.96); ring(1);
      return c;
    };
    const drum = () => {
      const cx = W * (W < 980 ? .5 : .72), cy = H * .5, R = Math.min(W, H) * (W < 980 ? .55 : .46);
      return; // tắt trống đồng lớn ở hero
      if (!face || face.R !== R) { face = buildFace(R); face.R = R; }
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-t * .025); // xoay ngược chiều kim đồng hồ
      ctx.globalAlpha = .16; ctx.drawImage(face, -face.width / DPR / 2, -face.height / DPR / 2, face.width / DPR, face.height / DPR);
      ctx.restore(); ctx.globalAlpha = 1;
    };
    const frame = () => {
      if (!running) return;
      // vệt mờ dần như nhiều lớp sơn
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
      drum();
      for (const p of parts) {
        const a = noise(p.x * .0025, p.y * .0025 + t * .02) * Math.PI * 4;
        let vx = Math.cos(a) * 1.1, vy = Math.sin(a) * 1.1;
        const dx = p.x - mx, dy = p.y - my, dd = dx * dx + dy * dy;
        if (dd < 14000) { const f = (14000 - dd) / 14000 * 3; vx += dx / Math.sqrt(dd + 1) * f; vy += dy / Math.sqrt(dd + 1) * f; }
        const nx = p.x + vx, ny = p.y + vy;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.strokeStyle = p.c; ctx.globalAlpha = p.a * .55; ctx.lineWidth = 1; ctx.stroke();
        p.x = nx; p.y = ny;
        if (p.x < 0 || p.x > W || p.y < 0 || p.y > H) { p.x = rnd() * W; p.y = rnd() * H; }
      }
      ctx.globalAlpha = 1; t += 1 / 60;
      if (!RM && visible && !document.hidden) requestAnimationFrame(frame);
    };
    resize();
    if (RM) { for (let i = 0; i < 160; i++) frame(); } // khung tĩnh
    else { frame(); }
    addEventListener('resize', () => { resize(); if (useImg) placeDrum(); if (RM) for (let i = 0; i < 160; i++) frame(); });
    hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mx = my = -9999; });
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !RM) requestAnimationFrame(frame); }).observe(cv);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !RM) requestAnimationFrame(frame); });
  }

  /* ---------- Hero: trình chiếu ảnh panorama cảnh đẹp Việt Nam (Wikimedia Commons, giấy phép mở) ---------- */
  const PANO = window.APE_PANO || [], slides = $('.hero-slides'), scr = $('.slide-cr');
  if (slides && PANO.length) {
    slides.innerHTML = PANO.map((p, i) => `<div class="slide${i ? '' : ' on'}" style="background-image:url(img/pano-${p.k}.webp)"></div>`).join('');
    const els = $$('.slide', slides); let si = 0;
    const cap = () => { const p = PANO[si]; scr.innerHTML = `${p.ten} · Ảnh: ${p.tac_gia} · <a href="${p.trang}" target="_blank" rel="noopener">Wikimedia Commons</a> · ${p.giay_phep}`; };
    cap();
    if (!RM) setInterval(() => { if (document.hidden) return; els[si].classList.remove('on'); si = (si + 1) % els.length; els[si].classList.add('on'); cap(); }, 7000);
  }

  /* ---------- Đếm số ---------- */
  const counters = $$('[data-count]');
  const runCount = el => { const to = +el.dataset.count, dur = RM ? 0 : 1400, t0 = performance.now();
    const step = now => { const k = dur ? Math.min(1, (now - t0) / dur) : 1; el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString('vi-VN'); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); };
  const co = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } }), { threshold: .6 });
  counters.forEach(c => co.observe(c));

  /* ---------- Hiện dần so le ---------- */
  const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), { threshold: .12 });
  $$('[data-reveal]').forEach((el, i) => { el.style.setProperty('--i', el.dataset.reveal || i % 4); ro.observe(el); });

  /* ---------- Thông báo: trạng thái theo hạn nộp ---------- */
  const nb = $('#notices');
  if (nb) {
    const t0 = new Date(); t0.setHours(0, 0, 0, 0);
    [...nb.children].forEach(n => { const days = Math.round((new Date(n.dataset.deadline + 'T00:00:00') - t0) / 864e5), s = $('.status', n);
      if (days < 0) { s.textContent = 'Đã kết thúc'; s.classList.add('closed'); } else if (days <= 14) { s.textContent = `Còn ${days} ngày`; s.classList.add('soon'); } else { s.textContent = 'Đang nhận hồ sơ'; s.classList.add('open'); } });
    [...nb.children].sort((a, b) => ($('.closed', a) ? 1 : 0) - ($('.closed', b) ? 1 : 0)).forEach(e => nb.appendChild(e));
  }

  /* ---------- Tác phẩm minh họa sinh bằng mã (SVG) ---------- */
  const art = (w, big) => {
    let s = w.seed * 9301 + 49297; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const [vw, vh] = big ? [500, 400] : [400, 500];
    const k = w.kieu; let b = '';
    const bg = { song: P.lacquer, mattroi: P.lacquer, nui: P.night, vong: P.egg, pho: '#E9E6E1', luoi: P.egg, lua: '#EFE6D6', cot: P.lacquer, dem: P.night }[k] || P.lacquer;
    b += `<rect width="${vw}" height="${vh}" fill="${bg}"/>`;
    if (k === 'song' || k === 'lua') {
      const c = k === 'lua' ? ['#9DB4A8', '#C9A227', '#C0392B', '#6C8B9E'] : [P.gold, P.egg, P.cinnabar, '#7A5A1E'];
      for (let i = 0; i < 6; i++) { const y = vh * (.35 + i * .1); let d = `M0 ${y}`; for (let x = 0; x <= vw; x += vw / 4) d += ` Q${x + vw / 8} ${y - 40 + r() * 80} ${x + vw / 4} ${y + (r() - .5) * 30}`;
        b += `<path d="${d} V${vh} H0Z" fill="${c[i % c.length]}" opacity="${k === 'lua' ? .35 : .85}"/>`; }
      b += `<circle cx="${vw * (.2 + r() * .6)}" cy="${vh * .22}" r="${vw * .09}" fill="${k === 'lua' ? '#C0392B' : P.cinnabar}"/>`;
    } else if (k === 'mattroi') {
      b += `<circle cx="${vw / 2}" cy="${vh * .45}" r="${vw * .3}" fill="${P.cinnabar}"/><circle cx="${vw / 2}" cy="${vh * .45}" r="${vw * .3}" fill="none" stroke="${P.gold}" stroke-width="3"/>`;
      for (let i = 0; i < 120; i++) b += `<circle cx="${r() * vw}" cy="${vh * .78 + r() * vh * .2}" r="${1 + r() * 3}" fill="${P.egg}" opacity="${.4 + r() * .6}"/>`;
      b += `<rect y="${vh * .76}" width="${vw}" height="3" fill="${P.gold}"/>`;
    } else if (k === 'nui') {
      for (let l = 0; l < 4; l++) { let d = `M0 ${vh}`; const base = vh * (.5 + l * .12); for (let x = 0; x <= vw; x += vw / 6) d += ` L${x} ${base - r() * vh * .25}`;
        b += `<path d="${d} L${vw} ${vh}Z" fill="${['#33506E', '#5F7C96', '#A9B8C4', '#E4E8EA'][l]}" opacity=".95"/>`; }
      b += `<circle cx="${vw * .75}" cy="${vh * .2}" r="22" fill="${P.gold}"/>`;
    } else if (k === 'vong') {
      for (let i = 9; i > 0; i--) b += `<circle cx="${vw / 2}" cy="${vh / 2}" r="${i * vw * .05}" fill="none" stroke="${i % 3 ? P.lacquer : P.gold}" stroke-width="${i % 3 ? 2 : 6}"/>`;
      b += `<circle cx="${vw / 2}" cy="${vh / 2}" r="${vw * .05}" fill="${P.cinnabar}"/>`;
    } else if (k === 'pho') {
      for (let i = 0; i < 9; i++) { const x = i * vw / 9, h = vh * (.35 + r() * .45); b += `<rect x="${x + 2}" y="${vh - h}" width="${vw / 9 - 4}" height="${h}" fill="${['#2B2B2B', '#4A4A4A', '#6E6E6E'][i % 3]}"/>`;
        for (let j = 0; j < 6; j++) b += `<rect x="${x + 10}" y="${vh - h + 14 + j * 26}" width="${vw / 9 - 24}" height="10" fill="#E9E6E1" opacity="${r() > .5 ? .8 : .15}"/>`; }
    } else if (k === 'luoi') {
      const n = 6, cs = vw / n; for (let i = 0; i < n; i++) for (let j = 0; j < Math.ceil(vh / cs); j++) { const c = [P.lacquer, P.cinnabar, P.gold, P.blue][Math.floor(r() * 4)], x = i * cs, y = j * cs, q = Math.floor(r() * 4);
        b += `<path d="M${x} ${y} h${cs} v${cs} h${-cs}Z" fill="${P.egg}"/><path d="${['M', 'M', 'M', 'M'][q]}${x + (q & 1 ? cs : 0)} ${y + (q & 2 ? cs : 0)} A${cs} ${cs} 0 0 ${q === 1 || q === 2 ? 0 : 1} ${x + (q & 1 ? 0 : cs)} ${y + (q & 2 ? 0 : cs)} L${x + (q & 1 ? cs : 0)} ${y + (q & 2 ? 0 : cs)}Z" fill="${c}"/>`; }
    } else if (k === 'cot') {
      for (let i = 0; i < 7; i++) { const h = vh * (.3 + r() * .55); b += `<rect x="${vw * .08 + i * vw * .125}" y="${vh - h - 30}" width="${vw * .07}" height="${h}" fill="${i === 3 ? P.cinnabar : P.gold}" opacity="${i === 3 ? 1 : .55 + r() * .45}"/>`; }
      b += `<rect y="${vh - 30}" width="${vw}" height="30" fill="${P.egg}" opacity=".9"/>`;
    } else if (k === 'dem') {
      for (let i = 0; i < 70; i++) b += `<circle cx="${r() * vw}" cy="${r() * vh * .6}" r="${r() * 2}" fill="${P.egg}"/>`;
      for (let i = 0; i < 5; i++) { const x = vw * (.15 + i * .18), y = vh * (.45 + r() * .2); b += `<path d="M${x} ${y} l14 22 h-28z" fill="${P.cinnabar}"/><rect x="${x - 1}" y="${y + 22}" width="2" height="${vh - y}" fill="${P.gold}" opacity=".6"/>`; }
    }
    return `<svg viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${w.tieu_de}, ${w.loai.toLowerCase()} (hình minh họa sinh bằng mã)">${b}</svg>`;
  };

  /* Ảnh có giấy phép mở (Wikimedia Commons) */
  const IMG = window.APE_IMG || {};
  const credit = k => { const c = IMG[k]; return c ? `Ảnh: ${c.tac_gia} · <a href="${c.trang}" target="_blank" rel="noopener">Wikimedia Commons</a> · ${c.giay_phep}` : ''; };
  // Lọc tin trên trang chủ theo chuyên mục
  const nxTabs = $$('.nx-tabs button');
  nxTabs.forEach(b => b.addEventListener('click', () => { nxTabs.forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.nx-list li').forEach(li => { li.hidden = !!b.dataset.c && li.dataset.c !== b.dataset.c; }); }));
  $$('[data-img]').forEach(f => { f.innerHTML = credit(f.dataset.img); });
  const pic = (w, big) => w.anh ? `<img src="img/${w.anh}.webp" alt="${w.tieu_de}" loading="lazy" decoding="async">` : art(w, big);
  /* ---------- Phòng trưng bày: lưới cuộn ngang ghim + lọc + lightbox ---------- */
  const ALL = (window.APE_DATA || {}).works || [];
  const data = ALL.filter(w => w.anh);
  // Tác phẩm đạt giải năm 2026: chưa có ảnh giấy phép mở nên ghi thành danh sách có nguồn
  const aw = $('#awards');
  if (aw) aw.innerHTML = ALL.filter(w => !w.anh).map(w => { const src = (window.APE_SRC || {})[w.nguon];
    return `<li><b>${w.tieu_de}</b><span>${w.tac_gia} · ${w.chat_lieu}</span><br><span>${w.giai} · ${w.bo_suu_tap}${src ? ` · <a href="${src[1]}" target="_blank" rel="noopener">${src[0]}</a>` : ''}</span></li>`; }).join('');
  const rail = $('#rail'), filters = $$('.filters button');
  let list = data.slice();
  const render = () => {
    if (!rail) return;
    rail.innerHTML = list.map((w, i) => `<button class="card" type="button" data-id="${w.id}" aria-haspopup="dialog">
      <div class="pic">${pic(w, i % 3 === 0)}</div>
      <div class="cap"><div><span class="no">${String(i + 1).padStart(2, '0')} · ${w.loai}</span><br><b>${w.tieu_de}</b></div><span>${w.nam}</span></div></button>`).join('');
    sizeRail();
  };
  filters.forEach(b => b.addEventListener('click', () => {
    filters.forEach(x => x.setAttribute('aria-pressed', x === b)); const f = b.dataset.f;
    list = f === 'all' ? data.slice() : data.filter(w => w.linh_vuc === f); render(); window.scrollTo({ top: $('#nghe-thuat').offsetTop + ($('.hscroll').offsetTop || 0) - 60, behavior: RM ? 'auto' : 'smooth' });
  }));
  const hs = $('.hscroll'), wide = () => innerWidth > 980 && !RM;
  function sizeRail() {
    if (!hs || !rail) return;
    if (!wide()) { hs.style.height = ''; rail.style.transform = ''; return; }
    const dist = Math.max(0, rail.scrollWidth - innerWidth + 48);
    hs.style.height = `${innerHeight - 46 + dist}px`; hs.dataset.dist = dist; pinMove();
  }
  function pinMove() {
    if (!hs || !wide()) return;
    const top = hs.getBoundingClientRect().top - 46, dist = +hs.dataset.dist || 0;
    const k = Math.min(1, Math.max(0, -top / (dist || 1)));
    rail.style.transform = `translate3d(${-k * dist}px,0,0)`;
  }
  addEventListener('scroll', pinMove, { passive: true });
  addEventListener('resize', sizeRail);
  render();

  // Lightbox
  const lb = $('#lb');
  let cur = 0, lastFocus = null;
  const openLb = i => {
    cur = (i + list.length) % list.length; const w = list[cur];
    $('.lb-art', lb).innerHTML = pic(w, true);
    $('.lb-info', lb).querySelector('.no').textContent = `${String(cur + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')} · ${w.loai}`;
    $('#lb-title').textContent = w.tieu_de;
    const src = (window.APE_SRC || {})[w.nguon];
    $('#lb-meta').innerHTML = (w.tac_gia ? `<dt>Tác giả</dt><dd>${w.tac_gia}</dd>` : '') + `<dt>Chất liệu</dt><dd>${w.chat_lieu}</dd><dt>${w.anh ? 'Ghi chú' : 'Giải thưởng'}</dt><dd>${w.giai}</dd><dt>${w.anh ? 'Địa điểm' : 'Sự kiện'}</dt><dd>${w.bo_suu_tap}, ${w.nam}</dd>` + (src ? `<dt>Nguồn</dt><dd><a href="${src[1]}" target="_blank" rel="noopener">${src[0]}</a></dd>` : '') + (w.anh ? `<dt>Ảnh</dt><dd>${credit(w.anh)}</dd>` : '');
    if (!lb.open) { lastFocus = document.activeElement; lb.showModal(); }
  };
  if (rail && lb) {
    rail.addEventListener('click', e => { const c = e.target.closest('.card'); if (c) openLb(list.findIndex(w => w.id === c.dataset.id)); });
    $('#lb-prev').onclick = () => openLb(cur - 1); $('#lb-next').onclick = () => openLb(cur + 1);
    $('.lb-close', lb).onclick = () => lb.close();
    lb.addEventListener('close', () => lastFocus && lastFocus.focus());
    lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') openLb(cur - 1); if (e.key === 'ArrowRight') openLb(cur + 1); });
    if (/[?&]lb\b/.test(location.search)) openLb(0); // kiểm thử
    let sx = null; lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) openLb(cur + (dx < 0 ? 1 : -1)); sx = null; });
  }

  // Con trỏ tùy biến (chỉ thiết bị có chuột)
  const cur$ = $('.cursor');
  if (cur$ && matchMedia('(hover: hover)').matches && !RM) {
    let x = 0, y = 0, tx = 0, ty = 0;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; const on = !!e.target.closest('.card'); cur$.classList.toggle('on', on); });
    const loop = () => { x += (tx - x) * .2; y += (ty - y) * .2; cur$.style.translate = `${x}px ${y}px`; requestAnimationFrame(loop); }; loop();
  }

  /* ---------- Bản đồ số ---------- */
  // Biểu tượng riêng cho từng loại đối tượng (SVG nét trắng, 24×24)
  const ICON = {
    tuongdai: '<circle cx="12" cy="4.5" r="2"/><path d="M12 6.5v6M8.5 9.5l3.5 2 3.5-2M10.5 17l1.5-4.5 1.5 4.5M9 17h6v3H9zM6 21h12"/>',
    tranh: '<rect x="3.5" y="4.5" width="17" height="14" rx="1"/><path d="M3.5 11.5h17M10 4.5v14M15 11.5v7M6.5 8h1M17 15h1"/>',
    trienlam: '<path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20.5h18"/>',
    sukien: '<path d="M5.5 3.5h13v10h-13zM12 13.5v7M8 21l4-7.5 4 7.5M9 7.5l2 2 4-3.5"/>',
    coquan: '<path d="M3.5 20.5h17M5.5 20.5v-9h13v9M9 20.5v-5h6v5M12 3l1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 9l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z"/>'
  };
  const svgI = (k, sz = 18) => `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  const TYPES = { tuongdai: { name: 'Tượng đài', color: '#B3121B' }, tranh: { name: 'Tranh hoành tráng', color: '#8A6A12' }, trienlam: { name: 'Không gian triển lãm', color: '#0B4A8B' }, sukien: { name: 'Triển lãm, cuộc thi', color: '#1F6B3A' }, coquan: { name: 'Cơ quan quản lý', color: '#59626D' } };
  const POI = (window.APE_DATA || {}).poi || [];
  const fs = $('.map-filters'), ul = $('.map-list');
  if (fs && ul) {
    const on = new Set(Object.keys(TYPES));
    Object.entries(TYPES).forEach(([k, v]) => { const l = document.createElement('label'); l.innerHTML = `<input type="checkbox" checked value="${k}"><span class="ico" style="background:${v.color}">${svgI(k, 14)}</span>${v.name}`; fs.appendChild(l); });
    let map = null, mk = [];
    const initMap = () => {
      if (map || !window.L) return;
      map = L.map('map', { scrollWheelZoom: false, maxBounds: [[3, 96], [26, 120]], maxBoundsViscosity: 1 });
      // Giới hạn khung nhìn trong vùng có nền tự host, mở mặc định vừa toàn lãnh thổ (gồm Hoàng Sa, Trường Sa)
      const fitVN = () => { map.setMinZoom(map.getBoundsZoom([[3, 96], [26, 120]], true)); map.fitBounds([[8.2, 102.1], [23.4, 115]]); };
      fitVN(); addEventListener('resize', () => map && map.invalidateSize());
      map.setMaxZoom(19);
      // Lớp 0: nền tự host (Natural Earth) để bản đồ luôn có hình khi không tải được ô ảnh bên ngoài
      // Phối màu theo bản đồ Google (biển xanh, đất xanh lá nhạt, biên giới xám đứt) để nền dự phòng trông giống nền chính
      if (window.APE_BASEMAP) L.geoJSON(window.APE_BASEMAP, { interactive: false, style: f => f.properties.vn ? { color: '#8A8F94', weight: 1, dashArray: '4 3', fillColor: '#FBFAF7', fillOpacity: 1 } : { color: '#8A8F94', weight: 1, dashArray: '4 3', fillColor: '#D6ECCB', fillOpacity: 1 } }).addTo(map);
      // Nhãn địa danh cho nền dự phòng (chỉ hiện khi ô ảnh Google không tải được)
      const NHAN = [['Trung Quốc', [24.2, 108.2], 'nc'], ['Lào', [19.6, 102.6], 'nc'], ['Campuchia', [12.6, 104.9], 'nc'], ['Thái Lan', [15.4, 100.9], 'nc'], ['Myanmar<br>(Miến Điện)', [20.6, 96.2], 'nc'], ['Việt Nam', [14.3, 108.0], 'nc vn'],

        ['Vịnh Bắc Bộ', [19.9, 107.4], 'sea'], ['Vịnh Thái Lan', [10.2, 102.2], 'sea']];
      const nhan = L.layerGroup(NHAN.map(([t, ll, c]) => L.marker(ll, { interactive: false, icon: L.divIcon({ className: 'map-lbl ' + c, html: '<span>' + t + '</span>', iconSize: null }) })));
      // Lớp 1: nền Google Maps (ô ảnh trực tiếp như trang Kiểm tra CSDL; triển khai chính thức cần khóa API Map Tiles)
      const G = l => L.tileLayer(`https://mt{s}.google.com/vt/lyrs=${l}&hl=vi&x={x}&y={y}&z={z}`, { subdomains: '0123', maxZoom: 20, attribution: '© Google' });
      const nen = { 'Google Maps': G('m'), 'Google vệ tinh + nhãn': G('y'), 'OpenStreetMap': L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }), 'Nền tự host (ngoại tuyến)': L.layerGroup() };
      nen['Google Maps'].addTo(map);
      let gOk = false;
      Object.values(nen).forEach(l => l.on && l.on('tileload', () => { gOk = true; map.removeLayer(nhan); }));
      Object.values(nen).forEach(l => l.on && l.on('tileerror', () => { if (!gOk) nhan.addTo(map); }));
      map.on('baselayerchange', e => { if (!e.layer.getTileUrl) nhan.addTo(map); });
      // Lớp 2: ranh giới 34 tỉnh, thành phố (sau sắp xếp năm 2025)
      const fmt = n => Number(n).toLocaleString('vi-VN');
      const tinh = window.APE_TINH ? L.geoJSON(window.APE_TINH, {
        style: () => { const c = getComputedStyle(root).getPropertyValue('--c-gov').trim() || '#5B2A86'; return { color: c, weight: 1.2, fillColor: c, fillOpacity: .3 }; },
        onEachFeature: (f, l) => { const p = f.properties;
          l.bindPopup(`<b>${p.loai} ${p.ten_tinh}</b><br><small>Hợp nhất từ: ${p.sap_nhap}</small><br>${p.quy_mo}<br>Diện tích: ${fmt(p.dien_tich_km2)} km² · Dân số: ${fmt(p.dan_so)}<br><small>Trụ sở: ${p.tru_so}</small>`);
          l.on({ mouseover: e => e.target.setStyle({ weight: 2.4, fillOpacity: .5 }), mouseout: e => tinh.resetStyle(e.target) }); }
      }).addTo(map) : null;
      if (tinh) addEventListener('tonechange', () => tinh.setStyle(tinh.options.style));
      // Nhãn tên 34 tỉnh, thành phố (điểm đặt nằm trong ranh giới, tính sẵn trong dữ liệu)
      const nhanTinh = window.APE_TINH ? L.layerGroup(window.APE_TINH.features.map(f => L.marker(f.properties.nhan, { interactive: false, keyboard: false,
        icon: L.divIcon({ className: 'tinh-lbl' + (f.properties.loai === 'Thành phố' ? ' tp' : ''), html: `<span>${f.properties.ten_tinh}</span>`, iconSize: null }) }))).addTo(map) : null;
      const capNhan = () => { const z = map.getZoom(); map.getContainer().classList.toggle('z-nho', z < 6); };
      map.on('zoomend', capNhan); capNhan();
      L.control.layers(nen, tinh ? { 'Ranh giới 34 tỉnh, thành': tinh, 'Nhãn tỉnh, thành phố': nhanTinh } : {}, { collapsed: true }).addTo(map);
      [[16.53,111.61],[16.83,112.34],[16.45,111.70],[16.97,112.27],[15.78,111.20],[16.67,112.73],[16.85,112.20]].forEach(ll => L.circleMarker(ll, { radius: 2.5, weight: 1, color: '#0B4A8B', fillColor: '#F3E9D7', fillOpacity: 1, interactive: false }).addTo(map));
      // Quần đảo Hoàng Sa (đặc khu thuộc TP. Đà Nẵng) và Trường Sa (đặc khu thuộc tỉnh Khánh Hòa) của Việt Nam
      [['QUẦN ĐẢO HOÀNG SA<br>(VIỆT NAM)', [17.35, 111.95]], ['QUẦN ĐẢO TRƯỜNG SA<br>(VIỆT NAM)', [12.0, 114.2]], ['Biển Đông', [13.8, 111.6]]].forEach(([t, ll], i) => L.marker(ll, { interactive: false, icon: L.divIcon({ className: i < 2 ? 'map-lbl' : 'map-lbl sea', html: t, iconSize: null }) }).addTo(map));
      map.attributionControl.addAttribution('Ranh giới tỉnh: NamLee1810/vietnam-geojson · Nền dự phòng: Natural Earth');
      mk = POI.map(p => L.marker(p.ll, { title: p.n, riseOnHover: true, icon: L.divIcon({ className: 'pin-wrap', html: `<span class="pin" style="--c:${TYPES[p.t].color}">${svgI(p.t)}</span>`, iconSize: [34, 42], iconAnchor: [17, 42], popupAnchor: [0, -38] }) }).bindPopup(`<b>${p.n}</b><br>${TYPES[p.t].name}<br>${p.a}<br><i>${p.d}</i>` + (p.img ? `<img class="pop-img" src="img/${p.img}.webp" alt=""><small class="pop-cr">${credit(p.img)}</small>` : '') + (p.s && window.APE_SRC[p.s] ? `<br><a href="${window.APE_SRC[p.s][1]}" target="_blank" rel="noopener">Nguồn: ${window.APE_SRC[p.s][0]}</a>` : '')));
      renderList();
    };
    const renderList = () => {
      ul.innerHTML = '';
      POI.forEach((p, i) => { const v = on.has(p.t); if (map) v ? mk[i].addTo(map) : mk[i].remove(); if (!v) return;
        const li = document.createElement('li'); li.innerHTML = `<button type="button"><b>${p.n}</b><span><span class="ico" style="background:${TYPES[p.t].color}">${svgI(p.t, 12)}</span> ${TYPES[p.t].name} · ${p.a}</span></button>`;
        li.firstChild.onclick = () => { initMap(); if (map) { map.flyTo(p.ll, 7, { duration: RM ? 0 : .8 }); mk[i].openPopup(); } }; ul.appendChild(li); });
    };
    fs.addEventListener('change', e => { e.target.checked ? on.add(e.target.value) : on.delete(e.target.value); renderList(); });
    renderList();
    // Tải bản đồ khi sắp cuộn tới (lazy)
    const mo = new IntersectionObserver(es => { if (es[0].isIntersecting) { initMap(); mo.disconnect(); } }, { rootMargin: '300px' });
    mo.observe($('#map'));
  }
})();
