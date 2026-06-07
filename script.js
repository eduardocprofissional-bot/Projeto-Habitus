// ════════════════════════════════════════════════════════
//  AUTH
// ════════════════════════════════════════════════════════
function checkAuthentication() {
  if (!authManager.isLoggedIn()) { window.location.href = 'login.html'; return false; }
  return true;
}
function displayUserInfo() {
  const user = authManager.getUserInfo();
  if (user) {
    const el = document.getElementById('headerUserName');
    if (el) { el.textContent = user.username || user.email; el.title = `${user.email} (${user.provider})`; }
  }
}
function handleLogout() {
  if (confirm('Tem certeza que deseja sair?')) { authManager.logout(); window.location.href = 'login.html'; }
}

// ════════════════════════════════════════════════════════
//  NAVIGATION
// ════════════════════════════════════════════════════════
function switchPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  event.currentTarget.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ════════════════════════════════════════════════════════
//  CONSTANTS
// ════════════════════════════════════════════════════════
const CATS = [
  { k: 'fixos',        n: 'Custos Fixos',    e: '', c: '#7B2828', rn: .30, rx: .50, id: .35, d: 'Despesas recorrentes no mês.',             ex: ['Aluguel', 'Prestações', 'Mensalidades', 'Planos', 'Seguro', 'Saúde'] },
  { k: 'variaveis',    n: 'Custos Variáveis', e: '', c: '#B44545', rn: .15, rx: .25, id: .20, d: 'Despesas que oscilam no mês.',             ex: ['Alimentação', 'Lazer', 'Transporte', 'Cartão', 'Consumo geral'] },
  { k: 'investimento', n: 'Investimento',     e: '', c: '#2E7D32', rn: .15, rx: .25, id: .20, d: 'Construção de patrimônio.',                ex: ['Reserva Oportunidade', 'Carteira', 'Ações', 'Consórcio'] },
  { k: 'educacao',     n: 'Educação',         e: '', c: '#8B7028', rn: 0,   rx: .10, id: .05, d: 'Investimento em você mesmo.',              ex: ['Cursos', 'Imersões', 'Mentoria', 'Livros'] },
  { k: 'conforto',     n: 'Conforto',         e: '', c: '#D4845A', rn: 0,   rx: .10, id: .05, d: 'Despesas opcionais de qualidade de vida.', ex: ['Uber', 'iFood', 'Streaming', 'Compras online'] },
  { k: 'generosidade', n: 'Generosidade',     e: '', c: '#C4954A', rn: 0,   rx: .05, id: .03, d: 'Doações e ajuda a outros.',               ex: ['Doações', 'Presentes', 'Caridade', 'Ajuda familiar'] },
  { k: 'metas',        n: 'Metas',            e: '', c: '#5C4DB1', rn: .05, rx: .15, id: .05, d: 'Caixinhas com destino definido.',          ex: ['Viagem', 'Casa', 'Carro', 'Sonho pessoal'] },
  { k: 'reservas',     n: 'Reservas',         e: '', c: '#4A7B8B', rn: .05, rx: .10, id: .05, d: 'Reserva de emergência e liquidez.',        ex: ['Reserva Emergência', 'Caixa', 'Liquidez diária'] },
];
const SUBCATS = {
  fixos:    ['Residência', 'Alimentação', 'Conforto', 'Educação', 'Empréstimo', 'Transporte', 'Academia', 'Saúde', 'Cuidado Pessoal'],
  variaveis:['Residência', 'Alimentação', 'Conforto', 'Educação', 'Empréstimo', 'Transporte', 'Academia', 'Saúde', 'Cuidado Pessoal'],
  educacao: ['Livro', 'Curso', 'Mentoria'],
  conforto: ['Residência', 'Transporte', 'Cuidado Pessoal', 'Viagens', 'Rolês', 'Restaurante', 'Festas', 'Presentes', 'Vestimenta'],
};
const PGTOS = ['Pix', 'Boleto', 'Cartão de Débito', 'Cartão de Crédito', 'Dinheiro'];
const MN  = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const MNF = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

// ════════════════════════════════════════════════════════
//  DATA
// ════════════════════════════════════════════════════════
let allData = {}, curYear, curMonth;

function mKey(y, m) { return y + '-' + m; }
function curKey()   { return mKey(curYear, curMonth); }

