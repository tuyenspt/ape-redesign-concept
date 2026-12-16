/* Cổng thông tin Cục MTNATL – bản ý tưởng v3. Không phụ thuộc thư viện (trừ Leaflet cho bản đồ). */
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

  /* ---------- Họa tiết trống đồng ở đầu trang (SVG tĩnh) ---------- */
  const motif = $('#motif');
  if (motif) {
    const ns = 'http://www.w3.org/2000/svg', add = (n, a) => { const e = document.createElementNS(ns, n); for (const k in a) e.setAttribute(k, a[k]); motif.appendChild(e); };
    const g = '#FFE7A3';
    [200, 176, 150, 122, 92, 62].forEach((r, i) => add('circle', { r, fill: 'none', stroke: g, 'stroke-width': i % 2 ? 1 : 2 }));
    const pts = []; for (let i = 0; i < 28; i++) { const r = i % 2 ? 14 : 56, a = i * Math.PI / 14; pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`); }
    add('polygon', { points: pts.join(' '), fill: g });
    for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18; add('line', { x1: Math.cos(a) * 126, y1: Math.sin(a) * 126, x2: Math.cos(a) * 146, y2: Math.sin(a) * 146, stroke: g, 'stroke-width': 2 }); }
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; add('circle', { cx: Math.cos(a) * 188, cy: Math.sin(a) * 188, r: 4, fill: 'none', stroke: g, 'stroke-width': 1.5 }); }
  }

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
      ctx.fillStyle = P.lacquer; ctx.fillRect(0, 0, W, H);
    };
    const drum = () => {
      const cx = W * (W < 980 ? .5 : .72), cy = H * .5, R = Math.min(W, H) * (W < 980 ? .55 : .46);
      ctx.save(); ctx.translate(cx, cy);
      ctx.globalAlpha = .9;
      // vành đồng tâm
      [1, .9, .78, .66, .5, .36].forEach((k, i) => { ctx.beginPath(); ctx.arc(0, 0, R * k, 0, Math.PI * 2); ctx.strokeStyle = `rgba(201,162,39,${i % 2 ? .14 : .26})`; ctx.lineWidth = i % 2 ? 1 : 1.6; ctx.stroke(); });
      // vạch răng lược xoay chậm
      ctx.rotate(t * .02);
      for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * .8, Math.sin(a) * R * .8); ctx.lineTo(Math.cos(a) * R * .86, Math.sin(a) * R * .86); ctx.strokeStyle = 'rgba(201,162,39,.22)'; ctx.lineWidth = 1.2; ctx.stroke(); }
      // chuỗi "chim" cách điệu bay ngược chiều
      ctx.rotate(-t * .05);
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.save(); ctx.rotate(a); ctx.translate(R * .58, 0); ctx.rotate(Math.PI / 2);
        ctx.beginPath(); ctx.moveTo(-10, 4); ctx.quadraticCurveTo(0, -8, 12, -2); ctx.quadraticCurveTo(2, 0, -10, 4); ctx.fillStyle = 'rgba(237,227,207,.22)'; ctx.fill(); ctx.restore(); }
      // ngôi sao trung tâm 14 cánh
      ctx.rotate(t * .03);
      ctx.beginPath(); for (let i = 0; i < 28; i++) { const r = i % 2 ? R * .07 : R * .27, a = i * Math.PI / 14; i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fillStyle = 'rgba(201,162,39,.30)'; ctx.fill();
      ctx.restore(); ctx.globalAlpha = 1;
    };
    const frame = () => {
      if (!running) return;
      // vệt mờ dần như nhiều lớp sơn
      ctx.fillStyle = 'rgba(27,20,17,0.08)'; ctx.fillRect(0, 0, W, H);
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
    addEventListener('resize', () => { resize(); if (RM) for (let i = 0; i < 160; i++) frame(); });
    hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mx = my = -9999; });
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !RM) requestAnimationFrame(frame); }).observe(cv);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !RM) requestAnimationFrame(frame); });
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
  const pic = (w, big) => w.anh ? `<img src="img/${w.anh}.webp" alt="${w.tieu_de}" loading="lazy" decoding="async">` : art(w, big);
  /* ---------- Phòng trưng bày: lưới cuộn ngang ghim + lọc + lightbox ---------- */
  const data = (window.APE_DATA || {}).works || [];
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
  const TYPES = { tuongdai: { name: 'Tượng đài', color: '#B3121B' }, tranh: { name: 'Tranh hoành tráng', color: '#8A6A12' }, trienlam: { name: 'Không gian triển lãm', color: '#0B4A8B' }, sukien: { name: 'Triển lãm, cuộc thi', color: '#1F6B3A' }, coquan: { name: 'Cơ quan quản lý', color: '#59626D' } };
  const POI = (window.APE_DATA || {}).poi || [];
  const fs = $('.map-filters'), ul = $('.map-list');
  if (fs && ul) {
    const on = new Set(Object.keys(TYPES));
    Object.entries(TYPES).forEach(([k, v]) => { const l = document.createElement('label'); l.innerHTML = `<input type="checkbox" checked value="${k}"><span class="dot" style="background:${v.color}"></span>${v.name}`; fs.appendChild(l); });
    let map = null, mk = [];
    const initMap = () => {
      if (map || !window.L) return;
      map = L.map('map', { scrollWheelZoom: false }).setView([16.2, 106.3], 5);
      map.setMaxZoom(11);
      if (window.APE_BASEMAP) L.geoJSON(window.APE_BASEMAP, { interactive: false, style: f => f.properties.vn ? { color: '#0B4A8B', weight: 1.2, fillColor: '#F3E9D7', fillOpacity: 1 } : { color: '#B9C2CC', weight: .8, fillColor: '#E4E8ED', fillOpacity: 1 } }).addTo(map);
      // Quần đảo Hoàng Sa và Trường Sa của Việt Nam (vị trí gần đúng)
      [[16.53,111.61],[16.83,112.34],[16.45,111.70],[16.97,112.27],[15.78,111.20],[16.67,112.73]].concat([[10.38,114.36],[11.43,114.33],[8.65,111.92],[10.18,114.29],[9.88,114.33],[8.85,112.22],[10.92,114.08],[7.97,113.95]]).forEach(ll => L.circleMarker(ll, { radius: 2.5, weight: 1, color: '#0B4A8B', fillColor: '#F3E9D7', fillOpacity: 1, interactive: false }).addTo(map));
      [['Quần đảo Hoàng Sa', [17.4, 111.95]], ['Quần đảo Trường Sa', [11.9, 113.8]], ['Biển Đông', [13.8, 112.0]]].forEach(([t, ll], i) => L.marker(ll, { interactive: false, icon: L.divIcon({ className: i < 2 ? 'map-lbl' : 'map-lbl sea', html: t, iconSize: null }) }).addTo(map));
      map.attributionControl.addAttribution('Nền: Natural Earth');
      mk = POI.map(p => L.circleMarker(p.ll, { radius: 8, color: '#fff', weight: 2, fillColor: TYPES[p.t].color, fillOpacity: 1 }).bindPopup(`<b>${p.n}</b><br>${TYPES[p.t].name}<br>${p.a}<br><i>${p.d}</i>` + (p.img ? `<img class="pop-img" src="img/${p.img}.webp" alt=""><small class="pop-cr">${credit(p.img)}</small>` : '') + (p.s && window.APE_SRC[p.s] ? `<br><a href="${window.APE_SRC[p.s][1]}" target="_blank" rel="noopener">Nguồn: ${window.APE_SRC[p.s][0]}</a>` : '')));
      renderList();
    };
    const renderList = () => {
      ul.innerHTML = '';
      POI.forEach((p, i) => { const v = on.has(p.t); if (map) v ? mk[i].addTo(map) : mk[i].remove(); if (!v) return;
        const li = document.createElement('li'); li.innerHTML = `<button type="button"><b>${p.n}</b><span><span class="dot" style="background:${TYPES[p.t].color}"></span> ${TYPES[p.t].name} · ${p.a}</span></button>`;
        li.firstChild.onclick = () => { initMap(); if (map) { map.flyTo(p.ll, 7, { duration: RM ? 0 : .8 }); mk[i].openPopup(); } }; ul.appendChild(li); });
    };
    fs.addEventListener('change', e => { e.target.checked ? on.add(e.target.value) : on.delete(e.target.value); renderList(); });
    renderList();
    // Tải bản đồ khi sắp cuộn tới (lazy)
    const mo = new IntersectionObserver(es => { if (es[0].isIntersecting) { initMap(); mo.disconnect(); } }, { rootMargin: '300px' });
    mo.observe($('#map'));
  }
})();
