document.addEventListener('DOMContentLoaded', function () {
    initSidebar();
    initToggles();
    initModals();
    initBulkSelect();
    initImageUpload();
    initTableSort();
    initCharts();
    autoHideAlerts();
});

// ── SIDEBAR ──────────────────────────────────────────────
function initSidebar() {
    var sidebar = document.querySelector('.sidebar');
    var toggleBtn = document.querySelector('#sidebar-toggle');
    if (!sidebar || !toggleBtn) return;

    toggleBtn.addEventListener('click', function () {
        sidebar.classList.toggle('open');
    });

    document.addEventListener('click', function (e) {
        if (!sidebar.contains(e.target) && !toggleBtn.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    });

    // active link
    document.querySelectorAll('.s-link').forEach(function (link) {
        link.classList.remove('active');
        if (link.getAttribute('href') === window.location.pathname) {
            link.classList.add('active');
        }
    });
}

// ── TOGGLE SWITCHES ──────────────────────────────────────
function initToggles() {
    document.querySelectorAll('.toggle input').forEach(function (input) {
        input.addEventListener('change', function () {
            var url = input.dataset.url;
            var id = input.dataset.id;
            if (!url || !id) return;

            fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'RequestVerificationToken': getToken()
                },
                body: JSON.stringify({ id: id, value: input.checked })
            }).catch(function () {
                input.checked = !input.checked;
            });
        });
    });
}

// ── MODALS ───────────────────────────────────────────────
function initModals() {
    document.querySelectorAll('[data-modal]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            openModal(btn.dataset.modal);
        });
    });

    document.querySelectorAll('.modal-close, .modal-bg').forEach(function (el) {
        el.addEventListener('click', function (e) {
            if (e.target === el) {
                el.closest('.modal-bg').classList.remove('open');
                document.body.style.overflow = '';
            }
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-bg.open').forEach(function (m) {
                m.classList.remove('open');
                document.body.style.overflow = '';
            });
        }
    });
}

function openModal(id) {
    var m = document.querySelector('#' + id);
    if (m) { m.classList.add('open'); document.body.style.overflow = 'hidden'; }
}
function closeModal(id) {
    var m = document.querySelector('#' + id);
    if (m) { m.classList.remove('open'); document.body.style.overflow = ''; }
}

// ── BULK SELECT ──────────────────────────────────────────
function initBulkSelect() {
    var selectAll = document.querySelector('#select-all');
    var rowChecks = document.querySelectorAll('.row-check');
    var bulkBar = document.querySelector('.bulk-bar');
    if (!selectAll) return;

    selectAll.addEventListener('change', function () {
        rowChecks.forEach(function (cb) { cb.checked = selectAll.checked; });
        updateBulk();
    });

    rowChecks.forEach(function (cb) {
        cb.addEventListener('change', function () {
            selectAll.checked = Array.from(rowChecks).every(function (c) { return c.checked; });
            selectAll.indeterminate = !selectAll.checked && Array.from(rowChecks).some(function (c) { return c.checked; });
            updateBulk();
        });
    });

    function updateBulk() {
        var count = Array.from(rowChecks).filter(function (c) { return c.checked; }).length;
        if (bulkBar) {
            bulkBar.style.display = count > 0 ? 'flex' : 'none';
            var el = bulkBar.querySelector('.bulk-count');
            if (el) el.textContent = count + ' seçildi';
        }
    }
}

function bulkAction(action) {
    var selected = Array.from(document.querySelectorAll('.row-check:checked')).map(function (c) { return c.value; });
    if (!selected.length) return;
    if (action === 'delete' && !confirm(selected.length + ' elementi silmək istədiyinizdən əminsiniz?')) return;

    fetch('/Admin/BulkAction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'RequestVerificationToken': getToken() },
        body: JSON.stringify({ ids: selected.map(Number), action: action })
    }).then(function (r) { if (r.ok) location.reload(); });
}

