const DATA = __DATA__;
const IMG = __IMG__;

// ---- i18n: Sprachdateien liegen in lang/*.js und registrieren sich in window.LANGS ----
const LANGS = window.LANGS || {};
function detectLang(){
  const q = new URLSearchParams(location.search).get('lang');
  if (q && LANGS[q]) return q;
  try { const st = localStorage.getItem('acnh-lang'); if (st && LANGS[st]) return st; } catch(e){}
  const keys = Object.keys(LANGS);
  for (const l of (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language||''])){
    const c = String(l).toLowerCase();
    const hit = keys.find(k=>k.toLowerCase()===c) || keys.find(k=>k.toLowerCase()===c.split('-')[0]);
    if (hit) return hit;
  }
  return LANGS.en ? 'en' : keys[0];
}
let lang = detectLang(), LG = LANGS[lang];
const lookup = (L, key, one) => (one && L.strings[key+'_one']!==undefined) ? L.strings[key+'_one'] : L.strings[key];
function t(key, p){
  const one = !!p && p.n===1;
  let s = lookup(LG, key, one);
  if (s===undefined && LANGS.en) s = lookup(LANGS.en, key, one);
  if (s===undefined) s = key;
  return p ? s.replace(/\{(\w+)\}/g, (m,k)=> k in p ? p[k] : m) : s;
}
const has = k => LG.strings[k]!==undefined || !!(LANGS.en && LANGS.en.strings[k]!==undefined);
const tx = (k, fallback) => has(k) ? t(k) : fallback;     // Text mit Rueckfall, falls ein Schluessel (z. B. neue Schattengroesse) fehlt

// ---- Category configuration ----
const FISH_SLOTS = [
  {e:'☀️', d:[[9,16]],           r:[[9,16]]},
  {e:'🌅', d:[[4,9],[16,21]],    r:[[4,9],[16,21]]},
  {e:'🌙', d:[[21,4]],           r:[[21,24],[0,4]]},
];
const BUG_SLOTS = [
  {e:'🌙', d:[[23,4]],  r:[[23,24],[0,4]]},
  {e:'🌅', d:[[4,8]],   r:[[4,8]]},
  {e:'☀️', d:[[8,16]],  r:[[8,16]]},
  {e:'🌤️', d:[[16,17]], r:[[16,17]]},
  {e:'🌇', d:[[17,19]], r:[[17,19]]},
  {e:'🌃', d:[[19,23]], r:[[19,23]]},
];
for (const s of [...FISH_SLOTS, ...BUG_SLOTS]) s.w = s.r.reduce((a,[x,y])=>a+y-x, 0);
// Uhrzeiten je nach Sprache als 24-h („9–16 Uhr“) oder 12-h („9am–4pm“)
const fmtH = h => { h %= 24; return ((h%12)||12) + (h<12 ? 'am' : 'pm'); };
function fmtRanges(rs, sep=' & '){
  if (LG.meta.clock===12) return rs.map(([a,b])=>fmtH(a)+'–'+fmtH(b)).join(sep);
  return rs.map(([a,b])=>a+'–'+b).join(sep) + (LG.meta.hoursSuffix||'');
}
const slotLabel = s => fmtRanges(s.d);

const SIZE_RANK = {'X-Small':1,'Small':2,'Medium':3,'Long':3.5,'Large':4,'X-Large':5,'X-Large w/Fin':5.5,'XX-Large':6};
const SPEED_RANK = {'Stationary':0,'Very slow':1,'Slow':2,'Medium':3,'Fast':4,'Very fast':5};
const sizeL = z => tx('size.'+z, z), speedL = z => tx('speed.'+z, z);

const PCT_STOPS = [[0.3,[238,120,112]],[2,[247,170,92]],[5,[246,217,102]],[10,[176,218,121]],[20,[84,188,132]]];
const WGT_STOPS = [[1,[238,120,112]],[5,[247,170,92]],[15,[246,217,102]],[40,[176,218,121]],[100,[84,188,132]]];

// Texte (Namen, Hinweise, Quellen …) stehen in lang/*.js unter den Schluesseln tab.*, col.*, note.*, foot.* usw.
const CATS = {
  fish: {
    data:DATA.fish, slots:FISH_SLOTS, pct:true, stops:PCT_STOPS,
    cols:[
      {k:'fluss',    e:'🏞️'},
      {k:'klippe',   e:'⛰️'},
      {k:'muendung', e:'🏖️'},
      {k:'teich',    e:'🐸'},
      {k:'meer',     e:'🌊'},
      {k:'steg',     e:'🎣'},
    ],
    meta:[
      {k:'size',  get:f=>sizeL(f.shadow), rank:f=>SIZE_RANK[f.shadow] ?? -1},
      {k:'price', get:f=>f.sell!=null?fmtNum(f.sell)+' ✦':'', rank:f=>f.sell ?? -1},
    ],
  },
  bugs: {
    data:DATA.bugs, slots:BUG_SLOTS, pct:false, stops:WGT_STOPS,
    cols:[
      {k:'baum',   e:'🌳'},
      {k:'stumpf', e:'🪵'},
      {k:'blume',  e:'🌸'},
      {k:'boden',  e:'🌱'},
      {k:'fels',   e:'🪨'},
      {k:'wasser', e:'💧'},
      {k:'luft',   e:'🦋'},
      {k:'sonst',  e:'👤'},
    ],
    meta:[
      {k:'price', get:f=>fmtNum(f.sell)+' ✦', rank:f=>f.sell ?? -1},
    ],
  },
  sea: {
    data:DATA.sea, slots:FISH_SLOTS, pct:true, stops:PCT_STOPS,
    cols:[{k:'tauchen', e:''}],   // nur eine Spalte: kein Fundort-Filter, keine Fundort-Beschriftung
    meta:[
      {k:'size',  get:f=>sizeL(f.shadow), rank:f=>SIZE_RANK[f.shadow] ?? -1},
      {k:'speed', get:f=>speedL(f.speed), rank:f=>SPEED_RANK[f.speed] ?? -1},
      {k:'price', get:f=>fmtNum(f.sell)+' ✦', rank:f=>f.sell ?? -1},
    ],
  },
};
const colN = c => t('col.'+c.k), colT = c => t('col.'+c.k+'.tip'), metaN = m => t('meta.'+m.k);
const nameOf = f => f.trash ? t('trash.'+f.id) : (lang==='en' ? titleEn(f.en) : ((f.nm && f.nm[lang]) || titleEn(f.en)));
const subOf = f => { const x = lang==='en' ? '' : titleEn(f.en); return x===nameOf(f) ? '' : x; };
const hay = f => fold(nameOf(f)+' '+f.en+' '+Object.values(f.nm||{}).join(' '));   // Suche findet Namen in allen Sprachen

