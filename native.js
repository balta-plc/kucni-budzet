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

  // Android dugme Nazad: zatvori list, pa vrati prethodni ekran, pa izađi
  if (A) A.addListener("backButton", () => {
    if (typeof sh !== "undefined" && sh) { cl(); return; }
    if (typeof NAV !== "undefined" && NAV.length) { back(); return; }
    A.exitApp();
  });
  // obavijest otvara aplikaciju na pregledu
  if (N) N.addListener("localNotificationActionPerformed", () => { if (typeof go === "function") go("p"); });
})();