// ── IMAGE UPLOAD ─────────────────────────────────────────
function initImageUpload() {
    document.querySelectorAll('.upload-zone').forEach(function (zone) {
        var input = zone.querySelector('input[type="file"]');
        var preview = document.querySelector(zone.dataset.preview || '.img-preview');

        zone.addEventListener('click', function () { if (input) input.click(); });

        zone.addEventListener('dragover', function (e) { e.preventDefault(); zone.classList.add('over'); });
        zone.addEventListener('dragleave', function () { zone.classList.remove('over'); });
        zone.addEventListener('drop', function (e) {
            e.preventDefault();
            zone.classList.remove('over');
            handleFiles(e.dataTransfer.files);
        });

        if (input) {
            input.addEventListener('change', function () { handleFiles(input.files); });
        }

        function handleFiles(files) {
            Array.from(files).forEach(function (file) {
                if (!file.type.startsWith('image/')) return;
                var reader = new FileReader();
                reader.onload = function (e) {
                    if (!preview) return;
                    var item = document.createElement('div');
                    item.className = 'img-preview-item';
                    item.innerHTML = '<img src="' + e.target.result + '" alt=""><button class="img-remove" type="button">✕</button>';
                    item.querySelector('.img-remove').addEventListener('click', function () { item.remove(); });
                    preview.appendChild(item);
                };
                reader.readAsDataURL(file);
            });
        }
    });
}

// ── TABLE SORT ───────────────────────────────────────────
function initTableSort() {
    document.querySelectorAll('.tbl th[data-sort]').forEach(function (th) {
        th.style.cursor = 'pointer';
        th.addEventListener('click', function () {
            var table = th.closest('.tbl');
            var idx = Array.from(th.parentElement.children).indexOf(th);
            var asc = th.dataset.dir !== 'asc';
            th.dataset.dir = asc ? 'asc' : 'desc';

            th.parentElement.querySelectorAll('th').forEach(function (t) {
                var icon = t.querySelector('.sort-icon');
                if (icon) icon.remove();
            });
            var icon = document.createElement('span');
            icon.className = 'sort-icon';
            icon.style.cssText = 'margin-left:.3rem;font-size:.7rem;opacity:.7;';
            icon.textContent = asc ? '▲' : '▼';
            th.appendChild(icon);

            var tbody = table.querySelector('tbody');
            var rows = Array.from(tbody.querySelectorAll('tr'));
            rows.sort(function (a, b) {
                var aVal = a.cells[idx] ? a.cells[idx].textContent.trim() : '';
                var bVal = b.cells[idx] ? b.cells[idx].textContent.trim() : '';
                var aNum = parseFloat(aVal.replace(/[^0-9.-]/g, ''));
                var bNum = parseFloat(bVal.replace(/[^0-9.-]/g, ''));
                var cmp = isNaN(aNum) || isNaN(bNum) ? aVal.localeCompare(bVal, 'az') : aNum - bNum;
                return asc ? cmp : -cmp;
            });
            rows.forEach(function (row) { tbody.appendChild(row); });
        });
    });
}

