/* =========================================================
   UMP SHOP - CUSTOMER JAVASCRIPT
   Avatar otomatis + seluruh fitur customer
   ========================================================= */

/* =========================
   1. AUTENTIKASI & DATA AWAL
   ========================= */

if (localStorage.getItem('ump_login') !== 'customer') {
    location.href = 'index.html';
}

if (!localStorage.getItem('ump_products')) {
    localStorage.setItem('ump_products', JSON.stringify([
        { id: 1, name: 'Cakram Rem Depan', category: 'Rem', price: 185000, stock: 18, image: 'assets/logo-ump.jpg' },
        { id: 2, name: 'Filter Oli Motor', category: 'Filter', price: 65000, stock: 24, image: 'assets/logo-ump.jpg' },
        { id: 3, name: 'Busi NGK', category: 'Mesin', price: 120000, stock: 5, image: 'assets/logo-ump.jpg' },
        { id: 4, name: 'Gear Set & Rantai', category: 'Transmisi', price: 395000, stock: 3, image: 'assets/logo-ump.jpg' }
    ]));
}

const $ = selector => document.querySelector(selector);
const rupiah = number => 'Rp ' + Number(number || 0).toLocaleString('id-ID');
const get = key => JSON.parse(localStorage.getItem('ump_' + key) || '[]');
const set = (key, value) => localStorage.setItem('ump_' + key, JSON.stringify(value));

let session = JSON.parse(localStorage.getItem('ump_customer_session') || 'null');

if (!session) {
    localStorage.removeItem('ump_login');
    location = 'index.html';
}

let customerCart = JSON.parse(localStorage.getItem('ump_customer_cart') || '[]');
let activeCategory = 'Semua';

const wishKey = 'ump_wishlist_' + session.id;
let wishlist = JSON.parse(localStorage.getItem(wishKey) || '[]');

/* =========================
   2. PROFIL & AVATAR CUSTOMER
   ========================= */

if ($('#customerWelcome')) {
    $('#customerWelcome').textContent = 'Halo, ' + session.name;
}

if ($('#accountMenuName')) {
    $('#accountMenuName').textContent = session.name || 'Customer UMP';
}

// Variable temporary penampung foto sebelum di-klik "Simpan Profil"
let selectedProfileImageBase64 = null;

/**
 * Render Avatar Customer (Navbar, Account Menu, & Form Profil Preview)
 * Menggunakan foto dari session jika ada, atau fallback ke Inisial + HSL Color.
 */
function renderCustomerAvatar() {
    const username = String(session.username || session.name || 'Customer').trim();
    const initial = username.charAt(0).toUpperCase() || 'C';
    const identity = String(session.id || session.username || 'customer');

    let hash = 0;
    for (let i = 0; i < identity.length; i++) {
        hash = (hash * 31 + identity.charCodeAt(i)) >>> 0;
    }

    const avatarColor = `hsl(${hash % 360}, 70%, 42%)`;
    const profilePhoto = session.avatar || null;

    // 1. Update Avatar di Header Navbar & Account Menu Dropdown
    ['customerNavAvatar', 'customerMenuAvatar'].forEach(id => {
        const avatar = document.getElementById(id);
        if (!avatar) return;

        if (profilePhoto) {
            avatar.textContent = '';
            avatar.style.backgroundImage = `url('${profilePhoto}')`;
            avatar.style.backgroundSize = 'cover';
            avatar.style.backgroundPosition = 'center';
            avatar.style.backgroundColor = 'transparent';
        } else {
            avatar.textContent = initial;
            avatar.style.backgroundImage = 'none';
            avatar.style.backgroundColor = avatarColor;
            avatar.style.color = '#ffffff';
        }

        avatar.style.display = 'inline-flex';
        avatar.style.alignItems = 'center';
        avatar.style.justifyContent = 'center';
        avatar.style.borderRadius = '50%';
        avatar.style.fontWeight = '700';
        avatar.style.textTransform = 'uppercase';
        avatar.style.flexShrink = '0';
    });

    // 2. Update Avatar Preview di Halaman Profil
    const previewContainer = document.getElementById('profileImagePreviewContainer');
    const previewInitial = document.getElementById('profileImageInitial');
    const removeBtn = document.getElementById('removeAvatarBtn');

    if (previewContainer && previewInitial) {
        const activeImage = selectedProfileImageBase64 !== null ? selectedProfileImageBase64 : profilePhoto;

        if (activeImage) {
            previewInitial.style.display = 'none';
            previewContainer.style.backgroundImage = `url('${activeImage}')`;
            previewContainer.style.backgroundColor = 'transparent';
            if (removeBtn) removeBtn.style.display = 'inline-block';
        } else {
            previewInitial.style.display = 'block';
            previewInitial.textContent = initial;
            previewContainer.style.backgroundImage = 'none';
            previewContainer.style.backgroundColor = avatarColor;
            if (removeBtn) removeBtn.style.display = 'none';
        }
    }
}

renderCustomerAvatar();

/**
 * Handle ketika customer memilih gambar baru dari HP / Laptop
 */
function handleProfileImageSelect(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Batasi ukuran maksimal 2MB agar penyimpanan LocalStorage aman
    if (file.size > 2 * 1024 * 1024) {
        alert('Ukuran foto terlalu besar. Maksimal 2MB.');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        selectedProfileImageBase64 = e.target.result;
        renderCustomerAvatar(); // Re-render preview profil
    };
    reader.readAsDataURL(file);
}

/**
 * Hapus foto profil dan kembalikan ke Avatar Inisial
 */
function removeProfilePhoto() {
    selectedProfileImageBase64 = ''; // Tandai kosong
    const fileInput = document.getElementById('profileImageInput');
    if (fileInput) fileInput.value = '';
    renderCustomerAvatar();
}

function renderProfile() {
    $('#profileName').value = session.name || '';
    $('#profileUsername').value = session.username || '';
    $('#profilePhone').value = session.phone || '';
    $('#profileAddress').value = session.address || '';
    
    // Reset temp image ke kondisi awal session
    selectedProfileImageBase64 = null;
    renderCustomerAvatar();
}

function saveProfile() {
    // Tentukan avatar final yang akan disimpan
    let finalAvatar = session.avatar || '';
    if (selectedProfileImageBase64 !== null) {
        finalAvatar = selectedProfileImageBase64;
    }

    session = {
        ...session,
        name: $('#profileName').value.trim(),
        phone: $('#profilePhone').value.trim(),
        address: $('#profileAddress').value.trim(),
        avatar: finalAvatar
    };

    let customers = get('customers');
    const index = customers.findIndex(customer => customer.id === session.id);

    if (index >= 0) {
        customers[index] = { ...customers[index], ...session };
    }

    set('customers', customers);
    localStorage.setItem('ump_customer_session', JSON.stringify(session));

    if ($('#customerWelcome')) {
        $('#customerWelcome').textContent = 'Halo, ' + session.name;
    }
    if ($('#accountMenuName')) {
        $('#accountMenuName').textContent = session.name || 'Customer UMP';
    }

    selectedProfileImageBase64 = null;
    renderCustomerAvatar();

    alert('Profil berhasil disimpan.');
}

