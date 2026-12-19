/* Alur: 8 soal, lalu nama dan email, lalu hasil. Semua berjalan di browser, tidak ada data yang dikirim.
   v = visual, a = auditori, k = kinestetik */
const SOAL = [
  ['Besok ulangan dan waktumu tinggal satu jam. Kamu ngapain?', { v: 'Buka catatan, lihat lagi bagan dan warnanya', a: 'Jelasin materinya keras-keras, kayak lagi ngajar', k: 'Langsung kerjain contoh soal' }],
  ['Kamu beli rak yang harus dirakit sendiri. Mulai dari mana?', { v: 'Pelajari gambar di buku petunjuk', a: 'Minta seseorang bacain langkahnya', k: 'Pegang bautnya dan coba pasang dulu' }],
  ['Materinya rumit. Apa yang paling bantu kamu paham?', { v: 'Diagram di papan tulis', a: 'Cerita dan contoh yang diucapkan', k: 'Praktik atau simulasi di kelas' }],
  ['Kamu lupa nama orang yang baru kenal. Apa yang masih kamu ingat?', { v: 'Wajah atau bajunya', a: 'Suara atau obrolannya', k: 'Kegiatan yang kalian lakukan bareng' }],
  ['Tugas kelompok dibagi. Kamu paling semangat ambil bagian apa?', { v: 'Bikin slide dan infografis', a: 'Presentasi dan jawab pertanyaan', k: 'Bikin alat peraga atau turun ke lapangan' }],
  ['Apa yang paling gampang bikin kamu buyar saat belajar?', { v: 'Meja dan catatan yang berantakan', a: 'Suara orang ngobrol', k: 'Harus duduk diam kelamaan' }],
  ['Kamu pergi ke tempat baru. Gimana caramu cari jalan?', { v: 'Lihat peta dan hafalin patokannya', a: 'Dengerin arahan suara atau tanya orang', k: 'Jalan dulu sambil ngira-ngira arah' }],
  ['Kamu mau bisa satu skill baru. Langkah pertamamu apa?', { v: 'Nonton orang lain melakukannya', a: 'Dengar penjelasan langkahnya', k: 'Langsung coba sampai bisa' }]
];
// Urutan pilihan diacak per soal supaya posisi jawaban tidak bisa ditebak.
const URUTAN = ['vak', 'kva', 'avk', 'kav', 'vka', 'akv', 'kva', 'avk'];
const GAYA = {
  v: { nama: 'visual', warna: '#6ea2ff', inti: 'Kamu cepat menangkap sesuatu lewat gambar, warna, dan susunan.',
    tips: [['Ubah satu bab jadi satu halaman', 'Gambar bagan atau peta konsep dari ingatan, lalu cocokkan dengan buku.'], ['Batasi warna stabilo', 'Pakai dua warna saja: satu untuk istilah, satu untuk contoh. Sisanya biarkan polos.'], ['Cari versi gambarnya', 'Sebelum membaca teks panjang, lihat dulu diagram atau video singkat soal topik itu.'], ['Tempel di tempat yang sering dilihat', 'Taruh rumus atau bagan kecil di dekat meja atau cermin.']], langkah: 'Gambar ulang materinya jadi bagan, tanpa melihat buku.' },
  a: { nama: 'auditori', warna: '#ff93c9', inti: 'Kamu lebih gampang ingat sesuatu setelah mendengar atau membicarakannya.',
    tips: [['Rekam penjelasanmu sendiri', 'Jelaskan satu topik dalam dua menit, lalu dengarkan lagi di jalan.'], ['Ajari seseorang', 'Minta teman jadi murid. Bagian yang bikin kamu macet adalah yang perlu diulang.'], ['Baca bagian sulit dengan suara', 'Cukup definisi dan kalimat kuncinya, tidak perlu satu bab.'], ['Pilih tempat yang tenang', 'Jauhkan dulu obrolan dan notifikasi supaya perhatianmu tidak terbagi.']], langkah: 'Jelaskan materinya dengan suara, seolah ada teman di depanmu.' },
  k: { nama: 'kinestetik', warna: '#ffc524', inti: 'Kamu paling paham setelah mencoba, memegang, atau mempraktikkan langsung.',
    tips: [['Mulai dari soal, bukan teori', 'Coba satu soal dulu. Buka materi hanya saat kamu mentok.'], ['Belajar dalam potongan pendek', 'Fokus 25 menit, lalu berdiri dan bergerak 5 menit.'], ['Pakai benda di sekitarmu', 'Susun kartu atau peragakan urutan prosesnya dengan barang di meja.'], ['Hubungkan dengan kejadian nyata', 'Cari satu contoh di rumah atau di jalan untuk tiap konsep baru.']], langkah: 'Kerjakan dua soal atau peragakan prosesnya dengan benda di meja.' }
};
const $ = (t, a = {}, ...anak) => {
  const e = document.createElement(t);
  for (const k in a) { if (k.startsWith('on')) e.addEventListener(k.slice(2), a[k]); else if (a[k] !== false) e.setAttribute(k, a[k] === true ? '' : a[k]); }
  e.append(...anak); return e;
};
const panggung = document.getElementById('panggung'), maju = document.getElementById('maju'), hitung = document.getElementById('hitung');
let jawab = [], posisi = 0, kunci = false, sudahMulai = false;
try { const s = JSON.parse(sessionStorage.getItem('bp_jawab')); if (Array.isArray(s) && s.length <= 8 && s.every(x => x in GAYA)) { jawab = s; posisi = s.length; } } catch {}
const simpan = () => { try { sessionStorage.setItem('bp_jawab', JSON.stringify(jawab)); } catch {} };
SOAL.forEach(() => maju.append($('i')));