// ---- Helpers ----
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fold = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ß/g,'ss');
const titleEn = s => s.replace(/(^|[\s-])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
function fmtNum(n){ return n.toLocaleString(LG.meta.locale); }
function ymd(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
function heat(v, stops){
  if (v <= stops[0][0]) return rgb(stops[0][1]);
  for (let i=1;i<stops.length;i++){
    if (v <= stops[i][0]){
      const [a,ca]=stops[i-1],[b,cb]=stops[i], t=(v-a)/(b-a);
      return rgb(ca.map((x,j)=>Math.round(x+(cb[j]-x)*t)));
    }
  }
  return rgb(stops[stops.length-1][1]);
}
function slotOfHour(cat, h){ return cat.slots.findIndex(s=>s.r.some(([a,b])=>h>=a && h<b)); }
// Zeitfenster-Einteilung: Insekten haben 6, Fische/Tauchtiere 3 Fenster. Beim Kategoriewechsel wird das gewaehlte Fenster
// auf das Fenster mit der groessten Uhrzeit-Ueberschneidung abgebildet („Jetzt“ und „Alle Zeiten“ bleiben unveraendert).
const slotsOf = k => k==='bugs' ? BUG_SLOTS : FISH_SLOTS;
function mapTime(from, to, time){
  if (typeof time!=='number') return time;
  const A = slotsOf(from), B = slotsOf(to);
  if (A===B || !A[time]) return A===B ? time : 'now';
  const hrs = []; for (const [a,b] of A[time].r) for (let x=a;x<b;x++) hrs.push(x);
  const mid = hrs[Math.floor(hrs.length/2)];
  let best = -1, bi = 0;
  B.forEach((s,j)=>{
    let n = 0; for (const [a,b] of s.r) for (let x=a;x<b;x++) if (hrs.includes(x)) n++;
    const score = n*10 + (s.r.some(([a,b])=>mid>=a && mid<b) ? 1 : 0);
    if (score>best){ best = score; bi = j; }
  });
  return bi;
}

// ---- State ----
const now0 = new Date();
const S = {
  cat: CATS[localStorage.getItem('acnh-cat')] ? localStorage.getItem('acnh-cat') : 'fish',
  hemi: localStorage.getItem('acnh-hemi') || 'N',
  months: new Set([now0.getMonth()]),
  time: 'now',           // 'now' | 'all' | slot index
  date: ymd(now0),
  q:'', locs:new Set(), unavail:false, trash:false,
  norm: localStorage.getItem('acnh-norm')!=='0',
  rain:false, sizes:new Set(), place:'main', island:'normal',
  sort:{k:'prob', d:'desc'},
  view:'cat',            // 'cat' = Tabelle einer Kategorie, 'todo' = Uebersicht aller offenen Tiere
  justCaught:new Set(), todoAvail:false,
};
const cat = () => CATS[S.cat];

// ---- Gefangen-Markierungen (nur im Browser gespeichert) ----
function loadCaught(){
  try { const j = JSON.parse(localStorage.getItem('acnh-caught') || '{}'); return {fish:new Set(j.fish||[]), bugs:new Set(j.bugs||[]), sea:new Set(j.sea||[])}; }
  catch(e){ return {fish:new Set(), bugs:new Set(), sea:new Set()}; }
}
S.caught = loadCaught();
S.hideCaught = localStorage.getItem('acnh-hidecaught')==='1';
function saveCaught(){
  try { localStorage.setItem('acnh-caught', JSON.stringify(Object.fromEntries(Object.entries(S.caught).map(([k,v])=>[k,[...v]])))); } catch(e){}
}
const isCaught = f => S.caught[S.cat].has(f.id);
function toggleCaught(id){ const set = S.caught[S.cat]; id = +id; set.has(id) ? set.delete(id) : set.add(id); saveCaught(); updateTabs(); }
// Müll und Perle stehen nicht im Critterpedia: kein Haken, nicht im Zähler
const untracked = f => f.trash || f.nocount;
const chkBtn = f => untracked(f) ? '<span class="chk-sp"></span>'
  : `<button type="button" class="chk" data-chk="${f.id}" aria-pressed="${isCaught(f)}" aria-label="${esc(t('chk.aria',{name:nameOf(f)}))}" title="${esc(t('chk.title'))}">✓</button>`;

function selectedSlots(){
  const c = cat();
  if (S.time==='all') return c.slots.map((s,i)=>[i,s.w]);
  if (S.time==='now') return [[slotOfHour(c, new Date().getHours()),1]];
  return [[S.time,1]];
}
// Fische: Pool je Fundort. Klippe/Mündung enthalten zusätzlich die Fluss-Fische, der Steg zusätzlich die Meer-Fische.
const POOL = {fluss:['fluss'], klippe:['fluss','klippe'], muendung:['fluss','muendung'], teich:['teich'], meer:['meer'], steg:['meer','steg']};
// ---- Meileninseln (Nook-Meilen-Ticket) – Einschränkungen nach Ninji's Mystery Tour Islands Guide ----
const ISL = {};
for (const [k,v] of Object.entries(DATA.islands)) ISL[k] = {...v, fishSet: v.fish ? new Set(v.fish) : null, bugSet: v.bugs ? new Set(v.bugs) : null};
const islLabel = k => t('isl.'+k+'.label');
const isl = () => S.place==='tour' ? ISL[S.island] : null;
// Darf dieser Eintrag auf der gewählten Insel überhaupt vorkommen?
function islandOk(f){
  const i = isl(); if (!i) return true;
  if (S.cat==='fish') return f.trash ? (i.fishSet===null || i.trash) : (i.fishSet===null ? !i.trash : i.fishSet.has(f.id));
  if (S.cat==='bugs') return i.bugSet===null || i.bugSet.has(f.id);
  return true;
}
const showTrash = () => S.trash || !!(isl() && isl().trash);
const fishNorm = () => S.norm || !!(isl() && (isl().fishSet!==null || isl().trash));
const normOn = () => (S.cat==='fish' && fishNorm()) || (S.cat==='sea' && S.sizes.size>0);
// Regen: Regen-Fische/-Insekten nur bei Regen, „nicht bei Regen“-Insekten nur ohne Regen
function isAvail(f, rain=S.rain){
  if (f.rain || f.weather==='rain') return rain;
  if (f.weather==='norain') return !rain;
  return true;
}
const sizeOk = (f, sizes=S.sizes) => !sizes.size || sizes.has(f.shadow);   // Müll hat laut FishStatusParam ebenfalls Schattengrößen (Dose klein, Stiefel mittel, Reifen groß, Stein winzig)
function cellsOf(f){
  if (S.cat!=='fish') return f.cells;
  const out = {};
  if (!fishNorm()){
    for (const [k,v] of Object.entries(f.cells)) out[k] = v;
    return out;
  }
  if (f.trash){
    for (const k of ['fluss','klippe','muendung','teich']) out[k] = f.cells.fluss;
    for (const k of ['meer','steg']) out[k] = f.cells.meer;
    return out;
  }
  const [home, cell] = Object.entries(f.cells)[0];
  for (const [k,locs] of Object.entries(POOL)) if (locs.includes(home)) out[k] = cell;
  return out;
}
const totCache = {};
// Summe aller Rohwerte je Monat/Zeitfenster am Fundort k über alle Einträge, die dort gerade vorkommen können
function colTotals(k, rain=S.rain, sizes=S.sizes){
  const key = [S.cat,k,S.hemi,showTrash(),rain,[...sizes].sort().join(','),S.place==='tour'?S.island:'-'].join('|');
  if (totCache[key]) return totCache[key];
  const h = S.hemi==='N'?0:1, t = new Array(cat().slots.length*12).fill(0);
  for (const f of cat().data){
    if ((f.trash && !showTrash()) || !isAvail(f, rain) || !sizeOk(f, sizes) || !islandOk(f)) continue;   // Muell nur, wenn „Müll einbeziehen“ aktiv ist
    const c = cellsOf(f)[k]; if (!c) continue;
    c[h].forEach((v,i)=>{ t[i]+=v; });
  }
  return totCache[key] = t;
}
function value(cell, slots=selectedSlots(), months=[...S.months], tot=null){
  const a = cell[S.hemi==='N'?0:1], n = cat().slots.length;
  let sum=0, mc=0;
  for (const m of months){
    let s=0,w=0;
    for (const [i,wt] of slots){
      let v = a[m*n+i];
      if (tot){ const d = tot[m*n+i]; if (!(d>0)) continue; v = v*100/d; }   // Zeitfenster ohne jeden Fisch zaehlen nicht mit
      s+=v*wt; w+=wt;
    }
    if (w>0){ sum += s/w; mc++; }
  }
  return mc ? sum/mc : 0;
}
function fmtVal(v){
  if (v<=0) return '–';
  if (cat().pct){ return v<0.1 ? t('pct.tiny') : t('pct.value',{v:fmtNum(Math.round(v*10)/10)}); }
  return fmtNum(Math.round(v*10)/10);
}
const imgOf = f => f.trash ? `<span class="em">${f.emoji}</span>` : `<img src="${IMG[S.cat][f.id]}" alt="" width="46" height="46" loading="lazy">`;

// ---- Controls ----
const trackedN = k => CATS[k].data.filter(f=>!untracked(f)).length;
const openN = () => Object.keys(CATS).reduce((a,k)=>a+trackedN(k)-S.caught[k].size, 0);
const tabSmall = k => k==='todo' ? t('tab.todo.small',{n:openN()}) : t('tab.caught',{n:S.caught[k].size, total:trackedN(k)});
function buildTabs(){
  $('tabs').innerHTML = [...Object.keys(CATS), 'todo'].map(k=>
    `<button class="tab" role="tab" data-c="${k}" aria-selected="false">${t('tab.'+k)}<small>${tabSmall(k)}</small></button>`).join('');
}
function updateTabs(){ document.querySelectorAll('#tabs .tab').forEach(b=>{ b.querySelector('small').textContent = tabSmall(b.dataset.c); }); }
let headSig = '';
const baseCols = () => cat().cols;
const visCols = () => S.locs.size ? baseCols().filter(x=>S.locs.has(x.k)) : baseCols();
function buildHead(){
  const c = cat(), vc = visCols(), sig = S.cat+'|'+lang+'|'+vc.map(x=>x.k).join(',');
  if (sig === headSig) return;
  headSig = sig;
  $('head').innerHTML =
    `<th class="l" aria-sort="none"><button data-s="name">${esc(t('word.'+S.cat))} <span class="arr">↕</span></button></th>` +
    vc.map(x=>`<th><button data-s="${x.k}" title="${esc(colT(x))}">${x.e ? x.e+' ' : ''}${esc(colN(x))}<span class="arr">↕</span></button></th>`).join('') +
    c.meta.map(m=>`<th><button data-s="${m.k}">${esc(metaN(m))} <span class="arr">↕</span></button></th>`).join('');
}
function buildLocs(){
  $('locs').innerHTML = baseCols().map(x=>`<button class="chip" data-l="${x.k}" aria-pressed="false" title="${esc(colT(x))}">${x.e} ${esc(colN(x))}</button>`).join('');
}
function buildCat(){
  const c = cat();
  const td = S.view==='todo';
  $('times').innerHTML = [['now',t('time.now')],['all',t('time.all')], ...(td ? FISH_SLOTS : c.slots).map((s,i)=>[i,`${s.e} ${slotLabel(s)}`])]
    .map(([k,l])=>`<button class="chip sky" data-t="${k}" aria-pressed="false">${l}</button>`).join('');
  buildLocs();
  headSig = ''; buildHead();
  $('sortsel').innerHTML = [['prob:desc', t(c.pct?'sort.common':'sort.common.w')],['prob:asc', t(c.pct?'sort.rare':'sort.rare.w')],['name:asc',t('sort.az')],['name:desc',t('sort.za')],
    ...c.meta.flatMap(m=>[[m.k+':desc',metaN(m)+' ↓'],[m.k+':asc',metaN(m)+' ↑']])].map(([v,l])=>`<option value="${v}">${esc(l)}</option>`).join('');
  $('q').placeholder = t(td ? 'search.todo' : 'search.'+S.cat);
  setNote();
  $('normlbl').hidden = S.cat!=='fish' || td;
  $('foot').innerHTML = t('foot.'+S.cat) + ' ';
  $('trashlbl').hidden = S.cat!=='fish' || td;
  $('rainlbl').hidden = S.cat==='sea' && !td;
  $('unavaillbl').hidden = td; $('hidecaughtlbl').hidden = td;
  $('locrow').hidden = td || baseCols().length<2;   // Tauchtiere haben nur einen Fundort -> kein Filter
  const sizes = [...new Set(c.data.filter(f=>f.shadow).map(f=>f.shadow))].sort((a,b)=>SIZE_RANK[a]-SIZE_RANK[b]);
  $('sizerow').hidden = !sizes.length || td;
  $('sortsel').hidden = td; $('todo').hidden = !td; document.querySelector('.tablewrap').hidden = td; document.querySelector('.legend').hidden = td;
  $('sizes').innerHTML = sizes.map(z=>`<button class="chip" data-z="${z}" aria-pressed="false">${esc(sizeL(z))}</button>`).join('');
  $('lglo').textContent = t(c.pct ? 'legend.rare' : 'legend.rare.w'); $('lghi').textContent = t(c.pct ? 'legend.common' : 'legend.common.w');
  $('lg').style.background = 'linear-gradient(90deg,' + c.stops.map(s=>rgb(s[1])).join(',') + ')';
  document.querySelector('table').classList.toggle('dense', c.cols.length>6);
}
function setNote(){
  if (S.view==='todo'){ $('note').hidden = true; return; }
  let n = (S.cat==='fish' && fishNorm()) ? t('note.fish.norm') : t('note.'+S.cat);
  const i = isl();
  if (i) n += ' ' + (S.cat==='sea' ? t('note.isl.sea')
    : t('note.isl.head',{label:esc(islLabel(S.island)), text:esc(t('isl.'+S.island+'.text'))}) + ' ' + t(S.cat==='fish' ? 'note.isl.fish' : 'note.isl.bugs'));
  if (normOn() && S.sizes.size) n += ' ' + t('note.sizefilter');
  $('note').hidden = false; $('note').innerHTML = n;
}
function syncControls(){
  document.querySelectorAll('#tabs .tab').forEach(b=>b.setAttribute('aria-selected', b.dataset.c===(S.view==='todo' ? 'todo' : S.cat)));
  document.querySelectorAll('#hemi button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.h===S.hemi));
  document.querySelectorAll('#months button').forEach(b=>b.setAttribute('aria-pressed', S.months.has(+b.dataset.m)));
  document.querySelectorAll('#times button').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.t)===String(S.time)));
  document.querySelectorAll('#locs button').forEach(b=>b.setAttribute('aria-pressed', S.locs.has(b.dataset.l)));
  document.querySelectorAll('#sizes button').forEach(b=>b.setAttribute('aria-pressed', S.sizes.has(b.dataset.z)));
  $('rain').checked = S.rain; $('hidecaught').checked = S.hideCaught;
  $('allyear').setAttribute('aria-pressed', S.months.size===12);
  $('date').value = S.date; $('norm').checked = S.norm;
  document.querySelectorAll('#place button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.p===S.place));
  $('island').hidden = S.place!=='tour'; $('island').value = S.island;
  const sv = S.sort.k+':'+S.sort.d;
  if ([...$('sortsel').options].some(o=>o.value===sv)) $('sortsel').value = sv;
  document.querySelectorAll('#head th').forEach(th=>{
    const b = th.querySelector('button'), a = th.querySelector('.arr');
    const on = b.dataset.s===S.sort.k;
    th.setAttribute('aria-sort', on ? (S.sort.d==='asc'?'ascending':'descending') : 'none');
    a.textContent = on ? (S.sort.d==='asc'?'▲':'▼') : '↕';
  });
}
function setCat(k){
  S.time = mapTime(S.view==='todo' ? 'fish' : S.cat, k, S.time);   // gewaehlte Uhrzeit bleibt beim Wechsel erhalten
  S.view = 'cat'; S.cat = k; localStorage.setItem('acnh-cat', k);
  S.locs = new Set(); S.sizes = new Set(); S.sort = {k:'prob', d:'desc'};
  buildCat(); render();
}
function showTodo(){
  if (S.view==='todo') return;
  S.time = mapTime(S.cat, 'fish', S.time);
  S.view = 'todo'; S.justCaught = new Set();
  buildCat(); render();
}

// ---- Saison-Text (z. B. "Mai–Okt, 19–4 Uhr") ----
function seasonText(f){
  const c = cat(), n = c.slots.length, h = S.hemi==='N'?0:1;
  const months = new Set(), slots = new Set();
  for (const cell of Object.values(f.cells)){
    const a = cell[h];
    for (let m=0;m<12;m++) for (let i=0;i<n;i++) if (a[m*n+i]>0){ months.add(m); slots.add(i); }
  }
  if (!months.size) return t('season.never');
  let mt;
  if (months.size===12) mt = t('season.allyear');
  else {
    const runs = [];
    for (let m=0;m<12;m++){
      if (!months.has(m) || months.has((m+11)%12)) continue;
      let e = m; while (months.has((e+1)%12)) e = (e+1)%12;
      runs.push(e===m ? LG.monthsShort[m] : LG.monthsShort[m]+'–'+LG.monthsShort[e]);
    }
    mt = runs.join(', ');
  }
  // Zeitblöcke zu zusammenhängenden Uhrzeit-Zeiträumen verschmelzen (z. B. 19–23 + 23–4 = 19–4 Uhr)
  const hrs = new Set();
  for (const i of slots) for (const [a,b] of c.slots[i].r) for (let x=a;x<b;x++) hrs.add(x);
  let tt;
  if (hrs.size===24) tt = t('season.always');
  else {
    const runs = [];
    for (let x=0;x<24;x++){
      if (!hrs.has(x) || hrs.has((x+23)%24)) continue;
      let e = x; while (hrs.has((e+1)%24)) e = (e+1)%24;
      runs.push([x,(e+1)%24]);
    }
    tt = fmtRanges(runs, ', ');
  }
  return mt + ', ' + tt;
}
function emptyMessage(){
  const i = isl();
  if (i && S.cat!=='sea' && (i.bugSet!==null && S.cat==='bugs' || (S.cat==='fish' && (i.fishSet!==null || i.trash)))){
    const items = cat().data.filter(f=>islandOk(f) && !f.trash);
    const list = items.slice(0,24).map(f=>`<li><b>${esc(nameOf(f))}</b> – ${seasonText(f)}</li>`).join('');
    return `${t('empty.island',{label:esc(islLabel(S.island))})}<ul class="seas">${list}</ul>${items.length>24?'…':''}${t('empty.tip')}`;
  }
  return t('empty.default');
}

// ---- Table ----
function rowInfo(f){
  const cells = {}; let best = 0;
  for (const [k,c] of Object.entries(cellsOf(f))){
    const v = isAvail(f) ? value(c, selectedSlots(), [...S.months], normOn()?colTotals(k):null) : 0;
    cells[k]=v; if (!S.locs.size || S.locs.has(k)) best=Math.max(best,v);
    if (neverSpawns(f) && isAvail(f) && (!S.locs.size || S.locs.has(k))) best = 0.001;   // Sonderfall: kein Gewicht, aber ein Hinweis -> bleibt sichtbar, sortiert ans Ende   // Sortierung/Verfuegbarkeit nur nach den sichtbaren Spalten
  }
  return {f, cells, best};
}
const whereOf = f => tx('where.'+f.where, f.where||'');
const neverSpawns = f => S.cat==='bugs' && Object.values(f.cells).every(c=>c[0].every(x=>x===0) && c[1].every(x=>x===0));
function tipFor(v, f){
  const c = cat();
  if (!c.pct) return t('tip.weight',{v:fmtVal(v)}) + (f.weather ? ' – '+t('weather.'+f.weather) : '');
  return t(f.rain ? 'tip.pct.rain' : 'tip.pct', {v:fmtVal(v), n:fmtNum(Math.max(1,Math.round(100/v)))});
}
function render(){
  if (S.view==='todo') return renderTodo();
  const c = cat(), slots = selectedSlots(), q = fold(S.q.trim());
  buildHead(); const vc = visCols();
  const dl = col => c.cols.length>1 ? ` data-label="${col.e} ${esc(colN(col))}"` : '';   // Beschriftung auf Handykarten nur bei mehreren Spalten
  let rows = c.data.filter(f=>{
    if (f.trash && !showTrash()) return false;
    if (S.hideCaught && isCaught(f)) return false;
    if (!islandOk(f)) return false;
    if (!sizeOk(f)) return false;
    if (S.cat==='fish' && !Object.keys(cellsOf(f)).length) return false;
    if (S.locs.size && !Object.keys(cellsOf(f)).some(k=>S.locs.has(k))) return false;
    if (q && !hay(f).includes(q)) return false;
    return true;
  }).map(rowInfo);
  const totalMatch = rows.length, avail = rows.filter(r=>r.best>0).length;
  if (!S.unavail) rows = rows.filter(r=>r.best>0);

  const {k,d} = S.sort, dir = d==='asc'?1:-1;
  const metaBy = Object.fromEntries(c.meta.map(m=>[m.k,m]));
  const keyOf = r => k==='name' ? nameOf(r.f) : k==='prob' ? r.best : metaBy[k] ? metaBy[k].rank(r.f) : (r.cells[k] ?? -1);
  rows.sort((a,b)=>{
    const x=keyOf(a), y=keyOf(b);
    const cmp = typeof x==='string' ? x.localeCompare(y,LG.meta.locale) : x-y;
    return cmp ? cmp*dir : nameOf(a.f).localeCompare(nameOf(b.f),LG.meta.locale);
  });

  $('body').innerHTML = rows.map(r=>{
    const f=r.f;
    const tds = vc.map(col=>{
      if (!(col.k in r.cells)) return `<td class="na"><span class="no">·</span></td>`;
      const v = r.cells[col.k];
      const mark = (f.rain || f.weather==='rain') ? `<span class="rain" title="${esc(t('weather.rain'))}">🌧️</span>` : '';
      if (neverSpawns(f) && isAvail(f)) return `<td${dl(col)}><span class="pct special" title="${esc(t('special.tip',{where:whereOf(f)}))}">${esc(tx('special.'+f.en, whereOf(f)))}</span></td>`;
      if (v<=0) return `<td${dl(col)}><span class="pct zero" title="${esc(f.rain||f.weather==='rain' ? t('tip.needrain') : f.weather==='norain' ? t('tip.norain') : t('tip.unavail'))}">–</span>${mark}</td>`;
      return `<td${dl(col)}><span class="pct" style="background:${heat(v,c.stops)}" title="${esc(tipFor(v,f))}">${fmtVal(v)}</span>${mark}</td>`;
    }).join('');
    const sub = esc(subOf(f));
    return `<tr class="${r.best>0?'':'off'}${isCaught(f)?' caught':''}" data-id="${f.id}" tabindex="0">
      <td class="name"><div class="fn">${chkBtn(f)}${imgOf(f)}<div><b>${esc(nameOf(f))}</b><span>${sub}</span><span class="mm">${esc(c.meta.map(m=>m.get(f)).filter(Boolean).join(' · '))}</span></div></div></td>
      ${tds}
      ${c.meta.map(m=>`<td class="meta" data-label="${esc(metaN(m))}:">${esc(m.get(f))}</td>`).join('')}
    </tr>`;
  }).join('');
  if (c.pct){
    const sums = vc.map(col=>{ const tt = rows.reduce((a,r)=>a+(r.cells[col.k]||0),0); return `<td>${tt>0?esc(t('sum.total',{v:fmtNum(Math.round(tt*10)/10)})):''}</td>`; }).join('');
    $('tfoot').innerHTML = `<tr><td class="name sumlbl">${esc(t('sum.label'))}</td>${sums}${c.meta.map(()=>'<td></td>').join('')}</tr>`;
  } else $('tfoot').innerHTML = '';
  $('empty').hidden = rows.length>0;
  if (!rows.length) $('emptytxt').innerHTML = emptyMessage();

  const sl = S.time==='all' ? t('sum.alltimes') : S.time==='now'
    ? t('sum.now',{time:new Date().toLocaleTimeString(LG.meta.locale,{hour:'2-digit',minute:'2-digit'}), slot:slotLabel(c.slots[slots[0][0]])})
    : slotLabel(c.slots[S.time]);
  const ms = [...S.months].sort((a,b)=>a-b);
  const mlabel = ms.length===12 ? t('sum.allmonths') : ms.length===1 ? LG.months[ms[0]] : t('sum.multi',{list:ms.map(m=>LG.monthsShort[m]).join(', ')});
  $('sum').innerHTML = `${t('sum.entry',{n:rows.length})}${!S.unavail && totalMatch>avail ? ` <span style="color:var(--muted)">${t('sum.unavail',{n:totalMatch-avail})}</span>`:''}
    · ${esc(mlabel)} · ${t(S.hemi==='N'?'hemi.north':'hemi.south')}${S.rain && S.cat!=='sea' ? ' · '+t('sum.rain') : ''}`;
  syncControls();
}

// ---- Uebersicht aller noch offenen Tiere (schnelles Abhaken) ----
const periodLabel = () => {
  const ms = [...S.months].sort((a,b)=>a-b);
  return ms.length===12 ? t('sum.allmonths') : ms.length===1 ? LG.months[ms[0]] : t('sum.multi',{list:ms.map(m=>LG.monthsShort[m]).join(', ')});
};
function renderTodo(){
  const q = fold(S.q.trim()), keep = {cat:S.cat, time:S.time, locs:S.locs, sizes:S.sizes};
  let open = 0, availN = 0, html = '';
  try {
    for (const k of Object.keys(CATS)){
      S.cat = k; S.time = mapTime('fish', k, keep.time); S.locs = new Set(); S.sizes = new Set();
      const items = [];
      for (const f of CATS[k].data){
        if (untracked(f)) continue;
        const done = S.caught[k].has(f.id);
        if (done && !S.justCaught.has(k+':'+f.id)) continue;       // gerade abgehakte bleiben sichtbar, damit man sie zuruecknehmen kann
        if (q && !hay(f).includes(q)) continue;
        const r = rowInfo(f), ok = islandOk(f) && r.best>0;
        if (S.todoAvail && !ok) continue;
        items.push({f, ok, best:r.best, done});
      }
      items.sort((a,b)=> (b.ok-a.ok) || (a.ok ? b.best-a.best : 0) || nameOf(a.f).localeCompare(nameOf(b.f), LG.meta.locale));
      const nOpen = items.filter(x=>!x.done).length; open += nOpen; availN += items.filter(x=>!x.done && x.ok).length;
      if (!items.length) continue;
      html += `<section class="todosec"><h2>${t('tab.'+k)} <small>${esc(t('todo.section',{n:nOpen}))}</small></h2><div class="tiles">` +
        items.map(x=>{
          const f = x.f, sub = subOf(f);
          return `<button type="button" class="tile${x.ok?'':' off'}" data-k="${k}" data-id="${f.id}" aria-pressed="${x.done}" aria-label="${esc(t('chk.aria',{name:nameOf(f)}))}" title="${esc(x.ok ? t('todo.ok') : t('tip.unavail'))}">` +
            `<span class="tc">✓</span><img src="${IMG[k][f.id]}" alt="" width="40" height="40" loading="lazy">` +
            `<span class="tx"><span class="tn">${esc(nameOf(f))}</span>${sub ? `<span class="ts">${esc(sub)}</span>` : ''}</span>${x.ok ? '<i class="dot"></i>' : ''}</button>`;
        }).join('') + '</div></section>';
    }
  } finally { S.cat = keep.cat; S.time = keep.time; S.locs = keep.locs; S.sizes = keep.sizes; }
  if (!html) html = `<div class="empty"><div class="big">${q || S.todoAvail ? '🎣' : '🎉'}</div><div>${esc(q || S.todoAvail ? t('empty.default') : t('todo.done'))}</div></div>`;
  $('todolist').innerHTML = html;
  $('todoavail').checked = S.todoAvail;
  $('sum').innerHTML = `${esc(t('todo.sum',{n:open, a:availN}))} · ${esc(periodLabel())} · ${t(S.hemi==='N'?'hemi.north':'hemi.south')}${S.rain ? ' · '+t('sum.rain') : ''}`;
  syncControls();
}

// ---- Detail dialog ----
function openDetail(id){
  const c = cat(), f = c.data.find(x=>x.id==id); if(!f) return;
  const tags = [], bells = f.sell!=null ? t('tag.bells',{n:fmtNum(f.sell)}) : '';   // Muell hat keinen Preis
  if (S.cat==='fish') tags.push(...(f.trash?[]:[bells]), t('tag.shadow',{v:sizeL(f.shadow)}));
  if (S.cat==='bugs') tags.push(bells, t('tag.where',{v:whereOf(f)}));
  if (S.cat==='sea')  tags.push(bells, t('tag.size',{v:sizeL(f.shadow)}), t('tag.speed',{v:speedL(f.speed)}));
  if (S.cat==='fish') Object.keys(f.cells).forEach(k=>{ const x=c.cols.find(x=>x.k===k); tags.push(`${x.e} ${colT(x)}`); });
  if (S.cat==='fish' && fishNorm() && !f.trash){ const extra = Object.keys(cellsOf(f)).filter(k=>!(k in f.cells)).map(k=>colN(c.cols.find(x=>x.k===k))); if (extra.length) tags.push(t('tag.alsoat',{list:extra.join(', ')})); }
  if (f.rain) tags.push('🌧️ '+t('weather.rain'));
  if (f.weather) tags.push('🌧️ '+t('weather.'+f.weather));
  $('dh').innerHTML = imgOf(f).replace('width="46" height="46"','width="84" height="84"') +
    `<div><h2>${esc(nameOf(f))}</h2><p>${esc(subOf(f))}</p><div class="tags">${tags.map(x=>`<span class="tag">${esc(x)}</span>`).join('')}</div>${untracked(f)?'':`<button type="button" class="chip dchk" data-chk="${f.id}" aria-pressed="${isCaught(f)}">${esc(t('btn.caught'))}</button>`}</div>
    <button class="x" aria-label="${esc(t('btn.close'))}" onclick="$('dlg').close()">✕</button>`;
  const sel = new Set(selectedSlots().map(s=>s[0])), n = c.slots.length;
  let html = '';
  if (neverSpawns(f)) html = `<div class="special-box"><b>${esc(t('special.title'))}</b><br>${t('special.body',{name:esc(nameOf(f)), where:esc(whereOf(f))})}</div>`;
  else for (const [k,cell] of Object.entries(cellsOf(f))){
    const col = c.cols.find(x=>x.k===k), a = cell[S.hemi==='N'?0:1], tot = normOn()?colTotals(k, (f.rain||f.weather==='rain') ? true : S.rain, sizeOk(f)?S.sizes:new Set()):null;
    html += `<h3>${col.e ? col.e+' ' : ''}${esc(t(c.cols.length===1 ? 'hm.title.single' : c.pct?'hm.title.pct':'hm.title.weight',{col:colT(col), hemi:t(S.hemi==='N'?'hemi.north':'hemi.south')}))}</h3>
      <table class="hm"><thead><tr><th></th>${LG.monthsShort.map(m=>`<th>${esc(m)}</th>`).join('')}</tr></thead><tbody>` +
      c.slots.map((s,si)=>`<tr><th class="rl">${s.e} ${slotLabel(s)}</th>` + LG.monthsShort.map((m,mi)=>{
        const v = value(cell, [[si,1]], [mi], tot), on = S.months.has(mi) && sel.has(si);
        return v>0 ? `<td class="${on?'sel':''}" style="background:${heat(v,c.stops)}">${fmtNum(Math.round(v*10)/10)}</td>` : `<td class="z ${on?'sel':''}">–</td>`;
      }).join('') + '</tr>').join('') + '</tbody></table>';
    const yr = value(cell, c.slots.map((s,i)=>[i,s.w]), [...Array(12).keys()], tot);
    html += `<p style="font-size:.85rem;color:var(--muted);margin:8px 0 0">${t('hm.year',{v:esc(fmtVal(yr)), unit:esc(t(c.pct?'hm.unit.pct':'hm.unit.weight'))})}</p>`;
  }
  $('db').innerHTML = html;
  $('dlg').showModal();
}

// ---- Sprache ----
function applyStatic(){
  document.documentElement.lang = lang;
  document.title = t('page.title');
  document.querySelectorAll('[data-i18n]').forEach(el=>{ el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach(el=>{ el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll('[data-i18n-attr]').forEach(el=>el.dataset.i18nAttr.split(';').forEach(p=>{ const [a,k] = p.split(':'); el.setAttribute(a, t(k)); }));
  document.documentElement.style.setProperty('--more', JSON.stringify(t('note.more')));
  document.documentElement.style.setProperty('--less', JSON.stringify(t('note.less')));
}
function buildLangs(){
  $('langs').innerHTML = Object.entries(LANGS).map(([code,l])=>{
    const fl = String(l.meta.flag||'').trim();
    return `<button type="button" data-lang="${esc(code)}" aria-pressed="${code===lang}" title="${esc(l.meta.name)}" aria-label="${esc(l.meta.name)}">${fl.startsWith('<svg') ? fl : esc(fl||code.toUpperCase())}</button>`;
  }).join('');
}
function setFtoggle(){ $('ftoggle').textContent = t($('more').classList.contains('open') ? 'filters.close' : 'filters.open'); }
function buildI18n(){
  applyStatic(); buildLangs();
  $('months').innerHTML = LG.monthsShort.map((m,i)=>`<button class="chip" data-m="${i}" aria-pressed="false" title="${esc(LG.months[i])}">${esc(m)}</button>`).join('');
  $('island').innerHTML = Object.keys(ISL).map(k=>`<option value="${k}">${esc(t('isl.option',{label:islLabel(k), chance:ISL[k].chance}))}</option>`).join('');
  $('island').value = S.island;
  setFtoggle(); buildTabs(); buildCat();
}
function setLang(code){
  if (!LANGS[code] || code===lang) return;
  lang = code; LG = LANGS[code];
  try { localStorage.setItem('acnh-lang', code); } catch(e){}
  buildI18n(); render();
}

// ---- Events ----
buildI18n();
$('langs').addEventListener('click', e=>{ const b = e.target.closest('button[data-lang]'); if (b) setLang(b.dataset.lang); });
$('tabs').addEventListener('click', e=>{
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.c==='todo') showTodo();
  else if (b.dataset.c!==S.cat || S.view==='todo') setCat(b.dataset.c);
});
$('hemi').addEventListener('click', e=>{
  const b = e.target.closest('button'); if(!b) return;
  S.hemi = b.dataset.h; localStorage.setItem('acnh-hemi', S.hemi); render();
});
$('months').addEventListener('click', e=>{
  const b = e.target.closest('button'); if(!b) return;
  const m = +b.dataset.m;
  if (S.months.has(m)) { if (S.months.size>1) S.months.delete(m); } else S.months.add(m);
  render();
});
let prevMonths = null;
$('allyear').onclick = ()=>{
  if (S.months.size===12){ S.months = new Set(prevMonths && prevMonths.size && prevMonths.size<12 ? prevMonths : [new Date().getMonth()]); }   // nochmal klicken = zurueck zur vorherigen Auswahl
  else { prevMonths = new Set(S.months); S.months = new Set([...Array(12).keys()]); }
  render();
};
$('times').addEventListener('click', e=>{
  const b = e.target.closest('button'); if(!b) return;
  const t = b.dataset.t; S.time = (t==='now'||t==='all') ? t : +t; render();
});
$('locs').addEventListener('click', e=>{
  const b = e.target.closest('button'); if(!b) return;
  const l = b.dataset.l; S.locs.has(l) ? S.locs.delete(l) : S.locs.add(l); render();
});
$('today').onclick = ()=>{ const d=new Date(); S.date=ymd(d); S.months=new Set([d.getMonth()]); S.time='now'; render(); };
$('date').addEventListener('change', e=>{
  if (!e.target.value) return;
  const [y,m] = e.target.value.split('-').map(Number);
  S.date = e.target.value; S.months = new Set([m-1]); render();
});
$('q').addEventListener('input', e=>{ S.q = e.target.value; $('qclear').hidden = !S.q; render(); });
$('qclear').addEventListener('click', ()=>{ S.q = ''; $('q').value = ''; $('qclear').hidden = true; $('q').focus(); render(); });
$('unavail').onchange = e=>{ S.unavail = e.target.checked; render(); };
$('trash').onchange = e=>{ S.trash = e.target.checked; render(); };
$('place').addEventListener('click', e=>{
  const b = e.target.closest('button'); if(!b) return;
  S.place = b.dataset.p;
  headSig = ''; buildLocs(); setNote(); render();
});
$('island').onchange = e=>{ S.island = e.target.value; setNote(); render(); };
$('ftoggle').onclick = ()=>{
  const o = $('more').classList.toggle('open');
  $('ftoggle').setAttribute('aria-expanded', o);
  setFtoggle();
};
$('note').addEventListener('click', ()=>$('note').classList.toggle('open'));
$('rain').onchange = e=>{ S.rain = e.target.checked; render(); };
$('sizes').addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b) return; const z=b.dataset.z; S.sizes.has(z)?S.sizes.delete(z):S.sizes.add(z); setNote(); render(); });
$('norm').onchange = e=>{ S.norm = e.target.checked; localStorage.setItem('acnh-norm', S.norm?'1':'0'); setNote(); render(); };
$('sortsel').onchange = e=>{ const [k,d] = e.target.value.split(':'); S.sort={k,d}; render(); };
$('head').addEventListener('click', e=>{
  const b = e.target.closest('button'); if(!b) return;
  const k = b.dataset.s;
  S.sort = (S.sort.k===k) ? {k, d:S.sort.d==='asc'?'desc':'asc'} : {k, d:(k==='name')?'asc':'desc'};
  render();
});
$('body').addEventListener('click', e=>{
  const chk = e.target.closest('.chk');
  if (chk){
    toggleCaught(chk.dataset.chk);
    if (S.hideCaught) render();
    else { const on = S.caught[S.cat].has(+chk.dataset.chk); chk.setAttribute('aria-pressed', on); chk.closest('tr').classList.toggle('caught', on); }
    return;
  }
  const tr = e.target.closest('tr'); if (tr) openDetail(tr.dataset.id);
});
$('body').addEventListener('keydown', e=>{ if((e.key==='Enter'||e.key===' ') && e.target.matches('tr')){ e.preventDefault(); openDetail(e.target.dataset.id);} });
$('dlg').addEventListener('click', e=>{
  if (e.target===$('dlg')) { $('dlg').close(); return; }
  const b = e.target.closest('.dchk');
  if (b){ toggleCaught(b.dataset.chk); b.setAttribute('aria-pressed', S.caught[S.cat].has(+b.dataset.chk)); render(); }
});
$('todoavail').onchange = e=>{ S.todoAvail = e.target.checked; render(); };
$('todolist').addEventListener('click', e=>{
  const b = e.target.closest('.tile'); if (!b) return;
  const k = b.dataset.k, id = +b.dataset.id, set = S.caught[k], key = k+':'+id;
  if (set.has(id)){ set.delete(id); S.justCaught.delete(key); } else { set.add(id); S.justCaught.add(key); }
  saveCaught(); updateTabs(); render();
  const again = [...document.querySelectorAll('#todolist .tile')].find(x=>x.dataset.k===k && +x.dataset.id===id);
  if (again && document.activeElement===document.body) again.focus({preventScroll:true});
});
$('hidecaught').onchange = e=>{ S.hideCaught = e.target.checked; try{ localStorage.setItem('acnh-hidecaught', S.hideCaught?'1':'0'); }catch(err){} render(); };
document.querySelector('footer').addEventListener('click', e=>{
  if (e.target.id!=='resetcaught') return;
  e.preventDefault();
  if (confirm(t('confirm.reset'))){
    S.caught = {fish:new Set(), bugs:new Set(), sea:new Set()}; S.justCaught = new Set(); saveCaught(); updateTabs(); render();
  }
});
render();
setInterval(()=>{ if(S.time==='now' && !$('dlg').open) render(); }, 60000);
