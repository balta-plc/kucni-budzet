// Veza s Android aplikacijom (Capacitor). Na webu ne radi ništa: window.NATIVE ostaje undefined.
// U APK-u: widget na početnom ekranu, mjesečna obavijest za izvod, dugme Nazad, dijeljenje kopije podataka, boja statusne trake.
(() => {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = name => (C.Plugins && C.Plugins[name]) || (C.registerPlugin ? C.registerPlugin(name) : null);
  const W = P("BudgetWidget"), N = P("LocalNotifications"), A = P("App"), F = P("Filesystem"), S = P("Share"), B = P("SystemBars");
  const REM_ID = 7001;

  window.NATIVE = {
    widget(d) { if (W) W.update(d).catch(() => {}); },
    // svijetla slova na tamnoj pozadini i obrnuto, za statusnu i navigacijsku traku
    theme(dark) { if (B) B.setStyle({ style: dark ? "DARK" : "LIGHT" }).catch(() => {}); },
    // dan 0 = isključeno. ask = korisnik je upravo izabrao dan, pa smijemo tražiti dozvolu za obavijesti
    async remind(day, title, body, ask) {
      if (!N) return;
      try {
        await N.cancel({ notifications: [{ id: REM_ID }] });
        if (!day) return;
        let p = await N.checkPermissions();
        if (p.display !== "granted" && ask) p = await N.requestPermissions();
        if (p.display !== "granted") return;
        await N.schedule({ notifications: [{ id: REM_ID, title: title, body: body, schedule: { on: { day: day, hour: 18, minute: 0 }, allowWhileIdle: true } }] });
      } catch (e) {}
    },
    async share(name, text) {
      const r = await F.writeFile({ path: name, data: text, directory: "CACHE", encoding: "utf8" });
      await S.share({ title: name, files: [r.uri] });
    }
  };

  // ---------- Redline Pro: jednokratna kupovina preko Google Play Billinga ----------
  // Pro otključava račun i sinhronizaciju. Stanje se pamti na telefonu (radi i bez interneta)
  // i provjerava kod Google Playa pri svakom pokretanju, pa povrat novca ukida Pro.
  const IAP = P("NativePurchases"), PRO_ID = "redline_pro", PKEY = "redline_pro";
  let pro = localStorage.getItem(PKEY) === "1", price = "", pending = false;
  const redraw = () => { if (window.drawSh && typeof sh !== "undefined" && sh && sh.k === "set") drawSh(); };
  function setPro(v) {
    const was = pro; pro = v;
    try { if (v) localStorage.setItem(PKEY, "1"); else localStorage.removeItem(PKEY); } catch (e) {}
    if (v && !was && NATIVE.account) NATIVE.account.sync();
    redraw();
  }
  // purchaseState: "1" = plaćeno, "2" = čeka plaćanje (npr. gotovina na kiosku)
  async function check() {
    if (!IAP) return;
    try {
      const r = await IAP.getPurchases({ productType: "inapp" }), own = (r.purchases || []).filter(p => p.productIdentifier === PRO_ID);
      pending = own.some(p => p.purchaseState === "2");
      setPro(own.some(p => p.purchaseState === "1"));
    } catch (e) {} // bez veze s Playom ostaje zapamćeno stanje
  }
  async function loadPrice() {
    if (!IAP || price) return;
    try { const r = await IAP.getProduct({ productIdentifier: PRO_ID, productType: "inapp" }); price = (r.product && r.product.priceString) || ""; redraw(); } catch (e) {}
  }
  if (IAP) {
    IAP.addListener("transactionUpdated", () => check());
    check(); loadPrice();
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
  }
  NATIVE.pro = {
    on: !!IAP,
    has: () => pro, price: () => price, pending: () => pending,
    async buy() {
      try { await IAP.purchaseProduct({ productIdentifier: PRO_ID, productType: "inapp", quantity: 1 }); }
      catch (e) { if (/PENDING/.test(String(e && (e.code || e.message)))) { pending = true; redraw(); } else if (!/ALREADY_OWNED/.test(String(e && (e.code || e.message)))) throw e; }
      await check();
    },
    async restore() { try { await IAP.restorePurchases(); } catch (e) {} await check(); return pro; }
  };

  // ---------- Račun i sinhronizacija (Firebase, samo Google Play aplikacija) ----------
  // Podaci: users/{uid} = postavke, users/{uid}/tx/{id} = jedan trošak.
  // Spajanje je trosmjerno: "baza" je stanje zadnje uspješne sinhronizacije (localStorage "budzet_sync"),
  // pa se zna šta je promijenjeno ili obrisano ovdje, a šta na drugom uređaju.
  const FA = P("FirebaseAuthentication"), FS = P("FirebaseFirestore");
  if (FA && FS) {
    const KEY = "budzet_sync", h = o => JSON.stringify(o), hx = o => JSON.stringify(o, Object.keys(o).sort()), stKeep = s => { const c = Object.assign({}, s); delete c.remDis; return c; };
    const loadB = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } };
    const saveB = b => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) {} };
    let user = null, busy = false, again = false, timer = 0, last = 0, err = "";
    const txMap = a => { const m = {}; a.forEach(t => { m[t.id] = t; }); return m; };
    async function batch(ops) { for (let i = 0; i < ops.length; i += 400) await FS.writeBatch({ operations: ops.slice(i, i + 400) }); }

    async function sync() {
      if (!user || !window.APP || !pro) return; // sinhronizacija je dio Redline Pro
      if (busy) { again = true; return; }
      busy = true; err = "";
      try {
        const uid = user.uid, ref = "users/" + uid, A = APP.get();
        let b = loadB(); if (!b || b.uid !== uid) b = { uid: uid, tx: {}, st: "" };
        const [col, doc] = await Promise.all([FS.getCollection({ reference: ref + "/tx" }), FS.getDocument({ reference: ref })]);
        const R = {}; (col.snapshots || []).forEach(x => { if (x.data) R[x.id] = x.data; });
        const L = txMap(A.tx), ids = new Set(Object.keys(L).concat(Object.keys(R))), out = [], ops = [], nb = {}; let chg = false;
        ids.forEach(id => {
          const l = L[id], r = R[id], base = b.tx[id], lh = l ? hx(l) : null, rh = r ? hx(r) : null;
          let v;
          if (l && r) v = lh === rh ? l : lh === base ? r : l;            // promijenjeno samo tamo -> uzmi tamo; inače ovdje pobjeđuje
          else if (l) v = base ? null : l;                                // nema ga tamo: obrisan na drugom uređaju ili nov ovdje
          else v = base ? null : r;                                       // nema ga ovdje: obrisan ovdje ili nov tamo
          if (v !== l) chg = true;
          if (v) { out.push(v); nb[id] = hx(v); if (hx(v) !== rh) ops.push({ type: "set", reference: ref + "/tx/" + id, data: v }); }
          else if (r) ops.push({ type: "delete", reference: ref + "/tx/" + id });
        });
        const rs = doc && doc.snapshot && doc.snapshot.data && doc.snapshot.data.st ? JSON.parse(doc.snapshot.data.st) : null;
        const ls = stKeep(A.st), lsh = h(ls), rsh = rs ? h(rs) : null;
        let st = A.st;
        if (rs && rsh !== lsh && lsh === b.st) st = Object.assign({}, rs, { remDis: A.st.remDis });
        const sth = h(stKeep(st));
        if (sth !== rsh) ops.push({ type: "set", reference: ref, data: { st: sth, u: Date.now() } });
        await batch(ops);
        saveB({ uid: uid, tx: nb, st: sth });
        if (chg || st !== A.st) APP.set(st, out);
        last = Date.now();
      } catch (e) { err = String(e && e.message || e); }
      busy = false; if (window.drawSh && typeof sh !== "undefined" && sh && sh.k === "set") drawSh();
      if (again) { again = false; sync(); }
    }
    const later = () => { clearTimeout(timer); timer = setTimeout(sync, 1500); };
    async function setUser(u) { user = u; if (u) await sync(); else if (typeof sh !== "undefined" && sh && sh.k === "set") drawSh(); }
    FA.addListener("authStateChange", r => { const u = r && r.user; if ((u && u.uid) !== (user && user.uid)) setUser(u || null); });
    FA.getCurrentUser().then(r => setUser(r.user || null)).catch(() => {});
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") later(); });

    NATIVE.account = {
      user: () => user, last: () => last, busy: () => busy, err: () => err,
      changed: later, sync: sync,
      google: () => FA.signInWithGoogle(),
      emailIn: (e, p) => FA.signInWithEmailAndPassword({ email: e, password: p }),
      emailUp: (e, p) => FA.createUserWithEmailAndPassword({ email: e, password: p }),
      reset: e => FA.sendPasswordResetEmail({ email: e }),
      async signOut() { await FA.signOut(); localStorage.removeItem(KEY); user = null; },
      // brisanje računa: svi troškovi i postavke u oblaku, pa sam račun. Podaci na ovom telefonu ostaju.
      async remove() {
        const ref = "users/" + user.uid, col = await FS.getCollection({ reference: ref + "/tx" });
        await batch((col.snapshots || []).map(x => ({ type: "delete", reference: ref + "/tx/" + x.id })).concat([{ type: "delete", reference: ref }]));
        await FA.deleteUser(); localStorage.removeItem(KEY); user = null;
      }
    };
  }

  // Android dugme Nazad: zatvori list, pa vrati prethodni ekran, pa izađi
  if (A) A.addListener("backButton", () => {
    if (typeof sh !== "undefined" && sh) { cl(); return; }
    if (typeof NAV !== "undefined" && NAV.length) { back(); return; }
    A.exitApp();
  });
  // obavijest otvara aplikaciju na pregledu
  if (N) N.addListener("localNotificationActionPerformed", () => { if (typeof go === "function") go("p"); });
})();