function kemajuan(n, teks) { [...maju.children].forEach((b, i) => b.classList.toggle('isi', i < n)); maju.setAttribute('aria-valuenow', n); hitung.textContent = teks; }
function tampil(...isi) { window.speechSynthesis?.cancel(); panggung.replaceChildren(...isi); scrollTo(0, 0); panggung.querySelector('h1')?.focus({ preventScroll: true }); }

function soal() {
  kunci = false; maju.hidden = false;
  if (posisi >= SOAL.length) return formulir();
  const [tanya, pilihan] = SOAL[posisi], urut = [...URUTAN[posisi]];
  kemajuan(posisi, `${posisi + 1} dari ${SOAL.length}`);
  if (!sudahMulai) { sudahMulai = true; Lacak.kirim('MulaiKuis', { jumlah_soal: SOAL.length }); }
  const tombol = urut.map(k => $('button', { type: 'button', 'data-k': k, 'aria-pressed': String(jawab[posisi] === k), onclick: () => pilih(k) }, pilihan[k]));
  tampil($('section', { class: 'soal' }, latar(posisi), $('div', { class: 'soal-isi masuk' },
    $('h1', { tabindex: '-1' }, tanya),
    $('div', { class: 'pilihan', role: 'group', 'aria-label': 'Pilihan jawaban' }, ...tombol),
    $('div', { class: 'alat' },
      $('button', { type: 'button', class: 'teks', hidden: posisi === 0, onclick: () => { posisi--; soal(); } }, 'Soal sebelumnya'),
      $('button', { type: 'button', class: 'teks', hidden: !suara, 'data-suara': true, onclick: e => bacakan(e.currentTarget, tanya, urut.map(k => pilihan[k])) }, 'Bacakan soal')))));
}
/* Hanya memakai suara bahasa Indonesia. Kalau perangkat tidak punya, tombolnya tidak ditampilkan,
   supaya soal tidak dibacakan dengan logat asing. */