function ensureMonth(y, m) {
  const k = mKey(y, m);
  if (!allData[k]) { allData[k] = { inc: 3000, cats: {} }; CATS.forEach(c => allData[k].cats[c.k] = []); }
  return allData[k];
}
function getM() { return ensureMonth(curYear, curMonth); }

function _persist() {
  // Salva local + Supabase (fire-and-forget — não bloqueia a UI)
  dataManager.saveMonthData(curYear, curMonth, allData[curKey()]).catch(() => {});
}
function _loadStorage() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith('habitus_data_')) continue;
      const tail = k.replace('habitus_data_', '');
      const parts = tail.split('_');
      if (parts.length < 2) continue;
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      const d = JSON.parse(raw);
      if (d && d.cats) allData[parts[0] + '-' + parts[1]] = d;
    }
  } catch (e) {}
}

function S(k) { return (getM().cats[k] || []).reduce((s, r) => s + (r.v || 0), 0); }
function Fmt(v) { return v.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 }); }
function R(v)   { return 'R$ ' + Fmt(v); }
function parseNum(s) { if (!s) return 0; return parseFloat(String(s).replace(/[^\d,.-]/g,'').replace(/\./g,'').replace(',','.'))||0; }

// ════════════════════════════════════════════════════════
//  MONTH / YEAR NAV
// ════════════════════════════════════════════════════════
function init() {
  const d = new Date();
  curYear = d.getFullYear(); curMonth = d.getMonth();
  _loadStorage();
  ensureMonth(curYear, curMonth);
  renderMonthBar();
  rC();
  loadMonth();
}

function renderMonthBar() {
  const bar = document.getElementById('monthBar');
  let h = MN.map((m, i) => `<button class="month-btn ${i === curMonth ? 'active' : ''}" onclick="switchMonth(${i})">${m}</button>`).join('');
  h += `<div class="year-nav"><button class="year-btn" onclick="switchYear(-1)">‹</button><span class="year-label" id="ylbl">${curYear}</span><button class="year-btn" onclick="switchYear(1)">›</button></div>`;
  bar.innerHTML = h;
}

function switchMonth(m) { saveCurrentMonth(); curMonth = m; ensureMonth(curYear, curMonth); renderMonthBar(); loadMonth(); }
function switchYear(dir){ saveCurrentMonth(); curYear += dir; ensureMonth(curYear, curMonth); renderMonthBar(); loadMonth(); }

function saveCurrentMonth() {
  const md = getM(); md.inc = parseNum(document.getElementById('ii').value); _persist();
}
async function loadMonth() {
  // 1. Renderiza dados locais imediatamente (zero delay)
  const md = getM();
  document.getElementById('ii').value = Fmt(md.inc);
  _filterCat = ''; _filterStatus = '';
  rf(); renderHistory(); renderLancamentos();

  // 2. Busca versão mais recente no Supabase e atualiza
  if (!window.supabaseConfig?.isSupabaseConfigured()) return;
  try {
    const r = await dataManager.loadMonthData(curYear, curMonth);
    if (r.data?.inc !== undefined) {
      allData[curKey()] = r.data;
      document.getElementById('ii').value = Fmt(r.data.inc);
      rf(); renderHistory(); renderLancamentos();
    }
  } catch(e) {}
}

function oIC(el) {
  const raw = el.value.replace(/[^\d]/g, ''); const md = getM();
  md.inc = parseInt(raw) || 0; el.value = Fmt(md.inc); rf(); _persist();
  if (typeof entradas !== 'undefined') entradas.onIncomeChange();
}

// ════════════════════════════════════════════════════════
//  CATEGORY CARDS
// ════════════════════════════════════════════════════════
function rC() {
  document.getElementById('cg').innerHTML = CATS.map(c => `
    <div class="card cat-card" id="cc-${c.k}" style="--c:${c.c}" onclick="openLancamentoModal('${c.k}','')">
      <div class="cat-tag" id="tg-${c.k}"></div>
      <div class="cat-top"><span class="cat-name">${c.n}</span></div>
      <div class="cat-total" id="ct-${c.k}" style="color:${c.c}">R$ 0</div>
      <div class="cat-pct" id="cp-${c.k}">0% da receita</div>
      <div class="cat-plan" id="cp-plan-${c.k}" style="display:none"></div>
      <div class="cat-bar-bg"><div class="cat-bar-fg" id="cb-${c.k}" style="width:0%;background:${c.c}"></div><div class="cat-bar-mk" style="left:${c.id*100}%"></div></div>
      <div class="cat-ref"><span>Faixa: ${c.rn?Math.round(c.rn*100)+'–':'até '}${Math.round(c.rx*100)}%</span><span>Meta: ${Math.round(c.id*100)}%</span></div>
      <div class="cat-hint">clique para adicionar</div>
    </div>`).join('');
}

