/* Simulasi tracking BelajarPas.
   Tidak ada Pixel sungguhan di sini: event hanya dicatat di browser.
   Saat tim iklan sudah punya Pixel ID, isi PIXEL_ID dan pasang kode dasar Meta;
   fungsi kirim() akan meneruskan event ke fbq. */
const Lacak = (() => {
  const PIXEL_ID = '';
  const STANDAR = ['PageView', 'ViewContent', 'Lead'];
  const KUNCI = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  const toko = {
    ambil(k, d) { try { return JSON.parse(sessionStorage.getItem(k)) ?? d; } catch { return d; } },
    simpan(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  const url = new URLSearchParams(location.search);
  // UTM disimpan di awal supaya tidak hilang saat pindah dari landing page ke kuis.
  const baru = Object.fromEntries(KUNCI.filter(k => url.get(k)).map(k => [k, url.get(k).slice(0, 80)]));
  if (Object.keys(baru).length) toko.simpan('bp_utm', baru);
  const utm = toko.ambil('bp_utm', {});
  let kotak;

  function kirim(nama, data = {}) {
    const isi = { ...data, ...utm };
    const log = toko.ambil('bp_log', []);
    log.push({ nama, isi, jam: new Date().toLocaleTimeString('id-ID') });
    toko.simpan('bp_log', log.slice(-30));
    if (PIXEL_ID && window.fbq) fbq(STANDAR.includes(nama) ? 'track' : 'trackCustom', nama, isi);
    if (kotak) gambar();
  }
  function saatTerlihat(sel, nama, data) {
    const el = document.querySelector(sel); if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); kirim(nama, data); } }, { threshold: .35 });
    io.observe(el);
  }
  const buat = (t, teks) => { const e = document.createElement(t); if (teks) e.textContent = teks; return e; };
  function gambar() {
    kotak.replaceChildren();
    const h = buat('header'), tutup = buat('button', 'Tutup');
    tutup.className = 'teks'; tutup.onclick = () => { toko.simpan('bp_panel', false); kotak.remove(); kotak = null; };
    h.append(buat('h2', 'Simulasi tracking'), tutup);
    const sumber = Object.keys(utm).length
      ? 'Pengunjung ini datang dari: ' + Object.entries(utm).map(([k, v]) => k.slice(4) + ' = ' + v).join(', ') + '.'
      : 'Belum ada UTM di tautan, jadi kunjungan ini dihitung langsung.';
    const ol = buat('ol');
    toko.ambil('bp_log', []).slice().reverse().forEach(l => {
      const li = buat('li'); li.append(buat('b', l.nama + ' (' + l.jam + ')'));
      const d = Object.entries(l.isi).filter(([k]) => !k.startsWith('utm_')).map(([k, v]) => k + ': ' + v).join(', ');
      if (d) li.append(d);
      ol.append(li);
    });
    kotak.append(h, buat('p', sumber + ' Nama dan email tidak pernah ikut tercatat.'), ol);
  }
  function buka() {
    toko.simpan('bp_panel', true);
    if (!kotak) { kotak = buat('aside'); kotak.className = 'lacak'; kotak.setAttribute('aria-label', 'Simulasi tracking'); document.body.append(kotak); }
    gambar();
  }
  kirim('PageView', { halaman: location.pathname.includes('kuis') ? 'kuis' : 'landing' });
  if (url.get('tracking') === '1' || toko.ambil('bp_panel', false)) buka();
  document.querySelectorAll('[data-buka-tracking]').forEach(b => b.onclick = buka);
  return { kirim, saatTerlihat, buka };
})();
