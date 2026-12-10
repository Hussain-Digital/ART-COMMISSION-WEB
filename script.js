/* =========================================================
   ART COMMISSION — script.js
   ---------------------------------------------------------
   Isi file ini:
   1. Data awal (ubah di sini)
   2. Penyimpanan (localStorage)
   3. Fungsi bantu
   4. Halaman publik
   5. Lightbox
   6. Order WhatsApp
   7. Admin panel
   8. Menjalankan semuanya
   ========================================================= */


/* =========================================================
   1. DATA AWAL
   Item dengan demo: true akan diberi label DEMO di website.
   ========================================================= */

// Membuat gambar contoh (SVG) supaya galeri tidak kosong.
function demoArt(label, bg, fg) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750">' +
    '<rect width="600" height="750" fill="' + bg + '"/>' +
    '<circle cx="300" cy="290" r="130" fill="none" stroke="' + fg + '" stroke-width="6"/>' +
    '<path d="M160 580 Q300 440 440 580" fill="none" stroke="' + fg + '" stroke-width="6"/>' +
    '<text x="300" y="680" font-family="sans-serif" font-size="36" text-anchor="middle" fill="' + fg + '">DEMO: ' + label + '</text>' +
    '</svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// Kategori portfolio
const CATEGORIES = [
  { id: 'chibi', name: 'Chibi' },
  { id: 'anime', name: 'Anime' },
  { id: 'sketch', name: 'Sketch' },
  { id: 'fullrender', name: 'Full Render' }
];

const DEFAULT_DATA = {
  settings: {
    artistName: 'Nama Artist',
    tagline: 'Ilustrasi karakter custom untuk OC, fanart, dan hadiah.',
    bio: 'Tulis perkenalan singkat tentang dirimu lewat Admin Panel.',
    commissionOpen: true,
    announcement: '',
    whatsapp: '',
    instagram: '',
    email: ''
  },
  services: [
    { id: 's1', name: 'Sketch', price: 25000, estimate: '2–3 hari', desc: 'Sketsa satu karakter, tanpa warna.', demo: true },
    { id: 's2', name: 'Lineart', price: 40000, estimate: '3–4 hari', desc: 'Garis bersih siap diwarnai.', demo: true },
    { id: 's3', name: 'Flat Color', price: 60000, estimate: '4–5 hari', desc: 'Lineart dengan warna dasar tanpa bayangan.', demo: true },
    { id: 's4', name: 'Full Color', price: 85000, estimate: '5–7 hari', desc: 'Warna lengkap dengan bayangan dan cahaya.', demo: true },
    { id: 's5', name: 'Chibi', price: 50000, estimate: '3–5 hari', desc: 'Karakter versi chibi, full color.', demo: true },
    { id: 's6', name: 'Full Render', price: 150000, estimate: '7–14 hari', desc: 'Render detail tingkat tinggi.', demo: true }
  ],
  styles: ['Chibi', 'Anime', 'Sketch', 'Full Render'],
  portfolio: [
    { id: 'a1', title: 'Contoh karya chibi', category: 'chibi', image: demoArt('Chibi', '#f3efe9', '#222'), desc: 'Gambar contoh. Ganti lewat Admin Panel.', demo: true },
    { id: 'a2', title: 'Contoh karya anime', category: 'anime', image: demoArt('Anime', '#e9eef3', '#222'), desc: 'Gambar contoh. Ganti lewat Admin Panel.', demo: true },
    { id: 'a3', title: 'Contoh sketsa', category: 'sketch', image: demoArt('Sketch', '#ededed', '#222'), desc: 'Gambar contoh. Ganti lewat Admin Panel.', demo: true },
    { id: 'a4', title: 'Contoh full render', category: 'fullrender', image: demoArt('Full Render', '#efe9f3', '#222'), desc: 'Gambar contoh. Ganti lewat Admin Panel.', demo: true }
  ],
  leaderboard: [
    { id: 'c1', name: 'Contoh Klien A', count: 5, demo: true },
    { id: 'c2', name: 'Contoh Klien B', count: 3, demo: true },
    { id: 'c3', name: 'Contoh Klien C', count: 2, demo: true }
  ]
};


