document.addEventListener('DOMContentLoaded', function () {

    // ── Navbar scroll ────────────────────────────────
    window.addEventListener('scroll', function () {
        document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 30);
    }, { passive: true });

    // ── Category filter ──────────────────────────────
    document.querySelectorAll('.cat-pill').forEach(function (pill) {
        pill.addEventListener('click', function () {
            document.querySelectorAll('.cat-pill').forEach(function (p) { p.classList.remove('active'); });
            pill.classList.add('active');
            var cat = pill.dataset.cat;
            document.querySelectorAll('.book-card').forEach(function (card) {
                card.style.display = (cat === 'all' || card.dataset.cat === cat) ? '' : 'none';
            });
        });
    });

    // ── Search ───────────────────────────────────────
    var searchInp = document.getElementById('search-inp');
    if (searchInp) {
        searchInp.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') doSearch();
        });
    }

});

// ── Search ───────────────────────────────────────────
function doSearch() {
    var q = document.getElementById('search-inp').value.trim();
    if (q) window.location.href = '/Books?search=' + encodeURIComponent(q);
}

// ── Cart ─────────────────────────────────────────────
var cartCount = 0;

function addCart(id, btn) {
    cartCount++;
    var countEl = document.getElementById('cart-count');
    if (countEl) countEl.textContent = cartCount;

    var orig = btn.innerHTML;
    btn.innerHTML = '✓ Əlavə edildi';
    btn.disabled = true;

    toast('Səbətə əlavə edildi 🛒', 'ok');

    setTimeout(function () {
        btn.innerHTML = orig;
        btn.disabled = false;
    }, 2000);

    // öz controller-ini bura yaz:
    // fetch('/Cart/Add', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({ bookId: id, quantity: 1 })
    // });
}

// ── Wishlist ─────────────────────────────────────────
function toggleWish(btn) {
    btn.classList.toggle('on');
    btn.textContent = btn.classList.contains('on') ? '❤️' : '🤍';
    toast(btn.classList.contains('on') ? 'İstəklərə əlavə edildi ❤️' : 'İstəklərdən silindi', 'ok');

    // öz controller-ini bura yaz:
    // fetch('/Wishlist/Toggle', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({ bookId: btn.dataset.id })
    // });
}

// ── Toast ─────────────────────────────────────────────
function toast(msg, type) {
    type = type || 'ok';
    var wrap = document.getElementById('toasts');
    if (!wrap) return;

    var el = document.createElement('div');
    el.className = 'toast ' + type;
    el.innerHTML = '<span>' + (type === 'ok' ? '✅' : '❌') + '</span><span>' + msg + '</span>';
    wrap.appendChild(el);

    setTimeout(function () {
        el.style.transition = 'all .3s';
        el.style.opacity = '0';
        el.style.transform = 'translateX(80px)';
        setTimeout(function () { el.remove(); }, 300);
    }, 3000);
}