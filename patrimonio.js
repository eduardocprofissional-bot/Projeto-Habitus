// ════════════════════════════════════════════════════════
//  PATRIMÔNIO LÍQUIDO — snapshot mensal de ativos
// ════════════════════════════════════════════════════════

const PAT_COLS = [
  { k: 'investido', n: 'Investido',  e: '', color: '#2E7D32',
    defaults: ['XP Investimentos', 'BTG Investimentos', 'Ações HTX'] },
  { k: 'guardado',  n: 'Guardado',   e: '', color: '#4A7B8B',
    defaults: ['NU Reserva'] },
  { k: 'bens',      n: 'Bens',       e: '', color: '#8B7028',
    defaults: ['MacBook', 'Celular', 'Cadeira', 'Mesa'] },
];

const patrimonio = (() => {
  let _year, _month;
  let _snap = null;
  let _lineChart = null;
  let _history = [];
  let _loaded = false;

  // ── Init / Activate ────────────────────────────────────

  async function init() {
    if (!_loaded) {
      const d = new Date();
      _year = d.getFullYear();
      _month = d.getMonth();
      _renderMonthBar();
      await _loadAll();
      _loaded = true;
    }
  }

  function onActivate() {
    if (!_loaded) { init(); return; }
    _renderLineChart(); // cria/recria chart agora que a página está visível
  }

  // ── Month bar ──────────────────────────────────────────

  function _renderMonthBar() {
    const MN = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
    const bar = document.getElementById('patMonthBar');
    if (!bar) return;
    let h = MN.map((m, i) =>
      `<button class="month-btn ${i === _month ? 'active' : ''}" onclick="patrimonio._switchMonth(${i})">${m}</button>`
    ).join('');
    h += `<div class="year-nav">
      <button class="year-btn" onclick="patrimonio._switchYear(-1)">‹</button>
      <span class="year-label">${_year}</span>
      <button class="year-btn" onclick="patrimonio._switchYear(1)">›</button>
    </div>`;
    bar.innerHTML = h;
  }

  function _switchMonth(m) { _month = m; _renderMonthBar(); _loadSnap(); }
  function _switchYear(d)  { _year += d; _renderMonthBar(); _loadSnap(); }

  // ── Persistência ───────────────────────────────────────

  async function _loadAll() {
    const r = await dataManager.loadAllPatrimonio();
    _history = r.data || [];
    await _loadSnap();
  }

  async function _loadSnap() {
    const r = await dataManager.loadPatrimonio(_year, _month);
    _snap = r.data || _emptySnap();
    _renderTotal();
    _renderGrid();
    // chart só quando já ativado (página visível)
    if (_loaded) _renderLineChart();
  }

  function _emptySnap() {
    const s = {};
    PAT_COLS.forEach(col => { s[col.k] = col.defaults.map(n => ({ name: n, value: 0 })); });
    return s;
  }

  async function saveSnapshot() {
    if (!_snap) return;
    await dataManager.savePatrimonio(_year, _month, _snap);
    const existing = _history.findIndex(h => h.year === _year && h.month === _month);
    const entry = { year: _year, month: _month, data: _snap };
    if (existing >= 0) _history[existing] = entry;
    else { _history.push(entry); _history.sort((a,b) => a.year !== b.year ? a.year - b.year : a.month - b.month); }
    _renderLineChart();
    _showToast('Snapshot salvo com sucesso!');
  }

  // ── Render ─────────────────────────────────────────────

  function _renderTotal() {
    const el = document.getElementById('plTotalValue');
    const sub = document.getElementById('plTotalSub');
    if (!el || !_snap) return;
    const total = _calcTotal(_snap);
    el.textContent = _fmt(total);
    const MNF = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
    if (sub) sub.textContent = `Snapshot de ${MNF[_month]}/${_year}`;
  }

  function _calcTotal(snap) {
    return PAT_COLS.reduce((sum, col) => sum + (snap[col.k] || []).reduce((s, i) => s + (i.value || 0), 0), 0);
  }

  function _renderGrid() {
    const el = document.getElementById('patrimonioGrid');
    if (!el || !_snap) return;
    el.innerHTML = PAT_COLS.map(col => _renderCol(col)).join('');
  }

  function _renderCol(col) {
    const items = _snap[col.k] || [];
    const total = items.reduce((s, i) => s + (i.value || 0), 0);
    const rows = items.map((item, idx) => `
      <div class="pat-item">
        <div class="pat-item-name">${item.name}</div>
        <div class="pat-item-val"
          contenteditable="true"
          data-col="${col.k}" data-idx="${idx}"
          onblur="patrimonio._editValue(this)"
          onkeydown="if(event.key==='Enter'){this.blur();return false}"
        >${_fmtNum(item.value)}</div>
        <button class="pat-del-btn" onclick="patrimonio._delItem('${col.k}',${idx})">✕</button>
      </div>`).join('');
    return `<div class="pat-col-card">
      <div class="pat-col-title" style="color:${col.color}">
        <span style="font-size:20px">${col.e}</span> ${col.n}
      </div>
      ${rows}
      <button class="pat-add-btn" onclick="patrimonio._addItem('${col.k}')">＋ Adicionar item</button>
      <div class="pat-col-total">
        <span>Total ${col.n}</span>
        <span class="pat-col-total-val" style="color:${col.color}">${_fmt(total)}</span>
      </div>
    </div>`;
  }

  function _renderLineChart() {
    const canvas = document.getElementById('patLineChart');
    if (!canvas) return;

    const MN = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
    const labels = _history.map(h => `${MN[h.month]}/${String(h.year).slice(-2)}`);
    const totals = _history.map(h => _calcTotal(h.data));
    const byCol = PAT_COLS.map(col => ({
      label: col.n,
      data: _history.map(h => (h.data[col.k] || []).reduce((s, i) => s + (i.value || 0), 0)),
      borderColor: col.color,
      backgroundColor: col.color + '22',
      tension: 0.3, fill: false,
    }));

    if (_lineChart) { _lineChart.destroy(); _lineChart = null; }

    if (labels.length === 0) return;

    _lineChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          { label: 'Total PL', data: totals, borderColor: '#8B1A1A', backgroundColor: 'rgba(139,26,26,.08)',
            borderWidth: 3, tension: 0.3, fill: true, pointRadius: 5, pointBackgroundColor: '#8B1A1A' },
          ...byCol,
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } },
          tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ${_fmt(ctx.raw)}` } }
        },
        scales: {
          y: { ticks: { callback: v => 'R$ ' + (v/1000).toFixed(0) + 'k' }, grid: { color: '#f0ebe3' } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  // ── Edição inline ──────────────────────────────────────

  function _editValue(el) {
    const col = el.dataset.col;
    const idx = parseInt(el.dataset.idx);
    const raw = el.textContent.replace(/[^\d,\.]/g, '').replace(',', '.');
    const value = parseFloat(raw) || 0;
    if (_snap && _snap[col] && _snap[col][idx] !== undefined) {
      _snap[col][idx].value = value;
      el.textContent = _fmtNum(value);
    }
    _renderTotal();
  }

  function _addItem(colKey) {
    const name = prompt('Nome do item:');
    if (!name?.trim()) return;
    if (!_snap[colKey]) _snap[colKey] = [];
    _snap[colKey].push({ name: name.trim(), value: 0 });
    _renderGrid();
    _renderTotal();
  }

  function _delItem(colKey, idx) {
    if (!confirm('Remover este item?')) return;
    _snap[colKey].splice(idx, 1);
    _renderGrid();
    _renderTotal();
  }

  // ── Helpers ────────────────────────────────────────────

  function _fmt(v) {
    return 'R$ ' + (v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function _fmtNum(v) {
    return (v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function _showToast(msg) {
    let t = document.getElementById('habitusToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'habitusToast';
      t.style.cssText = 'position:fixed;bottom:32px;right:32px;background:var(--wine);color:white;padding:12px 22px;border-radius:10px;font-size:13px;font-weight:600;z-index:9999;box-shadow:0 4px 16px rgba(0,0,0,.2);transition:opacity .3s';
      document.body.appendChild(t);
    }
    t.textContent = msg; t.style.opacity = '1';
    setTimeout(() => { t.style.opacity = '0'; }, 2200);
  }

  return { init, onActivate, saveSnapshot, _switchMonth, _switchYear, _editValue, _addItem, _delItem };
})();

document.addEventListener('DOMContentLoaded', () => { patrimonio.init(); });
