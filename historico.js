// ════════════════════════════════════════════════════════
//  HISTÓRICO ANUAL — KPIs + gráficos (tabela delegada ao script.js)
// ════════════════════════════════════════════════════════

const historico = (() => {
  let _year = new Date().getFullYear();
  let _months = [];
  let _barChart = null;
  let _lineChart = null;
  let _loaded = false;

  // ── Init / Activate ────────────────────────────────────

  async function init() {
    _year = (typeof curYear !== 'undefined') ? curYear : new Date().getFullYear();
    _renderYearTabs();
    await _load();
    _loaded = true;
  }

  function onActivate() {
    // Sincroniza com o ano do dashboard se necessário
    const dashYear = typeof curYear !== 'undefined' ? curYear : _year;
    if (!_loaded) { init(); return; }
    if (dashYear !== _year) {
      _year = dashYear;
      _renderYearTabs();
      _load();
      return;
    }
    _renderBarChart(_months);
    _renderLineChart(_months);
  }

  // ── Year tabs ──────────────────────────────────────────

  function _renderYearTabs() {
    const el = document.getElementById('histYearTabs');
    if (!el) return;
    const years = [_year - 1, _year, _year + 1];
    el.innerHTML = years.map(y =>
      `<button class="hist-year-tab ${y === _year ? 'active' : ''}" onclick="historico._setYear(${y})">${y}</button>`
    ).join('');
  }

  async function _setYear(y) {
    _year = y; _renderYearTabs(); await _load();
  }

  // ── Load ───────────────────────────────────────────────

  async function _load() {
    const promises = Array.from({ length: 12 }, (_, m) => dataManager.loadMonthData(_year, m));
    const results = await Promise.all(promises);
    _months = results.map((r, m) => ({ month: m, data: r.data }));

    _renderKpis(_months);
    _renderHistWrap(); // renderiza tabela para o ano que o histórico está mostrando

    const page = document.getElementById('page-historico');
    if (page && page.classList.contains('active')) {
      _renderBarChart(_months);
      _renderLineChart(_months);
    }
  }

  // ── KPIs ───────────────────────────────────────────────

  function _renderKpis(months) {
    const el = document.getElementById('histKpis');
    if (!el) return;
    const MN = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
    const cats = typeof CATS !== 'undefined' ? CATS : [];

    const totals = months.map(m => {
      if (!m.data) return { month: m.month, income: 0, spent: 0 };
      const income = m.data.income || m.data.inc || 0;
      const allCats = m.data.categories || m.data.cats || {};
      const spent = cats.length
        ? cats.reduce((s, c) => s + ((allCats[c.k] || []).reduce((a, t) => a + (t.v || t.value || 0), 0)), 0)
        : Object.values(allCats).flat().reduce((s, t) => s + (t.v || t.value || 0), 0);
      return { month: m.month, income, spent, balance: income - spent };
    }).filter(m => m.income > 0 || m.spent > 0);

    if (totals.length === 0) {
      el.innerHTML = `<div class="kpi-card" style="--c:#8B1A1A;grid-column:1/-1;text-align:center">
        <div class="kpi-label">Sem dados para ${_year}</div>
        <div class="kpi-sub">Lance seus gastos no Dashboard para ver o histórico aqui</div>
      </div>`;
      return;
    }

    const totalRenda  = totals.reduce((s, m) => s + m.income, 0);
    const totalGasto  = totals.reduce((s, m) => s + m.spent, 0);
    const totalSaldo  = totals.reduce((s, m) => s + m.balance, 0);
    const bestMonth   = totals.reduce((b, m) => m.balance > b.balance ? m : b, totals[0]);
    const worstMonth  = totals.reduce((w, m) => m.spent > w.spent ? m : w, totals[0]);
    const media       = totalGasto / totals.length;
    const poupanca    = totalRenda > 0 ? ((totalSaldo / totalRenda) * 100).toFixed(1) + '%' : '—';

    el.innerHTML = `
      <div class="kpi-card" style="--c:#2E7D32">
        <div class="kpi-label">Renda Total ${_year}</div>
        <div class="kpi-value" style="color:var(--green)">${_fmt(totalRenda)}</div>
        <div class="kpi-sub">${totals.length} meses registrados</div>
      </div>
      <div class="kpi-card" style="--c:#8B1A1A">
        <div class="kpi-label">Total Gasto</div>
        <div class="kpi-value" style="color:var(--wine)">${_fmt(totalGasto)}</div>
        <div class="kpi-sub">Média: ${_fmt(media)}/mês</div>
      </div>
      <div class="kpi-card" style="--c:${totalSaldo >= 0 ? '#2E7D32' : '#C62828'}">
        <div class="kpi-label">Saldo Acumulado</div>
        <div class="kpi-value" style="color:var(--${totalSaldo >= 0 ? 'green' : 'red-alert'})">${_fmt(totalSaldo)}</div>
        <div class="kpi-sub">${totalSaldo >= 0 ? 'No azul no ano' : 'No vermelho no ano'}</div>
      </div>
      <div class="kpi-card" style="--c:#2E7D32">
        <div class="kpi-label">Melhor Mês</div>
        <div class="kpi-value" style="font-size:22px">${MN[bestMonth.month]}</div>
        <div class="kpi-sub">Saldo: ${_fmt(bestMonth.balance)}</div>
      </div>
      <div class="kpi-card" style="--c:#B44545">
        <div class="kpi-label">Maior Gasto</div>
        <div class="kpi-value" style="font-size:22px">${MN[worstMonth.month]}</div>
        <div class="kpi-sub">${_fmt(worstMonth.spent)}</div>
      </div>
      <div class="kpi-card" style="--c:#5C4DB1">
        <div class="kpi-label">Taxa de Poupança</div>
        <div class="kpi-value">${poupanca}</div>
        <div class="kpi-sub">do total recebido</div>
      </div>`;
  }

  // ── Tabela detalhada (histWrap) — independente do script.js ───

  function _renderHistWrap() {
    const yearEl = document.getElementById('histYear');
    const wrap   = document.getElementById('histWrap');
    if (!wrap) return;
    if (yearEl) yearEl.textContent = _year;

    const MNF  = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
    const cats = typeof CATS !== 'undefined' ? CATS : [];

    // Para o ano do dashboard (curYear), script.js já cuida. Para outros anos, renderizamos aqui.
    const isDashYear = typeof curYear !== 'undefined' && _year === curYear;
    if (isDashYear && typeof renderHistory === 'function') {
      // Deixa script.js renderizar para não conflitar com allData
      renderHistory();
      return;
    }

    const hasData = _months.some(m => m.data);
    if (!hasData) {
      wrap.innerHTML = `<div class="hist-empty">Nenhum dado para ${_year}.</div>`;
      return;
    }

    const catHd = cats.map(c => `<th style="color:${c.c}">${c.e} ${c.n.split(' ').pop()}</th>`).join('');
    const rows = _months.map(m => {
      if (!m.data) return '';
      const allCats = m.data.categories || m.data.cats || {};
      const inc = m.data.income || m.data.inc || 0;
      const catTotals = cats.map(c => (allCats[c.k] || []).reduce((s, t) => s + (t.v || t.value || 0), 0));
      const tG = catTotals.reduce((a, b) => a + b, 0);
      if (tG === 0 && inc === 0) return '';
      const saldo = inc - tG;
      const pct = inc > 0 ? (tG / inc * 100).toFixed(1) : '0';
      return `<tr>
        <td style="font-weight:700;color:var(--wine)">${MNF[m.month]}</td>
        <td class="num">${_fmt(inc)}</td>
        ${catTotals.map((v, i) => `<td class="num" style="color:${cats[i]?.c}">${_fmt(v)}</td>`).join('')}
        <td class="num" style="font-weight:700">${_fmt(tG)}</td>
        <td class="num" style="color:${saldo >= 0 ? 'var(--green)' : 'var(--red-alert)'}">${_fmt(saldo)}</td>
        <td class="num">${pct}%</td>
      </tr>`;
    }).filter(Boolean).join('');

    wrap.innerHTML = `<table class="hist-tbl">
      <thead><tr><th>Mês</th><th>Receita</th>${catHd}<th>Total</th><th>Saldo</th><th>%</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
  }

  // ── Gráfico de barras empilhadas ───────────────────────

  function _renderBarChart(months) {
    const canvas = document.getElementById('histBarChart');
    if (!canvas) return;
    const MN   = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
    const cats = typeof CATS !== 'undefined' ? CATS : [];

    const datasets = cats.map(c => ({
      label: c.n,
      data: months.map(m => {
        if (!m.data) return 0;
        const allCats = m.data.categories || m.data.cats || {};
        return (allCats[c.k] || []).reduce((s, t) => s + (t.v || t.value || 0), 0);
      }),
      backgroundColor: c.c + 'CC', borderColor: c.c, borderWidth: 1,
    }));

    if (_barChart) { _barChart.destroy(); _barChart = null; }
    _barChart = new Chart(canvas, {
      type: 'bar',
      data: { labels: MN, datasets },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } },
          tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ${_fmt(ctx.raw)}` } }
        },
        scales: {
          x: { stacked: true, grid: { display: false } },
          y: { stacked: true, ticks: { callback: v => 'R$' + (v/1000).toFixed(0) + 'k' }, grid: { color: '#f0ebe3' } }
        }
      }
    });
  }

  // ── Gráfico de linha ───────────────────────────────────

  function _renderLineChart(months) {
    const canvas = document.getElementById('histLineChart');
    if (!canvas) return;
    const MN   = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
    const cats = typeof CATS !== 'undefined' ? CATS : [];

    const rendas = months.map(m => m.data?.income || m.data?.inc || 0);
    const gastos = months.map(m => {
      if (!m.data) return 0;
      const allCats = m.data.categories || m.data.cats || {};
      return cats.length
        ? cats.reduce((s, c) => s + ((allCats[c.k] || []).reduce((a, t) => a + (t.v || t.value || 0), 0)), 0)
        : Object.values(allCats).flat().reduce((s, t) => s + (t.v || t.value || 0), 0);
    });
    const saldos = rendas.map((r, i) => r - gastos[i]);

    if (_lineChart) { _lineChart.destroy(); _lineChart = null; }
    _lineChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: MN,
        datasets: [
          { label: 'Renda',      data: rendas, borderColor: '#2E7D32', backgroundColor: 'rgba(46,125,50,.08)', tension: 0.3, fill: true,  pointRadius: 4 },
          { label: 'Gasto Total',data: gastos, borderColor: '#8B1A1A', backgroundColor: 'rgba(139,26,26,.08)', tension: 0.3, fill: true,  pointRadius: 4 },
          { label: 'Saldo Livre',data: saldos, borderColor: '#5C4DB1', tension: 0.3, fill: false, borderDash: [5,3], pointRadius: 4 },
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } },
          tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ${_fmt(ctx.raw)}` } }
        },
        scales: {
          y: { ticks: { callback: v => 'R$' + (v/1000).toFixed(0) + 'k' }, grid: { color: '#f0ebe3' } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  function _fmt(v) {
    return 'R$ ' + (v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  // Refresh leve: só re-renderiza KPIs a partir do cache (sem async)
  function _refreshKpis() { if (_months.length) _renderKpis(_months); }

  return { init, onActivate, _setYear, _refreshKpis };
})();

// Intercept leve: script.js chama renderHistory() a cada troca de mês.
// Apenas atualiza KPIs do histórico usando o cache já carregado.
(function () {
  const _orig = window.renderHistory;
  window.renderHistory = function () {
    if (_orig) _orig.apply(this, arguments);
    historico._refreshKpis();
  };
})();

document.addEventListener('DOMContentLoaded', () => { historico.init(); });
