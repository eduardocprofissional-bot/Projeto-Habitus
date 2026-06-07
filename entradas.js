// ════════════════════════════════════════════════════════
//  ADMINISTRAÇÃO DE ENTRADAS — planejamento anual de renda
// ════════════════════════════════════════════════════════

const entradas = (() => {
  const MNF = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  // Categorias exibidas na tabela (sem Custos Variáveis)
  const ENT_CATS = ['fixos','investimento','educacao','conforto','generosidade','metas','reservas'];

  let _year = new Date().getFullYear();
  let _data = {}; // { "1": { fixos: 2100, investimento: 2800, ... }, "2": { ... }, ... }

  // ── Helpers ────────────────────────────────────────────────

  function _getCat(k) {
    return (typeof CATS !== 'undefined' ? CATS : []).find(c => c.k === k) || { n: k, c: '#888' };
  }

  // Income comes from allData (Dashboard) — synchronized, not stored here
  function _inc(month1) {
    const key = _year + '-' + (month1 - 1); // allData uses 0-indexed months
    return (typeof allData !== 'undefined' && allData[key]) ? (allData[key].inc || 0) : 0;
  }

  function _allocSum(month1) {
    return ENT_CATS.reduce((s, k) => s + ((_data[month1] || {})[k] || 0), 0);
  }

  function _fmtVal(v) {
    return v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function _R(v) { return 'R$ ' + _fmtVal(Math.abs(v)); }

  function _saldoClass(v) {
    if (Math.abs(v) < 0.01) return 'ent-saldo-ok';
    return v < 0 ? 'ent-saldo-neg' : 'ent-saldo-pos';
  }

  function _saldoText(v) {
    if (Math.abs(v) < 0.01) return _R(0);
    return (v < 0 ? '−' : '+') + _R(v);
  }

  // ── Persistence ────────────────────────────────────────────

  async function _load() {
    const r = await dataManager.loadEntradas(_year);
    _data = r.data || {};
  }

  function _save() {
    dataManager.saveEntradas(_year, _data).catch(() => {});
  }

  // ── Year Tabs ──────────────────────────────────────────────

  function _renderYearTabs() {
    const el = document.getElementById('entradasYearTabs');
    if (!el) return;
    const years = [_year - 1, _year, _year + 1];
    el.innerHTML = years.map(y =>
      `<button class="hist-year-tab ${y === _year ? 'active' : ''}" onclick="entradas.setYear(${y})">${y}</button>`
    ).join('');
  }

  async function setYear(y) {
    _year = y;
    await _load();
    _renderYearTabs();
    _render();
  }

  // ── Full Render ────────────────────────────────────────────

  function _render() {
    const el = document.getElementById('entradasTableWrap');
    if (!el) return;

    const colHeaders = ENT_CATS.map(k => {
      const cat = _getCat(k);
      return `<th class="ent-cat-hd" style="border-bottom-color:${cat.c}">${cat.n}</th>`;
    }).join('');

    let rows = '';
    const totals = Object.fromEntries(ENT_CATS.map(k => [k, 0]));
    let totalInc = 0, totalUnalloc = 0;

    for (let m = 1; m <= 12; m++) {
      const inc = _inc(m);
      totalInc += inc;
      const md = _data[m] || {};
      const alloc = _allocSum(m);
      const unalloc = inc - alloc;
      totalUnalloc += unalloc;

      const catCells = ENT_CATS.map(k => {
        totals[k] += md[k] || 0;
        return `<td class="ent-cell-val"><input type="number" min="0" step="0.01"
          value="${md[k] || ''}" placeholder="0"
          data-m="${m}" data-k="${k}"
          onchange="entradas.handleEdit(${m},'${k}',this.value)"></td>`;
      }).join('');

      rows += `<tr class="ent-row">
        <td class="ent-month">${MNF[m-1]}</td>
        <td class="ent-income">${inc > 0 ? _R(inc) : '<span class="ent-dash">—</span>'}</td>
        ${catCells}
        <td class="ent-saldo ${_saldoClass(unalloc)}" id="ent-saldo-${m}">${_saldoText(unalloc)}</td>
      </tr>`;
    }

    const totalCatCells = ENT_CATS.map(k =>
      `<td class="ent-total-cell" id="ent-total-${k}">${_R(totals[k])}</td>`
    ).join('');

    el.innerHTML = `<div class="ent-scroll-wrap"><table class="ent-tbl">
      <thead><tr>
        <th class="ent-hd-month">MÊS</th>
        <th class="ent-hd-income">RENDA</th>
        ${colHeaders}
        <th class="ent-hd-saldo">SALDO</th>
      </tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr class="ent-total-row">
        <td class="ent-total-label">TOTAL</td>
        <td class="ent-total-inc" id="ent-total-inc">${_R(totalInc)}</td>
        ${totalCatCells}
        <td class="ent-saldo ${_saldoClass(totalUnalloc)}" id="ent-total-saldo">${_saldoText(totalUnalloc)}</td>
      </tr></tfoot>
    </table></div>
    <p class="ent-hint">A coluna Renda é sincronizada com o Dashboard. Acesse cada mês para defini-la.</p>`;
  }

  // ── Lightweight Row/Totals Refresh ─────────────────────────

  function _refreshRow(m) {
    const inc = _inc(m);
    const alloc = _allocSum(m);
    const unalloc = inc - alloc;
    const el = document.getElementById(`ent-saldo-${m}`);
    if (!el) return;
    el.textContent = _saldoText(unalloc);
    el.className = `ent-saldo ${_saldoClass(unalloc)}`;
  }

  function _refreshTotals() {
    let totalInc = 0, totalUnalloc = 0;
    ENT_CATS.forEach(k => {
      const total = Object.keys(_data).reduce((s, m) => s + (_data[m][k] || 0), 0);
      const el = document.getElementById(`ent-total-${k}`);
      if (el) el.textContent = _R(total);
    });
    for (let m = 1; m <= 12; m++) {
      const inc = _inc(m);
      totalInc += inc;
      totalUnalloc += inc - _allocSum(m);
    }
    const incEl = document.getElementById('ent-total-inc');
    if (incEl) incEl.textContent = _R(totalInc);
    const saldoEl = document.getElementById('ent-total-saldo');
    if (saldoEl) {
      saldoEl.textContent = _saldoText(totalUnalloc);
      saldoEl.className = `ent-saldo ${_saldoClass(totalUnalloc)}`;
    }
  }

  function _refreshIncomeColumn() {
    for (let m = 1; m <= 12; m++) {
      const row = document.querySelector(`.ent-row:nth-child(${m}) .ent-income`);
      if (!row) continue;
      const inc = _inc(m);
      row.innerHTML = inc > 0 ? _R(inc) : '<span class="ent-dash">—</span>';
    }
  }

  // ── Public: Cell Edit ──────────────────────────────────────

  function handleEdit(month, catKey, rawVal) {
    const val = parseFloat(rawVal) || 0;
    if (!_data[month]) _data[month] = {};
    _data[month][catKey] = val;
    _save();
    _refreshRow(month);
    _refreshTotals();
    // Atualiza planejado vs real nos cards do Dashboard
    if (typeof rf === 'function') rf();
  }

  // ── Public: Called when Dashboard income changes ───────────

  function onIncomeChange() {
    _refreshIncomeColumn();
    for (let m = 1; m <= 12; m++) _refreshRow(m);
    _refreshTotals();
  }

  // ── Public: getData para o Dashboard (planejado vs real) ───

  function getData(month0) {
    // month0 é 0-indexed (igual ao curMonth do Dashboard)
    return _data[month0 + 1] || {};
  }

  // ── Init / Activate ────────────────────────────────────────

  async function init() {
    await _load();
    _renderYearTabs();
    _render();
    // Atualiza Dashboard para mostrar planejado vs real
    if (typeof rf === 'function') rf();
  }

  async function onActivate() {
    _render(); // Re-renderiza para pegar renda atualizada do allData
  }

  return { init, onActivate, setYear, handleEdit, getData, onIncomeChange };
})();

document.addEventListener('DOMContentLoaded', () => { entradas.init(); });
