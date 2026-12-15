// uvoz.js: uvoz izvoda iz banke (PDF, CSV, CAMT.053 XML, MT940) i prepoznavanje kategorije po opisu.
// Sve radi u browseru, fajl se nigdje ne šalje.
const ACCEPT = ".pdf,application/pdf,.csv,text/csv,.txt,.xml,application/xml,text/xml,.sta,.mt940,.940";

// opis -> kategorija
const nrm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/ł/g, "l").replace(/ø/g, "o").replace(/ß/g, "ss");
const GEN = new Set(("nakup s z sa kartico kartica karticom karticno placilo placanje pos eftpos purchase payment card mastercard maestro visa vpay debit debitna kreditna transakcija transaction " +
  "brezkontaktno beskontaktno contactless pay paypal sumup zettle ref reference referenca sklic namen opis to from sepa trajnik nakazilo nalog odliv kupovina trgovac merchant na u v pri dd doo sp " +
  "gmbh ag kg ltd inc llc sa sas sarl srl spa sl bv nv ab oy as sro si ba hr rs de at it fr es nl be pl cz sk hu ro eur bam km usd chf pln czk huf nlb otp nkbm www com net org online bill mktp tc " +
  "prejemnik placnik koda namena obroka obrok kartenzahlung kartenzahlungen lastschrift ueberweisung uberweisung gutschrift folgenr verfalld girocard zahlung einkauf " +
  "carte paiement achat prelevement virement cb pagamento bonifico carta addebito acquisto compra tarjeta pago recibo compras platnosc karta przelew zakup transakcja betaling pinbetaling " +
  "kortbetalning korttransaktion vasarlas platba nakup kartou " +
  "lj ljubljana celje maribor kranj koper velenje novo mesto ptuj sarajevo tuzla zenica mostar banja luka bihac zagreb split rijeka osijek beograd wien berlin munchen hamburg milano roma paris madrid").split(" "));
