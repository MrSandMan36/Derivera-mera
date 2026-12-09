/* Derivera mera – appen. Kräver data.js och math.js. */
(() => {
'use strict';

/* ================= Hjälpfunktioner ================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const z2 = (n) => String(n).padStart(2, '0');
const isoDate = (d) => d.getFullYear() + '-' + z2(d.getMonth() + 1) + '-' + z2(d.getDate());
const today = () => isoDate(new Date());
const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return isoDate(d); };
const WD = ['Sön', 'Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör'];
const WDL = ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag'];
const MON = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'];
const LV = ['E', 'C', 'A'];
const ABIL = { B: 'Begrepp', P: 'Procedur', PL: 'Problemlösning', M: 'Modellering', R: 'Resonemang', K: 'Kommunikation' };

function texHtml(t, display) {
  if (window.katex) {
    try { return katex.renderToString(t, { throwOnError: false, displayMode: !!display }); } catch (e) { /* faller tillbaka */ }
  }
  return '<span class="m">' + esc(plain(t)) + '</span>';
}
/* Text med $…$ blir HTML med formler. */
function tx(s) {
  return String(s ?? '').split(/(\$[^$]+\$)/g).map((seg) =>
    seg.length > 1 && seg[0] === '$' && seg[seg.length - 1] === '$' ? texHtml(seg.slice(1, -1)) : esc(seg)).join('');
}
/* LaTeX till läsbar text, för kopiering till AI. */
function plain(t) {
  let s = String(t ?? '');
  const group = (str, i) => { // läser {…} från index i
    if (str[i] !== '{') return [str[i] || '', i + 1];
    let d = 0, j = i;
    for (; j < str.length; j++) { if (str[j] === '{') d++; else if (str[j] === '}') { d--; if (!d) break; } }
    return [str.slice(i + 1, j), j + 1];
  };
  for (let guard = 0; guard < 50; guard++) {
    const m = s.match(/\\[dt]?frac/);
    if (!m) break;
    const i = m.index;
    const [a, j] = group(s, i + m[0].length);
    const [b, k] = group(s, j);
    s = s.slice(0, i) + '(' + a + ')/(' + b + ')' + s.slice(k);
  }
  for (let guard = 0; guard < 50; guard++) {
    const i = s.indexOf('\\sqrt');
    if (i < 0) break;
    const [a, j] = group(s, i + 5);
    s = s.slice(0, i) + '√(' + a + ')' + s.slice(j);
  }
  s = s.replace(/\\left|\\right|\\big|\\Big/g, '').replace(/\\cdot/g, '·').replace(/\\pi/g, 'π')
    .replace(/\\le(q)?/g, '≤').replace(/\\ge(q)?/g, '≥').replace(/\\ne/g, '≠').replace(/\\pm/g, '±').replace(/\\approx/g, '≈')
    .replace(/\\infty/g, '∞').replace(/\\Leftrightarrow/g, '⇔').replace(/\\operatorname\{(\w+)\}/g, '$1').replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\{,\}/g, ',').replace(/\\[,!; ]/g, ' ').replace(/\\(sin|cos|tan|ln|lg|log)/g, '$1').replace(/\\!/g, '')
    .replace(/\^\{([^{}]{2,})\}/g, '^($1)').replace(/_\{([^{}]*)\}/g, '_$1').replace(/[{}]/g, '').replace(/\\/g, '')
    .replace(/\$/g, '').replace(/ {2,}/g, ' ');
  return s.trim();
}
function toast(msg) {
  const old = $('.toast'); if (old) old.remove();
  const el = document.createElement('div');
  el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}
function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } finally { ta.remove(); }
  return Promise.resolve();
}
function beep(times = 2) {
  if (typeof S !== 'undefined' && S.set && !S.set.sound) return;
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < times; i++) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = 660; o.connect(g); g.connect(ac.destination);
      const t0 = ac.currentTime + i * 0.35;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.2, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.3);
      o.start(t0); o.stop(t0 + 0.32);
    }
  } catch (e) { /* inget ljud */ }
}

/* ================= Index över uppgifter ================= */
const PARTS = [], PART = {}, TASK = {}, SKILL = {}, DUPS = {};
SKILLS.forEach((s, i) => { SKILL[s.id] = s; s.i = i; });
TASKS.forEach((t) => {
  TASK[t.n] = t;
  t.parts.forEach((p, j) => {
    p.id = t.n + (p.L || ''); p.task = t; p.j = j;
    p.pts = p.p.map(([c, txt]) => ({ lvl: c[0], ab: c.slice(1), txt }));
    PARTS.push(p); PART[p.id] = p;
  });
});
PARTS.forEach((p) => { if (p.dup) (DUPS[p.dup] = DUPS[p.dup] || []).push(p.id); });
const NUMS = TASKS.map((t) => t.n);
// Uppgifterna från nationella prov lagras som n 55 och uppåt men visas med sina egna nummer, NP 1–57.
const tn = (n) => (TASK[n] && TASK[n].np ? 'NP ' + TASK[n].np : TASK[n] && TASK[n].ext ? 'Extra ' + TASK[n].ext : String(n));
const pn = (id) => { const m = /^(\d+)(.*)$/.exec(String(id)); return m ? tn(+m[1]) + m[2] : String(id); };
// Extrahäftet "Övningar tillämpningar derivata" lagras som n 112 och uppåt och visas som Extra 1–15.
const srcOf = (t) => (t.np ? 'np' : t.ext ? 'ext' : 'ovn');
const SRC_N = { ovn: TASKS.filter((t) => srcOf(t) === 'ovn').length, np: TASKS.filter((t) => t.np).length, ext: TASKS.filter((t) => t.ext).length };
const inSrc = (t, src) => !src || src === 'all' || srcOf(t) === src;
const SRC_OPTS = [['ovn', 'Övningsprov'], ['np', 'Nationella prov'], ['ext', 'Extrahäfte']];
const EXT_NAME = 'Extrahäftet: övningar tillämpningar derivata';
function lvlSum(t, onlyParts) {
  const r = { E: 0, C: 0, A: 0 };
  (onlyParts || t.parts).forEach((p) => p.pts.forEach((x) => r[x.lvl]++));
  return r;
}
const taskSkills = (t) => [...new Set(t.parts.map((p) => p.k))];
const allDup = (t) => t.parts.every((p) => p.dup);
// Integraldelar hör inte till derivatakapitlet: de finns kvar men räknas inte och väljs inte till pass och prov.
const isInt = (p) => p.integ === 'int';
const hasInt = (t) => t.parts.some(isInt);
const INTEG = { int: 'Integral, hör inte till derivata', prim: 'Primitiv funktion, från integralkapitlet' };
const integChip = (p) => (p.integ ? `<span class="chip orange" title="${p.integ === 'int' ? 'Den här delen kräver integraler. Den kommer inte på derivataprovet och tas inte med i pass och prov.' : 'Primitiva funktioner hör till integralkapitlet, men uppgiften löses med derivata.'}">${INTEG[p.integ]}</span>` : '');
const taskMin = (t) => Math.max(1, Math.round(t.parts.reduce((a, p) => a + p.pts.length, 0) * 1.5));
const partName = (p) => p.task.n + (p.L || '');
function lvlChips(t) {
  const s = lvlSum(t);
  return '<span class="lvl">' + LV.filter((l) => s[l]).map((l) => `<b class="${l}">${l} ${s[l]}</b>`).join('') + '</span>';
}

/* ================= Sparat läge ================= */
const KEY = 'derivera-mera-v1';
let S = load();
function fill(s) {
  s.v = 1; s.parts = s.parts || {}; s.tasks = s.tasks || {}; s.days = s.days || []; s.missLog = s.missLog || []; s.exams = s.exams || [];
  s.mode = s.mode || 'type';
  s.set = Object.assign({ theme: 'glass', work: 25, brk: 5, sound: true, bgDim: 35, passLvl: 'mix' }, s.set || {});
  // Frostat glas blev standard 6 dec. Den som inte själv valt tema får det nya.
  if (!s.set.picked) s.set.theme = 'glass';
  s.examCfg = Object.assign({ len: 60, mix: [60, 30, 10], locked: true, unsolved: true, paper: false, seed: 7 }, s.examCfg || {});
  s.timer = s.timer || null; s.calc = s.calc || { expr: '', hist: [], ans: 0 };
  return s;
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return fill(s); } catch (e) { /* tomt */ }
  return fill({});
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* fullt */ } }
const ps = (id) => S.parts[id] || (S.parts[id] = {});
const tstate = (n) => S.tasks[n] || (S.tasks[n] = {});
function markDay() { const d = today(); if (!S.days.includes(d)) S.days.push(d); }
function streak() {
  const set = new Set(S.days);
  let d = today(), n = 0;
  if (!set.has(d)) d = addDays(d, -1);
  while (set.has(d)) { n++; d = addDays(d, -1); }
  return n;
}

/* ================= Status och poäng ================= */
function partFull(id) {
  const s = S.parts[id], p = PART[id];
  return !!(s && s.g && !s.helped && s.pts && p.pts.every((_, i) => s.pts[i]));
}
const graded = (id) => !!(S.parts[id] && S.parts[id].g);
// Hjälpen räknas per deluppgift: att titta på lösningen till a) gör inte b) "hjälpt".
const partHelp = (id) => (S.parts[id] && S.parts[id].help) || 0;
function taskStatus(t) {
  if (t.parts.every((p) => partFull(p.id))) return 'ok';
  if (t.parts.some((p) => graded(p.id))) return 'part';
  return 'new';
}
function totals(filter) {
  const got = { E: 0, C: 0, A: 0 }, max = { E: 0, C: 0, A: 0 }, ab = {};
  PARTS.forEach((p) => {
    if (filter && !filter(p)) return;
    const s = S.parts[p.id];
    p.pts.forEach((pt, i) => {
      max[pt.lvl]++;
      const a = ab[pt.ab] || (ab[pt.ab] = { got: 0, max: 0 });
      a.max++;
      if (s && s.g && !s.helped && s.pts && s.pts[i]) { got[pt.lvl]++; a.got++; }
    });
  });
  return { got, max, ab };
}
function skillInfo(k) {
  const parts = PARTS.filter((p) => p.k === k && !p.dup && !isInt(p));
  let got = 0, max = 0, tried = 0, spaced = true;
  parts.forEach((p) => {
    const s = S.parts[p.id];
    max += p.pts.length;
    if (s && s.g) { tried++; if (!s.helped && s.pts) got += p.pts.filter((_, i) => s.pts[i]).length; }
    if (!(s && (s.box || 0) >= 2)) spaced = false;
  });
  const pct = max ? got / max : 0;
  const lvl = !tried ? 0 : pct < 0.6 ? 1 : pct >= 0.85 && spaced ? 3 : 2;
  const tasks = [...new Set(parts.map((p) => p.task.n))];
  return { got, max, tried, pct, lvl, tasks, parts };
}
const LVLNAME = ['Ny', 'Bekant', 'Säker', 'Behärskar'];
function dots(info) {
  const n = info.lvl === 0 ? 0 : info.lvl === 1 ? (info.pct >= 0.3 ? 2 : 1) : info.lvl === 2 ? 3 : 4;
  let h = '<span class="dots" aria-label="' + LVLNAME[info.lvl] + '">';
  for (let i = 0; i < 4; i++) h += `<i class="dot ${i < n ? 'on' + info.lvl : ''}"></i>`;
  return h + '</span>';
}
function dueParts() {
  const d = today();
  return PARTS.filter((p) => !p.dup && !isInt(p) && S.parts[p.id] && S.parts[p.id].g && S.parts[p.id].due && S.parts[p.id].due <= d);
}
function missCounts() {
  const c = {};
  S.missLog.forEach((m) => { c[m.tag] = (c[m.tag] || 0) + 1; });
  return c;
}

/* Spara bedömning för en deluppgift och schemalägg repetition. */
function gradePart(id, pts, opts = {}) {
  const s = ps(id), p = PART[id];
  const help = partHelp(id);
  s.pts = pts.slice();
  s.helped = opts.exam ? false : help >= 3;
  const full = !s.helped && p.pts.every((_, i) => s.pts[i]);
  const d = today();
  // Lådan räknas från läget vid dagens första bedömning, så att man kan ändra sig samma dag.
  if (s.schedDay !== d) { s.box0 = s.box || 0; s.schedDay = d; }
  const base = s.box0 || 0;
  const clean = full && (opts.exam || help === 0);
  s.box = clean ? Math.min(base + 1, 3) : full ? 1 : 0;
  s.due = addDays(d, [1, 1, 2, 4][s.box]);
  s.g = Date.now();
  // Samma uppgift på flera ställen: räkna den som klar där också.
  if (full) {
    const root = p.dup || p.id;
    [root, ...(DUPS[root] || [])].forEach((other) => {
      if (other === id) return;
      const o = ps(other);
      if (!partFull(other)) { o.pts = PART[other].pts.map(() => true); o.g = Date.now(); o.helped = false; o.box = s.box; o.due = s.due; o.viaDup = id; }
    });
  }
  markDay(); save();
}

/* ================= Planering ================= */
const TEST_DAY = TEST.at.slice(0, 10);
function planDays() {
  const d0 = today();
  const days = [];
  for (let d = d0; d <= TEST_DAY; d = addDays(d, 1)) days.push(d);
  const learn = days.filter((d) => d < addDays(TEST_DAY, -1));
  const rest = SKILLS.filter((s) => skillInfo(s.id).lvl < 2);
  const per = learn.length ? Math.ceil(rest.length / learn.length) : 0;
  // Provsimulering dagen före provet bara när allt på vald nivå är täckt. Annars fortsätter passen med det som är kvar.
  const left = coverage(passLvl()).left;
  const leftSkills = [...new Set(left.map((k) => k.slice(0, -1)))];
  return days.map((d) => {
    const li = learn.indexOf(d);
    if (d === TEST_DAY) return { d, kind: 'test' };
    if (li < 0) return leftSkills.length ? { d, kind: 'learn', skills: leftSkills, cover: true } : { d, kind: 'sim' };
    const sk = rest.slice(li * per, li * per + per);
    return { d, kind: sk.length ? 'learn' : 'mix', skills: sk.map((s) => s.id) };
  });
}
function dayLabel(d) {
  if (d === today()) return 'I dag';
  if (d === addDays(today(), 1)) return 'I morgon';
  return WD[new Date(d + 'T12:00:00').getDay()];
}
function skillTitle(ids) {
  const names = ids.map((k) => SKILL[k].name);
  if (!names.length) return 'Blandat och repetition';
  const t = names.length === 1 ? names[0] : names.slice(0, -1).join(', ') + ' och ' + names[names.length - 1];
  return t[0].toUpperCase() + t.slice(1);
}
function tasksForSkills(ids, exclude = []) {
  return TASKS.filter((t) => !allDup(t) && !exclude.includes(t.n) && t.parts.some((p) => ids.includes(p.k) && !p.dup && !isInt(p) && !partFull(p.id))).map((t) => t.n);
}

/* ================= Nivå och täckning =================
   Ett delmål är en typ på en nivå, t.ex. "Kvotregeln på C-nivå". Den valda nivån bestämmer vilka delmål som finns.
   Passen väljer så få uppgifter som möjligt som tillsammans täcker alla delmål som inte är klara (girig mängdtäckning):
   den uppgift som täcker flest nya delmål tas först. Då blir det inte fyra nästan likadana uppgifter i rad. */
const PASS_LVLS = [
  ['E', 'E', 'En uppgift per typ på E-nivå. Bra för att få grunderna säkra.'],
  ['C', 'C', 'En uppgift per typ på C-nivå, eller så nära C som typen har.'],
  ['A', 'A', 'Den svåraste nivån varje typ har. A där det finns, annars C.'],
  ['mix', 'Alla nivåer', 'Varje typ på varje nivå den finns på. Täcker hela kapitlet.']];
const LI = { E: 0, C: 1, A: 2 };
const countable = (p) => !p.dup && !isInt(p);
const partTop = (p) => p.pts.reduce((m, x) => Math.max(m, LI[x.lvl]), 0);
const partHas = (p, L) => p.pts.some((x) => LI[x.lvl] === L);
// Vilka nivåer varje typ har uppgifter på (räknat på deluppgiftens högsta poäng).
const TOPS = {};
PARTS.forEach((p) => { if (countable(p)) (TOPS[p.k] = TOPS[p.k] || new Set()).add(partTop(p)); });
const passLvl = () => (PASS_LVLS.some((x) => x[0] === S.set.passLvl) ? S.set.passLvl : 'mix');
const lvlName = (lvl) => (lvl === 'mix' ? 'alla nivåer' : lvl + '-nivå');
/* Nivåerna en typ ska övas på. Saknar typen den valda nivån tas den närmaste, uppåt vid lika. */
function targets(k, lvl) {
  const t = [...(TOPS[k] || [])].sort();
  if (!t.length) return [];
  if (lvl === 'mix') return t;
  if (lvl === 'A') return [t[t.length - 1]];
  const want = LI[lvl];
  return [t.slice().sort((a, b) => Math.abs(a - want) - Math.abs(b - want) || b - a)[0]];
}
// En deluppgift täcker delmålet (typ, nivå) om den har poäng på nivån och inte är lättare än den.
const covers = (p, k, L) => p.k === k && countable(p) && partTop(p) >= L && partHas(p, L);
function slotDone(k, L) { return PARTS.some((p) => covers(p, k, L) && partFull(p.id)); }
/* En uppgift passar nivån om ingen del är svårare än det typen ska övas på. */
function taskFits(t, lvl) {
  const parts = t.parts.filter(countable);
  return parts.length > 0 && parts.every((p) => { const tg = targets(p.k, lvl); return tg.length && partTop(p) <= Math.max(...tg); });
}
function taskSlots(t, lvl, skills) {
  const out = [];
  t.parts.forEach((p) => {
    if (!countable(p) || (skills && !skills.includes(p.k))) return;
    targets(p.k, lvl).forEach((L) => { if (covers(p, p.k, L)) out.push(p.k + L); });
  });
  return [...new Set(out)];
}
const slotOrder = (key) => { const s = SKILL[key.slice(0, -1)]; return s.g * 1000 + s.i * 10 + +key.slice(-1); };
/* Så få uppgifter som möjligt som täcker alla delmål som inte är klara. Sorteras i kartans ordning, lätt före svårt. */
function coverage(lvl, skills, exclude = []) {
  const ks = skills || SKILLS.map((s) => s.id);
  const all = [], left = new Set();
  ks.forEach((k) => targets(k, lvl).forEach((L) => { all.push(k + L); if (!slotDone(k, L)) left.add(k + L); }));
  const pool = TASKS.filter((t) => !allDup(t) && !exclude.includes(t.n) && taskFits(t, lvl))
    .map((t) => ({ n: t.n, slots: taskSlots(t, lvl, skills), min: taskMin(t), st: taskStatus(t) }))
    .filter((x) => x.slots.length);
  const plan = [], open = new Set(left);
  while (open.size) {
    let best = null, bv = 0;
    for (const x of pool) {
      if (plan.includes(x.n)) continue;
      const v = x.slots.filter((s) => open.has(s)).length;
      if (!v) continue;
      // Flest nya delmål vinner. Vid lika: kortast, sedan en som inte är påbörjad.
      if (!best || v > bv || (v === bv && (x.min < best.min || (x.min === best.min && x.st === 'new' && best.st !== 'new')))) { best = x; bv = v; }
    }
    if (!best) break;
    plan.push(best.n);
    best.slots.forEach((s) => open.delete(s));
  }
  const first = (n) => Math.min(...pool.find((x) => x.n === n).slots.filter((s) => left.has(s)).map(slotOrder));
  plan.sort((a, b) => first(a) - first(b));
  return { all, left: [...left], plan, unreach: [...open], min: plan.reduce((a, n) => a + taskMin(TASK[n]), 0) };
}
const PASS_MIN = 40;
function buildPass({ no = 1, seen = [], withDue = false } = {}) {
  const lvl = passLvl();
  const day = planDays()[0];
  const ids = [];
  let min = 0;
  const add = (n) => { if (!ids.includes(n)) { ids.push(n); min += taskMin(TASK[n]); } };
  if (withDue) [...new Set(dueParts().map((p) => p.task.n))].slice(0, 2).forEach(add);
  let plan = coverage(lvl, null, [...seen, ...ids]).plan;
  if (!plan.length && seen.length) plan = coverage(lvl, null, ids).plan;
  for (const n of plan) { if (min >= PASS_MIN - 5 && ids.length) break; add(n); }
  const skills = [...new Set(ids.flatMap((n) => taskSkills(TASK[n])))].sort((a, b) => SKILL[a].g - SKILL[b].g || SKILL[a].i - SKILL[b].i);
  return { date: today(), ids, skills, kind: no > 1 ? 'next' : day.kind, no, seen, lvl };
}
function makePass() {
  S.pass = buildPass({ withDue: true });
  save();
  return S.pass;
}
/* Nästa pass samma dag: fortsätter med de delmål som är kvar och hoppar över uppgifter från dagens tidigare pass. */
function makeNextPass() {
  const prev = S.pass && S.pass.date === today() ? S.pass : null;
  return buildPass({ no: ((prev && prev.no) || 1) + 1, seen: prev ? [...(prev.seen || []), ...prev.ids] : [] });
}
/* Byt nivå: bygg om det pass som gäller nu, med samma nummer. */
function rebuildPass() {
  const prev = S.pass && S.pass.date === today() ? S.pass : null;
  S.pass = buildPass({ no: (prev && prev.no) || 1, seen: (prev && prev.seen) || [], withDue: !prev || (prev.no || 1) === 1 });
  if (S.session && S.session.kind === 'pass') S.session = null;
  save();
}
/* Öva på en typ: täck typens nivåer och fyll på till minst tre uppgifter, olika källor omväxlande. */
function skillSet(k) {
  const lvl = passLvl();
  const fit = TASKS.filter((t) => !allDup(t) && taskFits(t, lvl) && taskSlots(t, lvl, [k]).length);
  const ids = coverage(lvl, [k]).plan;
  const rest = fit.filter((t) => !ids.includes(t.n) && taskStatus(t) !== 'ok');
  // Fyll på med uppgifter från en annan källa än den förra, så att det blir omväxling.
  while (ids.length < 3 && rest.length) {
    const last = ids.length ? srcOf(TASK[ids[ids.length - 1]]) : '';
    const i = Math.max(0, rest.findIndex((t) => srcOf(t) !== last));
    ids.push(rest.splice(i, 1)[0].n);
  }
  if (!ids.length) return fit.slice(0, 5).map((t) => t.n);
  return ids;
}
function lvlSeg(where) {
  const cur = passLvl();
  return `<div class="lvlpick"><span class="small muted">Svårighet</span><div class="seg" role="group" aria-label="Svårighet på passen">${PASS_LVLS.map(([v, t, d]) => `<button data-act="pass-lvl" data-v="${v}" data-where="${where}" aria-pressed="${cur === v}" title="${esc(d)}">${t}</button>`).join('')}</div></div>`;
}
function covLine(lvl) {
  const c = coverage(lvl);
  const done = c.all.length - c.left.length;
  // Räkna pass på samma sätt som buildPass delar upp planen.
  let passes = 0, m = PASS_MIN;
  c.plan.forEach((n) => { if (m >= PASS_MIN - 5) { passes++; m = 0; } m += taskMin(TASK[n]); });
  return `<div class="cov"><div class="bar"><i style="width:${c.all.length ? 100 * done / c.all.length : 0}%"></i></div>
    <span class="small muted">${PASS_LVLS.find((x) => x[0] === lvl)[2]} ${done} av ${c.all.length} delmål klara${c.plan.length ? `, ${c.plan.length} uppgifter kvar (ca ${passes} ${passes === 1 ? 'pass' : 'pass'})` : '. Allt är täckt!'}</span></div>`;
}
function passTitle(skills) {
  if (skills.length <= 3) return skillTitle(skills);
  const first = skills.slice(0, 2).map((k) => SKILL[k].name).join(', ');
  return `${first[0].toUpperCase() + first.slice(1)} och ${skills.length - 2} typer till`;
}
function passName(pass) { return pass && pass.no > 1 ? `Pass ${pass.no} i dag` : 'Dagens pass'; }
function passStats(pass) {
  const min = pass.ids.reduce((a, n) => a + taskMin(TASK[n]), 0);
  const pts = pass.ids.reduce((a, n) => { const s = lvlSum(TASK[n]); return a + s.E + s.C + s.A; }, 0);
  return `${pass.ids.length} uppgifter · ca ${min} min · ${pts} poäng`;
}
function nextPassCard(where) {
  const nx = makeNextPass();
  if (!nx.ids.length) return `<section class="card"><p class="eyebrow">Nästa pass</p><b>Allt på ${lvlName(passLvl())} är täckt</b><p class="small soft" style="margin:0">Välj en svårare nivå på I dag, gör ett prov för att se att det sitter, eller repetera det som kommer tillbaka.</p><div class="actions"><a class="btn primary" href="#/prov">Till provläget</a></div></section>`;
  return `<section class="card" style="gap:10px"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><p class="eyebrow">Nästa pass</p><span class="small muted">${passStats(nx)}</span></div>
    <h3 style="margin:0">${tx(passTitle(nx.skills))}</h3>
    <p class="small soft" style="margin:0">Fortsätter med det som är kvar på ${lvlName(nx.lvl)}, med så få uppgifter som möjligt. Ta gärna en paus innan.</p>
    <div class="chips">${nx.ids.map((n) => `<span class="chip">${tn(n)}</span>`).join('')}</div>
    <div class="actions"><button class="btn primary" data-act="next-pass">Starta nästa pass</button>${where === 'done' ? '<a class="btn" href="#/">Inte nu</a>' : ''}</div></section>`;
}
function currentPass() {
  if (!S.pass || S.pass.date !== today()) return makePass();
  // Ett sparat simuleringspass byts mot ett vanligt pass om det fortfarande finns typer kvar att täcka.
  if (S.pass.kind === 'sim' && planDays()[0].kind !== 'sim') return makePass();
  return S.pass;
}
function startSession(kind, title, ids, back) {
  if (!ids.length) { toast('Det finns inga uppgifter kvar här. Snyggt!'); return; }
  S.session = { kind, title, ids, back: back || '#/', started: Date.now() };
  save();
  if (kind === 'pass' && !(S.timer && S.timer.mode === 'pass' && S.timer.running)) startTimer('pass');
  go('#/u/' + ids[0]);
}