// ════════════════════════════════════════════════════════
//  LANÇAMENTOS — tabela unificada
// ════════════════════════════════════════════════════════
let _filterCat = '', _filterStatus = '';

function setFilterCat(k) {
  _filterCat = _filterCat === k ? '' : k;
  renderLancamentos();
}
function setFilterStatus(v) {
  _filterStatus = v;
  renderLancamentos();
}

function renderLancamentos() {
  const md = getM();

  // Flatten all rows from all categories
  let rows = [];
  CATS.forEach(c => {
    (md.cats[c.k] || []).forEach(r => rows.push({ ...r, catKey: c.k, catObj: c }));
  });

  // Render filter chips
  const chipsEl = document.getElementById('lancFilters');
  if (chipsEl) {
    chipsEl.innerHTML = CATS.map(c => {
      const total = (md.cats[c.k] || []).reduce((s, r) => s + (r.v || 0), 0);
      const active = _filterCat === c.k;
      return `<button class="filter-chip ${active ? 'active' : ''}" onclick="setFilterCat('${c.k}')">
        <span class="chip-dot" style="background:${c.c}"></span>${c.n}${total > 0 ? ' · ' + R(total) : ''}
      </button>`;
    }).join('');
  }

  // Apply filters
  if (_filterCat)    rows = rows.filter(r => r.catKey === _filterCat);
  if (_filterStatus) rows = rows.filter(r => (r.status || 'pago') === _filterStatus);

  // Sort by date desc
  rows.sort((a, b) => (b.dt || '').localeCompare(a.dt || ''));

  const el = document.getElementById('lancTable');
  if (!el) return;

  if (rows.length === 0) {
    el.innerHTML = `<div class="tbl-empty">
      <div style="font-size:32px;margin-bottom:8px">—</div>
      <div>Nenhum lançamento encontrado</div>
      <div style="font-size:12px;margin-top:4px">Clique em "+ Novo Lançamento" ou em uma categoria para adicionar</div>
    </div>`;
    return;
  }

  const tableRows = rows.map(r => {
    const dateStr = r.dt ? r.dt.split('-').reverse().join('/') : '—';
    const cat = r.catObj;
    const sub = r.sub || '—';
    const pg  = r.pg  || '—';
    const parcela = (r.pc === 'Sim' && r.pn)
      ? (r.pc_num ? `${r.pc_num}/${r.pn}` : `?/${r.pn}`)
      : '—';
    const status = r.status || 'pago';
    const rowId = r.id || '';
    return `<tr>
      <td>${dateStr}</td>
      <td>
        <div style="font-weight:600">${r.ds || '—'}</div>
        ${r.obs ? `<div style="font-size:11px;color:var(--text-3)">${r.obs}</div>` : ''}
      </td>
      <td class="td-val">${R(r.v || 0)}</td>
      <td><span class="cat-pill" style="background:${cat.c}18;color:${cat.c}">${cat.n}</span></td>
      <td style="font-size:12px;color:var(--text-2)">${sub}</td>
      <td style="font-size:12px;color:var(--text-2)">${pg}</td>
      <td><span class="parcel-badge">${parcela}</span></td>
      <td><span class="badge badge-${status}">${status}</span></td>
      <td class="td-actions">
        <button class="btn-icon" style="width:28px;height:28px;font-size:13px" onclick="openLancamentoModal('${r.catKey}','${rowId}')">✏</button>
        <button class="btn-icon" style="width:28px;height:28px;font-size:13px;margin-left:4px" onclick="deleteLancamento('${r.catKey}','${rowId}')">✕</button>
      </td>
    </tr>`;
  }).join('');

  el.innerHTML = `<div style="overflow-x:auto"><table class="tbl-trans">
    <thead><tr>
      <th>Data</th><th>Descrição</th><th style="text-align:right">Valor</th>
      <th>Categoria</th><th>Subcategoria</th><th>Forma Pgto</th>
      <th>Parcelas</th><th>Status</th><th></th>
    </tr></thead>
    <tbody>${tableRows}</tbody>
  </table></div>`;
}