// ── CHARTS ───────────────────────────────────────────────
function initCharts() {
    if (typeof Chart === 'undefined') return;

    Chart.defaults.color = '#8b8fa8';
    Chart.defaults.borderColor = 'rgba(255,255,255,0.06)';
    Chart.defaults.font.family = "'DM Sans', sans-serif";

    // Revenue line chart
    var revenueCanvas = document.querySelector('#revenue-chart');
    if (revenueCanvas) {
        var values = revenueCanvas.dataset.values ? JSON.parse(revenueCanvas.dataset.values) : [];
        new Chart(revenueCanvas, {
            type: 'line',
            data: {
                labels: ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'İyn', 'İyl', 'Avq', 'Sen', 'Okt', 'Noy', 'Dek'],
                datasets: [{
                    label: 'Gəlir (₼)',
                    data: values,
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99,102,241,0.08)',
                    borderWidth: 2.5,
                    pointRadius: 4,
                    pointBackgroundColor: '#6366f1',
                    pointBorderColor: '#151820',
                    pointBorderWidth: 2,
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#1c2030', borderColor: 'rgba(255,255,255,.1)',
                        borderWidth: 1, padding: 10,
                        callbacks: { label: function (ctx) { return ' ' + ctx.parsed.y.toFixed(2) + ' ₼'; } }
                    }
                },
                scales: {
                    x: { grid: { display: false } },
                    y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { callback: function (v) { return v + ' ₼'; } } }
                }
            }
        });
    }

    // Order status donut
    var statusCanvas = document.querySelector('#order-status-chart');
    if (statusCanvas) {
        var vals = statusCanvas.dataset.values ? JSON.parse(statusCanvas.dataset.values) : [];
        new Chart(statusCanvas, {
            type: 'doughnut',
            data: {
                labels: ['Gözlənilir', 'Göndərildi', 'Çatdırıldı', 'Ləğv'],
                datasets: [{
                    data: vals,
                    backgroundColor: ['#eab308', '#38bdf8', '#22c55e', '#ef4444'],
                    borderColor: '#151820', borderWidth: 3, hoverOffset: 6
                }]
            },
            options: {
                responsive: true, maintainAspectRatio: false, cutout: '72%',
                plugins: { legend: { position: 'bottom', labels: { padding: 14, boxWidth: 12 } } }
            }
        });
    }

    // Categories bar
    var catCanvas = document.querySelector('#cat-chart');
    if (catCanvas) {
        var catLabels = catCanvas.dataset.labels ? JSON.parse(catCanvas.dataset.labels) : [];
        var catVals = catCanvas.dataset.values ? JSON.parse(catCanvas.dataset.values) : [];
        new Chart(catCanvas, {
            type: 'bar',
            data: {
                labels: catLabels,
                datasets: [{
                    label: 'Satış',
                    data: catVals,
                    backgroundColor: 'rgba(99,102,241,0.6)',
                    borderColor: '#6366f1', borderWidth: 1.5, borderRadius: 6
                }]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false } },
                    y: { grid: { color: 'rgba(255,255,255,0.04)' } }
                }
            }
        });
    }
}

// ── AUTO HIDE ALERTS ─────────────────────────────────────
function autoHideAlerts() {
    document.querySelectorAll('.alert[data-hide]').forEach(function (el) {
        var delay = parseInt(el.dataset.hide || '4000');
        setTimeout(function () {
            el.style.transition = 'opacity .4s';
            el.style.opacity = '0';
            setTimeout(function () { el.remove(); }, 400);
        }, delay);
    });
}

// ── ADMIN TOAST ───────────────────────────────────────────
function adminToast(msg, type) {
    type = type || 'success';
    var wrap = document.querySelector('.admin-toast-wrap');
    if (!wrap) {
        wrap = document.createElement('div');
        wrap.className = 'admin-toast-wrap';
        wrap.style.cssText = 'position:fixed;top:80px;right:1.5rem;z-index:9999;display:flex;flex-direction:column;gap:.5rem;';
        document.body.appendChild(wrap);
    }

    var colors = {
        success: { bg: 'rgba(34,197,94,.12)', border: 'rgba(34,197,94,.3)', color: '#22c55e', icon: '✓' },
        error: { bg: 'rgba(239,68,68,.12)', border: 'rgba(239,68,68,.3)', color: '#ef4444', icon: '✕' },
        warning: { bg: 'rgba(234,179,8,.12)', border: 'rgba(234,179,8,.3)', color: '#eab308', icon: '⚠' },
        info: { bg: 'rgba(56,189,248,.12)', border: 'rgba(56,189,248,.3)', color: '#38bdf8', icon: 'ℹ' }
    };
    var c = colors[type] || colors.info;

    var el = document.createElement('div');
    el.style.cssText = 'background:' + c.bg + ';border:1px solid ' + c.border + ';color:' + c.color + ';padding:.7rem 1rem;border-radius:10px;font-size:.85rem;font-weight:600;display:flex;align-items:center;gap:.6rem;min-width:260px;box-shadow:0 4px 20px rgba(0,0,0,.4);animation:slideIn .3s ease;';
    el.innerHTML = '<span>' + c.icon + '</span><span>' + msg + '</span>';
    wrap.appendChild(el);

    setTimeout(function () {
        el.style.transition = 'all .3s';
        el.style.opacity = '0';
        el.style.transform = 'translateX(60px)';
        setTimeout(function () { el.remove(); }, 300);
    }, 3500);
}

// ── HELPERS ───────────────────────────────────────────────
function getToken() {
    var el = document.querySelector('input[name="__RequestVerificationToken"]');
    return el ? el.value : '';
}