/* ================= Timer ================= */
const WORK = () => S.set.work * 60, BREAK = () => S.set.brk * 60;
function startTimer(mode, dur) {
  S.timer = { mode, phase: 'work', dur: dur || WORK(), elapsed: 0, startedAt: Date.now(), running: true, round: 1 };
  save(); tick();
}
function timerLeft() {
  const t = S.timer; if (!t) return 0;
  const el = t.elapsed + (t.running ? (Date.now() - t.startedAt) / 1000 : 0);
  return Math.max(0, t.dur - el);
}
function toggleTimer() {
  const t = S.timer;
  if (!t) { startTimer('pass'); return; }
  if (t.running) { t.elapsed += (Date.now() - t.startedAt) / 1000; t.running = false; }
  else { t.startedAt = Date.now(); t.running = true; }
  save(); tick();
}
function resetTimer() { S.timer = null; save(); tick(); }
const fmtTime = (sec) => { sec = Math.ceil(sec); const m = Math.floor(sec / 60), s = sec % 60; return (m >= 60 ? Math.floor(m / 60) + ':' + z2(m % 60) : m) + ':' + z2(s); };
function timerLabel() {
  const t = S.timer;
  if (!t) return 'Ingen timer igång';
  if (t.mode === 'exam') return 'Provtid' + (t.running ? '' : ' · pausad');
  if (t.phase === 'break') return 'Paus' + (t.running ? '' : ' · pausad');
  return 'Pass ' + t.round + ' · räkna' + (t.running ? '' : ' · pausad');
}
function tick() {
  const t = S.timer;
  if (t && t.running && timerLeft() <= 0) {
    if (t.mode === 'pass') {
      beep(t.phase === 'work' ? 2 : 3);
      if (t.phase === 'work') { t.phase = 'break'; t.dur = BREAK(); toast(`Bra jobbat! Ta ${S.set.brk} minuters paus.`); }
      else { t.phase = 'work'; t.dur = WORK(); t.round++; toast('Pausen är slut. Dags att räkna igen.'); }
      t.elapsed = 0; t.startedAt = Date.now();
    } else {
      t.running = false; t.elapsed = t.dur; beep(3);
      toast(t.mode === 'exam' ? 'Tiden är slut. Lämna in provet.' : 'Tiden är slut.');
    }
    save();
  }
  const left = timerLeft();
  $$('[data-timer]').forEach((el) => { el.textContent = t ? fmtTime(left) : fmtTime(WORK()); });
  $$('[data-timer-label]').forEach((el) => { el.textContent = timerLabel(); });
  $$('[data-timer-bar]').forEach((el) => { el.style.width = t ? (100 * (1 - left / t.dur)) + '%' : '0%'; });
  $$('[data-timer-btn]').forEach((el) => { el.textContent = !t ? `Starta ${S.set.work} min` : t.running ? 'Pausa' : 'Fortsätt'; });
  if (t && t.mode === 'exam') $$('[data-exam-left]').forEach((el) => { el.textContent = fmtTime(left); });
}
setInterval(tick, 1000);

