if(localStorage.getItem('ump_login')!=='admin') location.href='index.html';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], rupiah=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
const seed={products:[{id:1,name:'Cakram Rem Depan',category:'Rem',price:185000,stock:18,image:'https://www.honda-parts.eu/files/images/500x500xfafafa/45120mej901-brakedisks-productcategory.png'},{id:2,name:'Filter Oli Motor',category:'Filter',price:65000,stock:24,image:'https://www.supercheapauto.com.au/dw/image/v2/BBRV_PRD/on/demandware.static/-/Sites-srg-external-master-catalog/default/dw247348a0/images/SPO10012647/SCA_SPO10012647_hi-res.jpg?q=70&sh=1000&sm=fit&sw=1000'},{id:3,name:'Busi NGK',category:'Mesin',price:120000,stock:5,image:'https://imageflow.rad.eu/1/7O8RyiNxpmz5q5VyLda8Wm5h5dFB5yL6o62MNayCWkqV8/spark-plugs-ngk-plug-er9eh-standard.jpg?bgcolor=ffffff&height=600&quality=80&scale=canvas&width=600'},{id:4,name:'Gear Set & Rantai',category:'Transmisi',price:395000,stock:3,image:'https://medias.la-becanerie.com/cache/images_articles/3840_2160/kit-chaine-afam-14x48-pour-yamaha-125-mt-15-16--388137.jpg'}],employees:[{id:1,name:'Budi Santoso',role:'Kasir',phone:'081234567890'},{id:2,name:'Rizky Pratama',role:'Gudang',phone:'081298765432'},{id:3,name:'Andi Wijaya',role:'Mekanik',phone:'081355566677'}],transactions:[{id:1,type:'Penjualan',product:'Oli Mesin 1L',qty:2,total:130000,date:new Date().toISOString()},{id:2,type:'Penjualan',product:'Kampas Rem Depan',qty:1,total:85000,date:new Date().toISOString()}],attendance:[]};
for(const k in seed) if(!localStorage.getItem('ump_'+k)) localStorage.setItem('ump_'+k,JSON.stringify(seed[k]));
const get=k=>JSON.parse(localStorage.getItem('ump_'+k)||'[]'), set=(k,v)=>localStorage.setItem('ump_'+k,JSON.stringify(v));
function go(id){$$('.page').forEach(x=>x.classList.toggle('active',x.id===id));$$('.nav button[data-page]').forEach(x=>x.classList.toggle('active',x.dataset.page===id));render()}
$$('.nav button[data-page]').forEach(b=>b.onclick=()=>go(b.dataset.page));$$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));function umpLogout(){if(document.querySelector('.ump-logout-screen'))return;const overlay=document.createElement('div');overlay.className='ump-logout-screen';overlay.innerHTML='<div class="ump-logout-card"><div class="ump-logout-spinner"></div><div>Keluar dari Admin…</div><small style="display:block;margin-top:8px;color:#b8c7da;font-weight:400">Sampai jumpa kembali</small></div>';document.body.appendChild(overlay);localStorage.removeItem('ump_login');setTimeout(()=>location.href='index.html',650)}$('#logout').onclick=umpLogout;
function openModal(id){$('#'+id).classList.add('open');fillSelects()} function closeModal(id){$('#'+id).classList.remove('open')} window.openModal=openModal;window.closeModal=closeModal;
function fillSelects(){const p=get('products'),e=get('employees');$('#trxProduct').innerHTML=p.map(x=>`<option value="${x.id}">${x.name} • stok ${x.stock}</option>`).join('');$('#attEmployee').innerHTML=e.map(x=>`<option value="${x.id}">${x.name}</option>`).join('')}
function del(kind,id){if(!confirm('Hapus data ini?'))return;set(kind,get(kind).filter(x=>x.id!==id));render()} window.del=del;
// ===== TAMBAH PRODUK: URL GAMBAR ATAU UPLOAD FILE =====
const DEFAULT_PRODUCT_IMAGE = 'https://www.honda-parts.eu/files/images/500x500xfafafa/45120mej901-brakedisks-productcategory.png';

