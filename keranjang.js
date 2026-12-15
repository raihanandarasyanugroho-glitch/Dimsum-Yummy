/* Keranjang belanja Dimsum Yum — nota dikirim otomatis ke WhatsApp */
(function () {
  'use strict';

  var WA_NUMBER = '6287829714880';          // 0878-2971-4880
  var STORAGE_KEY = 'dimsumyum_cart_v2';
  var MAX_QTY = 99;

  /* Daftar harga: [isi, harga]. Kunci keranjang = "varian:isi", contoh "mentai:8" */
  var MENU = {
    original: { name: 'Dimsum Original',        sizes: [[4,12000],[6,18000],[8,24000],[10,30000],[16,48000],[20,60000]] },
    mentai:   { name: 'Dimsum Mentai',          sizes: [[4,16000],[6,24000],[8,32000],[10,40000],[12,48000],[16,64000],[20,80000]] },
    mix:      { name: 'Dimsum Mentai Mix Keju', sizes: [[4,17000],[6,25500],[8,34000],[10,42500],[16,68000],[20,95000]] },
    full:     { name: 'Dimsum Mentai Full Keju', sizes: [[4,18000],[6,27000],[8,36000],[10,45000],[16,72000],[20,90000]] }
  };

  var cart = load();

  function parseKey(k) { var p = String(k).split(':'); return { v: p[0], n: parseInt(p[1], 10) }; }
  function priceOf(k) {
    var p = parseKey(k), m = MENU[p.v]; if (!m) return null;
    for (var i = 0; i < m.sizes.length; i++) if (m.sizes[i][0] === p.n) return m.sizes[i][1];
    return null;
  }
  function nameOf(k) { var p = parseKey(k); return MENU[p.v] ? MENU[p.v].name : ''; }
  function allKeys() {           // urutan tampil tetap: menu lalu ukuran
    var out = [];
    Object.keys(MENU).forEach(function (v) { MENU[v].sizes.forEach(function (s) { out.push(v + ':' + s[0]); }); });
    return out;
  }
  function cartKeys() { return allKeys().filter(function (k) { return cart[k]; }); }

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'), out = {};
      Object.keys(raw).forEach(function (k) {
        var q = parseInt(raw[k], 10);
        if (q > 0 && priceOf(k) !== null) out[k] = Math.min(q, MAX_QTY);
      });
      return out;
    } catch (e) { return {}; }
  }
  function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) {} }
  function totalQty() { return Object.keys(cart).reduce(function (s, k) { return s + cart[k]; }, 0); }
  function grandTotal() { return Object.keys(cart).reduce(function (s, k) { return s + cart[k] * priceOf(k); }, 0); }
  function rupiah(n) { return 'Rp' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  /* ---------- Gaya ---------- */
  var css = '' +
  'button.nav-cta,button.btn{border:0;font-family:inherit;font-size:inherit;font-weight:900;cursor:pointer;line-height:1.2}' +
  '.nav-cta[data-cart-open]{display:inline-flex!important;align-items:center;gap:8px;position:relative}' +
  '.cart-badge{min-width:22px;height:22px;padding:0 6px;border-radius:999px;background:#fff;color:var(--orange,#ff6900);font-size:12px;font-weight:900;display:inline-flex;align-items:center;justify-content:center}' +
  '.cart-badge.bump{animation:cartBump .35s}@keyframes cartBump{50%{transform:scale(1.35)}}' +
  '@media(max-width:650px){.nav-cta[data-cart-open]{padding:10px 13px;margin-left:auto;margin-right:8px}.nav-cta[data-cart-open] .cart-label{display:none}}' +
  '.cart-overlay{position:fixed;inset:0;z-index:200;background:rgba(39,18,8,.55);backdrop-filter:blur(4px);opacity:0;pointer-events:none;transition:opacity .25s}' +
  '.cart-overlay.open{opacity:1;pointer-events:auto}' +
  '.cart-drawer{position:fixed;top:0;right:0;bottom:0;z-index:201;width:min(440px,100%);background:var(--white,#fffdfa);color:var(--brown,#48200e);display:flex;flex-direction:column;transform:translateX(100%);transition:transform .3s cubic-bezier(.2,.8,.2,1);box-shadow:-18px 0 50px rgba(25,10,2,.25);font-family:Nunito,Arial,sans-serif}' +
  '.cart-drawer.open{transform:none}' +
  '.cart-head{display:flex;align-items:center;justify-content:space-between;padding:20px 22px;border-bottom:1px solid #f3dfc9;background:var(--cream,#fff5e9)}' +
  '.cart-head h2{margin:0;font-size:22px}.cart-close{border:0;background:#ffead2;color:inherit;width:38px;height:38px;border-radius:50%;font-size:22px;cursor:pointer}' +
  '.cart-body{flex:1;overflow:auto;padding:18px 22px}' +
  '.cart-empty{text-align:center;color:#8a654d;padding:26px 8px;line-height:1.7}.cart-empty b{display:block;font-size:40px;margin-bottom:6px}' +
  '.cart-item{display:flex;align-items:center;gap:12px;padding:14px 0;border-bottom:1px dashed #efd5bb}' +
  '.cart-item-name{flex:1;font-weight:800;line-height:1.35}.cart-item-name small{display:block;color:#a0785d;font-weight:700}' +
  '.qty{display:flex;align-items:center;border:1px solid #f0d3b6;border-radius:999px;overflow:hidden;background:#fff}' +
  '.qty button{border:0;background:#fff3e3;color:var(--orange,#ff6900);width:34px;height:34px;font-size:18px;font-weight:900;cursor:pointer}' +
  '.qty input{width:44px;border:0;text-align:center;font:inherit;font-weight:900;color:inherit;background:transparent;-moz-appearance:textfield}' +
  '.qty input::-webkit-outer-spin-button,.qty input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}' +
  '.cart-remove{border:0;background:none;color:#b5543a;font-size:18px;cursor:pointer;padding:4px}' +
  '.cart-more{margin-top:18px}.cart-more h3{font-size:14px;margin:0 0 10px;color:#8a654d}.chips{display:flex;flex-wrap:wrap;gap:8px}' +
  '.chip{border:1px solid #f0d3b6;background:#fff;color:inherit;border-radius:999px;padding:8px 14px;font:inherit;font-size:13px;font-weight:800;cursor:pointer}.chip:hover{border-color:var(--orange,#ff6900);color:var(--orange,#ff6900)}' +
  '.cart-form{margin-top:20px;display:flex;flex-direction:column;gap:12px}.cart-form label{font-size:13px;font-weight:800;display:block;margin-bottom:5px}' +
  '.cart-form input,.cart-form textarea{width:100%;border:1px solid #f0d3b6;border-radius:14px;padding:12px 14px;font:inherit;color:inherit;background:#fff}.cart-form input:focus,.cart-form textarea:focus{outline:2px solid var(--orange,#ff6900);border-color:transparent}' +
  '.cart-form textarea{min-height:76px;resize:vertical}.cart-err{color:#c0392b;font-size:13px;font-weight:800;min-height:18px}' +
  '.geo-search{display:flex;gap:8px;margin-bottom:8px}.geo-search input{flex:1;min-width:0}' +
  '.geo-go{border:0;background:var(--orange,#ff6900);color:#fff;border-radius:14px;padding:0 18px;font:inherit;font-weight:900;cursor:pointer}.geo-go[disabled]{opacity:.6;cursor:wait}' +
  '.geo-results{border:1px solid #f0d3b6;border-radius:14px;background:#fff;margin:0 0 8px;overflow:hidden}.geo-results button{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid #f6e4d0;background:#fff;color:inherit;font:inherit;font-size:13px;line-height:1.5;padding:10px 12px;cursor:pointer}.geo-results button:last-child{border-bottom:0}.geo-results button:hover{background:#fff3e3}.geo-results .none{padding:10px 12px;font-size:13px;color:#8a654d}' +
  '.geo-actions{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}' +
  '.geo-btn{display:inline-flex;align-items:center;gap:6px;padding:9px 14px;border:1.5px solid var(--orange,#ff6900);background:#fff;color:var(--orange,#ff6900);border-radius:999px;font:inherit;font-size:13px;font-weight:900;cursor:pointer}.geo-btn:hover{background:#fff3e3}.geo-btn[disabled]{opacity:.6;cursor:wait}' +
  '.geo-status{font-size:12.5px;line-height:1.55;color:#8a654d;margin:0 0 8px;font-weight:700}.geo-status:empty{display:none}.geo-status.ok{color:#25693a}.geo-status.bad{color:#c0392b}.geo-status button{border:0;background:none;color:inherit;font:inherit;text-decoration:underline;cursor:pointer;padding:0 0 0 6px}' +
  '.geo-map{margin:0 0 10px;border-radius:14px;overflow:hidden;border:1px solid #f0d3b6;background:#fff3e3}.geo-canvas{height:230px;width:100%;position:relative;z-index:0}.geo-hint{font-size:12px;line-height:1.5;color:#8a654d;padding:8px 12px;font-weight:700}' +
  '.geo-pin{font-size:30px;line-height:1;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35));transform:translate(-3px,-3px)}' +
  '.cart-size{margin-top:6px;border:1px solid #f0d3b6;border-radius:10px;padding:5px 8px;font:inherit;font-size:13px;font-weight:700;background:#fff;color:inherit;max-width:100%}' +
  '.cart-sub{display:block;color:var(--orange,#ff6900);font-weight:900;font-size:13px;margin-top:5px}' +
  '.pick-ov{position:fixed;inset:0;z-index:250;background:rgba(39,18,8,.55);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;opacity:0;pointer-events:none;transition:opacity .2s;font-family:Nunito,Arial,sans-serif}' +
  '.pick-ov.open{opacity:1;pointer-events:auto}' +
  '.pick{position:relative;width:min(440px,100%);max-height:92vh;overflow:auto;background:var(--white,#fffdfa);color:var(--brown,#48200e);border-radius:24px;padding:24px 22px 20px;box-shadow:0 30px 70px rgba(25,10,2,.35)}' +
  '.pick h3{margin:2px 0 4px;font-size:22px;line-height:1.25}.pick p{margin:0 0 14px;color:#8a654d;font-size:14px}' +
  '.pick-x{position:absolute;top:14px;right:14px;border:0;background:#ffead2;color:inherit;width:36px;height:36px;border-radius:50%;font-size:22px;cursor:pointer}' +
  '.pick-row{display:flex;align-items:center;gap:10px;width:100%;border:1.5px solid #f0d3b6;background:#fff;color:inherit;border-radius:14px;padding:12px 14px;margin-bottom:8px;font:inherit;font-size:15px;font-weight:800;cursor:pointer;text-align:left}' +
  '.pick-row:hover{border-color:var(--orange,#ff6900);background:#fff8ef}.pick-row i{flex:1;border-bottom:2px dotted #e8cdb0;transform:translateY(-3px)}.pick-row b{color:var(--orange,#ff6900);font-weight:900}' +
  '.pick-row em{font-style:normal;background:var(--orange,#ff6900);color:#fff;border-radius:999px;font-size:12px;padding:2px 9px;font-weight:900}' +
  '.pick-act{display:flex;gap:10px;margin-top:14px}.pick-act button{flex:1;padding:13px 10px;border-radius:999px;border:0;font:inherit;font-weight:900;cursor:pointer}.pick-act .a{background:#ffead2;color:var(--brown,#48200e)}.pick-act .b{background:var(--orange,#ff6900);color:#fff}' +
  '.cart-foot{padding:16px 22px 22px;border-top:1px solid #f3dfc9;background:var(--cream,#fff5e9)}' +
  '.cart-sum{display:flex;justify-content:space-between;font-weight:900;margin-bottom:12px}' +
  '.cart-send{width:100%;padding:15px 18px!important;font-size:16px!important;display:flex!important}.cart-send[disabled]{opacity:.5;cursor:not-allowed}' +
  '.cart-clear{display:block;margin:12px auto 0;border:0;background:none;color:#8a654d;font:inherit;font-size:13px;font-weight:800;text-decoration:underline;cursor:pointer}' +
  '.cart-note{font-size:12px;color:#8a654d;line-height:1.6;margin:10px 0 0;text-align:center}' +
  '.cart-done{background:#e9f8ec;border:1px solid #bfe5c7;color:#25693a;border-radius:14px;padding:12px 14px;font-size:13px;line-height:1.6;margin-top:12px;font-weight:700}' +
  '.cart-toast{position:fixed;left:50%;bottom:26px;z-index:300;transform:translate(-50%,30px);opacity:0;background:var(--brown,#48200e);color:#fff;padding:12px 20px;border-radius:999px;font-weight:800;font-size:14px;box-shadow:0 12px 30px rgba(25,10,2,.3);transition:.3s;pointer-events:none;font-family:Nunito,Arial,sans-serif;max-width:92vw;text-align:center}' +
  '.cart-toast.show{opacity:1;transform:translate(-50%,0)}' +
  '@media(prefers-reduced-motion:reduce){.cart-drawer,.cart-overlay,.cart-toast{transition:none}.cart-badge.bump{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- Struktur laci ---------- */
  var overlay = document.createElement('div'); overlay.className = 'cart-overlay';
  var drawer = document.createElement('aside'); drawer.className = 'cart-drawer';
  drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'true'); drawer.setAttribute('aria-label', 'Keranjang belanja'); drawer.setAttribute('aria-hidden', 'true');
  drawer.innerHTML =
    '<div class="cart-head"><h2>🛒 Keranjang Pesanan</h2><button type="button" class="cart-close" aria-label="Tutup keranjang">×</button></div>' +
    '<div class="cart-body"><div id="cartItems"></div>' +
      '<div class="cart-more" id="cartMore"><h3>Tambah menu lain</h3><div class="chips" id="cartChips"></div></div>' +
      '<div class="cart-form" id="cartForm">' +
        '<div><label for="cartName">Nama pemesan *</label><input id="cartName" type="text" maxlength="60" autocomplete="name" placeholder="Contoh: Budi"></div>' +
        '<div><label for="cartAddr">Alamat pengiriman (opsional)</label>' +
          '<div class="geo-search"><input id="cartSearch" type="search" autocomplete="off" placeholder="Cari lokasimu: nama jalan, desa, atau tempat"><button type="button" class="geo-go" id="cartSearchBtn">Cari</button></div>' +
          '<div class="geo-results" id="cartResults" hidden></div>' +
          '<div class="geo-actions"><button type="button" class="geo-btn" id="cartGeo">📍 Lokasi Saya</button><button type="button" class="geo-btn" id="cartPick">🗺 Pilih di Peta</button></div>' +
          '<div class="geo-status" id="cartGeoStatus" role="status" aria-live="polite"></div>' +
          '<div class="geo-map" id="cartMap" hidden><div class="geo-canvas" id="cartMapCanvas"></div><div class="geo-hint">Ketuk peta atau geser pin 📍 untuk memindahkan lokasi. Alamat akan terisi otomatis.</div></div>' +
          '<textarea id="cartAddr" maxlength="300" placeholder="Alamat akan terisi otomatis setelah kamu memilih lokasi. Kosongkan jika ambil sendiri."></textarea></div>' +
        '<div><label for="cartNote">Catatan pesanan (opsional)</label><textarea id="cartNote" maxlength="300" placeholder="Contoh: saus mentai dipisah, pedas sedikit"></textarea></div>' +
        '<div class="cart-err" id="cartErr" role="alert"></div>' +
      '</div>' +
    '</div>' +
    '<div class="cart-foot"><div class="cart-sum"><span>Total belanja</span><span id="cartTotal">0</span></div>' +
      '<button type="button" class="btn cart-send" id="cartSend">☏ Kirim Nota via WhatsApp →</button>' +
      '<div id="cartDone"></div>' +
      '<button type="button" class="cart-clear" id="cartClear">Kosongkan keranjang</button>' +
      '<p class="cart-note">Nota akan terbuka di WhatsApp dan dikirim ke Dimsum Yum. Ongkos kirim (jika ada) dan ketersediaan dikonfirmasi oleh penjual.</p>' +
    '</div>';
  var toast = document.createElement('div'); toast.className = 'cart-toast'; toast.setAttribute('role', 'status');
  document.body.appendChild(overlay); document.body.appendChild(drawer); document.body.appendChild(toast);

  var elItems = drawer.querySelector('#cartItems'), elChips = drawer.querySelector('#cartChips'),
      elMore = drawer.querySelector('#cartMore'), elForm = drawer.querySelector('#cartForm'),
      elTotal = drawer.querySelector('#cartTotal'), elErr = drawer.querySelector('#cartErr'),
      elName = drawer.querySelector('#cartName'), elNote = drawer.querySelector('#cartNote'), elAddr = drawer.querySelector('#cartAddr'),
      elSend = drawer.querySelector('#cartSend'), elDone = drawer.querySelector('#cartDone'),
      elClear = drawer.querySelector('#cartClear'),
      elGeo = drawer.querySelector('#cartGeo'), elGeoStatus = drawer.querySelector('#cartGeoStatus'), elMap = drawer.querySelector('#cartMap'),
      elPick = drawer.querySelector('#cartPick'), elSearch = drawer.querySelector('#cartSearch'), elSearchBtn = drawer.querySelector('#cartSearchBtn'),
      elResults = drawer.querySelector('#cartResults'), elCanvas = drawer.querySelector('#cartMapCanvas');
  var lastFocus = null, toastTimer;

  /* ---------- Tampilan ---------- */
  function render() {
    var keys = cartKeys();
    elItems.innerHTML = '';
    if (!keys.length) {
      elItems.innerHTML = '<div class="cart-empty"><b>🥟</b>Keranjangmu masih kosong.<br>Pilih menu di bawah untuk mulai memesan.</div>';
    }
    keys.forEach(function (k) {
      var p = parseKey(k), nm = nameOf(k);
      var opts = MENU[p.v].sizes.map(function (s) {
        return '<option value="' + p.v + ':' + s[0] + '"' + (s[0] === p.n ? ' selected' : '') + '>Isi ' + s[0] + ' — ' + rupiah(s[1]) + '</option>';
      }).join('');
      var row = document.createElement('div'); row.className = 'cart-item';
      row.innerHTML =
        '<div class="cart-item-name">' + nm +
          '<select class="cart-size" data-size="' + k + '" aria-label="Pilih isi ' + nm + '">' + opts + '</select>' +
          '<span class="cart-sub">' + rupiah(priceOf(k)) + ' × ' + cart[k] + ' = ' + rupiah(priceOf(k) * cart[k]) + '</span></div>' +
        '<div class="qty"><button type="button" data-dec="' + k + '" aria-label="Kurangi">−</button>' +
        '<input type="number" inputmode="numeric" min="1" max="' + MAX_QTY + '" value="' + cart[k] + '" data-qty="' + k + '" aria-label="Jumlah paket ' + nm + ' isi ' + p.n + '">' +
        '<button type="button" data-inc="' + k + '" aria-label="Tambah">+</button></div>' +
        '<button type="button" class="cart-remove" data-del="' + k + '" aria-label="Hapus ' + nm + ' isi ' + p.n + '">🗑</button>';
      elItems.appendChild(row);
    });
    elChips.innerHTML = '';
    Object.keys(MENU).forEach(function (v) {
      var c = document.createElement('button'); c.type = 'button'; c.className = 'chip'; c.setAttribute('data-chip', v); c.textContent = '+ ' + MENU[v].name;
      elChips.appendChild(c);
    });
    elForm.style.display = keys.length ? '' : 'none';
    var q = totalQty();
    elTotal.textContent = q + ' paket • ' + rupiah(grandTotal());
    elSend.disabled = !q; elClear.style.display = q ? '' : 'none';
    document.querySelectorAll('[data-cart-count]').forEach(function (b) { b.textContent = q; });
    renderPicker();
  }

  function bump() {
    document.querySelectorAll('[data-cart-count]').forEach(function (b) {
      b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
    });
  }
  function showToast(msg) {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 1800);
  }

  function setQty(k, n) {
    n = parseInt(n, 10);
    if (isNaN(n) || n < 1) { delete cart[k]; } else { cart[k] = Math.min(n, MAX_QTY); }
    save(); render();
  }
  function add(k, n) {
    if (priceOf(k) === null) return false;
    cart[k] = Math.min((cart[k] || 0) + (n || 1), MAX_QTY);
    save(); render(); bump(); elDone.innerHTML = ''; return true;
  }
  function changeSize(oldK, newK) {
    if (oldK === newK || priceOf(newK) === null) return;
    var q = cart[oldK] || 0; delete cart[oldK];
    cart[newK] = Math.min((cart[newK] || 0) + q, MAX_QTY);
    save(); render();
  }

  /* ---------- Pilih isi (muncul saat menekan "Tambah ke Keranjang") ---------- */
  var pickOv = document.createElement('div'); pickOv.className = 'pick-ov'; pickOv.setAttribute('aria-hidden', 'true');
  pickOv.innerHTML = '<section class="pick" role="dialog" aria-modal="true" aria-labelledby="pickTitle"><button type="button" class="pick-x" aria-label="Tutup">×</button>' +
    '<span class="eyebrow" style="color:var(--orange,#ff6900);font-weight:900;letter-spacing:2px;font-size:12px;text-transform:uppercase">Pilih Isi</span>' +
    '<h3 id="pickTitle"></h3><p>Ketuk ukuran untuk menambahkannya ke keranjang.</p><div id="pickList"></div>' +
    '<div class="pick-act"><button type="button" class="a" data-pick-close>Lanjut Belanja</button><button type="button" class="b" data-pick-cart>Lihat Keranjang</button></div></section>';
  document.body.appendChild(pickOv);
  var pickVariant = null, pickFocus = null;
  function renderPicker() {
    if (!pickVariant) return;
    var m = MENU[pickVariant];
    pickOv.querySelector('#pickTitle').textContent = m.name;
    var list = pickOv.querySelector('#pickList'); list.innerHTML = '';
    m.sizes.forEach(function (s) {
      var k = pickVariant + ':' + s[0];
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pick-row'; b.setAttribute('data-pick', k);
      b.innerHTML = '<span>Isi ' + s[0] + '</span><i></i><b>' + rupiah(s[1]) + '</b>' + (cart[k] ? '<em>' + cart[k] + '</em>' : '');
      list.appendChild(b);
    });
  }
  function openPicker(v) {
    if (!MENU[v]) return;
    pickFocus = document.activeElement; pickVariant = v; renderPicker();
    pickOv.classList.add('open'); pickOv.setAttribute('aria-hidden', 'false');
    var f = pickOv.querySelector('.pick-row'); if (f) f.focus();
  }
  function closePicker() {
    pickOv.classList.remove('open'); pickOv.setAttribute('aria-hidden', 'true'); pickVariant = null;
    if (pickFocus && pickFocus.focus) pickFocus.focus();
  }
  pickOv.addEventListener('click', function (e) {
    if (e.target === pickOv || e.target.closest('.pick-x') || e.target.closest('[data-pick-close]')) { closePicker(); return; }
    if (e.target.closest('[data-pick-cart]')) { closePicker(); openCart(); return; }
    var b = e.target.closest('[data-pick]');
    if (b) { var k = b.getAttribute('data-pick'); if (add(k)) showToast('✓ ' + nameOf(k) + ' isi ' + parseKey(k).n + ' ditambahkan'); }
  });

  function openCart() {
    lastFocus = document.activeElement;
    render(); overlay.classList.add('open'); drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
    drawer.querySelector('.cart-close').focus();
  }
  function closeCart() {
    overlay.classList.remove('open'); drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true'); document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- Nota WhatsApp ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function buildNota(name, addr, note) {
    var d = new Date();
    var bulan = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    var noOrder = 'DY-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes()) + Math.floor(Math.random() * 90 + 10);
    var tgl = d.getDate() + ' ' + bulan[d.getMonth()] + ' ' + d.getFullYear() + ', ' + pad(d.getHours()) + '.' + pad(d.getMinutes()) + ' WIB';
    var lines = ['*NOTA PESANAN DIMSUM YUM*', 'No. Pesanan: ' + noOrder, 'Tanggal: ' + tgl, 'Nama: ' + name, '------------------------'];
    cartKeys().forEach(function (k, i) {
      lines.push((i + 1) + '. ' + nameOf(k) + ' Isi ' + parseKey(k).n + ' x ' + cart[k] + ' = ' + rupiah(cart[k] * priceOf(k)));
    });
    lines.push('------------------------');
    lines.push('Total jumlah: ' + totalQty() + ' paket');
    lines.push('*Total harga: ' + rupiah(grandTotal()) + '*');
    if (addr) lines.push('Alamat pengiriman: ' + addr);
    if (addr && geo) lines.push('Titik lokasi: ' + mapsLink(geo));
    if (note) lines.push('Catatan: ' + note);
    lines.push('', 'Mohon konfirmasi ketersediaan, ongkos kirim (jika ada), dan waktu pesanan. Terima kasih! 🥟');
    return lines.join('\n');
  }

  function send() {
    var name = elName.value.trim(), addr = elAddr.value.trim(), note = elNote.value.trim();
    if (!totalQty()) return;
    if (!name) { elErr.textContent = 'Mohon isi nama pemesan dulu ya.'; elName.focus(); return; }
    elErr.textContent = '';
    var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(buildNota(name, addr, note));
    var w = window.open(url, '_blank', 'noopener');
    if (!w) { window.location.href = url; }
    elDone.innerHTML = '<div class="cart-done">WhatsApp sudah dibuka dengan nota pesananmu. Tekan <b>Kirim</b> di WhatsApp untuk menyelesaikan. Jika belum terkirim, tekan tombol di atas lagi.</div>';
  }


  /* ---------- Lokasi: cari / pilih di peta / GPS -> alamat terisi otomatis ---------- */
  var geo = null;                       // {lat, lng}
  var map = null, marker = null;
  var DEFAULT_CENTER = [-7.6819, 110.8413]; // Sukoharjo
  var LEAFLET_JS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
  var LEAFLET_CSS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
  var NOMINATIM = 'https://nominatim.openstreetmap.org/';

  function geoMsg(msg, cls) {
    elGeoStatus.className = 'geo-status' + (cls ? ' ' + cls : '');
    elGeoStatus.textContent = msg;
    if (geo && cls === 'ok') {
      var rm = document.createElement('button'); rm.type = 'button'; rm.textContent = 'Hapus lokasi';
      rm.addEventListener('click', clearGeo); elGeoStatus.appendChild(rm);
    }
  }
  function mapsLink(g) { return 'https://www.google.com/maps?q=' + g.lat + ',' + g.lng; }

  function loadLeaflet(cb, fail) {
    if (window.L && window.L.map) { cb(); return; }
    if (!document.getElementById('leafletCss')) {
      var l = document.createElement('link'); l.id = 'leafletCss'; l.rel = 'stylesheet'; l.href = LEAFLET_CSS; document.head.appendChild(l);
    }
    var s = document.createElement('script'); s.src = LEAFLET_JS; s.async = true;
    s.onload = function () { (window.L && window.L.map) ? cb() : fail(); };
    s.onerror = fail; document.head.appendChild(s);
  }

  function ensureMap(cb) {
    elMap.hidden = false;
    if (map) { setTimeout(function () { map.invalidateSize(); }, 50); cb(); return; }
    loadLeaflet(function () {
      map = L.map(elCanvas, { zoomControl: true, attributionControl: true }).setView(DEFAULT_CENTER, 13);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
      map.on('click', function (e) { setPoint(e.latlng.lat, e.latlng.lng); });
      setTimeout(function () { map.invalidateSize(); }, 80);
      cb();
    }, function () {
      elMap.hidden = true;
      geoMsg('Peta belum bisa dimuat. Periksa koneksi internet, atau ketik alamat secara manual.', 'bad');
    });
  }

  function formatAddress(d) {
    var a = d && d.address ? d.address : null;
    if (a) {
      var road = [a.road || a.pedestrian || a.path || '', a.house_number || ''].filter(Boolean).join(' No. ');
      var parts = [a.amenity || a.shop || a.building || '', road, a.neighbourhood || a.hamlet, a.suburb || a.village, a.city_district || a.subdistrict,
                   a.city || a.town || a.municipality || a.county, a.state, a.postcode].filter(Boolean);
      var seen = {}; parts = parts.filter(function (p) { if (seen[p]) return false; seen[p] = 1; return true; });
      if (parts.length >= 2) return parts.join(', ');
    }
    return d && d.display_name ? d.display_name.replace(/,\s*Indonesia$/i, '') : '';
  }

  function fetchJSON(url) {
    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 9000);
    return fetch(url, ctl ? { signal: ctl.signal } : undefined)
      .then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
      .then(function (d) { clearTimeout(timer); return d; }, function (e) { clearTimeout(timer); throw e; });
  }

  function placeMarker(lat, lng, zoom) {
    var pos = [lat, lng];
    if (!marker) {
      marker = L.marker(pos, { draggable: true, icon: L.divIcon({ className: '', html: '<div class="geo-pin">📍</div>', iconSize: [30, 30], iconAnchor: [15, 28] }) }).addTo(map);
      marker.on('dragend', function () { var p = marker.getLatLng(); setPoint(p.lat, p.lng, { keepView: true }); });
    } else { marker.setLatLng(pos); }
    map.setView(pos, zoom || Math.max(map.getZoom(), 16));
  }

  // Menetapkan titik (dari klik peta, geser pin, GPS, atau hasil pencarian) lalu menulis alamatnya otomatis
  function setPoint(lat, lng, opts) {
    opts = opts || {};
    lat = +(+lat).toFixed(6); lng = +(+lng).toFixed(6);
    geo = { lat: lat, lng: lng };
    ensureMap(function () {
      placeMarker(lat, lng, opts.keepView ? map.getZoom() : undefined);
      if (opts.text) {
        elAddr.value = opts.text.slice(0, 300);
        geoMsg('✓ Alamat terisi otomatis. Periksa dan tambahkan patokan (nomor rumah, warna pagar, dll.) bila perlu.', 'ok');
        return;
      }
      geoMsg('Mencari alamat di titik ini…', '');
      fetchJSON(NOMINATIM + 'reverse?format=jsonv2&addressdetails=1&zoom=18&accept-language=id&lat=' + lat + '&lon=' + lng)
        .then(function (d) {
          var text = formatAddress(d); if (!text) throw new Error('empty');
          elAddr.value = text.slice(0, 300);
          geoMsg('✓ Alamat terisi otomatis. Periksa dan tambahkan patokan (nomor rumah, warna pagar, dll.) bila perlu.', 'ok');
        })
        .catch(function () {
          if (!elAddr.value.trim()) elAddr.value = 'Titik lokasi: ' + lat + ', ' + lng;
          geoMsg('✓ Titik lokasi tersimpan, tetapi nama alamat belum bisa dimuat. Mohon lengkapi alamat secara manual.', 'ok');
        })
        .then(function () { elDone.innerHTML = ''; });
    });
  }

  function clearGeo() {
    geo = null;
    if (marker && map) { map.removeLayer(marker); marker = null; }
    elMap.hidden = true; geoMsg('', '');
  }

  function doSearch() {
    var q = elSearch.value.trim();
    if (q.length < 3) { geoMsg('Ketik minimal 3 huruf, misalnya nama jalan atau desa.', 'bad'); elSearch.focus(); return; }
    elSearchBtn.disabled = true; elResults.hidden = true; geoMsg('Mencari lokasi…', '');
    fetchJSON(NOMINATIM + 'search?format=jsonv2&addressdetails=1&limit=5&countrycodes=id&accept-language=id&q=' + encodeURIComponent(q))
      .then(function (list) {
        elResults.innerHTML = '';
        if (!list || !list.length) {
          var n = document.createElement('div'); n.className = 'none';
          n.textContent = 'Lokasi tidak ditemukan. Coba kata kunci lain, misalnya nama jalan + kota, atau pilih langsung di peta.';
          elResults.appendChild(n); elResults.hidden = false; geoMsg('', ''); return;
        }
        list.forEach(function (it) {
          var b = document.createElement('button'); b.type = 'button';
          b.textContent = (it.display_name || '').replace(/,\s*Indonesia$/i, '');
          b.addEventListener('click', function () {
            elResults.hidden = true;
            setPoint(it.lat, it.lon, { text: formatAddress(it) });
          });
          elResults.appendChild(b);
        });
        elResults.hidden = false; geoMsg('Pilih salah satu hasil di bawah ini.', '');
      })
      .catch(function () { geoMsg('Pencarian gagal. Periksa koneksi internet, atau pilih lokasi langsung di peta.', 'bad'); })
      .then(function () { elSearchBtn.disabled = false; });
  }

  function useGPS() {
    if (!navigator.geolocation) { geoMsg('Browser kamu belum mendukung fitur lokasi. Silakan cari atau pilih di peta.', 'bad'); return; }
    elGeo.disabled = true; geoMsg('Mencari lokasimu…', '');
    navigator.geolocation.getCurrentPosition(function (pos) {
      elGeo.disabled = false;
      setPoint(pos.coords.latitude, pos.coords.longitude);
    }, function (err) {
      elGeo.disabled = false;
      var m = {
        1: 'Izin lokasi ditolak. Kamu bisa mencari lokasi di kolom pencarian, memilih di peta, atau mengetik alamat manual.',
        2: 'Lokasi belum bisa ditemukan. Coba cari manual atau pilih di peta.',
        3: 'Pencarian lokasi terlalu lama. Coba lagi, atau cari manual.'
      };
      geoMsg(m[err && err.code] || m[2], 'bad');
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  }

  elSearchBtn.addEventListener('click', doSearch);
  elSearch.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doSearch(); } });
  elGeo.addEventListener('click', useGPS);
  elPick.addEventListener('click', function () {
    ensureMap(function () { geoMsg('Ketuk peta untuk memilih lokasi pengiriman.', ''); });
  });

  /* ---------- Event ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var addBtn = t.closest && t.closest('[data-add]');
    if (addBtn) {
      e.preventDefault(); e.stopPropagation();
      var val = addBtn.getAttribute('data-add');
      if (val.indexOf(':') > -1) { if (add(val)) showToast('✓ ' + nameOf(val) + ' isi ' + parseKey(val).n + ' ditambahkan'); }
      else openPicker(val);
      return;
    }
    if (t.closest && t.closest('[data-cart-open]')) { e.preventDefault(); openCart(); return; }
  }, true);

  overlay.addEventListener('click', closeCart);
  drawer.querySelector('.cart-close').addEventListener('click', closeCart);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (pickOv.classList.contains('open')) closePicker(); else if (drawer.classList.contains('open')) closeCart();
  });

  drawer.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-inc')) setQty(b.getAttribute('data-inc'), (cart[b.getAttribute('data-inc')] || 0) + 1);
    else if (b.hasAttribute('data-dec')) setQty(b.getAttribute('data-dec'), (cart[b.getAttribute('data-dec')] || 0) - 1);
    else if (b.hasAttribute('data-del')) setQty(b.getAttribute('data-del'), 0);
    else if (b.hasAttribute('data-chip')) { openPicker(b.getAttribute('data-chip')); return; }
    else return;
    elDone.innerHTML = '';
  });
  drawer.addEventListener('change', function (e) {
    var sz = e.target.getAttribute && e.target.getAttribute('data-size');
    if (sz) { changeSize(sz, e.target.value); elDone.innerHTML = ''; return; }
    var k = e.target.getAttribute && e.target.getAttribute('data-qty');
    if (k) { setQty(k, e.target.value); elDone.innerHTML = ''; }
  });
  elSend.addEventListener('click', send);
  elClear.addEventListener('click', function () { cart = {}; save(); elDone.innerHTML = ''; clearGeo(); render(); });
  window.addEventListener('pageshow', function () { cart = load(); render(); });
  window.addEventListener('storage', function (e) { if (e.key === STORAGE_KEY) { cart = load(); render(); } });

  window.DimsumCart = { add: add, open: openCart, pick: openPicker, toast: showToast };
  render();
})();
