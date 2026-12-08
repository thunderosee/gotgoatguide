// Дошка карт Домів: 6 Домів × 7 карт.
// Два шари: «Ключові контри» (вибрані зв'язки) і «Мечі й вежі» (рахується для всіх пар).
// Панель справа: вкладки «Опис» і «Дуель». Потребує cards.js (window.GOT_CARDS, window.GOT_HOUSES).
// Розмітка: #cmode, #cfilters, #cmx, #cpanel.
(function(){
"use strict";
const C = window.GOT_CARDS, H = window.GOT_HOUSES;
const mx = document.getElementById("cmx");
if (!C || !mx) return;
const panel = document.getElementById("cpanel"), filt = document.getElementById("cfilters"), modeBox = document.getElementById("cmode");
const ROWS = ["tyrell", "baratheon", "greyjoy", "stark", "martell", "lannister"];
const nm = id => C[id].n.replace(/^Сер /, "");
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const base = id => {
  const t = C[id].i || "";
  return {sw: +(t.match(/(\d)\s*меч/) || [0, 0])[1], fo: +(t.match(/(\d)\s*веж/) || [0, 0])[1]};
};
const UNIVERSAL = {
  tyrion: "Може скасувати будь-яку карту суперника.",
  patchface: "Після бою може скинути з руки суперника будь-яку карту.",
  doran: "Скидає будь-якого суперника на дно обраного треку.",
  qot: "Знімає будь-який сусідній наказ суперника (крім походу, що почав бій)."
};

// ---------- умови бою (для дуелі й шару «Мечі й вежі») ----------
const OPT = {
  castle:  ["Бій за замок чи фортецю", ["theon"]],
  higher:  ["Суперник Баратеона вище на треку Залізного трону", ["stannis"]],
  stdisc:  ["Станіс у скиді Баратеона", ["davos"]],
  support: ["Грейджоя хтось підтримує", ["asha"]],
  bsup:    ["Баратеона хтось підтримує", ["salladhor"]],
  foot:    ["У суперника Тайрела є солдат у бою", ["mace"]]
};
const state = {castle: true, higher: false, stdisc: true, support: false, bsup: true, foot: true};

// сила й символи карти в бою з урахуванням ролі та умов
function side(id, role, opp, notes){
  let s = C[id].s, {sw, fo} = base(id), extra = 0;
  if (opp === "balon" && s){ notes && notes.push(`Бейлон Грейджой обнуляє надруковану силу карти «${nm(id)}» (${s} → 0).`); s = 0; }
  if (id === "nymeria"){ if (role === "att") sw += 1; else fo += 1; }
  if (id === "theon" && role === "def" && state.castle){ extra += 1; sw += 1; }
  if (id === "stannis" && state.higher) extra += 1;
  if (id === "davos" && state.stdisc){ extra += 1; sw += 1; }
  if (id === "asha" && !state.support){ sw += 2; fo += 1; }
  return {s, extra, sw, fo};
}
// втрати: [скільки втратить суперник, якщо переможе id; скільки втратить id, якщо програє]
function losses(id, opp, role){
  const A = side(id, role, opp), B = side(opp, role === "att" ? "def" : "att", id);
  const kill = opp === "blackfish" ? 0 : Math.max(0, A.sw - B.fo);
  const lose = id === "blackfish" ? 0 : Math.max(0, B.sw - A.fo);
  return [kill, lose];
}

// ---------- фільтри ----------
const TAGS = {
  attack:  ["loras", "victarion", "kevan", "nymeria"],
  defense: ["theon", "catelyn", "arianne", "nymeria"],
  win:     ["tywin", "renly", "loras", "robb", "cersei"],
  lose:    ["roose", "arianne"],
  now:     ["mace", "qot", "doran", "aeron", "tyrion"],
  hand:    ["roose", "patchface", "aeron", "tyrion", "doran"]
};
const FILTERS = [
  ["sw", "Мечі", id => base(id).sw > 0 || ["nymeria", "asha", "theon", "davos"].includes(id)],
  ["fo", "Вежі", id => base(id).fo > 0 || ["nymeria", "asha"].includes(id)],
  ["plain", "Без ефекту", id => !C[id].e || C[id].e === "—"],
  ["univ", "Діють на будь-яку карту ∀", id => id in UNIVERSAL],
  ["attack", "Лише в атаці", id => TAGS.attack.includes(id)],
  ["defense", "Лише в обороні", id => TAGS.defense.includes(id)],
  ["now", "Негайно / скасування", id => TAGS.now.includes(id)],
  ["win", "Якщо перемогли", id => TAGS.win.includes(id)],
  ["lose", "Якщо програли", id => TAGS.lose.includes(id)],
  ["hand", "Рука й треки", id => TAGS.hand.includes(id)]
];

// ---------- ключові контри: [хто, кого, причина] ----------
const COUNTER = [];
const add = (a, list, why) => list.forEach(b => COUNTER.push([a, b, why]));
add("balon", ["mace", "stannis", "eddard", "viper", "tywin"], "Обнуляє надруковану силу 4-ки.");
add("balon", ["loras", "renly", "robb", "gregor", "areo"], "Обнуляє надруковану силу 3-ки.");
add("catelyn", ["balon"], "Подвоєна оборона не залежить від надрукованої сили — Бейлон її не зупинить. Класика в Крижаній затоці.");
add("kevan", ["balon"], "Бонус солдатів не надрукований на карті, тож Бейлон його не обнуляє (якщо в Грейджоя немає Ерона).");
add("mace", ["balon"], "Знищений солдат зменшує силу на полі, а не на карті — Бейлон цього не скасує.");
add("qot", ["balon"], "Сила 0 — Бейлону нічого обнуляти, а знята підтримка важить більше.");
add("doran", ["balon"], "Сила 0 — Бейлону нічого обнуляти, а Доран однаково скине Грейджоя з треку.");
add("patchface", ["balon"], "Сила 0 — Бейлону нічого обнуляти; після бою Пістрявко може скинути з руки Еурона.");
add("blackfish", ["gregor", "garlan", "viper", "eddard"], "Старк не втрачає загонів — усі мечі марні.");
add("blackfish", ["mace"], "Блокує знищення солдата Мейсом.");
add("arianne", ["loras"], "Нападник не заходить на територію — повторного походу Лораса не буде.");
add("tyrion", ["loras", "victarion", "balon", "doran", "patchface", "catelyn", "qot", "roose"], "Найцінніша ціль для скасування — суперник мусить обрати іншу карту. Проти останньої карти — бій без карти.");
add("aeron", ["tyrion"], "Після скасування Тиріоном Грейджой може обрати Ерона й знову замінити карту за 2 влади.");
add("aeron", ["kevan", "hound"], "Ерон бачить карту Ланістера й міняє свою на кращу відповідь.");
add("patchface", ["roose", "loras", "doran", "gregor", "eddard", "viper"], "Головна ціль Пістрявка: після бою скидає цю карту з руки суперника.");
add("salladhor", ["victarion"], "Якщо Баратеона підтримують, усі не-баратеонські кораблі мають силу 0.");
add("mace", ["kevan"], "Знищує солдата — бонус Кевена слабшає ще до підрахунку.");
add("qot", ["salladhor", "asha"], "Знімає наказ підтримки поруч — умова карти змінюється.");
const SYN = [
  ["stannis", "davos", "Станіс у скиді — Давос стає 3 з мечем."],
  ["qot", "loras", "Королева Шипів знімає підтримку, Лорас проходить далі тим самим походом."],
  ["eddard", "roose", "Едард Старк першим, Русе Болтон у програшному бою повертає його в руку."],
  ["balon", "aeron", "Ерон пришвидшує цикл, тож Бейлон повертається раніше."],
  ["victarion", "euron", "Віктаріон для морських атак, Еурон — для вирішального бою на суші."],
  ["tywin", "gregor", "Дві загрози: Тайвін заробляє владу, Грегор нищить армії — суперник не захиститься від обох."],
  ["viper", "doran", "Змій нищить армії, Доран стримує погрозою — дві причини не нападати на Мартела."]
];
const rel = id => ({
  beats: COUNTER.filter(r => r[0] === id && C[r[1]].h !== C[id].h),
  beaten: COUNTER.filter(r => r[1] === id && C[r[0]].h !== C[id].h),
  syn: SYN.filter(r => r[0] === id || r[1] === id).map(r => [r[0] === id ? r[1] : r[0], r[2]])
});

// ---------- стан ----------
const S = {sel: null, opp: null, mode: "key", tab: "info", role: "att", filter: null};

// ---------- перемикач шарів ----------
[["key", "Ключові контри"], ["sw", "Мечі й вежі"]].forEach(([k, label]) => {
  const b = document.createElement("button");
  b.type = "button"; b.dataset.mode = k; b.textContent = label;
  b.addEventListener("click", () => { S.mode = k; S.filter = null; render(); });
  modeBox.appendChild(b);
});

// ---------- кнопка дуелі ----------
const duelBtn = document.createElement("button");
duelBtn.type = "button"; duelBtn.className = "cduelbtn"; duelBtn.textContent = "⚔ Дуель";
duelBtn.title = "Порівняти дві карти в бою";
duelBtn.addEventListener("click", () => {
  S.tab = S.tab === "duel" ? "info" : "duel"; S.filter = null; render();
  if (S.tab === "duel" && window.matchMedia("(max-width:900px)").matches) panel.scrollIntoView({behavior: "smooth", block: "start"});
});
modeBox.insertAdjacentElement("afterend", duelBtn);

// ---------- скидання ----------
const resetBtn = document.createElement("button");
resetBtn.type = "button"; resetBtn.className = "creset"; resetBtn.textContent = "✕ Скинути вибір"; resetBtn.hidden = true;
resetBtn.addEventListener("click", () => reset());
duelBtn.insertAdjacentElement("afterend", resetBtn);
function reset(){ S.sel = null; S.opp = null; S.filter = null; render(); }
mx.closest(".mbox").addEventListener("click", e => { if (!e.target.closest("button,a,input,select,label")) reset(); });
document.addEventListener("keydown", e => {
  if (e.key !== "Escape" || (e.target.closest && e.target.closest("input,select,textarea"))) return;
  if (document.querySelector(".cardpop:not([hidden])")) return; // спершу закривається спливне вікно карти
  if (S.sel || S.filter) reset();
});

// ---------- сітка ----------
const cells = {};
const corner = document.createElement("span"); corner.className = "ch"; mx.appendChild(corner);
["4", "3", "2", "2", "1", "1", "0"].forEach(s => { const e = document.createElement("span"); e.className = "ch"; e.textContent = s; mx.appendChild(e); });
ROWS.forEach(h => {
  const rh = document.createElement("span"); rh.className = "rh"; rh.textContent = H[h].name; rh.style.setProperty("--hc", `var(--h-${h})`); mx.appendChild(rh);
  Object.keys(C).filter(id => C[id].h === h).sort((a, b) => C[b].s - C[a].s).forEach(id => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "cc"; b.dataset.id = id; b.style.setProperty("--hc", `var(--h-${h})`);
    const ic = base(id);
    const sym = (ic.sw ? "⚔".repeat(ic.sw) : "") + (ic.fo ? "🛡".repeat(ic.fo) : "") + (C[id].e && C[id].e !== "—" ? "✦" : "") + (id in UNIVERSAL ? "∀" : "");
    b.innerHTML = `<span class="cn"></span><span class="cs"></span><span class="cb"></span>`;
    b.querySelector(".cn").textContent = nm(id);
    b.querySelector(".cs").textContent = sym;
    b.setAttribute("aria-label", `${nm(id)}, сила ${C[id].s}`);
    b.addEventListener("click", () => onCell(id));
    mx.appendChild(b); cells[id] = b;
  });
});

function onCell(id){
  if (S.tab === "duel" && S.sel && C[id].h !== C[S.sel].h){
    S.opp = id; render();
    if (window.matchMedia("(max-width:900px)").matches) panel.scrollIntoView({behavior: "smooth", block: "start"});
    return;
  }
  if (S.sel && S.opp && C[id].h === C[S.opp].h && S.tab === "duel") { S.opp = id; render(); return; }
  S.sel = id; S.filter = null;
  if (S.opp && C[S.opp].h === C[id].h) S.opp = null;
  render();
}

// ---------- малювання дошки ----------
function paintBoard(){
  modeBox.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === S.mode ? "true" : "false"));
  duelBtn.setAttribute("aria-pressed", S.tab === "duel" ? "true" : "false");
  filt.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === S.filter ? "true" : "false"));
  document.getElementById("mlegend").innerHTML = S.mode === "key"
    ? `<span><i class="lg good"></i>вона контрить</span><span><i class="lg bad"></i>контрить її</span><span><i class="lg syn"></i>синергія</span><span>⚔ меч · 🛡 вежа · ✦ властивість · ∀ діє на будь-яку карту</span><span class="note">Кольором позначено головні контри з гайдів і FAQ, а не всі можливі взаємодії. Мечі й вежі — на сусідньому шарі.</span>`
    : `<span><b>↑</b> скільки загонів суперника ви знищите, якщо переможете</span><span><b>↓</b> скільки загонів втратите, якщо програєте</span><span><i class="lg good"></i>ви б'єте сильніше</span><span><i class="lg bad"></i>суперник б'є сильніше</span><span><i class="lg even"></i>порівну</span><span class="note">Рахується для ролі «${S.role === "att" ? "нападник" : "оборонець"}» вибраної карти й умов з дуелі.</span>`;
  Object.entries(cells).forEach(([id, c]) => {
    c.classList.remove("sel", "good", "bad", "syn", "dim", "hit", "even", "opp");
    c.querySelector(".cb").textContent = "";
    c.removeAttribute("data-role");
  });
  if (S.tab === "duel" && !S.filter){
    const att = S.role === "att" ? S.sel : S.opp, def = S.role === "att" ? S.opp : S.sel;
    if (att && cells[att]) cells[att].dataset.role = "напад";
    if (def && cells[def]) cells[def].dataset.role = "оборона";
  }
  if (S.filter){
    const fn = FILTERS.find(f => f[0] === S.filter)[2];
    Object.entries(cells).forEach(([id, c]) => c.classList.add(fn(id) ? "hit" : "dim"));
    return;
  }
  if (!S.sel) return;
  const me = S.sel;
  if (S.mode === "key"){
    const r = rel(me);
    const good = new Set(r.beats.map(x => x[1])), bad = new Set(r.beaten.map(x => x[0])), syn = new Set(r.syn.map(x => x[0]));
    Object.entries(cells).forEach(([id, c]) => {
      if (id === me) c.classList.add("sel");
      else if (good.has(id)) c.classList.add("good");
      else if (bad.has(id)) c.classList.add("bad");
      else if (syn.has(id)) c.classList.add("syn");
      else c.classList.add("dim");
    });
  } else {
    Object.entries(cells).forEach(([id, c]) => {
      if (id === me){ c.classList.add("sel"); return; }
      if (C[id].h === C[me].h){ c.classList.add("dim"); return; }
      const [k, l] = losses(me, id, S.role);
      c.querySelector(".cb").textContent = `↑${k} ↓${l}`;
      c.classList.add(k > l ? "good" : l > k ? "bad" : "even");
    });
  }
  if (S.opp && cells[S.opp]) cells[S.opp].classList.add("opp");
}