function compressProductImage(file) {
    return new Promise((resolve, reject) => {
        if (!file) return resolve('');
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            return reject(new Error('Format foto harus JPG, PNG, atau WEBP.'));
        }
        if (file.size > 5 * 1024 * 1024) {
            return reject(new Error('Ukuran foto maksimal 5 MB.'));
        }

        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Foto gagal dibaca.'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('File foto tidak valid.'));
            img.onload = () => {
                const maxSide = 900;
                const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.max(1, Math.round(img.width * scale));
                canvas.height = Math.max(1, Math.round(img.height * scale));

                const ctx = canvas.getContext('2d');
                if (!ctx) return reject(new Error('Browser tidak mendukung pemrosesan foto.'));
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.78));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

// Preview foto muncul otomatis jika input file tersedia di form.
const productImageFile = $('#prodForm [name="image_file"]');
if (productImageFile) {
    const preview = document.createElement('img');
    preview.alt = 'Preview foto produk';
    preview.style.cssText = 'display:none;max-width:150px;max-height:150px;object-fit:contain;margin-top:10px;border:1px solid #dbe3ec;border-radius:10px;padding:5px;';
    productImageFile.insertAdjacentElement('afterend', preview);

    productImageFile.addEventListener('change', async () => {
        const file = productImageFile.files?.[0];
        if (!file) {
            preview.style.display = 'none';
            preview.removeAttribute('src');
            return;
        }
        try {
            preview.src = await compressProductImage(file);
            preview.style.display = 'block';
        } catch (error) {
            productImageFile.value = '';
            preview.style.display = 'none';
            alert(error.message);
        }
    });
}

function openDescModal(id){
    const p = get('products').find(x => x.id === id);
    if (!p) return;
    const f = $('#descForm');
    f.elements.id.value = p.id;
    f.elements.description.value = p.description || '';
    $('#descProductName').textContent = p.name;
    openModal('descModal');
}
window.openDescModal = openDescModal;

$('#descForm').onsubmit = e => {
    e.preventDefault();
    const f = e.target;
    const id = Number(f.elements.id.value);
    const products = get('products');
    const p = products.find(x => x.id === id);
    if (!p) return;
    p.description = f.elements.description.value.trim();
    set('products', products);
    closeModal('descModal');
    render();
    umpToast('Deskripsi produk disimpan.', 'success');
};

$('#prodForm').onsubmit = async e => {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    const file = form.querySelector('[name="image_file"]')?.files?.[0];
    let image = String(formData.get('image') || '').trim();

    try {
        // Jika file dipilih, foto upload diprioritaskan daripada URL.
        if (file) image = await compressProductImage(file);

        const products = get('products');
        products.push({
            id: Date.now(),
            name: String(formData.get('name') || '').trim(),
            category: String(formData.get('category') || '').trim(),
            price: Number(formData.get('price') || 0),
            stock: Number(formData.get('stock') || 0),
            image: image || DEFAULT_PRODUCT_IMAGE,
            description: String(formData.get('description') || '').trim()
        });

        try {
            set('products', products);
        } catch (storageError) {
            alert('Penyimpanan browser penuh. Gunakan foto yang lebih kecil atau kurangi foto produk.');
            return;
        }

        form.reset();
        const preview = form.querySelector('img[alt="Preview foto produk"]');
        if (preview) {
            preview.removeAttribute('src');
            preview.style.display = 'none';
        }
        closeModal('prodModal');
        render();
        alert('Produk berhasil ditambahkan.');
    } catch (error) {
        alert(error.message || 'Produk gagal disimpan. Silakan coba lagi.');
    }
};

function openStockModal(id){const p=get('products').find(x=>x.id===id);if(!p)return;$('#stockProductId').value=p.id;$('#stockProductName').value=p.name;$('#stockCurrent').value=p.stock;openModal('stockModal')} window.openStockModal=openStockModal;
$('#stockForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),id=+f.get('productId'),qty=+f.get('qty'),note=(f.get('note')||'').trim();if(qty<1)return alert('Jumlah stok minimal 1.');let products=get('products'),prod=products.find(x=>x.id===id);if(!prod)return alert('Produk tidak ditemukan.');const before=Number(prod.stock||0);prod.stock=before+qty;set('products',products);let h=get('stock_history');h.unshift({id:Date.now(),productId:id,product:prod.name,qty,before,after:prod.stock,note,date:new Date().toISOString(),admin:'Admin'});set('stock_history',h);e.target.reset();closeModal('stockModal');render();alert('Stok '+prod.name+' berhasil ditambah '+qty+'. Stok sekarang: '+prod.stock)};
function renderStockHistory(){const box=$('#stockHistoryTable');if(!box)return;const h=get('stock_history');box.innerHTML=table(['Tanggal','Produk','Stok Masuk','Sebelum','Sesudah','Catatan'],h.map(x=>`<tr><td>${new Date(x.date).toLocaleString('id-ID')}</td><td><b>${x.product}</b></td><td><span class="badge green">+${x.qty}</span></td><td>${x.before}</td><td><b>${x.after}</b></td><td>${x.note||'-'}</td></tr>`))}

$('#empForm').onsubmit=e=>{e.preventDefault();let a=get('employees'),f=new FormData(e.target);a.push({id:Date.now(),name:f.get('name'),role:f.get('role'),phone:f.get('phone')});set('employees',a);e.target.reset();closeModal('empModal');render()};
$('#attForm').onsubmit=e=>{e.preventDefault();let a=get('attendance'),f=new FormData(e.target),emp=get('employees').find(x=>x.id==f.get('employee'));a.unshift({id:Date.now(),employee:emp?.name||'-',status:f.get('status'),date:new Date().toISOString()});set('attendance',a);closeModal('attModal');render()};
$('#trxForm').onsubmit=e=>{e.preventDefault();let a=get('transactions'),p=get('products'),f=new FormData(e.target),prod=p.find(x=>x.id==f.get('product')),qty=+f.get('qty'),type=f.get('type');if(type==='Penjualan'&&prod.stock<qty)return alert('Stok tidak cukup');prod.stock+=type==='Penjualan'?-qty:qty;a.unshift({id:Date.now(),type,product:prod.name,qty,total:+f.get('total'),date:new Date().toISOString()});set('products',p);set('transactions',a);e.target.reset();closeModal('trxModal');render()};
function updateOrderStatus(id,status){let a=JSON.parse(localStorage.getItem('ump_customer_orders')||'[]'),o=a.find(x=>String(x.orderId)===String(id));if(!o)return;const now=new Date().toISOString();o.status=status;if(status==='Diproses'){o.processedAt=now;}if(status==='Dikemas'){o.packedAt=now;if(!o.processedAt)o.processedAt=now;}if(status==='Dikirim'){o.shippedAt=o.shippedAt||now;}localStorage.setItem('ump_customer_orders',JSON.stringify(a));render();umpToast('Status pesanan diperbarui.','success')} window.updateOrderStatus=updateOrderStatus;
function umpToast(message,type='success'){let t=document.getElementById('ump-toast');if(!t){t=document.createElement('div');t.id='ump-toast';t.className='ump-toast';document.body.appendChild(t)}t.className='ump-toast '+type;t.innerHTML='<span class="toast-mark">'+(type==='success'?'✓':'!')+'</span><span>'+message+'</span>';requestAnimationFrame(()=>t.classList.add('show'));clearTimeout(window.umpToastTimer);window.umpToastTimer=setTimeout(()=>t.classList.remove('show'),2800)}
function generateShippingCode(id){const field=document.getElementById('resi-'+id);if(!field)return;let code;do{const bytes=new Uint8Array(7);if(window.crypto&&crypto.getRandomValues)crypto.getRandomValues(bytes);else for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);code='UMP-'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('').toUpperCase()}while((JSON.parse(localStorage.getItem('ump_customer_orders')||'[]')).some(o=>o.resi===code));field.value=code;field.dataset.generated='internal';umpToast('Kode pengiriman internal dibuat secara acak. Ini bukan resi resmi kurir.','success')}window.generateShippingCode=generateShippingCode;
function saveShippingDetails(id){const a=JSON.parse(localStorage.getItem('ump_customer_orders')||'[]'),o=a.find(x=>String(x.orderId)===String(id));if(!o)return;const courier=document.getElementById('courier-'+id)?.value||'',resi=(document.getElementById('resi-'+id)?.value||'').trim();o.courier=courier;o.resi=resi;o.resiType=resi.startsWith('UMP-')?'Kode internal UMP':(resi?'Resi dari admin/kurir':'');localStorage.setItem('ump_customer_orders',JSON.stringify(a));const note=document.getElementById('shipping-autosave-'+id);if(note){note.textContent='✓ Tersimpan otomatis';note.classList.add('resi-saved');} }window.saveShippingDetails=saveShippingDetails;
function selectedOrderIds(){return $$('input.order-pick:checked').map(x=>x.value)}
function toggleAllOrders(master){$$('input.order-pick').forEach(x=>x.checked=master.checked)}window.toggleAllOrders=toggleAllOrders;
function randomShippingCode(existing){let code;do{const bytes=new Uint8Array(7);if(window.crypto&&crypto.getRandomValues)crypto.getRandomValues(bytes);else for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);code='UMP-'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('').toUpperCase()}while(existing.includes(code));return code}
function markSelectedAsShipped(){const ids=selectedOrderIds();if(!ids.length)return umpToast('Pilih pesanan yang ingin ditandai telah dikirim.','warning');const orders=JSON.parse(localStorage.getItem('ump_customer_orders')||'[]');let shipped=0,skipped=0;for(const id of ids){const o=orders.find(x=>String(x.orderId)===String(id));if(!o)continue;if(!o.resi||!o.courier){skipped++;continue;}if(['Dibatalkan','Selesai'].includes(o.status)){skipped++;continue;}o.status='Dikirim';o.shippedAt=new Date().toISOString();shipped++;}localStorage.setItem('ump_customer_orders',JSON.stringify(orders));render();if(shipped&&skipped)umpToast(shipped+' pesanan ditandai Dikirim; '+skipped+' dilewati karena belum ada kurir/resi atau status akhir.','warning');else if(shipped)umpToast(shipped+' pesanan berhasil ditandai Dikirim.','success');else umpToast('Tidak ada pesanan yang bisa dikirim. Isi kurir dan resi terlebih dahulu.','warning')}window.markSelectedAsShipped=markSelectedAsShipped;
function markSelectedPacked(){const ids=selectedOrderIds();if(!ids.length)return umpToast('Pilih pesanan yang ingin dikemas.','warning');const orders=JSON.parse(localStorage.getItem('ump_customer_orders')||'[]');let count=0;for(const id of ids){const o=orders.find(x=>String(x.orderId)===String(id));if(!o||['Dibatalkan','Dikirim','Selesai'].includes(o.status))continue;o.status='Dikemas';o.packedAt=new Date().toISOString();if(!o.processedAt)o.processedAt=o.packedAt;count++;}localStorage.setItem('ump_customer_orders',JSON.stringify(orders));render();umpToast(count+' pesanan diperbarui menjadi Dikemas.','success')}window.markSelectedPacked=markSelectedPacked;
function selectProcessedTodayAndPack(){const today=new Date().toDateString();const orders=JSON.parse(localStorage.getItem('ump_customer_orders')||'[]');const ids=orders.filter(o=>['Diproses','Dikemas'].includes(o.status)&&new Date(o.processedAt||o.packedAt||o.date).toDateString()===today).map(o=>String(o.orderId));if(!ids.length)return umpToast('Tidak ada pesanan diproses hari ini.','warning');document.querySelectorAll('input.order-pick').forEach(x=>x.checked=ids.includes(String(x.value)));markSelectedPacked()}window.selectProcessedTodayAndPack=selectProcessedTodayAndPack;
function batchGenerateShippingCodes(){const ids=selectedOrderIds();if(!ids.length)return umpToast('Pilih pesanan dulu.','warning');const orders=JSON.parse(localStorage.getItem('ump_customer_orders')||'[]'),used=orders.map(o=>o.resi).filter(Boolean);let count=0;ids.forEach(id=>{const o=orders.find(x=>String(x.orderId)===String(id));if(!o)return;const field=document.getElementById('resi-'+id),courier=document.getElementById('courier-'+id)?.value||o.courier||'J&T Express';const code=randomShippingCode(used);used.push(code);if(field)field.value=code;o.resi=code;o.courier=courier;o.resiType='Kode internal UMP';o.labelCreatedAt=new Date().toISOString();if(!o.status||o.status==='Pesanan Dibuat')o.status='Dikemas';count++;});localStorage.setItem('ump_customer_orders',JSON.stringify(orders));render();umpToast(count+' kode internal dibuat dan disimpan. Cetak label terpilih untuk mencetaknya.','success')};window.batchGenerateShippingCodes=batchGenerateShippingCodes;
function printShippingLabels(ids){const orders=JSON.parse(localStorage.getItem('ump_customer_orders')||'[]').filter(o=>ids.includes(String(o.orderId)));if(!orders.length)return umpToast('Pilih pesanan yang ingin dicetak.','warning');const esc=v=>String(v??'-').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const labels=orders.map(o=>`<article class="label"><header><b>UMP SHOP</b><span>LABEL PENGIRIMAN</span></header><div class="track"><small>${esc(o.courier||'Kurir belum dipilih')}</small><strong>${esc(o.resi||'RESI BELUM DIISI')}</strong>${String(o.resiType||'').includes('internal')||String(o.resi||'').startsWith('UMP-')?'<em>KODE INTERNAL — BUKAN RESI RESMI KURIR</em>':''}</div><div class="cols"><section><small>PENGIRIM</small><b>Universal Mega Parts</b><p>UMP Shop</p></section><section><small>PENERIMA</small><b>${esc(o.name)}</b><p>${esc(o.phone)}</p><p>${esc(o.address||o.shippingAddress||o.alamat||o.destinationAddress||'Alamat tidak tersedia pada data pesanan')}</p></section></div><div class="order"><b>Pesanan: ${esc(o.orderId)}</b><span>${esc(o.shipping||'')}</span></div><section class="items"><b>Isi paket</b>${(o.items||[]).map(i=>`<div>${esc(i.name||i.product||'Produk')} × ${esc(i.qty||i.quantity||1)}</div>`).join('')||'<div>Detail barang tidak tersedia</div>'}</section><footer>Dicetak ${new Date().toLocaleString('id-ID')} • Pastikan data alamat dan resi sudah benar.</footer></article>`).join('');const w=window.open('','_blank','width=900,height=700');if(!w)return umpToast('Izinkan pop-up browser untuk mencetak label.','warning');w.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Cetak Label Pengiriman UMP</title><style>*{box-sizing:border-box}body{font:14px Arial,sans-serif;margin:0;color:#111}.label{border:2px solid #222;padding:16px;margin:12px auto;width:100%;max-width:760px;page-break-after:always}.label header{display:flex;justify-content:space-between;border-bottom:2px solid #222;padding-bottom:10px;font-size:18px}.track{text-align:center;padding:14px;border-bottom:1px dashed #777}.track small,.track strong,.track em{display:block}.track strong{font-size:24px;letter-spacing:2px;margin:8px}.track em{font-size:10px;color:#a00}.cols{display:grid;grid-template-columns:1fr 1.4fr;gap:18px;padding:16px 0}.cols section{border:1px solid #aaa;padding:10px;overflow-wrap:anywhere}.cols small{display:block;font-weight:bold;color:#555;margin-bottom:8px}.cols p{margin:5px 0}.order{display:flex;justify-content:space-between;background:#eee;padding:10px}.items{padding:12px 0}.items div{padding:3px 0}.label footer{border-top:1px solid #aaa;padding-top:8px;font-size:10px;color:#555}@media print{body{margin:0}.label{margin:0 auto;border:2px solid #222;max-width:none;width:100%;min-height:250mm;break-after:page}.label:last-child{break-after:auto}}@page{size:A4;margin:12mm}</style></head><body>${labels}<script>window.onload=()=>setTimeout(()=>window.print(),250)<\/script></body></html>`);w.document.close()}
window.printShippingLabels=printShippingLabels;function printSelectedShippingLabels(){printShippingLabels(selectedOrderIds())}window.printSelectedShippingLabels=printSelectedShippingLabels;
function renderOrdersAdmin(){const box=$('#orderAdminTable');if(!box)return;const a=JSON.parse(localStorage.getItem('ump_customer_orders')||'[]');const today=new Date().toDateString();const todayCount=a.filter(o=>new Date(o.date).toDateString()===today).length;const processedToday=a.filter(o=>['Diproses','Dikemas'].includes(o.status)&&new Date(o.processedAt||o.packedAt||o.date).toDateString()===today).length;const toolbar=`<div class="shipping-batch"><div><b>Pengiriman massal & barang diproses harian</b><small>${a.length} pesanan total • ${todayCount} pesanan masuk hari ini • ${processedToday} pesanan diproses/dikemas hari ini</small></div><div class="shipping-batch-actions"><button class="btn btn-small" onclick="$$('input.order-pick').forEach(x=>x.checked=true)">Pilih semua</button><button class="btn btn-small" onclick="$$('input.order-pick').forEach(x=>x.checked=new Date(x.dataset.date).toDateString()===new Date().toDateString())">Pilih pesanan masuk hari ini</button><button class="btn btn-small" onclick="$$('input.order-pick').forEach(x=>x.checked=x.dataset.processed && new Date(x.dataset.processed).toDateString()===new Date().toDateString() && ['Diproses','Dikemas'].includes(x.dataset.status))">Pilih barang diproses hari ini</button><button class="btn btn-small shipping-generate" onclick="batchGenerateShippingCodes()">Buat kode terpilih</button><button class="btn btn-small shipping-save" onclick="markSelectedAsShipped()">✓ Tandai terpilih telah dikirim</button><button class="btn btn-small shipping-save" onclick="printSelectedShippingLabels()">▣ Cetak label terpilih</button></div><small class="shipping-note">Cetak label membantu menyiapkan paket. Kode UMP tetap kode internal; resi resmi harus berasal dari jasa kurir.</small></div>`;const rows=a.map(o=>{const wholesale=(o.items||[]).some(x=>String(x.category||'').toLowerCase().includes('grosir'))||String(o.shipping||'').toLowerCase().includes('grosir');const courierOptions=wholesale?['J&T Cargo','J&T Express','SPX','AnterAja']:['J&T Express','SPX','AnterAja','J&T Cargo'];const dateValue=new Date(o.date).toISOString();return `<tr><td><input class="order-pick" type="checkbox" value="${String(o.orderId).replace(/"/g,'&quot;')}" data-date="${dateValue}" data-processed="${o.processedAt||o.packedAt||''}" data-status="${o.status||'Pesanan Dibuat'}" aria-label="Pilih pesanan ${o.orderId}"></td><td><b>${o.orderId}</b><div class="product-sub">${o.items?.length||0} item • ${o.shipping||'-'}${wholesale?' • GROSIR':''}</div></td><td><b>${o.name||'-'}</b><div class="product-sub">${o.phone||''}</div><div class="product-sub">${o.address||o.shippingAddress||o.alamat||''}</div></td><td><b>${rupiah(o.total)}</b></td><td>${o.payment||'-'}<div class="product-sub">${o.paymentStatus||'Menunggu Verifikasi'}</div></td><td><select class="status-select" onchange="updateOrderStatus('${o.orderId}',this.value)">${['Pesanan Dibuat','Diproses','Dikemas','Dikirim','Selesai','Dibatalkan'].map(st=>`<option ${o.status===st?'selected':''}>${st}</option>`).join('')}</select></td><td><div class="shipping-edit"><select id="courier-${o.orderId}" aria-label="Jasa pengiriman" onchange="saveShippingDetails('${o.orderId}')">${courierOptions.map(c=>`<option value="${c}" ${o.courier===c?'selected':''}>${c}</option>`).join('')}</select><input id="resi-${o.orderId}" value="${String(o.resi||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;')}" placeholder="Nomor resi kurir / kode internal" aria-label="Nomor resi atau kode pengiriman" onchange="saveShippingDetails('${o.orderId}')" onblur="saveShippingDetails('${o.orderId}')"><button type="button" class="btn btn-small shipping-generate" onclick="generateShippingCode('${o.orderId}')">✦ Kode acak</button><button class="btn btn-small" onclick="printShippingLabels(['${String(o.orderId).replace(/'/g,"\\'")}'])">▣ Cetak label</button><small id="shipping-autosave-${o.orderId}" class="shipping-note">Data kurir dan resi tersimpan otomatis • Kode UMP bukan resi resmi.</small>${o.resi?`<small class="resi-saved">✓ ${o.courier||'-'} • ${o.resi} ${o.resiType==='Kode internal UMP'?'• Internal':''}</small>`:''}</div></td><td>${new Date(o.date).toLocaleString('id-ID')}</td></tr>`});box.innerHTML=toolbar+(rows.length?`<div class="table-wrap"><table><thead><tr><th><input type="checkbox" aria-label="Pilih semua pesanan" onchange="toggleAllOrders(this)"></th>${['Order','Customer & Alamat','Total','Pembayaran','Status','Jasa Kirim & Resi','Tanggal'].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`:'<div class="empty">Belum ada pesanan.</div>')}

function confirmPayment(id){let a=JSON.parse(localStorage.getItem('ump_customer_orders')||'[]'),o=a.find(x=>x.orderId===id);if(!o||o.paymentStatus==='Diterima')return;if(!confirm('Konfirmasi dana untuk '+id+' sudah masuk ke rekening/DANA admin?'))return;o.paymentStatus='Diterima';o.paidAt=new Date().toISOString();localStorage.setItem('ump_customer_orders',JSON.stringify(a));render()}window.confirmPayment=confirmPayment;
function renderPaymentsAdmin(){const box=$('#paymentAdminTable');if(!box)return;const a=JSON.parse(localStorage.getItem('ump_customer_orders')||'[]'),received=a.filter(o=>o.paymentStatus==='Diterima'),pending=a.filter(o=>(o.paymentStatus||'Menunggu Verifikasi')!=='Diterima'&&o.status!=='Dibatalkan');$('#paymentBalance').textContent=rupiah(received.reduce((n,o)=>n+Number(o.total||0),0));$('#pendingPayment').textContent=pending.length;box.innerHTML=table(['Order','Customer','Metode','Nominal','Status Dana','Aksi'],a.map(o=>`<tr><td><b>${o.orderId}</b><div class="product-sub">${new Date(o.date).toLocaleString('id-ID')}</div></td><td>${o.name}<div class="product-sub">${o.phone||''}</div></td><td><b>${o.payment||'-'}</b></td><td><b>${rupiah(o.total)}</b></td><td><span class="badge ${o.paymentStatus==='Diterima'?'green':'orange'}">${o.paymentStatus||'Menunggu Verifikasi'}</span></td><td>${o.paymentStatus==='Diterima'?'<span class="product-sub">✓ Masuk '+(o.paidAt?new Date(o.paidAt).toLocaleString('id-ID'):'')+'</span>':`<button class="btn btn-small" onclick="confirmPayment('${o.orderId}')">Konfirmasi Masuk</button>`}</td></tr>`))}
function table(headers,rows){return rows.length?`<table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`:'<div class="empty">Belum ada data.</div>'}
function render(){const p=get('products'),e=get('employees'),t=get('transactions'),a=get('attendance'),today=new Date().toDateString(),tt=t.filter(x=>new Date(x.date).toDateString()===today),aa=a.filter(x=>new Date(x.date).toDateString()===today);$('#salesMetric').textContent=rupiah(tt.filter(x=>x.type==='Penjualan').reduce((s,x)=>s+x.total,0));$('#trxMetric').textContent=t.length;$('#attMetric').textContent=`${aa.filter(x=>x.status!=='Tidak Hadir').length} / ${e.length}`;$('#stockMetric').textContent=p.filter(x=>x.stock<=5).length;$('#sumProduct').textContent=p.length;$('#sumEmployee').textContent=e.length;$('#sumTrx').textContent=t.length;$('#sumAtt').textContent=a.length;
$('#prodTable').innerHTML=table(['Foto','Produk','Kategori','Harga','Stok','Status',''],p.map(x=>`<tr><td><img class="product-thumb" src="${x.image||'https://www.honda-parts.eu/files/images/500x500xfafafa/45120mej901-brakedisks-productcategory.png'}" alt="${x.name}" onerror="this.style.display='none'"></td><td><b>${x.name}</b><div class="product-sub">${x.description?'✓ Deskripsi terisi':'Belum ada deskripsi'}</div></td><td>${x.category}</td><td>${rupiah(x.price)}</td><td><b>${x.stock}</b></td><td><span class="badge ${x.stock<=5?'red':'green'}">${x.stock<=5?'Menipis':'Aman'}</span></td><td><div class="stock-actions"><button class="btn btn-small stock-add-btn" onclick="openStockModal(${x.id})">+ Tambah Stok</button><button class="btn btn-small btn-light" onclick="openDescModal(${x.id})">✎ Deskripsi</button><span class="danger" onclick="del('products',${x.id})">Hapus</span></div></td></tr>`));
$('#empTable').innerHTML=table(['Nama','Jabatan','No. HP',''],e.map(x=>`<tr><td><b>${x.name}</b></td><td>${x.role}</td><td>${x.phone}</td><td class="danger" onclick="del('employees',${x.id})">Hapus</td></tr>`));
$('#attTable').innerHTML=table(['Karyawan','Status','Tanggal','Jam',''],a.map(x=>{let d=new Date(x.date),c=x.status==='Hadir'?'green':x.status==='Terlambat'?'orange':'red';return `<tr><td><b>${x.employee}</b></td><td><span class="badge ${c}">${x.status}</span></td><td>${d.toLocaleDateString('id-ID')}</td><td>${d.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}</td><td class="danger" onclick="del('attendance',${x.id})">Hapus</td></tr>`}));
$('#trxTable').innerHTML=table(['Jenis','Produk','Qty','Total','Tanggal',''],t.map(x=>`<tr><td><span class="badge ${x.type==='Penjualan'?'green':'orange'}">${x.type}</span></td><td><b>${x.product}</b></td><td>${x.qty}</td><td>${rupiah(x.total)}</td><td>${new Date(x.date).toLocaleString('id-ID')}</td><td class="danger" onclick="del('transactions',${x.id})">Hapus</td></tr>`));$('#recent').innerHTML=table(['Jenis','Produk','Total','Waktu'],t.slice(0,5).map(x=>`<tr><td>${x.type}</td><td>${x.product}</td><td>${rupiah(x.total)}</td><td>${new Date(x.date).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}</td></tr>`));
$('#reportSales').textContent=rupiah(t.filter(x=>x.type==='Penjualan').reduce((s,x)=>s+x.total,0));$('#reportBuy').textContent=rupiah(t.filter(x=>x.type==='Pembelian').reduce((s,x)=>s+x.total,0));$('#reportCount').textContent=t.length;$('#reportStock').textContent=rupiah(p.reduce((s,x)=>s+x.price*x.stock,0));renderOrdersAdmin();renderPaymentsAdmin();renderStockHistory();renderChart(t)}
function renderChart(t){const c=$('#chart'),days=[...Array(7)].map((_,i)=>{let d=new Date();d.setDate(d.getDate()-(6-i));return d}),vals=days.map(d=>t.filter(x=>x.type==='Penjualan'&&new Date(x.date).toDateString()===d.toDateString()).reduce((s,x)=>s+x.total,0)),m=Math.max(...vals,1);c.innerHTML=vals.map((v,i)=>`<div class="bar" data-label="${days[i].toLocaleDateString('id-ID',{weekday:'short'})}" title="${rupiah(v)}" style="height:${Math.max(8,v/m*200)}px"></div>`).join('')}
function saveSettings(){localStorage.setItem('ump_admin',$('#adminName').value||'Admin');localStorage.setItem('ump_shop',$('#shopName').value||'Universal Mega Parts');localStorage.setItem('ump_payment_settings',JSON.stringify({bank:$('#payBank').value||'BCA',account:$('#payAccount').value||'1234567890',holder:$('#payHolder').value||'Universal Mega Parts',dana:$('#payDana').value||'081234567890'}));updateHeader();alert('Pengaturan & rekening pembayaran disimpan')}window.saveSettings=saveSettings;
function updateHeader(){let n=localStorage.getItem('ump_admin')||'Admin';$('#greeting').textContent='Selamat Datang, '+n;$('#adminName').value=n;$('#shopName').value=localStorage.getItem('ump_shop')||'Universal Mega Parts';let ps=JSON.parse(localStorage.getItem('ump_payment_settings')||'null')||{bank:'BCA',account:'1234567890',holder:'Universal Mega Parts',dana:'081234567890'};if($('#payBank')){$('#payBank').value=ps.bank;$('#payAccount').value=ps.account;$('#payHolder').value=ps.holder;$('#payDana').value=ps.dana}}
function exportCSV(){let t=get('transactions'),rows=[['Jenis','Produk','Qty','Total','Tanggal'],...t.map(x=>[x.type,x.product,x.qty,x.total,new Date(x.date).toLocaleString('id-ID')])],csv=rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\n'),b=new Blob([csv],{type:'text/csv'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='laporan-ump.csv';a.click();URL.revokeObjectURL(u)}window.exportCSV=exportCSV;
setInterval(()=>{let d=new Date();$('#clock').textContent=d.toLocaleTimeString('id-ID');$('#date').textContent=d.toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'})},1000);updateHeader();fillSelects();render();

// ===== TOKO CUSTOMER =====
let customerCart=JSON.parse(localStorage.getItem('ump_customer_cart')||'[]');
function saveCustomerCart(){localStorage.setItem('ump_customer_cart',JSON.stringify(customerCart))}
function addToCart(id){const p=get('products').find(x=>x.id===id);if(!p||p.stock<1)return alert('Stok produk habis');const item=customerCart.find(x=>x.id===id);if(item){if(item.qty>=p.stock)return alert('Jumlah di keranjang sudah mencapai stok tersedia');item.qty++}else customerCart.push({id:p.id,name:p.name,price:p.price,image:p.image,qty:1});saveCustomerCart();renderCustomerShop()}
function changeCartQty(id,n){const p=get('products').find(x=>x.id===id),item=customerCart.find(x=>x.id===id);if(!item)return;item.qty+=n;if(item.qty<=0)customerCart=customerCart.filter(x=>x.id!==id);else if(p&&item.qty>p.stock){item.qty=p.stock;alert('Maksimal sesuai stok tersedia')}saveCustomerCart();renderCustomerShop()}
function removeCart(id){customerCart=customerCart.filter(x=>x.id!==id);saveCustomerCart();renderCustomerShop()}
function renderCustomerShop(){const box=$('#customerProducts');if(!box)return;const q=($('#customerSearch')?.value||'').toLowerCase(),products=get('products').filter(x=>x.name.toLowerCase().includes(q)||x.category.toLowerCase().includes(q));box.innerHTML=products.map(x=>`<div class="shop-card"><img src="${x.image}" alt="${x.name}" onerror="this.src='assets/logo-ump.jpg'"><div class="shop-card-body"><h3>${x.name}</h3><div class="shop-stock">${x.category} • Stok ${x.stock}</div><div class="shop-price">${rupiah(x.price)}</div><div class="wholesale-edit"><b>Atur barang grosir ini</b><label>Harga jual (Rp)<input id="whPrice-${x.id}" type="number" min="0" step="100" value="${Number(x.price)||0}"></label><label>Stok tersedia<input id="whStock-${x.id}" type="number" min="0" step="1" value="${Number(x.stock)||0}"></label><button class="btn btn-blue" type="button" onclick="saveWholesaleProduct(${x.id})">Simpan Harga & Stok</button></div><button class="btn btn-small" ${x.stock<=0?'disabled':''} onclick="addToCart(${x.id})">${x.stock<=0?'Stok Habis':'＋ Tambah ke Keranjang'}</button></div></div>`).join('')||'<div class="empty">Produk tidak ditemukan.</div>';const cart=$('#customerCart');if(!cart)return;cart.innerHTML=customerCart.length?customerCart.map(x=>`<div class="cart-item"><div><b>${x.name}</b><small style="display:block;color:#8fa6bf">${rupiah(x.price)} × ${x.qty}</small><div class="qty-row"><button class="qty-btn" onclick="changeCartQty(${x.id},-1)">−</button><b>${x.qty}</b><button class="qty-btn" onclick="changeCartQty(${x.id},1)">+</button></div></div><div style="text-align:right"><b>${rupiah(x.price*x.qty)}</b><div class="danger" style="margin-top:8px;cursor:pointer" onclick="removeCart(${x.id})">Hapus</div></div></div>`).join(''):'<div class="empty">Keranjang masih kosong.</div>';$('#cartCount').textContent=customerCart.reduce((s,x)=>s+x.qty,0)+' barang';$('#cartTotal').textContent=rupiah(customerCart.reduce((s,x)=>s+x.price*x.qty,0))}
function customerCheckout(){if(!customerCart.length)return alert('Keranjang masih kosong');const name=$('#customerName').value.trim(),phone=$('#customerPhone').value.trim(),payment=$('#customerPayment').value;if(!name)return alert('Isi nama customer');let products=get('products');for(const item of customerCart){const p=products.find(x=>x.id===item.id);if(!p||p.stock<item.qty)return alert('Stok '+item.name+' tidak mencukupi')}const total=customerCart.reduce((s,x)=>s+x.price*x.qty,0),transactions=get('transactions'),orderId='INV-'+Date.now().toString().slice(-8);for(const item of customerCart){const p=products.find(x=>x.id===item.id);p.stock-=item.qty;transactions.unshift({id:Date.now()+item.id,type:'Penjualan',product:item.name,qty:item.qty,total:item.price*item.qty,date:new Date().toISOString(),customer:name,phone,payment,orderId})}set('products',products);set('transactions',transactions);const orders=JSON.parse(localStorage.getItem('ump_customer_orders')||'[]');orders.unshift({orderId,name,phone,payment,total,items:[...customerCart],date:new Date().toISOString()});localStorage.setItem('ump_customer_orders',JSON.stringify(orders));customerCart=[];saveCustomerCart();$('#customerName').value='';$('#customerPhone').value='';$('#checkoutMessage').innerHTML=`<div class="success-box"><b>✓ Pembelian berhasil</b><br>No. transaksi: ${orderId}<br>Total: ${rupiah(total)} • ${payment}</div>`;render();renderCustomerShop()}
window.addToCart=addToCart;window.changeCartQty=changeCartQty;window.removeCart=removeCart;window.renderCustomerShop=renderCustomerShop;window.customerCheckout=customerCheckout;
setTimeout(renderCustomerShop,0);

// V15 Admin Chat
const ADMIN_CHAT_KEY='ump_customer_admin_chats';let activeChat=null; function aChats(){try{return JSON.parse(localStorage.getItem(ADMIN_CHAT_KEY)||'{}')}catch(e){return {}}} function saveA(a){localStorage.setItem(ADMIN_CHAT_KEY,JSON.stringify(a))}
function renderChatList(){let b=document.getElementById('adminChatList');if(!b)return;let a=aChats(),es=Object.entries(a).sort((x,y)=>(y[1].messages?.slice(-1)[0]?.time||'').localeCompare(x[1].messages?.slice(-1)[0]?.time||'')),tot=0;es.forEach(([id,c])=>tot+=(c.messages||[]).filter(m=>m.sender==='customer'&&!m.read).length);let bd=document.getElementById('adminChatBadge');if(bd){bd.textContent=tot;bd.style.display=tot?'inline-grid':'none'} b.innerHTML=es.length?es.map(([id,c])=>{let l=(c.messages||[]).slice(-1)[0],u=(c.messages||[]).filter(m=>m.sender==='customer'&&!m.read).length;return `<button class="chat-person ${activeChat===id?'active':''}" onclick="openAChat('${id}')"><span>${(c.name||'C')[0].toUpperCase()}</span><i><b>${c.name||c.username||'Customer'}</b><small>${l?l.text:'Belum ada pesan'}</small></i>${u?`<em>${u}</em>`:''}</button>`}).join(''):'<div class="empty">Belum ada chat customer.</div>'}
function openAChat(id){activeChat=id;let a=aChats(),c=a[id];if(!c)return;(c.messages||[]).forEach(m=>{if(m.sender==='customer')m.read=true});saveA(a);document.getElementById('adminChatEmpty').style.display='none';document.getElementById('adminChatActive').style.display='block';document.getElementById('adminChatName').textContent=c.name||c.username||'Customer';document.getElementById('adminChatPhone').textContent=c.phone||'';renderAMessages();renderChatList()} function renderAMessages(){if(!activeChat)return;let c=aChats()[activeChat],b=document.getElementById('adminChatMessages');if(!c||!b)return;b.innerHTML=(c.messages||[]).map(m=>`<div class="amsg ${m.sender==='admin'?'me':''}"><div>${String(m.text).replace(/</g,'&lt;')}</div><small>${new Date(m.time).toLocaleString('id-ID')}</small>${m.sender==='admin'?`<button class="chat-delete-btn" onclick="deleteAdminChatMessage(${m.id})">Hapus</button>`:''}</div>`).join('');b.scrollTop=b.scrollHeight}
document.getElementById('adminChatForm')?.addEventListener('submit',e=>{e.preventDefault();if(!activeChat)return;let i=document.getElementById('adminChatText'),t=i.value.trim();if(!t)return;let a=aChats();a[activeChat].messages.push({id:Date.now(),sender:'admin',text:t,time:new Date().toISOString(),read:false});saveA(a);i.value='';renderAMessages();renderChatList()});window.openAChat=openAChat;renderChatList();setInterval(()=>{renderChatList();if(activeChat)renderAMessages()},2000);


function saveWholesaleProduct(id){
 const priceInput=document.getElementById('whPrice-'+id),stockInput=document.getElementById('whStock-'+id);
 if(!priceInput||!stockInput)return;
 const price=Number(priceInput.value),stock=Number(stockInput.value);
 if(!Number.isFinite(price)||price<0||!Number.isInteger(stock)||stock<0){alert('Harga harus 0 atau lebih dan stok harus bilangan bulat 0 atau lebih.');return;}
 const products=get('products'),product=products.find(x=>Number(x.id)===Number(id));
 if(!product){alert('Produk tidak ditemukan.');return;}
 product.price=price;product.stock=stock;set('products',products);
 if(typeof render==='function')render();renderCustomerShop();alert('Harga dan stok barang grosir berhasil disimpan.');
}
window.saveWholesaleProduct=saveWholesaleProduct;

/* V18 Barang Grosir */
const WHOLESALE_CATALOG_KEY='ump_wholesale_catalog';
function wholesaleCatalog(){try{return JSON.parse(localStorage.getItem(WHOLESALE_CATALOG_KEY)||'{}')}catch(e){return {}}}
function showWholesaleAddGuide(){const el=document.getElementById('wholesaleCatalog');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});umpToast('Centang + Grosir pada produk, atur harga/minimal, lalu Simpan & Tampilkan ke Customer.','success')}window.showWholesaleAddGuide=showWholesaleAddGuide;
function renderWholesaleCatalog(){const box=document.getElementById('wholesaleCatalog');if(!box)return;const c=wholesaleCatalog(),ps=get('products');box.innerHTML=ps.length?`<div class="wh-bulk"><label class="wh-check"><input type="checkbox" id="whAll" onchange="toggleAllWholesale(this)"> Centang semua produk</label><span id="whCount" class="wh-count">0 dipilih</span><button type="button" class="btn btn-small" onclick="saveAllWholesale()">✓ Simpan &amp; Tampilkan Semua yang Dicentang</button></div><div class="table-wrap"><table><thead><tr><th><label class="wh-check"><input type="checkbox" id="whAllHead" onchange="toggleAllWholesale(this)" aria-label="Centang semua produk grosir"> ＋ Grosir</label></th><th>Produk</th><th>Harga Eceran</th><th>Harga Grosir</th><th>Min.</th><th>Satuan</th><th>Status Customer</th><th>Aksi</th></tr></thead><tbody>${ps.map(p=>{const x=c[p.id]||{};return `<tr><td><label class="wh-check"><input id="whe-${p.id}" class="wh-pick" type="checkbox" onchange="syncWholesaleAll()" ${x.enabled?'checked':''}> ＋ Grosir</label></td><td><b>${p.name}</b><div class="product-sub">Stok ${p.stock}</div></td><td>${rupiah(p.price)}</td><td><input id="whp-${p.id}" type="number" min="0" value="${Number(x.price||Math.round(p.price*.9))}" ></td><td><input id="whm-${p.id}" type="number" min="1" value="${Number(x.minQty||5)}" ></td><td><select id="whu-${p.id}">${['pcs','pak','dus','karton','set'].map(u=>`<option ${x.unit===u?'selected':''}>${u}</option>`).join('')}</select></td><td>${x.enabled?'<span class="badge green">● Tampil</span>':'<span class="badge muted">○ Belum tampil</span>'}</td><td><button class="btn btn-small" onclick="saveWholesaleCatalog(${p.id})">✓ Simpan & Tampilkan ke Customer</button></td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Belum ada produk utama. Tambahkan produk terlebih dahulu dari menu Produk & Stok.</div>';syncWholesaleAll()}
function syncWholesaleAll(){const picks=[...document.querySelectorAll('input.wh-pick')],n=picks.filter(x=>x.checked).length;['whAll','whAllHead'].forEach(i=>{const e=document.getElementById(i);if(e){e.checked=picks.length>0&&n===picks.length;e.indeterminate=n>0&&n<picks.length}});const c=document.getElementById('whCount');if(c)c.textContent=n+' dari '+picks.length+' dipilih'}window.syncWholesaleAll=syncWholesaleAll;
function toggleAllWholesale(master){document.querySelectorAll('input.wh-pick').forEach(x=>x.checked=master.checked);syncWholesaleAll()}window.toggleAllWholesale=toggleAllWholesale;
function saveAllWholesale(){const ps=get('products'),c=wholesaleCatalog();let on=0;for(const p of ps){const e=document.getElementById('whe-'+p.id);if(!e)continue;const price=Number(document.getElementById('whp-'+p.id).value);if(!Number.isFinite(price)||price<0){alert('Harga grosir untuk "'+p.name+'" tidak valid.');return}c[p.id]={enabled:e.checked,price,minQty:Math.max(1,Number(document.getElementById('whm-'+p.id).value)||1),unit:document.getElementById('whu-'+p.id).value};if(e.checked)on++}localStorage.setItem(WHOLESALE_CATALOG_KEY,JSON.stringify(c));renderWholesaleCatalog();umpToast(on+' barang grosir tampil di toko Customer.','success')}window.saveAllWholesale=saveAllWholesale;
function saveWholesaleCatalog(id){let c=wholesaleCatalog();const enabled=document.getElementById('whe-'+id).checked;c[id]={enabled,price:Number(document.getElementById('whp-'+id).value),minQty:Math.max(1,Number(document.getElementById('whm-'+id).value)),unit:document.getElementById('whu-'+id).value};localStorage.setItem(WHOLESALE_CATALOG_KEY,JSON.stringify(c));renderWholesaleCatalog();umpToast(enabled?'Barang grosir aktif dan sekarang dapat dipesan Customer.':'Barang grosir dinonaktifkan dari toko Customer.','success')}window.saveWholesaleCatalog=saveWholesaleCatalog;
const WHOLESALE_KEY='ump_wholesale_history';
function wholesaleHistory(){try{return JSON.parse(localStorage.getItem(WHOLESALE_KEY)||'[]')}catch(e){return []}}
function renderWholesale(){
 renderWholesaleCatalog();
 const sel=document.getElementById('wholesaleProduct'),box=document.getElementById('wholesaleHistory');if(!sel||!box)return;
 const ps=get('products');const current=sel.value;sel.innerHTML='<option value="">Pilih produk...</option>'+ps.map(p=>`<option value="${p.id}">${p.name} — Stok ${p.stock}</option>`).join('');if(current)sel.value=current;
 const h=wholesaleHistory();box.innerHTML=h.length?`<div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Produk</th><th>Supplier</th><th>Qty</th><th>Harga Beli</th><th>Total</th></tr></thead><tbody>${h.slice(0,30).map(x=>`<tr><td>${new Date(x.date).toLocaleString('id-ID')}</td><td>${x.product}</td><td>${x.supplier}</td><td><b>+${x.qty}</b></td><td>${rupiah(x.price)}</td><td>${rupiah(x.qty*x.price)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Belum ada pembelian grosir.</div>';
}
document.getElementById('wholesaleForm')?.addEventListener('submit',e=>{e.preventDefault();const id=Number(document.getElementById('wholesaleProduct').value),supplier=document.getElementById('wholesaleSupplier').value.trim(),qty=Number(document.getElementById('wholesaleQty').value),price=Number(document.getElementById('wholesalePrice').value),note=document.getElementById('wholesaleNote').value.trim();if(!id||!supplier||qty<1)return alert('Lengkapi data grosir');let ps=get('products'),p=ps.find(x=>x.id===id);if(!p)return alert('Produk tidak ditemukan');const before=p.stock;p.stock+=qty;set('products',ps);let h=wholesaleHistory();h.unshift({id:Date.now(),productId:id,product:p.name,supplier,qty,price,note,before,after:p.stock,date:new Date().toISOString()});localStorage.setItem(WHOLESALE_KEY,JSON.stringify(h));let sh=JSON.parse(localStorage.getItem('ump_stock_history')||'[]');sh.unshift({id:Date.now()+1,productId:id,product:p.name,type:'Stok Masuk Grosir',qty,before,after:p.stock,note:'Supplier: '+supplier+(note?' — '+note:''),date:new Date().toISOString(),admin:'Admin'});localStorage.setItem('ump_stock_history',JSON.stringify(sh));e.target.reset();renderWholesale();if(typeof render==='function')render();alert('Barang grosir berhasil ditambahkan. Stok '+p.name+' sekarang '+p.stock)});
renderWholesale();

function deleteAdminChatMessage(mid){if(!activeChat)return;let a=aChats(),c=a[activeChat];if(!c)return;let m=(c.messages||[]).find(x=>String(x.id)===String(mid));if(!m||m.sender!=='admin'||!confirm('Hapus pesan ini?'))return;c.messages=c.messages.filter(x=>String(x.id)!==String(mid));a[activeChat]=c;saveA(a);renderAMessages();renderChatList()}window.deleteAdminChatMessage=deleteAdminChatMessage;


// ===== UPLOAD CSV PRODUK =====
function parseCSV(text){
    text=text.replace(/^\uFEFF/,'');
    const first=text.split(/\r?\n/)[0];
    const sep=[';','\t',','].sort((a,b)=>first.split(b).length-first.split(a).length)[0];
    const rows=[];let row=[],cell='',quoted=false;
    for(let i=0;i<text.length;i++){
        const c=text[i];
        if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else quoted=false}else cell+=c}
        else if(c==='"'&&!cell)quoted=true;
        else if(c===sep){row.push(cell);cell=''}
        else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell=''}
        else cell+=c;
    }
    if(cell||row.length){row.push(cell);rows.push(row)}
    return rows.filter(r=>r.some(v=>v.trim()));
}
const CSV_COLUMNS={name:['nama','nama produk','name','produk'],category:['kategori','category'],price:['harga','price'],stock:['stok','stock','jumlah'],description:['deskripsi','description','keterangan'],image:['gambar','foto','image','url gambar']};
// "Rp 185.000", "185,000" dan "185000,00" semuanya dibaca 185000
const csvNumber=v=>{const s=String(v).replace(/[.,]\d{1,2}\s*$/,'').replace(/\D/g,'');return s?Number(s):NaN};

function readProductsCSV(text){
    const [head,...rows]=parseCSV(text);
    if(!head)throw new Error('File CSV kosong.');
    const names=head.map(h=>h.trim().toLowerCase()),col={};
    for(const key in CSV_COLUMNS)col[key]=names.findIndex(n=>CSV_COLUMNS[key].includes(n));
    if(col.name<0)throw new Error('Kolom "nama" tidak ditemukan. Pakai baris judul seperti di contoh CSV.');
    const products=get('products'),errors=[];let added=0,updated=0,id=Date.now();
    rows.forEach((r,i)=>{
        const val=k=>col[k]<0?'':String(r[col[k]]??'').trim().replace(/[<>]/g,'');
        const name=val('name');
        if(!name)return errors.push('Baris '+(i+2)+': nama kosong');
        const data={name};
        for(const k of ['category','description','image'])if(val(k))data[k]=val(k).replace(/"/g,'');
        for(const k of ['price','stock'])if(val(k)){const n=csvNumber(val(k));if(Number.isNaN(n))return errors.push('Baris '+(i+2)+': '+(k==='price'?'harga':'stok')+' bukan angka');data[k]=n}
        const old=products.find(p=>p.name.trim().toLowerCase()===name.toLowerCase());
        if(old){Object.assign(old,data);updated++}
        else if(data.price===undefined)errors.push('Baris '+(i+2)+': harga wajib untuk produk baru');
        else{products.push({id:id++,category:'Lainnya',stock:0,description:'',image:'assets/logo-ump.jpg',...data});added++}
    });
    return {products,added,updated,errors};
}

$('#csvFile')?.addEventListener('change',async e=>{
    const file=e.target.files[0];if(!file)return;
    try{
        await window.umpSync();
        const result=readProductsCSV(await file.text());
        const skipped=result.errors.length?`\n\n${result.errors.length} baris dilewati:\n`+result.errors.slice(0,5).join('\n'):'';
        if(!result.added&&!result.updated)return alert('Tidak ada produk yang bisa diimpor.'+skipped);
        if(!confirm(`${result.added} produk baru, ${result.updated} produk diperbarui.${skipped}\n\nSimpan?`))return;
        set('products',result.products);render();fillSelects();
        umpToast('CSV berhasil diimpor.');
    }catch(error){alert('Gagal mengimpor: '+error.message)}
    finally{e.target.value=''}
});
window.downloadCsvTemplate=()=>{
    const csv='\uFEFFnama;kategori;harga;stok;deskripsi;gambar\nKampas Rem Belakang;Rem;45000;20;Cocok untuk Beat dan Vario;\n';
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='contoh-produk.csv';a.click();
};
// Segarkan tabel saat ada data dari perangkat lain
window.addEventListener('ump:realtime',()=>{
    if(document.activeElement?.matches('#orderAdminTable input,#orderAdminTable select'))return;
    const picked=selectedOrderIds();render();fillSelectsIfClosed();
    $$('input.order-pick').forEach(x=>x.checked=picked.includes(x.value));
});
function fillSelectsIfClosed(){if(!$('.modal.open'))fillSelects()}

// Beri label pada sel tabel agar di HP bisa tampil sebagai kartu
function labelTables(){
    $$('.main table').forEach(t=>{
        const heads=[...t.querySelectorAll('thead th')].map(h=>h.textContent.trim());
        if(!heads.length)return;
        t.classList.add('stacked');
        t.querySelectorAll('tbody tr').forEach(r=>[...r.children].forEach((c,i)=>{if(heads[i])c.dataset.label=heads[i]}));
    });
}
new MutationObserver(labelTables).observe($('.main'),{childList:true,subtree:true});
labelTables();