/* ================= Figurer ================= */
function hermite(nodes, X, Y) {
  let d = `M${X(nodes[0][0]).toFixed(1)} ${Y(nodes[0][1]).toFixed(1)}`;
  for (let i = 0; i < nodes.length - 1; i++) {
    const [x0, y0, m0] = nodes[i], [x1, y1, m1] = nodes[i + 1], h = (x1 - x0) / 3;
    d += ` C${X(x0 + h).toFixed(1)} ${Y(y0 + m0 * h).toFixed(1)} ${X(x1 - h).toFixed(1)} ${Y(y1 - m1 * h).toFixed(1)} ${X(x1).toFixed(1)} ${Y(y1).toFixed(1)}`;
  }
  return d;
}
function plot({ x0, x1, y0, y1, s, curves, lines = [], labels = [], ox = 0, oy = 0 }) {
  const X = (x) => ox + (x - x0) * s, Y = (y) => oy + (y1 - y) * s;
  let g = '';
  for (let x = Math.ceil(x0 * 2) / 2; x <= x1; x += 0.5) g += `<line x1="${X(x)}" y1="${Y(y1)}" x2="${X(x)}" y2="${Y(y0)}" stroke="${Number.isInteger(x) ? '#9CC6E4' : '#D3E6F3'}" stroke-width="1"/>`;
  for (let y = Math.ceil(y0 * 2) / 2; y <= y1; y += 0.5) g += `<line x1="${X(x0)}" y1="${Y(y)}" x2="${X(x1)}" y2="${Y(y)}" stroke="${Number.isInteger(y) ? '#9CC6E4' : '#D3E6F3'}" stroke-width="1"/>`;
  g += `<line x1="${X(x0)}" y1="${Y(0)}" x2="${X(x1)}" y2="${Y(0)}" stroke="#111" stroke-width="1.6"/><path d="M${X(x1)} ${Y(0)} l-9 -4 v8z" fill="#111"/>`;
  g += `<line x1="${X(0)}" y1="${Y(y0)}" x2="${X(0)}" y2="${Y(y1)}" stroke="#111" stroke-width="1.6"/><path d="M${X(0)} ${Y(y1)} l-4 9 h8z" fill="#111"/>`;
  for (let x = Math.ceil(x0); x <= x1 - 0.5; x++) if (x) g += `<text x="${X(x)}" y="${Y(0) + 15}" font-size="12" text-anchor="middle" fill="#222">${x < 0 ? '−' + -x : x}</text>`;
  for (let y = Math.ceil(y0); y <= y1 - 0.5; y++) if (y) g += `<text x="${X(0) - 6}" y="${Y(y) + 4}" font-size="12" text-anchor="end" fill="#222">${y < 0 ? '−' + -y : y}</text>`;
  g += `<text x="${X(x1) - 6}" y="${Y(0) - 8}" font-size="15" font-style="italic" font-family="serif" fill="#111">x</text><text x="${X(0) + 8}" y="${Y(y1) + 14}" font-size="15" font-style="italic" font-family="serif" fill="#111">y</text>`;
  const clip = `clip${Math.round(ox)}`;
  g += `<clipPath id="${clip}"><rect x="${X(x0)}" y="${Y(y1)}" width="${(x1 - x0) * s}" height="${(y1 - y0) * s}"/></clipPath><g clip-path="url(#${clip})">`;
  lines.forEach(([a, b, xa, xb, c]) => { g += `<line x1="${X(xa)}" y1="${Y(a * xa + b)}" x2="${X(xb)}" y2="${Y(a * xb + b)}" stroke="${c}" stroke-width="2.2"/>`; });
  curves.forEach(([nodes, c]) => { g += `<path d="${hermite(nodes, X, Y)}" fill="none" stroke="${c}" stroke-width="2.6"/>`; });
  g += '</g>';
  labels.forEach(([x, y, t, c]) => { g += `<text x="${X(x)}" y="${Y(y)}" font-size="16" font-style="italic" font-family="serif" fill="${c}" paint-order="stroke" stroke="#F7F9FC" stroke-width="5">${t}</text>`; });
  return g;
}
const FIG = {
  f48: () => {
    const s = 58, x0 = -1.3, x1 = 5.6, y0 = -1.6, y1 = 4.4;
    const body = plot({ x0, x1, y0, y1, s,
      curves: [
        [[[-1.12, -1.6, 4.4], [-0.5, 0.55, 3.0], [0, 2, 2], [0.6, 2.85, 1.0], [1.5, 3.32, 0.28], [2.5, 3.56, 0.25], [3.5, 4.0, 0.55]], '#3B4FE0'],
        [[[-1.05, -1.6, 2.6], [-0.35, 0, 2.1], [0.4, 0.98, 0.85], [1.1, 1.2, 0], [2, 1, -0.5], [3, 0.55, -0.32], [3.8, 0.25, -0.4], [4.3, -0.4, -2.4], [4.55, -1.2, -4]], '#D32F2F']],
      labels: [[3.6, 3.55, 'y = g(x)', '#3B4FE0'], [3.7, -1.05, 'y = f(x)', '#D32F2F']] });
    return `<svg viewBox="0 0 ${(x1 - x0) * s} ${(y1 - y0) * s}" role="img" aria-label="Graferna till g och f. g går genom (0, 2) och f går genom (2, 1).">${body}</svg>`;
  },
  f51: () => {
    const s = 38, x0 = -1.3, x1 = 5.6, y0 = -1.4, y1 = 6.6, w = (x1 - x0) * s, gap = 26;
    const a = plot({ x0, x1, y0, y1, s,
      curves: [[[[-0.12, 6.6, -10], [0, 5, -7], [1, 1.6, 0], [2, 3, 2], [2.75, 3.8, 0], [3.5, 2.3, -4.2], [4, 0, -8], [4.18, -1.4, -9]], '#D32F2F']],
      lines: [[2, -1, -0.3, 3.9, '#3B4FE0']], labels: [[2.9, 4.1, 'y = p(x)', '#D32F2F']] });
    const b = plot({ x0, x1, y0, y1, s, ox: w + gap,
      curves: [[[[-0.75, 6.6, -6], [0, 3, -4], [1, 0, -2.2], [2, -1, -1 / 3], [2.7, -0.55, 1.5], [3.3, 0.2, 2.6], [4, 2, 3.2], [5, 6.2, 5]], '#D32F2F']],
      lines: [[-1 / 3, -1 / 3, -1.3, 5.6, '#3B4FE0']], labels: [[2.1, 4.1, 'y = q(x)', '#D32F2F']] });
    return `<svg viewBox="0 0 ${2 * w + gap} ${(y1 - y0) * s}" role="img" aria-label="Kurvorna p och q med tangenter i x = 2.">${a}${b}</svg>`;
  },
  /* Nationella prov */
  /* FIG-poster (klistras in i const FIG = { ... } i app.js) */
  np27: () => {
    // x-axeln i enheter av π: 1 ruta = π. Etiketterna 1, 2, … byts mot π, 2π, …
    const s = 40, x0 = -0.6, x1 = 7.7, y0 = -3.7, y1 = 4.6;
    const body = plot({ x0, x1, y0, y1, s,
      curves: [[[[0, 0, 0.9], [1, 0.58, 0], [2, 0, -1.35], [3, -1.8, -1.75], [3.7, -2.9, -1.1], [4.3, -3.3, 0], [5, -2.55, 1.9], [6, 0, 3.2], [7, 3.9, 4.2], [7.2, 4.6, 4.3]], '#D32F2F']],
      labels: [[3.1, 2.6, 'y = f(x)', '#D32F2F']] })
      .replace(/(text-anchor="middle" fill="#222">)(\d+)</g, (m, a, k) => `${a}${k === '1' ? '' : k}π<`);
    return `<svg viewBox="0 0 ${(x1 - x0) * s} ${(y1 - y0) * s}" role="img" aria-label="Grafen till f för x mellan 0 och 7π. f har nollställen i 0, 2π och 6π, ett maximum nära (π, 0,6) och ett minimum nära (4,3π, −3,3).">${body}</svg>`;
  },
  /* figs-C.js – figurer för NP 36 (n 90) och NP 41 (n 95).
   Originalfigurerna saknar rutnät och skala, så de ritas som skisser utan rutnät
   men i samma stil som plot(): svarta axlar med pilar, röd kurva, blå linje.
   Kurvorna räknas fram ur de exakta funktionerna. */

/* ---- Lägg in i const FIG = { ... } ---- */

  np36: () => {
    const x0 = -1, x1 = 8.2, y0 = -1.65, y1 = 2.75, sx = 46, sy = 62;
    const X = (x) => (x - x0) * sx, Y = (y) => (y1 - y) * sy;
    const path = (f, a, b) => { let d = ''; for (let i = 0; i <= 160; i++) { const x = a + (b - a) * i / 160; d += (i ? ' L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); } return d; };
    const k = (3 * Math.sqrt(3) - Math.PI) / 6, px = Math.PI / 3, py = Math.sqrt(3) / 2;
    let g = `<line x1="${X(x0)}" y1="${Y(0)}" x2="${X(x1)}" y2="${Y(0)}" stroke="#111" stroke-width="1.6"/><path d="M${X(x1)} ${Y(0)} l-9 -4 v8z" fill="#111"/>`;
    g += `<line x1="${X(0)}" y1="${Y(y0)}" x2="${X(0)}" y2="${Y(y1)}" stroke="#111" stroke-width="1.6"/><path d="M${X(0)} ${Y(y1)} l-4 9 h8z" fill="#111"/>`;
    g += `<text x="${X(x1) - 6}" y="${Y(0) - 8}" font-size="15" font-style="italic" font-family="serif" fill="#111">x</text><text x="${X(0) + 8}" y="${Y(y1) + 14}" font-size="15" font-style="italic" font-family="serif" fill="#111">y</text>`;
    g += `<path d="${path((x) => x / 2 + k, -1, 3.3)}" fill="none" stroke="#3B4FE0" stroke-width="2.2"/>`;
    g += `<path d="${path(Math.sin, -1, 7.75)}" fill="none" stroke="#D32F2F" stroke-width="2.6"/>`;
    g += `<circle cx="${X(px)}" cy="${Y(py)}" r="4.5" fill="#666" stroke="#111" stroke-width="1.2"/>`;
    g += `<text x="${X(px) - 14}" y="${Y(py) - 12}" font-size="16" font-style="italic" font-family="serif" fill="#111" paint-order="stroke" stroke="#F7F9FC" stroke-width="5">P</text>`;
    return `<svg viewBox="0 0 ${(x1 - x0) * sx} ${(y1 - y0) * sy}" role="img" aria-label="Kurvan y = sin x och en rät linje som tangerar kurvan i punkten P, strax före kurvans första topp.">${g}</svg>`;
  },
  np41: () => {
    const x0 = -1.35, x1 = 5.1, y0 = -0.45, y1 = 5.3, sx = 50, sy = 34;
    const X = (x) => (x - x0) * sx, Y = (y) => (y1 - y) * sy;
    const path = (f, a, b) => { let d = ''; for (let i = 0; i <= 160; i++) { const x = a + (b - a) * i / 160; d += (i ? ' L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); } return d; };
    const px = 4.11875;
    let g = `<line x1="${X(x0)}" y1="${Y(0)}" x2="${X(x1)}" y2="${Y(0)}" stroke="#111" stroke-width="1.6"/><path d="M${X(x1)} ${Y(0)} l-9 -4 v8z" fill="#111"/>`;
    g += `<line x1="${X(0)}" y1="${Y(y0)}" x2="${X(0)}" y2="${Y(y1)}" stroke="#111" stroke-width="1.6"/><path d="M${X(0)} ${Y(y1)} l-4 9 h8z" fill="#111"/>`;
    g += `<text x="${X(x1) - 6}" y="${Y(0) - 8}" font-size="15" font-style="italic" font-family="serif" fill="#111">x</text><text x="${X(0) + 8}" y="${Y(y1) + 14}" font-size="15" font-style="italic" font-family="serif" fill="#111">y</text>`;
    g += `<line x1="${X(-1.35)}" y1="${Y(3)}" x2="${X(4.95)}" y2="${Y(3)}" stroke="#3B4FE0" stroke-width="2.2"/>`;
    g += `<path d="${path((x) => x + 2 * Math.cos(x), -1.2, 4.85)}" fill="none" stroke="#D32F2F" stroke-width="2.6"/>`;
    g += `<circle cx="${X(px)}" cy="${Y(3)}" r="4.5" fill="#666" stroke="#111" stroke-width="1.2"/>`;
    g += `<text x="${X(px) + 2}" y="${Y(3) + 24}" font-size="16" font-style="italic" font-family="serif" fill="#111" paint-order="stroke" stroke="#F7F9FC" stroke-width="5">P</text>`;
    return `<svg viewBox="0 0 ${(x1 - x0) * sx} ${(y1 - y0) * sy}" role="img" aria-label="Kurvan y = x + 2 cos x och den vågräta linjen y = 3. De skär varandra i punkten P till höger om kurvans lokala minimum.">${g}</svg>`;
  },
  /* Figurer för extrahäftet: Extra 4 (n 115), 10 (n 121), 14 (n 125) och 15 (n 126). Extra 5 återanvänder 'np45'. */
  x4: () => `<svg viewBox="0 0 320 230" role="img" aria-label="En kon med spetsen nedåt. Basradien är 2 m och höjden 10 m. Vatten fyller konens nedre del.">
<rect width="320" height="230" fill="#fff"/>
<path d="M123 150 L150 205 L177 150 Z" fill="#9CC6E4"/>
<ellipse cx="150" cy="150" rx="27" ry="5" fill="#BFDDF0" stroke="#3B4FE0" stroke-width="1.4"/>
<ellipse cx="150" cy="40" rx="80" ry="12" fill="none" stroke="#111" stroke-width="2"/>
<line x1="70" y1="40" x2="150" y2="205" stroke="#111" stroke-width="2"/><line x1="230" y1="40" x2="150" y2="205" stroke="#111" stroke-width="2"/>
<line x1="150" y1="40" x2="230" y2="40" stroke="#111" stroke-width="1.3" stroke-dasharray="5 3"/>
<text x="190" y="60" font-size="14" text-anchor="middle" fill="#111">2 m</text>
<line x1="260" y1="40" x2="260" y2="205" stroke="#111" stroke-width="1.3"/><path d="M260 40 l-4 9 h8z M260 205 l-4 -9 h8z" fill="#111"/>
<text x="268" y="127" font-size="14" fill="#111">10 m</text>
<line x1="40" y1="150" x2="40" y2="205" stroke="#111" stroke-width="1.3"/><path d="M40 150 l-4 8 h8z M40 205 l-4 -8 h8z" fill="#111"/>
<line x1="34" y1="205" x2="150" y2="205" stroke="#555" stroke-dasharray="4 3"/><line x1="34" y1="150" x2="123" y2="150" stroke="#555" stroke-dasharray="4 3"/>
<text x="18" y="183" font-size="16" font-style="italic" font-family="serif" fill="#111">h</text>
</svg>`,
  x10: () => `<svg viewBox="0 0 400 200" role="img" aria-label="Ett rätblock. Toppytan har arean 20 kvadratcentimeter och den högra sidoytan har arean 10 kvadratcentimeter. De två ytorna har en kant gemensam.">
<rect width="400" height="200" fill="#fff"/>
<path d="M40 70 L210 70 L290 30 L120 30 Z" fill="#DCE8F5" stroke="#111" stroke-width="2"/>
<path d="M210 70 L290 30 L290 130 L210 170 Z" fill="#EEF3F8" stroke="#111" stroke-width="2"/>
<path d="M40 70 L210 70 L210 170 L40 170 Z" fill="none" stroke="#111" stroke-width="2"/>
<path d="M40 170 L120 130 L290 130 M120 130 L120 30" fill="none" stroke="#555" stroke-width="1.3" stroke-dasharray="6 4"/>
<line x1="210" y1="70" x2="290" y2="30" stroke="#D32F2F" stroke-width="3.5"/>
<text x="165" y="56" font-size="15" text-anchor="middle" fill="#111">20 cm²</text>
<text x="250" y="108" font-size="15" text-anchor="middle" fill="#111">10 cm²</text>
<text x="296" y="56" font-size="13" fill="#D32F2F">gemensam kant</text>
</svg>`,
  x14: () => `<svg viewBox="0 0 320 250" role="img" aria-label="En kon med spetsen uppåt, höjd 10 cm och bottenradie 3 cm. Sand ligger platt i konens nedre del upp till höjden h. Sand rinner in genom spetsen.">
<rect width="320" height="250" fill="#fff"/>
<path d="M98 158 L202 158 L225 220 L75 220 Z" fill="#C9A86A"/>
<ellipse cx="150" cy="158" rx="52" ry="7" fill="#E2C893" stroke="#8A6A2E" stroke-width="1.3"/>
<line x1="150" y1="20" x2="75" y2="220" stroke="#111" stroke-width="2"/><line x1="150" y1="20" x2="225" y2="220" stroke="#111" stroke-width="2"/>
<ellipse cx="150" cy="220" rx="75" ry="11" fill="none" stroke="#111" stroke-width="2"/>
<line x1="150" y1="2" x2="150" y2="14" stroke="#111" stroke-width="1.4"/><path d="M150 20 l-4 -8 h8z" fill="#111"/>
<line x1="150" y1="220" x2="225" y2="220" stroke="#111" stroke-width="1.2" stroke-dasharray="5 3"/>
<text x="188" y="240" font-size="14" text-anchor="middle" fill="#111">3 cm</text>
<line x1="262" y1="20" x2="262" y2="220" stroke="#111" stroke-width="1.3"/><path d="M262 20 l-4 9 h8z M262 220 l-4 -9 h8z" fill="#111"/>
<line x1="150" y1="20" x2="268" y2="20" stroke="#555" stroke-dasharray="4 3"/>
<text x="270" y="124" font-size="14" fill="#111">10 cm</text>
<line x1="40" y1="158" x2="40" y2="220" stroke="#111" stroke-width="1.3"/><path d="M40 158 l-4 8 h8z M40 220 l-4 -8 h8z" fill="#111"/>
<line x1="34" y1="158" x2="98" y2="158" stroke="#555" stroke-dasharray="4 3"/><line x1="34" y1="220" x2="75" y2="220" stroke="#555" stroke-dasharray="4 3"/>
<text x="18" y="194" font-size="16" font-style="italic" font-family="serif" fill="#111">h</text>
</svg>`,
  x15: () => `<svg viewBox="0 0 340 280" role="img" aria-label="En kub med sidan s. En pyramid står på kubens botten med spetsen mitt på kubens ovansida. Pyramidens bottenhörn ligger på kubens bottenkanter, på avståndet a från kubens hörn.">
<rect width="340" height="280" fill="#fff"/>
<path d="M40 100 L200 100 L280 50 L120 50 Z M40 100 L40 250 L200 250 L200 100 M200 250 L280 200 L280 50" fill="none" stroke="#111" stroke-width="2"/>
<path d="M40 250 L120 200 L280 200 M120 200 L120 50" fill="none" stroke="#555" stroke-width="1.3" stroke-dasharray="6 4"/>
<path d="M140 250 L248 220 L180 200 L72 230 Z" fill="#C7CBD1" fill-opacity=".75" stroke="#555" stroke-width="1.3"/>
<g stroke="#555" stroke-width="1.3"><line x1="160" y1="75" x2="140" y2="250"/><line x1="160" y1="75" x2="248" y2="220"/><line x1="160" y1="75" x2="72" y2="230"/><line x1="160" y1="75" x2="180" y2="200" stroke-dasharray="5 3"/></g>
<circle cx="160" cy="75" r="3" fill="#111"/>
<line x1="144" y1="262" x2="196" y2="262" stroke="#111" stroke-width="1.3"/><path d="M140 262 l8 -4 v8z M200 262 l-8 -4 v8z" fill="#111"/>
<text x="170" y="278" font-size="16" font-style="italic" font-family="serif" text-anchor="middle" fill="#111">a</text>
<line x1="305" y1="50" x2="305" y2="200" stroke="#111" stroke-width="1.3"/><path d="M305 50 l-4 9 h8z M305 200 l-4 -9 h8z" fill="#111"/>
<text x="313" y="130" font-size="16" font-style="italic" font-family="serif" fill="#111">s</text>
</svg>`,
  /* FIG-poster för NP 45, 46, 50, 55, 56 och 57 (n 99, 100, 104, 109, 110, 111).
   NP 52 (n 106) återanvänder befintliga 'f51'. NP 49 och 51 har bara dekorativa bilder (foto, ballonger) och får ingen figur. */

  np45: () => {
    const s = 70, x0 = -0.5, x1 = 5.9, y0 = -0.5, y1 = 3.5;
    const body = plot({ x0, x1, y0, y1, s,
      curves: [[[[-0.4, 3.049, -0.196], [0, 2.957, -0.265], [0.5, 2.8, -0.366], [1, 2.591, -0.465], [1.5, 2.34, -0.53], [2, 2.071, -0.536], [2.5, 1.815, -0.479], [3, 1.598, -0.384], [3.5, 1.432, -0.281], [4, 1.315, -0.193], [4.5, 1.235, -0.127], [5, 1.184, -0.081], [5.5, 1.152, -0.051]], '#D32F2F']],
      labels: [[3.3, 2.0, 'y = h(x)', '#D32F2F'], [5.35, -0.35, 'km', '#222'], [0.12, 3.05, 'km', '#222']] });
    return `<svg viewBox="0 0 ${(x1 - x0) * s} ${(y1 - y0) * s}" role="img" aria-label="Backens profil y = h(x). Kurvan börjar på knappt 3 km höjd vid x = 0 och planar ut mot drygt 1 km.">${body}</svg>`;
  },
  np46: () => {
    const ax = 180, top = 45, apex = 225, R = 140, wy = 145, wr = R * (apex - wy) / (apex - top);
    return `<svg viewBox="0 0 360 250" role="img" aria-label="En kon med spetsen nedåt. Vinkeln mellan konens axel och sida är 38 grader. Det finns vatten i konens nedre del.">
<rect width="360" height="250" fill="#fff"/>
<line x1="20" y1="${top}" x2="340" y2="${top}" stroke="#555" stroke-width="1.2" stroke-dasharray="8 5"/>
<line x1="${ax}" y1="12" x2="${ax}" y2="245" stroke="#555" stroke-width="1.2" stroke-dasharray="10 4 2 4"/>
<path d="M${ax - wr} ${wy} L${ax} ${apex} L${ax + wr} ${wy} Z" fill="#9CC6E4"/>
<ellipse cx="${ax}" cy="${wy}" rx="${wr}" ry="8" fill="#BFDDF0" stroke="#3B4FE0" stroke-width="1.6"/>
<ellipse cx="${ax}" cy="${top}" rx="${R}" ry="17" fill="none" stroke="#111" stroke-width="2"/>
<line x1="${ax - R}" y1="${top}" x2="${ax}" y2="${apex}" stroke="#111" stroke-width="2"/>
<line x1="${ax + R}" y1="${top}" x2="${ax}" y2="${apex}" stroke="#111" stroke-width="2"/>
<path d="M${ax} ${apex - 50} A50 50 0 0 0 ${(ax - 50 * Math.sin(38 * Math.PI / 180)).toFixed(1)} ${(apex - 50 * Math.cos(38 * Math.PI / 180)).toFixed(1)}" fill="none" stroke="#111" stroke-width="1.4"/>
<text x="${ax - 30}" y="${apex - 58}" font-size="14" fill="#111">38°</text>
</svg>`;
  },
  np50: () => {
    const T = 42, q = T + 68, p = T + 150, ball = T + 128;
    let spring = `M110 ${T}`;
    for (let i = 0; i < 8; i++) spring += ` L${i % 2 ? 100 : 120} ${T + 12 + i * 12}`;
    spring += ` L110 ${ball - 12}`;
    const arrow = (x, y1, y2) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2 - 6}" stroke="#111" stroke-width="1.4"/><path d="M${x} ${y2} l-4 -9 h8z" fill="#111"/><path d="M${x} ${y1} l-4 9 h8z" fill="#111"/>`;
    return `<svg viewBox="0 0 380 ${p + 30}" role="img" aria-label="En kula i en fjäder under ett tak. Vändläge Q ligger 0,25 m under taket och vändläge P 0,55 m under taket. d är kulans avstånd från taket.">
<rect width="380" height="${p + 30}" fill="#fff"/>
<rect x="20" y="20" width="300" height="${T - 20}" fill="#D0D4DA" stroke="#555" stroke-width="1.2"/>
<text x="170" y="36" font-size="14" text-anchor="middle" fill="#111">Tak</text>
<path d="${spring}" fill="none" stroke="#555" stroke-width="2"/>
<circle cx="110" cy="${ball}" r="12" fill="#BDBDBD" stroke="#555" stroke-width="1.6"/>
<line x1="25" y1="${ball}" x2="98" y2="${ball}" stroke="#555" stroke-width="1.2" stroke-dasharray="6 4"/>
${arrow(55, T, ball)}<text x="40" y="${(T + ball) / 2 + 5}" font-size="16" font-style="italic" font-family="serif" fill="#111">d</text>
<line x1="150" y1="${q}" x2="250" y2="${q}" stroke="#555" stroke-width="1.2" stroke-dasharray="6 4"/>
<text x="150" y="${q - 6}" font-size="13" fill="#111">Vändläge <tspan font-style="italic">Q</tspan></text>
${arrow(232, T, q)}<text x="240" y="${(T + q) / 2 + 5}" font-size="13" fill="#111">0,25</text>
<line x1="180" y1="${p}" x2="300" y2="${p}" stroke="#555" stroke-width="1.2" stroke-dasharray="6 4"/>
<text x="180" y="${p - 6}" font-size="13" fill="#111">Vändläge <tspan font-style="italic">P</tspan></text>
${arrow(292, T, p)}<text x="300" y="${(T + p) / 2 + 20}" font-size="13" fill="#111">0,55</text>
<text x="300" y="${T + 18}" font-size="13" fill="#111">(m)</text>
</svg>`;
  },
  np55: () => {
    const cx = 180, cy = 140, r = 100, wy = 190, hw = Math.sqrt(r * r - (wy - cy) ** 2).toFixed(1);
    return `<svg viewBox="0 0 360 260" role="img" aria-label="Ett klot med radien 5,0 dm och en öppning upptill. Vatten rinner in uppifrån. Vattendjupet h mäts från botten.">
<rect width="360" height="260" fill="#fff"/>
<path d="M${cx - hw} ${wy} A${r} ${r} 0 0 0 ${cx + +hw} ${wy} Z" fill="#9CC6E4"/>
<ellipse cx="${cx}" cy="${wy}" rx="${hw}" ry="9" fill="#BFDDF0" stroke="#3B4FE0" stroke-width="1.4"/>
<path d="M200 42.0 A${r} ${r} 0 1 1 160 42.0" fill="none" stroke="#111" stroke-width="2"/>
<path d="M120 12 H176 Q186 12 186 22 V30" fill="none" stroke="#777" stroke-width="8"/>
<line x1="${cx + 6}" y1="34" x2="${cx + 6}" y2="${wy}" stroke="#3B4FE0" stroke-width="2"/>
<line x1="270" y1="${cy + r}" x2="300" y2="${cy + r}" stroke="#555" stroke-width="1"/>
<line x1="${cx + +hw}" y1="${wy}" x2="300" y2="${wy}" stroke="#555" stroke-width="1" stroke-dasharray="4 3"/>
<line x1="292" y1="${wy + 6}" x2="292" y2="${cy + r - 6}" stroke="#111" stroke-width="1.4"/>
<path d="M292 ${wy} l-4 8 h8z M292 ${cy + r} l-4 -8 h8z" fill="#111"/>
<text x="302" y="${(wy + cy + r) / 2 + 5}" font-size="16" font-style="italic" font-family="serif" fill="#111">h</text>
</svg>`;
  },
  np56: () => {
    const W = 36, panel = (ox, ang, n) => {
      const cx = ox + 110, cy = 200, wx = cx + (cy - W - 12) * Math.tan(ang);
      let g = `<rect x="${ox + 10}" y="${W}" width="230" height="12" fill="#D0D4DA" stroke="#555" stroke-width="1.2"/>`;
      g += `<text x="${ox + 40}" y="${W + 10}" font-size="12" fill="#111">Vägg</text>`;
      g += `<circle cx="${cx}" cy="${cy}" r="40" fill="#C7CBD1" stroke="#555" stroke-width="1.4"/>`;
      g += `<line x1="${ox + 30}" y1="${W + 12}" x2="${ox + 30}" y2="${cy}" stroke="#111" stroke-width="1.3"/><path d="M${ox + 30} ${W + 12} l-4 9 h8z M${ox + 30} ${cy} l-4 -9 h8z" fill="#111"/>`;
      g += `<line x1="${ox + 30}" y1="${cy}" x2="${cx}" y2="${cy}" stroke="#111" stroke-width="1.3"/>`;
      g += `<text x="${ox + 14}" y="${(W + cy) / 2 + 5}" font-size="16" font-style="italic" font-family="serif" fill="#111">L</text>`;
      g += `<rect x="${cx + 8}" y="${W + 12}" width="9" height="9" fill="none" stroke="#111" stroke-width="1"/>`;
      if (!ang) {
        g += `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${W + 12}" stroke="#D32F2F" stroke-width="2"/>`;
      } else {
        g += `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${W + 12}" stroke="#555" stroke-width="1.2" stroke-dasharray="6 4"/>`;
        g += `<line x1="${cx}" y1="${cy}" x2="${wx.toFixed(1)}" y2="${W + 12}" stroke="#D32F2F" stroke-width="2"/>`;
        const ar = 60, ex = cx + ar * Math.sin(ang), ey = cy - ar * Math.cos(ang);
        g += `<path d="M${cx} ${cy - ar} A${ar} ${ar} 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="#111" stroke-width="1.2"/>`;
        g += `<text x="${cx + 8}" y="${cy - ar - 6}" font-size="16" font-style="italic" font-family="serif" fill="#111">v</text>`;
        g += `<line x1="${cx}" y1="${W - 10}" x2="${wx.toFixed(1)}" y2="${W - 10}" stroke="#111" stroke-width="1.2"/><line x1="${cx}" y1="${W - 15}" x2="${cx}" y2="${W - 5}" stroke="#111"/><line x1="${wx.toFixed(1)}" y1="${W - 15}" x2="${wx.toFixed(1)}" y2="${W - 5}" stroke="#111"/>`;
        g += `<text x="${((cx + wx) / 2).toFixed(1)}" y="${W - 15}" font-size="16" font-style="italic" font-family="serif" text-anchor="middle" fill="#111">x</text>`;
        g += `<path d="M${cx + 48} ${cy - 10} A50 50 0 0 1 ${cx + 30} ${cy + 40}" fill="none" stroke="#555" stroke-width="1.6"/><path d="M${cx + 26} ${cy + 45} l2 -10 l7 6z" fill="#555"/>`;
      }
      g += `<circle cx="${ang ? wx.toFixed(1) : cx}" cy="${W + 12}" r="4" fill="#D32F2F"/>`;
      g += `<circle cx="${cx}" cy="${cy}" r="3" fill="#111"/>`;
      g += `<text x="${ox + 10}" y="262" font-size="13" font-weight="bold" fill="#111">${n}</text>`;
      return g;
    };
    return `<svg viewBox="0 0 520 270" role="img" aria-label="Figur 1: laserstrålen träffar väggen vinkelrätt, avståndet till väggen är L. Figur 2: skivan har roterat vinkeln v och ljuspunkten har flyttat sträckan x åt höger längs väggen.">
<rect width="520" height="270" fill="#fff"/>${panel(0, 0, 'Figur 1')}${panel(270, 0.36, 'Figur 2')}</svg>`;
  },
  np57: () => {
    const s = 40, x0 = -4.6, x1 = 4.8, y0 = -2.5, y1 = 6.6;
    const body = plot({ x0, x1, y0, y1, s,
      curves: [[[[-4.6, 2.33, -0.05], [-4, 2.25, -0.35], [-3, 1.55, -0.65], [-2, 0.95, -0.45], [-1.2, 0.72, 0], [-0.5, 0.95, 0.65], [0, 1.45, 1.3], [1, 3.0, 1.9], [2, 4.55, 1.25], [3, 5.35, 0.45], [3.65, 5.5, 0], [4.2, 5.4, -0.45], [4.6, 5.1, -1.0]], '#D32F2F']],
      labels: [[2.1, 4.25, 'y = f(x)', '#D32F2F']] });
    return `<svg viewBox="0 0 ${(x1 - x0) * s} ${(y1 - y0) * s}" role="img" aria-label="Grafen till f. Den har ett minimum nära (−1,2; 0,7), går genom (0; 1,4) och (1, 3) och har ett maximum nära (3,6; 5,5).">${body}</svg>`;
  }
};
const FIGTEXT = {
  x4: 'En kon med spetsen nedåt. Basradien är 2 m och höjden 10 m. Vattnet fyller konens nedre del upp till höjden h.',
  x10: 'Ett rätblock. Toppytan har arean 20 cm² och den högra sidoytan har arean 10 cm². De två ytorna delar en kant.',
  x14: 'Den undre konen i timglaset, med spetsen uppåt. Höjden är 10 cm och bottenradien 3 cm. Sanden ligger platt i botten upp till höjden h, och ny sand rinner in genom spetsen.',
  x15: 'En kub med sidan s. En pyramid med kvadratisk bas står på kubens botten med spetsen mitt på kubens ovansida. Pyramidens fyra bottenhörn ligger på kubens fyra bottenkanter, på avståndet a från kubens hörn (vridet åt samma håll runt om).',
  f48: 'Figuren visar graferna till f och g. Ungefärliga avläsningar: g(0) = 2 och lutningen g′(0) = 2. f(2) = 1 och lutningen f′(2) = −0,5.',
  f51: 'Figuren visar p och q med tangenter i x = 2. p(2) = 3 och tangenten till p går genom (0, −1) och (2, 3). q(2) = −1 och tangenten till q går genom (−1, 0) och (2, −1).',
  np27: 'Figuren visar grafen till f. x-axeln är graderad i π (π, 2π, … 7π). f(0) = 0. Grafen ligger ovanför x-axeln mellan 0 och 2π med ett lågt maximum, ungefär 0,6, vid x = π. Mellan 2π och 6π ligger den under x-axeln med ett djupt minimum, ungefär −3,3, nära x = 4,3π. Efter 6π stiger den brant och är ungefär 3,9 vid x = 7π.',
  np36: 'Figuren är en skiss utan skala. Den visar kurvan y = sin x och en rät linje med positiv lutning som tangerar kurvan i punkten P. P ligger i första kvadranten, strax före kurvans första topp.',
  np41: 'Figuren är en skiss utan skala. Den visar kurvan y = x + 2cos x, som först har en topp och sedan en dal, och den vågräta linjen y = 3. Kurvan skär linjen i punkten P till höger om dalen, där kurvan är växande.',
  np45: 'Grafen visar backens profil y = h(x), med x och y i km. Vid x = 0 är höjden knappt 3 km. Kurvan sjunker brantast kring x = 2 och planar sedan ut mot drygt 1 km.',
  np46: 'En kon med spetsen nedåt och konens axel lodrät. Vinkeln mellan axeln och konens sida är 38°. Vattnet fyller konens nedre del upp till höjden h.',
  np50: 'En kula hänger i en fjäder under ett tak. Vändläge Q ligger 0,25 m under taket och vändläge P ligger 0,55 m under taket. d är kulans avstånd från taket.',
  np55: 'Ett klot med radien 5,0 dm och en liten öppning upptill. Vatten rinner in uppifrån och vattendjupet h mäts från klotets botten.',
  np56: 'Figur 1: skivans mittpunkt ligger på avståndet L från väggen och laserstrålen träffar väggen vinkelrätt. Figur 2: skivan har roterat vinkeln v, och ljuspunkten har flyttat sträckan x åt höger. Strålen, den streckade normalen och väggen bildar en rätvinklig triangel med kateterna L och x.',
  np57: 'Grafen till f. Ungefärliga avläsningar: f har ett minimum nära (−1,2; 0,7), f(0) ≈ 1,4, f(1) = 3 och lutningen där är ungefär 2, f(2) ≈ 4,6, och ett maximum nära (3,6; 5,5).'
};

/* ================= Ramverk och navigering ================= */
const ICON = {
  idag: '<path d="M3 18 Q8 6 12 12 T21 8"/><circle cx="12" cy="12" r="1.6"/>',
  karta: '<circle cx="5" cy="6" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M6.5 7.5 10.5 10.5M13.5 10.5 17.5 7.5M13.5 13.5 17.5 16.5"/>',
  lista: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  prov: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
  blad: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
  mer: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  inst: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.4M12 17h.01"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>'
};
const icon = (k, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const LOGO = '<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path d="M3 24 Q14 0 25 24" fill="none" style="stroke:var(--blue)" stroke-width="2.4" stroke-linecap="round"/><path d="M5 12 H23" style="stroke:var(--orange)" stroke-width="2.4" stroke-linecap="round"/><path d="M28 3 L26 9" style="stroke:var(--text)" stroke-width="2.2" stroke-linecap="round"/></svg>';
// Versionen syns i menyn och i inställningarna. Höj den och VERSION i sw.js när du laddar upp ändringar.
const APP_VERSION = 17;
const NAV = [['#/', 'idag', 'I dag'], ['#/karta', 'karta', 'Karta'], ['#/uppgifter', 'lista', 'Uppgifter'], ['#/quiz', 'quiz', 'Quiz'], ['#/prov', 'prov', 'Provläge'], ['#/formelblad', 'blad', 'Formelblad', 'hide-m'], ['#/installningar', 'inst', 'Inställningar']];

function go(h) { if (location.hash === h) route(); else location.hash = h; }
function shell(active, inner) {
  const st = streak();
  return `<div class="app ${S.set.navMini ? 'mini' : ''}">
  <nav class="nav" aria-label="Huvudmeny">
    <a class="brand" href="#/" title="Derivera mera">${LOGO}<span>Derivera mera</span></a>
    ${NAV.map(([h, ic, t, cl]) => `<a class="item ${cl || ''}" href="${h}" title="${t}" ${active === h ? 'aria-current="page"' : ''}>${icon(ic)}<span class="lbl">${t}</span></a>`).join('')}
    <div class="foot">
      <span class="small muted">Prov</span>
      <b class="h" style="font-size:17px">${esc(TEST.label.replace(' kl ', ', '))}</b>
      ${st ? `<span class="small soft">${st} ${st === 1 ? 'dag' : 'dagar'} i rad</span>` : '<span class="small muted">Plugga i dag så börjar din streak.</span>'}
    </div>
    <div class="navbot"><span class="ver">Version ${APP_VERSION}</span>
      <button class="navtoggle" data-act="nav-mini" aria-label="${S.set.navMini ? 'Visa hela menyn' : 'Minimera menyn'}" title="${S.set.navMini ? 'Visa hela menyn' : 'Minimera menyn'}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button></div>
  </nav>
  <main class="main ${inner.includes('class="tlayout"') ? 'split' : ''}" id="main">${inner}</main>
</div>`;
}
// back: utelämnad = vanlig tillbaka-länk, false = ingen, sträng = egen länk.
function backLink(back) {
  if (typeof back === 'string') return back;
  return `<a class="backlink" href="#/" data-act="nav-back">← Tillbaka</a>`;
}
function render(active, inner, after, back) {
  if (back !== false && !inner.includes('data-act="back"')) {
    const link = backLink(back);
    const i = inner.indexOf('<div class="tcol">');
    inner = i >= 0 ? inner.slice(0, i + 18) + link + inner.slice(i + 18) : inner.replace(/^(\s*<div[^>]*>)/, '$1' + link);
  }
  // På stor skärm scrollar uppgiften och verktygen i egna kolumner. Behåll verktygens läge mellan uppgifter,
  // och uppgiftens läge när samma vy ritas om.
  const oldCol = $('.main.split .tcol'), oldTools = $('.main.split .tools');
  const colTop = oldCol ? oldCol.scrollTop : 0, toolsTop = oldTools ? oldTools.scrollTop : 0;
  document.getElementById('root').innerHTML = shell(active, inner);
  if (!keepScroll) window.scrollTo(0, 0);
  const newTools = $('.main.split .tools'); if (newTools) newTools.scrollTop = toolsTop;
  if (keepScroll) { const c = $('.main.split .tcol'); if (c) c.scrollTop = colTop; }
  keepScroll = false;
  tick();
  if (after) after();
}
let keepScroll = false;

// Enkel historik inne i appen, så att Tillbaka går dit man kom ifrån.
const navStack = [];
function route() {
  applyTheme();
  const h = location.hash || '#/';
  if (navStack.length > 1 && navStack[navStack.length - 2] === h) navStack.pop();
  else if (navStack[navStack.length - 1] !== h) navStack.push(h);
  const m = h.match(/^#\/u\/(\d+)/);
  if (m && TASK[+m[1]]) return viewTask(+m[1]);
  if (h.startsWith('#/karta')) return viewMap();
  if (h.startsWith('#/uppgifter')) return viewList();
  if (h === '#/prov/kor') return viewExamRun();
  if (h === '#/prov/resultat') return viewExamResult();
  if (h === '#/prov/utskrift') return viewPrint();
  if (h.startsWith('#/prov')) return viewExamSetup();
  if (h.startsWith('#/formelblad')) return viewSheet();
  if (h.startsWith('#/quiz')) return viewQuiz();
  if (h.startsWith('#/mer') || h.startsWith('#/installningar')) return viewSettings();
  if (h.startsWith('#/klart')) return viewDone();
  return viewHome();
}
window.addEventListener('hashchange', route);

/* ================= I dag ================= */
function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'God natt!' : h < 10 ? 'God morgon!' : h < 18 ? 'Hej!' : 'God kväll!';
}
function countdown() {
  const ms = new Date(TEST.at) - Date.now();
  if (ms <= 0) return null;
  const d = Math.floor(ms / 864e5), hr = Math.floor((ms % 864e5) / 36e5), mi = Math.floor((ms % 36e5) / 6e4);
  if (d >= 1) return `${d} ${d === 1 ? 'dag' : 'dagar'} ${hr} h till provet`;
  return `${hr} h ${mi} min till provet`;
}
function heroSvg() {
  // Färgerna kommer från temat (--sky1, --m1 osv. i style.css).
  return `<svg class="bg" viewBox="0 0 1120 300" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>
  <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--mist);stop-opacity:0"/><stop offset=".7" style="stop-color:var(--mist);stop-opacity:.85"/><stop offset="1" style="stop-color:var(--mist)"/></linearGradient>
  <linearGradient id="haze" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--haze);stop-opacity:0"/><stop offset=".5" style="stop-color:var(--haze);stop-opacity:.18"/><stop offset="1" style="stop-color:var(--haze);stop-opacity:0"/></linearGradient>
  <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" style="stop-color:var(--orange);stop-opacity:.35"/><stop offset="1" style="stop-color:var(--orange);stop-opacity:0"/></radialGradient></defs>
  <rect width="1120" height="300" fill="url(#sky)"/>
  <g style="fill:var(--star)"><circle cx="200" cy="70" r="1.2" opacity=".6"/><circle cx="340" cy="40" r="1" opacity=".5"/><circle cx="620" cy="55" r="1.1" opacity=".5"/><circle cx="1060" cy="35" r="1" opacity=".5"/></g>
  <path d="M0 196 L120 160 L230 182 L380 128 L520 178 L640 150 L720 172 L860 192 L1000 178 L1120 188 V300 H0Z" style="fill:var(--m1)"/>
  <rect y="160" width="1120" height="40" fill="url(#haze)"/>
  <path d="M0 232 L160 200 L300 222 L450 190 L620 216 L780 194 L940 212 L1120 192 V300 H0Z" style="fill:var(--m2)"/>
  <path d="M0 262 L220 242 L480 256 L760 238 L1120 252 V300 H0Z" style="fill:var(--m3)"/>
  <rect y="150" width="1120" height="150" fill="url(#mist)"/>
  <circle cx="880" cy="92" r="70" fill="url(#glow)"/>
  <path d="M690 300 C790 300 810 92 880 92 C950 92 970 300 1070 300" fill="none" style="stroke:var(--blue)" stroke-width="3" stroke-linecap="round" opacity=".95"/>
  <path d="M790 92 H970" style="stroke:var(--orange)" stroke-width="2" stroke-dasharray="6 6"/><circle cx="880" cy="92" r="6" style="fill:var(--orange)"/>
  </svg>`;
}
function viewHome() {
  const now = new Date();
  const cd = countdown();
  const tot = totals((p) => !p.dup && !isInt(p));
  const anyGraded = PARTS.some((p) => graded(p.id));
  const pass = currentPass();
  const sess = S.session && S.session.kind === 'pass' && S.session.started && isoDate(new Date(S.session.started)) === today() ? S.session : null;
  const passDone = pass.ids.filter((n) => taskStatus(TASK[n]) === 'ok').length;
  const plan = planDays();
  const due = [...new Set(dueParts().map((p) => p.task.n))];
  const weak = SKILLS.map((s) => ({ s, i: skillInfo(s.id) })).filter((x) => x.i.tried && x.i.lvl < 3).sort((a, b) => a.i.pct - b.i.pct).slice(0, 3);
  const miss = missCounts();

  let passCard;
  if (pass.kind === 'test') {
    passCard = `<p class="eyebrow">I dag</p><h2>Provdag</h2><p class="soft" style="margin:0">Lycka till! Ta med räknare och formelblad. Läs igenom varje uppgift innan du börjar, och ta de du kan först.</p>
      <div class="actions"><a class="btn" href="#/formelblad">Kolla formelbladet en sista gång</a></div>`;
  } else if (pass.kind === 'sim') {
    passCard = `<p class="eyebrow">Dagens pass</p><h2>Provsimulering 60 min</h2><p class="soft" style="margin:0">Gör ett prov på tid som om det vore på riktigt, och räkna sedan om det du missade.</p>
      <div class="actions"><button class="btn primary" data-act="sim">Till provläget</button>${due.length ? `<button class="btn" data-act="review">Repetera ${due.length} uppgifter</button>` : ''}</div>`;
  } else if (!pass.ids.length) {
    passCard = `<p class="eyebrow">Dagens pass</p><h2>Allt på ${lvlName(passLvl())} är täckt</h2><p class="soft" style="margin:0">Du har klarat alla delmål på den här nivån. Välj en svårare nivå nedan, eller gör ett prov på tid för att se att det sitter.</p><div class="actions"><a class="btn primary" href="#/prov">Till provläget</a></div>`;
  } else {
    const min = pass.ids.reduce((a, n) => a + taskMin(TASK[n]), 0);
    const pts = pass.ids.reduce((a, n) => { const s = lvlSum(TASK[n]); return a + s.E + s.C + s.A; }, 0);
    const started = sess && sess.ids.join() === pass.ids.join();
    passCard = `<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><p class="eyebrow">${passName(pass)}</p><span class="small muted">${pass.ids.length} uppgifter · ca ${min} min · ${pts} poäng</span></div>
      <h2 style="font-size:26px">${tx(passTitle(pass.skills))}</h2>
      <div class="chips">${pass.ids.map((n) => { const st = taskStatus(TASK[n]); return `<a class="chip ${st === 'ok' ? 'ok' : st === 'part' ? 'half' : ''}" title="${st === 'ok' ? 'Klar' : st === 'part' ? 'Påbörjad, något kvar' : 'Inte gjord'}" aria-label="Uppgift ${tn(n)}, ${st === 'ok' ? 'klar' : st === 'part' ? 'påbörjad' : 'inte gjord'}" href="#/u/${n}" data-act="open-pass" data-n="${n}">${tn(n)}</a>`; }).join('')}</div>
      <div class="actions" style="margin-top:4px"><button class="btn primary" data-act="start-pass">${passDone === pass.ids.length ? 'Passet är klart' : started || passDone ? 'Fortsätt passet' : 'Starta passet'}</button>
      ${passDone === pass.ids.length ? '<button class="btn" data-act="next-pass">Nästa pass</button>' : ''}
      <span class="small muted">Timern startar med passet: ${S.set.work} min räkning, ${S.set.brk} min paus.</span></div>
      ${plan[0].cover ? `<p class="small soft" style="margin:0">Provet är i morgon, men du har ${plan[0].skills.length} ${plan[0].skills.length === 1 ? 'typ' : 'typer'} kvar att täcka på ${lvlName(passLvl())}. Passen fortsätter tills allt är täckt, sedan kommer provsimuleringen.</p>` : ''}`;
  }
  if (pass.kind !== 'test') passCard += `<div class="passlvl">${lvlSeg('home')}${covLine(passLvl())}</div>`;

  const os = S.session && S.session.kind !== 'pass' ? S.session : null;
  const osOpen = os ? os.ids.filter((n) => taskStatus(TASK[n]) !== 'ok') : [];
  const resume = os && osOpen.length ? `<section class="card span2" style="border-color:rgba(244,166,106,.45)">
      <p class="eyebrow">Pågår</p><h2>${esc(os.title)}</h2>
      <p class="soft" style="margin:0">Du har klarat ${os.ids.length - osOpen.length} av ${os.ids.length} uppgifter. Fortsätt där du slutade.</p>
      <div class="chips">${os.ids.map((n) => { const st = taskStatus(TASK[n]); return `<a class="chip ${st === 'ok' ? 'ok' : st === 'part' ? 'half' : ''}" title="${st === 'ok' ? 'Klar' : st === 'part' ? 'Påbörjad, något kvar' : 'Inte gjord'}" aria-label="Uppgift ${tn(n)}, ${st === 'ok' ? 'klar' : st === 'part' ? 'påbörjad' : 'inte gjord'}" href="#/u/${n}">${tn(n)}</a>`; }).join('')}</div>
      <div class="actions"><a class="btn primary" href="#/u/${osOpen[0]}">Fortsätt ${esc(os.title.toLowerCase())}</a><button class="btn ghost" data-act="session-end">Avsluta</button></div></section>` : '';
  const quick = !anyGraded && !(os && os.kind === 'quick') ? `<section class="card span2" style="border-color:rgba(138,184,255,.35)">
      <p class="eyebrow">Börja här</p><h2>Kolla läget på 10 minuter</h2>
      <p class="soft" style="margin:0">Sex korta uppgifter från olika delar av kapitlet. Räkna på papper eller skriv in svaret. Efteråt vet appen var du står, och dagens pass anpassas efter det.</p>
      <div class="actions"><button class="btn primary" data-act="quick">Starta snabbkollen</button><span class="small muted">Du kan avbryta när som helst och fortsätta senare.</span></div></section>` : '';

  const bar = (l, c) => `<b style="color:var(--${l})">${l}</b><div class="bar"><i style="width:${100 * tot.got[l] / tot.max[l]}%;background:var(--${l})"></i></div><span style="text-align:right">${tot.got[l]}/${tot.max[l]}</span>`;

  const html = `<div class="wrap">
  <section class="hero">${heroSvg()}<span class="cap">${tx("Toppen: där $f'(x)=0$")}</span>
    <div class="txt"><span class="soft small">${WDL[now.getDay()][0].toUpperCase() + WDL[now.getDay()].slice(1)} ${now.getDate()} ${MON[now.getMonth()]}</span>
      <h1>${greeting()}</h1>
      <div class="chips" style="margin-top:6px">${cd ? `<span class="chip blue">${cd}</span>` : '<span class="chip green">Provet är gjort</span>'}<span class="chip">${TEST.length} · räknare och formelblad</span></div>
    </div></section>
  <div class="grid">
    ${resume}${quick}
    <section class="card span2">${passCard}</section>
    <section class="card"><div style="display:flex;justify-content:space-between"><b>Säkrade poäng</b><a class="small" href="#/karta">Karta →</a></div>
      <div style="display:grid;grid-template-columns:20px 1fr 60px;gap:10px;align-items:center;font-size:14px">${bar('E')}${bar('C')}${bar('A')}</div>
      <span class="small muted">Poäng räknas när du klarat en deluppgift utan att titta på lösningen.</span></section>
    <section class="card"><b>Svagast just nu</b>
      ${weak.length ? `<ul class="clean">${weak.map((w) => `<li style="display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--line)"><a href="#/karta" data-act="skill" data-k="${w.s.id}" style="color:var(--text);text-decoration:none">${tx(w.s.long)}</a><span class="small muted" style="white-space:nowrap">${w.i.got} av ${w.i.max} p</span></li>`).join('')}</ul>
        ${miss.inner ? `<span class="small soft">Vanligaste missen: glömd inre derivata eller faktor (${miss.inner} gånger).</span>` : ''}`
        : '<p class="muted small" style="margin:0">Här dyker det upp vad du behöver öva mest på, när du har gjort några uppgifter.</p>'}</section>
    <section class="card"><b>Plan till ${esc(WDL[new Date(TEST_DAY + 'T12:00:00').getDay()])}</b>
      <ul class="clean plan">${plan.slice(0, 7).map((p, i) => `<li class="${i === 0 ? 'now' : ''}"><span class="d">${dayLabel(p.d)}</span><span>${p.kind === 'test' ? 'Prov ' + TEST.at.slice(11, 16).replace(':', '.') : p.kind === 'sim' ? 'Provsimulering 60 min, räkna om fel' : p.cover ? `Pass tills alla typer är täckta (${p.skills.length} kvar), sedan provsimulering` : p.kind === 'mix' ? 'Repetition och blandat' : tx(skillTitle(p.skills))}</span></li>`).join('')}</ul></section>
    <section class="card"><b>Dags att repetera</b>
      ${due.length ? `<div class="chips">${due.map((n) => `<a class="chip" href="#/u/${n}">${tn(n)}</a>`).join('')}</div><div class="actions"><button class="btn small" data-act="review">Repetera, ca ${Math.max(2, Math.round(due.reduce((a, n) => a + taskMin(TASK[n]), 0) * 0.7))} min</button></div>`
        : '<p class="muted small" style="margin:0">Inget just nu. Uppgifter du har gjort kommer tillbaka här efter en dag eller två, så att de fastnar.</p>'}</section>
  </div></div>`;
  render('#/', html, null, false);
}

/* ================= Karta ================= */
function viewMap() {
  const tot = totals((p) => !p.dup && !isInt(p));
  const miss = missCounts();
  const col = (g) => `<div class="mapcol"><p class="eyebrow">${g + 1} · ${GROUPS[g]}</p>${SKILLS.filter((s) => s.g === g).map((s) => {
    const i = skillInfo(s.id);
    return `<button class="skill l${i.lvl}" data-act="skill" data-k="${s.id}"><b>${tx(s.long)}</b><span class="small muted">${i.tried ? i.got + ' av ' + i.max + ' p' : 'Ej börjad'} · ${i.tasks.slice(0, 5).join(', ')}${i.tasks.length > 5 ? ' …' : ''}</span>${dots(i)}</button>`;
  }).join('')}</div>`;
  const abil = Object.keys(ABIL).filter((a) => tot.ab[a]).map((a) => {
    const x = tot.ab[a];
    return `<span>${ABIL[a]} (${a})</span><div class="bar"><i style="width:${100 * x.got / x.max}%;background:var(--blue)"></i></div><span class="muted" style="text-align:right">${x.got} av ${x.max}</span>`;
  }).join('');
  const topMiss = Object.entries(miss).sort((a, b) => b[1] - a[1])[0];
  const missTxt = { inner: ['Glömmer inre derivatan', 'Svaret skiljer sig med en faktor från facit. Oftast är det inre derivatan som fattas.'], sign: ['Teckenfel', 'Rätt uttryck men fel tecken. Kolla minustecknet vid cos och i kvotregeln.'] };
  const html = `<div class="wrap">
  <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
    <div><h1>Karta</h1><p class="muted" style="margin:4px 0 0">${SKILLS.length} typer av uppgifter från övningsprovet och nationella prov. Börja till vänster och gå åt höger. Klicka på en typ för att öva på just den, på den svårighet du väljer.</p></div>
    <div class="small soft" style="display:flex;gap:14px;flex-wrap:wrap">${LVLNAME.map((n, i) => `<span><i class="dot ${i ? 'on' + i : ''}"></i> ${n}</span>`).join('')}</div>
  </div>
  <section class="card" style="gap:10px">${lvlSeg('map')}${covLine(passLvl())}</section>
  <div class="row">${[0, 1, 2, 3].map(col).join('')}</div>
  <div class="row" style="align-items:stretch">
    <div class="mapcol" style="flex:1 1 220px">${col(4).replace('<div class="mapcol">', '').replace(/<\/div>$/, '')}</div>
    <section class="card" style="flex:3 1 420px"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><b>Förmågor</b><span class="small muted">Enligt lärarens bedömningsmall</span></div>
      <div class="abil">${abil}</div></section>
  </div>
  <div class="row" style="align-items:stretch">
    <section class="card" style="flex:1 1 300px"><b>Din vanligaste miss</b>
      ${topMiss ? `<p class="h" style="margin:0;font-size:22px">${missTxt[topMiss[0]][0]}</p><p class="small soft" style="margin:0">${missTxt[topMiss[0]][1]} Det har hänt ${topMiss[1]} ${topMiss[1] === 1 ? 'gång' : 'gånger'}.</p>`
        : '<p class="small muted" style="margin:0">När appen rättar dina svar letar den efter mönster, till exempel glömd inre derivata eller teckenfel.</p>'}</section>
    <section class="card" style="flex:1 1 300px"><b>Säkrade poäng</b>
      ${LV.map((l) => `<div style="display:flex;justify-content:space-between"><span style="color:var(--${l})">${l}-poäng</span><span>${tot.got[l]} av ${tot.max[l]}</span></div>`).join('')}</section>
  </div></div>`;
  render('#/karta', html);
}

/* ================= Uppgiftslista ================= */
let listFilter = { lvl: '', k: '', st: '', src: '' };
function viewList() {
  const f = listFilter;
  const rows = TASKS.filter((t) => {
    if (!inSrc(t, f.src)) return false;
    if (f.lvl && !lvlSum(t)[f.lvl]) return false;
    if (f.k && !taskSkills(t).includes(f.k)) return false;
    if (f.st === 'open' && taskStatus(t) === 'ok') return false;
    if (f.st === 'flag' && !(S.tasks[t.n] || {}).flag) return false;
    return true;
  });
  const stTxt = { ok: '<span class="chip ok">Klar</span>', part: '<span class="chip half">Påbörjad</span>', new: '' };
  const html = `<div class="wrap">
  <div><h1>Uppgifter</h1><p class="muted" style="margin:4px 0 0">${SRC_N.ovn} uppgifter från övningsprovet, ${SRC_N.np} från gamla nationella prov (NP) och ${SRC_N.ext} från extrahäftet med tillämpningar (Extra), med poäng från bedömningen.</p></div>
  <div class="filters">
    <div class="seg" role="group" aria-label="Källa">${[['', 'Alla'], ...SRC_OPTS].map(([v, t]) => `<button data-act="flt" data-f="src" data-v="${v}" aria-pressed="${f.src === v}">${t}</button>`).join('')}</div>
    <div class="seg" role="group" aria-label="Nivå">${[['', 'Alla'], ['E', 'E'], ['C', 'C'], ['A', 'A']].map(([v, t]) => `<button data-act="flt" data-f="lvl" data-v="${v}" aria-pressed="${f.lvl === v}">${t}</button>`).join('')}</div>
    <div class="seg" role="group" aria-label="Status">${[['', 'Alla'], ['open', 'Inte klara'], ['flag', 'Flaggade']].map(([v, t]) => `<button data-act="flt" data-f="st" data-v="${v}" aria-pressed="${f.st === v}">${t}</button>`).join('')}</div>
    <select data-act="flt-k" aria-label="Typ av uppgift" style="padding:8px 12px;border-radius:10px;background:var(--inner);border:1px solid var(--line2)">
      <option value="">Alla typer</option>${SKILLS.map((s) => `<option value="${s.id}" ${f.k === s.id ? 'selected' : ''}>${esc(plain(s.long))}</option>`).join('')}</select>
    <span class="small muted">${rows.length} uppgifter</span>
  </div>
  <div class="list">${rows.map((t) => {
    const first = t.parts[0];
    const what = t.i ? t.i + ' ' + (t.parts.length > 1 ? '(' + t.parts.length + ' delar)' : '') : first.q;
    const dup = allDup(t) ? '<span class="chip">Samma som ' + pn(t.parts[0].dup) + '</span>' : '';
    return `<a class="trow" href="#/u/${t.n}"><span class="num">${t.np ? `<small>NP</small>${t.np}` : t.ext ? `<small>EXTRA</small>${t.ext}` : t.n}</span><span class="what">${tx(what)}</span>${dup}${t.parts.some((p) => p.integ) ? `<span class="chip orange">${hasInt(t) ? 'Integral' : 'Primitiv funktion'}</span>` : ''}${(S.tasks[t.n] || {}).flag ? '<span class="chip orange">Osäker</span>' : ''}${stTxt[taskStatus(t)]}${lvlChips(t)}</a>`;
  }).join('') || '<div class="empty">Inga uppgifter matchar filtret.</div>'}</div></div>`;
  render('#/uppgifter', html);
}

/* ================= Verktyg ================= */
const SHEET_ROWS = [
  [R`$x^n$`, R`$nx^{n-1}$`], [R`$\ln x\ (x>0)$`, R`$\dfrac1x$`], [R`$e^x$`, R`$e^x$`], [R`$e^{kx}$`, R`$k\cdot e^{kx}$`], [R`$a^x\ (a>0)$`, R`$a^x\ln a$`],
  [R`$\dfrac1x$`, R`$-\dfrac{1}{x^2}$`], [R`$\sin x$`, R`$\cos x$`], [R`$\cos x$`, R`$-\sin x$`], [R`$\tan x$`, R`$1+\tan^2x=\dfrac{1}{\cos^2x}$`],
  [R`$k\cdot f(x)$`, R`$k\cdot f'(x)$`], [R`$f(x)+g(x)$`, R`$f'(x)+g'(x)$`], [R`$f(x)\cdot g(x)$`, R`$f(x)\cdot g'(x)+f'(x)\cdot g(x)$`],
  [R`$\dfrac{f(x)}{g(x)}$`, R`$\dfrac{f'(x)\cdot g(x)-f(x)\cdot g'(x)}{(g(x))^2}$`]
];
const CHAIN = R`Kedjeregeln: om $y=f(g(x))$ så är $y'=f'(g(x))\cdot g'(x)$.`;
function derivTable() {
  return `<table class="sheet-table"><thead><tr><th>Funktion</th><th>Derivata</th></tr></thead><tbody>${SHEET_ROWS.map(([a, b]) => `<tr><td>${tx(a)}</td><td>${tx(b)}</td></tr>`).join('')}</tbody></table>`;
}
const CALC_KEYS = [
  ['sin', 'sin(', 'f'], ['cos', 'cos(', 'f'], ['tan', 'tan(', 'f'], ['ln', 'ln(', 'f'], ['√', 'sqrt(', 'f'],
  ['7', '7'], ['8', '8'], ['9', '9'], ['÷', '/'], ['(', '('],
  ['4', '4'], ['5', '5'], ['6', '6'], ['×', '*'], [')', ')'],
  ['1', '1'], ['2', '2'], ['3', '3'], ['−', '-'], ['^', '^'],
  ['0', '0'], [',', ','], ['π', 'π'], ['+', '+'], ['eˣ', 'e^(', 'f'],
  ['C', 'C', 'f'], ['⌫', 'BS', 'f'], ['Ans', 'Ans', 'f'], ['x²', '^2', 'f'], ['=', '=', 'eq']
];
// Ordningen på rutorna till höger. Ändras med pilarna i varje ruta och sparas.
function toolOrder() {
  const all = ['timer', 'calc', 'sheet'];
  const o = (S.set.tools || []).filter((k) => all.includes(k));
  return [...o, ...all.filter((k) => !o.includes(k))];
}
function toolsHtml(opts = {}) {
  const locked = opts.locked;
  const c = S.calc;
  const mv = (name) => `<span class="mv"><button type="button" data-act="tool-move" data-d="-1" aria-label="Flytta ${name} uppåt" title="Flytta upp">↑</button><button type="button" data-act="tool-move" data-d="1" aria-label="Flytta ${name} nedåt" title="Flytta ned">↓</button></span>`;
  const box = {};
  box.timer = `<section class="tool" id="tool-timer" data-tool="timer"><div class="th"><b>Timer</b><span class="small muted" data-timer-label style="margin-left:auto">${timerLabel()}</span>${mv('timern')}</div>
    <div class="timebig" data-timer>${fmtTime(WORK())}</div><div class="bar" style="height:6px"><i data-timer-bar style="width:0%;background:var(--orange)"></i></div>
    <div class="actions"><button class="btn small" data-act="timer-toggle" data-timer-btn>Starta ${S.set.work} min</button>${opts.exam ? '' : '<button class="btn small ghost" data-act="timer-reset">Nollställ</button>'}</div>
    <span class="small muted">${opts.exam ? 'Provtiden räknas ner. Du kan pausa om du blir avbruten.' : `Räkna i ${S.set.work} min, vila i ${S.set.brk}. Timern startar av sig själv när du startar dagens pass.`}</span></section>`;
  box.calc = `<section class="tool" id="tool-calc" data-tool="calc"><div class="th"><b>Räknare</b><span class="chip" style="margin-left:auto">Radianer</span>${mv('räknaren')}</div>
    ${locked ? '<div class="locked">Räknaren är låst i den här delen, som på Del A.</div>' : `
    <div class="calc-disp"><div class="calc-hist">${c.hist.slice(-2).map((h) => esc(h)).join('<br>')}</div>
      <input id="calc-in" value="${esc(c.expr)}" placeholder="t.ex. (1-ln(e))/e^2" aria-label="Räknarens uttryck" autocomplete="off" spellcheck="false" inputmode="decimal">
      <div class="res" id="calc-res" aria-live="polite"></div></div>
    <div class="keys">${CALC_KEYS.map(([l, v, cl]) => `<button type="button" class="${cl || ''}" data-act="key" data-v="${esc(v)}" aria-label="${esc(l)}">${l}</button>`).join('')}</div>`}</section>`;
  box.sheet = `<section class="tool" id="tool-sheet" data-tool="sheet"><div class="th"><b>Formelblad</b><a class="small" href="#/formelblad" style="margin-left:auto">Öppna hela</a>${mv('formelbladet')}</div>
    ${derivTable()}<span class="small soft">${tx(CHAIN)}</span></section>`;
  return `<div class="sheet-back" data-act="tools-close"></div><aside class="tools" id="tools" aria-label="Verktyg">
  ${toolOrder().map((k) => box[k]).join('')}
</aside>
<div class="toolbar" role="toolbar" aria-label="Verktyg">
  <button data-act="tools-open" data-t="tool-timer"><b data-timer>${fmtTime(WORK())}</b>Timer</button>
  <button data-act="tools-open" data-t="tool-calc">${icon('calc', 18)}Räknare</button>
  <button data-act="tools-open" data-t="tool-sheet">${icon('blad', 18)}Formler</button>
</div>`;
}
function calcPress(v) {
  const inp = $('#calc-in'); if (!inp) return;
  const c = S.calc;
  if (v === 'C') { inp.value = ''; $('#calc-res').textContent = ''; }
  else if (v === 'BS') inp.value = inp.value.slice(0, -1);
  else if (v === '=') return calcEval();
  else {
    inp.value += v;
  }
  c.expr = inp.value; save();
}
function calcEval() {
  const inp = $('#calc-in'), out = $('#calc-res'); if (!inp) return;
  const c = S.calc, src = inp.value.trim();
  if (!src) return;
  try {
    const v = M.calc(src, c.ans);
    out.textContent = '= ' + M.fmt(v);
    if (isFinite(v)) { c.ans = v; c.hist.push(src + ' = ' + M.fmt(v)); c.hist = c.hist.slice(-6); }
    $('.calc-hist').innerHTML = c.hist.slice(-2).map(esc).join('<br>');
    out.classList.remove('err');
  } catch (e) { out.textContent = e instanceof M.MathErr ? e.message : 'Fel'; out.classList.add('err'); }
  c.expr = src; save();
}

/* ================= Uppgiftsvy ================= */
const view = { n: null, open: {}, steps: 0, hp: null }; // tillfälligt läge för aktuell uppgift
function sessionFor(n) { return S.session && S.session.ids.includes(n) ? S.session : null; }
function viewTask(n) {
  const t = TASK[n];
  if (view.n !== n) { view.n = n; view.open = {}; view.hp = null; }
  const ts = tstate(n);
  const sess = sessionFor(n);
  const idx = sess ? sess.ids.indexOf(n) : NUMS.indexOf(n);
  const list = sess ? sess.ids : NUMS;
  const prev = list[idx - 1], next = list[idx + 1];
  const skills = taskSkills(t);
  const pts = lvlSum(t);
  const ptsTxt = LV.filter((l) => pts[l]).map((l) => `${l} ${pts[l]} p`).join(', ');
  const backHref = sess ? sess.back : '#/uppgifter';
  const backTxt = sess ? (sess.kind === 'pass' ? passName(S.pass) : sess.title) : 'Uppgifter';
  // Ett streck per uppgift i passet. Strecken är länkar, och den uppgift du är på syns tydligast.
  const stTxt = { ok: 'klar', part: 'delvis klar', new: 'inte gjord' };
  const progress = sess ? `<nav class="progress" aria-label="Uppgifter i passet">${sess.ids.map((m, i) => {
    const st = taskStatus(TASK[m]), cls = [st === 'ok' ? 'ok' : st === 'part' ? 'half' : '', m === n ? 'cur' : ''].filter(Boolean).join(' ');
    const lbl = `Uppgift ${i + 1} av ${sess.ids.length} (${TASK[m].np || TASK[m].ext ? tn(m) : 'nr ' + m}), ${stTxt[st]}`;
    return `<a href="#/u/${m}" class="${cls}" title="${lbl}" aria-label="${lbl}"${m === n ? ' aria-current="step"' : ''}></a>`;
  }).join('')}</nav>` : '';
  const html = `<div class="tlayout" style="max-width:1240px;margin:0 auto">
  <div class="tcol">
    <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><a href="${backHref}" data-act="back">← ${esc(backTxt)}</a><span class="small muted">${sess ? `Uppgift ${idx + 1} av ${sess.ids.length}` : (t.np ? `NP-uppgift ${t.np} av ${SRC_N.np}` : t.ext ? `Extrahäftet, uppgift ${t.ext} av ${SRC_N.ext}` : `Uppgift ${n} av ${SRC_N.ovn}`)}</span></div>
    ${progress}
    <section class="card" style="gap:14px">
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <h2 style="margin-right:6px">Uppgift ${tn(n)}</h2>
        ${t.ext ? `<span class="chip ext" title="${EXT_NAME}. Digitala verktyg är tillåtna.">Extrahäfte</span>` : ''}
        ${skills.map((k) => `<span class="chip">${tx(SKILL[k].name)}</span>`).join('')}
        ${lvlChips(t)}
        <span class="small muted" style="margin-left:auto">Provtempo ca ${taskMin(t)} min</span>
      </div>
      ${skills.map((k) => SKILL[k].sheet).filter((v, i, a) => a.indexOf(v) === i).slice(0, 2).map((s) => `<div class="sheetnote">${tx(s)}</div>`).join('')}
      ${t.i ? `<p class="qtext">${tx(t.i)}</p>` : ''}
      ${t.fig ? `<div class="fig">${FIG[t.fig]()}</div>` : ''}
      <div class="seg" role="tablist" aria-label="Hur vill du svara?" style="align-self:flex-start">
        <button role="tab" data-act="mode" data-v="type" aria-selected="${S.mode === 'type'}">Skriv in svaret</button>
        <button role="tab" data-act="mode" data-v="paper" aria-selected="${S.mode === 'paper'}">Jag räknade på papper</button>
      </div>
      <div id="parts">${t.parts.map((p) => partHtml(p)).join('')}</div>
    </section>
    <section class="card" style="gap:12px" id="helpcard">${helpCard(t)}</section>
    <div class="actions">
      <button class="btn small" data-act="copy-ai">Kopiera för AI</button>
      <button class="btn small ${ts.flag ? 'primary' : ''}" data-act="flag">${ts.flag ? 'Flaggad som osäker' : 'Flagga som osäker'}</button>
      <span class="sp"></span>
      ${prev != null ? `<a class="btn small" href="#/u/${prev}" data-nav="prev">← Uppg ${tn(prev)}</a>` : ''}
      ${next != null ? `<a class="btn small primary" href="#/u/${next}" data-nav="next">Uppg ${tn(next)} →</a>` : sess ? '<a class="btn small primary" href="#/klart">Avsluta passet</a>' : ''}
    </div>
    <p class="small muted hint"><span class="hint-kb">Tangentbord: Enter kontrollerar svaret, ← och → byter uppgift.</span><span class="hint-touch">Svep åt vänster eller höger för att byta uppgift.</span></p>
  </div>
  ${toolsHtml()}
</div>`;
  render(sess && sess.kind === 'pass' ? '#/' : '#/uppgifter', html, () => {
    $$('#parts input[data-pid]').forEach((inp) => updatePreview(inp));
  });
}
function fieldLabel(p, f) {
  if (f.l) return f.l;
  if (f.t === 'expr') return R`$f'(x)=$`;
  return '';
}
function partHtml(p) {
  const s = S.parts[p.id] || {};
  const o = view.open[p.id] || {};
  const inputs = s.inputs || [];
  const paper = S.mode === 'paper';
  const showAns = o.reveal || o.ok || (paper && o.reveal);
  const hint = partHelp(p.id) >= 1 && p.h;
  const hintBtn = !hint && !showAns && p.h ? `<button class="btn small ghost" data-act="hint" data-pid="${p.id}">Ledtråd${p.L ? ' till ' + p.L + ')' : ''}</button>` : '';
  let body = '';
  if (hint) body += `<div class="hintbox"><b>Ledtråd</b><div>${tx(p.h)}</div></div>`;
  if (p.integ) body += `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${integChip(p)}<span class="small muted">${p.integ === 'int' ? 'Kommer inte på derivataprovet. Hoppa gärna över den.' : 'Löses med derivata: visa att derivatan blir rätt funktion.'}</span></div>`;
  if (p.dup) body += `<span class="chip" style="align-self:flex-start">Samma som ${pn(p.dup)}${partFull(p.dup) ? ', redan klar' : ''}</span>`;
  if (!paper && p.F.length) {
    body += p.F.map((f, fi) => {
      const val = inputs[fi] ?? '';
      const r = (o.res || [])[fi];
      const cls = r ? (r.ok === true ? 'ok' : r.ok === false ? 'bad' : '') : '';
      if (f.t === 'choice') {
        return `<div class="field"><span class="lab">${tx(f.l || '')}</span><div class="choices">${f.o.map((opt, oi) => {
          const sel = String(val) === String(oi);
          const mark = r && sel ? (r.ok === true ? 'ok' : 'bad') : '';
          return `<button type="button" data-act="choose" data-pid="${p.id}" data-fi="${fi}" data-v="${oi}" aria-pressed="${sel}" class="${mark}">${tx(opt)}</button>`;
        }).join('')}</div>${feedback(r)}</div>`;
      }
      return `<div class="field"><label class="lab" for="in-${p.id}-${fi}">${tx(fieldLabel(p, f))}</label>
        <div class="inrow"><input id="in-${p.id}-${fi}" data-pid="${p.id}" data-fi="${fi}" class="${cls}" value="${esc(val)}" placeholder="${esc(f.ph || (f.t === 'num' ? 'Ett tal, t.ex. -1/2 eller π/3' : 'Skriv som på räknaren, t.ex. 2cos(3x)'))}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></div>
        <div class="prev" id="pv-${p.id}-${fi}"></div>${feedback(r)}</div>`;
    }).join('');
    body += `<div class="actions"><button class="btn small primary" data-act="check" data-pid="${p.id}">Kontrollera</button>${!showAns ? `<button class="btn small ghost" data-act="reveal" data-pid="${p.id}">Visa svaret</button>` : ''}${hintBtn}</div>`;
  } else if (!showAns) {
    body += `<div class="actions"><button class="btn small primary" data-act="reveal" data-pid="${p.id}">${p.F.length ? 'Visa svaret' : 'Jämför med lösningen'}</button>${hintBtn}${!p.F.length && !paper ? '<span class="small muted">Den här rättar du själv mot lösningen.</span>' : ''}</div>`;
  }
  if (showAns) {
    const checked = s.pts && s.g ? s.pts : p.pts.map(() => !!o.ok);
    const got = p.pts.filter((_, i) => checked[i]).length;
    body += `<div class="answer"><span class="small muted">Svar</span><div>${tx(p.a)}</div></div>`;
    if (p.note) body += `<p class="small muted" style="margin:0">${tx(p.note)}</p>`;
    if (p.note) body += `<div class="note">${tx(p.note)}</div>`;
    body += `<div class="rubric"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b class="small">Bedöm mot lärarens mall</b><span class="small muted" id="sum-${p.id}">${got} av ${p.pts.length} ${p.pts.length === 1 ? 'poäng' : 'poäng'}</span></div>
      ${p.pts.map((pt, i) => `<label><input type="checkbox" data-act="rub" data-pid="${p.id}" data-i="${i}" ${checked[i] ? 'checked' : ''}><span>${tx(pt.txt)}</span><span class="pt lvl"><b class="${pt.lvl}">+${pt.lvl}<sub>${pt.ab}</sub></b></span></label>`).join('')}
      ${partHelp(p.id) >= 3 ? '<span class="small muted">Du har sett lösningen, så poängen räknas först när du klarar uppgiften en annan dag.</span>' : ''}</div>`;
  }
  return `<div class="part" id="part-${p.id}">
    ${p.L || p.q ? `<div class="ph">${p.L ? `<b>${p.L})</b>` : ''}<div class="qtext">${tx(p.q)}</div></div>` : ''}
    ${body}</div>`;
}
function feedback(r) {
  if (!r) return '';
  if (r.err) return `<div class="fb near">${esc(r.err)}</div>`;
  if (r.ok === true) return '<div class="fb ok">✓ Rätt!</div>';
  if (r.ok === 'near') return `<div class="fb near">${esc(r.msg || 'Nästan.')}</div>`;
  if (r.ok === false) return `<div class="fb bad">✗ ${esc(r.msg || 'Stämmer inte.')}</div>`;
  return '';
}
function rerenderPart(id) {
  const el = document.getElementById('part-' + id);
  if (!el) return;
  el.outerHTML = partHtml(PART[id]);
  $$(`#part-${CSS.escape(id)} input[data-pid]`).forEach((inp) => updatePreview(inp));
}
function updatePreview(inp) {
  const p = PART[inp.dataset.pid], f = p.F[+inp.dataset.fi];
  const out = document.getElementById(`pv-${p.id}-${inp.dataset.fi}`);
  if (!out) return;
  const r = M.preview(f, inp.value);
  out.innerHTML = r.err ? `<span class="err">${esc(r.err)}</span>` : r.tex ? '<span class="small muted">Jag läser: </span>' + texHtml(r.tex) : '';
}
function saveInputs(id) {
  const s = ps(id);
  s.inputs = PART[id].F.map((f, fi) => {
    if (f.t === 'choice') return (s.inputs || [])[fi] ?? '';
    const el = document.getElementById(`in-${id}-${fi}`);
    return el ? el.value : (s.inputs || [])[fi] ?? '';
  });
}
function checkPart(id) {
  const p = PART[id];
  saveInputs(id);
  const s = ps(id);
  const res = p.F.map((f, fi) => M.check(f, s.inputs[fi]));
  if (res.some((r) => r.ok === null && !r.err)) { view.open[id] = { ...(view.open[id] || {}), res }; rerenderPart(id); toast('Fyll i alla rutor först.'); return; }
  if (res.some((r) => r.err)) { view.open[id] = { ...(view.open[id] || {}), res }; rerenderPart(id); return; }
  const allOk = res.every((r) => r.ok === true);
  s.n = (s.n || 0) + 1; s.r = allOk ? 'ok' : 'bad';
  res.forEach((r) => { if (r.tag) S.missLog.push({ id, tag: r.tag, k: p.k, t: Date.now() }); });
  S.missLog = S.missLog.slice(-200);
  view.open[id] = { ...(view.open[id] || {}), res, ok: allOk };
  if (allOk) gradePart(id, p.pts.map(() => true));
  else { markDay(); save(); }
  rerenderPart(id);
  if (allOk) toast(p.pts.length > 1 ? 'Rätt! Kolla att din lösning uppfyller alla punkter i mallen.' : 'Rätt!');
  else {
    const firstBad = document.querySelector(`#part-${CSS.escape(id)} input.bad`);
    if (firstBad && window.matchMedia('(pointer:fine)').matches) firstBad.focus();
  }
}
function revealPart(id) {
  const p = PART[id];
  if (S.mode !== 'paper') saveInputs(id);
  view.open[id] = { ...(view.open[id] || {}), reveal: true };
  const s = ps(id);
  if (!view.open[id].ok) {
    const sameDay = s.g && s.schedDay === today() && s.pts;
    gradePart(id, sameDay ? s.pts : p.pts.map(() => false));
  }
  rerenderPart(id);
}
/* Hjälpen gäller en deluppgift i taget. Har uppgiften flera delar väljer man vilken. */
function helpPart(t) {
  if (view.hp && PART[view.hp] && PART[view.hp].task === t) return PART[view.hp];
  return t.parts.find((p) => !partFull(p.id) && !isInt(p)) || t.parts[0];
}
function helpCard(t) {
  const p = helpPart(t), lvl = partHelp(p.id);
  const pick = t.parts.length > 1 ? `<div class="helpfor"><span class="small muted">Hjälp med</span><div class="seg" role="group" aria-label="Vilken deluppgift vill du ha hjälp med?">${t.parts.map((q) => `<button data-act="help-part" data-pid="${q.id}" aria-pressed="${q === p}">${q.L})</button>`).join('')}</div></div>` : '';
  return `<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b>Behöver du hjälp${t.parts.length > 1 ? ' med ' + p.L + ')' : ''}?</b><span class="small muted">Ju mer hjälp du tar, desto längre tid innan deluppgiften räknas som klar.</span></div>
    ${pick}
    <div class="ladder">${['Ledtråd', 'Receptkort', 'Nästa steg', 'Hela lösningen'].map((l, i) => `<button data-act="help" data-l="${i + 1}" class="${lvl > i ? 'used' : ''}"><i>${i + 1}</i>${l}</button>`).join('')}</div>
    <div id="helpbox">${helpHtml(p)}</div>`;
}
function helpHtml(p) {
  const s = S.parts[p.id] || {}, lvl = s.help || 0;
  const multi = p.task.parts.length > 1;
  if (!lvl) return `<p class="small muted" style="margin:0">Försök själv först. Ta sedan ett steg i taget: en ledtråd, receptkortet för regeln, nästa steg i lösningen eller hela lösningen.${multi ? ' Hjälpen gäller bara den deluppgift du har valt.' : ''}</p>`;
  let h = '';
  if (lvl >= 1) h += `<div class="help"><b class="small">Ledtråd${multi ? ' till ' + p.L + ')' : ''}</b><div>${tx(p.h)}</div></div>`;
  if (lvl >= 2) { const k = SKILL[p.k]; h += `<div class="help"><b class="small">Receptkort: ${tx(k.long)}</b><ol>${k.recipe.map((r) => `<li>${tx(r)}</li>`).join('')}</ol><span class="small muted">Vanligt fel: ${tx(k.miss)}</span></div>`; }
  if (lvl >= 3) {
    const shown = lvl >= 4 ? p.s.length : Math.min(p.s.length, Math.max(1, s.steps || 1));
    h += `<div class="help"><b class="small">${lvl >= 4 ? 'Hela lösningen' : `Lösningen, steg ${shown} av ${p.s.length}`}${multi ? ', ' + p.L + ')' : ''}</b><ol>${p.s.slice(0, shown).map((st) => `<li>${tx(st)}</li>`).join('')}</ol>${lvl < 4 && shown < p.s.length ? '<button class="btn small" style="align-self:flex-start" data-act="help" data-l="3">Nästa steg</button>' : ''}</div>`;
  }
  return h;
}
function aiText(t) {
  const lines = [];
  lines.push('Jag pluggar inför ett prov i Matte 4 (derivata, Matematik 5000 kapitel 2). På provet får man använda miniräknare och Skolverkets formelblad, men inga grafritande verktyg.');
  lines.push('');
  const pts = lvlSum(t);
  lines.push(`Uppgift ${tn(t.n)}${t.np ? ' (nationellt prov)' : t.ext ? ' (extrahäfte med tillämpningsuppgifter, räknare tillåten)' : ''} (${LV.filter((l) => pts[l]).map((l) => l + ' ' + pts[l] + ' p').join(', ')}; ${taskSkills(t).map((k) => plain(SKILL[k].long)).join(', ')}):`);
  if (t.i) lines.push(plain(t.i));
  if (t.fig) lines.push(FIGTEXT[t.fig]);
  t.parts.forEach((p) => {
    lines.push((p.L ? p.L + ') ' : '') + plain(p.q));
  });
  lines.push('');
  lines.push('Facit och lärarens bedömning:');
  t.parts.forEach((p) => {
    lines.push((p.L ? p.L + ') ' : '') + plain(p.a));
    p.pts.forEach((pt) => lines.push(`   + ${pt.lvl} (${pt.ab}): ${plain(pt.txt)}`));
  });
  const mine = t.parts.map((p) => {
    const s = S.parts[p.id];
    if (!s || !s.inputs || !s.inputs.some((v) => String(v).trim())) return null;
    return (p.L ? p.L + ') ' : '') + p.F.map((f, i) => (f.t === 'choice' ? plain(f.o[s.inputs[i]] || '') : s.inputs[i])).filter(Boolean).join('; ');
  }).filter(Boolean);
  if (mine.length) { lines.push(''); lines.push('Mitt svar:'); mine.forEach((m) => lines.push(m)); }
  lines.push('');
  lines.push(mine.length
    ? 'Förklara steg för steg hur man löser uppgiften. Om mitt svar är fel, hjälp mig hitta var det gick fel utan att bara ge svaret.'
    : 'Förklara steg för steg hur man löser uppgiften och varför varje steg fungerar. Ge mig gärna en ledtråd först så att jag kan försöka själv.');
  return lines.join('\n');
}

/* ================= Klart-vy ================= */
function viewDone() {
  const sess = S.session;
  if (!sess) return go('#/');
  const done = sess.ids.filter((n) => taskStatus(TASK[n]) === 'ok');
  const open = sess.ids.filter((n) => taskStatus(TASK[n]) !== 'ok');
  const isPass = sess.kind === 'pass';
  const html = `<div class="wrap" style="max-width:760px">
    <section class="card" style="gap:14px"><p class="eyebrow">${esc(sess.kind === 'pass' ? passName(S.pass) : sess.title)}</p>
      <h1>${open.length ? 'Bra kämpat!' : 'Snyggt, allt klart!'}</h1>
      <p class="soft" style="margin:0">Du klarade ${done.length} av ${sess.ids.length} uppgifter helt. ${open.length ? 'De andra kommer tillbaka i repetitionen, så att du får en ny chans.' : 'De kommer tillbaka om några dagar för att fastna.'}</p>
      ${open.length ? `<div class="chips">${open.map((n) => `<a class="chip half" href="#/u/${n}">${tn(n)}</a>`).join('')}</div>` : ''}
      <div class="actions">${isPass ? '' : '<a class="btn primary" href="#/">Till I dag</a>'}<a class="btn" href="#/karta">Se kartan</a></div></section>
    ${isPass ? nextPassCard('done') : ''}</div>`;
  render('#/', html);
}

/* ================= Quiz =================
   Flervalsfrågor från quiz.js. En snabbrunda tar en fråga per typ, lätt till svårt. Räknas inte in i kartan. */
QUIZ.forEach((q, i) => { q.i = i; });
const QLV = [['mix', 'Alla nivåer'], ['E', 'E'], ['C', 'C'], ['A', 'A']];
const QKIND = { quick: 'Snabbrunda', all: 'Alla frågor', retry: 'Missade frågor' };
const PRAISE = ['Rätt!', 'Snyggt!', 'Precis!', 'Helt rätt!', 'Klockrent!'];
function quizState() { return S.quiz || (S.quiz = { lvl: 'mix', best: {}, run: null }); }
const quizPool = (lvl) => QUIZ.filter((q) => lvl === 'mix' || q.l === lvl);
function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function quickPick(pool, r) {
  const by = {};
  shuffle(pool.slice(), r).forEach((q) => { if (!by[q.k]) by[q.k] = q; });
  return Object.values(by).map((q) => q.i);
}
function startQuiz(kind, ids) {
  const qs = quizState();
  const r = rng(Date.now() % 1000003);
  const pool = quizPool(qs.lvl);
  const pick = shuffle(ids ? ids.slice() : kind === 'quick' ? quickPick(pool, r) : pool.map((q) => q.i), r);
  // Lätt till svårt. Sorteringen är stabil, så ordningen inom en nivå blir slumpad.
  pick.sort((a, b) => LI[QUIZ[a].l] - LI[QUIZ[b].l]);
  qs.run = { kind, lvl: kind === 'retry' ? (qs.run && qs.run.lvl) || qs.lvl : qs.lvl, ids: pick, ord: pick.map(() => shuffle([0, 1, 2, 3], r)), ans: [], i: 0, streak: 0, top: 0, done: false };
  save();
  keepScroll = false;
  if (location.hash === '#/quiz') viewQuiz(); else go('#/quiz');
}
function quizPick(v) {
  const run = quizState().run;
  if (!run || run.done || run.ans[run.i] != null) return;
  const pick = run.ord[run.i][v], ok = pick === 0;
  run.ans[run.i] = pick;
  run.streak = ok ? run.streak + 1 : 0;
  run.top = Math.max(run.top, run.streak);
  run.flash = ok ? 'ok' : 'bad';
  markDay(); save();
  keepScroll = true; viewQuiz();
  if (ok && run.streak >= 3 && run.streak % 3 === 0) toast(`${run.streak} rätt i rad!`);
  const nx = $('#qnext'); if (nx && window.matchMedia('(pointer:fine)').matches) nx.focus({ preventScroll: true });
}
function quizScore(run) {
  const per = { E: [0, 0], C: [0, 0], A: [0, 0] };
  let got = 0;
  run.ids.forEach((qi, j) => { const q = QUIZ[qi], ok = run.ans[j] === 0; per[q.l][1]++; if (ok) { per[q.l][0]++; got++; } });
  return { got, of: run.ids.length, per, missed: run.ids.filter((_, j) => run.ans[j] !== 0) };
}
function quizNext() {
  const qs = quizState(), run = qs.run;
  if (!run || run.ans[run.i] == null) return;
  run.i++;
  if (run.i >= run.ids.length) {
    run.done = true;
    const sc = quizScore(run), key = run.kind + '-' + run.lvl, old = qs.best[key];
    run.record = run.kind !== 'retry' && (!old || sc.got / sc.of > old.got / old.of);
    if (run.record) qs.best[key] = { got: sc.got, of: sc.of, top: run.top, d: today() };
  }
  save(); keepScroll = false; viewQuiz();
}
function viewQuiz() {
  const qs = quizState(), run = qs.run;
  if (run && !run.done && run.i < run.ids.length) return viewQuizQuestion(run);
  if (run && run.done) return viewQuizResult(run);
  return viewQuizStart();
}
function viewQuizStart() {
  const qs = quizState(), pool = quizPool(qs.lvl);
  const quick = new Set(pool.map((q) => q.k)).size;
  const best = Object.entries(qs.best).map(([key, b]) => {
    const [kind, lvl] = key.split('-');
    return `<li><span>${QKIND[kind]}, ${lvl === 'mix' ? 'alla nivåer' : lvl + '-nivå'}</span><b>${b.got} av ${b.of}</b></li>`;
  }).join('');
  const html = `<div class="wrap" style="max-width:820px">
  <div><h1>Quiz</h1><p class="muted" style="margin:4px 0 0">Snabb repetition av hela kapitlet med ${QUIZ.length} flervalsfrågor. Fyra alternativ, ett är rätt, och du ser förklaringen direkt. Quizet räknas inte in i kartan.</p></div>
  <section class="card" style="gap:12px">
    <p class="eyebrow">1 · Nivå</p>
    <div class="seg" role="group" aria-label="Nivå" style="align-self:flex-start">${QLV.map(([v, t]) => `<button data-act="quiz-lvl" data-v="${v}" aria-pressed="${qs.lvl === v}">${t}</button>`).join('')}</div>
    <p class="eyebrow" style="margin-top:8px">2 · Hur mycket?</p>
    <div class="qmode">
      <button data-act="quiz-start" data-v="quick"><b>Snabbrunda</b><span class="small soft">En fråga från varje typ, lätt till svårt.</span><span class="small muted">${quick} frågor · ca ${Math.max(2, Math.round(quick * 0.6))} min</span></button>
      <button data-act="quiz-start" data-v="all"><b>Alla frågor</b><span class="small soft">Varje fråga på ${qs.lvl === 'mix' ? 'alla nivåer' : qs.lvl + '-nivå'}. Den stora genomgången.</span><span class="small muted">${pool.length} frågor · ca ${Math.round(pool.length * 0.6)} min</span></button>
    </div>
  </section>
  ${best ? `<section class="card"><b>Bästa resultat</b><ul class="clean qbest">${best}</ul></section>` : ''}
</div>`;
  render('#/quiz', html);
}
function viewQuizQuestion(run) {
  const q = QUIZ[run.ids[run.i]], ord = run.ord[run.i], ans = run.ans[run.i], answered = ans != null, ok = ans === 0;
  const flash = run.flash; delete run.flash;
  const opts = ord.map((oi, v) => {
    const cls = !answered ? '' : oi === 0 ? 'ok' : oi === ans ? 'bad' : 'dim';
    return `<button class="quizopt ${cls}" data-act="quiz-pick" data-v="${v}" ${answered ? 'disabled' : ''} aria-label="Alternativ ${'ABCD'[v]}"><span class="key">${'ABCD'[v]}</span><span>${tx(q.o[oi])}</span>${answered && oi === 0 ? '<span class="mark">✓</span>' : answered && oi === ans ? '<span class="mark">✗</span>' : ''}</button>`;
  }).join('');
  const last = run.i === run.ids.length - 1;
  const html = `<div class="wrap" style="max-width:760px">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><button class="btn small ghost" data-act="quiz-quit" style="padding-left:0">← Avsluta</button>
    <span class="small muted">${QKIND[run.kind]} · fråga ${run.i + 1} av ${run.ids.length}</span></div>
  <div class="qbar" role="progressbar" aria-valuemin="0" aria-valuemax="${run.ids.length}" aria-valuenow="${run.i + (answered ? 1 : 0)}"><i style="width:${100 * (run.i + (answered ? 1 : 0)) / run.ids.length}%"></i></div>
  <section class="card qcard ${flash === 'ok' ? 'pop' : flash === 'bad' ? 'shake' : ''}" style="gap:14px">
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="lvl"><b class="${q.l}">${q.l}</b></span><span class="chip">${tx(SKILL[q.k].name)}</span>
      ${run.streak >= 2 ? `<span class="chip orange" style="margin-left:auto">${run.streak} rätt i rad</span>` : ''}</div>
    <div class="qtext qq">${tx(q.q)}</div>
    <div class="qopts" role="group" aria-label="Svarsalternativ">${opts}</div>
    ${answered ? `<div class="qexp ${ok ? 'ok' : 'bad'}" role="status"><b>${ok ? PRAISE[run.i % PRAISE.length] : 'Inte riktigt.'}</b><div>${tx(q.e)}</div></div>
    <div class="actions"><button class="btn primary" id="qnext" data-act="quiz-next">${last ? 'Se resultatet' : 'Nästa fråga →'}</button>${!ok ? `<a class="btn small ghost" href="#/karta" data-act="skill" data-k="${q.k}">Öva på typen</a>` : ''}</div>` : ''}
  </section>
  <p class="small muted hint"><span class="hint-kb">Tangentbord: 1–4 eller A–D väljer svar, Enter går vidare.</span><span class="hint-touch">Tryck på ett alternativ.</span></p>
</div>`;
  render('#/quiz', html, null, false);
}
function viewQuizResult(run) {
  const sc = quizScore(run), pct = sc.got / sc.of;
  const head = pct === 1 ? 'Alla rätt!' : pct >= 0.85 ? 'Grymt!' : pct >= 0.65 ? 'Bra jobbat!' : pct >= 0.45 ? 'På god väg' : 'Bra att du testade';
  const sub = pct === 1 ? 'Du kan hela kapitlet på den här nivån. Prova en svårare nivå eller alla frågor.' : pct >= 0.65 ? 'Det mesta sitter. Titta på förklaringarna nedan till det du missade.' : 'Gå igenom det du missade nedan och öva på de typerna. Kör sedan en ny runda.';
  const weak = [...new Set(sc.missed.map((qi) => QUIZ[qi].k))];
  const missed = sc.missed.map((qi) => {
    const q = QUIZ[qi];
    return `<div class="qmiss"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="lvl"><b class="${q.l}">${q.l}</b></span><span class="small soft">${tx(SKILL[q.k].name)}</span></div>
      <div class="qtext">${tx(q.q)}</div><div><span class="small muted">Rätt svar: </span>${tx(q.o[0])}</div><div class="small soft">${tx(q.e)}</div></div>`;
  }).join('');
  const html = `<div class="wrap" style="max-width:820px">
  <section class="card" style="gap:14px;align-items:flex-start">
    <p class="eyebrow">${QKIND[run.kind]} · ${run.lvl === 'mix' ? 'alla nivåer' : run.lvl + '-nivå'}</p>
    <div style="display:flex;align-items:baseline;gap:14px;flex-wrap:wrap"><span class="qscore">${sc.got}<span class="muted" style="font-size:.5em"> / ${sc.of}</span></span><h1 style="margin:0">${head}</h1>${run.record ? '<span class="chip green">Nytt rekord</span>' : ''}</div>
    <p class="soft" style="margin:0">${sub}</p>
    <div class="chips">${LV.filter((l) => sc.per[l][1]).map((l) => `<span class="chip"><b style="color:var(--${l})">${l}</b>&nbsp;${sc.per[l][0]} av ${sc.per[l][1]}</span>`).join('')}<span class="chip">Längsta svit: ${run.top}</span></div>
    ${weak.length ? `<div style="display:flex;flex-direction:column;gap:6px"><span class="small muted">Typer att öva på</span><div class="chips">${weak.map((k) => `<a class="chip blue" href="#/karta" data-act="skill" data-k="${k}">${tx(SKILL[k].name)}</a>`).join('')}</div></div>` : ''}
    <div class="actions">${sc.missed.length ? `<button class="btn primary" data-act="quiz-retry">Gör om de ${sc.missed.length} missade</button>` : ''}<button class="btn ${sc.missed.length ? '' : 'primary'}" data-act="quiz-again">Ny runda</button><button class="btn ghost" data-act="quiz-new">Byt nivå</button></div>
  </section>
  ${missed ? `<section class="card"><b>Det här missade du</b>${missed}</section>` : ''}
</div>`;
  render('#/quiz', html);
}

/* ================= Provläge: inställning ================= */
function rng(seed) { let a = (seed * 2654435761) >>> 0 || 1; return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return (a >>> 0) / 4294967296; }; }
function pickExam(cfg) {
  const budget = cfg.len / 2;
  const target = { E: budget * cfg.mix[0] / 100, C: budget * cfg.mix[1] / 100, A: budget * cfg.mix[2] / 100 };
  // Med räknaren låst tas inte NP-uppgifter från Del C med, där digitala verktyg är tillåtna.
  let cands = TASKS.filter((t) => !allDup(t) && !hasInt(t) && inSrc(t, cfg.src) && !(cfg.locked && t.del === 'C'));
  if (cfg.unsolved) { const c2 = cands.filter((t) => taskStatus(t) !== 'ok'); if (c2.length) cands = c2; }
  const r = rng(cfg.seed || 1);
  cands = cands.map((t) => ({ t, k: r() })).sort((a, b) => a.k - b.k).map((x) => x.t);
  const def = { ...target }, picked = [];
  const gain = (t) => { const pt = lvlSum(t); let g = 0, size = 0; for (const l of LV) { const d = Math.max(0, def[l]); g += Math.min(pt[l], d) - 0.5 * Math.max(0, pt[l] - d); size += pt[l]; } return { g, size, pt }; };
  // Först: gå igenom i slumpad ordning och ta uppgifter som passar bra. Det ger variation.
  let used = 0;
  const cap = budget * 1.1;
  const take = (t, pt, size) => { picked.push(t); used += size; LV.forEach((l) => { def[l] -= pt[l]; }); };
  for (const t of cands) {
    const { g, size, pt } = gain(t);
    if (size && used + size <= cap && g >= size * 0.75) take(t, pt, size);
  }
  // Sedan: fyll ut med det som passar bäst.
  for (;;) {
    let best = null, bs = 0.01;
    for (const t of cands) {
      if (picked.includes(t)) continue;
      const { g, size, pt } = gain(t);
      if (!size || used + size > cap) continue;
      // Uppgiften måste ge minst lika många poäng inom önskad fördelning som utanför.
      let inside = 0;
      for (const l of LV) inside += Math.min(pt[l], Math.max(0, def[l]));
      if (inside < size - inside) continue;
      if (g > bs) { bs = g; best = t; }
    }
    if (!best) break;
    const { size, pt } = gain(best);
    take(best, pt, size);
  }
  picked.sort((a, b) => a.n - b.n);
  const sum = { E: 0, C: 0, A: 0 };
  picked.forEach((t) => { const s = lvlSum(t); LV.forEach((l) => { sum[l] += s[l]; }); });
  const total = sum.E + sum.C + sum.A;
  const dur = total >= budget * 0.8 ? cfg.len : Math.max(10, Math.ceil(total * 2 / 5) * 5);
  return { ids: picked.map((t) => t.n), sum, total, dur, target };
}
const MIXES = [['Som övningsprovet', [60, 30, 10]], ['Mer C', [30, 60, 10]], ['Bara E', [100, 0, 0]], ['Bara C', [0, 100, 0]], ['C och A', [0, 70, 30]], ['Bara A', [0, 0, 100]]];
function mixSummary(cfg) {
  const x = pickExam(cfg);
  const short = x.total < cfg.len / 2 * 0.8;
  return `<div style="display:flex;height:12px;border-radius:6px;overflow:hidden;gap:2px" aria-hidden="true">${LV.map((l) => x.sum[l] ? `<div style="flex:${x.sum[l]};background:var(--${l})"></div>` : '').join('')}</div>
    <div style="display:flex;gap:18px;font-size:14px;flex-wrap:wrap">${LV.map((l) => `<span><b style="color:var(--${l})">${x.sum[l]}</b> ${l}-poäng</span>`).join('')}</div>
    <div class="small soft" style="display:flex;flex-direction:column;gap:4px"><span>${x.ids.length} uppgifter: ${x.ids.map(tn).join(", ")}</span><span>Tid: ${x.dur} min, ca 2 min per poäng</span>
    ${short ? `<span style="color:var(--yellow)">Det finns inte fler uppgifter med den här fördelningen${cfg.unsolved ? ' som du inte redan klarat' : ''}, så provet blir kortare.</span>` : ''}</div>`;
}
function viewExamSetup() {
  const cfg = S.examCfg;
  const last = S.exams[S.exams.length - 1];
  const ongoing = S.exam && !S.exam.done;
  const unsaved = S.exam && S.exam.done && !S.exam.saved;
  const [e, c] = cfg.mix;
  const h1 = e, h2 = e + c;
  const html = `<div class="wrap">
  <div><h1>Provläge</h1><p class="muted" style="margin:4px 0 0;max-width:640px">Som det riktiga provet: ingen hjälp och ingen rättning förrän du lämnar in. Räkna på papper och skriv in svaren, eller rätta allt efteråt.</p></div>
  ${ongoing ? `<section class="card" style="border-color:rgba(244,166,106,.45)"><b>Du har ett prov som inte är inlämnat</b><span class="small soft">${S.exam.ids.length} uppgifter · ${fmtTime(timerLeft())} kvar</span><div class="actions"><a class="btn primary" href="#/prov/kor">Fortsätt provet</a><button class="btn ghost" data-act="exam-abort">Avbryt det</button></div></section>` : ''}
  ${unsaved ? `<section class="card" style="border-color:rgba(244,166,106,.45)"><b>Ditt senaste prov är inte rättat</b><div class="actions"><a class="btn primary" href="#/prov/resultat">Rätta provet</a></div></section>` : ''}
  <div class="row">
    <section class="card" style="flex:3 1 520px">
      <p class="eyebrow">1 · Hur lång tid har du?</p>
      <div class="row" style="gap:12px">${[[30, '8–10 uppgifter', 'Ca 15 poäng'], [60, 'Ca 15 uppgifter', 'Ca 30 poäng'], [120, 'Som på fredag', 'Ca 60 poäng']].map(([m, a, b]) => `<button class="opt" data-act="cfg-len" data-v="${m}" aria-pressed="${cfg.len === m}"><span class="big">${m === 120 ? '2 h' : m + ' min'}</span><span class="small muted">${a}<br>${b}</span></button>`).join('')}</div>
      <p class="eyebrow" style="margin-top:10px">2 · Vilken svårighetsgrad?</p>
      <span class="small muted">Dra i reglagen för att välja hur stor del av poängen som ska vara E, C och A.</span>
      <div class="mix" id="mix" data-h1="${h1}" data-h2="${h2}">
        <div class="seg3"><div data-seg="E" style="flex:${e};background:var(--E)">${e >= 12 ? 'E ' + e + ' %' : ''}</div><div data-seg="C" style="flex:${c};background:var(--C)">${c >= 12 ? 'C ' + c + ' %' : ''}</div><div data-seg="A" style="flex:${100 - h2};background:var(--A)">${100 - h2 >= 12 ? 'A ' + (100 - h2) + ' %' : ''}</div></div>
        <div class="handle" role="slider" tabindex="0" data-h="1" aria-label="Gräns mellan E och C" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${h1}" aria-valuetext="E ${e} procent" style="left:${h1}%"></div>
        <div class="handle" role="slider" tabindex="0" data-h="2" aria-label="Gräns mellan C och A" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${h2}" aria-valuetext="A ${100 - h2} procent" style="left:${h2}%"></div>
      </div>
      <div class="chips">${MIXES.map(([n, m]) => `<button class="chip ${m.join() === cfg.mix.join() ? 'blue' : ''}" style="border:0;cursor:pointer" data-act="cfg-mix" data-v="${m.join(',')}">${n}</button>`).join('')}</div>
      <p class="eyebrow" style="margin-top:10px">3 · Vilka uppgifter?</p>
      <div class="seg" role="group" aria-label="Uppgifter från" style="width:auto;align-self:flex-start;flex-wrap:wrap">${[['all', 'Alla'], ...SRC_OPTS].map(([v, t]) => `<button data-act="cfg-src" data-v="${v}" aria-pressed="${(cfg.src || 'all') === v}">${t}</button>`).join('')}</div>
      <p class="eyebrow" style="margin-top:10px">4 · Upplägg</p>
      <label class="check"><input type="checkbox" data-act="cfg" data-k="locked" ${cfg.locked ? 'checked' : ''}><span><b>Utan räknare</b><br><span class="small muted">Räknaren i appen är låst. Övningsprovet är skrivet som en Del A. Från nationella prov tas bara Del A och B med, där räknare inte är tillåten. Extrahäftet hoppas över, eftersom räknare är tillåten där.</span></span></label>
      <label class="check"><input type="checkbox" data-act="cfg" data-k="unsolved" ${cfg.unsolved ? 'checked' : ''}><span><b>Bara uppgifter jag inte har klarat</b><br><span class="small muted">Annars blandas alla. Dubbletter som 12 och 36 räknas som en.</span></span></label>
      <label class="check"><input type="checkbox" data-act="cfg" data-k="paper" ${cfg.paper ? 'checked' : ''}><span><b>Bara papper</b><br><span class="small muted">Inga rutor att skriva i. Du bedömer dig själv mot lärarens mall efteråt.</span></span></label>
      <div class="actions" style="padding-top:14px;border-top:1px solid var(--line)"><button class="btn primary" data-act="exam-start">Starta provet</button><a class="btn" href="#/prov/utskrift">Skriv ut provet</a><button class="btn ghost" data-act="cfg-seed">Blanda nya uppgifter</button><span class="small muted">Du kan pausa och fortsätta senare.</span></div>
    </section>
    <aside style="flex:2 1 300px;display:flex;flex-direction:column;gap:16px">
      <section class="card"><p class="eyebrow">Ditt prov</p><div id="mixsum">${mixSummary(cfg)}</div></section>
      <section class="card"><b>Förra provet</b>${last ? `<span class="small muted">${new Date(last.at).toLocaleDateString('sv-SE', { weekday: 'short', day: 'numeric', month: 'short' })} · ${last.len} min</span>
        <div style="display:flex;align-items:baseline;gap:10px"><span class="h" style="font-size:40px">${last.got.E + last.got.C + last.got.A}</span><span class="muted">av ${last.max.E + last.max.C + last.max.A} poäng</span></div>
        <div style="display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:14px">${LV.filter((l) => last.max[l]).map((l) => `<span class="muted">${l}</span><span>${last.got[l]} av ${last.max[l]}</span>`).join('')}<span class="muted">Tid</span><span>${last.used} min av ${last.len}</span></div>`
        : '<p class="small muted" style="margin:0">Här ser du hur det gick förra gången du gjorde ett prov.</p>'}</section>
    </aside>
  </div></div>`;
  render('#/prov', html, bindMix);
}
function bindMix() {
  const el = $('#mix'); if (!el) return;
  const cfg = S.examCfg;
  let h1 = +el.dataset.h1, h2 = +el.dataset.h2, drag = null;
  const paint = () => {
    const e = h1, c = h2 - h1, a = 100 - h2;
    const segs = $$('[data-seg]', el);
    [[e, 'E'], [c, 'C'], [a, 'A']].forEach(([v, l], i) => { segs[i].style.flex = v; segs[i].textContent = v >= 12 ? l + ' ' + v + ' %' : ''; });
    const hs = $$('.handle', el);
    hs[0].style.left = h1 + '%'; hs[0].setAttribute('aria-valuenow', h1); hs[0].setAttribute('aria-valuetext', 'E ' + e + ' procent, C ' + c + ' procent');
    hs[1].style.left = h2 + '%'; hs[1].setAttribute('aria-valuenow', h2); hs[1].setAttribute('aria-valuetext', 'C ' + c + ' procent, A ' + a + ' procent');
  };
  const commit = () => {
    cfg.mix = [h1, h2 - h1, 100 - h2]; save();
    $('#mixsum').innerHTML = mixSummary(cfg);
    $$('[data-act="cfg-mix"]').forEach((b) => b.classList.toggle('blue', b.dataset.v === cfg.mix.join(',')));
  };
  const setFromX = (clientX) => {
    const r = el.getBoundingClientRect();
    let v = Math.round(((clientX - r.left) / r.width) * 20) * 5;
    v = Math.max(0, Math.min(100, v));
    if (drag === 'both') { if (v < h1) drag = 1; else if (v > h2) drag = 2; else return; }
    if (drag === 1) h1 = Math.min(v, h2); else h2 = Math.max(v, h1);
    paint();
  };
  el.addEventListener('pointerdown', (e) => {
    const hd = e.target.closest('.handle');
    if (hd) drag = h1 === h2 ? 'both' : +hd.dataset.h;
    else {
      const r = el.getBoundingClientRect(), v = ((e.clientX - r.left) / r.width) * 100;
      drag = Math.abs(v - h1) <= Math.abs(v - h2) && !(h1 === h2 && v > h2) ? 1 : 2;
    }
    el.setPointerCapture(e.pointerId);
    setFromX(e.clientX);
    e.preventDefault();
  });
  el.addEventListener('pointermove', (e) => { if (drag) setFromX(e.clientX); });
  const end = () => { if (drag) { drag = null; commit(); } };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('keydown', (e) => {
    const hd = e.target.closest('.handle'); if (!hd) return;
    const step = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 5 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -5 : 0;
    if (!step) return;
    e.preventDefault();
    // Ligger handtagen på varandra flyttas det som kan röra sig åt det hållet.
    const which = h1 === h2 ? (step < 0 ? '1' : '2') : hd.dataset.h;
    if (which === '1') h1 = Math.max(0, Math.min(h2, h1 + step)); else h2 = Math.max(h1, Math.min(100, h2 + step));
    paint(); commit();
  });
}

/* ================= Provläge: under provet ================= */
function startExam() {
  const cfg = S.examCfg;
  const x = pickExam(cfg);
  if (!x.ids.length) { toast('Hittade inga uppgifter. Prova en annan fördelning.'); return; }
  S.exam = { ids: x.ids, cfg: { ...cfg }, len: x.dur, at: Date.now(), answers: {}, i: 0, flags: {}, done: false };
  S.timer = { mode: 'exam', phase: 'work', dur: x.dur * 60, elapsed: 0, startedAt: Date.now(), running: true, round: 1 };
  cfg.seed = (cfg.seed || 1) + 1;
  save();
  go('#/prov/kor');
}
function examAnswered(n) {
  const ex = S.exam;
  return TASK[n].parts.some((p) => (ex.answers[p.id] || []).some((v) => String(v ?? '').trim() !== ''));
}
function viewExamRun() {
  const ex = S.exam;
  if (!ex || ex.done) return go('#/prov');
  const n = ex.ids[ex.i], t = TASK[n];
  const paper = ex.cfg.paper;
  const partsHtml = t.parts.map((p) => {
    const ans = ex.answers[p.id] || [];
    let f = '';
    if (!paper) {
      f = p.F.map((fd, fi) => {
        if (fd.t === 'choice') return `<div class="field"><span class="lab">${tx(fd.l || '')}</span><div class="choices">${fd.o.map((o, oi) => `<button type="button" data-act="ex-choose" data-pid="${p.id}" data-fi="${fi}" data-v="${oi}" aria-pressed="${String(ans[fi]) === String(oi)}">${tx(o)}</button>`).join('')}</div></div>`;
        return `<div class="field"><label class="lab" for="ex-${p.id}-${fi}">${tx(fieldLabel(p, fd))}</label><div class="inrow"><input id="ex-${p.id}-${fi}" data-ex="${p.id}" data-fi="${fi}" value="${esc(ans[fi] ?? '')}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(fd.ph || '')}"></div><div class="prev" id="xpv-${p.id}-${fi}"></div></div>`;
      }).join('');
      if (!p.F.length) f = '<span class="small muted">Lös på papper. Du bedömer den här själv efteråt.</span>';
    }
    return `<div class="part">${p.L || p.q ? `<div class="ph">${p.L ? `<b>${p.L})</b>` : ''}<div class="qtext">${tx(p.q)}</div></div>` : ''}${f}</div>`;
  }).join('');
  const html = `<div class="tlayout" style="max-width:1240px;margin:0 auto">
  <div class="tcol">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
      <div><p class="eyebrow">Provläge · ${ex.len} min${ex.cfg.locked ? ' · utan räknare' : ''}</p><span class="h" style="font-size:34px" data-exam-left>${fmtTime(timerLeft())}</span></div>
      <div class="actions"><button class="btn small" data-act="timer-toggle" data-timer-btn>Pausa</button><button class="btn small primary" data-act="exam-submit">Lämna in</button></div>
    </div>
    <div class="navgrid" aria-label="Uppgifter i provet">${ex.ids.map((m, i) => `<button data-act="ex-go" data-i="${i}" class="${i === ex.i ? 'cur' : ''} ${examAnswered(m) ? 'ans' : ''} ${ex.flags[m] ? 'flag' : ''}" aria-label="Uppgift ${tn(m)}${examAnswered(m) ? ', besvarad' : ''}">${tn(m)}</button>`).join('')}</div>
    <section class="card" style="gap:14px">
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><h2 style="margin-right:6px">Uppgift ${tn(n)}</h2>${lvlChips(t)}<span class="small muted" style="margin-left:auto">${ex.i + 1} av ${ex.ids.length}</span></div>
      ${t.i ? `<p class="qtext">${tx(t.i)}</p>` : ''}${t.fig ? `<div class="fig">${FIG[t.fig]()}</div>` : ''}
      ${paper ? '<span class="small muted">Räkna på papper. Du rättar när du har lämnat in.</span>' : ''}
      <div>${partsHtml}</div>
    </section>
    <div class="actions"><button class="btn small" data-act="ex-flag">${ex.flags[n] ? 'Avmarkera' : 'Markera för att titta igen'}</button><span class="sp"></span>
      ${ex.i > 0 ? '<button class="btn small" data-act="ex-step" data-d="-1" data-nav="prev">← Föregående</button>' : ''}
      ${ex.i < ex.ids.length - 1 ? '<button class="btn small primary" data-act="ex-step" data-d="1" data-nav="next">Nästa →</button>' : '<button class="btn small primary" data-act="exam-submit">Lämna in</button>'}</div>
    <p class="small muted hint"><span class="hint-kb">Tangentbord: ← och → byter uppgift.</span><span class="hint-touch">Svep åt vänster eller höger för att byta uppgift.</span></p>
  </div>
  ${toolsHtml({ locked: ex.cfg.locked, exam: true })}
</div>`;
  render('#/prov', html, () => $$('input[data-ex]').forEach(examPreview), '<a class="backlink" href="#/prov">← Lämna provet (det sparas och tiden går)</a>');
}
function examPreview(inp) {
  const p = PART[inp.dataset.ex], f = p.F[+inp.dataset.fi];
  const out = document.getElementById(`xpv-${p.id}-${inp.dataset.fi}`);
  if (!out) return;
  const r = M.preview(f, inp.value);
  out.innerHTML = r.err ? `<span class="err">${esc(r.err)}</span>` : r.tex ? '<span class="small muted">Jag läser: </span>' + texHtml(r.tex) : '';
}
function submitExam() {
  const ex = S.exam;
  const left = timerLeft();
  ex.done = true; ex.end = Date.now();
  ex.used = Math.max(1, Math.round((ex.len * 60 - left) / 60));
  ex.grade = {}; ex.auto = {};
  ex.ids.forEach((n) => TASK[n].parts.forEach((p) => {
    const ans = ex.answers[p.id] || [];
    const res = ex.cfg.paper ? [] : p.F.map((f, fi) => M.check(f, ans[fi]));
    const ok = !ex.cfg.paper && p.F.length && res.every((r) => r.ok === true);
    ex.auto[p.id] = res.map((r) => r.ok);
    ex.grade[p.id] = p.pts.map(() => !!ok);
  }));
  S.timer = null;
  save();
  go('#/prov/resultat');
}
function examScore(ex) {
  const got = { E: 0, C: 0, A: 0 }, max = { E: 0, C: 0, A: 0 };
  ex.ids.forEach((n) => TASK[n].parts.forEach((p) => p.pts.forEach((pt, i) => { max[pt.lvl]++; if (ex.grade[p.id][i]) got[pt.lvl]++; })));
  return { got, max };
}
function viewExamResult() {
  const ex = S.exam;
  if (!ex || !ex.done) return go('#/prov');
  const sc = examScore(ex);
  const rows = ex.ids.map((n) => {
    const t = TASK[n];
    return `<section class="card" style="gap:10px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><h3>Uppgift ${tn(n)}</h3>${lvlChips(t)}<a class="small" style="margin-left:auto" href="#/u/${n}">Öppna uppgiften</a></div>
      ${t.i ? `<div class="small soft">${tx(t.i)}</div>` : ''}
      ${t.parts.map((p) => {
        const ans = ex.answers[p.id] || [];
        const auto = ex.auto[p.id] || [];
        const mine = ex.cfg.paper ? '' : p.F.length ? p.F.map((f, fi) => {
          const v = f.t === 'choice' ? (ans[fi] !== undefined && ans[fi] !== '' ? plain(f.o[ans[fi]]) : '') : ans[fi];
          const mark = auto[fi] === true ? '<span style="color:var(--green)">✓</span>' : v ? '<span style="color:var(--red)">✗</span>' : '<span class="muted">–</span>';
          return `<div class="small">${mark} ${tx(fieldLabel(p, f))} ${v ? esc(v) : '<span class="muted">inget svar</span>'}</div>`;
        }).join('') : '';
        return `<div class="part" style="padding-top:10px">${p.L || p.q ? `<div class="ph">${p.L ? `<b>${p.L})</b>` : ''}<div class="small soft">${tx(p.q)}</div></div>` : ''}
          ${mine}<div class="answer"><span class="small muted">Svar</span><div>${tx(p.a)}</div></div>
          <div class="rubric">${p.pts.map((pt, i) => `<label><input type="checkbox" data-act="ex-rub" data-pid="${p.id}" data-i="${i}" ${ex.grade[p.id][i] ? 'checked' : ''} ${ex.saved ? 'disabled' : ''}><span>${tx(pt.txt)}</span><span class="pt lvl"><b class="${pt.lvl}">+${pt.lvl}<sub>${pt.ab}</sub></b></span></label>`).join('')}</div></div>`;
      }).join('')}</section>`;
  }).join('');
  const html = `<div class="wrap" style="max-width:900px">
  <section class="card" style="gap:14px"><p class="eyebrow">Provläge · ${ex.len} min</p>
    <h1>${ex.saved ? 'Resultat' : 'Rätta ditt prov'}</h1>
    <p class="soft" style="margin:0">${ex.saved ? 'Resultatet är sparat. Uppgifter du missade kommer tillbaka i repetitionen.' : ex.cfg.paper ? 'Jämför din lösning med svaret och kryssa i de punkter i lärarens mall som du klarade.' : 'Rätta svar är redan ikryssade. Kolla mot lärarens mall att din lösning uppfyller punkterna, och kryssa ur det du inte visade.'}</p>
    <div style="display:flex;gap:26px;flex-wrap:wrap;align-items:baseline" id="exsum">${examSumHtml(sc, ex)}</div>
    <div class="actions">${ex.saved ? '<a class="btn primary" href="#/prov">Nytt prov</a><button class="btn" data-act="exam-redo">Räkna om det jag missade</button>' : '<button class="btn primary" data-act="exam-save">Spara resultatet</button>'}</div></section>
  ${ex.saved ? examWeakHtml(ex) : ''}
  ${rows}</div>`;
  render('#/prov', html);
}
// Vilka typer av uppgifter tappade man poäng på i provet?
function examWeak(ex) {
  const by = {};
  ex.ids.forEach((n) => TASK[n].parts.forEach((p) => {
    const b = by[p.k] || (by[p.k] = { k: p.k, got: 0, max: 0 });
    p.pts.forEach((_, i) => { b.max++; if (ex.grade[p.id][i]) b.got++; });
  }));
  return Object.values(by).filter((b) => b.got < b.max).sort((a, b) => (b.max - b.got) - (a.max - a.got) || a.got / a.max - b.got / b.max);
}
function examWeakHtml(ex) {
  const w = examWeak(ex);
  if (!w.length) return `<section class="card"><b>Inga tappade poäng</b><p class="small soft" style="margin:0">Snyggt! Prova en svårare fördelning nästa gång, t.ex. mer C eller A.</p></section>`;
  const top = w.slice(0, 3).map((b) => b.k);
  return `<section class="card" style="gap:14px"><div><p class="eyebrow">Nästa steg</p><h2>Vad ska du öva på?</h2></div>
    <p class="small soft" style="margin:0">Här tappade du flest poäng. Ett pass med nya uppgifter av samma typ är det snabbaste sättet att täppa till luckorna.</p>
    <ul class="clean">${w.slice(0, 5).map((b) => `<li style="display:grid;grid-template-columns:1fr 120px 90px;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)"><span>${tx(SKILL[b.k].long)}</span><div class="bar"><i style="width:${100 * b.got / b.max}%;background:var(--blue)"></i></div><span class="small muted" style="text-align:right">${b.got} av ${b.max} p</span></li>`).join('')}</ul>
    <div class="actions"><button class="btn primary" data-act="exam-practice" data-k="${top.join(',')}">Öva på ${top.length === 1 ? 'den här typen' : `de ${top.length} svagaste typerna`}</button></div></section>`;
}
// Utskriftsvänligt prov: samma uppgifter som "Ditt prov" i provläget, med facit på en egen sida.
function viewPrint() {
  const cfg = S.examCfg, x = pickExam(cfg);
  const tasks = x.ids.map((n) => TASK[n]);
  // Poäng som på nationella prov: (E/C/A) för varje deluppgift.
  const eca = (parts) => { const s = { E: 0, C: 0, A: 0 }; parts.forEach((p) => p.pts.forEach((q) => s[q.lvl]++)); return `(${s.E}/${s.C}/${s.A})`; };
  const space = (p) => Math.min(280, 60 + p.pts.length * 50);
  const total = x.sum.E + x.sum.C + x.sum.A;
  const html = `<div class="printdoc">
  <div class="noprint pnote"><button class="btn primary" data-act="print">Skriv ut</button>
    <span>Välj "Spara som PDF" om du hellre vill ha en fil. Stäng av <b>Sidhuvud och sidfot</b> i utskriftsinställningarna så slipper du datum och webbadress på sidorna. Facit kommer på en egen sida sist.</span></div>
  <header class="ph-head">
    <div class="ph-top"><h1>Övningsprov i Matematik 4</h1><div class="ph-name">Namn: <span class="ph-line"></span></div></div>
    <div class="ph-info">
      <div><b>Område:</b> Kapitel 2, derivata</div>
      <div><b>Provtid:</b> ${x.dur} minuter</div>
      <div><b>Hjälpmedel:</b> ${cfg.locked ? 'Formelblad. Räknare är inte tillåten.' : 'Formelblad och räknare.'}</div>
      <div><b>Poäng:</b> Högst ${total} poäng, varav ${x.sum.E} E-poäng, ${x.sum.C} C-poäng och ${x.sum.A} A-poäng.</div>
    </div>
    <p class="ph-instr">Redovisa dina lösningar så att det går att följa hur du har tänkt. Poängen för varje uppgift står inom parentes som (E/C/A). Står det "Endast svar krävs" räcker det med svaret.</p>
  </header>
  ${tasks.map((t, i) => {
    const one = t.parts.length === 1 && !t.parts[0].L;
    return `<section class="pq">
    <div class="pq-row"><h3>${i + 1}.</h3><div class="pq-body">
      ${t.i ? `<p>${tx(t.i)}</p>` : ''}${t.fig ? `<div class="pfig">${FIG[t.fig]()}</div>` : ''}
      ${t.parts.map((p) => `<div class="pp"><div class="pp-q"><p>${p.L ? `<b>${p.L})</b> ` : ''}${tx(p.q || '')}</p><span class="pts">${eca([p])}</span></div><div class="ws" style="height:${space(p)}px"></div></div>`).join('')}
    </div></div>${one ? '' : `<div class="pq-sum">Uppgift ${i + 1}: ${eca(t.parts)}</div>`}</section>`;
  }).join('')}
  <section class="answers"><h2>Facit</h2>
    <p class="ph-instr">Bara svaren. Lösningar steg för steg finns i appen. Siffran inom hakparentes är uppgiftens nummer i appen.</p>
    ${tasks.map((t, i) => `<div class="pa"><div class="pa-n">${i + 1}. <span class="pa-app">[${tn(t.n)}]</span></div><div class="pa-body">${t.parts.map((p) => `<div>${p.L ? `<b>${p.L})</b> ` : ''}${tx(p.a)}</div>`).join('')}</div></div>`).join('')}
  </section>
  </div>`;
  render('#/prov', html);
}
function examSumHtml(sc, ex) {
  const tot = sc.got.E + sc.got.C + sc.got.A, max = sc.max.E + sc.max.C + sc.max.A;
  return `<span><span class="h" style="font-size:44px">${tot}</span> <span class="muted">av ${max} poäng</span></span>
    ${LV.filter((l) => sc.max[l]).map((l) => `<span><b style="color:var(--${l})">${l}</b> ${sc.got[l]} av ${sc.max[l]}</span>`).join('')}
    <span class="muted">Tid: ${ex.used} min av ${ex.len}</span>`;
}

/* ================= Formelblad ================= */
function viewSheet() {
  const exactCols = [['0', '0', '0', '1', '0'], ['30°', R`\frac{\pi}{6}`, R`\frac12`, R`\frac{\sqrt3}{2}`, R`\frac{1}{\sqrt3}`], ['45°', R`\frac{\pi}{4}`, R`\frac{1}{\sqrt2}`, R`\frac{1}{\sqrt2}`, '1'],
    ['60°', R`\frac{\pi}{3}`, R`\frac{\sqrt3}{2}`, R`\frac12`, R`\sqrt3`], ['90°', R`\frac{\pi}{2}`, '1', '0', R`\text{ej def.}`], ['120°', R`\frac{2\pi}{3}`, R`\frac{\sqrt3}{2}`, R`-\frac12`, R`-\sqrt3`],
    ['135°', R`\frac{3\pi}{4}`, R`\frac{1}{\sqrt2}`, R`-\frac{1}{\sqrt2}`, '-1'], ['150°', R`\frac{5\pi}{6}`, R`\frac12`, R`-\frac{\sqrt3}{2}`, R`-\frac{1}{\sqrt3}`], ['180°', R`\pi`, '0', '-1', '0']];
  const exact = `<div class="exact"><table><tbody>${['Grader', 'Radianer', R`$\sin v$`, R`$\cos v$`, R`$\tan v$`].map((h, r) => `<tr><th>${tx(h)}</th>${exactCols.map((c) => `<td>${r === 0 ? esc(c[0]) : texHtml(c[r])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const memo = [
    R`Tangentens lutning i $x=a$ är $k=f'(a)$. Punkten är $(a,\,f(a))$.`,
    R`$D\,\ln g(x)=\dfrac{g'(x)}{g(x)}$ och $D\,e^{g(x)}=g'(x)\,e^{g(x)}$. Båda följer av kedjeregeln.`,
    R`$D\,(ax+b)^n=n\,a\,(ax+b)^{n-1}$`,
    R`Logaritmlagarna gäller för ln också: $\ln a+\ln b=\ln ab$, $\ln a-\ln b=\ln\frac ab$, $\ln x^p=p\ln x$.`,
    R`Extrempunkter: lös $f'(x)=0$. Avgör med teckentabell eller $f''$: $f''<0$ max, $f''>0$ min.`,
    R`Största och minsta värde i ett intervall: jämför extrempunkterna med ändpunkterna.`,
    R`$a\sin kx+b$ varierar mellan $b-|a|$ och $b+|a|$.`
  ];
  const html = `<div class="wrap" style="max-width:940px">
  <div><h1>Formelblad</h1><p class="muted" style="margin:4px 0 0">Det som rör derivata från Skolverkets formelblad för Matematik 4, plus det du måste kunna utantill.</p></div>
  <div class="row">
    <section class="card" style="flex:1 1 420px"><b>Derivator</b>${derivTable()}<p class="small soft" style="margin:0">${tx(CHAIN)} ${tx(R`Eller $\dfrac{dy}{dx}=\dfrac{dy}{dz}\cdot\dfrac{dz}{dx}$.`)}</p>
      <p class="small soft" style="margin:0">${tx(R`Derivatans definition: $f'(a)=\lim\limits_{h\to0}\dfrac{f(a+h)-f(a)}{h}$`)}</p></section>
    <section class="card" style="flex:1 1 320px"><b>Utantill</b><span class="small muted">Står inte på formelbladet</span><ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px">${memo.map((m) => `<li>${tx(m)}</li>`).join('')}</ul></section>
  </div>
  <section class="card"><b>Trigonometri</b>
    <div class="row" style="gap:28px">${[R`$\sin^2v+\cos^2v=1$`, R`$\sin 2v=2\sin v\cos v$`, R`$\cos 2v=\cos^2v-\sin^2v$`, R`$\cos 2v=2\cos^2v-1=1-2\sin^2v$`, R`$\tan v=\dfrac{\sin v}{\cos v}$`].map((f) => `<span>${tx(f)}</span>`).join('')}</div>
    <b style="margin-top:8px">Exakta värden</b>${exact}</section>
  <div class="row">
    <section class="card" style="flex:1 1 300px"><b>Logaritmer</b><span>${tx(R`$y=e^x \Leftrightarrow x=\ln y$`)}</span><span>${tx(R`$\lg x+\lg y=\lg xy$, $\lg x-\lg y=\lg\dfrac xy$, $\lg x^p=p\lg x$`)}</span></section>
    <section class="card" style="flex:1 1 300px"><b>Räta linjen</b><span>${tx(R`$y=kx+m$ och $k=\dfrac{y_2-y_1}{x_2-x_1}$`)}</span><b>Andragradsekvationer</b><span>${tx(R`$x^2+px+q=0$ ger $x=-\dfrac p2\pm\sqrt{\left(\dfrac p2\right)^2-q}$`)}</span></section>
  </div>
  <p class="small muted">Källa: Formelblad matematik 4, © Skolverket. Bara de delar som rör kapitlet är med.</p></div>`;
  render('#/formelblad', html);
}

/* ================= Mer ================= */
function exportCode() {
  const data = { v: 1, parts: S.parts, tasks: S.tasks, days: S.days, missLog: S.missLog.slice(-60), exams: S.exams };
  return 'DM1-' + btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}
function importCode(code) {
  const c = String(code).trim();
  if (!c.startsWith('DM1-')) throw new Error('Koden ska börja med DM1-.');
  const d = JSON.parse(decodeURIComponent(escape(atob(c.slice(4)))));
  // Slå ihop: behåll den nyaste bedömningen per deluppgift.
  Object.entries(d.parts || {}).forEach(([id, p]) => { const cur = S.parts[id]; if (!cur || (p.g || 0) > (cur.g || 0)) S.parts[id] = p; });
  Object.entries(d.tasks || {}).forEach(([n, t]) => { S.tasks[n] = Object.assign({}, S.tasks[n], t); });
  S.days = [...new Set([...S.days, ...(d.days || [])])].sort();
  S.missLog = [...S.missLog, ...(d.missLog || [])].slice(-200);
  const seen = new Set(S.exams.map((e) => e.at));
  (d.exams || []).forEach((e) => { if (!seen.has(e.at)) S.exams.push(e); });
  S.exams.sort((a, b) => a.at - b.at);
  S.pass = null;
  save();
}
/* ================= Inställningar ================= */
const THEMES = [['glass', 'Frostat glas', 'Standard. Frostade kort över ett bergslandskap'], ['dark', 'Mörkt', 'Lugnt och mörkt'], ['light', 'Ljust', 'Bra i solljus'], ['auto', 'Som enheten', 'Mörkt eller ljust, som telefonen']];
const THEME_BAR = { dark: '#0B1320', light: '#F2F5F9', glass: '#0E1A30' };
const sysLight = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
function applyTheme() {
  const want = S.set.theme;
  const t = want === 'auto' ? (sysLight && sysLight.matches ? 'light' : 'dark') : want;
  document.documentElement.dataset.theme = t;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_BAR[t]);
  if (t === 'glass' && !document.querySelector('.scene')) document.body.insertAdjacentHTML('afterbegin', sceneSvg());
  applyBg();
}

/* Egen bakgrundsbild. Den sparas för sig (inte i framstegskoden) och bara på den här enheten. */
const BG_KEY = 'derivera-mera-bg';
function getBg() { try { return localStorage.getItem(BG_KEY) || ''; } catch (e) { return ''; } }
function applyBg() {
  const url = getBg();
  let el = document.querySelector('.bgimg');
  document.documentElement.classList.toggle('has-bg', !!url);
  document.documentElement.style.setProperty('--bgdim', String((S.set.bgDim || 0) / 100));
  if (!url) { if (el) el.remove(); return; }
  if (!el) { document.body.insertAdjacentHTML('afterbegin', '<div class="bgimg" aria-hidden="true"></div>'); el = document.querySelector('.bgimg'); }
  if (el._url !== url) { el.style.backgroundImage = `url("${url}")`; el._url = url; }
}
// Bilden görs mindre och sparas som JPEG, så att den får plats i webbläsarens lagring.
function loadBgFile(file) {
  if (!file || !/^image\//.test(file.type)) { toast('Välj en bildfil, till exempel JPG eller PNG.'); return; }
  const src = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(src);
    let url = '';
    for (const [max, q] of [[2400, .84], [1800, .8], [1300, .76]]) {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      url = c.toDataURL('image/jpeg', q);
      if (url.length < 1800000) break;
    }
    try { localStorage.setItem(BG_KEY, url); } catch (e) { toast('Bilden fick inte plats. Prova en mindre bild.'); return; }
    applyBg(); toast('Bakgrundsbilden är sparad.');
    if (location.hash === '#/installningar') { keepScroll = true; viewSettings(); }
  };
  img.onerror = () => { URL.revokeObjectURL(src); toast('Bilden gick inte att öppna. Prova en JPG eller PNG.'); };
  img.src = src;
}
if (sysLight && sysLight.addEventListener) sysLight.addEventListener('change', () => { if (S.set.theme === 'auto') applyTheme(); });
function sceneSvg() {
  // Bergssjö i skymning. Den ligger fast bakom appen och syns suddigt genom korten.
  return `<div class="scene" aria-hidden="true"><svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0C1730"/><stop offset=".38" stop-color="#22386A"/><stop offset=".58" stop-color="#6A5F8C"/><stop offset=".66" stop-color="#D08A62"/></linearGradient>
  <linearGradient id="g-lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9785E"/><stop offset=".25" stop-color="#3D4A73"/><stop offset="1" stop-color="#0A1222"/></linearGradient>
  <radialGradient id="g-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFC78F" stop-opacity=".9"/><stop offset=".35" stop-color="#F49A62" stop-opacity=".45"/><stop offset="1" stop-color="#F49A62" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-blue" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6EA2FF" stop-opacity=".55"/><stop offset="1" stop-color="#6EA2FF" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-teal" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#4FD1B0" stop-opacity=".35"/><stop offset="1" stop-color="#4FD1B0" stop-opacity="0"/></radialGradient></defs>
  <rect width="1600" height="660" fill="url(#g-sky)"/>
  <circle cx="300" cy="180" r="420" fill="url(#g-blue)"/>
  <circle cx="1450" cy="120" r="300" fill="url(#g-teal)"/>
  <circle cx="1060" cy="600" r="380" fill="url(#g-sun)"/>
  <g fill="#F4F7FF"><circle cx="180" cy="90" r="1.6" opacity=".7"/><circle cx="520" cy="60" r="1.3" opacity=".6"/><circle cx="760" cy="130" r="1.4" opacity=".5"/><circle cx="1230" cy="70" r="1.6" opacity=".7"/><circle cx="1500" cy="260" r="1.2" opacity=".5"/><circle cx="960" cy="40" r="1.2" opacity=".6"/></g>
  <path d="M0 560 L140 470 L260 520 L420 400 L560 500 L700 450 L820 520 L980 430 L1120 505 L1260 440 L1420 515 L1600 470 V660 H0Z" fill="#4A5A86" opacity=".9"/>
  <path d="M0 620 L180 540 L330 590 L520 520 L700 600 L900 540 L1080 610 L1280 545 L1460 600 L1600 560 V660 H0Z" fill="#2C3A63"/>
  <rect y="660" width="1600" height="340" fill="url(#g-lake)"/>
  <path d="M0 700 L180 780 L330 730 L520 800 L700 720 L900 780 L1080 710 L1280 775 L1460 720 L1600 760 V660 H0Z" fill="#2C3A63" opacity=".55"/>
  <g stroke="#FFD2A8" stroke-linecap="round" opacity=".45"><path d="M960 700 H1160" stroke-width="3"/><path d="M990 730 H1130" stroke-width="2"/><path d="M1020 765 H1100" stroke-width="2"/></g>
  <path d="M0 860 C300 800 560 900 860 850 S1360 820 1600 870 V1000 H0Z" fill="#0B1424" opacity=".7"/>
  </svg></div>`;
}
function bgCard() {
  const url = getBg();
  return `<section class="card"><b>Bakgrundsbild</b>
    <div class="bgset">
      <div class="bgprev ${url ? '' : 'none'}"${url ? ` style="background-image:url('${url}')"` : ''}>${url ? '' : '<span class="small muted">Ingen egen bild</span>'}</div>
      <div class="bgside">
        <p class="small soft" style="margin:0">Välj en egen bild som bakgrund. Den syns bakom appen i alla teman och passar bäst med <b>Frostat glas</b>. Bilden sparas bara på den här enheten och skickas ingenstans.</p>
        <div class="actions"><button class="btn small primary" data-act="bg-pick">${url ? 'Byt bild' : 'Välj bild'}</button><input type="file" accept="image/*" id="bg-file" hidden>${url ? '<button class="btn small" data-act="bg-clear">Ta bort bilden</button>' : ''}</div>
      </div>
    </div>
    ${url ? `<div class="setrow"><label for="bg-dim">Tona ner bilden</label><div class="bgdim"><input type="range" id="bg-dim" min="0" max="80" step="5" value="${S.set.bgDim}"><span id="bg-dim-v">${S.set.bgDim} %</span></div></div>` : ''}
  </section>`;
}
function viewSettings() {
  const st = S.set;
  const seg = (k, opts, cur) => `<div class="seg" role="group">${opts.map(([v, t]) => `<button data-act="set" data-k="${k}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${t}</button>`).join('')}</div>`;
  const html = `<div class="wrap" style="max-width:860px">
  <div><h1>Inställningar</h1><p class="muted" style="margin:4px 0 0">Sparas på den här enheten.</p></div>
  <a class="btn show-m" href="#/formelblad" style="align-self:flex-start">${icon('blad', 18)} Öppna formelbladet</a>
  <section class="card"><b>Tema</b>
    <div class="themes">${THEMES.map(([v, t, d]) => `<button class="theme" data-act="set" data-k="theme" data-v="${v}" aria-pressed="${st.theme === v}"><span class="sw sw-${v}"><i></i><i></i></span><b>${t}</b><span class="small muted">${d}</span></button>`).join('')}</div></section>
  ${bgCard()}
  <section class="card"><b>Pluggtimer</b>
    <div class="setrow"><span>Räkna i</span>${seg('work', [[20, '20 min'], [25, '25 min'], [30, '30 min'], [45, '45 min']], st.work)}</div>
    <div class="setrow"><span>Paus</span>${seg('brk', [[5, '5 min'], [10, '10 min'], [15, '15 min']], st.brk)}</div>
    <label class="check" style="margin-top:6px"><input type="checkbox" data-act="set-sound" ${st.sound ? 'checked' : ''}><span><b>Ljud när tiden är slut</b><br><span class="small muted">Ett kort pling när det är dags för paus och när pausen är slut.</span></span></label></section>
  <section class="card"><b>Uppgifter</b>
    <div class="setrow"><span>När du öppnar en uppgift</span>${seg('mode', [['type', 'Skriv in svaret'], ['paper', 'Räkna på papper']], S.mode)}</div></section>
  <h2 style="margin-top:10px">Mer</h2>
  <section class="card"><b>Flytta dina framsteg</b>
    <p class="small soft" style="margin:0">Allt sparas bara i den här webbläsaren. Vill du fortsätta på en annan enhet, kopiera koden här och klistra in den på den andra enheten. Framstegen slås ihop.</p>
    <textarea class="code" id="code-out" readonly aria-label="Din kod">${esc(exportCode())}</textarea>
    <div class="actions"><button class="btn small" data-act="code-copy">Kopiera koden</button></div>
    <label class="small muted" for="code-in">Klistra in en kod från en annan enhet</label>
    <textarea class="code" id="code-in" placeholder="DM1-…"></textarea>
    <div class="actions"><button class="btn small primary" data-act="code-import">Hämta in</button></div></section>
  <section class="card"><b>Som app på mobilen</b>
    <p class="small soft" style="margin:0">Öppna sidan i Safari (iPhone) eller Chrome (Android) och välj <b>Lägg till på hemskärmen</b>. Då öppnas den i helskärm och fungerar utan nät.</p></section>
  <section class="card"><b>Om uppgifterna</b>
    <p class="small soft" style="margin:0">Uppgifterna och bedömningen kommer från klassens övningsprov till kapitel 2 i Matematik 5000. Lösningarna i appen är skrivna på nytt. Där lösningsförslaget hade fel är det rättat: 27 (saknat x och visat att ${texHtml("f'(0)=0")}), 28c, 33 och 47 (ändpunkterna). Uppgifterna NP 1–${SRC_N.np} kommer från gamla nationella prov med bedömningsanvisningar, sammanställda av läraren. Extra 1–${SRC_N.ext} kommer från extrahäftet "Övningar tillämpningar derivata" med dess bedömningsanvisningar. Extra 1 och 5 är samma som NP 39 och 45.</p>
    <p class="small muted" style="margin:0">Dela bara länken med klassen. Uppgifterna får inte spridas vidare.</p></section>
  <section class="card"><b>Börja om</b><p class="small soft" style="margin:0">Tar bort alla dina framsteg på den här enheten.</p><div class="actions"><button class="btn small" data-act="reset">Nollställ allt</button></div></section>
  <p class="small muted" style="text-align:center;margin:0">Derivera mera · version ${APP_VERSION}</p>
  </div>`;
  render('#/installningar', html);
}

/* ================= Händelser ================= */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const pid = el.dataset.pid;
  switch (act) {
    case 'quick': startSession('quick', 'Snabbkoll', QUICK.slice(), '#/'); break;
    case 'quiz-lvl': quizState().lvl = el.dataset.v; save(); keepScroll = true; viewQuiz(); break;
    case 'quiz-start': startQuiz(el.dataset.v); break;
    case 'quiz-pick': quizPick(+el.dataset.v); break;
    case 'quiz-next': quizNext(); break;
    case 'quiz-quit': { const qs = quizState(); if (qs.run && !qs.run.done && qs.run.ans.length && !confirm('Avsluta quizet? Rundan sparas inte.')) break; qs.run = null; save(); viewQuiz(); break; }
    case 'quiz-retry': { const run = quizState().run; if (run) startQuiz('retry', quizScore(run).missed); break; }
    case 'quiz-again': { const run = quizState().run; startQuiz(run && run.kind !== 'retry' ? run.kind : 'quick'); break; }
    case 'quiz-new': quizState().run = null; save(); viewQuiz(); break;
    case 'start-pass': {
      const pass = currentPass();
      if (!S.session || S.session.ids.join() !== pass.ids.join()) S.session = { kind: 'pass', title: passName(pass), ids: pass.ids, back: '#/', started: Date.now() };
      save();
      const firstOpen = pass.ids.find((n) => taskStatus(TASK[n]) !== 'ok');
      if (firstOpen == null) { go('#/klart'); break; }
      if (!(S.timer && S.timer.running)) startTimer('pass');
      go('#/u/' + firstOpen);
      break;
    }
    case 'open-pass': { const pass = currentPass(); if (!sessionFor(+el.dataset.n)) { S.session = { kind: 'pass', title: passName(pass), ids: pass.ids, back: '#/', started: Date.now() }; save(); } break; }
    case 'next-pass': {
      S.pass = makeNextPass();
      if (!S.pass.ids.length) { save(); route(); break; }
      S.session = { kind: 'pass', title: passName(S.pass), ids: S.pass.ids, back: '#/', started: Date.now() };
      save();
      if (!(S.timer && S.timer.running)) startTimer('pass');
      go('#/u/' + S.pass.ids[0]);
      break;
    }
    case 'pass-lvl': {
      if (S.set.passLvl === el.dataset.v) break;
      S.set.passLvl = el.dataset.v;
      rebuildPass();
      keepScroll = true; route(); break;
    }
    case 'review': { const ids = [...new Set(dueParts().map((p) => p.task.n))]; startSession('review', 'Repetition', ids, '#/'); break; }
    case 'sim': S.examCfg.len = 60; S.examCfg.mix = [60, 30, 10]; save(); go('#/prov'); break;
    case 'skill': {
      e.preventDefault();
      const k = el.dataset.k;
      startSession('skill', SKILL[k].name + (passLvl() === 'mix' ? '' : ', ' + passLvl() + '-nivå'), skillSet(k), '#/karta');
      break;
    }
    case 'set': {
      const k = el.dataset.k, v = el.dataset.v;
      if (k === 'mode') S.mode = v;
      else S.set[k] = k === 'work' || k === 'brk' ? +v : v;
      if (k === 'theme') S.set.picked = true;
      save();
      if (k === 'theme') applyTheme();
      keepScroll = true; viewSettings();
      break;
    }
    case 'set-sound': S.set.sound = el.checked; save(); if (el.checked) beep(1); break;
    case 'nav-back': if (navStack.length > 1) { e.preventDefault(); history.back(); } break;
    case 'back': if (S.session && el.getAttribute('href') === S.session.back) { /* behåll sessionen */ } break;
    case 'flt': listFilter[el.dataset.f] = el.dataset.v; viewList(); break;
    case 'mode': S.mode = el.dataset.v; save(); keepScroll = true; viewTask(view.n); break;
    case 'check': checkPart(pid); break;
    case 'reveal': revealPart(pid); break;
    case 'choose': {
      const s = ps(pid); s.inputs = s.inputs || PART[pid].F.map(() => '');
      saveInputs(pid); s.inputs[+el.dataset.fi] = el.dataset.v; save();
      const o = view.open[pid]; if (o && o.res) o.res[+el.dataset.fi] = null;
      rerenderPart(pid); break;
    }
    case 'rub': {
      const p = PART[pid];
      const boxes = $$(`input[data-act="rub"][data-pid="${CSS.escape(pid)}"]`);
      const pts = p.pts.map((_, i) => !!(boxes[i] && boxes[i].checked));
      gradePart(pid, pts);
      const sum = document.getElementById('sum-' + pid);
      if (sum) sum.textContent = pts.filter(Boolean).length + ' av ' + p.pts.length + ' poäng';
      break;
    }
    case 'help': {
      const t = TASK[view.n], p = helpPart(t), s = ps(p.id), l = +el.dataset.l;
      if (l === 3 && (s.help || 0) >= 3) s.steps = (s.steps || 1) + 1;
      else if (l === 3) s.steps = 1;
      const before = s.help || 0;
      s.help = Math.max(before, l);
      view.hp = p.id;
      save();
      $('#helpcard').innerHTML = helpCard(t);
      if (!before) rerenderPart(p.id);
      break;
    }
    case 'hint': {
      const s = ps(pid);
      s.help = Math.max(s.help || 0, 1);
      view.hp = pid;
      save();
      rerenderPart(pid);
      $('#helpcard').innerHTML = helpCard(TASK[view.n]);
      break;
    }
    case 'help-part': view.hp = pid; $('#helpcard').innerHTML = helpCard(TASK[view.n]); break;
    case 'copy-ai': copyText(aiText(TASK[view.n])).then(() => toast('Kopierat! Klistra in i valfri AI.')); break;
    case 'flag': { const ts = tstate(view.n); ts.flag = !ts.flag; save(); el.textContent = ts.flag ? 'Flaggad som osäker' : 'Flagga som osäker'; el.classList.toggle('primary', ts.flag); break; }
    case 'timer-toggle': toggleTimer(); break;
    case 'timer-reset': resetTimer(); break;
    case 'key': calcPress(el.dataset.v === 'Ans' ? 'Ans' : el.dataset.v); break;
    case 'tools-open': {
      $('#tools').classList.add('open'); $('.sheet-back').classList.add('open');
      const target = document.getElementById(el.dataset.t);
      if (target) target.scrollIntoView({ block: 'start' });
      break;
    }
    case 'nav-mini': {
      S.set.navMini = !S.set.navMini; save();
      $('.app').classList.toggle('mini', S.set.navMini);
      const lab = S.set.navMini ? 'Visa hela menyn' : 'Minimera menyn';
      el.setAttribute('aria-label', lab); el.title = lab;
      break;
    }
    case 'reload': location.reload(); break;
    case 'upd-close': el.closest('.updbar').remove(); break;
    case 'print': window.print(); break;
    case 'exam-practice': {
      const ks = el.dataset.k.split(','), ex = S.exam;
      let ids = tasksForSkills(ks, ex.ids);
      if (ids.length < 3) ids = tasksForSkills(ks);
      startSession('skill', 'Öva efter provet', ids.slice(0, 8), '#/prov/resultat');
      break;
    }
    case 'session-end': if (confirm('Avsluta? Det du redan har gjort är sparat.')) { S.session = null; save(); viewHome(); } break;
    case 'tool-move': {
      const box = el.closest('.tool'), d = +el.dataset.d;
      const sib = d < 0 ? box.previousElementSibling : box.nextElementSibling;
      if (!sib || !sib.classList.contains('tool')) break;
      if (d < 0) sib.before(box); else sib.after(box);
      S.set.tools = $$('.tools .tool').map((t) => t.dataset.tool); save();
      el.focus();
      break;
    }
    case 'tools-close': $('#tools').classList.remove('open'); el.classList.remove('open'); break;
    case 'cfg-len': S.examCfg.len = +el.dataset.v; save(); keepScroll = true; viewExamSetup(); break;
    case 'cfg-src': S.examCfg.src = el.dataset.v; save(); keepScroll = true; viewExamSetup(); break;
    case 'cfg-mix': S.examCfg.mix = el.dataset.v.split(',').map(Number); save(); keepScroll = true; viewExamSetup(); break;
    case 'cfg-seed': S.examCfg.seed = (S.examCfg.seed || 1) + 1; save(); $('#mixsum').innerHTML = mixSummary(S.examCfg); break;
    case 'exam-start': if (S.exam && !S.exam.done && !confirm('Du har ett prov som inte är inlämnat. Starta ett nytt ändå?')) break; startExam(); break;
    case 'exam-abort': if (confirm('Avbryta provet? Dina svar sparas inte.')) { S.exam = null; S.timer = null; save(); viewExamSetup(); } break;
    case 'ex-go': S.exam.i = +el.dataset.i; save(); viewExamRun(); break;
    case 'ex-step': S.exam.i += +el.dataset.d; save(); viewExamRun(); break;
    case 'ex-flag': { const n = S.exam.ids[S.exam.i]; S.exam.flags[n] = !S.exam.flags[n]; save(); keepScroll = true; viewExamRun(); break; }
    case 'ex-choose': {
      const a = S.exam.answers[pid] || (S.exam.answers[pid] = []);
      a[+el.dataset.fi] = el.dataset.v; save();
      $$(`[data-act="ex-choose"][data-pid="${CSS.escape(pid)}"][data-fi="${el.dataset.fi}"]`).forEach((b) => b.setAttribute('aria-pressed', b === el));
      break;
    }
    case 'exam-submit': {
      const open = S.exam.ids.filter((n) => !examAnswered(n)).length;
      if (!S.exam.cfg.paper && open && !confirm(`${open} ${open === 1 ? 'uppgift saknar' : 'uppgifter saknar'} svar. Lämna in ändå?`)) break;
      if (S.exam.cfg.paper && !confirm('Lämna in och rätta provet?')) break;
      submitExam(); break;
    }
    case 'ex-rub': {
      const ex = S.exam; ex.grade[pid][+el.dataset.i] = el.checked; save();
      $('#exsum').innerHTML = examSumHtml(examScore(ex), ex); break;
    }
    case 'exam-save': {
      const ex = S.exam, sc = examScore(ex);
      ex.ids.forEach((n) => TASK[n].parts.forEach((p) => { const s = ps(p.id); s.inputs = s.inputs || (ex.answers[p.id] || []).slice(); gradePart(p.id, ex.grade[p.id], { exam: true }); }));
      S.exams.push({ at: ex.at, len: ex.len, used: ex.used, got: sc.got, max: sc.max, mix: ex.cfg.mix, ids: ex.ids });
      ex.saved = true; S.pass = null; save();
      toast('Sparat!'); keepScroll = true; viewExamResult(); break;
    }
    case 'exam-redo': {
      const ex = S.exam;
      const ids = ex.ids.filter((n) => TASK[n].parts.some((p) => !ex.grade[p.id].every(Boolean)));
      startSession('redo', 'Räkna om provet', ids, '#/prov');
      break;
    }
    case 'code-copy': copyText($('#code-out').value).then(() => toast('Koden är kopierad.')); break;
    case 'code-import':
      try { importCode($('#code-in').value); toast('Klart! Framstegen är inhämtade.'); viewSettings(); } catch (err) { toast('Koden fungerade inte. ' + (err.message || '')); }
      break;
    case 'bg-pick': { const f = $('#bg-file'); if (f) f.click(); break; }
    case 'bg-clear': try { localStorage.removeItem(BG_KEY); } catch (err) { /* tomt */ } applyBg(); keepScroll = true; viewSettings(); toast('Bakgrundsbilden är borttagen.'); break;
    case 'reset': if (confirm('Ta bort alla framsteg på den här enheten? Det går inte att ångra.')) { localStorage.removeItem(KEY); S = load(); go('#/'); } break;
  }
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.act === 'flt-k') { listFilter.k = el.value; viewList(); }
  if (el.id === 'bg-file') { loadBgFile(el.files && el.files[0]); el.value = ''; }
  if (el.id === 'bg-dim') save();
  if (el.dataset.act === 'cfg') { S.examCfg[el.dataset.k] = el.checked; save(); $('#mixsum').innerHTML = mixSummary(S.examCfg); }
});
document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset.pid && el.tagName === 'INPUT' && el.type !== 'checkbox') {
    updatePreview(el);
    el.classList.remove('ok', 'bad');
    clearTimeout(el._t); el._t = setTimeout(() => { saveInputs(el.dataset.pid); save(); }, 400);
  }
  if (el.dataset.ex) {
    const a = S.exam.answers[el.dataset.ex] || (S.exam.answers[el.dataset.ex] = []);
    a[+el.dataset.fi] = el.value; examPreview(el);
    clearTimeout(el._t); el._t = setTimeout(save, 400);
  }
  if (el.id === 'calc-in') { S.calc.expr = el.value; clearTimeout(el._t); el._t = setTimeout(save, 400); }
  if (el.id === 'bg-dim') { S.set.bgDim = +el.value; $('#bg-dim-v').textContent = el.value + ' %'; applyBg(); }
});
document.addEventListener('keydown', (e) => {
  const el = e.target;
  if (e.key === 'Enter' && el.dataset && el.dataset.pid && el.tagName === 'INPUT') { e.preventDefault(); checkPart(el.dataset.pid); }
  if (e.key === 'Enter' && el.id === 'calc-in') { e.preventDefault(); calcEval(); }
  // Pilarna byter uppgift, men inte när man skriver eller drar i ett reglage.
  if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !isTyping(el)) {
    const b = $(`[data-nav="${e.key === 'ArrowLeft' ? 'prev' : 'next'}"]`);
    if (b) { e.preventDefault(); b.click(); }
  }
  // Quiz: 1–4 eller A–D väljer svar, Enter går vidare.
  if (location.hash.startsWith('#/quiz') && !isTyping(el) && !e.altKey && !e.ctrlKey && !e.metaKey) {
    const k = e.key.toLowerCase(), v = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
    if (v >= 0) { const b = $(`[data-act="quiz-pick"][data-v="${v}"]:not(:disabled)`); if (b) { e.preventDefault(); b.click(); } }
    if (e.key === 'Enter' && el.tagName !== 'BUTTON' && el.tagName !== 'A') { const b = $('#qnext'); if (b) { e.preventDefault(); b.click(); } }
  }
  if (e.key === 'Escape') { const t = $('#tools.open'); if (t) { t.classList.remove('open'); $('.sheet-back').classList.remove('open'); } }
});

function isTyping(el) {
  return !!(el && el.closest && el.closest('input, textarea, select, [contenteditable], [role="slider"]'));
}
// Svep åt sidan i en uppgift eller i provet för att byta uppgift.
let swipe = null;
document.addEventListener('touchstart', (e) => {
  const t = e.target;
  if (e.touches.length !== 1 || !t.closest || !t.closest('.tcol') || t.closest('input, textarea, select, button, .mix, .exact, .fig, .navgrid, .katex-display, table')) { swipe = null; return; }
  swipe = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
}, { passive: true });
document.addEventListener('touchend', (e) => {
  if (!swipe) return;
  const dx = e.changedTouches[0].clientX - swipe.x, dy = e.changedTouches[0].clientY - swipe.y;
  const quick = Date.now() - swipe.t < 700;
  swipe = null;
  if (!quick || Math.abs(dx) < 80 || Math.abs(dy) > Math.abs(dx) * 0.5) return;
  const b = $(`[data-nav="${dx > 0 ? 'prev' : 'next'}"]`);
  if (b) b.click();
}, { passive: true });

/* ================= Start ================= */
if (S.session && !S.session.ids.every((n) => TASK[n])) S.session = null;
route();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // Har sidan redan en service worker och en ny tar över, finns en ny version: visa en notis.
  const hadCtrl = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtrl) showUpdate(); });
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').then((reg) => {
    // Leta efter uppdateringar när appen öppnas igen och var 30:e minut.
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
  }).catch(() => {}));
}
function showUpdate() {
  if ($('.updbar')) return;
  document.body.insertAdjacentHTML('beforeend', `<div class="updbar" role="status"><span>Det finns en ny version av appen.</span><button class="btn small primary" data-act="reload">Uppdatera</button><button class="btn small ghost" data-act="upd-close" aria-label="Stäng">✕</button></div>`);
}
})();