// ════════════════════════════════════════════════════════
//  MODAL DE LANÇAMENTO
// ════════════════════════════════════════════════════════
let _editCatKey = null, _editRowId = null;

function openLancamentoModal(catKey, rowId) {
  _editCatKey = catKey || null;
  _editRowId  = rowId  || null;

  const md = getM();
  let r = null;
  if (catKey && rowId) r = (md.cats[catKey] || []).find(x => x.id === rowId) || null;

  const defaultDate = `${curYear}-${String(curMonth + 1).padStart(2, '0')}-01`;
  const isEdit = !!r;
  const selCat = catKey || CATS[0].k;

  const catOpts = CATS.map(c =>
    `<option value="${c.k}" ${selCat === c.k ? 'selected' : ''}>${c.n}</option>`
  ).join('');

  const subList = SUBCATS[selCat] || [];
  const subOpts = subList.map(s => `<option ${r?.sub === s ? 'selected' : ''}>${s}</option>`).join('');

  const pgOpts = PGTOS.map(p => `<option ${r?.pg === p ? 'selected' : ''}>${p}</option>`).join('');

  document.getElementById('lancModalContent').innerHTML = `
    <div class="modal-title">${isEdit ? 'Editar' : 'Novo'} Lançamento</div>
    <div class="modal-grid">

      <div class="form-group modal-full">
        <label class="lbl">Descrição *</label>
        <div class="input-wrap"><input class="fi" id="lDesc" value="${r?.ds || ''}" placeholder="Ex: Aluguel, Curso..."></div>
      </div>

      <div class="form-group">
        <label class="lbl">Valor (R$) *</label>
        <div class="input-wrap"><span class="input-prefix">R$</span>
          <input class="fi fi-v" id="lVal" value="${r?.v ? Fmt(r.v) : ''}" placeholder="0,00" oninput="_fmtInput(this)">
        </div>
      </div>

      <div class="form-group">
        <label class="lbl">Data *</label>
        <div class="input-wrap"><input class="fi fi-d" type="date" id="lDt" value="${r?.dt || defaultDate}"></div>
      </div>

      <div class="form-group">
        <label class="lbl">Categoria *</label>
        <div class="input-wrap"><select class="fi" id="lCat" onchange="_updateSubcats(this.value)">${catOpts}</select></div>
      </div>

      <div class="form-group" id="lSubGroup" style="${subList.length ? '' : 'display:none'}">
        <label class="lbl">Subcategoria</label>
        <div class="input-wrap"><select class="fi" id="lSub">
          <option value="">— Selecionar —</option>${subOpts}
        </select></div>
      </div>

      <div class="form-group">
        <label class="lbl">Forma de Pagamento</label>
        <div class="input-wrap"><select class="fi" id="lPg">
          <option value="">— Selecionar —</option>${pgOpts}
        </select></div>
      </div>

      <div class="form-group">
        <label class="lbl">Parcelado?</label>
        <div class="input-wrap"><select class="fi" id="lPc" onchange="_toggleParcelas(this.value)">
          <option ${(r?.pc !== 'Sim') ? 'selected' : ''}>Não</option>
          <option ${r?.pc === 'Sim' ? 'selected' : ''}>Sim</option>
        </select></div>
      </div>

      <div class="form-group" id="lPnAtualGroup" style="${r?.pc === 'Sim' ? '' : 'display:none'}">
        <label class="lbl">Parcela Atual</label>
        <div class="input-wrap"><input class="fi" type="number" id="lPnAtual" value="${r?.pc_num || ''}" min="1" placeholder="Ex: 3"></div>
      </div>

      <div class="form-group" id="lPnGroup" style="${r?.pc === 'Sim' ? '' : 'display:none'}">
        <label class="lbl">Total de Parcelas</label>
        <div class="input-wrap"><input class="fi" type="number" id="lPn" value="${r?.pn || ''}" min="1" placeholder="Ex: 12"></div>
      </div>

      <div class="form-group">
        <label class="lbl">Status</label>
        <div class="input-wrap"><select class="fi" id="lStatus">
          <option value="pago" ${(r?.status || 'pago') !== 'pendente' ? 'selected' : ''}>Pago</option>
          <option value="pendente" ${r?.status === 'pendente' ? 'selected' : ''}>Pendente</option>
        </select></div>
      </div>

      <div class="form-group modal-full">
        <label class="lbl">Observação</label>
        <div class="input-wrap"><input class="fi" id="lObs" value="${r?.obs || ''}" placeholder="Opcional..."></div>
      </div>

    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost btn-sm" onclick="closeLancamentoModal()">Cancelar</button>
      <button class="btn btn-wine btn-sm" onclick="saveLancamento()">Salvar</button>
    </div>`;

  document.getElementById('lancModalOverlay').classList.add('open');
  setTimeout(() => document.getElementById('lDesc')?.focus(), 100);
}

