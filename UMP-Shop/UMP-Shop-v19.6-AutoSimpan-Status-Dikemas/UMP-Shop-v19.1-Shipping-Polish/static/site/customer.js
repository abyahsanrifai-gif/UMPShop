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
    return ['Semua', ...new Set(get('products').map(product => product.category))];
}

function setCategory(category) {
    activeCategory = category;
    showView('shop', { noScroll: true });
    renderMarketplace();
    scrollToSection('productsSection');
}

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

function productCard(product, index = 0) {
    const favorite = wishlist.includes(product.id);

    return `<article class="product-market-card">
        <button class="wish-btn ${favorite ? 'active' : ''}"
            title="${favorite ? 'Hapus dari Favorit' : 'Tambah ke Favorit'}"
            aria-label="${favorite ? 'Hapus dari Favorit' : 'Tambah ke Favorit'}"
            onclick="toggleWish(${product.id})">
            <span>♥</span>
            <em>${favorite ? 'Favorit' : 'Tambah Favorit'}</em>
        </button>
        <span class="discount-tag">${product.stock <= 5 ? 'STOK TERBATAS' : index % 3 === 0 ? 'TERLARIS' : 'READY'}</span>
        <img src="${product.image}" alt="${product.name}" onerror="this.src='assets/logo-ump.jpg'">
        <div class="pm-body">
            <div class="pm-category">${product.category}</div>
            <div class="pm-name">${product.name}</div>
            <div class="pm-price">${rupiah(product.price)}</div>
            <div class="pm-meta">⭐ 4.${8 - index % 3} • Stok ${product.stock}</div>
            <div class="pm-buy">
                <button class="pm-add" ${product.stock < 1 ? 'disabled' : ''} onclick="addToCart(${product.id})">＋ Keranjang</button>
                <button class="pm-now" ${product.stock < 1 ? 'disabled' : ''} onclick="buyNow(${product.id})">Beli</button>
            </div>
        </div>
    </article>`;
}

function renderMarketplace() {
    const query = ($('#customerSearch')?.value || '').toLowerCase();

    const products = get('products').filter(product =>
        (activeCategory === 'Semua' || product.category === activeCategory) &&
        (product.name.toLowerCase().includes(query) || product.category.toLowerCase().includes(query))
    );

    $('#categoryChips').innerHTML = categories().slice(0, 8).map(category =>
        `<button class="cat-chip ${category === activeCategory ? 'active' : ''}"
            onclick="setCategory('${category.replaceAll("'", "\\'")}')">${category}</button>`
    ).join('');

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

function addToCart(id, open = true) {
    const product = get('products').find(item => item.id === id);

    if (!product || product.stock < 1) {
        return alert('Stok produk habis');
    }

    let item = customerCart.find(cartItem => cartItem.id === id);

    if (item) {
        if (item.qty >= product.stock) {
            return alert('Jumlah sudah mencapai stok tersedia');
        }

        item.qty++;
    } else {
        customerCart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            qty: 1
        });
    }

    saveCart();
    renderCart();

    if (open) openCart();
}

function buyNow(id) {
    addToCart(id, false);
    location = 'checkout.html';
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

function showPromoSection() {
    showView('shop', { noScroll: true });
    scrollToSection('promoSection');
}

function applyPromoSearch() {
    showView('shop', { noScroll: true });
    scrollToSection('productsSection');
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
                    <img src="${item.image || 'assets/logo-ump.jpg'}" onerror="this.src='assets/logo-ump.jpg'">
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
                <img src="${item.image || 'assets/logo-ump.jpg'}" onerror="this.src='assets/logo-ump.jpg'">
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
    applyPromoSearch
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

Object.assign(window, {
    // ... fungsi-fungsi yang sudah ada sebelumnya ...
    handleProfileImageSelect,
    removeProfilePhoto,
    // ...
});