function customerLogoutNow() {
    if (document.querySelector('.ump-confirm-screen')) return;

    const overlay = document.createElement('div');
    overlay.className = 'ump-confirm-screen';
    overlay.innerHTML = '<div class="ump-confirm-card"><div class="confirm-icon">↗</div><h3>Keluar dari akun?</h3><p>Sesi belanja kamu akan diakhiri dengan aman.</p><div class="confirm-actions"><button class="confirm-cancel" id="cancelCustomerLogout">Batal</button><button class="confirm-ok" id="confirmCustomerLogout">Ya, Logout</button></div></div>';

    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('show'));

    overlay.querySelector('#cancelCustomerLogout').onclick = () => {
        overlay.classList.remove('show');
        setTimeout(() => overlay.remove(), 180);
    };

    overlay.querySelector('#confirmCustomerLogout').onclick = () => {
        overlay.innerHTML = '<div class="ump-logout-card"><div class="ump-logout-spinner"></div><div>Keluar dari Customer…</div><small style="display:block;margin-top:8px;color:#b8c7da;font-weight:400">Terima kasih sudah berbelanja</small></div>';
        overlay.className = 'ump-logout-screen';

        localStorage.removeItem('ump_login');
        localStorage.removeItem('ump_customer_session');

        setTimeout(() => location.href = 'index.html', 850);
    };
}

const oldLogout = $('#customerLogout');

if (oldLogout) {
    oldLogout.onclick = customerLogoutNow;
}

/* =========================
   3. MENU AKUN
   ========================= */

function toggleAccountMenu(event) {
    if (event) event.stopPropagation();
    $('#accountMenu')?.classList.toggle('show');
}

function closeAccountMenu() {
    $('#accountMenu')?.classList.remove('show');
}

document.addEventListener('click', event => {
    if (!event.target.closest('.v11-account-wrap')) {
        closeAccountMenu();
    }
});

/* =========================
   4. KATEGORI & WISHLIST
   ========================= */

function categories() {
    const names = get('products').map(product => String(product.category || '').trim()).filter(Boolean);
    return ['Semua', ...new Set(names)];
}

function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function setCategory(category) {
    activeCategory = category;
    closeCatMenu();
    showView('shop', { noScroll: true });
    renderMarketplace();
    scrollToSection('productsSection');
}

function clearCategory() {
    activeCategory = 'Semua';
    renderMarketplace();
}

/* ---- Dropdown "Semua Kategori" (otomatis mengikuti kategori produk yang ada) ---- */
function renderCatMenu() {
    const box = $('#catDropdown');
    if (!box) return;

    const products = get('products');
    const items = categories().map(name => {
        const count = name === 'Semua'
            ? products.length
            : products.filter(product => String(product.category || '').trim() === name).length;
        const active = name === activeCategory;
        return `<button type="button" role="menuitem" class="cat-item ${active ? 'active' : ''}" data-cat="${encodeURIComponent(name)}">
            <span>${name === 'Semua' ? 'Semua Produk' : esc(name)}</span>
            <em>${count}</em>
        </button>`;
    }).join('');

    box.innerHTML = `<div class="cat-dropdown-head">Kategori Produk</div><div class="cat-dropdown-list">${items}</div>`;
}

function placeCatMenu() {
    const box = $('#catDropdown');
    const btn = $('#allCatBtn');
    if (!box || !btn) return;

    const rect = btn.getBoundingClientRect();
    const width = Math.min(300, window.innerWidth - 24);
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));

    box.style.width = width + 'px';
    box.style.left = left + 'px';
    box.style.top = (rect.bottom + 6) + 'px';
    box.style.maxHeight = Math.max(180, window.innerHeight - rect.bottom - 24) + 'px';
}

function openCatMenu() {
    const box = $('#catDropdown');
    if (!box) return;
    renderCatMenu();
    placeCatMenu();
    box.hidden = false;
    $('#allCatBtn')?.setAttribute('aria-expanded', 'true');
    $('#allCatBtn')?.classList.add('open');
}

function closeCatMenu() {
    const box = $('#catDropdown');
    if (!box || box.hidden) return;
    box.hidden = true;
    $('#allCatBtn')?.setAttribute('aria-expanded', 'false');
    $('#allCatBtn')?.classList.remove('open');
}

function toggleCatMenu(event) {
    if (event) event.stopPropagation();
    const box = $('#catDropdown');
    if (box && !box.hidden) closeCatMenu(); else { closeAccountMenu(); openCatMenu(); }
}

document.addEventListener('click', event => {
    const item = event.target.closest('#catDropdown .cat-item');
    if (item) {
        setCategory(decodeURIComponent(item.dataset.cat));
        return;
    }
    if (!event.target.closest('#catDropdown') && !event.target.closest('#allCatBtn')) closeCatMenu();
});
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeCatMenu(); });
window.addEventListener('resize', closeCatMenu);

function updateWishlistCount() {
    const element = $('#wishlistCount');

    if (element) {
        element.textContent = wishlist.length;
    }
}

function toggleWish(id) {
    wishlist = wishlist.includes(id)
        ? wishlist.filter(item => item !== id)
        : [...wishlist, id];

    localStorage.setItem(wishKey, JSON.stringify(wishlist));
    updateWishlistCount();
    renderMarketplace();
    renderWishlist();
}

function renderWishlist() {
    const products = get('products').filter(product => wishlist.includes(product.id));

    $('#wishlistProducts').innerHTML = products.length
        ? products.map(productCard).join('')
        : '<div class="empty-light">Belum ada produk favorit. Klik ♥ pada produk yang kamu suka.</div>';
}

/* =========================
   5. MARKETPLACE & PRODUK
   ========================= */

/* ---- Ulasan & rating ---- */
function reviewsOf(productId) {
    return get('reviews').filter(review => String(review.productId) === String(productId));
}

function ratingInfo(productId) {
    const list = reviewsOf(productId);
    const avg = list.length ? list.reduce((sum, review) => sum + Number(review.rating || 0), 0) / list.length : 0;
    return { count: list.length, avg };
}