function closeLancamentoModal() {
  document.getElementById('lancModalOverlay').classList.remove('open');
  _editCatKey = null; _editRowId = null;
}

function saveLancamento() {
  const desc   = document.getElementById('lDesc')?.value.trim();
  const rawVal = (document.getElementById('lVal')?.value || '').replace(/\./g,'').replace(',','.');
  const val    = parseFloat(rawVal);
  const dt     = document.getElementById('lDt')?.value;
  const catKey = document.getElementById('lCat')?.value;
  const sub    = document.getElementById('lSub')?.value    || '';
  const pg     = document.getElementById('lPg')?.value     || '';
  const pc     = document.getElementById('lPc')?.value       || 'Não';
  const pc_num = document.getElementById('lPnAtual')?.value  || '';
  const pn     = document.getElementById('lPn')?.value       || '';
  const status = document.getElementById('lStatus')?.value || 'pago';
  const obs    = document.getElementById('lObs')?.value.trim() || '';

  if (!desc || isNaN(val) || val <= 0 || !dt) {
    alert('Preencha pelo menos: Descrição, Valor e Data.'); return;
  }

  const md = getM();
  if (!md.cats[catKey]) md.cats[catKey] = [];

  const entry = { ds: desc, v: val, sub, pg, dt, pc, pc_num, pn, obs, status };

  if (_editRowId && _editCatKey) {
    if (_editCatKey !== catKey) {
      // Categoria mudou: remove do antigo, insere no novo
      md.cats[_editCatKey] = (md.cats[_editCatKey] || []).filter(r => r.id !== _editRowId);
      entry.id = _editRowId;
      md.cats[catKey].push(entry);
    } else {
      const idx = (md.cats[catKey] || []).findIndex(r => r.id === _editRowId);
      if (idx >= 0) { entry.id = _editRowId; md.cats[catKey][idx] = entry; }
    }
  } else {
    entry.id = crypto.randomUUID();
    md.cats[catKey].push(entry);
  }

  _persist();
  closeLancamentoModal();
  rf();
  renderLancamentos();
}

function deleteLancamento(catKey, rowId) {
  if (!confirm('Excluir este lançamento?')) return;
  const md = getM();
  if (!rowId) return;
  md.cats[catKey] = (md.cats[catKey] || []).filter(r => r.id !== rowId);
  _persist();
  rf();
  renderLancamentos();
}