const words = n => nrm(n).replace(/(apple|google) pay/g, " ").replace(/[^a-z0-9&]+/g, " ").split(" ").filter(w => w.length > 1 && !/\d/.test(w) && !GEN.has(w));
function mkey(n) { const w = words(n); return !w.length ? "" : w[0].length > 2 ? w[0] : w.slice(0, 2).join(" "); }
function nice(n) {
  const a = String(n || "").replace(/\s+/g, " ").trim().split(" "); let i = 0;
  while (i < a.length - 1) { const w = nrm(a[i]).replace(/[^a-z0-9*&]/g, ""); if (!w || GEN.has(w) || /\d|\*/.test(w)) i++; else break; }
  return a.slice(i).filter(w => !/^[\d:.\/\-*#,]+$/.test(w) && !/^(EUR|BAM|KM|CHF|PLN|CZK|HUF|€)$/i.test(w) && !(/:$/.test(w) && GEN.has(nrm(w).replace(/[^a-z]/g, "")))).join(" ").slice(0, 90) || String(n || "").trim().slice(0, 90);
}
// Redoslijed je važan: prva kategorija koja se poklopi pobjeđuje.
const KW = [
  ["zdravlje", /lekarn|apotek|apothek|ljekarn|farmac|pharm|apteka|zdravstv|zdravnik|ambulant|poliklin|klinik|clinic|hospital|bolnic|\bdent|zahnarzt|zobo|optik|optic|vzajemna|dopolnilno|krankenkass|\barzt\b|medecin|fitx|fitnes|fitness|\bgym\b|telovadn|mcfit|basic.?fit|clever fit|urban sports/],
  ["pretplate", /claude|anthropic|openai|chatgpt|youtube|google play|google one|\bgoogle\b|apple\.com|apple com|icloud|itunes|playstation|\bpsn\b|xbox|nintendo|steam|netflix|spotify|disney|dazn|\bhbo|max\.com|sky ticket|wow tv|real.?debrid|use\.ai|audible|kindle|patreon|microsoft|adobe|prime video|amazon prime|canva|dropbox|\bvoyo\b|deezer|tidal|duolingo|storytel|nordvpn|proton/],
  ["izlasci", /restavr|restoran|restaurant|ristorante|restaurante|trattoria|osteria|gostil|gostion|gasthaus|gasthof|wirtshaus|kneipe|biergarten|brasserie|bistro|kavarn|caff|\bcafe|kafe|kafic|konditor|gelater|\bbar\b|\bpub\b|picerij|pizz|burek|cevap|kebab|doner|mc ?donald|burger|kfc|subway|starbucks|costa coffee|wolt|glovo|bolt food|lieferando|deliveroo|just ?eat|uber ?eats|foodora|takeaway|\bkino|cinema|\bcine\b|cineplex|kolosej|cinestar|theater|teatro|eventim|ticketmaster|bowling|hotel|hostel|booking|airbnb|ryanair|wizz|easyjet|lufthansa|flixbus/],
  ["gorivo", /\bpetrol\b|\bomv\b|\bmol\b|shell|\beni\b|agip|lukoil|gazprom|hifa|energopetrol|bencin|benzin|crpalk|pumpa|\bnis\b|\bina\b|\bavia\b|esso|tankstel|\bbp\b|\bq8\b|\baral\b|totalenergies|repsol|cepsa|galp|orlen|lotos|circle k|statoil|neste|\bst1\b|\bjet\b|tamoil|carburant|gasolinera|stazione di servizio|distributore|stacja paliw/],
  ["rezije", /elektro|energetik|energij|gen-i|\be3\b|strom|stadtwerke|energie|energy|electric|\bedf\b|engie|\benel\b|e\.?on\b|vattenfall|iberdrola|endesa|naturgy|plenitude|\ba2a\b|\bhera\b|\biren\b|\bpge\b|tauron|\benea\b|\bcez\b|innogy|\brwe\b|\bevn\b|wien energie|verbund|\bhep\b|vodovod|komunal|snaga|toplar|toplan|\bplin|\bgas\b|wasser|\bacqua\b|\bagua\b|\beau\b|miete|loyer|affitto|alquiler|czynsz|najemnin|stanarin|kirij|upravnik|rezervni sklad|nebenkosten|hausgeld|condominio|struj|smece|odvoz|telekom|telecom|telemach|vodafone|orange|telefonica|movistar|\bo2\b|\btim\b|wind ?tre|iliad|free mobile|\bsfr\b|bouygues|proximus|\bkpn\b|ziggo|t-?mobile|magenta|\bdrei\b|\ba1\b|telenor|telia|elisa|\bdigi\b|\bupc\b|\bt-?2\b|\bbob\b|m:?tel|eronet|internet|\brtv\b|rundfunk|canone rai|tv licen/],
  ["auto", /servis|werkstatt|vulkan|\bgume|reifen|pnevmat|tehnicni|tehnicki|\btuv\b|dekra|registr|osigur|zavarov|versicherung|assuranc|assicuraz|seguro|ubezpiecz|allianz|generali|uniqa|parkir|parking|parkhaus|parcheggi|aparcamiento|praonic|pralnic|waschanlage|car ?wash|\bamzs\b|\badac\b|oamtc|\bdars\b|vinjet|vignett|cestnin|putarin|autocest|avtocest|autobahn|\bmaut\b|peage|autostrad|telepass|autopista|\btoll|rezervni del|avtodel|autodel|ersatzteil|\bglob[ae]\b|prekrs|bussgeld/],
  ["odjeca", /\bzara\b|h ?& ?m\b|\bhm\b|waikiki|deichmann|\bccc\b|reserved|pepco|new yorker|c ?& ?a\b|\bkik\b|takko|bershka|pull ?& ?bear|stradivarius|\bmango|hervis|intersport|decathlon|humanic|\bnike\b|adidas|\bpuma\b|obut|obuca|sportisimo|zalando|about ?you|primark|uniqlo|asos|vinted|kiabi|celio|\bovs\b|calzedonia|tezenis|intimissimi|tally weijl|cropp|sinsay|snipes|foot ?locker|lacoste|tommy hilfiger|\blevi|s\.oliver|esprit|peek|breuninger/],
  ["kupovina", /amazon|amzn|\btemu|aliexpress|ebay|allegro|bol\.com|cdiscount|\bfnac|darty|media ?markt|saturn|euronics|\botto\b|ikea|jysk|xxxlutz|mobelix|moebelix|leroy merlin|castorama|\bobi\b|hornbach|bauhaus|\btoom\b|merkur|\btedi\b|shein|mimovrste|\bemag|lesnina|\bdm\b|rossmann|muller|mueller|douglas|sephora|\baction\b|tk ?maxx|flying tiger|tchibo|big ?bang|harvey norman|pohistv|namjestaj|namestaj/],
  ["hrana", /mercator|\bspar\b|interspar|eurospar|despar|lidl|hofer|aldi|\btus\b|jager|eurospin|konzum|bingo|amko|\brobot\b|\bhood\b|plodine|studenac|ribola|tommy|rewe|edeka|netto|\bpenny|kaufland|billa|carrefour|auchan|leclerc|intermarche|monoprix|franprix|\bcoop\b|conad|esselunga|\bpam\b|mercadona|\bdia\b|eroski|alcampo|albert heijn|\bjumbo\b|delhaize|colruyt|biedronka|zabka|\bdino\b|lewiatan|tesco|sainsbury|\basda\b|morrisons|\bica\b|willys|hemkop|\brema\b|\bkiwi\b|prisma|k-?market|maxima|\brimi\b|\biki\b|globus|\bprofi\b|mega image|\bcba\b|market|supermark|supermerc|supermarch|pekar|backer|baecker|boulanger|panific|panader|piekarn|mesnic|mesar|metzger|macelleria|boucherie|trgovin|lebensmittel|alimentar|epicerie|sadje|zelenjav|\bvoce|mlin|delikomat|selecta/]];
// MCC (šifra vrste trgovca) je ista u cijelom svijetu, pa ne zavisi od jezika
const MCC = [["hrana", [5411, 5422, 5441, 5451, 5462, 5499]], ["gorivo", [5541, 5542, 5983, 5172]], ["rezije", [4900, 4812, 4814, 4816]],
  ["pretplate", [4899, 5815, 5816, 5817, 5818, 5968]], ["izlasci", [5811, 5812, 5813, 5814, 7832, 7922, 7929, 7991, 7996, 7011, 4722, 4411, 4511]],
  ["zdravlje", [5912, 5122, 8011, 8021, 8031, 8041, 8042, 8043, 8049, 8050, 8062, 8071, 8099, 7997, 7298]],
  ["odjeca", [5611, 5621, 5631, 5641, 5651, 5655, 5661, 5681, 5691, 5697, 5698, 5699, 5137, 5139]],
  ["auto", [7523, 7531, 7534, 7535, 7538, 7542, 7549, 5511, 5521, 5531, 5532, 5533, 4784, 6300]],
  ["kupovina", [5200, 5211, 5251, 5261, 5300, 5309, 5310, 5311, 5331, 5399, 5712, 5719, 5722, 5732, 5734, 5735, 5942, 5945, 5964, 5965, 5969, 5977, 5999]]];
function mccCat(n) { const m = String(n || "").match(/\bmcc[\s:=#-]*(\d{4})\b/i); if (!m) return ""; const c = +m[1]; if (c >= 3000 && c <= 3999) return "izlasci"; const x = MCC.find(x => x[1].includes(c)); return x ? x[0] : ""; }
const NC = [{ id: "kupovina", e: "🛍️", l: 0 }, { id: "pretplate", e: "📺", l: 0 }];
function addCats() { const m = NC.filter(c => !st.cats.some(x => x.id === c.id)); if (!m.length) return; st = Object.assign({}, st, { cats: st.cats.filter(x => x.id !== "ostalo").concat(m, st.cats.filter(x => x.id === "ostalo")) }); saveSt(); }
// Učenje kategorija. Redoslijed:
// 1. tvoje izmjene u ovom uvozu i zapamćena pravila (tačan naziv, pa ključna riječ)
// 2. raniji troškovi s istim nazivom ili ključnom riječi (zadnji koji nije "Ostalo")
// 3. MCC kod  4. rječnik trgovaca  5. Ostalo
const exKey = n => { const k = nrm(nice(n)).replace(/[^a-z0-9&]+/g, " ").trim(); return k ? "=" + k : ""; };
let HIX = { v: -1 };
function hist() {
  if (HIX.v === TXV) return HIX;
  const ex = {}, km = {};
  TX.slice().sort((a, b) => (a.ts || 0) - (b.ts || 0)).forEach(t => { if (!t.c || t.c === "ostalo" || !t.n) return; const e = exKey(t.n), m = mkey(t.n); if (e) ex[e] = t.c; if (m) km[m] = t.c; });
  HIX = { v: TXV, ex: ex, km: km }; return HIX;
}
function byWord(map, w) { const k = Object.keys(map).filter(k => k[0] !== "=").sort((a, b) => b.length - a.length).find(k => w.includes(" " + k + " ")); return k ? map[k] : ""; }
function guessSrc(n, ov, extra) {
  const ok = id => id && st.cats.some(c => c.id === id) ? id : "";
  const e = exKey(n), w = " " + words(n + " " + (extra || "")).join(" ") + " ", R = Object.assign({}, st.rules || {}, ov || {}), H = hist();
  let id;
  if (id = ok(e && R[e]) || ok(byWord(R, w))) return [id, "rule"];
  if (id = ok(e && H.ex[e]) || ok(byWord(H.km, w))) return [id, "hist"];
  if (id = ok(mccCat(n + " " + (extra || "")))) return [id, "mcc"];
  const f = " " + nrm(n + " " + (extra || "")).replace(/(apple|google) pay/g, " ") + " ", x = KW.find(x => x[1].test(f));
  return [ok(x && x[0]) || "ostalo", "kw"];
}
function guess(n, ov, extra) { return guessSrc(n, ov, extra)[0]; }
// zapamti izbor: tačan naziv + ključna riječ
function learn(n, c) { const e = exKey(n), m = mkey(n), r = Object.assign({}, st.rules || {}); if (e) r[e] = c; if (m) r[m] = c; st = Object.assign({}, st, { rules: r }); }
// rep koji banka dopisuje svakom opisu (ime i adresa vlasnika računa) se uklanja
function comTail(ns) {
  const c = {}; ns.forEach(n => { const w = String(n || "").trim().split(/\s+/); for (let k = 3; k <= Math.min(10, w.length); k++) { const t = w.slice(-k).join(" "); c[t] = (c[t] || 0) + 1; } });
  let best = "", bn = 0, bw = 0; Object.keys(c).forEach(t => { const v = c[t], wn = t.split(" ").length; if (v >= Math.max(3, ns.length * .25) && (v > bn || v === bn && wn > bw)) { best = t; bn = v; bw = wn; } });
  return best && !KW.some(x => x[1].test(" " + nrm(best) + " ")) ? best : "";
}
const cutT = (n, tl) => { n = String(n || "").trim(); return tl && n.endsWith(tl) ? n.slice(0, -tl.length).trim() : n; };
function rsPlan() { const tl = comTail(TX.map(t => t.n)), out = []; TX.forEach(t => { const n = t.n || "", cut = tl && n.trim().endsWith(tl), n2 = cut ? nice(cutT(n, tl)) : n, c2 = t.c === "ostalo" || !st.cats.some(c => c.id === t.c) ? guess(n2) : t.c; if (n2 !== n || c2 !== t.c) out.push({ t: t, n: n2, c: c2 }); }); return out; }
function resort() { const p = rsPlan(), k = p.filter(x => x.c !== x.t.c).length; p.forEach(x => upsert(Object.assign({}, x.t, { n: x.n, c: x.c }))); SY = T("tidied", { n: p.length, k: k }); drawApp(); }
function autoC(v) { if (sh.cm) return; const g = guess(v); if (g === "ostalo") return; sh.c = g; document.querySelectorAll(".pk button").forEach(b => b.classList.toggle("on", b.dataset.c === g)); }

// brojevi i datumi u svim evropskim formatima
function pNum(s) {
  s = String(s || "").trim(); const tm = /[-−]\s*$/.test(s) && !/^[-−]/.test(s); s = s.replace(/[^\d,.\-−]/g, "").replace("−", "-"); if (tm) s = "-" + s.replace(/-+$/, ""); if (!s || s === "-") return NaN;
  const lc = s.lastIndexOf(","), ld = s.lastIndexOf(".");
  if (lc > -1 && ld > -1) s = lc > ld ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, ""); else if (lc > -1) s = s.replace(/\./g, "").replace(",", "."); return parseFloat(s);
}
function pDate(s) { s = String(s || "").trim(); let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return m[1] + "-" + p2(m[2]) + "-" + p2(m[3]); m = s.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2,4})/); if (m) { const y = m[3].length === 2 ? "20" + m[3] : m[3]; return y + "-" + p2(m[2]) + "-" + p2(m[1]); } m = s.match(/^(\d{4})(\d{2})(\d{2})$/); if (m) return m[1] + "-" + m[2] + "-" + m[3]; return ""; }

// CSV
function parseCSV(tx) {
  const lines = tx.replace(/^﻿/, "").split(/\r?\n/).filter(l => l.trim()); if (!lines.length) return [];
  const d = [";", "\t", ","].map(c => [c, lines[0].split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
  return lines.map(l => { const o = []; let cur = "", q = false; for (let i = 0; i < l.length; i++) { const ch = l[i]; if (q) { if (ch === '"' && l[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; } else if (ch === '"') q = true; else if (ch === d) { o.push(cur.trim()); cur = ""; } else cur += ch; } o.push(cur.trim()); return o; });
}
function setupImp(h, body) {
  const hn = h.map(nrm), fi = re => hn.findIndex(x => re.test(x));
  let di = fi(/datum|date|valut|buchung|wertstell|fecha|\bdata\b|kuupaev|paivam/);
  let ai = fi(/duguje|isplat|zadu|teret|breme|\bsoll\b|lastschrift|belastung|debit|addebit|uscit|cargo|obciaz|\baf\b|uttag/), debitCol = ai >= 0;
  if (ai < 0) ai = fi(/iznos|amount|betrag|montant|importo|importe|kwota|bedrag|belopp|castka|znesek|umsatz|promet/);
  let ci = debitCol ? hn.findIndex((x, i) => i !== ai && /potrazuje|uplat|priliv|dobro|\bhaben\b|gutschrift|credit|accredit|entrat|abono|uznan|\bbij\b|insattning/.test(x)) : -1;
  let ni = fi(/opis|svrha|descri|naziv|primalac|primatelj|prejemnik|merchant|detalj|transakc|verwendungszweck|buchungstext|empfanger|auftraggeber|beguenstigt|zahlungsempf|libelle|concepto|causale|tytul|omschrijving|naam|payee|tekst|text|name/);
  const smp = body.slice(0, 8);
  if (di < 0) di = h.findIndex((_, i) => smp.length && smp.every(x => pDate(x[i])));
  if (ai < 0) ai = h.findIndex((_, i) => i !== di && smp.filter(x => /\d[.,]\d{2}\b/.test(x[i] || "") && !isNaN(pNum(x[i]))).length >= smp.length * .6);
  const lt = i => smp.reduce((a, x) => a + ((x[i] || "").match(/[a-zčćšđž]/gi) || []).length, 0);
  if (ni < 0 || !lt(ni)) { let best = -1, bs = 0; h.forEach((_, i) => { if (i === di || i === ai || i === ci) return; const s = lt(i); if (s > bs) { bs = s; best = i; } }); if (best >= 0 || ni < 0) ni = best; }
  const neg = ai >= 0 && ci < 0 && body.some(x => pNum(x[ai]) < 0);
  if (di < 0 || ai < 0) { SY = T("csvBad"); openSet(); return; }
  sh = { k: "imp", I: { head: h, rows: body, di: di, ai: ai, ni: Math.max(0, ni), ci: ci, neg: neg, ov: {}, cc: {}, on: {} } }; drawSh();
}

// CAMT.052/053/054 (ISO 20022 XML), standard za izvode u cijeloj EU
function parseCamt(txt) {
  let doc; try { doc = new DOMParser().parseFromString(txt, "application/xml"); } catch (e) { return []; }
  if (doc.getElementsByTagName("parsererror").length) return [];
  const all = (el, n) => Array.from(el.getElementsByTagNameNS("*", n));
  const kid = (el, n) => Array.from(el.children).find(c => c.localName === n);
  const txtOf = (el, ...ns) => { for (const n of ns) { const x = all(el, n).map(e => e.textContent.trim()).filter(Boolean); if (x.length) return x.join(" "); } return ""; };
  return all(doc, "Ntry").map(e => {
    const amt = kid(e, "Amt"), a = Math.abs(parseFloat(String(amt ? amt.textContent : txtOf(e, "Amt")).replace(",", ".")));
    const cd = kid(e, "CdtDbtInd"), debit = (cd ? cd.textContent : "").trim() === "DBIT", rv = kid(e, "RvslInd"), rev = rv && rv.textContent.trim() === "true";
    const bd = kid(e, "BookgDt") || kid(e, "ValDt"), dt = bd ? pDate(txtOf(bd, "Dt", "DtTm").slice(0, 10)) : "";
    const pt = all(e, debit ? "Cdtr" : "Dbtr")[0], nm = pt ? txtOf(pt, "Nm") : "";
    const parts = [nm, txtOf(e, "Ustrd"), txtOf(e, "AddtlTxInf"), txtOf(e, "AddtlNtryInf")].filter(Boolean), seen = new Set();
    const n = parts.filter(p => { const k = nrm(p); if (seen.has(k)) return false; seen.add(k); return true; }).join(" ");
    let s = debit ? -1 : 1; if (rev) s = -s;
    return { dt: dt, n: n, a: Math.round(a * 100) / 100, s: s };
  }).filter(r => r.dt && r.a > 0);
}
// MT940 (SWIFT), stari ali još vrlo raširen format
function parseMt940(txt) {
  const out = []; let cur = null, in86 = false;
  txt.replace(/\r/g, "").split("\n").forEach(l => {
    if (/^:61:/.test(l)) { in86 = false; const m = l.match(/^:61:(\d{2})(\d{2})(\d{2})(\d{4})?(R?[CD])[A-Z]?(\d+,\d*)/); if (!m) { cur = null; return; } let s = /D$/.test(m[5]) ? -1 : 1; if (m[5][0] === "R") s = -s; cur = { dt: "20" + m[1] + "-" + m[2] + "-" + m[3], a: parseFloat(m[6].replace(",", ".")), s: s, n: "" }; out.push(cur); }
    else if (/^:86:/.test(l)) { if (cur) { cur.n = l.slice(4); in86 = true; } }
    else if (/^:\d{2}[A-Z]?:/.test(l) || /^-\}?$/.test(l)) in86 = false;
    else if (in86 && cur) cur.n += l;
  });
  out.forEach(r => {
    let n = r.n;
    if (/\?\d{2}/.test(n)) { const f = {}; n.split(/\?(\d{2})/).forEach((v, i, a) => { if (i % 2 === 1) f[v] = (f[v] || "") + (a[i + 1] || ""); }); const pur = ["20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "60", "61", "62", "63"].map(k => f[k] || "").join(""); n = ((f["32"] || "") + (f["33"] || "")) + " " + pur; }
    n = n.replace(/(EREF|KREF|MREF|CRED|DEBT|ABWA|ABWE|IBAN|BIC)\+\S*/g, " ").replace(/SVWZ\+/g, " ").replace(/\/(NAME|REMI|EREF|ORDP|BENM)\//g, " ").replace(/\s+/g, " ").trim();
    r.n = n; r.a = Math.round(r.a * 100) / 100;
  });
  return out.filter(r => r.a > 0 && /^\d{4}-\d{2}-\d{2}$/.test(r.dt));
}

function imp(f) {
  if (!f) return; if (f.type === "application/pdf" || /\.pdf$/i.test(f.name || "")) return impPdf(f);
  const r = new FileReader();
  r.onload = () => {
    const t = String(r.result);
    if (/<\?xml|<Document[\s>]/.test(t.slice(0, 2000)) || /\.xml$/i.test(f.name || "")) { const recs = parseCamt(t); if (!recs.length) { SY = T("xmlNone"); openSet(); return; } sh = { k: "imp", I: { rec: 1, recs: recs, ov: {}, cc: {}, on: {} } }; drawSh(); return; }
    if (/^:61:/m.test(t) && /^:20:|^:25:/m.test(t)) { const recs = parseMt940(t); if (!recs.length) { SY = T("csvBad"); openSet(); return; } sh = { k: "imp", I: { rec: 1, recs: recs, ov: {}, cc: {}, on: {} } }; drawSh(); return; }
    const rows = parseCSV(t); if (rows.length < 2) { SY = T("csvBad"); openSet(); return; } setupImp(rows[0], rows.slice(1));
  };
  r.readAsText(f);
}

// PDF izvod: redovi teksta -> transakcije (datum, cijeli opis iz više redova, iznos, trošak/uplata)
const MON = { jan: 1, feb: 2, mar: 3, apr: 4, maj: 5, may: 5, jun: 6, jul: 7, avg: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, dec: 12, mai: 5, dez: 12, fev: 2, avr: 4, aou: 8, gen: 1, mag: 5, giu: 6, lug: 7, ago: 8, set: 9, ott: 10, dic: 12, ene: 1, abr: 4, sty: 1, lut: 2, kwi: 4, cze: 6, lip: 7, sie: 8, wrz: 9, paz: 10, lis: 11, gru: 12 };
const DRE = /(\d{4})-(\d{1,2})-(\d{1,2})(?!\d)|(\d{1,2})[.\/-] ?(\d{1,2})[.\/-] ?(\d{4}|\d{2})(?!\d)|(\d{1,2})\.? ?([a-zäöüéèûôàç]{3,9})\.?,? (\d{4})(?!\d)|\b([a-z]{3,9})\.? (\d{1,2}),? (\d{4})(?!\d)|(\d{1,2})\.(\d{1,2})\.(?!\d)/gi;
const MRE = /([-−–+]?) ?(?:€|eur|bam|km|chf|pln|czk|huf)? ?(\d{1,3}(?:[., ' ]\d{3})+|\d+)([.,])(\d{2})(?!\d)(?![.,]\d)(?! ?%)(-(?!\d))?/gi;
const mkD = (y, m, d) => { y = +y; m = +m; d = +d; if (y < 100) y += 2000; return m >= 1 && m <= 12 && d >= 1 && d <= 31 && y > 1990 && y < 2100 ? y + "-" + p2(m) + "-" + p2(d) : ""; };
function dFrom(g, Y) {
  if (g[1]) return mkD(g[1], g[2], g[3]); if (g[4]) return mkD(g[6], g[5], g[4]);
  if (g[7]) { const m = MON[nrm(g[8]).slice(0, 3)]; return m ? mkD(g[9], m, g[7]) : ""; } if (g[10]) { const m = MON[nrm(g[10]).slice(0, 3)]; return m ? mkD(g[12], m, g[11]) : ""; }
  return g[13] && Y ? mkD(Y, g[14], g[13]) : "";
}
function tokL(l, Y) {
  const d = [], m = [], t = [];
  l.c.forEach(c => {
    const cw = c.w / Math.max(1, c.s.length); let s = c.s;
    s = s.replace(DRE, (...g) => { const o = g[g.length - 2], pc = c.s[o - 1] || "", v = (g[13] ? /[\d.,]/ : /\d/).test(pc) ? "" : dFrom(g, Y); if (!v) return g[0]; d.push({ v, x: c.x + cw * o }); return " ".repeat(g[0].length); });
    s = s.replace(MRE, (...g) => { const o = g[g.length - 2]; if (/[\d.,']/.test(s[o - 1] || "")) return g[0]; const v = parseFloat(g[2].replace(/\D/g, "") + "." + g[4]); m.push({ v: (/[-−–]/.test(g[1]) || g[5]) ? -v : v, x: c.x + cw * o, r: c.x + cw * (o + g[0].length) }); return " ".repeat(g[0].length); });
    const tx = s.replace(/\s+/g, " ").trim(); if (/[a-zčćšžđäöüéèàç]{2,}/i.test(tx)) t.push({ s: tx, x: c.x, r: c.x + c.w });
  });
  return { d, m, t };
}
const HK = [["d", /datum|date|valut|buchung|wertstell|fecha|\bdata\b/],
  ["o", /breme|duguje|isplat|zaduz|teret|odliv|money out|paid out|debit|izdat|odhod|\bsoll\b|lastschrift|belastung|ausgang|addebit|uscite|cargo|obciazen|wyplat|afschrijving|uttag/],
  ["i", /dobro|potrazuje|uplat|priliv|money in|paid in|credit|odobr|prihod|\bhaben\b|gutschrift|eingang|accredit|entrate|abono|uznani|wplat|bijschrijving|insattning/],
  ["b", /stanje|saldo|balance|kontostand|solde/],
  ["a", /iznos|znesek|amount|promet|vrijednost|vrednost|betrag|montant|importe|importo|kwota|bedrag|belopp|castka|umsatz/],
  ["n", /opis|namen|svrha|descri|naziv|prejemnik|primatelj|primalac|placnik|partner|detalj|podrob|merchant|payee|details|transakc|verwendungszweck|buchungstext|libelle|concepto|causale|tytul|omschrijving/]];
const SUMR = /zacetno stanje|koncno stanje|novo stanje|prejsnje stanje|stanje na dan|pocetno stanje|zavrsno stanje|novi saldo|stari saldo|saldo na dan|skupaj|ukupno|\btotal|opening balance|closing balance|anfangssaldo|endsaldo|alter kontostand|neuer kontostand|solde precedent|nouveau solde|ancien solde|saldo iniziale|saldo finale|saldo inicial|saldo final|saldo poczatkowe|saldo koncowe|beginsaldo|eindsaldo|\bsumme\b|\bgesamt|\btotale\b/;
const FOOT = /stran \d|page \d|seite \d|pagina \d|strona \d|\bod \d+\b|izpisek|izvod|statement|kontoauszug|releve|estratto|extracto|wyciag|afschrift|\bracun\b.*\bsi\d|iban/;
function pdfLn(items, p) {
  const its = items.filter(i => i.str && i.str.trim()).map(i => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width || 0, h: Math.abs(i.transform[3]) || Math.abs(i.transform[0]) || 8 })).sort((a, b) => b.y - a.y || a.x - b.x), L = [];
  its.forEach(i => { const l = L[L.length - 1]; if (l && Math.abs(l.y - i.y) <= Math.max(1.5, Math.min(l.h, i.h) * .45)) l.its.push(i); else L.push({ p, y: i.y, h: i.h, its: [i] }); });
  L.forEach(l => { l.its.sort((a, b) => a.x - b.x); const c = []; l.its.forEach(i => { const la = c[c.length - 1], g = la ? i.x - (la.x + la.w) : 99; if (la && g < Math.max(2, l.h * .5)) { la.s += (g > l.h * .12 && !/\s$/.test(la.s) ? " " : "") + i.s; la.w = i.x + i.w - la.x; } else c.push(Object.assign({}, i)); }); l.c = c; });
  return L;
}
function parseSt(lines) {
  const yc = {}; lines.forEach(l => l.c.forEach(c => (c.s.match(/\b20\d{2}\b/g) || []).forEach(y => { yc[y] = (yc[y] || 0) + 1; })));
  const Y = Object.keys(yc).sort((a, b) => yc[b] - yc[a])[0] || ""; let H = null, cur = null; const R = [];
  lines.forEach(l => {
    Object.assign(l, tokL(l, Y)); const tx = nrm(l.t.map(t => t.s).join(" "));
    const hk = l.t.map(t => { const h = HK.find(h => h[1].test(nrm(t.s))); return h ? { k: h[0], x: t.x, r: t.r } : null; }).filter(Boolean);
    if (!l.m.length && new Set(hk.map(h => h.k)).size >= 2 && hk.some(h => /[oiab]/.test(h.k))) { H = hk.filter(h => /[oiab]/.test(h.k)); cur = null; return; }
    if (l.d.length && l.m.length && !SUMR.test(tx)) { cur = { dt: l.d.sort((a, b) => a.x - b.x)[0].v, m: l.m, t: l.t.map(t => t.s), p: l.p, h: l.h, ly: l.y, n: 0, H }; R.push(cur); return; }
    if (cur && l.p === cur.p && !l.m.length && cur.n < 4 && cur.ly - l.y < cur.h * 2.8 && !SUMR.test(tx) && !FOOT.test(tx)) { cur.t.push(...l.t.map(t => t.s)); cur.n++; cur.ly = l.y; } else cur = null;
  });
  const O = []; let neg = 0;
  R.forEach(r => {
    const ms = r.m.slice().sort((a, b) => a.x - b.x); let a = 0, s = 0, b = null, ax = null, k = "u";
    if (r.H) {
      ms.forEach(m => { let bh = null, bd = 1e12; r.H.forEach(h => { const d = Math.max(0, h.x - m.r, m.x - h.r) * 1e4 + Math.abs(h.x + h.r - m.x - m.r); if (d < bd) { bd = d; bh = h; } }); m.k = bh.k; });
      const f = kk => ms.find(m => m.k === kk && m.v); let x;
      if (x = f("o")) { a = x.v; s = -1; k = "o"; } else if (x = f("i")) { a = x.v; s = 1; k = "i"; } else if (x = f("a")) { a = x.v; k = "a"; } const bb = ms.find(m => m.k === "b"); if (bb) b = bb.v; if (x) ax = x.x;
    } else { const nz = ms.filter(m => m.v); if (ms.length >= 2) { b = ms[ms.length - 1].v; const o = nz.find(m => m !== ms[ms.length - 1]); if (o) { a = o.v; ax = o.x; } } else if (nz.length) { a = nz[0].v; ax = nz[0].x; } }
    if (a < 0) { s = -1; neg = 1; } if (k === "o" || k === "i") a = Math.abs(a);
    if (a) O.push({ dt: r.dt, n: nice(r.t.join(" ")), a: Math.abs(a), s, b, ax, k });
  });
  if (neg) O.forEach(o => { if (!o.s && o.k !== "o") o.s = 1; });
  // stanje (saldo) poslije svake transakcije otkriva da li je trošak ili uplata
  const U = O.filter(o => !o.s && o.b != null);
  if (U.length > 2) {
    const near = (x, y) => Math.abs(x - y) < .011; let up = 0, dn = 0;
    for (let i = 1; i < O.length; i++) { const p = O[i - 1], c = O[i]; if (p.b == null || c.b == null) continue; if (near(Math.abs(c.b - p.b), c.a)) up++; if (near(Math.abs(p.b - c.b), p.a)) dn++; }
    const pairs = O.length - 1; if (Math.max(up, dn) >= Math.max(2, pairs * .5)) O.forEach((c, i) => { if (c.s) return; const p = up >= dn ? O[i - 1] : O[i + 1]; if (p && p.b != null && c.b != null && near(Math.abs(c.b - p.b), c.a)) c.s = c.b - p.b < 0 ? -1 : 1; });
    const ex = O.filter(o => o.s < 0), inc = O.filter(o => o.s > 0), av = a => a.reduce((s, o) => s + o.ax, 0) / a.length;
    if (ex.length && inc.length && Math.abs(av(ex) - av(inc)) > 20) O.forEach(o => { if (!o.s && o.ax != null) o.s = Math.abs(o.ax - av(ex)) < Math.abs(o.ax - av(inc)) ? -1 : 1; });
  }
  return O.map(o => ({ dt: o.dt, n: o.n, a: Math.round(o.a * 100) / 100, s: o.s }));
}
async function impPdf(f) {
  const lib = window.pdfjsLib;
  if (!lib) { SY = T("pdfLoading"); openSet(); return; }
  sh = { k: "wait" }; drawSh();
  try {
    try { lib.GlobalWorkerOptions.workerSrc = PDFW; } catch (e) {}
    const pdf = await lib.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise, ln = [];
    for (let p = 1; p <= pdf.numPages; p++) { const tc = await (await pdf.getPage(p)).getTextContent(); ln.push(...pdfLn(tc.items, p)); }
    const recs = parseSt(ln);
    if (!recs.length) { SY = T("pdfNone"); openSet(); return; }
    sh = { k: "imp", I: { rec: 1, recs: recs, ov: {}, cc: {}, on: {} } }; drawSh();
  } catch (e) { SY = T("pdfFail") + (e && e.name === "PasswordException" ? T("pdfLocked") : ""); openSet(); }
}

// pregled uvoza
function impRows() {
  const I = sh.I, ex = {}, hasL = x => /[a-zčćšžđ]{2,}/i.test(x || ""); TX.forEach(t => { const k = t.dt + "|" + (+t.a).toFixed(2); (ex[k] = ex[k] || []).push(t); });
  const src = I.rec ? I.recs : I.rows.map(x => {
    let v = pNum(x[I.ai]);
    if (I.ci >= 0) { if (isNaN(v) || !v) { const c = pNum(x[I.ci]); return { dt: pDate(x[I.di]), n: String(x[I.ni] || ""), a: Math.abs(c || 0), s: 1 }; } return { dt: pDate(x[I.di]), n: String(x[I.ni] || ""), a: Math.abs(v), s: -1 }; }
    return { dt: pDate(x[I.di]), n: String(x[I.ni] || ""), a: Math.abs(v), s: v < 0 ? -1 : I.neg ? 1 : 0 };
  }).filter(r => r.dt && r.a > 0);
  if (I.tl === undefined) I.tl = comTail(src.map(r => r.n));
  // automatski mjesečni trošak koji se pojavi i u izvodu: isti iznos, do 5 dana razlike -> izvod ga zamijeni (bez duplog)
  const used = new Set(), dd = (a, b) => Math.abs(dOf(a) - dOf(b)) / 864e5;
  return src.map((r, k) => {
    const n = nice(cutT(r.n, I.tl)), L = ex[r.dt + "|" + r.a.toFixed(2)] || []; let dup = false, fix = null, rfix = null;
    if (L.length) { const o = L.shift(); if (o.r && !used.has(o.id)) { rfix = o.id; used.add(o.id); } else if (!hasL(o.n) && hasL(n)) fix = o.id; else dup = true; }
    else if (r.s <= 0) { const o = TX.find(t => t.r && !used.has(t.id) && Math.abs(+t.a - r.a) < .005 && dd(t.dt, r.dt) <= 5); if (o) { rfix = o.id; used.add(o.id); } }
    if (rfix) fix = rfix;
    const g = guessSrc(n, I.ov, r.n);
    return { k: k, dt: r.dt, n: n, a: r.a, s: r.s, dup: dup, fix: fix, rfix: rfix, c: I.cc[k] || g[0], src: I.cc[k] ? "rule" : g[1], on: k in I.on ? I.on[k] : fix ? true : r.s <= 0 && !dup };
  });
}
function impV() {
  const I = sh.I, r = impRows(), on = r.filter(x => x.on), co = c => st.cats.map(k => '<option value="' + k.id + '"' + (k.id === c ? " selected" : "") + ">" + esc(cn(k)) + "</option>").join("");
  let h = "<h2>" + T("impTitle") + "</h2>";
  if (I.rec) h += '<p class="sm">' + T("impRead", { n: r.length }) + (r.some(x => x.fix) ? " <b>" + T("impFix", { n: r.filter(x => x.fix).length }) + "</b>" : "") + "</p>";
  else {
    const opt = sel => I.head.map((x, i) => '<option value="' + i + '"' + (i === sel ? " selected" : "") + ">" + esc(x || T("colDesc") + " " + (i + 1)) + "</option>").join("");
    h += '<p class="sm">' + T("impRows", { n: I.rows.length }) + '</p><div class="lab">' + T("colDate") + '</div><select class="in" onchange="ic(\'di\',+this.value)">' + opt(I.di) + '</select><div class="lab">' + T("colAmount") + '</div><select class="in" onchange="ic(\'ai\',+this.value)">' + opt(I.ai) + '</select><div class="lab">' + T("colDesc") + '</div><select class="in" onchange="ic(\'ni\',+this.value)">' + opt(I.ni) + "</select>" +
      (I.ci < 0 ? '<label class="lim" style="margin-top:10px"><input type="checkbox" ' + (I.neg ? "checked" : "") + ' onchange="ic(\'neg\',this.checked)" style="width:22px;height:22px;accent-color:#000"><span style="flex:1">' + T("negExp") + "</span></label>" : "");
  }
  h += '<div class="lab">' + T("toImport", { n: on.length, t: fk(sum(on)) }) + '</div><div class="ilist">' + (r.length ? r.map(x => '<div class="ir' + (x.on ? "" : " off") + '"><input type="checkbox"' + (x.on ? " checked" : "") + ' onchange="tg(' + x.k + ',this.checked)" aria-label="' + T("importThis") + '"><div style="flex:1"><div class="it">' + esc(x.n || T("noDesc")) + '</div><div class="sm mu">' + esc(dShort(x.dt)) + (x.rfix ? ", " + T("fixRec") : x.fix ? ", " + (x.s > 0 ? T("fixIncome") : T("fixExp")) : (x.s > 0 ? ", " + T("income") : "") + (x.dup ? ", " + T("maybeDup") : "")) + (x.src === "rule" || x.src === "hist" ? ", " + T("learned") : "") + '</div><select class="cs" onchange="rc(' + x.k + ',this.value)" aria-label="' + T("category") + '">' + co(x.c) + '</select></div><b class="am' + (x.s > 0 ? " inc" : "") + '">' + (x.s > 0 ? "+" : "−") + fm(x.a) + "</b></div>").join("") : '<p class="ey">' + T("noTx") + "</p>") + "</div>";
  return h + '<button class="pb" onclick="doImp()"' + (on.length ? "" : " disabled") + ">" + T("importN", { n: on.length }) + '</button><button class="sb" onclick="openSet()">' + T("back") + "</button>";
}
function ic(f, v) { const I = sh.I; I[f] = v; I.on = {}; I.cc = {}; I.tl = undefined; drawSh(); }
function tg(k, v) { sh.I.on[k] = v; drawSh(); }
// promjena kategorije u uvozu: važi odmah za sve iste redove u ovom uvozu i pamti se za sljedeće uvoze
function rc(k, c) { const x = impRows()[k], m = x ? mkey(x.n) : "", e = x ? exKey(x.n) : ""; if (e) sh.I.ov[e] = c; if (m) sh.I.ov[m] = c; if (m || e) delete sh.I.cc[k]; else sh.I.cc[k] = c; drawSh(); }
function doImp() {
  const I = sh.I, now = Date.now(), sel = impRows().filter(x => x.on), add = []; let fx = 0;
  st = Object.assign({}, st, { lastImp: today() }, Object.keys(I.ov).length ? { rules: Object.assign({}, st.rules || {}, I.ov) } : {});
  sel.forEach((x, i) => { if (x.fix) { const o = TX.find(t => t.id === x.fix); if (!o) return; fx++; if (x.rfix) Object.assign(o, { dt: x.dt, n: x.n || o.n }); else if (x.s > 0) TX = TX.filter(t => t.id !== o.id); else Object.assign(o, { n: x.n, c: x.c }); } else add.push({ id: nid() + i, a: x.a, c: x.c, n: x.n, dt: x.dt, ts: now + i }); });
  // tvoje izmjene u uvozu prebace i ranije troškove istog trgovca koji su bili u "Ostalo"
  Object.keys(I.ov).forEach(k => { const c = I.ov[k]; if (c === "ostalo") return; TX.forEach(t => { if (t.c === "ostalo" && t.n && (k[0] === "=" ? exKey(t.n) === k : mkey(t.n) === k)) { t.c = c; fx++; } }); });
  add.forEach(t => TX.push(t)); saveL();
  if (sel.length) ym = sel.map(t => t.dt).sort().pop().slice(0, 7);
  sh = null; drawSh(); SY = T("impDone", { a: add.length }) + (fx ? T("impFixed", { f: fx }) : ""); drawApp();
}

addCats();
drawApp();