/* =========================================================
   2. PENYIMPANAN (localStorage)
   ========================================================= */

const STORAGE_KEY = 'artcom_data_v1';
const ADMIN_KEY = 'artcom_admin_v1';
const SESSION_KEY = 'artcom_session_v1';

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadData() {
  const base = clone(DEFAULT_DATA);
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === 'object') {
      return {
        settings: Object.assign(base.settings, saved.settings || {}),
        services: Array.isArray(saved.services) ? saved.services : base.services,
        styles: Array.isArray(saved.styles) ? saved.styles : base.styles,
        portfolio: Array.isArray(saved.portfolio) ? saved.portfolio : base.portfolio,
        leaderboard: Array.isArray(saved.leaderboard) ? saved.leaderboard : base.leaderboard
      };
    }
  } catch (err) {
    console.warn('Data tersimpan tidak bisa dibaca, memakai data awal.', err);
  }
  return base;
}

let data = loadData();

// Simpan data. Kalau gagal (penyimpanan penuh), perubahan dibatalkan.
function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    renderPublic();
    return true;
  } catch (err) {
    showToast('Gagal menyimpan: penyimpanan browser penuh. Hapus beberapa gambar atau pakai URL gambar.', true);
    data = loadData();
    renderPublic();
    if (isLoggedIn()) renderDashboard();
    return false;
  }
}


/* =========================================================
   3. FUNGSI BANTU
   ========================================================= */

function $(selector) {
  return document.querySelector(selector);
}

// Mencegah teks dari input dijalankan sebagai HTML
function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function rupiah(number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0
  }).format(Number(number) || 0);
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Hanya izinkan gambar dari http(s) atau data:image
function safeImage(url) {
  url = String(url || '').trim();
  return /^(https?:\/\/|data:image\/)/i.test(url) ? url : '';
}

// 0812... menjadi 62812...
function waNumber(raw) {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.startsWith('0')) digits = '62' + digits.slice(1);
  return digits;
}

function categoryName(id) {
  const found = CATEGORIES.find(function (c) { return c.id === id; });
  return found ? found.name : 'Lainnya';
}

let toastTimer;
function showToast(message, isError) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.toggle('is-error', !!isError);
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 3500);
}


/* =========================================================
   4. HALAMAN PUBLIK
   ========================================================= */

let activeFilter = 'all';
let visibleArt = [];

function renderPublic() {
  renderSettings();
  renderHeroArt();
  renderFilters();
  renderGallery();
  renderPricing();
  renderOrderOptions();
  renderLeaderboard();
  renderContact();
}

function renderSettings() {
  const s = data.settings;
  const name = s.artistName || 'Art Commission';

  document.title = name + ' | Art Commission';
  $('#brand-name').textContent = name;
  $('#hero-name').textContent = name;
  $('#hero-tagline').textContent = s.tagline;
  $('#hero-bio').textContent = s.bio;
  $('#footer-text').textContent = '© ' + new Date().getFullYear() + ' ' + name;

  const badge = $('#status-badge');
  badge.textContent = s.commissionOpen ? 'Commission OPEN' : 'Commission CLOSED';
  badge.className = 'status-badge ' + (s.commissionOpen ? 'is-open' : 'is-closed');

  const announcement = $('#announcement');
  announcement.textContent = s.announcement;
  announcement.hidden = !s.announcement;

  $('#order-closed').hidden = s.commissionOpen;
  $('#order-submit').disabled = !s.commissionOpen;
}

function renderHeroArt() {
  const items = data.portfolio.slice(0, 3);
  $('#hero-art').innerHTML = items.map(function (a) {
    return '<div class="print"><img src="' + esc(a.image) + '" alt=""></div>';
  }).join('');
}

function renderFilters() {
  const all = [{ id: 'all', name: 'Semua' }].concat(CATEGORIES);
  $('#filter-bar').innerHTML = all.map(function (c) {
    const active = c.id === activeFilter;
    return '<button type="button" class="chip' + (active ? ' is-active' : '') + '" data-filter="' + c.id +
      '" aria-pressed="' + active + '">' + esc(c.name) + '</button>';
  }).join('');
}