// Helpers do modal
function _updateSubcats(catKey) {
  const subList = SUBCATS[catKey] || [];
  const group = document.getElementById('lSubGroup');
  const sel   = document.getElementById('lSub');
  if (group) group.style.display = subList.length ? '' : 'none';
  if (sel)   sel.innerHTML = `<option value="">— Selecionar —</option>${subList.map(s => `<option>${s}</option>`).join('')}`;
}
function _toggleParcelas(val) {
  const show = val === 'Sim' ? '' : 'none';
  const g1 = document.getElementById('lPnGroup');
  const g2 = document.getElementById('lPnAtualGroup');
  if (g1) g1.style.display = show;
  if (g2) g2.style.display = show;
}
function _fmtInput(el) {
  let v = el.value.replace(/\D/g, '');
  if (!v) { el.value = ''; return; }
  el.value = (parseInt(v, 10) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
}

// ════════════════════════════════════════════════════════
//  ANALYTICS
// ════════════════════════════════════════════════════════
function rf() {
  const md = getM(), inc = md.inc; let tG = 0; const T = {};
  CATS.forEach(c => {
    const s = S(c.k); T[c.k] = s; tG += s;
    const p = inc > 0 ? s / inc : 0;
    document.getElementById('ct-' + c.k).textContent = R(s);
    document.getElementById('cp-' + c.k).textContent = (p * 100).toFixed(1) + '% da receita';
    const planEl = document.getElementById('cp-plan-' + c.k);
    if (planEl) {
      const planned = (typeof entradas !== 'undefined') ? (entradas.getData(curMonth)[c.k] || 0) : 0;
      let baseAmt = planned, baseLabel = 'Plano';
      if (!baseAmt && c.id > 0 && inc > 0) { baseAmt = inc * c.id; baseLabel = 'Meta'; }
      if (baseAmt > 0) {
        const diff = s - baseAmt;
        const ok = diff <= 0;
        planEl.innerHTML = `<span class="plan-base">${baseLabel} ${R(baseAmt)}</span><span class="plan-diff ${ok ? 'plan-ok' : 'plan-over'}">${ok ? '▼' : '▲'} ${R(Math.abs(diff))}</span>`;
        planEl.style.display = '';
      } else {
        planEl.style.display = 'none';
      }
    }
    const mx = Math.max(c.rx, p, 0.01);
    document.getElementById('cb-' + c.k).style.width = Math.min(p / mx * 100, 100) + '%';
    const tg = document.getElementById('tg-' + c.k);
    if (s === 0) { tg.textContent = ''; tg.className = 'cat-tag'; }
    else if (p <= c.id)  { tg.textContent = 'OK';      tg.className = 'cat-tag tok'; }
    else if (p <= c.rx)  { tg.textContent = 'ATENÇÃO';  tg.className = 'cat-tag twarn'; }
    else                  { tg.textContent = 'ACIMA';    tg.className = 'cat-tag tover'; }
  });
  document.getElementById('sG').textContent = R(tG);
  const sl = inc - tG, sEl = document.getElementById('sS');
  sEl.textContent = R(sl); sEl.style.color = sl >= 0 ? 'var(--green)' : 'var(--red-alert)';
  const pU = inc > 0 ? (tG / inc * 100) : 0, pEl = document.getElementById('sP');
  pEl.textContent = pU.toFixed(1) + '%';
  pEl.style.color = pU > 100 ? 'var(--red-alert)' : pU > 85 ? 'var(--orange)' : 'var(--text)';
  dD(T, tG, inc); dB(T, inc); dH(T, tG, inc);
}

function dD(T, tG, inc) {
  const cx = 90, cy = 90, r = 70, sw = 20, ci = 2 * Math.PI * r;
  let sg = '', of = 0, lg = '';
  CATS.forEach(c => {
    const p = inc > 0 ? T[c.k] / inc : 0, d = p * ci;
    sg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c.c}" stroke-width="${sw}" stroke-dasharray="${d} ${ci-d}" stroke-dashoffset="${-of}"/>`;
    of += d;
    lg += `<div class="leg-item"><div class="leg-dot" style="background:${c.c}"></div>${c.n}: ${(p*100).toFixed(1)}%</div>`;
  });
  const rm = Math.max(0, 1 - (inc > 0 ? tG / inc : 0));
  sg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--warm-gray)" stroke-width="${sw}" stroke-dasharray="${rm*ci} ${ci-rm*ci}" stroke-dashoffset="${-of}"/>`;
  const uP = inc > 0 ? (tG / inc * 100).toFixed(0) : '0';
  document.getElementById('dn').innerHTML = `<svg class="donut-svg" viewBox="0 0 180 180">${sg}<text class="donut-center" x="${cx}" y="${cy-4}" fill="var(--wine-deep)" font-family="Cormorant Garamond" font-size="28" font-weight="500">${uP}%</text><text class="donut-center" x="${cx}" y="${cy+13}" fill="var(--text-3)" font-family="DM Sans" font-size="9" font-weight="700" letter-spacing="1">COMPROMETIDO</text></svg><div class="legend">${lg}</div>`;
}

function dB(T, inc) {
  document.getElementById('bc').innerHTML = CATS.map(c => {
    const p = inc > 0 ? T[c.k] / inc : 0, mx = Math.max(c.rx, p, 0.01), fw = p / mx * 100, ip = c.id / mx * 100, pd = (p * 100).toFixed(1);
    const sc = p > c.rx ? 'var(--red-alert)' : p > c.id ? 'var(--orange)' : 'var(--green)';
    return `<div class="bar-row"><div class="bar-name">${c.n}</div><div class="bar-track"><div class="bar-fill" style="width:${Math.min(fw,100)}%;background:${c.c}">${parseFloat(pd)>3?pd+'%':''}</div><div class="bar-mk" style="left:${Math.min(ip,100)}%"><div class="bar-mk-lbl">Meta ${Math.round(c.id*100)}%</div></div></div><div class="bar-amt" style="color:${sc}">${R(T[c.k])}</div></div>`;
  }).join('');
}

