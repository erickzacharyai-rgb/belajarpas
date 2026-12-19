/* Tiga panel yang bisa dilihat, didengar, dan digerakkan.
   Dipakai di landing page (lebar sama) dan halaman hasil (lebar mengikuti skor). */
const Mainan = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const atur = (e, a) => { for (const k in a) e.setAttribute(k, a[k]); return e; };
  const s = (t, a, p) => { const e = atur(document.createElementNS(NS, t), a); p.append(e); return e; };
  let audio;
  function bunyi(f, keras = .16) {
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
      const t = audio.currentTime, g = audio.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(keras, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + 1.1);
      g.connect(audio.destination);
      [[1, 'triangle'], [2, 'sine']].forEach(([m, jenis]) => { const o = audio.createOscillator(); o.type = jenis; o.frequency.value = f * m; o.connect(g); o.start(t); o.stop(t + 1.15); });
    } catch {}
  }

  function mata(p) {
    const svg = s('svg', { 'aria-hidden': true }, p);
    const dua = [0, 1].map(() => ({ putih: s('ellipse', { fill: '#fff' }, svg), pupil: s('circle', { fill: '#1d1746' }, svg), kilau: s('circle', { fill: '#fff' }, svg) }));
    let w = 0, h = 0, r = 0, kedip = 1;
    const kotak = p.getBoundingClientRect(), target = { x: kotak.left - 300, y: kotak.top + 200 };
    function gambar() {
      const b = p.getBoundingClientRect();
      dua.forEach((m, i) => {
        const cx = w / 2, cy = h * (.27 + i * .33), dx = target.x - b.left - cx, dy = target.y - b.top - cy, d = Math.hypot(dx, dy) || 1, j = Math.min(d, r * .48);
        const px = cx + dx / d * j, py = cy + dy / d * j * kedip;
        atur(m.putih, { cx, cy, rx: r, ry: Math.max(2, r * kedip) });
        atur(m.pupil, { cx: px, cy: py, r: r * .46 * kedip });
        atur(m.kilau, { cx: px + r * .16, cy: py - r * .16, r: r * .12 * kedip });
      });
    }
    const ikut = e => { target.x = e.clientX; target.y = e.clientY; gambar(); };
    addEventListener('pointermove', ikut, { passive: true }); addEventListener('pointerdown', ikut, { passive: true });
    p.addEventListener('click', () => {
      if (tenang) return;
      const t0 = performance.now();
      requestAnimationFrame(function f(t) { const x = Math.min(1, Math.max(0, (t - t0) / 240)); kedip = x < 1 ? 1 - Math.sin(x * Math.PI) * .95 : 1; gambar(); if (x < 1) requestAnimationFrame(f); });
    });
    return () => { w = p.clientWidth; h = p.clientHeight; r = Math.min(w * .36, h * .145); gambar(); };
  }

  function senar(p, atas) {
    const NADA = [261.63, 329.63, 392, 440, 523.25], svg = s('svg', { 'aria-hidden': true }, p);
    const tali = NADA.map((f, i) => ({ f, garis: s('path', { fill: 'none', stroke: '#1d1746', 'stroke-width': 9 - i * 1.6, 'stroke-linecap': 'round' }, svg), amp: 0, t: 0, y: .5, terakhir: 0 }));
    let w = 0, h = 0, jalan = false, lama = null;
    const x = i => w * (i + 1) / (tali.length + 1);
    function gambar(now) {
      let hidup = false;
      tali.forEach((n, i) => {
        const dt = (now - n.t) / 1000, a = n.amp * Math.exp(-dt * 3.2);
        if (a > .3) hidup = true; else n.amp = 0;
        const X = x(i); n.garis.setAttribute('d', `M${X} ${atas}Q${X + (n.amp ? a * Math.cos(dt * (30 + i * 5)) * 2 : 0)} ${Math.max(atas, h * n.y)} ${X} ${h - 78}`);
      });
      jalan = hidup; if (hidup) requestAnimationFrame(gambar);
    }
    function petik(i, y) {
      const n = tali[i], now = performance.now(); if (now - n.terakhir < 90) return;
      n.terakhir = now; n.amp = Math.min(w * .09, 18); n.t = now; n.y = y; bunyi(n.f);
      if (!jalan && !tenang) { jalan = true; requestAnimationFrame(gambar); }
    }
    p.addEventListener('pointermove', e => {
      const b = p.getBoundingClientRect(), X = e.clientX - b.left;
      if (lama !== null) tali.forEach((_, i) => { if ((lama - x(i)) * (X - x(i)) < 0) petik(i, (e.clientY - b.top) / h); });
      lama = X;
    });
    p.addEventListener('pointerleave', () => lama = null);
    p.addEventListener('pointerdown', e => {
      const b = p.getBoundingClientRect(), X = e.clientX - b.left, jarak = tali.map((_, i) => Math.abs(x(i) - X));
      petik(jarak.indexOf(Math.min(...jarak)), (e.clientY - b.top) / h);
    });
    return () => { w = p.clientWidth; h = p.clientHeight; gambar(performance.now()); };
  }

  function benda(p) {
    let w = 0, h = 0, jalan = false, lalu = 0, tampak = true, diam = 0;
    const isi = [['bulat', .3], ['kotak', .25], ['bulat', .19]].map(([bentuk, u], i) => {
      const el = document.createElement('button'); el.type = 'button'; el.className = 'bola ' + bentuk; el.setAttribute('aria-label', 'Lempar benda ' + (i + 1));
      p.append(el); return { el, u, skala: bentuk === 'kotak' ? .82 : 1, x: 0, y: 0, vx: (i - 1) * 60, vy: 0, put: 0, pegang: false };
    });
    const dasar = () => h - 78;
    const taruh = o => o.el.style.transform = `translate(${o.x - o.r * o.skala}px,${o.y - o.r * o.skala}px) rotate(${o.put}rad)`;
    function ukur() {
      const baru = !w; w = p.clientWidth; h = p.clientHeight;
      isi.forEach((o, i) => {
        o.r = Math.max(12, Math.min(w * o.u, h * .13)); o.el.style.width = o.el.style.height = o.r * 2 * o.skala + 'px';
        if (baru) { o.x = w * (.35 + i * .15); o.y = tenang ? dasar() - o.r - i * h * .25 : -o.r - i * 110; }
        o.x = Math.min(w - o.r, Math.max(o.r, o.x)); taruh(o);
      });
      mulai();
    }
    function mulai() { diam = 0; if (!jalan && !tenang && tampak) { jalan = true; lalu = performance.now(); requestAnimationFrame(langkah); } }
    function langkah(now) {
      const dt = Math.max(0, Math.min(.028, (now - lalu) / 1000)); lalu = now; let gerak = 0;
      isi.forEach(o => {
        if (o.pegang) return;
        o.vy += 1900 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.put += o.vx / o.r * dt * .6;
        if (o.x < o.r) { o.x = o.r; o.vx = Math.abs(o.vx) * .7; }
        if (o.x > w - o.r) { o.x = w - o.r; o.vx = -Math.abs(o.vx) * .7; }
        if (o.y > dasar() - o.r) { o.y = dasar() - o.r; o.vy = o.vy > 90 ? -o.vy * .58 : 0; o.vx *= .985; }
      });
      for (let i = 0; i < isi.length; i++) for (let j = i + 1; j < isi.length; j++) {
        const a = isi[i], b = isi[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = a.r + b.r;
        if (d >= m) continue;
        const nx = dx / d, ny = dy / d, geser = (m - d) / 2, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny, q = v < 0 ? -v * .8 : 0;
        if (!a.pegang) { a.x -= nx * geser; a.y -= ny * geser; a.vx -= nx * q; a.vy -= ny * q; }
        if (!b.pegang) { b.x += nx * geser; b.y += ny * geser; b.vx += nx * q; b.vy += ny * q; }
      }
      isi.forEach(o => {
        o.x = Math.min(w - o.r, Math.max(o.r, o.x)); o.y = Math.min(dasar() - o.r, o.y);
        taruh(o); gerak = Math.max(gerak, o.pegang ? 99 : Math.abs(o.vx) + Math.abs(o.vy));
      });
      diam = gerak < 45 ? diam + 1 : 0;
      if (diam > 40 || !tampak) { jalan = false; isi.forEach(o => o.vx = o.vy = 0); } else requestAnimationFrame(langkah);
    }
    const lempar = o => { o.vy = -900 - Math.random() * 300; o.vx = (Math.random() - .5) * 700; mulai(); };
    const batas = v => Math.max(-1600, Math.min(1600, v));
    isi.forEach(o => {
      let px, py, pt, jarak;
      o.el.addEventListener('pointerdown', e => { o.el.setPointerCapture(e.pointerId); o.pegang = true; px = e.clientX; py = e.clientY; pt = performance.now(); jarak = 0; o.vx = o.vy = 0; mulai(); });
      o.el.addEventListener('pointermove', e => {
        if (!o.pegang) return;
        const n = performance.now(), dt = Math.max(8, n - pt) / 1000, dx = e.clientX - px, dy = e.clientY - py;
        o.x += dx; o.y += dy; jarak += Math.hypot(dx, dy); o.vx = batas(dx / dt); o.vy = batas(dy / dt); px = e.clientX; py = e.clientY; pt = n; taruh(o);
      });
      const lepas = () => { if (!o.pegang) return; o.pegang = false; if (jarak < 6) lempar(o); else mulai(); };
      o.el.addEventListener('pointerup', lepas); o.el.addEventListener('pointercancel', lepas);
      o.el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lempar(o); } });
    });
    new IntersectionObserver(([e]) => { tampak = e.isIntersecting; if (tampak && w) mulai(); }).observe(p);
    return ukur;
  }

  function pasang(baris, skor) {
    const jenis = [['v', 'Lihat', 'Matanya ngikutin kamu', mata], ['a', 'Dengar', 'Petik senarnya', senar], ['k', 'Gerak', 'Lempar bendanya', benda]];
    const panel = jenis.map(([k, nama, petunjuk, buat]) => {
      const p = document.createElement('div'); p.className = 'panel ' + k; baris.append(p);
      const tata = buat(p, skor ? 96 : -5), l = document.createElement('div'); l.className = 'panel-label';
      if (!skor) { const sm = document.createElement('small'); sm.textContent = petunjuk; l.append(nama, sm); }
      else { const n = document.createElement('div'); n.className = 'panel-angka'; n.textContent = skor[k]; p.append(n); if (skor[k] > 1) l.textContent = nama; }
      p.append(l); new ResizeObserver(tata).observe(p); return [k, p];
    });
    // Di halaman hasil, panel mulai sama lebar lalu melebar sesuai skor.
    if (skor) setTimeout(() => panel.forEach(([k, p]) => p.style.flexGrow = Math.max(.55, skor[k])), tenang ? 0 : 650);
  }
  return { pasang, bunyi };
})();