function renderGallery() {
  visibleArt = data.portfolio.filter(function (a) {
    return activeFilter === 'all' || a.category === activeFilter;
  });

  $('#gallery').innerHTML = visibleArt.map(function (a, i) {
    return '<button type="button" class="art-card" data-index="' + i + '" aria-label="Perbesar ' + esc(a.title) + '">' +
      '<img src="' + esc(a.image) + '" alt="' + esc(a.title) + '" loading="lazy">' +
      (a.demo ? '<span class="demo-tag">DEMO</span>' : '') +
      '<span class="art-meta"><span class="art-title">' + esc(a.title) + '</span>' +
      '<span class="art-cat">' + esc(categoryName(a.category)) + '</span></span>' +
      '</button>';
  }).join('');

  $('#gallery-empty').hidden = visibleArt.length > 0;
}

function renderPricing() {
  const list = $('#price-list');
  if (!data.services.length) {
    list.innerHTML = '<p class="empty">Belum ada layanan.</p>';
    return;
  }
  list.innerHTML = data.services.map(function (s) {
    return '<article class="price-card">' +
      (s.demo ? '<span class="demo-tag">DEMO: harga contoh</span>' : '') +
      '<h3>' + esc(s.name) + '</h3>' +
      '<p class="price">' + rupiah(s.price) + '</p>' +
      '<p class="price-desc">' + esc(s.desc) + '</p>' +
      (s.estimate ? '<p class="price-est">Estimasi ' + esc(s.estimate) + '</p>' : '') +
      '<button type="button" class="btn btn-outline" data-order="' + esc(s.id) + '">Order ' + esc(s.name) + '</button>' +
      '</article>';
  }).join('');
}

function renderOrderOptions() {
  const serviceSelect = $('#order-service');
  const currentService = serviceSelect.value;
  serviceSelect.innerHTML = '<option value="">Pilih jenis commission</option>' +
    data.services.map(function (s) {
      return '<option value="' + esc(s.id) + '">' + esc(s.name) + ' (' + rupiah(s.price) + ')</option>';
    }).join('');
  serviceSelect.value = currentService;

  const styleSelect = $('#order-style');
  const currentStyle = styleSelect.value;
  styleSelect.innerHTML = '<option value="">Pilih style</option>' +
    data.styles.map(function (st) {
      return '<option value="' + esc(st) + '">' + esc(st) + '</option>';
    }).join('');
  styleSelect.value = currentStyle;

  updateOrderTotal();
}

function updateOrderTotal() {
  const service = data.services.find(function (s) { return s.id === $('#order-service').value; });
  $('#order-total').textContent = service ? 'Harga mulai dari ' + rupiah(service.price) : '';
}

function renderLeaderboard() {
  const top = data.leaderboard.slice().sort(function (a, b) {
    return (Number(b.count) || 0) - (Number(a.count) || 0);
  }).slice(0, 10);

  const list = $('#leaderboard-list');
  if (!top.length) {
    list.innerHTML = '<li class="empty">Belum ada data klien.</li>';
    return;
  }
  list.innerHTML = top.map(function (p, i) {
    return '<li class="rank-row' + (i < 3 ? ' is-top' : '') + '">' +
      '<span class="rank-no">' + (i + 1) + '</span>' +
      '<span class="rank-name">' + esc(p.name) + (p.demo ? '<span class="demo-tag inline">DEMO</span>' : '') + '</span>' +
      '<span class="rank-count">' + (Number(p.count) || 0) + ' commission</span>' +
      '</li>';
  }).join('');
}

function renderContact() {
  const s = data.settings;
  const items = [];

  const wa = waNumber(s.whatsapp);
  if (wa.length >= 9) items.push({ label: 'WhatsApp', value: '+' + wa, href: 'https://wa.me/' + wa });

  const ig = String(s.instagram || '').replace(/^@/, '').trim();
  if (ig) items.push({ label: 'Instagram', value: '@' + ig, href: 'https://instagram.com/' + encodeURIComponent(ig) });

  if (s.email) items.push({ label: 'Email', value: s.email, href: 'mailto:' + s.email });

  $('#contact-list').innerHTML = items.length
    ? items.map(function (it) {
        return '<a class="contact-item" href="' + esc(it.href) + '" target="_blank" rel="noopener">' +
          '<div><strong>' + it.label + '</strong><span>' + esc(it.value) + '</span></div></a>';
      }).join('')
    : '<p class="empty">Kontak belum diatur.</p>';
}


