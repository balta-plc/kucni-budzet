// Redline (kućni budžet): glavni kod. Sve radi u browseru; podaci ostaju na uređaju (localStorage).

// Link za donacije (samo web verzija). Npr. "https://paypal.me/tvojeime" ili "https://ko-fi.com/tvojeime".
// Prazno = dugme se ne prikazuje. U Google Play verziji se nikad ne prikazuje (pravila Playa).
const DONATE_URL = "";

// Povratne informacije: greške i prijedlozi idu u GitHub Issues ovog repozitorija (besplatno).
const APP_VER = "1.1";
const ISSUES = "https://github.com/balta-plc/kucni-budzet/issues/new";
const PLAY_URL = "https://play.google.com/store/apps/details?id=io.github.baltaplc.budzet";

const PDFW = "lib/pdf.worker.min.js";
const LINK = location.origin + location.pathname;
const WEB_URL = "https://balta-plc.github.io/kucni-budzet/";
const IS_TWA = (() => { try { if (document.referrer.indexOf("android-app://") === 0) sessionStorage.setItem("twa", "1"); return sessionStorage.getItem("twa") === "1"; } catch (e) { return false; } })();

// Android aplikacija (Capacitor): native.js postavi window.NATIVE kad radi u APK-u
const isApp = () => IS_TWA || !!window.NATIVE;
const p2 = n => String(n).padStart(2, "0");
const dk = d => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
const today = () => dk(new Date());
const curYM = () => today().slice(0, 7);
const shYM = (ym, k) => { let [y, m] = ym.split("-").map(Number); m += k; while (m < 1) { m += 12; y--; } while (m > 12) { m -= 12; y++; } return y + "-" + p2(m); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nid = () => "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const $ = s => document.getElementById(s);
const cap = s => s ? s.charAt(0).toLocaleUpperCase() + s.slice(1) : s;

// jezik, valuta, formati
const LANGS = { bs: "Bosanski", hr: "Hrvatski", sl: "Slovenščina", de: "Deutsch", it: "Italiano", en: "English" };
const LOC = { bs: "bs-BA", hr: "hr-HR", sl: "sl-SI", de: "de-DE", it: "it-IT", en: "en-IE" };
const CURS = ["EUR", "BAM", "CHF", "CZK", "DKK", "GBP", "HUF", "NOK", "PLN", "RON", "RSD", "SEK"];
function detLang() { const ls = navigator.languages || [navigator.language || "en"]; for (const l of ls) { const k = String(l).slice(0, 2).toLowerCase(); if (LANGS[k]) return k; if (k === "sr") return "bs"; } return "en"; }
function T(k, v) { let s = (I18N[LANG] && I18N[LANG][k]) != null ? I18N[LANG][k] : (I18N.en[k] != null ? I18N.en[k] : k); if (v) s = s.replace(/\{(\w+)\}/g, (m, x) => v[x] != null ? v[x] : m); return s; }

const DC = [{ id: "hrana", e: "🛒", l: 300 }, { id: "rezije", e: "🏠", l: 150 }, { id: "gorivo", e: "⛽", l: 150 }, { id: "auto", e: "🚗", l: 75 }, { id: "izlasci", e: "🎉", l: 75 }, { id: "zdravlje", e: "💊", l: 50 }, { id: "odjeca", e: "👕", l: 75 }, { id: "ostalo", e: "📦", l: 100 }];
let L = {}; try { L = JSON.parse(localStorage.getItem("budzet1") || "{}") || {}; } catch (e) { L = {}; }
let st = L.st && Array.isArray(L.st.cats) ? L.st : { budget: 0, cats: DC.map(c => Object.assign({}, c)) };
let TX = Array.isArray(L.tx) ? L.tx : [];
let view = "p", ym = curYM(), F = "", sh = null, SY = "";
let LANG = LANGS[st.lang] ? st.lang : detLang();
const CUR = () => st.cur || "EUR";
let TXV = 0; // raste sa svakom promjenom, da uvoz zna kad treba ponovo pročitati ranije troškove
const store = () => { TXV++; try { localStorage.setItem("budzet1", JSON.stringify({ st: st, tx: TX })); } catch (e) { SY = T("saveFail"); } pushWidget(); };
const saveL = () => { store(); if (window.NATIVE && NATIVE.account) NATIVE.account.changed(); };
// za sinhronizaciju (native.js): pročitaj i zamijeni podatke bez ponovnog slanja
window.APP = { get: () => ({ st: st, tx: TX }), set: (s2, tx) => { st = s2; TX = tx; if (LANGS[st.lang]) LANG = st.lang; store(); setupFmt(); applyTheme(); drawApp(); if (sh && sh.k !== "ed" && sh.k !== "imp") drawSh(); } };
const saveSt = saveL;

// Neki telefoni i Android WebView nemaju podatke za bosanski (pokažu "M12" i "1,234.50"),
// pa za bosanski koristimo hrvatski format brojeva i vlastite nazive mjeseci i dana.
const BS_M = ["januar", "februar", "mart", "april", "maj", "juni", "juli", "august", "septembar", "oktobar", "novembar", "decembar"];
const BS_D = ["nedjelja", "ponedjeljak", "utorak", "srijeda", "četvrtak", "petak", "subota"];
let NF, NI, CF, DEC = ",", CSYM = "€", NLOC = "en-IE";
function setupFmt() {
  NLOC = LOC[LANG];
  if (LANG === "bs") { try { if (new Intl.NumberFormat("bs-BA").format(1234.5) !== "1.234,5") NLOC = "hr-HR"; } catch (e) { NLOC = "hr-HR"; } }
  NF = new Intl.NumberFormat(NLOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  NI = new Intl.NumberFormat(NLOC, { maximumFractionDigits: 0 });
  CF = new Intl.NumberFormat(NLOC, { style: "currency", currency: CUR() });
  DEC = NF.formatToParts(1.5).find(p => p.type === "decimal").value;
  const cp = CF.formatToParts(1).find(p => p.type === "currency"); CSYM = cp ? cp.value : CUR();
  if (CUR() === "BAM") CSYM = "KM";
  document.documentElement.lang = LANG;
}
const fm = v => (v < 0 ? "−" : "") + NF.format(Math.abs(v));
const fk = v => (v < 0 ? "−" : "") + CF.formatToParts(Math.abs(v)).map(p => p.type === "currency" ? CSYM : p.value).join("");
const dOf = d => new Date(d + "T12:00:00");
const MN = i => LANG === "bs" ? cap(BS_M[i]) : cap(new Intl.DateTimeFormat(LOC[LANG], { month: "long" }).format(new Date(2020, i, 15)));
const MNs = i => LANG === "bs" ? BS_M[i].slice(0, 3) : new Intl.DateTimeFormat(LOC[LANG], { month: "short" }).format(new Date(2020, i, 15)).replace(".", "");
const ymL = ym => MN(+ym.slice(5) - 1) + " " + ym.slice(0, 4);
const dShort = d => LANG === "en" ? new Intl.DateTimeFormat(LOC.en, { day: "numeric", month: "short" }).format(dOf(d)) : (+d.slice(8)) + "." + (+d.slice(5, 7)) + ".";
const dLong = d => LANG === "bs" ? cap(BS_D[dOf(d).getDay()]) + ", " + (+d.slice(8)) + ". " + BS_M[+d.slice(5, 7) - 1] : cap(new Intl.DateTimeFormat(LOC[LANG], { weekday: "long", day: "numeric", month: "long" }).format(dOf(d)));

const cat = id => st.cats.find(c => c.id === id) || st.cats.find(c => c.id === "ostalo") || { id: "ostalo", l: 0 };
const cn = c => (I18N.en["c_" + c.id] != null ? T("c_" + c.id) : (c.n || c.id));
const budget = () => st.budget > 0 ? st.budget : st.cats.reduce((a, c) => a + (+c.l || 0), 0);
const inM = m => TX.filter(t => t.dt && t.dt.slice(0, 7) === m);
const sum = a => a.reduce((s, t) => s + (+t.a || 0), 0);
function upsert(t) { const i = TX.findIndex(x => x.id === t.id); if (i < 0) TX.push(t); else TX[i] = t; saveL(); }
function remove(id) { TX = TX.filter(x => x.id !== id); saveL(); }

// Ponavljajući troškovi: pravilo {id, n, a, c, day, from, done}. "done" je zadnji mjesec za koji je trošak već dodan,
// pa se obrisani automatski trošak ne vraća.
const dim = m => new Date(+m.slice(0, 4), +m.slice(5), 0).getDate();
const recDt = (r, m) => m + "-" + p2(Math.min(r.day, dim(m)));
const recOf = t => t && t.r ? (st.rec || []).find(r => r.id === t.r) : null;
function applyRec() {
  const rs = st.rec || []; if (!rs.length) return 0;
  const td = today(), cm = curYM(); let k = 0, ch = false;
  const nr = rs.map(r => {
    let m = r.done ? shYM(r.done, 1) : r.from, done = r.done, g = 0;
    while (m <= cm && g++ < 36) { const d = recDt(r, m); if (d > td) break; if (!TX.some(t => t.r === r.id && t.dt.slice(0, 7) === m)) { TX.push({ id: nid() + k, a: r.a, c: r.c, n: r.n, dt: d, ts: Date.now() + k, r: r.id }); k++; } done = m; m = shYM(m, 1); }
    if (done !== r.done) { ch = true; return Object.assign({}, r, { done: done }); } return r;
  });
  if (ch) { st = Object.assign({}, st, { rec: nr }); saveL(); }
  return k;
}
function setRec(t, on) {
  const rs = (st.rec || []).slice(), i = rs.findIndex(r => r.id === t.r);
  if (on) { const r = { id: i >= 0 ? rs[i].id : "r" + nid(), n: t.n, a: t.a, c: t.c, day: +t.dt.slice(8), from: i >= 0 ? rs[i].from : t.dt.slice(0, 7), done: i >= 0 && rs[i].done > t.dt.slice(0, 7) ? rs[i].done : t.dt.slice(0, 7) }; if (i >= 0) rs[i] = r; else rs.push(r); t.r = r.id; }
  else if (i >= 0) rs.splice(i, 1);
  st = Object.assign({}, st, { rec: rs });
}
function stopRec(id, b) { if (!sure(b)) return; st = Object.assign({}, st, { rec: (st.rec || []).filter(r => r.id !== id) }); saveL(); drawSh(); drawApp(); }
// prijedlozi: isti trgovac u bar 2 od zadnja 3 mjeseca, jednom mjesečno, sličan iznos (±15 %)
function recIdeas() {
  const cm = curYM(), ms = [shYM(cm, -2), shYM(cm, -1), cm], g = {}, has = new Set((st.rec || []).map(r => exKey(r.n)));
  if (typeof exKey !== "function") return [];
  TX.forEach(t => { if (!t.n || t.r || ms.indexOf(t.dt.slice(0, 7)) < 0) return; const e = exKey(t.n); if (!e || has.has(e)) return; (g[e] = g[e] || []).push(t); });
  return Object.keys(g).map(e => g[e]).filter(a => { const per = {}; a.forEach(t => per[t.dt.slice(0, 7)] = (per[t.dt.slice(0, 7)] || 0) + 1); const mo = Object.keys(per); if (mo.length < 2 || mo.some(m => per[m] > 1)) return false; const mn = Math.min(...a.map(t => +t.a)), mx = Math.max(...a.map(t => +t.a)); return mx <= mn * 1.15; })
    .map(a => a.sort((x, y) => x.dt.localeCompare(y.dt)).pop()).slice(0, 5);
}
function addIdea(id) { const t = TX.find(x => x.id === id); if (!t) return; setRec(t, true); saveL(); applyRec(); SY = T("recAdded", { n: t.n }); drawSh(); drawApp(); }

// Podsjetnik za uvoz: od izabranog dana u mjesecu, dok ne uvezeš izvod ili ne klikneš "Kasnije"
const remDay = () => st.remDay == null ? 2 : +st.remDay;
function remDue() { const d = remDay(); if (!d || !TX.length) return false; const cm = curYM(); return new Date().getDate() >= d && !(st.lastImp && st.lastImp >= cm + "-01") && st.remDis !== cm; }
function remLater() { st = Object.assign({}, st, { remDis: curYM() }); saveSt(); drawApp(); }
function setRem(v) { st = Object.assign({}, st, { remDay: +v }); saveSt(); syncNative(1); drawApp(); drawSh(); }

// Izgled: automatski (kao telefon), svijetli ili tamni
const DARKQ = matchMedia("(prefers-color-scheme: dark)");
const isDark = () => st.theme === "dark" || (st.theme !== "light" && DARKQ.matches);
function applyTheme() {
  const r = document.documentElement; if (st.theme === "dark" || st.theme === "light") r.dataset.theme = st.theme; else delete r.dataset.theme;
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = isDark() ? "#000000" : "#ffffff";
  if (window.NATIVE) NATIVE.theme(isDark());
}
function setTheme(t) { st = Object.assign({}, st, { theme: t }); saveSt(); applyTheme(); drawSh(); }
DARKQ.addEventListener && DARKQ.addEventListener("change", applyTheme);

// Android: widget i obavijest
let WT = 0;
function pushWidget() { if (!window.NATIVE) return; clearTimeout(WT); WT = setTimeout(() => { try { NATIVE.widget(widgetData()); } catch (e) {} }, 300); }
function widgetData() {
  const m = curYM(), s = sum(inM(m)), b = budget(), left = b - s, d = new Date(), dl = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1;
  return { title: MN(+m.slice(5) - 1), big: fk(b ? left : s), sub: b ? (left >= 0 ? T("leftOf", { b: fk(b) }) : T("overBy", { b: fk(b) })) : T("spentNoBudget"), line: b && left > 0 ? T("perDay", { v: fk(left / dl), d: dl }) : "", neg: b > 0 && left < 0, dark: isDark() };
}
function syncNative(ask) { if (!window.NATIVE) return; pushWidget(); NATIVE.remind(remDay(), T("remTitle"), T("remBody"), !!ask); }

// prikazi
function bigNum(v) { const p = NF.formatToParts(Math.abs(v)); let i = "", f = ""; let af = false; p.forEach(x => { if (x.type === "decimal") { af = true; f += x.value; } else if (af) f += x.value; else i += x.value; }); return esc(i) + "<small>" + esc(f) + " " + esc(CSYM) + "</small>"; }
function hdr(noMonth, title) {
  const bk = DRL && NAV.length ? '<button class="bk" onclick="back()" aria-label="' + T("back") + '">‹ ' + T("back") + "</button>" : "";
  if (noMonth) return '<div class="top">' + bk + '<span class="m">' + title + "</span></div>";
  return '<div class="top">' + bk + '<button onclick="mv(-1)" aria-label="' + T("prevM") + '">‹</button><span class="m">' + MN(+ym.slice(5) - 1) + '</span><span class="y">' + ym.slice(0, 4) + '</span><button onclick="mv(1)" aria-label="' + T("nextM") + '">›</button></div>';
}
function catRows(m) {
  const tx = inM(m);
  return st.cats.map(c => {
    const s = sum(tx.filter(t => cat(t.c).id === c.id)), l = +c.l || 0; if (!s) return "";
    const p = l ? s / l : 0, w = l ? Math.min(100, p * 100) : 100, cls = p >= 1 ? "o" : "";
    return '<button class="cr" onclick="flt(\'' + c.id + '\')"><span class="n">' + esc(cn(c)) + '</span><i class="' + cls + '"><b style="width:' + w.toFixed(1) + '%"></b>' + (p >= 1 ? "<u></u>" : "") + '</i><span class="v">' + fm(s) + (l ? "<small>" + T("of") + " " + NI.format(l) + "</small>" : "") + "</span></button>";
  }).join("");
}
function txRow(t) {
  const c = cat(t.c), id = esc(t.id);
  return '<div class="sw"><div class="swa"><button class="e" onclick="openEd(\'' + id + '\')">' + T("edit") + '</button><button class="d" data-del="' + id + '">' + T("del") + '</button></div><div class="swr" data-id="' + id + '" role="button" tabindex="0"><span class="g"><b>' + esc(t.n || cn(c)) + "</b><span>" + esc(cn(c)) + ", " + esc(dShort(t.dt)) + (recOf(t) ? '<span class="r">' + T("monthly") + "</span>" : "") + '</span></span><span class="a">−' + fm(+t.a) + "</span></div></div>";
}
function warnLine(tx) {
  let best = null, bp = 0;
  st.cats.forEach(c => { const l = +c.l || 0; if (!l) return; const p = sum(tx.filter(t => cat(t.c).id === c.id)) / l; if (p >= .8 && p > bp) { bp = p; best = c; } });
  if (!best) return "";
  return " <b>" + (bp >= 1 ? T("catOver", { c: cn(best) }) : T("catNear", { c: cn(best), p: Math.round(bp * 100) })) + "</b>";
}
function pregled() {
  const tx = inM(ym), s = sum(tx), b = budget(), left = b - s, isCur = ym === curYM();
  let h = hdr();
  h += '<div class="big' + (b && left < 0 ? " neg" : "") + '">' + bigNum(b ? left : s) + "</div>";
  h += '<p class="of">' + (b ? (left >= 0 ? T("leftOf", { b: fk(b) }) : T("overBy", { b: fk(b) })) : T("spentNoBudget")) + (b ? warnLine(tx) : "") + "</p>";
  if (b && isCur && left > 0) { const d = new Date(), dl = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1; h += '<p class="pd">' + T("perDay", { v: fk(left / dl), d: dl }) + "</p>"; }
  h += '<div class="acts"><label>' + T("importSt") + '<input type="file" accept="' + ACCEPT + '" hidden onchange="imp(this.files[0]);this.value=\'\'"></label>' + (isApp() ? '<button onclick="openRec()">' + T("recSec") + "</button>" : '<button onclick="openQR()">' + T("onPhone") + "</button>") + "</div>";
  if (isCur && remDue()) h += '<div class="tip">' + T("remTip", { m: ymL(shYM(ym, -1)) }) + ' <label class="lk" style="cursor:pointer;margin-right:14px">' + T("importSt") + '<input type="file" accept="' + ACCEPT + '" hidden onchange="imp(this.files[0]);this.value=\'\'"></label><button class="lk" onclick="remLater()">' + T("later") + "</button></div>";
  const rp = window.rsPlan ? rsPlan() : []; if (rp.length) h += '<button class="tip" onclick="resort()">' + T("tidyTip", { n: rp.length }) + " <b>" + T("tidy") + "</b></button>";
  if (!tx.length) return h + '<div class="ey">' + T("emptyMonth", { m: ymL(ym) }) + "<span>" + T("emptyHint") + '</span></div><p class="st">' + esc(SY || T("localNote")) + "</p>";
  h += '<div class="sec">' + T("categories") + "<span>" + T("spentLimit") + "</span></div>" + catRows(ym);
  const last = tx.slice().sort((a, b) => (b.dt + String(b.ts)).localeCompare(a.dt + String(a.ts))).slice(0, 6);
  return h + '<div class="sec">' + T("recent") + "<span>" + T("swipeHint") + "</span></div>" + last.map(txRow).join("") + '<p class="st">' + esc(SY || T("localNote")) + "</p>";
}
function troskovi() {
  let tx = inM(ym); if (F) tx = tx.filter(t => cat(t.c).id === F);
  let h = hdr() + '<div class="flt"><button class="' + (F ? "" : "on") + '" onclick="setF(\'\')">' + T("all") + "</button>" + st.cats.map(c => '<button class="' + (F === c.id ? "on" : "") + '" onclick="setF(\'' + c.id + '\')">' + esc(cn(c)) + "</button>").join("") + "</div>";
  if (!tx.length) return h + '<div class="ey">' + (F ? T("noneInCat") : T("none")) + "<span>" + T("emptyHint") + "</span></div>";
  h += '<p class="sum">' + T("countTotal", { n: tx.length, t: "<b>" + fk(sum(tx)) + "</b>" }) + "</p>";
  const g = {}; tx.forEach(t => { (g[t.dt] = g[t.dt] || []).push(t); });
  const td = today(), yd = (() => { const d = new Date(); d.setDate(d.getDate() - 1); return dk(d); })();
  return h + Object.keys(g).sort().reverse().map(d => {
    const a = g[d].sort((x, y) => (y.ts || 0) - (x.ts || 0));
    return '<div class="dh"><span>' + (d === td ? T("today") : d === yd ? T("yesterday") : esc(dLong(d))) + "</span><span>" + fm(sum(a)) + "</span></div>" + a.map(txRow).join("");
  }).join("");
}
let GR = "m";
function buckets() {
  if (GR === "w") { const out = [], t = new Date(); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); for (let k = 7; k >= 0; k--) { const s = new Date(t); s.setDate(s.getDate() - 7 * k); const e = new Date(s); e.setDate(e.getDate() + 6); const a = dk(s), b = dk(e); out.push({ l: s.getDate() + "." + (s.getMonth() + 1) + ".", v: sum(TX.filter(x => x.dt >= a && x.dt <= b)), on: k === 0 }); } return out; }
  if (GR === "y") { const y = ym.slice(0, 4); return Array.from({ length: 12 }, (_, i) => { const m = y + "-" + p2(i + 1); return { l: MNs(i), v: sum(inM(m)), on: m === ym, m: m }; }); }
  const out = []; for (let k = 5; k >= 0; k--) { const m = shYM(ym, -k); out.push({ l: MNs(+m.slice(5) - 1), v: sum(inM(m)), on: k === 0, m: m }); } return out;
}
function grafikon() {
  const bs = buckets(), mx = Math.max(1, ...bs.map(x => x.v)), b = budget();
  let h = hdr() + '<div class="seg">' + [["w", T("week")], ["m", T("month")], ["y", T("year")]].map(x => '<button class="' + (GR === x[0] ? "on" : "") + '" onclick="GR=\'' + x[0] + '\';drawApp()">' + x[1] + "</button>").join("") + "</div>";
  h += '<div class="sec">' + (GR === "w" ? T("last8w") : GR === "y" ? T("yearN", { y: ym.slice(0, 4) }) : T("last6m")) + "</div>";
  h += '<div class="cols">' + bs.map(x => '<button class="col' + (x.on ? " on" : "") + '"' + (x.m ? ' onclick="ym=\'' + x.m + '\';drawApp()"' : " disabled") + ' aria-label="' + esc(x.l) + " " + fm(x.v) + '"><em>' + (x.v ? NI.format(x.v) : "") + '</em><i style="height:' + (x.v / mx * 85).toFixed(1) + '%"></i></button>').join("") + '</div><div class="cl">' + bs.map(x => '<span class="' + (x.on ? "on" : "") + '">' + esc(x.l) + "</span>").join("") + "</div>";
  const cur = bs.find(x => x.on) || bs[bs.length - 1], ci = bs.indexOf(cur), prev = ci > 0 ? bs[ci - 1].v : 0, fl = bs.filter(x => x.v > 0), avg = fl.length ? fl.reduce((a, x) => a + x.v, 0) / fl.length : 0, tot = bs.reduce((a, x) => a + x.v, 0);
  h += '<div class="kv"><span>' + (GR === "w" ? T("thisWeek") : GR === "y" ? T("wholeYear") : T("thisMonth")) + "</span><b>" + fk(GR === "y" ? tot : cur.v) + '</b></div><div class="kv"><span>' + T("avg") + "</span><b>" + fk(avg) + "</b></div>";
  if (GR !== "y" && prev) { const d = prev - cur.v; h += '<div class="kv"><span>' + (GR === "w" ? T("vsPrevW") : T("vsPrevM")) + '</span><b class="' + (d >= 0 ? "" : "up") + '">' + (d >= 0 ? T("less", { v: fk(Math.abs(d)) }) : T("more", { v: fk(Math.abs(d)) })) + "</b></div>"; }
  if (b && GR === "m") h += '<div class="kv"><span>' + T("mBudget") + "</span><b>" + fk(b) + "</b></div>";
  const tx = inM(ym), s = sum(tx), bc = st.cats.map(c => ({ c: c, s: sum(tx.filter(t => cat(t.c).id === c.id)) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
  if (bc.length) h += '<div class="sec">' + T("whereGoes", { m: ymL(ym) }) + "<span>" + T("tapList") + "</span></div>" + bc.map(x => '<button class="cr" onclick="flt(\'' + x.c.id + '\')"><span class="n">' + esc(cn(x.c)) + '</span><i><b style="width:' + (x.s / bc[0].s * 100).toFixed(1) + '%"></b></i><span class="v">' + fm(x.s) + "<small>" + Math.round(x.s / s * 100) + "\u00a0%</small></span></button>").join("");
  return h;
}
function drawApp() {
  $("app").innerHTML = { p: pregled, t: troskovi, g: grafikon }[view]();
  const tb = (v, n) => '<button class="' + (view === v ? "on" : "") + '" onclick="go(\'' + v + '\')"' + (view === v ? ' aria-current="page"' : "") + ">" + n + "</button>";
  $("nav").innerHTML = tb("p", T("navHome")) + tb("t", T("navTx")) + tb("g", T("navStats")) + '<button onclick="openSet()">' + T("navSet") + '</button><button class="add" onclick="openAdd()" aria-label="' + T("newTx") + '">+</button>';
  $("nav").setAttribute("aria-label", T("nav"));
  document.title = T("appName");
}

// pokreti kao na iPhoneu: s lijeve ivice udesno = nazad, list povuci nadolje = zatvori
(() => {
  let t = null;
  addEventListener("touchstart", e => { t = null; if (e.touches.length !== 1) return; const p = e.touches[0], s = e.target.closest && e.target.closest("#ov .sh"); if (s) { if (s.scrollTop <= 0 || e.target.closest(".hn")) t = { k: "s", el: s, x: p.clientX, y: p.clientY, d: 0 }; return; } if (!sh && NAV.length && p.clientX < 30) t = { k: "b", x: p.clientX, y: p.clientY, d: 0 }; }, { passive: true });
  addEventListener("touchmove", e => {
    if (!t) return; const p = e.touches[0], dx = p.clientX - t.x, dy = p.clientY - t.y;
    if (!t.on) { if (t.k === "s" ? dy > 8 && dy > Math.abs(dx) : dx > 8 && dx > Math.abs(dy)) t.on = 1; else { if (Math.abs(dx) > 8 || Math.abs(dy) > 8) t = null; return; } }
    e.preventDefault();
    if (t.k === "s") { t.d = Math.max(0, dy); t.el.style.transition = "none"; t.el.style.transform = "translateY(" + t.d + "px)"; const b = document.querySelector("#ov .bkd"); if (b) b.style.opacity = String(Math.max(.15, 1 - t.d / 350)); }
    else { t.d = Math.max(0, dx); const a = $("app"); a.style.transition = "none"; a.style.transform = "translateX(" + t.d + "px)"; a.style.opacity = String(1 - t.d / innerWidth * .6); }
  }, { passive: false });
  const end = () => {
    if (!t) return; const o = t; t = null; if (!o.on) return;
    if (o.k === "s") { const b = document.querySelector("#ov .bkd"); o.el.style.transition = ""; if (o.d > 100) { o.el.style.transform = "translateY(100%)"; if (b) b.style.opacity = "0"; const k = sh; setTimeout(() => { if (sh === k) { sh = null; drawSh(); } }, 180); } else { o.el.style.transform = ""; if (b) b.style.opacity = ""; } }
    else { const a = $("app"); a.style.transition = "transform .18s ease-out,opacity .18s"; if (o.d > innerWidth * .28) { a.style.transform = "translateX(" + innerWidth + "px)"; a.style.opacity = "0"; setTimeout(back, 170); } else { a.style.transform = ""; a.style.opacity = ""; } }
  };
  addEventListener("touchend", end); addEventListener("touchcancel", end);
})();

// prevlačenje reda ulijevo otkriva Uredi/Obriši, dodir otvara uređivanje
(() => {
  let r = null, x0 = 0, y0 = 0, dx = 0, mvd = false, open = null; const W = 160;
  const setX = (el, x) => { el.style.transform = x ? "translateX(" + x + "px)" : ""; };
  document.addEventListener("pointerdown", e => { const el = e.target.closest(".swr"); if (open && open !== el) { setX(open, 0); open = null; } if (!el) return; r = el; x0 = e.clientX; y0 = e.clientY; dx = 0; mvd = false; });
  document.addEventListener("pointermove", e => { if (!r) return; const ddx = e.clientX - x0, ddy = e.clientY - y0; if (!mvd && Math.abs(ddx) > 8 && Math.abs(ddx) > Math.abs(ddy)) { mvd = true; r.classList.add("drag"); } if (!mvd) return; dx = Math.max(-W, Math.min(0, ddx + (open === r ? -W : 0))); setX(r, dx); });
  const end = () => { if (!r) return; const el = r; r = null; el.classList.remove("drag"); if (mvd) { if (dx < -60) { setX(el, -W); open = el; } else { setX(el, 0); if (open === el) open = null; } } };
  document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end);
  document.addEventListener("click", e => {
    const d = e.target.closest("[data-del]");
    if (d) { if (d.dataset.sure) { remove(d.dataset.del); open = null; drawApp(); } else { d.dataset.sure = 1; d.textContent = T("sure"); } return; }
    const el = e.target.closest(".swr"); if (!el) return; if (mvd) { mvd = false; return; } if (open === el) { setX(el, 0); open = null; return; } openEd(el.dataset.id);
  }, true);
  document.addEventListener("keydown", e => { const el = e.target.closest && e.target.closest(".swr"); if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openEd(el.dataset.id); } });
})();

// listovi
function qrSvg() { try { if (!window.qrcode) return ""; const q = qrcode(0, "M"); q.addData(LINK); q.make(); return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } catch (e) { return ""; } }
function openQR() { sh = { k: "qr" }; drawSh(); }
// Gotov obrazac za prijavu: verzija, jezik i uređaj se upišu sami, bez iznosa i bez podataka iz izvoda.
function fbLink(k) {
  const ua = navigator.userAgent, dev = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac/.test(ua) ? "macOS" : "other";
  const br = /CriOS|Chrome/.test(ua) ? "Chrome" : /FxiOS|Firefox/.test(ua) ? "Firefox" : /Safari/.test(ua) ? "Safari" : "other";
  const info = "\n\n---\nApp " + APP_VER + (isApp() ? " (Play)" : " (web)") + " · " + LANG + " · " + CUR() + " · " + dev + " · " + br + " · " + innerWidth + "×" + innerHeight;
  const body = k === "bug" ? T("fbBugBody") : T("fbIdeaBody");
  return ISSUES + "?labels=" + (k === "bug" ? "bug" : "enhancement") + "&title=" + encodeURIComponent(k === "bug" ? T("fbBugT") : T("fbIdeaT")) + "&body=" + encodeURIComponent(body + info);
}
function qrV() { const q = qrSvg(); return "<h2>" + T("onPhone") + '</h2><p class="sm">' + T("qrHint") + '</p><div class="qrw">' + (q || '<span class="sm mu">' + T("qrLoading") + "</span>") + '</div><p class="sm">' + T("qrInstall") + '</p><button class="sb" onclick="cl()">' + T("close") + "</button>"; }
function grab() { if (!sh) return; const n = $("fn"), d = $("fd"), r = $("frp"); if (n) sh.n = n.value; if (d) sh.dt = d.value; if (r) sh.rp = r.checked; }
function amtS() { const v = sh.kp || "0"; const [a, b] = v.split(","); return NI.format(+(a || "0")) + (b !== undefined ? DEC + b : "") + " " + CSYM; }
function edV() {
  const isE = !!sh.id;
  return "<h2>" + (isE ? T("editTx") : T("newTx")) + '</h2><div class="amt" id="amt">' + esc(amtS()) + '</div><div class="pk">' + st.cats.map(c => '<button class="' + (sh.c === c.id ? "on" : "") + '" data-c="' + c.id + '" onclick="pc(\'' + c.id + '\')">' + esc(cn(c)) + "</button>").join("") + "</div>" +
    '<div class="kp">' + ["1", "2", "3", "4", "5", "6", "7", "8", "9", ",", "0", "⌫"].map(k => '<button onclick="kp(\'' + k + '\')" aria-label="' + (k === "⌫" ? T("backspace") : k === "," ? T("decimal") : k) + '">' + (k === "," ? esc(DEC) : k) + "</button>").join("") + "</div>" +
    '<div class="fl"><input id="fn" class="in" placeholder="' + esc(T("descPh")) + '" value="' + esc(sh.n || "") + '" oninput="autoC(this.value)" style="flex:2" aria-label="' + esc(T("desc")) + '"><input id="fd" class="in" type="date" value="' + esc(sh.dt) + '" style="flex:1.3" aria-label="' + esc(T("date")) + '"></div>' +
    '<label class="tg"><input type="checkbox" id="frp"' + (sh.rp ? " checked" : "") + '>' + T("recEvery") + "</label>" +
    '<button class="pb" onclick="svEd()">' + T("save") + "</button>" + (isE ? '<button class="sb red" onclick="rmEd()">' + (sh.sure ? T("sureAgain") : T("delTx")) + "</button>" : "");
}
function setV() {
  const rules = Object.keys(st.rules || {}).length, n = inM(ym).length;
  return "<h2>" + T("settings") + "</h2>" + (SY ? '<p class="sm">' + esc(SY) + "</p>" : "") + accV() +
    '<div class="lab">' + T("langCur") + '</div><div class="two"><select class="in" onchange="setLang(this.value)" aria-label="' + T("lang") + '">' + Object.keys(LANGS).map(k => '<option value="' + k + '"' + (k === LANG ? " selected" : "") + ">" + LANGS[k] + "</option>").join("") + '</select><select class="in" onchange="setCur(this.value)" aria-label="' + T("currency") + '">' + CURS.map(k => '<option' + (k === CUR() ? " selected" : "") + ">" + k + "</option>").join("") + "</select></div>" +
    '<div class="lab">' + T("look") + '</div><div class="seg" style="margin-top:0">' + [["auto", T("thAuto")], ["light", T("thLight")], ["dark", T("thDark")]].map(x => '<button class="' + ((st.theme || "auto") === x[0] ? "on" : "") + '" onclick="setTheme(\'' + x[0] + '\')">' + x[1] + "</button>").join("") + "</div>" +
    '<div class="lab">' + T("mBudget") + " (" + esc(CSYM) + ')</div><input class="in" type="number" inputmode="decimal" min="0" step="10" value="' + (st.budget || "") + '" placeholder="' + esc(T("sumLimits", { v: fm(st.cats.reduce((a, c) => a + (+c.l || 0), 0)) })) + '" onchange="sb(this.value)" aria-label="' + T("mBudget") + '">' +
    '<div class="lab">' + T("limits") + " (" + esc(CSYM) + ")</div>" + st.cats.map((c, i) => '<div class="lim"><span style="flex:1">' + esc(cn(c)) + '</span><input class="in" type="number" inputmode="decimal" min="0" step="10" value="' + (+c.l || 0) + '" onchange="sl(' + i + ',this.value)" aria-label="' + esc(T("limitFor", { c: cn(c) })) + '"></div>').join("") +
    '<div class="lab">' + T("statement") + '</div><label class="pb">' + T("importSt") + '<input type="file" accept="' + ACCEPT + '" hidden onchange="imp(this.files[0]);this.value=\'\'"></label><p class="sm mu">' + T("importHint") + "</p>" +
    '<div class="lab">' + T("remSec") + '</div><select class="in" onchange="setRem(this.value)" aria-label="' + T("remSec") + '">' + [0, 1, 2, 3, 5, 10].map(d => '<option value="' + d + '"' + (d === remDay() ? " selected" : "") + ">" + (d ? T("remOn", { d: d }) : T("remOff")) + "</option>").join("") + '</select><p class="sm mu">' + (window.NATIVE ? T("remHintApp") : T("remHint")) + "</p>" +
    '<div class="lab">' + T("recSec") + '</div><button class="sb" onclick="openRec()">' + T("recOpen", { n: (st.rec || []).length }) + "</button>" +
    (rules ? '<p class="sm">' + T("rulesN", { n: rules }) + ' <button class="lk" onclick="fgt(this)">' + T("forget") + "</button></p>" : "") +
    '<div class="lab">' + T("backup") + '</div><button class="sb" onclick="bkp()">' + T("bkpSave") + '</button><label class="sb">' + T("bkpLoad") + '<input type="file" accept=".json,application/json" hidden onchange="rst(this.files[0]);this.value=\'\'"></label><button class="sb" onclick="cpCsv(this)">' + T("copyCsv") + "</button>" +
    (n ? '<button class="sb red" onclick="wipe(this)">' + T("wipeM", { m: ymL(ym), n: n }) + "</button>" : "") +
    '<div class="lab">' + T("moreSec") + "</div>" + (window.NATIVE ? "" : '<button class="sb" onclick="openQR()">' + T("onPhone") + "</button>") +
    (DONATE_URL && !isApp() ? '<a class="sb" href="' + esc(DONATE_URL) + '" target="_blank" rel="noopener">' + T("donate") + "</a>" : "") +
    (window.NATIVE ? '<a class="sb" href="' + PLAY_URL + '" target="_blank" rel="noopener">' + T("rate") + '</a><p class="sm mu">' + T("rateHint") + "</p>"
      : '<div class="lab">' + T("fbSec") + '</div><a class="sb" href="' + esc(fbLink("bug")) + '" target="_blank" rel="noopener">' + T("fbBug") + '</a><a class="sb" href="' + esc(fbLink("idea")) + '" target="_blank" rel="noopener">' + T("fbIdea") + '</a><p class="sm mu">' + T("fbHint") + "</p>") +
    '<a class="sb" href="' + (window.NATIVE ? WEB_URL + "privacy.html" : "privacy.html") + '" target="_blank" rel="noopener">' + T("privacy") + '</a><p class="sm mu" style="margin-top:14px">' + T("privNote") + "</p>";
}
// Račun (samo Google Play aplikacija): neobavezna prijava, kopija u oblaku i isti podaci na više telefona
const ACC = () => window.NATIVE && NATIVE.account;
function accV() {
  const a = ACC(); if (!a) return "";
  const u = a.user(), P = NATIVE.pro;
  if (P && P.on && !P.has()) return proV(u);
  if (!u) return '<div class="lab">' + T("accSec") + '</div><p class="sm">' + T("accWhy") + '</p><button class="pb" onclick="accGoogle()">' + T("accGoogle") + '</button><button class="sb" onclick="openMail()">' + T("accEmail") + "</button>" + (sh.err ? '<p class="sm" style="color:var(--red)">' + esc(sh.err) + "</p>" : "");
  const t = a.last() ? new Intl.DateTimeFormat(NLOC, { hour: "2-digit", minute: "2-digit" }).format(new Date(a.last())) : "";
  return '<div class="lab">' + T("accSec") + '</div><p class="sm">' + T("accIn", { e: esc(u.email || u.displayName || "") }) + "<br>" + (a.busy() ? T("accSyncing") : a.err() ? '<span style="color:var(--red)">' + T("accSyncErr") + "</span>" : t ? T("accSynced", { t: t }) : "") + "</p>" +
    '<div class="two"><button class="sb" onclick="accSync()">' + T("accSyncNow") + '</button><button class="sb" onclick="accOut(this)">' + T("accOut") + '</button></div><button class="sb red" onclick="accDel(this)">' + T("accDel") + '</button><p class="sm mu">' + T("accDelHint") + "</p>" + (sh.err ? '<p class="sm" style="color:var(--red)">' + esc(sh.err) + "</p>" : "");
}
// Redline Pro: ponuda kad nije kupljen. Prijavljen korisnik bez Pro (npr. nakon povrata novca) i dalje se može odjaviti i obrisati račun.
function proV(u) {
  const P = NATIVE.pro, pr = P.price(), er = sh.err ? '<p class="sm" style="color:var(--red)">' + esc(sh.err) + "</p>" : "";
  return '<div class="lab">Redline Pro</div><p class="sm">' + T("proWhy") + '</p><p class="sm mu">' + T("proOnce") + "</p>" +
    (P.pending() ? '<p class="sm">' + T("proPending") + "</p>" : '<button class="pb" onclick="proBuy()">' + (pr ? T("proBuy", { p: esc(pr) }) : T("proBuyNp")) + "</button>") +
    '<button class="sb" onclick="proRestore()">' + T("proRestore") + "</button>" + er +
    (u ? '<p class="sm">' + T("accIn", { e: esc(u.email || u.displayName || "") }) + '</p><div class="two"><button class="sb" onclick="accOut(this)">' + T("accOut") + '</button><button class="sb red" onclick="accDel(this)">' + T("accDel") + "</button></div>" : "");
}
const proErr = e => { const m = String(e && (e.code || e.message) || e); return /CANCEL/i.test(m) ? "" : /NETWORK|SERVICE|UNAVAILABLE|TIMEOUT/i.test(m) ? T("errNet") : T("proErr"); };
async function proBuy() { try { sh.err = ""; await NATIVE.pro.buy(); openSet(); } catch (e) { sh.err = proErr(e); drawSh(); } }
async function proRestore() { sh.err = ""; const ok = await NATIVE.pro.restore(); if (!ok) sh.err = T("proNone"); drawSh(); }
const authErr = e => { const m = String(e && (e.code || e.message) || e); return /wrong-password|invalid-credential|user-not-found|INVALID_LOGIN/i.test(m) ? T("errLogin") : /email-already/i.test(m) ? T("errExists") : /weak-password/i.test(m) ? T("errWeak") : /invalid-email/i.test(m) ? T("errMail") : /recent-login|requires-recent/i.test(m) ? T("errRecent") : /network/i.test(m) ? T("errNet") : /cancel/i.test(m) ? "" : T("errAuth"); };
async function accGoogle() { try { sh.err = ""; await ACC().google(); await ACC().sync(); openSet(); } catch (e) { sh.err = authErr(e); drawSh(); } }
function accSync() { ACC().sync(); drawSh(); }
async function accOut(b) { if (!sure(b)) return; await ACC().signOut(); openSet(); }
async function accDel(b) { if (!sure(b)) return; try { await ACC().remove(); SY = T("accDeleted"); openSet(); } catch (e) { sh.err = authErr(e); drawSh(); } }
function openMail() { sh = { k: "mail", e: "", err: "" }; drawSh(); }
function mailV() {
  return "<h2>" + T("accEmail") + '</h2><div class="lab">Email</div><input id="me" class="in" type="email" autocomplete="email" value="' + esc(sh.e || "") + '"><div class="lab">' + T("password") + '</div><input id="mp" class="in" type="password" autocomplete="current-password" minlength="6">' +
    (sh.err ? '<p class="sm" style="color:var(--red)">' + esc(sh.err) + "</p>" : "") + (sh.ok ? '<p class="sm">' + esc(sh.ok) + "</p>" : "") +
    '<button class="pb" onclick="mailGo(0)">' + T("signIn") + '</button><button class="sb" onclick="mailGo(1)">' + T("signUp") + '</button><button class="lk" style="margin-top:14px" onclick="mailGo(2)">' + T("forgotPw") + '</button><button class="sb" onclick="openSet()">' + T("back") + "</button>";
}
async function mailGo(k) {
  const e = ($("me").value || "").trim(), p = $("mp").value || ""; sh.e = e; sh.err = ""; sh.ok = "";
  if (!e) { sh.err = T("errMail"); drawSh(); return; }
  try {
    if (k === 2) { await ACC().reset(e); sh.ok = T("pwSent"); drawSh(); return; }
    if (k === 1) await ACC().emailUp(e, p); else await ACC().emailIn(e, p);
    await ACC().sync(); openSet();
  } catch (x) { sh.err = authErr(x); drawSh(); }
}
function openRec() { sh = { k: "rec" }; drawSh(); }
function recV() {
  const rs = st.rec || [], id = recIdeas();
  let h = "<h2>" + T("recSec") + '</h2><p class="sm mu">' + T("recHint") + "</p>";
  h += rs.length ? '<div class="ilist">' + rs.map(r => '<div class="rr"><span class="g"><b>' + esc(r.n || cn(cat(r.c))) + "</b><span>" + esc(cn(cat(r.c))) + ", " + T("recDay", { d: r.day }) + '</span></span><b>' + fm(+r.a) + '</b><button class="x" onclick="stopRec(\'' + esc(r.id) + '\',this)">' + T("recStop") + "</button></div>").join("") + "</div>" : '<p class="ey" style="padding-top:16px">' + T("recNone") + "</p>";
  if (id.length) h += '<div class="lab">' + T("recIdeas") + '</div><div class="ilist">' + id.map(t => '<div class="rr"><span class="g"><b>' + esc(t.n) + "</b><span>" + esc(cn(cat(t.c))) + ", " + T("recDay", { d: +t.dt.slice(8) }) + '</span></span><b>' + fm(+t.a) + '</b><button onclick="addIdea(\'' + esc(t.id) + '\')">' + T("recAdd") + "</button></div>").join("") + "</div>";
  return h + '<button class="pb" onclick="openAdd(1)">' + T("recNew") + '</button><button class="sb" onclick="cl()">' + T("close") + "</button>";
}
function drawSh() {
  if (!sh) { $("ov").innerHTML = ""; return; }
  const o = document.querySelector("#ov .sh"), sc = o && o.dataset.k === sh.k ? o.scrollTop : 0;
  $("ov").innerHTML = '<div class="bkd' + (o ? "" : " in") + '" onclick="cl()"></div><div class="sh' + (o ? "" : " in") + '" role="dialog" aria-modal="true" data-k="' + sh.k + '"><div class="hn"></div>' + ({ ed: edV, set: setV, imp: impV, qr: qrV, rec: recV, mail: mailV, wait: () => "<h2>" + T("reading") + '</h2><p class="sm" style="padding:16px 0">' + T("readingHint") + "</p>" }[sh.k])() + "</div>";
  if (sc) { const nn = document.querySelector("#ov .sh"); if (nn) nn.scrollTop = sc; }
}

// radnje
let NAV = [], DRL = 0;
function push() { NAV.push({ v: view, F: F, ym: ym, d: DRL }); if (NAV.length > 30) NAV.shift(); }
function slide(x) { const a = $("app"); a.style.transition = "none"; a.style.transform = "translateX(" + x + "px)"; a.style.opacity = ".4"; requestAnimationFrame(() => requestAnimationFrame(() => { a.style.transition = "transform .22s ease-out,opacity .22s"; a.style.transform = ""; a.style.opacity = ""; })); }
function go(v) { if (v !== view) { push(); DRL = 0; if (v === "t") F = ""; } view = v; drawApp(); scrollTo(0, 0); }
function mv(k) { ym = shYM(ym, k); drawApp(); }
function flt(c) { push(); F = c; view = "t"; DRL = 1; drawApp(); scrollTo(0, 0); slide(40); }
function setF(c) { F = c; drawApp(); }
function back() { const p = NAV.pop(); if (!p) return; view = p.v; F = p.F; ym = p.ym; DRL = p.d; drawApp(); scrollTo(0, 0); slide(-30); }
function cl() { const s = document.querySelector("#ov .sh"), b = document.querySelector("#ov .bkd"), k = sh; if (!s) { sh = null; drawSh(); return; } s.style.transform = "translateY(100%)"; if (b) b.style.opacity = "0"; setTimeout(() => { if (sh === k) { sh = null; drawSh(); } }, 190); }
function openAdd(rp) { sh = { k: "ed", rp: rp === 1, kp: "", c: F || (st.cats[0] && st.cats[0].id) || "ostalo", n: "", dt: ym === curYM() ? today() : ym + "-01" }; drawSh(); }
function openEd(id) { const t = TX.find(x => x.id === id); if (!t) return; sh = { k: "ed", cm: 1, id: id, kp: String((+t.a).toFixed(2)).replace(".", ",").replace(/,00$/, ""), c: cat(t.c).id, n: t.n || "", dt: t.dt, ts: t.ts, r: t.r, rp: !!recOf(t) }; drawSh(); }
function openSet() { sh = { k: "set" }; drawSh(); }
function pc(c) { grab(); sh.c = c; sh.cm = 1; drawSh(); }
function kp(k) { let v = sh.kp || ""; if (k === "⌫") v = v.slice(0, -1); else if (k === ",") { if (!v.includes(",")) v = (v || "0") + ","; } else { if (v.includes(",") && v.split(",")[1].length >= 2) return; if (v === "0") v = ""; if (v.replace(",", "").length < 9) v += k; } sh.kp = v; const a = $("amt"); if (a) a.textContent = amtS(); }
function svEd() {
  grab(); const a = parseFloat((sh.kp || "0").replace(",", "."));
  if (!(a > 0)) { const e = $("amt"); if (e) { e.style.color = "var(--red)"; setTimeout(() => { e.style.color = ""; }, 600); } return; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(sh.dt || "")) sh.dt = today();
  const nn = (sh.n || "").trim(), c = sh.c, id = sh.id || nid(), old = sh.id ? TX.find(t => t.id === sh.id) : null;
  // ako si sam izabrao kategoriju, aplikacija je pamti za taj naziv (i za sve buduće uvoze)
  const chose = nn && window.learn && (old ? old.c !== c : guess(nn) !== c);
  if (chose) learn(nn, c);
  const tx = { id: id, a: a, c: c, n: nn, dt: sh.dt, ts: sh.ts || Date.now() }; if (sh.r) tx.r = sh.r;
  if (sh.rp || recOf(tx)) setRec(tx, !!sh.rp);
  upsert(tx); if (sh.rp) applyRec();
  // isti trošak koji je ranije završio u "Ostalo" odmah prebaci u novu kategoriju
  if (chose && c !== "ostalo") {
    const e = exKey(nn), m = mkey(nn); let k = 0;
    TX.forEach(t => { if (t.id === id || t.c !== "ostalo" || !t.n) return; if ((e && exKey(t.n) === e) || (m && mkey(t.n) === m)) { t.c = c; k++; } });
    if (k) { saveL(); SY = T("alsoN", { n: k, c: cn(cat(c)) }); }
  }
  ym = sh.dt.slice(0, 7); sh = null; drawSh(); drawApp();
}
function rmEd() { if (!sh.sure) { grab(); sh.sure = 1; drawSh(); return; } remove(sh.id); sh = null; drawSh(); drawApp(); }
function sb(v) { st = Object.assign({}, st, { budget: Math.max(0, +v || 0) }); saveSt(); drawApp(); }
function sl(i, v) { const c = st.cats.slice(); c[i] = Object.assign({}, c[i], { l: Math.max(0, +v || 0) }); st = Object.assign({}, st, { cats: c }); saveSt(); drawApp(); }
function setLang(l) { if (!LANGS[l]) return; LANG = l; st = Object.assign({}, st, { lang: l }); saveSt(); setupFmt(); drawApp(); drawSh(); }
function setCur(c) { st = Object.assign({}, st, { cur: c }); saveSt(); setupFmt(); drawApp(); drawSh(); }
function cpCsv(b) {
  const rows = [[T("date"), T("category"), T("desc"), T("amount")]].concat(TX.slice().sort((a, b) => a.dt.localeCompare(b.dt)).map(t => [t.dt, cn(cat(t.c)), t.n || "", (+t.a).toFixed(2)]));
  const csv = rows.map(r => r.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(";")).join("\n");
  try { navigator.clipboard.writeText(csv).then(() => { b.textContent = T("copied", { n: TX.length }); }, () => { b.textContent = T("copyNo"); }); } catch (e) { b.textContent = T("copyNo"); }
}
function bkp() { const js = JSON.stringify({ app: "kucni-budzet", v: 2, st: st, tx: TX }, null, 1); if (window.NATIVE) { NATIVE.share("budget-" + today() + ".json", js).catch(() => { SY = T("copyNo"); openSet(); }); return; } const b = new Blob([JSON.stringify({ app: "kucni-budzet", v: 2, st: st, tx: TX }, null, 1)], { type: "application/json" }), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "budget-" + today() + ".json"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function rst(f) {
  if (!f) return; const r = new FileReader();
  r.onload = () => { try { const d = JSON.parse(String(r.result)); if (!d || !Array.isArray(d.tx) || !d.st || !Array.isArray(d.st.cats)) throw 0; if (!confirm(T("restoreQ", { a: TX.length, b: d.tx.length }))) return; st = d.st; TX = d.tx; if (LANGS[st.lang]) LANG = st.lang; saveL(); setupFmt(); SY = T("restored", { n: TX.length }); sh = null; drawSh(); drawApp(); } catch (e) { SY = T("badBackup"); openSet(); } };
  r.readAsText(f);
}
const sure = b => { if (b.dataset.s) return 1; b.dataset.s = 1; b.textContent = T("sureAgain"); return 0; };
function fgt(b) { if (!sure(b)) return; st = Object.assign({}, st, { rules: {} }); saveSt(); openSet(); }
function wipe(b) { if (!sure(b)) return; const ids = inM(ym).map(t => t.id); TX = TX.filter(t => !ids.includes(t.id)); saveL(); SY = T("wiped", { n: ids.length }); openSet(); drawApp(); }

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && sh) { cl(); return; }
  if (!sh || sh.k !== "ed" || document.activeElement && /INPUT|SELECT/.test(document.activeElement.tagName)) return;
  if (/^[0-9]$/.test(e.key)) kp(e.key); else if (e.key === "," || e.key === ".") kp(","); else if (e.key === "Backspace") kp("⌫"); else if (e.key === "Enter") svEd();
});

setupFmt(); applyTheme(); applyRec(); syncNative(0);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && applyRec()) drawApp(); });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