let suara = null;
function cariSuara() {
  const id = (window.speechSynthesis?.getVoices() || []).filter(v => /^(id|in)([-_]|$)/i.test(v.lang));
  suara = id.find(v => /natural|online/i.test(v.name)) || id.find(v => /google/i.test(v.name)) || id[0] || null;
  document.querySelectorAll('[data-suara]').forEach(b => b.hidden = !suara);
}
cariSuara(); window.speechSynthesis?.addEventListener?.('voiceschanged', cariSuara);
function bacakan(tombol, t, p) {
  const sedang = tombol.dataset.baca === '1'; speechSynthesis.cancel();
  if (sedang) return;
  const bagian = [t, ...p.map((x, i) => ['Pertama, ', 'Kedua, ', 'Ketiga, '][i] + x)];
  const selesai = () => { tombol.dataset.baca = ''; tombol.textContent = 'Bacakan soal'; };
  tombol.dataset.baca = '1'; tombol.textContent = 'Berhenti';
  bagian.forEach((x, i) => {
    const u = new SpeechSynthesisUtterance(x); u.voice = suara; u.lang = suara.lang; u.rate = .95;
    if (i === bagian.length - 1) u.onend = selesai;
    u.onerror = selesai; speechSynthesis.speak(u);
  });
}
let warnaLama = '';
function latar(i) { const a = Adegan.buat(i, warnaLama); warnaLama = a.dataset.warna; return a; }
function pilih(k) {
  if (kunci) return;
  kunci = true; jawab[posisi] = k; simpan();
  panggung.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
  kemajuan(posisi + 1, hitung.textContent); Mainan.bunyi(330 + posisi * 45, .07);
  panggung.querySelector('.adegan')?.classList.add('mantap');
  setTimeout(() => { posisi++; soal(); }, 260);
}
addEventListener('keydown', e => { if (/^[123]$/.test(e.key) && !e.repeat) panggung.querySelectorAll('[data-k]')[e.key - 1]?.click(); });

