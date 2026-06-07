// ════════════════════════════════════════════════════════
//  PREVISÃO DE CUSTOS ANUAL
// ════════════════════════════════════════════════════════

const custos = (() => {
  const MN = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  let _year = new Date().getFullYear();
  let _data = null;

  function _uid() {
    return Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
  }

  function _defaultData() {
    const sec = (name, color, items) => ({
      id: _uid(), name, color,
      items: items.map(n => ({ id: _uid(), name: n, values: Array(12).fill(0), paid: Array(12).fill(false) }))
    });
    return { sections: [
      sec('Custos Fixos', '#7B2828', [
        'Moradia','Luz','Água','Internet','Transporte','Alimentação',
        'MacBook','Academia','Impostos','Minoxidil','Dentista','Cuidado Pessoal'
      ]),
      sec('Custos Variáveis', '#B44545', [
        'Alimentação Fora','Lazer','Transporte Extra','Compras Diversas'
      ]),
      sec('Investimento', '#2E7D32', [
        'XP Investimentos','BTG Investimentos','Ações'
      ]),
      sec('Educação', '#8B7028', [
        'LCF','RH / Hélio Couto','AUVP','Mentoria Janus','Outros'
      ]),
      sec('Conforto', '#D4845A', [
        'Eventos','Rolês','Roupas','Restaurante','Streaming'
      ]),
      sec('Generosidade', '#C4954A', [
        'Doações','Presentes','Caridade'
      ]),
      sec('Metas', '#5C4DB1', [
        'Viagem','Casa','Carro','Sonho Pessoal'
      ]),
      sec('Reservas', '#4A7B8B', [
        'Reserva Emergência','Reserva Oportunidade'
      ]),
    ]};
  }

  // ── Persistência ───────────────────────────────────────

  async function _load() {
    const r = await dataManager.loadCustos(_year);
    _data = (r.data?.sections) ? r.data : _defaultData();
    (_data.sections || []).forEach(s =>
      (s.items || []).forEach(item => {
        if (!Array.isArray(item.values) || item.values.length !== 12)
          item.values = Array(12).fill(0);
        if (!Array.isArray(item.paid) || item.paid.length !== 12)
          item.paid = Array(12).fill(false);
      })
    );
  }

  function _save() {
    // Salva local + Supabase (fire-and-forget)
    dataManager.saveCustos(_year, _data).catch(() => {});
  }

  // ── Init ───────────────────────────────────────────────

  async function init() {
    await _load();
    _renderYearTabs();
    _render();
  }

  function _renderYearTabs() {
    const el = document.getElementById('custosYearTabs');
    if (!el) return;
    const years = [_year - 1, _year, _year + 1];
    el.innerHTML = years.map(y =>
      `<button class="hist-year-tab ${y === _year ? 'active' : ''}" onclick="custos.setYear(${y})">${y}</button>`
    ).join('');
  }

  async function setYear(y) {
    _year = y; await _load(); _renderYearTabs(); _render();
  }

  // ── Render ─────────────────────────────────────────────

  function _render() {
    const el = document.getElementById('custosTableWrap');
    if (!el || !_data) return;

    const secs = _data.sections || [];

    let html = `<div style="overflow-x:auto"><table class="custos-tbl">
      <tbody>`;

    secs.forEach(sec => {
      const secMonths = Array(12).fill(0);
      (sec.items || []).forEach(item => {
        item.values.forEach((v, i) => { secMonths[i] += v || 0; });
      });
      const secTotal = secMonths.reduce((a, b) => a + b, 0);

      // Seção header
      html += `<tr class="row-section" style="--sec-c:${sec.color}">
        <td colspan="15" class="sec-name-cell">
          <span contenteditable="true"
            onblur="custos.renameSection('${sec.id}',this.textContent.trim())"
            onkeydown="if(event.key==='Enter'){this.blur();return false}"
          >${sec.name}</span>
          <button class="custos-add-btn" onclick="custos.addItem('${sec.id}')">+ Item</button>
          <button class="custos-del-sec-btn" title="Remover seção" onclick="custos.deleteSection('${sec.id}')">✕</button>
        </td>
      </tr>
      <tr class="row-col-header" style="background:${sec.color}CC">
        <td>Custo</td>
        ${MN.map(m => `<td>${m}</td>`).join('')}
        <td>Total</td>
        <td></td>
      </tr>`;

      // Linhas de item
      (sec.items || []).forEach(item => {
        const rowTotal = item.values.reduce((a, b) => a + (b || 0), 0);
        const valCells = item.values.map((v, mi) => {
          const paid = (item.paid && item.paid[mi]) || false;
          return `<td class="cell-val ${paid ? 'cell-paid' : ''}" id="cv-${item.id}-${mi}">
            <div class="cell-val-wrap">
              <input type="checkbox" class="paid-check" ${paid ? 'checked' : ''}
                title="Marcar como pago"
                onchange="custos.togglePaid('${sec.id}','${item.id}',${mi})">
              <input type="number" min="0" step="0.01"
                value="${v || ''}" placeholder="—"
                oninput="custos._onInput('${sec.id}','${item.id}',${mi},this.value)"
                onchange="custos._onInput('${sec.id}','${item.id}',${mi},this.value)"
                onfocus="this.select()">
            </div>
          </td>`;
        }).join('');

        html += `<tr class="row-item" id="row-${item.id}">
          <td class="cell-name">
            <span contenteditable="true"
              onblur="custos.renameItem('${sec.id}','${item.id}',this.textContent.trim())"
              onkeydown="if(event.key==='Enter'){this.blur();return false}"
            >${item.name}</span>
          </td>
          ${valCells}
          <td class="cell-row-total" id="rt-${item.id}">${rowTotal > 0 ? _R(rowTotal) : '—'}</td>
          <td class="cell-del"><button class="custos-del-btn" onclick="custos.deleteItem('${sec.id}','${item.id}')">✕</button></td>
        </tr>`;
      });

      // Linha de total da seção
      const secMonthCells = secMonths.map((v, mi) =>
        `<td class="cell-val-total" id="stm-${sec.id}-${mi}">${v > 0 ? _R(v) : '—'}</td>`
      ).join('');
      html += `<tr class="row-total" style="border-top:2px solid ${sec.color}">
        <td class="cell-name-total">TOTAL</td>
        ${secMonthCells}
        <td class="cell-row-total grand" id="stt-${sec.id}">${secTotal > 0 ? _R(secTotal) : '—'}</td>
        <td></td>
      </tr>
      <tr class="row-spacer"><td colspan="15"></td></tr>`;
    });

    // Grand total
    const grandMonths = Array(12).fill(0);
    secs.forEach(s => (s.items || []).forEach(i => i.values.forEach((v, m) => { grandMonths[m] += v || 0; })));
    const grandTotal = grandMonths.reduce((a, b) => a + b, 0);
    const grandCells = grandMonths.map((v, mi) =>
      `<td class="cell-val-total" id="gtm-${mi}">${v > 0 ? _R(v) : '—'}</td>`
    ).join('');

    html += `<tr class="row-grand-total">
      <td class="cell-name-total">TOTAL GERAL</td>
      ${grandCells}
      <td class="cell-row-total grand" id="gt-total">${grandTotal > 0 ? _R(grandTotal) : '—'}</td>
      <td></td>
    </tr></tbody></table></div>`;

    el.innerHTML = html;
  }

  // ── Update totais sem re-render ────────────────────────

  function _onInput(secId, itemId, monthIdx, rawVal) {
    const sec  = _data.sections.find(s => s.id === secId);
    if (!sec) return;
    const item = sec.items.find(i => i.id === itemId);
    if (!item) return;
    item.values[monthIdx] = parseFloat(rawVal) || 0;
    _save();
    _refreshTotals(secId, itemId);
  }

  function _refreshTotals(secId, itemId) {
    const sec  = _data.sections.find(s => s.id === secId);
    if (!sec) return;
    const item = sec.items.find(i => i.id === itemId);
    if (!item) return;

    // Row total
    const rowTotal = item.values.reduce((a, b) => a + (b || 0), 0);
    const rtEl = document.getElementById('rt-' + itemId);
    if (rtEl) rtEl.textContent = rowTotal > 0 ? _R(rowTotal) : '—';

    // Section month totals + section grand total
    const secMonths = Array(12).fill(0);
    (sec.items || []).forEach(i => i.values.forEach((v, m) => { secMonths[m] += v || 0; }));
    const secTotal = secMonths.reduce((a, b) => a + b, 0);
    secMonths.forEach((v, m) => {
      const el = document.getElementById('stm-' + secId + '-' + m);
      if (el) el.textContent = v > 0 ? _R(v) : '—';
    });
    const sttEl = document.getElementById('stt-' + secId);
    if (sttEl) sttEl.textContent = secTotal > 0 ? _R(secTotal) : '—';

    // Grand month totals + grand total
    const grandMonths = Array(12).fill(0);
    _data.sections.forEach(s => (s.items || []).forEach(i => i.values.forEach((v, m) => { grandMonths[m] += v || 0; })));
    const grandTotal = grandMonths.reduce((a, b) => a + b, 0);
    grandMonths.forEach((v, m) => {
      const el = document.getElementById('gtm-' + m);
      if (el) el.textContent = v > 0 ? _R(v) : '—';
    });
    const gtEl = document.getElementById('gt-total');
    if (gtEl) gtEl.textContent = grandTotal > 0 ? _R(grandTotal) : '—';
  }

  function togglePaid(secId, itemId, monthIdx) {
    const sec = _data.sections.find(s => s.id === secId);
    if (!sec) return;
    const item = sec.items.find(i => i.id === itemId);
    if (!item) return;
    if (!Array.isArray(item.paid) || item.paid.length !== 12) item.paid = Array(12).fill(false);
    item.paid[monthIdx] = !item.paid[monthIdx];
    _save();
    const cell = document.getElementById('cv-' + itemId + '-' + monthIdx);
    if (cell) cell.classList.toggle('cell-paid', item.paid[monthIdx]);
  }

  // ── CRUD ──────────────────────────────────────────────

  function renameSection(secId, name) {
    if (!name) return;
    const sec = _data.sections.find(s => s.id === secId);
    if (sec) { sec.name = name; _save(); }
  }

  function renameItem(secId, itemId, name) {
    if (!name) return;
    const sec = _data.sections.find(s => s.id === secId);
    if (!sec) return;
    const item = sec.items.find(i => i.id === itemId);
    if (item) { item.name = name; _save(); }
  }

  function addItem(secId) {
    const name = prompt('Nome do custo:');
    if (!name?.trim()) return;
    const sec = _data.sections.find(s => s.id === secId);
    if (!sec) return;
    sec.items.push({ id: _uid(), name: name.trim(), values: Array(12).fill(0) });
    _save(); _render();
  }

  function deleteItem(secId, itemId) {
    if (!confirm('Remover este custo?')) return;
    const sec = _data.sections.find(s => s.id === secId);
    if (!sec) return;
    sec.items = sec.items.filter(i => i.id !== itemId);
    _save(); _render();
  }

  function deleteSection(secId) {
    if (!confirm('Remover esta seção inteira?')) return;
    _data.sections = _data.sections.filter(s => s.id !== secId);
    _save(); _render();
  }

  function addSection() {
    const name = prompt('Nome da nova seção:');
    if (!name?.trim()) return;
    _data.sections.push({ id: _uid(), name: name.trim(), color: '#4A7B8B', items: [] });
    _save(); _render();
  }

  // ── Helpers ────────────────────────────────────────────

  function _R(v) {
    if (!v) return '—';
    return 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  return { init, setYear, addItem, deleteItem, addSection, deleteSection, renameSection, renameItem, togglePaid, _onInput };
})();

document.addEventListener('DOMContentLoaded', () => { custos.init(); });