function productCard(product, index = 0) {
    const favorite = wishlist.includes(product.id);
    const rating = ratingInfo(product.id);
    const ratingText = rating.count
        ? `<span class="pm-star">★</span> ${rating.avg.toFixed(1)} <small>(${rating.count})</small>`
        : '<span class="pm-noreview">Belum ada ulasan</span>';

    return `<article class="product-market-card is-clickable" tabindex="0" role="link"
        aria-label="Lihat detail ${esc(product.name)}"
        onclick="openProduct(${product.id})"
        onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openProduct(${product.id})}">
        <button class="wish-btn ${favorite ? 'active' : ''}"
            title="${favorite ? 'Hapus dari Favorit' : 'Tambah ke Favorit'}"
            aria-label="${favorite ? 'Hapus dari Favorit' : 'Tambah ke Favorit'}"
            onclick="event.stopPropagation();toggleWish(${product.id})">
            <span>♥</span>
            <em>${favorite ? 'Favorit' : 'Tambah Favorit'}</em>
        </button>
        <span class="discount-tag">${product.stock <= 5 ? 'STOK TERBATAS' : index % 3 === 0 ? 'TERLARIS' : 'READY'}</span>
        <img src="${product.image}" alt="${product.name}" onerror="this.src='assets/logo-ump.jpg'">
        <div class="pm-body">
            <div class="pm-category">${product.category}</div>
            <div class="pm-name">${product.name}</div>
            <div class="pm-price">${rupiah(product.price)}</div>
            <div class="pm-meta"><span>${ratingText}</span><span>Stok ${product.stock}</span></div>
            <div class="pm-more">Lihat detail <span aria-hidden="true">›</span></div>
        </div>
    </article>`;
}

function renderMarketplace() {
    const query = ($('#customerSearch')?.value || '').toLowerCase();

    const products = get('products').filter(product =>
        (activeCategory === 'Semua' || product.category === activeCategory) &&
        (product.name.toLowerCase().includes(query) || product.category.toLowerCase().includes(query))
    );

    const pill = $('#activeCatPill');
    if (pill) {
        pill.hidden = activeCategory === 'Semua';
        pill.innerHTML = 'Kategori: <b>' + esc(activeCategory) + '</b> <span aria-hidden="true">✕</span>';
        pill.title = 'Hapus filter kategori';
    }

    $('#productCount').textContent = products.length + ' produk';
    $('#customerProducts').innerHTML = products.map(productCard).join('')
        || '<div class="empty-light">Produk tidak ditemukan.</div>';

    renderCart();
}

/* =========================
   6. KERANJANG & CHECKOUT
   ========================= */

function saveCart() {
    localStorage.setItem('ump_customer_cart', JSON.stringify(customerCart));
}

function addToCart(id, open = true, qty = 1) {
    const product = get('products').find(item => item.id === id);
    qty = Math.max(1, Math.floor(Number(qty) || 1));

    if (!product || product.stock < 1) {
        alert('Stok produk habis');
        return false;
    }

    let item = customerCart.find(cartItem => cartItem.id === id);
    const already = item ? item.qty : 0;

    if (already + qty > product.stock) {
        alert(already >= product.stock
            ? 'Jumlah di keranjang sudah mencapai stok tersedia'
            : `Stok tersisa ${product.stock}, di keranjang sudah ada ${already}. Kurangi jumlahnya.`);
        return false;
    }

    if (item) {
        item.qty += qty;
    } else {
        customerCart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            qty
        });
    }

    saveCart();
    renderCart();

    if (open) openCart();
    return true;
}

function buyNow(id, qty = 1) {
    if (addToCart(id, false, qty)) location = 'checkout.html';
}

function changeCartQty(id, amount) {
    const product = get('products').find(item => item.id === id);
    const item = customerCart.find(cartItem => cartItem.id === id);

    if (!item) return;

    item.qty += amount;

    if (item.qty <= 0) {
        customerCart = customerCart.filter(cartItem => cartItem.id !== id);
    } else if (product && item.qty > product.stock) {
        item.qty = product.stock;
        alert('Maksimal sesuai stok');
    }

    saveCart();
    renderCart();
}

function removeCart(id) {
    customerCart = customerCart.filter(item => item.id !== id);
    saveCart();
    renderCart();
}

function renderCart() {
    const count = customerCart.reduce((sum, item) => sum + item.qty, 0);
    const total = customerCart.reduce((sum, item) => sum + item.price * item.qty, 0);

    $('#cartCount').textContent = count;
    $('#drawerCount').textContent = count + ' barang';
    $('#cartTotal').textContent = rupiah(total);

    $('#customerCart').innerHTML = customerCart.length
        ? customerCart.map(item => `<div class="market-cart-item">
            <img src="${item.image}" onerror="this.src='assets/logo-ump.jpg'">
            <div>
                <b>${item.name}</b>
                <small>${rupiah(item.price)}</small>
                <div class="qty-row">
                    <button class="qty-btn" onclick="changeCartQty(${item.id},-1)">−</button>
                    <b>${item.qty}</b>
                    <button class="qty-btn" onclick="changeCartQty(${item.id},1)">+</button>
                </div>
            </div>
            <div>
                <b>${rupiah(item.price * item.qty)}</b>
                <div class="danger" style="cursor:pointer;margin-top:8px" onclick="removeCart(${item.id})">Hapus</div>
            </div>
        </div>`).join('')
        : '<div class="empty-light">Keranjang masih kosong.</div>';
}

function openCart() {
    $('#cartDrawer').classList.add('show');
    $('#marketOverlay').classList.add('show');
}

function closeCart() {
    $('#cartDrawer').classList.remove('show');
    $('#marketOverlay').classList.remove('show');
}

function goCheckout() {
    if (!customerCart.length) {
        return alert('Keranjang masih kosong');
    }

    location = 'checkout.html';
}

function renderCartPage() {
    const box = document.getElementById('cartPageItems');

    if (!box) return;

    const count = customerCart.reduce((sum, item) => sum + item.qty, 0);
    const total = customerCart.reduce((sum, item) => sum + item.price * item.qty, 0);

    document.getElementById('cartPageCount').textContent = count + ' barang';
    document.getElementById('cartPageTotal').textContent = rupiah(total);

    box.innerHTML = customerCart.length
        ? customerCart.map(item => `<div class="v18-cart-row">
            <img src="${item.image}" onerror="this.src='assets/logo-ump.jpg'">
            <div class="v18-cart-info">
                <b>${item.name}</b>
                <small>${rupiah(item.price)}</small>
                <div class="qty-row">
                    <button class="qty-btn" onclick="changeCartQty(${item.id},-1);renderCartPage()">−</button>
                    <b>${item.qty}</b>
                    <button class="qty-btn" onclick="changeCartQty(${item.id},1);renderCartPage()">+</button>
                </div>
            </div>
            <div class="v18-cart-price">
                <b>${rupiah(item.price * item.qty)}</b>
                <button onclick="removeCart(${item.id});renderCartPage()">Hapus</button>
            </div>
        </div>`).join('')
        : '<div class="empty-light">Keranjang masih kosong.</div>';
}

/* =========================
   7. NAVIGASI HALAMAN CUSTOMER
   ========================= */

