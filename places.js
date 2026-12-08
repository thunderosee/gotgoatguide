// Локації: кожна назва території в тексті стає посиланням на карту поля,
// наведення (або дотик) показує мінікарту з територією та її сусідами.
// Потребує board-data.js (window.GOT_BOARD). Підключення: <script src="board-data.js" defer></script><script src="places.js" defer></script>
(function(){
"use strict";
const B = window.GOT_BOARD;
if (!B) return;
const {T, ADJ, PORT, POS} = B, CURVE = B.CURVE || {}, W = B.W, H = B.H;
const FORMS = [["Крижана затока", "bay-of-ice"], ["Крижану затоку", "bay-of-ice"], ["Крижаній затоці", "bay-of-ice"], ["Крижаною затокою", "bay-of-ice"], ["Крижаної затоки", "bay-of-ice"], ["Чорноводна", "blackwater"], ["Чорноводної", "blackwater"], ["Чорноводній", "blackwater"], ["Чорноводну", "blackwater"], ["Чорноводною", "blackwater"], ["Чорноводна затока", "blackwater-bay"], ["Чорноводній затоці", "blackwater-bay"], ["Чорноводну затоку", "blackwater-bay"], ["Чорноводної затоки", "blackwater-bay"], ["Чорноводну затоки", "blackwater-bay"], ["Чорний замок", "castle-black"], ["Мис Ломиклішня", "crackclaw-point"], ["Мисом Ломиклішня", "crackclaw-point"], ["Дорнське прикордоння", "dornish-marches"], ["Дорнському прикордонні", "dornish-marches"], ["Дорнського прикордоння", "dornish-marches"], ["Драконів Камінь", "dragonstone"], ["Східне Літнє море", "east-summer-sea"], ["Східне Літнє", "east-summer-sea"], ["Східним Літнім", "east-summer-sea"], ["Східному Літньому", "east-summer-sea"], ["Східного Літнього", "east-summer-sea"], ["Східне Літнє моря", "east-summer-sea"], ["Східному Літньому морі", "east-summer-sea"], ["Флінтів Перст", "flints-finger"], ["Флінтовим Перстом", "flints-finger"], ["Флінтовому Персту", "flints-finger"], ["Сторожа Сіроводдя", "greywater-watch"], ["Сторожею Сіроводдя", "greywater-watch"], ["Сторожу Сіроводдя", "greywater-watch"], ["Сторожі Сіроводдя", "greywater-watch"], ["Гаренхол", "harrenhal"], ["Гаренхолом", "harrenhal"], ["Гаренхолі", "harrenhal"], ["Небосад", "highgarden"], ["Небосаду", "highgarden"], ["Небосаді", "highgarden"], ["Небосадом", "highgarden"], ["Затока Залізних", "ironmans-bay"], ["Затоку Залізних", "ironmans-bay"], ["Затоки Залізних", "ironmans-bay"], ["Затоці Залізних", "ironmans-bay"], ["Затокою Залізних", "ironmans-bay"], ["Карголд", "karhold"], ["Карголді", "karhold"], ["Королівська Гавань", "kings-landing"], ["Королівської Гавані", "kings-landing"], ["Королівську Гавань", "kings-landing"], ["Королівською Гаванню", "kings-landing"], ["Королівський ліс", "kingswood"], ["Королівського лісу", "kingswood"], ["Королівському лісі", "kingswood"], ["Королівським лісом", "kingswood"], ["Ланіспорт", "lannisport"], ["Ланіспорту", "lannisport"], ["Ланіспорті", "lannisport"], ["Ланіспортом", "lannisport"], ["Кейлінський Рів", "moat-cailin"], ["Староміст", "oldtown"], ["Старомісті", "oldtown"], ["Староміста", "oldtown"], ["Ущелина принца", "princes-pass"], ["Ущелину принца", "princes-pass"], ["Ущелиною принца", "princes-pass"], ["Ущелині принца", "princes-pass"], ["Пайк", "pyke"], ["Пайка", "pyke"], ["Пайку", "pyke"], ["Редвинська протока", "redwyne-straights"], ["Редвинській протоці", "redwyne-straights"], ["Редвинської протоки", "redwyne-straights"], ["Річкорин", "riverrun"], ["Річкорині", "riverrun"], ["Річкорином", "riverrun"], ["Річкорину", "riverrun"], ["Соляне узбережжя", "salt-shore"], ["Соляному узбережжі", "salt-shore"], ["Дорнське море", "sea-of-dorne"], ["Дорнському морі", "sea-of-dorne"], ["Дорнського моря", "sea-of-dorne"], ["Дорнським морем", "sea-of-dorne"], ["Стражморе", "seagard"], ["Морський гостинець", "searoad-marches"], ["Штормова затока", "shipbreaker-bay"], ["Штормову затоку", "shipbreaker-bay"], ["Штормовій затоці", "shipbreaker-bay"], ["Штормової затоки", "shipbreaker-bay"], ["Штормовою затокою", "shipbreaker-bay"], ["Зорепад", "starfall"], ["Зорепаду", "starfall"], ["Зорепадом", "starfall"], ["Зорепаді", "starfall"], ["Скелястий Септ", "stoney-sept"], ["Скелястого Септу", "stoney-sept"], ["Скелястим Септом", "stoney-sept"], ["Скелястому Септі", "stoney-sept"], ["Штормокрай", "storms-end"], ["Штормокраю", "storms-end"], ["Призахідне море", "sunset-sea"], ["Призахідного моря", "sunset-sea"], ["Призахідним морем", "sunset-sea"], ["Сонцеспис", "sunspear"], ["Сонцеспису", "sunspear"], ["Сонцесписом", "sunspear"], ["Арбор", "the-arbor"], ["Арбором", "the-arbor"], ["Арборі", "the-arbor"], ["Кістяна дорога", "the-boneway"], ["Кістяної дороги", "the-boneway"], ["Кістяну дорогу", "the-boneway"], ["Кістяною дорогою", "the-boneway"], ["Кістяній дорозі", "the-boneway"], ["Соколине Гніздо", "the-eyrie"], ["Пальці", "the-fingers"], ["Пальцями", "the-fingers"], ["Золота протока", "the-golden-sound"], ["Золоту протоку", "the-golden-sound"], ["Золотої протоки", "the-golden-sound"], ["Золотою протокою", "the-golden-sound"], ["Золотій протоці", "the-golden-sound"], ["Місячні гори", "the-mountains-of-the-moon"], ["Місячними горами", "the-mountains-of-the-moon"], ["Вузьке море", "the-narrow-sea"], ["Вузькому морі", "the-narrow-sea"], ["Вузького моря", "the-narrow-sea"], ["Вузьким морем", "the-narrow-sea"], ["Вузькому морю", "the-narrow-sea"], ["Розлоги", "the-reach"], ["Розлог", "the-reach"], ["Розлогами", "the-reach"], ["Розлогах", "the-reach"], ["Мерзле море", "the-shivering-sea"], ["Мерзлому морі", "the-shivering-sea"], ["Мерзлого моря", "the-shivering-sea"], ["Скелясте узбережжя", "the-stony-shore"], ["Скелястим узбережжям", "the-stony-shore"], ["Близнючки", "the-twins"], ["Близнючках", "the-twins"], ["Близнючками", "the-twins"], ["Близнючок", "the-twins"], ["Тривежжя", "three-towers"], ["Тривежжі", "three-towers"], ["Західне Літнє море", "west-summer-sea"], ["Західне Літнє", "west-summer-sea"], ["Західним Літнім", "west-summer-sea"], ["Західному Літньому", "west-summer-sea"], ["Західного Літнього", "west-summer-sea"], ["Західним Літнім морем", "west-summer-sea"], ["Західному Літньому морі", "west-summer-sea"], ["Західного Літнього моря", "west-summer-sea"], ["Біла Гавань", "white-harbor"], ["Білою Гаванню", "white-harbor"], ["Білій Гавані", "white-harbor"], ["Білої Гавані", "white-harbor"], ["Білу Гавань", "white-harbor"], ["Удовина Сторожа", "widows-watch"], ["Удовину Сторожу", "widows-watch"], ["Удовиною Сторожею", "widows-watch"], ["Вінтерфел", "winterfell"], ["Вінтерфела", "winterfell"], ["Вінтерфелом", "winterfell"], ["Вінтерфелу", "winterfell"], ["Вінтерфелі", "winterfell"], ["Айронвуд", "yronwood"], ["Айронвудом", "yronwood"], ["Айронвуду", "yronwood"], ["Айронвуді", "yronwood"]];
const HN = {stark: "Старки", greyjoy: "Грейджої", lannister: "Ланістери", baratheon: "Баратеони", tyrell: "Тайрели", martell: "Мартели"};
const SKIP = "a,button,nav,script,style,textarea,input,select,option,[contenteditable],.cardpop,.placepop,.no-placeref,svg,title,h1,td.n";
const pos = id => POS[id] || [T[id][4], T[id][5]];
const NB = {}; Object.keys(T).forEach(id => NB[id] = []);
ADJ.forEach(([a, b]) => { NB[a].push(b); NB[b].push(a); });
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c;

// ---------- стилі ----------
const css = `
a.placeref{color:inherit;text-decoration:underline dashed;text-decoration-color:var(--pp-sea);text-decoration-thickness:1px;text-underline-offset:3px;cursor:help}
a.placeref:hover,a.placeref:focus-visible{text-decoration-style:solid;outline:none}
:root{--pp-land:#E4DFD2;--pp-land-line:#8F887A;--pp-sea:#2F6E9E;--pp-sea-bg:#DCE7F0;--pp-edge:#A9A396;--pp-neutral:#6B6F78;
  --pp-ty:#2E6A3A;--pp-ba:#A3770A;--pp-gr:#1F5966;--pp-st:#2E4E6B;--pp-ma:#A2470E;--pp-la:#9B1C2C;--pp-hl:#B08A12}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--pp-land:#2C2A25;--pp-land-line:#7D766A;--pp-sea:#7FB2DA;--pp-sea-bg:#1B2A36;--pp-edge:#5A564E;--pp-neutral:#A1A6B2;
  --pp-ty:#79BA86;--pp-ba:#E2B33C;--pp-gr:#74B8C5;--pp-st:#8FB3D4;--pp-ma:#EE9455;--pp-la:#EC7C88;--pp-hl:#E2BE4A}}
:root[data-theme="dark"]{--pp-land:#2C2A25;--pp-land-line:#7D766A;--pp-sea:#7FB2DA;--pp-sea-bg:#1B2A36;--pp-edge:#5A564E;--pp-neutral:#A1A6B2;
  --pp-ty:#79BA86;--pp-ba:#E2B33C;--pp-gr:#74B8C5;--pp-st:#8FB3D4;--pp-ma:#EE9455;--pp-la:#EC7C88;--pp-hl:#E2BE4A}
.placepop{position:absolute;z-index:1000;width:min(340px,calc(100vw - 24px));background:var(--surface,#F8F8FA);color:var(--ink,#1A1C22);
  border:1px solid var(--line,#CDD0D6);border-radius:10px;padding:10px 12px 12px;box-shadow:0 8px 28px rgba(0,0,0,.18);
  font:14px/1.45 var(--font,system-ui,sans-serif);display:grid;gap:7px;text-align:left}
.placepop[hidden]{display:none}
.placepop .pp-t{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.placepop .pp-n{font-weight:700;font-size:1rem}
.placepop .pp-z{font-size:.78rem;color:var(--muted,#5A5F6B);white-space:nowrap}
.placepop svg{display:block;width:100%;height:auto;background:var(--pp-sea-bg);border-radius:8px}
.placepop .e,.placepop .ring,.placepop .d{vector-effect:non-scaling-stroke}
.placepop .e{stroke:var(--pp-edge);stroke-width:2}
.placepop .e.s{stroke:var(--pp-sea);stroke-opacity:.45;stroke-dasharray:5 5}
.placepop .e.on{stroke:var(--pp-hl);stroke-width:3.5;stroke-opacity:1}
.placepop .d{fill:var(--pp-land);stroke:var(--pp-land-line);stroke-width:1.5}
.placepop .d.sea{fill:var(--pp-sea);stroke:none}
.placepop .far{opacity:.45}
.placepop .lab{font:600 15px var(--font,system-ui,sans-serif);fill:var(--ink,#1A1C22);paint-order:stroke;stroke:var(--pp-sea-bg);stroke-width:4px;stroke-linejoin:round}
.placepop .lab.sea{fill:var(--pp-sea);font-style:italic;font-weight:500}
.placepop .lab.on{font-size:18px;font-weight:800}
.placepop .ring{fill:none;stroke:var(--pp-hl);stroke-width:4}
.placepop .exit{fill:var(--pp-hl)}
.placepop .lab.exitlab{font-weight:700}
.placepop .tags{display:flex;flex-wrap:wrap;gap:4px}
.placepop .tag{font-size:.75rem;padding:1px 7px;border-radius:99px;background:var(--bg,#ECEDEF);border:1px solid var(--line,#CDD0D6)}
.placepop .tag.hl{background:var(--accent-bg,#ECE2C6);border-color:transparent;color:var(--ink,#1A1C22)}
.placepop .pp-nb{font-size:.84rem;color:var(--muted,#5A5F6B)}
.placepop .pp-nb b{color:var(--ink,#1A1C22);font-weight:600}
.placepop .pp-more{font-size:.85rem;font-weight:600;color:var(--pp-sea);text-decoration:none;justify-self:start}
.placepop .pp-more:hover{text-decoration:underline}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

// ---------- пошук згадок ----------
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const forms = FORMS.slice().sort((a, b) => b[0].length - a[0].length);
const byForm = new Map(forms.map(([f, id]) => [f.toLowerCase(), id]));
const RX = new RegExp("(?<![\\p{L}\\-’'])(" + forms.map(f => esc(f[0]).replace(/ /g, "\\s+")).join("|") + ")(?![\\p{L}\\-’'])", "gu");
const onBoard = /(^|\/)board\.html$/.test(location.pathname);
function link(id, text){
  const a = document.createElement("a");
  a.className = "placeref"; a.dataset.place = id; a.textContent = text; a.href = "board.html#" + id;
  return a;
}
function linkify(root){
  if (onBoard || !root || root.nodeType !== 1 || root.closest(SKIP)) return;
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n){
      if (!n.nodeValue || !/[А-ЯІЇЄҐ]/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
      const p = n.parentElement;
      if (!p || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
  for (const n of nodes){
    const s = n.nodeValue; RX.lastIndex = 0;
    if (!RX.test(s)) continue;
    RX.lastIndex = 0;
    const frag = document.createDocumentFragment(); let last = 0, m;
    while ((m = RX.exec(s))){
      const id = byForm.get(m[1].replace(/\s+/g, " ").toLowerCase());
      if (!id) continue;
      if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      frag.appendChild(link(id, m[0]));
      last = m.index + m[0].length;
    }
    if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
    n.parentNode.replaceChild(frag, n);
  }
}

// ---------- мінікарта ----------
const NS = "http://www.w3.org/2000/svg";
const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const HK = {stark: "st", greyjoy: "gr", lannister: "la", baratheon: "ba", tyrell: "ty", martell: "ma"};
function miniMap(id){
  // Кадр навколо території; трохи розширюється, щоб умістити ближніх сусідів (не більше 600×457).
  // Далекі сусіди (довгі морські зв'язки) показуються стрілкою з підписом біля краю кадру.
  const near = new Set([id, ...NB[id]]);
  const [cx, cy] = pos(id), AR = 420 / 320, PAD = 60, MAXW = 600;
  const pts = [...near].map(pos);
  let xa = Math.min(...pts.map(p => p[0])) - PAD, xb = Math.max(...pts.map(p => p[0])) + PAD;
  let ya = Math.min(...pts.map(p => p[1])) - PAD, yb = Math.max(...pts.map(p => p[1])) + PAD + 30;
  let VW = Math.max(420, xb - xa), VH = Math.max(320, yb - ya);
  if (VW / VH > AR) VH = VW / AR; else VW = VH * AR;
  let fx = (xa + xb) / 2, fy = (ya + yb) / 2;
  if (VW > MAXW){ VW = MAXW; VH = MAXW / AR; fx = cx; fy = cy; }
  const x0 = Math.max(0, Math.min(W - VW, fx - VW / 2)), y0 = Math.max(0, Math.min(H - VH, fy - VH / 2));
  const k = VW / 420;
  const svg = el("svg", {viewBox: `${x0} ${y0} ${VW} ${VH}`, role: "img", "aria-label": "Мінікарта: " + T[id][0]});
  const inView = (x, y, m = 40) => x > x0 - m && x < x0 + VW + m && y > y0 - m && y < y0 + VH + m;
  ADJ.forEach(([a, b]) => {
    const [x1, y1] = pos(a), [x2, y2] = pos(b);
    if (!inView(x1, y1, 200) && !inView(x2, y2, 200) && a !== id && b !== id) return;
    const on = a === id || b === id;
    const cls = "e" + (T[a][3] || T[b][3] ? " s" : "") + (on ? " on" : "");
    const cv = CURVE[a + "|" + b] || (CURVE[b + "|" + a] && [...CURVE[b + "|" + a].slice(2), ...CURVE[b + "|" + a].slice(0, 2)]);
    if (cv) el("path", {d: `M${x1} ${y1}C${cv.join(" ")} ${x2} ${y2}`, class: cls, fill: "none"}, svg);
    else el("line", {x1, y1, x2, y2, class: cls}, svg);
  });
  const labs = [];
  Object.keys(T).forEach(kk => {
    const t = T[kk], [x, y] = pos(kk);
    if (!inView(x, y)) return;
    const sea = !!t[3], g = el("g", {transform: `translate(${x} ${y})`, class: near.has(kk) ? "" : "far"}, svg);
    const c = el("circle", {r: (sea ? 7 : 12) * k, class: "d" + (sea ? " sea" : "")}, g);
    if (!sea && t[10]) { c.style.fill = `var(--pp-${HK[t[10]]})`; c.style.stroke = `var(--pp-${HK[t[10]]})`; }
    else if (!sea && t[9] && !t[10]) { c.style.fill = "var(--pp-neutral)"; c.style.stroke = "var(--pp-neutral)"; }
    if (kk === id) el("circle", {r: (sea ? 14 : 19) * k, class: "ring"}, g);
    if (near.has(kk) && inView(x, y, -12 * k)) labs.push([kk, x, y, sea]);
  });
  const label = (s, x, y, cls, size, anchor) => {
    anchor = anchor || "middle";
    if (anchor === "middle" && x < x0 + 85 * k){ anchor = "start"; x = Math.max(x - 12 * k, x0 + 4 * k); }
    else if (anchor === "middle" && x > x0 + VW - 85 * k){ anchor = "end"; x = Math.min(x + 12 * k, x0 + VW - 4 * k); }
    const tx = el("text", {x, y, class: "lab " + cls, "text-anchor": anchor}, svg);
    tx.style.fontSize = (size * k) + "px"; tx.style.strokeWidth = (4 * k) + "px"; tx.textContent = s;
  };
  labs.forEach(([kk, x, y, sea]) => label(T[kk][0], x, y + (sea ? 22 : 30) * k, (sea ? "sea" : "") + (kk === id ? " on" : ""), kk === id ? 18 : 15));
  // далекі сусіди: точка виходу лінії з кадру + підпис
  const IN = 16 * k, placed = [];
  NB[id].forEach(nb => {
    const [nx, ny] = pos(nb);
    if (inView(nx, ny, -12 * k)) return;
    const dx = nx - cx, dy = ny - cy;
    const tx = dx > 0 ? (x0 + VW - IN - cx) / dx : dx < 0 ? (x0 + IN - cx) / dx : Infinity;
    const ty = dy > 0 ? (y0 + VH - IN - cy) / dy : dy < 0 ? (y0 + IN - cy) / dy : Infinity;
    const tt = Math.min(tx, ty), px = cx + dx * tt, py = cy + dy * tt;
    el("circle", {cx: px, cy: py, r: 5 * k, class: "exit"}, svg);
    const sea = !!T[nb][3];
    let ax = "middle", lx = px, ly = py;
    if (tx < ty){ ax = dx > 0 ? "end" : "start"; lx = px + (dx > 0 ? -10 : 10) * k; ly = py + 5 * k; }
    else { ly = py + (dy > 0 ? -12 : 22) * k; lx = px; }
    const step = (tx >= ty && dy > 0) ? -15 * k : 15 * k;
    for (let guard = 0; guard < 8 && placed.some(p => Math.abs(p[1] - ly) < 14 * k && Math.abs(p[0] - lx) < 170 * k); guard++) ly += step;
    placed.push([lx, ly]);
    label((dy > 0 && tx >= ty ? "↓ " : dy < 0 && tx >= ty ? "↑ " : dx > 0 ? "" : "← ") + T[nb][0] + (dx > 0 && tx < ty ? " →" : ""), lx, ly, "exitlab" + (sea ? " sea" : ""), 14, ax);
  });
  return svg;
}
// ---------- спливне вікно ----------
const pop = document.createElement("div");
pop.className = "placepop"; pop.hidden = true; pop.setAttribute("role", "dialog");
document.body.appendChild(pop);
let cur = null, hideT = 0, showT = 0;
function fill(id){
  const t = T[id]; if (!t) return false;
  const sea = !!t[3];
  pop.innerHTML = "";
  pop.setAttribute("aria-label", t[0]);
  const top = document.createElement("div"); top.className = "pp-t";
  const n = document.createElement("span"); n.className = "pp-n"; n.textContent = t[0];
  const z = document.createElement("span"); z.className = "pp-z"; z.textContent = sea ? "море" : t[2];
  top.append(n, z); pop.appendChild(top);
  pop.appendChild(miniMap(id));
  const tags = [];
  if (t[6] === 2) tags.push(["Фортеця", 1]);
  if (t[6] === 1) tags.push(["Замок", 1]);
  if (t[7]) tags.push([`${t[7]} ${plural(t[7], "бочка", "бочки", "бочок")}`]);
  if (t[8]) tags.push([`${t[8]} ${plural(t[8], "корона", "корони", "корон")}`]);
  if (PORT[id]) tags.push([`Порт → ${T[PORT[id]][0]}`]);
  if (t[10]) tags.push([`Старт: ${HN[t[10]]}`, 1]);
  if (t[9] && !t[10]) tags.push([`Нейтральний лорд ${t[9]}`, 1]);
  if (!sea && !t[6] && !t[7] && !t[8]) tags.push(["Без символів"]);
  if (tags.length){
    const tg = document.createElement("div"); tg.className = "tags";
    tags.forEach(([s, hl]) => { const sp = document.createElement("span"); sp.className = "tag" + (hl ? " hl" : ""); sp.textContent = s; tg.appendChild(sp); });
    pop.appendChild(tg);
  }
  const nb = document.createElement("p"); nb.className = "pp-nb";
  const list = NB[id].slice().sort((a, b) => T[a][3] - T[b][3] || T[a][0].localeCompare(T[b][0], "uk")).map(k => T[k][0]);
  nb.innerHTML = "<b>Сусіди:</b> ";
  nb.appendChild(document.createTextNode(list.join(", ")));
  pop.appendChild(nb);
  const more = document.createElement("a"); more.className = "pp-more"; more.href = "board.html#" + id; more.textContent = "Відкрити на карті поля →";
  pop.appendChild(more);
  return true;
}
function place(a){
  const r = a.getBoundingClientRect();
  pop.style.left = "0px"; pop.style.top = "0px";
  const w = pop.offsetWidth, h = pop.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight;
  let x = r.left + window.scrollX + r.width / 2 - w / 2;
  x = Math.max(window.scrollX + 12, Math.min(x, window.scrollX + vw - w - 12));
  let y = r.bottom + window.scrollY + 8;
  if (r.bottom + 8 + h > vh && r.top - 8 - h > 0) y = r.top + window.scrollY - h - 8;
  pop.style.left = x + "px"; pop.style.top = y + "px";
}
function show(a){
  clearTimeout(hideT);
  if (cur === a && !pop.hidden) return;
  if (!fill(a.dataset.place)) return;
  cur = a; pop.hidden = false; place(a);
}
function hide(){ clearTimeout(showT); pop.hidden = true; cur = null; }
function hideSoon(){ clearTimeout(showT); clearTimeout(hideT); hideT = setTimeout(hide, 180); }
const hoverable = window.matchMedia("(hover: hover)").matches;
document.addEventListener("mouseover", ev => {
  if (!hoverable || !ev.target.closest) return;
  const a = ev.target.closest("a.placeref");
  if (a){ clearTimeout(hideT); clearTimeout(showT); showT = setTimeout(() => show(a), 120); return; }
  if (ev.target.closest(".placepop")) clearTimeout(hideT);
});
document.addEventListener("mouseout", ev => {
  if (!hoverable || !ev.target.closest) return;
  const from = ev.target.closest("a.placeref") || ev.target.closest(".placepop");
  const to = ev.relatedTarget && ev.relatedTarget.closest && (ev.relatedTarget.closest("a.placeref") || ev.relatedTarget.closest(".placepop"));
  if (from && !to) hideSoon();
});
document.addEventListener("click", ev => {
  if (!ev.target.closest) return;
  const a = ev.target.closest("a.placeref");
  if (a){
    if (!hoverable || cur !== a){ ev.preventDefault(); show(a); return; }
    hide(); return;
  }
  if (!ev.target.closest(".placepop")) hide();
});
document.addEventListener("focusin", ev => { const a = ev.target.closest && ev.target.closest("a.placeref"); if (a) show(a); });
document.addEventListener("keydown", ev => { if (ev.key === "Escape" && !pop.hidden){ const a = cur; hide(); if (a) a.focus(); } });
window.addEventListener("resize", () => { if (cur && !pop.hidden) place(cur); });

// ---------- запуск і динамічний вміст ----------
linkify(document.body);
let pending = new Set(), raf = 0;
new MutationObserver(muts => {
  for (const m of muts) for (const n of m.addedNodes) if (n.nodeType === 1 && !n.closest(".placepop,.cardpop")) pending.add(n);
  if (!raf) raf = requestAnimationFrame(() => { raf = 0; const p = [...pending]; pending.clear(); p.forEach(linkify); });
}).observe(document.body, {childList: true, subtree: true});
})();