function formulir() {
  kemajuan(8, 'Satu langkah lagi');
  const kolom = (id, label, jenis, auto) => [$('label', { for: id }, label), $('input', { id, name: id, type: jenis, autocomplete: auto, 'aria-describedby': id + '-salah', maxlength: id === 'nama' ? 24 : 80 }), $('p', { class: 'salah', id: id + '-salah' })];
  const f = $('form', { class: 'form soal-isi masuk', novalidate: true },
    $('h1', { tabindex: '-1' }, 'Hasilmu sudah siap'), $('p', {}, 'Isi nama dan email dulu, lalu hasilnya langsung muncul di sini.'),
    ...kolom('nama', 'Nama panggilan', 'text', 'given-name'), ...kolom('email', 'Email', 'email', 'email'),
    $('button', { class: 'tombol' }, 'Lihat hasil'),
    $('p', { class: 'catatan' }, 'Ini versi demo. Nama dan email hanya dipakai di browser kamu, tidak disimpan dan tidak dikirim.'),
    $('button', { type: 'button', class: 'teks', onclick: () => { posisi = 7; soal(); } }, 'Ubah jawaban'));
  f.addEventListener('submit', e => {
    e.preventDefault();
    const isi = id => f.querySelector('#' + id), nama = isi('nama').value.trim(), email = isi('email').value.trim();
    const salah = { nama: nama ? '' : 'Isi nama panggilanmu dulu.', email: !email ? 'Isi emailmu dulu.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? '' : 'Emailnya belum lengkap. Contoh: nama@email.com' };
    for (const k in salah) { isi(k).setAttribute('aria-invalid', String(!!salah[k])); isi(k + '-salah').textContent = salah[k]; }
    const pertama = Object.keys(salah).find(k => salah[k]);
    if (pertama) return isi(pertama).focus();
    Lacak.kirim('Lead', { content_name: 'Formulir hasil kuis' });
    f.querySelector('.tombol').disabled = true; ungkap(nama);
  });
  tampil($('section', { class: 'soal' }, latar('pintu'), f));
}

/* Tiap jawaban bernilai 1 poin. Poin tertinggi menang; kalau dua gaya seri, keduanya ditampilkan. */
function nilai(j) {
  const skor = { v: 0, a: 0, k: 0 }; j.forEach(x => skor[x]++);
  const tinggi = Math.max(...Object.values(skor));
  return { skor, utama: [...'vak'].filter(k => skor[k] === tinggi) };
}
/* Skor dihitung di depan mata: tiap jawaban melebarkan satu panel dan membunyikan satu nada. */
async function ungkap(nama) {
  const { utama } = nilai(jawab);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return hasil(nama);
  const tidur = ms => new Promise(r => setTimeout(r, ms)), n = { v: 0, a: 0, k: 0 }, nada = { v: 523.25, a: 392, k: 293.66 };
  const p = Object.fromEntries([...'vak'].map(k => [k, $('div', { class: 'u-panel ' + k }, $('b', {}, '0'), $('span', {}, GAYA[k].nama))]));
  const tirai = $('div', { class: 'ungkap', role: 'status', 'aria-label': 'Menghitung hasil' }, ...Object.values(p));
  document.body.append(tirai); await tidur(650);
  for (const k of jawab) {
    n[k]++; p[k].style.flexGrow = 1 + n[k] * 1.1; p[k].firstChild.textContent = n[k];
    p[k].firstChild.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
    Mainan.bunyi(nada[k] * (1 + (n[k] - 1) * .125), .1); await tidur(230);
  }
  await tidur(250);
  for (const k in p) { p[k].style.flexGrow = utama.includes(k) ? 8 : .0001; p[k].classList.toggle('kalah', !utama.includes(k)); p[k].classList.toggle('menang', utama.includes(k)); }
  utama.forEach((k, i) => setTimeout(() => Mainan.bunyi(nada[k] * 2, .13), i * 120)); await tidur(1250);
  hasil(nama); tirai.classList.add('buka'); taburan(utama);
  setTimeout(() => tirai.remove(), 750);
}
function taburan(utama) {
  const kotak = $('div', { class: 'taburan', 'aria-hidden': 'true' }); document.body.append(kotak);
  for (let i = 0; i < 34; i++) {
    const u = 12 + Math.random() * 30, s = $('i', { style: `left:${Math.random() * 100}%;width:${u}px;height:${u}px;background:${i % 4 ? GAYA[utama[i % utama.length]].warna : '#1d1746'};border-radius:${i % 3 ? '50%' : '18%'}` });
    kotak.append(s);
    s.animate([{ transform: 'translateY(-12vh) rotate(0)' }, { transform: `translate(${(Math.random() - .5) * 160}px,112vh) rotate(${(Math.random() - .5) * 900}deg)` }], { duration: 1500 + Math.random() * 1300, delay: 250 + Math.random() * 500, easing: 'cubic-bezier(.3,.1,.7,1)', fill: 'both' });
  }
  setTimeout(() => kotak.remove(), 3700);
}
function hasil(nama) {
  const { skor, utama } = nilai(jawab), dua = utama.length > 1, g = utama.map(k => GAYA[k]), judul = g.map(x => x.nama).join(' dan ');
  kemajuan(8, ''); maju.hidden = true; Lacak.kirim('LihatHasil', { gaya: judul });
  const baris = $('div', { class: 'panel-baris', role: 'group', 'aria-label': `Visual ${skor.v}, auditori ${skor.a}, kinestetik ${skor.k} dari 8 jawaban` });
  const kabar = $('p', { class: 'kabar', role: 'status' });
  const tips = dua ? g.flatMap(x => x.tips.slice(0, 2).map(t => [t, x.warna])) : g[0].tips.map(t => [t, g[0].warna]);
  const jadwal = [['5 menit', 'Baca sekilas satu topik. Tulis tiga pertanyaan yang ingin kamu jawab.'], ['15 menit', g[0].langkah], ['5 menit', dua ? g[1].langkah : 'Istirahat sebentar. Berdiri, minum, jauhkan HP.'], ['5 menit', 'Tutup buku, lalu jawab tiga pertanyaan tadi dari ingatan.']];
  tampil(
    $('section', { class: 'hasil-atas' },
      $('div', { class: 'hasil-teks' },
        $('h1', { tabindex: '-1' }, `${nama}, kamu condong ${judul}`),
        $('p', {}, dua ? 'Dua gaya ini sama kuat di jawabanmu. ' + g.map(x => x.inti).join(' ') : g[0].inti),
        $('p', {}, `Dari 8 jawaban: ${skor.v} visual, ${skor.a} auditori, ${skor.k} kinestetik.`),
        $('div', { class: 'aksi' },
          $('button', { type: 'button', class: 'tombol', onclick: () => simpanGambar(nama, judul, skor, kabar) }, 'Simpan gambar hasil'),
          $('button', { type: 'button', class: 'tombol garis', onclick: ulang }, 'Ulangi kuis')), kabar),
      baris),
    $('section', { class: 'tips lebar' }, $('h2', {}, 'Coba ini mulai besok'),
      $('ol', {}, ...tips.map(([[j, t], w]) => $('li', { style: `--w:${w}` }, $('h3', {}, j), $('p', {}, t))))),
    $('section', { class: 'rencana' }, $('div', { class: 'lebar' }, $('h2', {}, 'Rencana belajar 30 menit'),
      $('ul', {}, ...jadwal.map(([a, b]) => $('li', {}, $('b', {}, a), $('span', {}, b)))))),
    $('section', { class: 'ingat lebar' }, $('h2', {}, 'Ini titik awal, bukan cap'),
      $('p', {}, 'Hasil ini menunjukkan cara yang terasa nyaman, bukan batas kemampuanmu. Campur beberapa cara, dan uji dirimu tanpa melihat buku.'),
      $('a', { class: 'teks', href: 'index.html' }, 'Kembali ke halaman utama')));
  Mainan.pasang(baris, skor);
}
function ulang() { warnaLama = ''; jawab = []; posisi = 0; sudahMulai = false; simpan(); soal(); }

async function buatGambar(nama, judul, skor) {
  await document.fonts.ready;
  const c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 }), x = c.getContext('2d'), tinta = '#1d1746';
  x.fillStyle = '#fff'; x.fillRect(0, 0, 1080, 1920); x.fillStyle = tinta;
  const tulis = (t, y, ukuran) => {
    x.font = `800 ${ukuran}px Gabarito, sans-serif`; let b = '';
    for (const k of t.split(' ')) { if (b && x.measureText(b + ' ' + k).width > 920) { x.fillText(b, 80, y); y += ukuran * 1.08; b = k; } else b = b ? b + ' ' + k : k; }
    x.fillText(b, 80, y);
  };
  tulis('BelajarPas', 270, 52); const kalimat = `${nama}, kamu condong ${judul}`; tulis(kalimat, 400, kalimat.length > 34 ? 82 : 104);
  const besar = k => Math.max(.55, skor[k]), total = besar('v') + besar('a') + besar('k'), atas = 830;
  let px = 0;
  for (const k of 'vak') {
    const l = besar(k) / total * 1080;
    x.fillStyle = GAYA[k].warna; x.fillRect(px, atas, l + 1, 760); x.fillStyle = tinta;
    x.font = `800 ${l > 110 ? 130 : 70}px Gabarito, sans-serif`; x.fillText(skor[k], px + (l > 110 ? 28 : 16), atas + 140);
    if (l > 260) { x.font = '800 46px Gabarito, sans-serif'; x.fillText(GAYA[k].nama[0].toUpperCase() + GAYA[k].nama.slice(1), px + 30, atas + 720); }
    px += l;
  }
  x.font = '400 42px "Atkinson Hyperlegible", sans-serif'; x.fillText('Kamu tim lihat, dengar, atau gerak?', 80, 1690);
  return c;
}
async function simpanGambar(nama, judul, skor, kabar) {
  const c = await buatGambar(nama, judul, skor);
  const blob = await new Promise(r => c.toBlob(r, 'image/png')), file = new File([blob], 'hasil-belajarpas.png', { type: 'image/png' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); kabar.textContent = 'Gambar sudah dibagikan.'; return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = $('a', { href: URL.createObjectURL(blob), download: file.name }); a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000); kabar.textContent = 'Gambar tersimpan di folder unduhan.';
}
soal();