function dH(T, tG, inc) {
  let sc = 100; const dt = [];
  CATS.forEach(c => {
    const p = inc > 0 ? T[c.k] / inc : 0;
    if (p > c.rx) { const ov = ((p - c.rx) * 100).toFixed(1); sc -= Math.min(25, Math.round(ov * 2)); dt.push(`<span style="color:var(--red-alert)">⚠ ${c.n}: ${ov}% acima do limite</span>`); }
    else if (T[c.k] > 0 && p <= c.id) dt.push(`<span style="color:var(--green)">✓ ${c.n}: dentro do ideal</span>`);
    else if (p > c.id) dt.push(`<span style="color:var(--orange)">● ${c.n}: acima do ideal, dentro do limite</span>`);
  });
  if (tG > inc) { sc -= 30; dt.unshift(`<span style="color:var(--red-alert)">⚠ Gastos excedem a receita!</span>`); }
  sc = Math.max(0, Math.min(100, sc));
  let w, cl;
  if (sc >= 80) { w = 'Excelente'; cl = 'var(--green)'; }
  else if (sc >= 60) { w = 'Bom'; cl = '#689F38'; }
  else if (sc >= 40) { w = 'Atenção'; cl = 'var(--orange)'; }
  else { w = 'Crítico'; cl = 'var(--red-alert)'; }
  document.getElementById('hs').textContent = sc; document.getElementById('hs').style.color = cl;
  document.getElementById('hw').textContent = w;  document.getElementById('hw').style.color = cl;
  document.getElementById('hb').style.width = sc + '%'; document.getElementById('hb').style.background = cl;
  document.getElementById('hd').innerHTML = dt.length ? dt.join('<br>') : '<span style="color:var(--green)">Comece lançando seus gastos nas categorias acima.</span>';
}

// ════════════════════════════════════════════════════════
//  HISTÓRICO ANUAL (tabela — delegada ao historico.js para charts)
// ════════════════════════════════════════════════════════
function renderHistory() {
  const histYearEl = document.getElementById('histYear');
  if (histYearEl) histYearEl.textContent = curYear;
  let hasData = false, rows = '';
  for (let m = 0; m < 12; m++) {
    const k = mKey(curYear, m), md = allData[k];
    if (!md) continue;
    const inc = md.inc || 0; let tG = 0; const vals = {};
    CATS.forEach(c => { const s = md.cats[c.k] ? md.cats[c.k].reduce((a, r) => a + (r.v || 0), 0) : 0; vals[c.k] = s; tG += s; });
    if (tG === 0 && m !== curMonth) continue;
    hasData = true;
    const saldo = inc - tG, pct = inc > 0 ? (tG / inc * 100).toFixed(1) : '0', isCur = m === curMonth;
    rows += `<tr style="${isCur ? 'background:var(--wine-mist);font-weight:600' : ''}"><td style="font-weight:700;color:var(--wine)">${MNF[m]}</td><td class="num">${R(inc)}</td>`;
    CATS.forEach(c => { rows += `<td class="num" style="color:${c.c}">${R(vals[c.k])}</td>`; });
    rows += `<td class="num" style="font-weight:700">${R(tG)}</td><td class="num" style="color:${saldo>=0?'var(--green)':'var(--red-alert)'}">${R(saldo)}</td><td class="num">${pct}%</td></tr>`;
  }
  const wrap = document.getElementById('histWrap');
  if (!wrap) return;
  if (!hasData) { wrap.innerHTML = `<div class="hist-empty">Nenhum dado preenchido para ${curYear} ainda.</div>`; return; }
  wrap.innerHTML = `<table class="hist-tbl"><thead><tr><th>Mês</th><th>Receita</th>${CATS.map(c=>`<th style="color:${c.c}">${c.n.split(' ').pop()}</th>`).join('')}<th>Total</th><th>Saldo</th><th>%</th></tr></thead><tbody>${rows}</tbody></table>`;
}

// ════ INIT ════
if (checkAuthentication()) { displayUserInfo(); init(); }