/* =========================================================
   5. LIGHTBOX
   ========================================================= */

let lightboxIndex = 0;
let lastFocused = null;

function openLightbox(index) {
  lightboxIndex = index;
  lastFocused = document.activeElement;
  updateLightbox();
  $('#lightbox').hidden = false;
  document.body.classList.add('no-scroll');
  $('#lb-close').focus();
}

function updateLightbox() {
  const art = visibleArt[lightboxIndex];
  if (!art) return;
  $('#lb-img').src = art.image;
  $('#lb-img').alt = art.title;
  $('#lb-caption').innerHTML = '<strong>' + esc(art.title) + '</strong> <span>' + esc(categoryName(art.category)) + '</span>' +
    (art.desc ? '<p>' + esc(art.desc) + '</p>' : '');
  const many = visibleArt.length > 1;
  $('#lb-prev').hidden = !many;
  $('#lb-next').hidden = !many;
}

function stepLightbox(direction) {
  lightboxIndex = (lightboxIndex + direction + visibleArt.length) % visibleArt.length;
  updateLightbox();
}

function closeLightbox() {
  $('#lightbox').hidden = true;
  document.body.classList.remove('no-scroll');
  if (lastFocused) lastFocused.focus();
}


/* =========================================================
   6. ORDER LEWAT WHATSAPP
   ========================================================= */

function handleOrder(event) {
  event.preventDefault();
  const s = data.settings;
  const form = event.target;

  if (!s.commissionOpen) {
    showToast('Commission sedang tutup.', true);
    return;
  }
  if (!form.reportValidity()) return;

  const number = waNumber(s.whatsapp);
  if (number.length < 9) {
    showToast('Nomor WhatsApp artist belum diatur. Gunakan kontak lain di bawah.', true);
    return;
  }

  const service = data.services.find(function (x) { return x.id === $('#order-service').value; });
  const message = [
    'Halo ' + s.artistName + ', saya ingin order commission.',
    '',
    'Nama: ' + $('#order-name').value.trim(),
    'Jenis: ' + service.name + ' (' + rupiah(service.price) + ')',
    'Style: ' + $('#order-style').value,
    '',
    'Deskripsi:',
    $('#order-desc').value.trim()
  ].join('\n');

  const url = 'https://wa.me/' + number + '?text=' + encodeURIComponent(message);
  const win = window.open(url, '_blank');
  if (!win) window.location.href = url;
  showToast('Membuka WhatsApp…');
}


/* =========================================================
   7. ADMIN PANEL
   PERINGATAN: login ini hanya berjalan di browser. Ini
   mencegah orang awam, BUKAN pengaman sungguhan.
   ========================================================= */

let failedLogins = 0;
let lockUntil = 0;

async function hashKey(key, salt) {
  const text = salt + ':' + key;
  if (window.crypto && crypto.subtle) {
    const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buffer)).map(function (b) {
      return b.toString(16).padStart(2, '0');
    }).join('');
  }
  // Cadangan jika browser tidak mendukung crypto.subtle
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return 'basic-' + h.toString(16);
}

function getAdmin() {
  try { return JSON.parse(localStorage.getItem(ADMIN_KEY)); } catch (e) { return null; }
}

function isLoggedIn() {
  return sessionStorage.getItem(SESSION_KEY) === '1' && !!getAdmin();
}

function renderAdmin() {
  const hasAdmin = !!getAdmin();
  const loggedIn = isLoggedIn();
  $('#setup-form').hidden = hasAdmin;
  $('#login-form').hidden = !hasAdmin || loggedIn;
  $('#dashboard').hidden = !loggedIn;
  $('#logout-btn').hidden = !loggedIn;
  if (loggedIn) renderDashboard();
}