// ---------- панель ----------
function tabs(){
  return `<div class="ptabs" role="tablist">
    <button type="button" role="tab" data-tab="info" aria-selected="${S.tab === "info"}">Опис</button>
    <button type="button" role="tab" data-tab="duel" aria-selected="${S.tab === "duel"}">⚔ Дуель</button>
    ${S.sel ? `<button type="button" class="pclose" data-reset aria-label="Скинути вибір" title="Скинути вибір">✕</button>` : ""}</div>`;
}
function head(id){
  const c = C[id];
  return `<div class="ptop no-cardref" style="--hc:var(--h-${c.h})"><span class="ps">${c.s}</span><div><h3>${esc(c.n)}</h3><p class="b">${esc(H[c.h].name)}${c.i && c.i !== "—" ? " · " + esc(c.i) : ""}${id in UNIVERSAL ? " · ∀" : ""}</p></div></div>`;
}
function item(id, why, cls){
  return `<li><button type="button" data-go="${id}" class="${cls}"><b>${esc(nm(id))}</b> <span class="t">${esc(H[C[id].h].name)} · ${C[id].s}</span><span class="t">${esc(why)}</span></button></li>`;
}
function info(id){
  const c = C[id], r = rel(id);
  const grp = (title, arr, mapper) => arr.length ? `<div class="kv"><span class="k">${title}</span><ul class="plist">${arr.map(mapper).join("")}</ul></div>` : "";
  return `${head(id)}
    <div class="kv"><span class="k">Ефект</span><p>${esc(c.e && c.e !== "—" ? c.e : "Без властивості, лише символи.")}</p></div>
    ${id in UNIVERSAL ? `<p class="univ">∀ ${esc(UNIVERSAL[id])} Нижче — головні цілі.</p>` : ""}
    <div class="kv"><span class="k">Як грати</span><p>${esc(c.t)}</p></div>
    ${grp("Контрить", r.beats, x => item(x[1], x[2], "good"))}
    ${grp("Її контрять", r.beaten, x => item(x[0], x[2], "bad"))}
    ${grp("Синергія", r.syn, x => item(x[0], x[1], "syn"))}
    ${!r.beats.length && !r.beaten.length ? `<p class="b">Особливих контр-зв'язків немає: важать сила, мечі й вежі — перемкніть шар «Мечі й вежі».</p>` : ""}
    <p class="b"><a href="#c-${id}">Рядок у таблиці →</a></p>`;
}
function duelView(){
  const me = S.sel;
  if (!S.opp){
    const slot = id => id ? `<b>${esc(nm(id))}</b>` : `<b class="empty">оберіть карту</b>`;
    const a = S.role === "att" ? me : null, b = S.role === "att" ? null : me;
    return `<div class="dhead"><span><span class="k">Нападник</span>${slot(a)}</span><button type="button" class="swap" data-swap aria-label="Поміняти ролі">⇄</button><span><span class="k">Оборонець</span>${slot(b)}</span></div>
    <ol class="dsteps">
      <li class="${me ? "done" : "now"}">Натисніть на дошці <b>свою карту</b>.</li>
      <li class="${me ? "now" : ""}">Натисніть карту <b>іншого Дому</b> — це суперник.</li>
      <li>Порівняйте силу, втрати й ефекти. <b>⇄</b> міняє нападника й оборонця.</li>
    </ol>
    ${me ? `<p class="b">Інша власна карта — клік по карті свого Дому.</p>` : `<p class="b">Готовий приклад: <a href="#m-loras-arianne" data-demo="loras-arianne">Лорас Тайрел проти Аріанни Мартел</a>.</p>`}`;
  }
  const a = S.role === "att" ? me : S.opp, b = S.role === "att" ? S.opp : me;
  const need = Object.entries(OPT).filter(([k, v]) => v[1].includes(a) || v[1].includes(b));
  return `<div class="dhead"><span><span class="k">Нападник</span><b>${esc(nm(a))}</b></span><button type="button" class="swap" data-swap aria-label="Поміняти ролі">⇄</button><span><span class="k">Оборонець</span><b>${esc(nm(b))}</b></span></div>
    ${need.length ? `<div class="dopts">${need.map(([k, v]) => `<label class="chk"><input type="checkbox" data-k="${k}" ${state[k] ? "checked" : ""}> ${esc(v[0])}</label>`).join("")}</div>` : ""}
    ${calc(a, b)}
    <p class="b">Інший суперник — клік по дошці. Інша власна карта — клік по карті свого Дому.</p>
    <button type="button" class="swap" data-clearopp>✕ Скинути суперника</button>`;
}
function calc(a, b){
  const notes = [];
  const A = side(a, "att", b, notes), B = side(b, "def", a, notes);
  if (a === "theon") notes.push("Теон Грейджой діє лише в обороні замку чи фортеці.");
  if (a === "mace" && state.foot){ B.extra -= 1; notes.push("Мейс Тайрел одразу знищує солдата оборонця: −1 до сили на полі."); }
  if (b === "mace" && state.foot){ A.extra -= 1; notes.push("Мейс Тайрел одразу знищує солдата нападника: −1 до сили на полі."); }
  const fx = {
    loras: ["att", "Якщо Лорас Тайрел переможе в атаці, похід переходить на захоплену територію й може виконатися ще раз."],
    victarion: ["att", "Віктаріон Грейджой: кожен корабель Грейджоя в атаці дає +2 замість +1 — додайте кількість кораблів."],
    kevan: ["att", "Кевен Ланістер: кожен солдат Ланістера в атаці дає +2 замість +1 — додайте кількість солдатів."],
    catelyn: ["def", "Кетлін Старк подвоює наказ оборони на цій території: +1 → +2, +2 → +4."],
    arianne: ["def", "Якщо Аріанна Мартел програє в обороні, нападник не заходить і повертається назад."],
    tywin: ["any", "Якщо Тайвін Ланістер переможе: +2 влади."],
    renly: ["any", "Якщо Ренлі Баратеон переможе: солдат стає лицарем (якщо є вільний лицар)."],
    robb: ["any", "Якщо Робб Старк переможе: він обирає, куди відступає суперник."],
    cersei: ["any", "Якщо Серсея Ланістер переможе: знімає 1 наказ суперника будь-де."],
    roose: ["any", "Якщо Русе Болтон програє: увесь скид Старка повертається в руку."],
    blackfish: ["any", "Чорна Риба: Старк не втрачає загонів у цьому бою."],
    qot: ["any", "Королева Шипів одразу знімає наказ суперника поруч з полем бою (наприклад, підтримку)."],
    doran: ["any", "Доран Мартел одразу скидає суперника на дно обраного треку впливу."],
    patchface: ["any", "Після бою Пістрявко переглядає руку суперника й скидає з неї одну карту."],
    tyrion: ["any", "Тиріон Ланістер може скасувати карту суперника — той обере іншу (або б'ється без карти, якщо вона остання)."],
    aeron: ["any", "Ерон Мокроволосий за 2 влади може замінити себе іншою картою після відкриття."],
    salladhor: ["any", state.bsup ? "Салладор Саан: Баратеона підтримують — усі не-баратеонські кораблі мають силу 0." : "Салладор Саан не діє: Баратеона ніхто не підтримує."]
  };
  [[a, "att"], [b, "def"]].forEach(([id, role]) => {
    const f = fx[id]; if (!f) return;
    if (f[0] === "any" || f[0] === role) notes.push(f[1]);
    else notes.push(`${nm(id)}: властивість не діє в ${role === "att" ? "атаці" : "обороні"}.`);
  });
  COUNTER.filter(r => (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a)).forEach(r => notes.push(`${nm(r[0])} контрить «${nm(r[1])}»: ${r[2]}`));
  const ta = A.s + A.extra, tb = B.s + B.extra, diff = ta - tb;
  const lossB = b === "blackfish" ? null : Math.max(0, A.sw - B.fo), lossA = a === "blackfish" ? null : Math.max(0, B.sw - A.fo);
  const word = n => n === 1 ? "загін" : (n >= 2 && n <= 4 ? "загони" : "загонів");
  const cas = (w, l, n) => n === null ? `${w} перемагає — ${l} не втрачає загонів (Чорна Риба).` : `${w} перемагає — ${l} втрачає <b>${n}</b> ${word(n)}.`;
  const lead = diff > 0 ? `Карта нападника сильніша на <b>${diff}</b>` : diff < 0 ? `Карта оборонця сильніша на <b>${-diff}</b>` : "Карти рівні — вирішить поле, а при нічиїй трек вотчин";
  const box = (role, X, id) => `<div><span class="k">${role}</span><b>${X.s + X.extra}</b><span class="t">${X.extra ? `${X.s}${X.extra > 0 ? "+" : ""}${X.extra}` : "сила карти"}</span><span class="t">${X.sw ? "⚔".repeat(X.sw) : ""}${X.fo ? "🛡".repeat(X.fo) : ""}</span></div>`;
  return `<div class="dnum">${box("Нападник", A, a)}${box("Оборонець", B, b)}</div>
    <p>${lead}. Додайте силу загонів, підтримки й наказів на полі.</p>
    <ul class="dl"><li>${cas("Нападник", "оборонець", lossB)}</li><li>${cas("Оборонець", "нападник", lossA)}</li></ul>
    ${notes.length ? `<div class="kv"><span class="k">Ефекти й зв'язки</span><ul class="dl">${notes.map(n => `<li>${esc(n)}</li>`).join("")}</ul></div>` : ""}`;
}
function intro(){
  return `<h3>Оберіть карту</h3>
    <p>Натисніть будь-яку карту на дошці. На шарі «Ключові контри» зеленим підсвітяться карти, які вона контрить, червоним — ті, що контрять її, синім — синергії. На шарі «Мечі й вежі» на кожній карті суперника з'являться втрати в обидва боки.</p>
    <p class="b">Щоб порівняти дві карти в бою — вкладка <b>«⚔ Дуель»</b> угорі цієї панелі.</p>`;
}
function renderPanel(){
  panel.innerHTML = tabs() + `<div class="pbody">${S.tab === "duel" ? duelView() : S.sel ? info(S.sel) : intro()}</div>`;
  panel.querySelectorAll("a[data-demo]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); const [x, y] = a.dataset.demo.split("-"); S.sel = x; S.opp = y; S.role = "att"; render(); }));
  panel.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => { S.tab = b.dataset.tab; render(); }));
  panel.querySelectorAll("button[data-go]").forEach(b => b.addEventListener("click", () => { S.sel = b.dataset.go; if (S.opp && C[S.opp].h === C[S.sel].h) S.opp = null; render(); }));
  panel.querySelectorAll("[data-reset]").forEach(b => b.addEventListener("click", reset));
  panel.querySelectorAll("[data-clearopp]").forEach(b => b.addEventListener("click", () => { S.opp = null; render(); }));
  panel.querySelectorAll("[data-swap]").forEach(b => b.addEventListener("click", () => { S.role = S.role === "att" ? "def" : "att"; render(); }));
  panel.querySelectorAll("input[data-k]").forEach(i => i.addEventListener("change", () => { state[i.dataset.k] = i.checked; render(); }));
}
function render(){
  resetBtn.hidden = !(S.sel || S.filter);
  paintBoard(); renderPanel();
  const h = S.sel ? "#m-" + S.sel + (S.opp && S.tab === "duel" ? "-" + S.opp : "") : S.tab === "duel" ? "#duel" : null;
  if (h) { if (location.hash !== h) history.replaceState(null, "", h); }
  else if (/^#(m-|duel$)/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
}

// ---------- фільтри (кнопки) ----------
FILTERS.forEach(([k, label]) => {
  const b = document.createElement("button");
  b.type = "button"; b.dataset.f = k; b.textContent = label; b.setAttribute("aria-pressed", "false");
  b.addEventListener("click", () => { S.filter = S.filter === k ? null : k; if (S.filter) { S.sel = null; S.opp = null; } render(); });
  filt.appendChild(b);
});

// ---------- старт ----------
function fromHash(){
  const m = location.hash.match(/^#m-([a-z]+)(?:-([a-z]+))?$/);
  if (!m || !C[m[1]]) return false;
  S.sel = m[1]; S.filter = null; S.opp = null;
  if (m[2] && C[m[2]] && C[m[2]].h !== C[m[1]].h){ S.opp = m[2]; S.tab = "duel"; S.role = "att"; }
  return true;
}
fromHash();
// «#duel» (зміст сторінки або посилання ззовні) вмикає вкладку дуелі й прокручує до дошки
const goDuel = () => {
  S.tab = "duel"; render();
  const wide = !window.matchMedia("(max-width:900px)").matches;
  (wide ? mx.closest("section") : panel).scrollIntoView({block: "start"});
};
if (location.hash === "#duel") { render(); requestAnimationFrame(goDuel); }
else render();
window.addEventListener("hashchange", () => { if (location.hash === "#duel") goDuel(); else if (fromHash()) render(); });
document.querySelectorAll('a[href="#duel"]').forEach(a => a.addEventListener("click", e => { e.preventDefault(); goDuel(); }));
})();
