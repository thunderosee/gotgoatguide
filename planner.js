// Режим плану для «Карти поля»: кілька армій, кроки за раундами, стрілки й номери на схемі,
// перевірка сусідства, підсумки замків / бочок / корон, «Мої плани» (у браузері) і готові плани з гайдів.
// Використовує змінні сторінки board.html: svg, nodes, T, NB, pos, CURVE, select, panel, pc, hf.
(function(){
"use strict";
if (typeof svg === "undefined" || typeof T === "undefined" || typeof NB === "undefined") return;

const COLORS = ["#C8102E", "#1F6FD1", "#7B3FB5", "#E07A00", "#0F8B6E", "#B8860B"];
const HN = {tyrell: "Тайрели", baratheon: "Баратеони", greyjoy: "Грейджої", stark: "Старки", martell: "Мартели", lannister: "Ланістери"};
const HC = {tyrell: "var(--h-tyrell)", baratheon: "var(--h-baratheon)", greyjoy: "var(--h-greyjoy)", stark: "var(--h-stark)", martell: "var(--h-martell)", lannister: "var(--h-lannister)"};
const STORE = "got-board-plans";
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const isSea = id => !!T[id][3];
const nm = id => T[id][0];
const adj = (a, b) => NB[a].includes(b);

// ---------- готові плани з гайдів (тексти — у розділах «Раунди 1–3» сторінок Домів) ----------
// steps: [територія, раунд]; перший крок — старт (раунд 0).
const L = "land", S = "sea";
const PRESETS = {
  "tyrell-open": {name: "Тайрели — перші раунди", house: "tyrell", src: "tyrell.html#opening", armies: [
    {type: L, steps: [["highgarden", 0], ["the-reach", 1]]},
    {type: L, steps: [["highgarden", 0], ["oldtown", 1], ["three-towers", 2]]},
    {type: S, steps: [["redwyne-straights", 0], ["west-summer-sea", 1]]}]},
  "tyrell-loras": {name: "Тайрели — подвійний Лорас", house: "tyrell", src: "tyrell.html#pro", armies: [
    {type: L, steps: [["dornish-marches", 0], ["princes-pass", 10], ["yronwood", 10]]},
    {type: L, steps: [["the-reach", 0], ["the-boneway", 10]]}]},
  "baratheon-open": {name: "Баратеони — Гавань у 1-му раунді", house: "baratheon", src: "baratheon.html#opening", armies: [
    {type: S, steps: [["shipbreaker-bay", 0], ["blackwater-bay", 1]]},
    {type: L, steps: [["dragonstone", 0], ["kingswood", 1]]},
    {type: L, steps: [["dragonstone", 0], ["kings-landing", 1]]}]},
  "greyjoy-open": {name: "Грейджої — перші раунди", house: "greyjoy", src: "greyjoy.html#opening", armies: [
    {type: L, steps: [["pyke", 0], ["seagard", 1], ["moat-cailin", 3]]},
    {type: L, steps: [["pyke", 0], ["flints-finger", 1]]},
    {type: S, steps: [["ironmans-bay", 0], ["sunset-sea", 3]]}]},
  "stark-open": {name: "Старки — перші раунди", house: "stark", src: "stark.html#opening", armies: [
    {type: L, steps: [["white-harbor", 0], ["karhold", 1]]},
    {type: S, steps: [["the-shivering-sea", 0], ["the-narrow-sea", 1]]},
    {type: L, steps: [["winterfell", 0], ["moat-cailin", 2]]}]},
  "martell-open": {name: "Мартели — перші раунди", house: "martell", src: "martell.html#opening", armies: [
    {type: S, steps: [["sea-of-dorne", 0], ["east-summer-sea", 1]]},
    {type: L, steps: [["salt-shore", 0], ["starfall", 1], ["yronwood", 3]]},
    {type: L, steps: [["sunspear", 0], ["the-boneway", 2]]}]},
  "lannister-open": {name: "Ланістери — перші раунди", house: "lannister", src: "lannister.html#opening", armies: [
    {type: L, steps: [["stoney-sept", 0], ["harrenhal", 1], ["riverrun", 2]]},
    {type: L, steps: [["lannisport", 0], ["stoney-sept", 2], ["blackwater", 3]]}]}
};

// ---------- стан ----------
let on = false;
let plan = blank("");
function blank(house){ return {house, round: 1, active: 0, armies: [{type: L, steps: []}]}; }
function fromPreset(p){
  return {house: p.house, round: 1, active: 0, armies: p.armies.map(a => ({type: a.type, steps: a.steps.map(([id, r]) => ({id, r}))}))};
}
const armyName = i => {
  const a = plan.armies[i]; let n = 0;
  for (let k = 0; k <= i; k++) if (plan.armies[k].type === a.type) n++;
  return (a.type === S ? "Флот " : "Армія ") + n;
};
const color = i => COLORS[i % COLORS.length];

// ---------- стилі ----------
const st = document.createElement("style");
st.textContent = `
svg.planning .e{opacity:.35}
svg.planning .n{cursor:copy}
.plan-layer{pointer-events:none}
.plan-layer .pa{fill:none;stroke-width:4;stroke-linecap:round}
.plan-layer .pa.warn{stroke-dasharray:9 7}
.plan-layer .pb text{font:800 12px var(--font,system-ui,sans-serif);fill:#fff;text-anchor:middle;dominant-baseline:central}
.plan-layer .pw{font:700 15px var(--font,system-ui,sans-serif);text-anchor:middle;dominant-baseline:central}
.plan-layer .bad{fill:none;stroke:#C8102E;stroke-width:2.5;stroke-dasharray:4 3}
.zbtn.plantoggle{font-weight:700;margin-left:auto;border-color:var(--accent);color:var(--accent)}
.zbtn.plantoggle[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--surface)}
.planui .ttl{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
.planui .ttl a{font-size:.82rem;color:var(--muted)}
.planui .minibtn{display:none;flex:none}
@media (max-width:820px){.planui .minibtn{display:inline-block}.panel.mini .planui>:not(.keep){display:none}body.sheet.minisheet{padding-bottom:30vh}}
.planui{display:grid;gap:12px}
.planui .row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.planui select,.planui input{font:inherit;font-size:.9rem;padding:5px 8px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink)}
.planui input{flex:1 1 140px;min-width:0}
.planui .pbtn{font:inherit;font-size:.86rem;background:var(--bg);border:1px solid var(--line);color:var(--ink);border-radius:8px;padding:4px 10px;cursor:pointer}
.planui .pbtn:hover,.planui .pbtn:focus-visible{border-color:var(--ink);outline:none}
.planui .pbtn.army{display:inline-flex;gap:6px;align-items:center;border-left:4px solid var(--ac)}
.planui .pbtn.army[aria-pressed="true"]{background:var(--surface);border-color:var(--ac);box-shadow:inset 0 0 0 1px var(--ac);font-weight:700}
.planui .pbtn.ghost{background:none}
.planui .round{display:flex;align-items:center;gap:8px}
.planui .round b{min-width:84px;text-align:center}
.planui h3{margin:0 0 6px}
.planui .steps{display:grid;gap:8px;font-size:.88rem}
.planui .rgrp{display:grid;gap:3px}
.planui .rgrp>.k{font-size:.72rem;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
.planui .st{display:grid;grid-template-columns:auto 1fr auto;gap:6px;align-items:start}
.planui .st .dot{width:18px;height:18px;border-radius:50%;background:var(--ac);color:#fff;font-size:.68rem;font-weight:800;display:grid;place-items:center;margin-top:1px}
.planui .st .w{color:#B4232F;font-size:.8rem;display:block}
.planui .st button{font:inherit;background:none;border:0;color:var(--muted);cursor:pointer;padding:0 4px;font-size:1rem;line-height:1}
.planui .st button:hover{color:var(--ink)}
.planui table{width:100%;border-collapse:collapse;font-size:.86rem;font-variant-numeric:tabular-nums}
.planui th,.planui td{text-align:left;padding:3px 6px;border-bottom:1px solid var(--line)}
.planui th{font-size:.7rem;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
.planui td.win{color:#1E7A3C;font-weight:800}
.planui .plist{display:grid;gap:4px}
.planui .plist .it{display:flex;gap:4px;align-items:center}
.planui .plist .it .pbtn{flex:1;text-align:left}
.planui .plist .hcol{border-left:4px solid var(--hc)}
.planui .note{font-size:.8rem;color:var(--muted)}
`;
document.head.appendChild(st);

// ---------- шар на схемі ----------
const NS = "http://www.w3.org/2000/svg";
const mk = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const defs = mk("defs", {}, svg);
COLORS.forEach((c, i) => {
  const m = mk("marker", {id: "pa-" + i, viewBox: "0 0 10 10", refX: "7", refY: "5", markerWidth: "4", markerHeight: "4", orient: "auto-start-reverse"}, defs);
  mk("path", {d: "M0 0L10 5L0 10z", fill: c}, m);
});
const layer = mk("g", {class: "plan-layer"}, svg);

function curveFor(a, b){
  if (CURVE[a + "|" + b]) return CURVE[a + "|" + b];
  const c = CURVE[b + "|" + a]; return c ? [c[2], c[3], c[0], c[1]] : null;
}
function warnOf(ai, si){
  const a = plan.armies[ai], s = a.steps[si];
  const out = [];
  if (a.type === L && isSea(s.id)) out.push("сухопутна армія не може стояти в морі");
  if (a.type === S && !isSea(s.id)) out.push("флот не може зайти на сушу");
  if (si > 0){
    const p = a.steps[si - 1].id;
    if (p !== s.id && !adj(p, s.id)) out.push(a.type === L && !isSea(p) && !isSea(s.id) ? "не межують — потрібне перекидання морем через ваші кораблі" : "не межують");
  }
  return out;
}
function draw(){
  layer.textContent = "";
  if (!on) return;
  const badges = {};
  plan.armies.forEach((a, ai) => {
    const c = color(ai), off = (ai - (plan.armies.length - 1) / 2) * 5;
    a.steps.forEach((s, si) => {
      (badges[s.id] = badges[s.id] || []).push([ai, si]);
      if (!si) return;
      const p = a.steps[si - 1].id; if (p === s.id) return;
      let [x1, y1] = pos(p), [x2, y2] = pos(s.id);
      const dx = x2 - x1, dy = y2 - y1, Ln = Math.hypot(dx, dy) || 1, ux = dx / Ln, uy = dy / Ln, nx = -uy * off, ny = ux * off;
      const warn = warnOf(ai, si).length > 0;
      const cv = curveFor(p, s.id);
      let d;
      if (cv) d = `M${x1 + nx} ${y1 + ny}C${cv[0] + nx} ${cv[1] + ny} ${cv[2] + nx} ${cv[3] + ny} ${x2 - ux * 26 + nx} ${y2 - uy * 26 + ny}`;
      else d = `M${x1 + ux * 24 + nx} ${y1 + uy * 24 + ny}L${x2 - ux * 26 + nx} ${y2 - uy * 26 + ny}`;
      mk("path", {d, class: "pa" + (warn ? " warn" : ""), stroke: c, "marker-end": `url(#pa-${ai % COLORS.length})`}, layer);
      if (warn){ const t = mk("text", {x: (x1 + x2) / 2 + nx, y: (y1 + y2) / 2 + ny, class: "pw", fill: c}, layer); t.textContent = "⚠"; }
    });
  });
  Object.entries(badges).forEach(([id, list]) => {
    const [x, y] = pos(id), sea = isSea(id);
    list.forEach(([ai, si], k) => {
      const ang = (-60 + k * 38) * Math.PI / 180, R = sea ? 20 : 26;
      const g = mk("g", {class: "pb", transform: `translate(${x + Math.cos(ang) * R} ${y + Math.sin(ang) * R})`}, layer);
      mk("circle", {r: 11, fill: color(ai), stroke: "#fff", "stroke-width": 2}, g);
      mk("text", {}, g).textContent = si + 1;
      if (warnOf(ai, si).some(w => w.includes("може"))) mk("circle", {cx: x, cy: y, r: sea ? 15 : 22, class: "bad"}, layer);
    });
  });
}

// ---------- підсумки ----------
function totals(){
  const maxR = Math.max(1, ...plan.armies.flatMap(a => a.steps.map(s => s.r)));
  const start = Object.keys(T).filter(id => !isSea(id) && plan.house && T[id][10] === plan.house);
  const rows = [];
  for (let r = 0; r <= maxR; r++){
    const own = new Set(start);
    plan.armies.forEach(a => { if (a.type === L) a.steps.forEach((s, si) => { if (si && s.r >= 1 && s.r <= r && !isSea(s.id)) own.add(s.id); }); });
    let castles = 0, barrels = 0, crowns = 0;
    own.forEach(id => { if (T[id][6]) castles++; barrels += T[id][7]; crowns += T[id][8]; });
    rows.push([r, castles, barrels, crowns]);
  }
  return rows;
}

// ---------- збереження ----------
function loadStore(){ try { return JSON.parse(localStorage.getItem(STORE) || "[]"); } catch (e) { return []; } }
function saveStore(list){ try { localStorage.setItem(STORE, JSON.stringify(list)); return true; } catch (e) { return false; } }

// ---------- панель ----------
const introHTML = pc.innerHTML;
let msg = "";
function render(){
  draw();
  if (!on) return;
  const a = plan.armies[plan.active];
  const armies = plan.armies.map((x, i) => `<button type="button" class="pbtn army" data-army="${i}" aria-pressed="${i === plan.active}" style="--ac:${color(i)}">${x.type === S ? "⛵" : "⚔"} ${esc(armyName(i))}</button>`).join("");
  // кроки за раундами
  const maxR = Math.max(0, ...plan.armies.flatMap(x => x.steps.map(s => s.r)));
  let steps = "";
  for (let r = 0; r <= maxR; r++){
    const items = [];
    plan.armies.forEach((x, ai) => x.steps.forEach((s, si) => {
      if (s.r !== r) return;
      const from = si ? `${esc(nm(x.steps[si - 1].id))} → ` : "";
      const w = warnOf(ai, si);
      items.push(`<div class="st" style="--ac:${color(ai)}"><span class="dot">${si + 1}</span><span><b>${esc(armyName(ai))}:</b> ${from}${esc(nm(s.id))}${si ? "" : " <span class='note'>(старт)</span>"}${w.map(t => `<span class="w">⚠ ${esc(t)}</span>`).join("")}</span><button type="button" data-del="${ai}:${si}" aria-label="Видалити крок">×</button></div>`);
    }));
    if (items.length) steps += `<div class="rgrp"><span class="k">${r ? "Раунд " + r : "Старт"}</span>${items.join("")}</div>`;
  }
  if (!steps) steps = `<p class="note">Натисніть на схемі територію, де стоїть ${a.type === S ? "флот" : "армія"} — це старт. Наступні кліки — кроки походу в поточному раунді. Повторний клік на останньому кроці скасовує його.</p>`;
  // підсумки
  const tr = totals();
  const tot = `<table><thead><tr><th>Після</th><th>Замки</th><th>Бочки</th><th>Корони</th></tr></thead><tbody>${tr.map(([r, c, b, k]) => `<tr><td>${r ? "Раунду " + r : "Старту"}</td><td class="${c >= 7 ? "win" : ""}">${c} / 7${c >= 7 ? " — перемога" : ""}</td><td>${b}</td><td>${k}</td></tr>`).join("")}</tbody></table>
    <p class="note">${plan.house ? "Рахуються стартові землі Дому та землі, куди дійшли сухопутні армії (вважаємо, що їх утримано)." : "Оберіть Дім, щоб урахувати його стартові землі."}</p>`;
  // плани
  const mine = loadStore();
  const mineHTML = mine.length ? mine.map((p, i) => `<div class="it"><button type="button" class="pbtn${p.plan.house ? " hcol" : ""}" style="--hc:${HC[p.plan.house] || "var(--line)"}" data-load="${i}">${esc(p.name)}</button><button type="button" class="pbtn ghost" data-unsave="${i}" aria-label="Видалити план">×</button></div>`).join("") : `<p class="note">Тут з'являться збережені плани. Вони зберігаються в цьому браузері.</p>`;
  const presets = Object.entries(PRESETS).map(([k, p]) => `<div class="it"><button type="button" class="pbtn hcol" style="--hc:${HC[p.house]}" data-preset="${k}">${esc(p.name)}</button><a class="pbtn ghost" href="${p.src}" title="Розділ гайду">↗</a></div>`).join("");
  pc.innerHTML = `<div class="planui">
    <div class="ttl keep"><div><h2>План</h2><span class="en">Кліки на схемі додають кроки активній армії · <a href="#plan-help">Як користуватися</a></span></div><button type="button" class="pbtn ghost minibtn" data-mini>${panel.classList.contains("mini") ? "▴ Розгорнути" : "▾ Згорнути"}</button></div>
    <div class="row"><label for="ph">Дім</label><select id="ph"><option value="">Без Дому</option>${Object.entries(HN).map(([k, v]) => `<option value="${k}"${plan.house === k ? " selected" : ""}>${v}</option>`).join("")}</select></div>
    <div class="keep"><h3>Армії</h3><div class="row">${armies}<button type="button" class="pbtn ghost" data-add="land">+ армія</button><button type="button" class="pbtn ghost" data-add="sea">+ флот</button>${plan.armies.length > 1 ? `<button type="button" class="pbtn ghost" data-delarmy>Видалити ${esc(armyName(plan.active))}</button>` : ""}</div></div>
    <div class="round keep"><button type="button" class="pbtn" data-r="-1" aria-label="Попередній раунд">◂</button><b>Раунд ${plan.round}</b><button type="button" class="pbtn" data-r="1" aria-label="Наступний раунд">▸</button><span class="note">нові кроки</span></div>
    <div><h3>Кроки</h3><div class="steps">${steps}</div></div>
    <div><h3>Підсумки</h3>${tot}</div>
    <div><h3>Мої плани</h3><div class="row"><input id="pname" placeholder="Назва плану" maxlength="60"><button type="button" class="pbtn" data-save>Зберегти</button><button type="button" class="pbtn ghost" data-clear>Очистити</button></div>${msg ? `<p class="note">${esc(msg)}</p>` : ""}<div class="plist">${mineHTML}</div></div>
    <div><h3>Готові плани з гайдів</h3><div class="plist">${presets}</div></div>
    <p class="note">План перевіряє лише сусідство й рахує замки, бочки й корони. Бої, підтримку, ліміти постачання та наявність кораблів для перекидання — ні.</p>
  </div>`;
  msg = "";
}
pc.addEventListener("click", ev => {
  if (!on) return;
  const b = ev.target.closest("button"); if (!b) return;
  if (b.dataset.mini !== undefined){ const mini = !panel.classList.contains("mini"); panel.classList.toggle("mini", mini); document.body.classList.toggle("minisheet", mini); }
  else if (b.dataset.army !== undefined){ plan.active = +b.dataset.army; }
  else if (b.dataset.add){ if (plan.armies.length >= COLORS.length) { msg = "Не більше " + COLORS.length + " армій."; } else { plan.armies.push({type: b.dataset.add === "sea" ? S : L, steps: []}); plan.active = plan.armies.length - 1; } }
  else if (b.dataset.delarmy !== undefined){ plan.armies.splice(plan.active, 1); plan.active = Math.max(0, plan.active - 1); }
  else if (b.dataset.r){ plan.round = Math.min(10, Math.max(1, plan.round + +b.dataset.r)); }
  else if (b.dataset.del){ const [ai, si] = b.dataset.del.split(":").map(Number); plan.armies[ai].steps.splice(si, 1); if (si === 0 && plan.armies[ai].steps[0]) plan.armies[ai].steps[0].r = 0; }
  else if (b.dataset.save !== undefined){
    const name = (document.getElementById("pname").value || "").trim() || (plan.house ? HN[plan.house] : "План") + " " + new Date().toLocaleDateString("uk");
    const list = loadStore().filter(p => p.name !== name); list.unshift({name, plan: JSON.parse(JSON.stringify(plan))});
    msg = saveStore(list.slice(0, 30)) ? `Збережено: «${name}».` : "Не вдалося зберегти: браузер не дає доступу до сховища.";
  }
  else if (b.dataset.clear !== undefined){ plan = blank(plan.house); }
  else if (b.dataset.load !== undefined){ const p = loadStore()[+b.dataset.load]; if (p) plan = JSON.parse(JSON.stringify(p.plan)); }
  else if (b.dataset.unsave !== undefined){ const list = loadStore(); list.splice(+b.dataset.unsave, 1); saveStore(list); }
  else if (b.dataset.preset){ plan = fromPreset(PRESETS[b.dataset.preset]); }
  else return;
  render();
});
pc.addEventListener("change", ev => { if (on && ev.target.id === "ph"){ plan.house = ev.target.value; render(); } });
pc.addEventListener("keydown", ev => { if (on && ev.target.id === "pname" && ev.key === "Enter"){ ev.preventDefault(); const s = pc.querySelector("[data-save]"); if (s) s.click(); } });

// ---------- кліки по схемі ----------
function addStep(id){
  const a = plan.armies[plan.active]; if (!a) return;
  const last = a.steps[a.steps.length - 1];
  if (last && last.id === id) a.steps.pop();
  else a.steps.push({id, r: a.steps.length ? plan.round : 0});
  render();
}
svg.addEventListener("click", ev => {
  if (!on) return;
  ev.stopPropagation();
  const g = ev.target.closest && ev.target.closest(".n");
  if (g) addStep(g.dataset.id);
}, true);
svg.addEventListener("keydown", ev => {
  if (!on || (ev.key !== "Enter" && ev.key !== " ")) return;
  const g = ev.target.closest && ev.target.closest(".n"); if (!g) return;
  ev.preventDefault(); ev.stopPropagation(); addStep(g.dataset.id);
}, true);

// ---------- увімкнення режиму ----------
const mobile = () => matchMedia("(max-width:820px)").matches;
const tgl = document.createElement("button");
tgl.type = "button"; tgl.className = "zbtn plantoggle"; tgl.textContent = "✎ Режим плану"; tgl.setAttribute("aria-pressed", "false");
hf.appendChild(tgl);
function setMode(v){
  if (v === on) return;
  if (v) select(null);
  on = v;
  tgl.setAttribute("aria-pressed", v ? "true" : "false");
  tgl.textContent = v ? "✕ Вийти з плану" : "✎ Режим плану";
  svg.classList.toggle("planning", v);
  if (v){ panel.hidden = false; document.body.classList.toggle("sheet", mobile()); render(); }
  else { panel.classList.remove("mini"); document.body.classList.remove("minisheet"); pc.innerHTML = introHTML; draw(); panel.hidden = mobile(); document.body.classList.remove("sheet"); if (location.hash.startsWith("#plan=")) history.replaceState(null, "", location.pathname); }
}
tgl.addEventListener("click", () => setMode(!on));
const closeBtn = document.getElementById("close");
if (closeBtn) closeBtn.addEventListener("click", ev => { if (on){ ev.stopImmediatePropagation(); setMode(false); } }, true);
window.addEventListener("keydown", ev => { if (on && ev.key === "Escape" && !(ev.target.closest && ev.target.closest("input,select"))){ ev.stopPropagation(); setMode(false); } }, true);

// ---------- відкриття з посилання board.html#plan=<id> ----------
function fromHash(){
  const m = location.hash.match(/^#plan=([a-z\-]+)$/);
  if (!m || !PRESETS[m[1]]) return;
  plan = fromPreset(PRESETS[m[1]]);
  if (on) render(); else setMode(true);
  svg.scrollIntoView({block: "start", behavior: "smooth"});
}
window.addEventListener("hashchange", fromHash);
fromHash();
})();