async function handleSetup(event) {
  event.preventDefault();
  const f = event.target;
  if (!f.reportValidity()) return;
  if (f.key.value !== f.key2.value) {
    showToast('Access key tidak sama.', true);
    return;
  }
  const salt = uid();
  const admin = { email: f.email.value.trim().toLowerCase(), salt: salt, hash: await hashKey(f.key.value, salt) };
  localStorage.setItem(ADMIN_KEY, JSON.stringify(admin));
  sessionStorage.setItem(SESSION_KEY, '1');
  f.reset();
  showToast('Akun admin dibuat.');
  renderAdmin();
}

async function handleLogin(event) {
  event.preventDefault();
  const f = event.target;
  if (!f.reportValidity()) return;

  if (Date.now() < lockUntil) {
    showToast('Terlalu banyak percobaan. Tunggu 30 detik.', true);
    return;
  }

  const admin = getAdmin();
  const hash = await hashKey(f.key.value, admin.salt);
  if (f.email.value.trim().toLowerCase() === admin.email && hash === admin.hash) {
    failedLogins = 0;
    sessionStorage.setItem(SESSION_KEY, '1');
    f.reset();
    showToast('Berhasil masuk.');
    renderAdmin();
  } else {
    failedLogins++;
    if (failedLogins >= 5) {
      lockUntil = Date.now() + 30000;
      failedLogins = 0;
    }
    showToast('Email atau access key salah.', true);
  }
}

function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  showToast('Kamu sudah keluar.');
  renderAdmin();
}

function switchTab(name) {
  document.querySelectorAll('.tab').forEach(function (btn) {
    const on = btn.dataset.tab === name;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-selected', on);
  });
  document.querySelectorAll('.tab-panel').forEach(function (panel) {
    panel.hidden = panel.dataset.panel !== name;
  });
  if (name === 'data') renderDataTab();
}

function renderDashboard() {
  const s = data.settings;
  $('#status-toggle').checked = s.commissionOpen;
  $('#status-text').textContent = s.commissionOpen
    ? 'Terbuka: pengunjung bisa mengirim order.'
    : 'Tertutup: tombol order dinonaktifkan.';

  const g = $('#form-general');
  g.artistName.value = s.artistName;
  g.tagline.value = s.tagline;
  g.bio.value = s.bio;
  g.announcement.value = s.announcement;
  g.whatsapp.value = s.whatsapp;
  g.instagram.value = s.instagram;
  g.email.value = s.email;

  renderAdminPrices();
  renderAdminArt();
  renderAdminClients();
  renderDataTab();
}

/* ----- Profil & kontak ----- */
function handleGeneral(event) {
  event.preventDefault();
  const f = event.target;
  if (!f.reportValidity()) return;
  Object.assign(data.settings, {
    artistName: f.artistName.value.trim(),
    tagline: f.tagline.value.trim(),
    bio: f.bio.value.trim(),
    announcement: f.announcement.value.trim(),
    whatsapp: f.whatsapp.value.replace(/\D/g, ''),
    instagram: f.instagram.value.replace(/^@/, '').trim(),
    email: f.email.value.trim()
  });
  if (saveData()) showToast('Profil disimpan.');
}

function handleStatusToggle(event) {
  data.settings.commissionOpen = event.target.checked;
  if (saveData()) {
    renderDashboard();
    showToast(data.settings.commissionOpen ? 'Commission dibuka.' : 'Commission ditutup.');
  }
}

/* ----- Harga ----- */
function renderAdminPrices() {
  $('#admin-price-list').innerHTML = data.services.length
    ? data.services.map(function (s) {
        return '<div class="edit-row" data-id="' + esc(s.id) + '">' +
          '<label>Nama layanan<input name="name" value="' + esc(s.name) + '" required maxlength="60"></label>' +
          '<label>Harga (Rp)<input name="price" type="number" min="0" step="1000" value="' + (Number(s.price) || 0) + '" required></label>' +
          '<label>Estimasi<input name="estimate" value="' + esc(s.estimate) + '" maxlength="40" placeholder="3–5 hari"></label>' +
          '<label class="full">Deskripsi<textarea name="desc" rows="2" maxl