function showView(viewName, opts) {
    document.querySelectorAll('.customer-view').forEach(view => {
        view.classList.remove('active');
    });

    const view = $('#' + viewName + 'View');

    if (view) {
        view.classList.add('active');
    }

    if (viewName === 'orders') renderOrders();
    if (viewName === 'wishlist') renderWishlist();
    if (viewName === 'profile') renderProfile();
    if (viewName === 'cart') renderCartPage();

    setCustomerNavActive(viewName);
    if (!(opts && opts.noScroll)) window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* Tinggi header + menu yang menempel di atas layar (agar judul bagian tidak tertutup) */
function stickyOffset() {
    let offset = 0;
    ['.market-top', '.market-menu-v9'].forEach(selector => {
        const el = document.querySelector(selector);
        if (el && getComputedStyle(el).position === 'sticky') offset += el.offsetHeight;
    });
    return offset;
}

/* Pastikan halaman toko tampil, lalu gulir tepat ke bagian yang dituju */
function scrollToSection(id) {
    const target = document.getElementById(id);
    if (!target) return;
    requestAnimationFrame(() => {
        const top = target.getBoundingClientRect().top + window.pageYOffset - stickyOffset() - 14;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    });
}

function goSection(id) {
    showView('shop', { noScroll: true });
    scrollToSection(id);
}
window.goSection = goSection;
window.scrollToSection = scrollToSection;

function setCustomerNavActive(viewName) {
    document.querySelectorAll('.market-menu-v9 .menu-link').forEach(button => {
        button.classList.toggle('active', button.dataset.view === viewName);
    });

    document.querySelectorAll('.top-dest').forEach(button => {
        button.classList.toggle('active-dest', button.dataset.dest === viewName);
    });
}

/* Ketik di kolom cari: pastikan halaman toko tampil lebih dulu */
function searchProducts() {
    if (!$('#shopView').classList.contains('active')) showView('shop', { noScroll: true });
    renderMarketplace();
}

function showPromoSection() {
    showView('shop', { noScroll: true });
    scrollToSection('promoSection');
}

function applyPromoSearch() {
    showView('shop', { noScroll: true });
    scrollToSection('productsSection');
}

/* =========================
   7b. DETAIL PRODUK, QTY & ULASAN
   ========================= */

let currentProductId = null;
let pdQty = 1;
let pdRating = 0;
let pdReturn = { view: 'shop', scroll: 0 };

/* Pesanan customer ini yang memuat produk tertentu */
function ordersWithProduct(productId) {
    return myOrders().filter(order =>
        (order.items || []).some(item => String(item.id) === String(productId)));
}

/* Syarat ulasan: pernah membeli produk ini dan pesanannya berstatus "Selesai" */
function canReview(productId) {
    return ordersWithProduct(productId).some(order => order.status === 'Selesai');
}

function myReview(productId) {
    return reviewsOf(productId).find(review => String(review.customerId) === String(session.id));
}

function starString(value) {
    const full = Math.round(value);
    return '★'.repeat(full) + '☆'.repeat(5 - full);
}

function openProduct(id) {
    const product = get('products').find(item => item.id === id);
    if (!product) return;

    const active = document.querySelector('.customer-view.active');
    const from = active ? active.id.replace('View', '') : 'shop';
    if (from !== 'product') pdReturn = { view: from, scroll: window.pageYOffset };

    currentProductId = id;
    pdQty = 1;
    const mine = myReview(id);
    pdRating = mine ? Number(mine.rating) : 0;

    closeCatMenu();
    showView('product');
    renderProductDetail();
}

function closeProduct() {
    const view = pdReturn.view && pdReturn.view !== 'product' ? pdReturn.view : 'shop';
    showView(view, { noScroll: true });
    if (view === 'shop') window.scrollTo({ top: pdReturn.scroll || 0, behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
}

function pdChangeQty(step) {
    const product = get('products').find(item => item.id === currentProductId);
    if (!product) return;
    pdQty = Math.min(Math.max(1, pdQty + step), Math.max(1, product.stock));
    const input = $('#pdQty');
    if (input) input.value = pdQty;
}

function pdSetQty(value) {
    const product = get('products').find(item => item.id === currentProductId);
    if (!product) return;
    const number = Math.floor(Number(value) || 1);
    pdQty = Math.min(Math.max(1, number), Math.max(1, product.stock));
    const input = $('#pdQty');
    if (input) input.value = pdQty;
}

function pdAddToCart() {
    if (addToCart(currentProductId, true, pdQty)) {
        showShopToast('Ditambahkan ke keranjang');
    }
}

function pdBuyNow() {
    buyNow(currentProductId, pdQty);
}

function pdPickRating(value) {
    pdRating = value;
    document.querySelectorAll('#pdStars button').forEach(button => {
        button.classList.toggle('on', Number(button.dataset.v) <= value);
    });
    const label = $('#pdStarLabel');
    if (label) label.textContent = ['', 'Buruk', 'Kurang', 'Cukup', 'Bagus', 'Sangat bagus'][value];
}

function submitReview() {
    const product = get('products').find(item => item.id === currentProductId);
    if (!product) return;

    if (!canReview(product.id)) {
        return alert('Ulasan hanya bisa ditulis setelah pesanan produk ini berstatus Selesai.');
    }
    if (!pdRating) return alert('Pilih jumlah bintang terlebih dahulu.');

    const text = ($('#pdReviewText').value || '').trim();
    const reviews = get('reviews');
    const index = reviews.findIndex(review =>
        String(review.productId) === String(product.id) && String(review.customerId) === String(session.id));
    const doneOrder = ordersWithProduct(product.id).find(order => order.status === 'Selesai');

    const entry = {
        id: index >= 0 ? reviews[index].id : Date.now(),
        productId: product.id,
        customerId: session.id,
        name: session.name || session.username || 'Customer',
        avatar: session.avatar || '',
        rating: pdRating,
        text,
        orderId: doneOrder ? doneOrder.orderId : '',
        date: new Date().toISOString()
    };

    if (index >= 0) reviews[index] = entry; else reviews.unshift(entry);

    try {
        set('reviews', reviews);
    } catch (error) {
        return alert('Ulasan gagal disimpan. Penyimpanan browser penuh.');
    }

    showShopToast(index >= 0 ? 'Ulasan diperbarui' : 'Terima kasih, ulasan terkirim');
    renderProductDetail();
    renderMarketplace();
}

function deleteMyReview() {
    if (!confirm('Hapus ulasan kamu untuk produk ini?')) return;
    const reviews = get('reviews').filter(review =>
        !(String(review.productId) === String(currentProductId) && String(review.customerId) === String(session.id)));
    set('reviews', reviews);
    pdRating = 0;
    showShopToast('Ulasan dihapus');
    renderProductDetail();
    renderMarketplace();
}

function reviewFormHtml(product) {
    if (canReview(product.id)) {
        const mine = myReview(product.id);
        return `<div class="pd-review-form">
            <h4>${mine ? 'Ubah ulasan kamu' : 'Tulis ulasan'}</h4>
            <div class="pd-stars" id="pdStars" role="radiogroup" aria-label="Beri bintang">
                ${[1, 2, 3, 4, 5].map(n => `<button type="button" role="radio" data-v="${n}" aria-label="${n} bintang"
                    class="${n <= pdRating ? 'on' : ''}" onclick="pdPickRating(${n})">★</button>`).join('')}
                <span id="pdStarLabel">${pdRating ? ['', 'Buruk', 'Kurang', 'Cukup', 'Bagus', 'Sangat bagus'][pdRating] : 'Pilih bintang'}</span>
            </div>
            <textarea id="pdReviewText" rows="4" maxlength="500"
                placeholder="Ceritakan kualitas produk, kecocokan dengan motor, dan pengiriman...">${esc(mine ? mine.text : '')}</textarea>
            <div class="pd-review-actions">
                <button type="button" class="pd-btn primary" onclick="submitReview()">${mine ? 'Perbarui Ulasan' : 'Kirim Ulasan'}</button>
                ${mine ? '<button type="button" class="pd-btn ghost" onclick="deleteMyReview()">Hapus Ulasan</button>' : ''}
            </div>
        </div>`;
    }

    const pending = ordersWithProduct(product.id).some(order => order.status !== 'Dibatalkan');
    return `<div class="pd-review-note">
        <b>${pending ? 'Pesanan kamu masih berjalan' : 'Ulasan khusus pembeli'}</b>
        <span>${pending
            ? 'Kamu bisa menulis ulasan setelah pesanan produk ini berstatus <strong>Selesai</strong>.'
            : 'Hanya customer yang sudah membeli dan menerima produk ini yang dapat memberi penilaian.'}</span>
    </div>`;
}

function showShopToast(text) {
    let toast = document.getElementById('shop-toast');

    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'shop-toast';
        toast.className = 'shop-toast';
        toast.setAttribute('role', 'status');
        document.body.appendChild(toast);
    }

    toast.textContent = '✓  ' + text;
    toast.classList.add('show');
    clearTimeout(showShopToast.timer);
    showShopToast.timer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function renderProductDetail() {
    const box = $('#productDetail');
    const product = get('products').find(item => item.id === currentProductId);

    if (!box) return;

    if (!product) {
        box.innerHTML = '<div class="empty-light">Produk tidak ditemukan atau sudah dihapus.</div>';
        return;
    }

    const crumb = $('#pdCrumb');
    if (crumb) crumb.textContent = (product.category || 'Produk') + ' • ' + product.name;
    const back = $('#pdBackBtn');
    if (back) back.textContent = pdReturn.view === 'shop' ? '← Kembali Belanja' : '← Kembali';

    const reviews = reviewsOf(product.id).sort((a, b) => new Date(b.date) - new Date(a.date));
    const rating = ratingInfo(product.id);
    const favorite = wishlist.includes(product.id);
    const soldOut = product.stock < 1;
    pdQty = Math.min(Math.max(1, pdQty), Math.max(1, product.stock));

    const bars = [5, 4, 3, 2, 1].map(star => {
        const n = reviews.filter(review => Number(review.rating) === star).length;
        const pct = reviews.length ? Math.round(n / reviews.length * 100) : 0;
        return `<div class="pd-bar"><span>${star} ★</span><i><u style="width:${pct}%"></u></i><em>${n}</em></div>`;
    }).join('');

    const description = String(product.description || '').trim();

    box.innerHTML = `
    <div class="pd-grid">
        <div class="pd-media">
            <img src="${esc(product.image)}" alt="${esc(product.name)}" onerror="this.src='assets/logo-ump.jpg'">
        </div>
        <div class="pd-info">
            <span class="pd-cat">${esc(product.category || 'Sparepart')}</span>
            <h1 class="pd-name">${esc(product.name)}</h1>
            <div class="pd-rating-row">
                ${rating.count
                    ? `<span class="pd-stars-static" aria-hidden="true">${starString(rating.avg)}</span><b>${rating.avg.toFixed(1)}</b><span>(${rating.count} ulasan)</span>`
                    : '<span class="pd-muted">Belum ada ulasan</span>'}
                <span class="pd-dot">•</span>
                <span class="${soldOut ? 'pd-out' : product.stock <= 5 ? 'pd-low' : 'pd-ok'}">${soldOut ? 'Stok habis' : product.stock <= 5 ? 'Stok terbatas: ' + product.stock : 'Stok tersedia: ' + product.stock}</span>
            </div>
            <div class="pd-price">${rupiah(product.price)}</div>

            <div class="pd-qty-row">
                <label for="pdQty">Kuantitas</label>
                <div class="pd-qty">
                    <button type="button" aria-label="Kurangi" ${soldOut ? 'disabled' : ''} onclick="pdChangeQty(-1)">−</button>
                    <input id="pdQty" type="number" inputmode="numeric" min="1" max="${Math.max(1, product.stock)}" value="${pdQty}"
                        ${soldOut ? 'disabled' : ''} onchange="pdSetQty(this.value)">
                    <button type="button" aria-label="Tambah" ${soldOut ? 'disabled' : ''} onclick="pdChangeQty(1)">＋</button>
                </div>
                <small class="pd-muted">Maks. ${product.stock} pcs</small>
            </div>

            <div class="pd-actions">
                <button type="button" class="pd-btn outline" ${soldOut ? 'disabled' : ''} onclick="pdAddToCart()">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.4a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L21 7H6"/></svg>
                    Tambah ke Keranjang</button>
                <button type="button" class="pd-btn primary" ${soldOut ? 'disabled' : ''} onclick="pdBuyNow()">Beli Sekarang</button>
                <button type="button" class="pd-btn icon ${favorite ? 'fav' : ''}" aria-label="${favorite ? 'Hapus dari Favorit' : 'Tambah ke Favorit'}"
                    title="${favorite ? 'Hapus dari Favorit' : 'Tambah ke Favorit'}" onclick="toggleWish(${product.id});renderProductDetail()">♥<span class="pd-fav-label">${favorite ? 'Tersimpan di Favorit' : 'Simpan ke Favorit'}</span></button>
            </div>
        </div>
    </div>

    <section class="pd-card">
        <h3>Deskripsi Produk</h3>
        ${description
            ? `<p class="pd-desc">${esc(description).replace(/\n/g, '<br>')}</p>`
            : '<p class="pd-muted">Deskripsi untuk produk ini belum ditambahkan oleh admin.</p>'}
    </section>

    <section class="pd-card">
        <h3>Penilaian & Ulasan</h3>
        <div class="pd-review-summary">
            <div class="pd-score"><strong>${rating.count ? rating.avg.toFixed(1) : '–'}</strong>
                <span class="pd-stars-static" aria-hidden="true">${starString(rating.count ? rating.avg : 0)}</span>
                <small>${rating.count} ulasan</small></div>
            <div class="pd-bars">${bars}</div>
        </div>
        ${reviewFormHtml(product)}
        <div class="pd-review-list">
            ${reviews.length ? reviews.map(review => `<article class="pd-review">
                <div class="pd-review-head">
                    <span class="pd-avatar">${esc(String(review.name || 'C').trim().charAt(0).toUpperCase() || 'C')}</span>
                    <div><b>${esc(review.name || 'Customer')}</b>
                        <small>${new Date(review.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} • <span class="pd-verified">Pembeli terverifikasi</span></small></div>
                    <span class="pd-stars-static" aria-label="${Number(review.rating)} bintang">${starString(Number(review.rating))}</span>
                </div>
                ${review.text ? `<p>${esc(review.text).replace(/\n/g, '<br>')}</p>` : ''}
            </article>`).join('') : '<div class="empty-light">Belum ada ulasan untuk produk ini.</div>'}
        </div>
    </section>`;
}

/* =========================
   8. PESANAN & RIWAYAT
   ========================= */

let orderFilter = 'Semua';

function myOrders() {
    const allOrders = JSON.parse(localStorage.getItem('ump_customer_orders') || '[]');

    return allOrders.filter(order =>
        String(order.customerId) === String(session.id) ||
        (session.phone && order.phone === session.phone) ||
        (session.username && order.username === session.username)
    ).sort((a, b) => new Date(b.date) - new Date(a.date));
}

function setOrderFilter(value, button) {
    orderFilter = value;

    document.querySelectorAll('[data-order-filter]').forEach(element => {
        element.classList.toggle('active', element === button);
    });

    renderOrders();
}

function filteredOrders() {
    const orders = myOrders();

    if (orderFilter === 'Aktif') {
        return orders.filter(order => !['Selesai', 'Dibatalkan', 'Dikirim'].includes(order.status));
    }

    if (orderFilter === 'Dikirim') {
        return orders.filter(order => order.status === 'Dikirim');
    }

    if (orderFilter === 'Selesai') {
        return orders.filter(order => order.status === 'Selesai');
    }

    if (orderFilter === 'Dibatalkan') {
        return orders.filter(order => order.status === 'Dibatalkan');
    }

    return orders;
}

/* Foto pesanan diambil dari data produk agar penyimpanan HP tidak cepat penuh */
function itemImage(item) {
    return item.image || get('products').find(p => String(p.id) === String(item.id))?.image || 'assets/logo-ump.jpg';
}

function statusSteps(order) {
    const statuses = ['Pesanan Dibuat', 'Diproses', 'Dikemas', 'Dikirim', 'Selesai'];
    const index = Math.max(0, statuses.indexOf(order.status || 'Pesanan Dibuat'));

    if (order.status === 'Dibatalkan') {
        return '<div class="order-cancelled">Pesanan dibatalkan</div>';
    }

    return `<div class="order-progress">${statuses.map((status, i) =>
        `<div class="${i <= index ? 'done' : ''}">
            <i>${i < index ? '✓' : i + 1}</i>
            <span>${status}</span>
        </div>`
    ).join('')}</div>`;
}

function renderOrders() {
    const all = myOrders();
    const orders = filteredOrders();

    if ($('#historyTotal')) $('#historyTotal').textContent = all.length;
    if ($('#historyActive')) {
        $('#historyActive').textContent = all.filter(order => !['Selesai', 'Dibatalkan'].includes(order.status)).length;
    }
    if ($('#historyDone')) {
        $('#historyDone').textContent = all.filter(order => order.status === 'Selesai').length;
    }

    $('#ordersList').innerHTML = orders.length
        ? orders.map(order => `<article class="order-card history-card">
            <div class="order-card-top">
                <div>
                    <b>${order.orderId}</b>
                    <small>${new Date(order.date).toLocaleString('id-ID')}</small>
                </div>
                <div>
                    <span class="order-status">${order.status || 'Pesanan Dibuat'}</span>
                    <span class="payment-status-customer ${order.paymentStatus === 'Diterima' ? 'paid' : ''}">💳 ${order.paymentStatus || 'Menunggu Verifikasi'}</span>
                </div>
            </div>
            ${statusSteps(order)}
            <div class="history-products">
                ${(order.items || []).slice(0, 2).map(item => `<div class="order-product">
                    <img src="${itemImage(item)}" onerror="this.src='assets/logo-ump.jpg'">
                    <span>${item.name} × ${item.qty}</span>
                    <b>${rupiah(item.price * item.qty)}</b>
                </div>`).join('')}
                ${(order.items || []).length > 2 ? `<small>+ ${(order.items || []).length - 2} produk lainnya</small>` : ''}
            </div>
            <div class="order-card-bottom">
                <span>${order.payment || '-'} • ${order.shipping || 'Reguler'}</span>
                <strong>Total ${rupiah(order.total)}</strong>
                <button class="invoice-btn secondary" onclick="showOrderDetail('${order.orderId}')">Lihat Detail</button>
                <button class="invoice-btn" onclick="printInvoice('${order.orderId}')">🧾 Invoice</button>
                ${reviewButton(order)}
            </div>
        </article>`).join('')
        : '<div class="empty-light">Tidak ada pesanan pada kategori ini.</div>';
}

function showOrderDetail(id) {
    const order = myOrders().find(item => item.orderId === id);

    if (!order) return;

    $('#orderDetailContent').innerHTML = `<span class="detail-kicker">DETAIL PESANAN</span>
        <h2>${order.orderId}</h2>
        <p class="detail-date">Dibuat ${new Date(order.date).toLocaleString('id-ID')}</p>
        ${statusSteps(order)}
        <div class="detail-section">
            <h3>Produk</h3>
            ${(order.items || []).map(item => `<div class="order-product">
                <img src="${itemImage(item)}" onerror="this.src='assets/logo-ump.jpg'">
                <span>${item.name} × ${item.qty}</span>
                <b>${rupiah(item.price * item.qty)}</b>
            </div>`).join('')}
        </div>
        <div class="detail-grid">
            <div><small>Penerima</small><b>${order.name || '-'}</b><span>${order.phone || ''}</span></div>
            <div>
                <small>Pengiriman</small>
                <b>${order.courier || order.shipping || 'Reguler'}</b>
                <span>${order.address || '-'}</span>
                ${order.resi ? `<span class="customer-resi">No. Resi: <strong>${order.resi}</strong></span>` : ''}
            </div>
            <div><small>Pembayaran</small><b>${order.payment || '-'}</b><span>${order.paymentStatus || 'Menunggu Verifikasi'}</span></div>
            <div><small>Total Pembayaran</small><b>${rupiah(order.total)}</b><span>${order.voucher ? 'Voucher ' + order.voucher : ''}</span></div>
        </div>
        ${order.note ? `<div class="detail-note"><b>Catatan:</b> ${order.note}</div>` : ''}
        ${reviewButton(order)}
        <button class="full-btn" onclick="printInvoice('${order.orderId}')">Cetak Invoice</button>`;

    $('#orderDetailModal').classList.add('show');
}

function closeOrderDetail() {
    $('#orderDetailModal').classList.remove('show');
}

function printInvoice(id) {
    const order = myOrders().find(item => item.orderId === id);

    if (!order) return;

    const printWindow = window.open('', '_blank');

    printWindow.document.write(`<title>Invoice ${id}</title>
        <style>
            body{font-family:Arial;padding:30px}
            table{width:100%;border-collapse:collapse}
            td,th{padding:10px;border-bottom:1px solid #ddd;text-align:left}
        </style>
        <h1>UMP SHOP</h1>
        <p>Universal Mega Parts</p>
        <hr>
        <h2>Invoice ${id}</h2>
        <p>Customer: ${order.name}<br>
        Alamat: ${order.address}<br>
        Pembayaran: ${order.payment}<br>
        Status: ${order.status}</p>
        <table>
            <tr><th>Produk</th><th>Qty</th><th>Total</th></tr>
            ${order.items.map(item => `<tr>
                <td>${item.name}</td>
                <td>${item.qty}</td>
                <td>${rupiah(item.price * item.qty)}</td>
            </tr>`).join('')}
        </table>
        <h3>Total: ${rupiah(order.total)}</h3>`);

    printWindow.document.close();
    printWindow.print();
}

/* =========================
   9. HERO SLIDER
   ========================= */

let heroIndex = 0;
let heroTimer;

function renderHero() {
    const slides = [...document.querySelectorAll('.hero-ad-slide')];
    const dots = [...document.querySelectorAll('.hero-dots button')];

    if (!slides.length) return;

    heroIndex = (heroIndex + slides.length) % slides.length;

    slides.forEach((element, index) => {
        element.classList.toggle('active', index === heroIndex);
    });

    dots.forEach((element, index) => {
        element.classList.toggle('active', index === heroIndex);
    });
}

function restartHeroTimer() {
    clearInterval(heroTimer);
    heroTimer = setInterval(() => {
        heroIndex++;
        renderHero();
    }, 4500);
}

function moveHero(step) {
    heroIndex += step;
    renderHero();
    restartHeroTimer();
}

function goHero(index) {
    heroIndex = index;
    renderHero();
    restartHeroTimer();
}

document.addEventListener('DOMContentLoaded', () => {
    renderHero();
    restartHeroTimer();

    const slider = document.querySelector('.hero-ad-slider');

    if (slider) {
        slider.addEventListener('mouseenter', () => clearInterval(heroTimer));
        slider.addEventListener('mouseleave', restartHeroTimer);
    }
});

/* =========================
   10. CHAT CUSTOMER - ADMIN
   ========================= */

const CHAT_KEY = 'ump_customer_admin_chats';

function cid() {
    return String(session?.id || session?.username || session?.phone || 'customer');
}

function allChats() {
    try {
        return JSON.parse(localStorage.getItem(CHAT_KEY) || '{}');
    } catch (error) {
        return {};
    }
}

function saveChats(chats) {
    localStorage.setItem(CHAT_KEY, JSON.stringify(chats));
}

function mine() {
    const chats = allChats();
    const id = cid();

    if (!chats[id]) {
        chats[id] = {
            name: session?.name || session?.username || 'Customer',
            username: session?.username || '',
            phone: session?.phone || '',
            messages: []
        };
    }

    return { a: chats, id, c: chats[id] };
}

function renderChat() {
    const box = document.getElementById('chatMessages');

    if (!box) return;

    const chat = mine();
    const messages = chat.c.messages || [];

    box.innerHTML = messages.length
        ? messages.map(message => `<div class="cmsg ${message.sender === 'customer' ? 'me' : ''}">
            <div>${String(message.text).replace(/</g, '&lt;')}</div>
            <small>${new Date(message.time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</small>
            ${message.sender === 'customer'
                ? `<button class="chat-delete-btn" title="Hapus pesan ini" onclick="deleteCustomerChatMessage(${message.id})"><span>⌫</span> Hapus</button>`
                : ''}
        </div>`).join('')
        : `<div class="chat-empty">👋<b>Halo ${session?.name || session?.username || 'Customer'}!</b><p>Silakan chat Admin UMP Shop.</p></div>`;

    box.scrollTop = box.scrollHeight;

    const unread = messages.filter(message => message.sender === 'admin' && !message.read).length;
    const badge = document.getElementById('chatBadge');

    if (badge) {
        badge.textContent = unread;
        badge.style.display = unread ? 'grid' : 'none';
    }
}

function toggleChat() {
    const panel = document.getElementById('chatPanel');
    panel.classList.toggle('open');

    if (panel.classList.contains('open')) {
        const chat = mine();

        chat.c.messages.forEach(message => {
            if (message.sender === 'admin') {
                message.read = true;
            }
        });

        chat.a[chat.id] = chat.c;
        saveChats(chat.a);
        renderChat();
    }
}

function sendChat(text) {
    text = (text || '').trim();

    if (!text) return;

    const chat = mine();

    chat.c.messages.push({
        id: Date.now(),
        sender: 'customer',
        text,
        time: new Date().toISOString(),
        read: false
    });

    chat.a[chat.id] = chat.c;
    saveChats(chat.a);
    renderChat();
}

function sendQuick(text) {
    sendChat(text);
}

document.getElementById('chatForm')?.addEventListener('submit', event => {
    event.preventDefault();

    const input = document.getElementById('chatText');
    sendChat(input.value);
    input.value = '';
});

function deleteCustomerChatMessage(messageId) {
    const chat = mine();
    const message = (chat.c.messages || []).find(item => String(item.id) === String(messageId));

    if (!message || message.sender !== 'customer') return;

    showDeleteConfirm(() => {
        const messageElement = document.querySelector(
            `[onclick="deleteCustomerChatMessage(${messageId})"]`
        )?.closest('.cmsg');

        if (messageElement) {
            messageElement.classList.add('message-removing');

            setTimeout(() => {
                chat.c.messages = chat.c.messages.filter(item => String(item.id) !== String(messageId));
                chat.a[chat.id] = chat.c;
                saveChats(chat.a);
                renderChat();
                showChatToast('Pesan berhasil dihapus');
            }, 220);
        } else {
            chat.c.messages = chat.c.messages.filter(item => String(item.id) !== String(messageId));
            chat.a[chat.id] = chat.c;
            saveChats(chat.a);
            renderChat();
        }
    });
}

function showDeleteConfirm(done) {
    const oldOverlay = document.querySelector('.ump-confirm-screen');

    if (oldOverlay) oldOverlay.remove();

    const element = document.createElement('div');
    element.className = 'ump-confirm-screen';
    element.innerHTML = '<div class="ump-confirm-card delete-confirm"><div class="confirm-icon trash">⌫</div><h3>Hapus pesan?</h3><p>Pesan ini akan dihapus dari riwayat chat di browser ini.</p><div class="confirm-actions"><button class="confirm-cancel">Batal</button><button class="confirm-ok danger-ok">Hapus pesan</button></div></div>';

    document.body.appendChild(element);
    requestAnimationFrame(() => element.classList.add('show'));

    element.querySelector('.confirm-cancel').onclick = () => element.remove();

    element.querySelector('.confirm-ok').onclick = () => {
        element.classList.remove('show');
        setTimeout(() => element.remove(), 150);
        done();
    };
}

function showChatToast(text) {
    let toast = document.getElementById('chat-action-toast');

    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'chat-action-toast';
        toast.className = 'chat-action-toast';
        document.body.appendChild(toast);
    }

    toast.textContent = '✓  ' + text;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
}

/* =========================
   11. INISIALISASI & EKSPOR
   ========================= */

Object.assign(window, {
    renderMarketplace,
    setCategory,
    toggleWish,
    addToCart,
    buyNow,
    changeCartQty,
    removeCart,
    openCart,
    closeCart,
    goCheckout,
    showView,
    saveProfile,
    printInvoice,
    setOrderFilter,
    showOrderDetail,
    closeOrderDetail,
    toggleAccountMenu,
    closeAccountMenu,
    customerLogoutNow,
    renderCustomerAvatar,
    moveHero,
    goHero,
    toggleChat,
    sendQuick,
    deleteCustomerChatMessage,
    showPromoSection,
    applyPromoSearch,
    toggleCatMenu,
    clearCategory,
    searchProducts,
    openProduct,
    closeProduct,
    pdChangeQty,
    pdSetQty,
    pdAddToCart,
    pdBuyNow,
    pdPickRating,
    submitReview,
    deleteMyReview,
    renderProductDetail
});

window.toggleChat = toggleChat;
window.sendQuick = sendQuick;
window.deleteCustomerChatMessage = deleteCustomerChatMessage;
window.showPromoSection = showPromoSection;
window.applyPromoSearch = applyPromoSearch;

renderMarketplace();

const queryParams = new URLSearchParams(location.search);

if (queryParams.get('view') === 'orders') {
    showView('orders');
}

renderChat();
setInterval(renderChat, 2000);

/* Data produk/ulasan/pesanan berubah dari perangkat lain: segarkan tampilan yang sedang dibuka */
window.addEventListener('ump:realtime', event => {
    const key = event.detail && event.detail.key;
    if (!['ump_products', 'ump_reviews', 'ump_customer_orders'].includes(key)) return;

    const typing = document.activeElement && document.activeElement.id === 'pdReviewText';
    renderMarketplace();
    if ($('#productView').classList.contains('active') && !typing) renderProductDetail();
    renderWishlist();
});

Object.assign(window, {
    // ... fungsi-fungsi yang sudah ada sebelumnya ...
    handleProfileImageSelect,
    removeProfilePhoto,
    // ...
});

/* =========================
   12. ULASAN LANGSUNG DARI PESANAN
   ========================= */
const STAR_TEXT = ['Pilih bintang', 'Buruk', 'Kurang', 'Cukup', 'Bagus', 'Sangat bagus'];

function reviewButton(order) {
    if (order.status !== 'Selesai') return '';
    const done = (order.items || []).every(item => myReview(item.id));
    return `<button type="button" class="review-btn" onclick="openReview('${order.orderId}')">★ ${done ? 'Ubah ulasan' : 'Beri ulasan'}</button>`;
}

function openReview(orderId) {
    const order = myOrders().find(item => item.orderId === orderId);
    if (!order || order.status !== 'Selesai') return;
    closeOrderDetail();
    closeReview();
    const modal = document.createElement('div');
    modal.id = 'reviewModal';
    modal.className = 'review-modal';
    modal.innerHTML = `<form class="review-sheet" role="dialog" aria-modal="true" aria-label="Beri ulasan">
        <div class="review-head"><h3>Beri ulasan</h3><button type="button" class="review-close" aria-label="Tutup">✕</button></div>
        ${order.items.map(item => {
            const old = myReview(item.id);
            return `<fieldset data-id="${item.id}" data-rating="${old ? old.rating : 0}">
                <div class="review-product"><img src="${esc(itemImage(item))}" alt=""><b>${esc(item.name)}</b></div>
                <div class="review-stars">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-v="${n}" aria-label="${n} bintang" class="${old && n <= old.rating ? 'on' : ''}">★</button>`).join('')}</div>
                <small>${STAR_TEXT[old ? old.rating : 0]}</small>
                <textarea rows="3" maxlength="500" placeholder="Ceritakan kualitas produknya (opsional)">${esc(old ? old.text : '')}</textarea>
            </fieldset>`;
        }).join('')}
        <button class="review-send">Kirim ulasan</button>
    </form>`;

    modal.onclick = event => {
        if (event.target === modal || event.target.closest('.review-close')) return closeReview();
        const star = event.target.closest('.review-stars button');
        if (!star) return;
        const field = star.closest('fieldset');
        const value = Number(star.dataset.v);
        field.dataset.rating = value;
        field.querySelectorAll('.review-stars button').forEach(b => b.classList.toggle('on', Number(b.dataset.v) <= value));
        field.querySelector('small').textContent = STAR_TEXT[value];
    };

    modal.querySelector('form').onsubmit = event => {
        event.preventDefault();
        const filled = [...modal.querySelectorAll('fieldset')].filter(f => Number(f.dataset.rating) > 0);
        if (!filled.length) return alert('Pilih jumlah bintang terlebih dahulu.');
        const reviews = get('reviews');
        filled.forEach((field, i) => {
            const productId = order.items.find(item => String(item.id) === field.dataset.id).id;
            const index = reviews.findIndex(r => String(r.productId) === String(productId) && String(r.customerId) === String(session.id));
            const entry = {
                id: index >= 0 ? reviews[index].id : Date.now() + i,
                productId, customerId: session.id,
                name: session.name || session.username || 'Customer',
                rating: Number(field.dataset.rating),
                text: field.querySelector('textarea').value.trim(),
                orderId: order.orderId, date: new Date().toISOString()
            };
            if (index >= 0) reviews[index] = entry; else reviews.unshift(entry);
        });
        try { set('reviews', reviews); } catch (error) { return alert('Ulasan gagal disimpan. Penyimpanan browser penuh.'); }
        closeReview();
        renderOrders();
        renderMarketplace();
        showShopToast('Terima kasih, ulasan terkirim');
    };
    document.body.appendChild(modal);
}

function closeReview() {
    document.getElementById('reviewModal')?.remove();
}

window.openReview = openReview;
window.addEventListener('ump:realtime', () => {
    if ($('#ordersView')?.classList.contains('active')) renderOrders();
});
