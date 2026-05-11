// ════════════════════════════════════════════════════════
//  AUTHENTICATION CHECK
// ════════════════════════════════════════════════════════
function checkAuthentication() {
  if (!authManager.isLoggedIn()) {
    console.warn('User not authenticated. Redirecting to login...');
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

function displayUserInfo() {
  const user = authManager.getUserInfo();
  if (user) {
    const userNameEl = document.getElementById('headerUserName');
    if (userNameEl) {
      userNameEl.textContent = user.username || user.email;
      userNameEl.title = `${user.email} (${user.provider})`;
    }
  }
}

function handleLogout() {
  if (confirm('Tem certeza que deseja sair?')) {
    authManager.logout();
    window.location.href = 'login.html';
  }
}

// ════════════════════════════════════════════════════════
//  NAVIGATION
// ════════════════════════════════════════════════════════
function switchPage(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t=>t.classList.remove('active'));
  document.getElementById('page-'+id).classList.add('active');
  event.currentTarget.classList.add('active');
  window.scrollTo({top:0,behavior:'smooth'});
}
const CATS=[
  {k:'fixos',n:'Gastos Fixos',e:'🏠',c:'#7B2828',rn:.30,rx:.50,id:.35,d:'Despesas recorrentes no mês.',ex:['Aluguel','Prestações','Mensalidades','Planos','Seguro','Educação','Saúde']},
  {k:'variaveis',n:'Gastos Variáveis',e:'🛒',c:'#B44545',rn:.15,rx:.25,id:.20,d:'Despesas que oscilam no mês.',ex:['Alimentação','Lazer','Transporte','Cartão','Consumo geral']},
  {k:'conforto',n:'Conforto',e:'☕',c:'#D4845A',rn:0,rx:.10,id:.05,d:'Despesas opcionais.',ex:['Uber','iFood','Streaming','Mercado Livre','Amazon','Shopee']},
  {k:'metas',n:'Metas',e:'🎯',c:'#C4954A',rn:.10,rx:.15,id:.15,d:'Caixinhas para conquistas.',ex:['Viagem','Casa','Carro','Sonho']},
  {k:'conhecimento',n:'Conhecimento',e:'📚',c:'#8B7028',rn:0,rx:.10,id:.05,d:'Investimento em educação.',ex:['Cursos','Imersões','Mentoria','Leitura']},
  {k:'investimento',n:'Investimento',e:'📈',c:'#2E7D32',rn:.15,rx:.25,id:.20,d:'Construção de patrimônio.',ex:['Reserva Emergência','Reserva Oportunidade','Carteira','Consórcio']}
];
const MN=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const MNF=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
let allData={};let curYear,curMonth,ak=null;
function mKey(y,m){return y+'-'+m}
function curKey(){return mKey(curYear,curMonth)}
function ensureMonth(y,m){const k=mKey(y,m);if(!allData[k]){allData[k]={inc:3000,cats:{}};CATS.forEach(c=>allData[k].cats[c.k]=[])}return allData[k]}
function getM(){return ensureMonth(curYear,curMonth)}
function init(){const d=new Date();curYear=d.getFullYear();curMonth=d.getMonth();ensureMonth(curYear,curMonth);renderMonthBar();rC();loadMonth()}
function renderMonthBar(){
  const bar=document.getElementById('monthBar');
  let h=MN.map((m,i)=>`<button class="month-btn ${i===curMonth?'active':''}" onclick="switchMonth(${i})">${m}</button>`).join('');
  h+=`<div class="year-nav"><button class="year-btn" onclick="switchYear(-1)">‹</button><span class="year-label" id="ylbl">${curYear}</span><button class="year-btn" onclick="switchYear(1)">›</button></div>`;
  bar.innerHTML=h;
}
function switchMonth(m){saveCurrentMonth();curMonth=m;cE();ensureMonth(curYear,curMonth);renderMonthBar();loadMonth()}
function switchYear(dir){saveCurrentMonth();curYear+=dir;cE();ensureMonth(curYear,curMonth);renderMonthBar();loadMonth()}
function saveCurrentMonth(){const md=getM();md.inc=parseNum(document.getElementById('ii').value)}
function loadMonth(){const md=getM();document.getElementById('ii').value=Fmt(md.inc);rf();renderHistory()}
function Fmt(v){return v.toLocaleString('pt-BR',{minimumFractionDigits:0,maximumFractionDigits:0})}
function R(v){return'R$ '+Fmt(v)}
function parseNum(s){if(!s)return 0;return parseFloat(String(s).replace(/[^\d,.-]/g,'').replace(/\./g,'').replace(',','.'))||0}
function S(k){return getM().cats[k].reduce((s,r)=>s+(r.v||0),0)}
function oIC(el){const raw=el.value.replace(/[^\d]/g,'');const md=getM();md.inc=parseInt(raw)||0;el.value=Fmt(md.inc);rf()}
function rC(){
  document.getElementById('cg').innerHTML=CATS.map(c=>`
    <div class="card cat-card" id="cc-${c.k}" style="--c:${c.c}" onclick="oE('${c.k}')">
      <div class="cat-tag" id="tg-${c.k}"></div>
      <div class="cat-top"><span class="cat-emoji">${c.e}</span><span class="cat-name">${c.n}</span></div>
      <div class="cat-total" id="ct-${c.k}" style="color:${c.c}">R$ 0</div>
      <div class="cat-pct" id="cp-${c.k}">0% da receita</div>
      <div class="cat-bar-bg"><div class="cat-bar-fg" id="cb-${c.k}" style="width:0%;background:${c.c}"></div><div class="cat-bar-mk" style="left:${c.id*100}%"></div></div>
      <div class="cat-ref"><span>Faixa: ${c.rn?Math.round(c.rn*100)+'–':'até '}${Math.round(c.rx*100)}%</span><span>Meta: ${Math.round(c.id*100)}%</span></div>
      <div class="cat-hint">clique para lançar gastos</div>
    </div>`).join('');
}
function oE(k){
  ak=k;const c=CATS.find(x=>x.k===k),md=getM();
  document.querySelectorAll('.cat-card').forEach(el=>el.classList.remove('on'));
  document.getElementById('cc-'+k).classList.add('on');
  document.getElementById('ec').style.borderTopColor=c.c;
  document.getElementById('et').textContent=c.e+' '+c.n;
  document.getElementById('ei').innerHTML=c.d+'<br><strong>Exemplos:</strong> '+c.ex.join(', ');
  if(md.cats[k].length===0)md.cats[k].push({ds:'',v:0,t:'',dt:'',pc:'Não',pn:''});
  rR();
  const p=document.getElementById('ep');p.classList.add('open');p.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function cE(){ak=null;document.querySelectorAll('.cat-card').forEach(el=>el.classList.remove('on'));document.getElementById('ep').classList.remove('open')}
function rR(){
  const k=ak;if(!k)return;const c=CATS.find(x=>x.k===k),md=getM();
  document.getElementById('eb').innerHTML=md.cats[k].map((r,i)=>`<tr>
    <td><input class="fi" value="${r.ds}" onchange="U(${i},'ds',this.value)" placeholder="${c.ex[i%c.ex.length]||'Descrição'}"></td>
    <td><input class="fi fi-v" value="${r.v?Fmt(r.v):''}" onchange="UV(${i},this)" placeholder="0"></td>
    <td><select class="sel" onchange="U(${i},'t',this.value)"><option value="">—</option><option ${r.t==='Online'?'selected':''}>Online</option><option ${r.t==='Presencial'?'selected':''}>Presencial</option></select></td>
    <td><input class="fi fi-d" type="date" value="${r.dt||''}" onchange="U(${i},'dt',this.value)"></td>
    <td><select class="sel" onchange="U(${i},'pc',this.value)"><option ${r.pc!=='Sim'?'selected':''}>Não</option><option ${r.pc==='Sim'?'selected':''}>Sim</option></select></td>
    <td><input class="fi fi-p" value="${r.pn||''}" onchange="U(${i},'pn',this.value)" placeholder="—"></td>
    <td><button class="btn-del" onclick="dR(${i})">✕</button></td>
  </tr>`).join('');
  document.getElementById('ev').textContent=R(S(k));
}
function aR(){if(!ak)return;getM().cats[ak].push({ds:'',v:0,t:'',dt:'',pc:'Não',pn:''});rR()}
function dR(i){getM().cats[ak].splice(i,1);rR();rf()}
function U(i,f,v){getM().cats[ak][i][f]=v}
function UV(i,el){const v=parseNum(el.value);getM().cats[ak][i].v=v;el.value=v?Fmt(v):'';rR();rf()}
function rf(){
  const md=getM(),inc=md.inc;let tG=0;const T={};
  CATS.forEach(c=>{const s=S(c.k);T[c.k]=s;tG+=s;
    const p=inc>0?s/inc:0;
    document.getElementById('ct-'+c.k).textContent=R(s);
    document.getElementById('cp-'+c.k).textContent=(p*100).toFixed(1)+'% da receita';
    const mx=Math.max(c.rx,p,0.01);document.getElementById('cb-'+c.k).style.width=Math.min(p/mx*100,100)+'%';
    const tg=document.getElementById('tg-'+c.k);
    if(s===0){tg.textContent='';tg.className='cat-tag';}
    else if(p<=c.id){tg.textContent='OK';tg.className='cat-tag tok';}
    else if(p<=c.rx){tg.textContent='ATENÇÃO';tg.className='cat-tag twarn';}
    else{tg.textContent='ACIMA';tg.className='cat-tag tover';}
  });
  document.getElementById('sG').textContent=R(tG);
  const sl=inc-tG,sEl=document.getElementById('sS');sEl.textContent=R(sl);sEl.style.color=sl>=0?'var(--green)':'var(--red-alert)';
  const pU=inc>0?(tG/inc*100):0,pEl=document.getElementById('sP');pEl.textContent=pU.toFixed(1)+'%';pEl.style.color=pU>100?'var(--red-alert)':pU>85?'var(--orange)':'var(--text)';
  dD(T,tG,inc);dB(T,inc);dH(T,tG,inc);
}
function dD(T,tG,inc){
  const cx=90,cy=90,r=70,sw=20,ci=2*Math.PI*r;let sg='',of=0,lg='';
  CATS.forEach(c=>{const p=inc>0?T[c.k]/inc:0,d=p*ci;sg+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c.c}" stroke-width="${sw}" stroke-dasharray="${d} ${ci-d}" stroke-dashoffset="${-of}"/>`;of+=d;lg+=`<div class="leg-item"><div class="leg-dot" style="background:${c.c}"></div>${c.n}: ${(p*100).toFixed(1)}%</div>`;});
  const rm=Math.max(0,1-(inc>0?tG/inc:0));sg+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--warm-gray)" stroke-width="${sw}" stroke-dasharray="${rm*ci} ${ci-rm*ci}" stroke-dashoffset="${-of}"/>`;
  const uP=inc>0?(tG/inc*100).toFixed(0):'0';
  document.getElementById('dn').innerHTML=`<svg class="donut-svg" viewBox="0 0 180 180">${sg}<text class="donut-center" x="${cx}" y="${cy-4}" fill="var(--wine-deep)" font-family="Cormorant Garamond" font-size="28" font-weight="500">${uP}%</text><text class="donut-center" x="${cx}" y="${cy+13}" fill="var(--text-3)" font-family="DM Sans" font-size="9" font-weight="700" letter-spacing="1">COMPROMETIDO</text></svg><div class="legend">${lg}</div>`;
}
function dB(T,inc){
  document.getElementById('bc').innerHTML=CATS.map(c=>{
    const p=inc>0?T[c.k]/inc:0,mx=Math.max(c.rx,p,0.01),fw=p/mx*100,ip=c.id/mx*100,pd=(p*100).toFixed(1);
    let sc=p>c.rx?'var(--red-alert)':p>c.id?'var(--orange)':'var(--green)';
    return`<div class="bar-row"><div class="bar-name">${c.n}</div><div class="bar-track"><div class="bar-fill" style="width:${Math.min(fw,100)}%;background:${c.c}">${parseFloat(pd)>3?pd+'%':''}</div><div class="bar-mk" style="left:${Math.min(ip,100)}%"><div class="bar-mk-lbl">Meta ${Math.round(c.id*100)}%</div></div></div><div class="bar-amt" style="color:${sc}">${R(T[c.k])}</div></div>`;
  }).join('');
}
function dH(T,tG,inc){
  let sc=100;const dt=[];
  CATS.forEach(c=>{const p=inc>0?T[c.k]/inc:0;if(p>c.rx){const ov=((p-c.rx)*100).toFixed(1);sc-=Math.min(25,Math.round(ov*2));dt.push(`<span style="color:var(--red-alert)">⚠ ${c.n}: ${ov}% acima do limite</span>`);}else if(T[c.k]>0&&p<=c.id)dt.push(`<span style="color:var(--green)">✓ ${c.n}: dentro do ideal</span>`);else if(p>c.id)dt.push(`<span style="color:var(--orange)">● ${c.n}: acima do ideal, dentro do limite</span>`);});
  if(tG>inc){sc-=30;dt.unshift(`<span style="color:var(--red-alert)">⚠ Gastos excedem a receita!</span>`);}
  sc=Math.max(0,Math.min(100,sc));
  let w,cl;if(sc>=80){w='Excelente';cl='var(--green)';}else if(sc>=60){w='Bom';cl='#689F38';}else if(sc>=40){w='Atenção';cl='var(--orange)';}else{w='Crítico';cl='var(--red-alert)';}
  document.getElementById('hs').textContent=sc;document.getElementById('hs').style.color=cl;
  document.getElementById('hw').textContent=w;document.getElementById('hw').style.color=cl;
  document.getElementById('hb').style.width=sc+'%';document.getElementById('hb').style.background=cl;
  document.getElementById('hd').innerHTML=dt.length?dt.join('<br>'):'<span style="color:var(--green)">Comece lançando seus gastos nas categorias acima.</span>';
}
function renderHistory(){
  document.getElementById('histYear').textContent=curYear;
  let hasData=false,rows='';
  for(let m=0;m<12;m++){
    const k=mKey(curYear,m),md=allData[k];
    if(!md)continue;
    const inc=md.inc||0;let tG=0;const vals={};
    CATS.forEach(c=>{const s=md.cats[c.k]?md.cats[c.k].reduce((a,r)=>a+(r.v||0),0):0;vals[c.k]=s;tG+=s;});
    if(tG===0&&m!==curMonth)continue;
    hasData=true;
    const saldo=inc-tG,pct=inc>0?(tG/inc*100).toFixed(1):'0',isCur=m===curMonth;
    rows+=`<tr style="${isCur?'background:var(--wine-mist);font-weight:600':''}"><td style="font-weight:700;color:var(--wine)">${MNF[m]}</td><td class="num">${R(inc)}</td>`;
    CATS.forEach(c=>{rows+=`<td class="num" style="color:${c.c}">${R(vals[c.k])}</td>`;});
    rows+=`<td class="num" style="font-weight:700">${R(tG)}</td><td class="num" style="color:${saldo>=0?'var(--green)':'var(--red-alert)'}">${R(saldo)}</td><td class="num">${pct}%</td></tr>`;
  }
  if(!hasData){document.getElementById('histWrap').innerHTML=`<div class="hist-empty">Nenhum dado preenchido para ${curYear} ainda.</div>`;return;}
  document.getElementById('histWrap').innerHTML=`<table class="hist-tbl"><thead><tr><th>Mês</th><th>Receita</th>${CATS.map(c=>`<th style="color:${c.c}">${c.e} ${c.n.split(' ').pop()}</th>`).join('')}<th>Total</th><th>Saldo</th><th>%</th></tr></thead><tbody>${rows}</tbody></table>`;
}

// ════ INIT ════
if (checkAuthentication()) {
  displayUserInfo();
  init();
}
