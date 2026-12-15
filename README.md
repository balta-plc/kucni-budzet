# Redline: kućni budžet

Kućni budžet za telefon i računar: troškovi po kategorijama, mjesečni limiti, statistika i uvoz izvoda iz banke.

- **Uvoz izvoda:** PDF iz e-bankarstva, CSV, CAMT.053 (XML) i MT940. Kategorija se prepoznaje po opisu, MCC kodu i rječniku trgovaca iz cijele EU.
- **6 jezika:** bosanski, hrvatski, slovenački, njemački, italijanski, engleski. 12 valuta.
- **Privatno:** podaci ostaju u browseru na uređaju (localStorage). Bez servera, reklama i praćenja.
- **Mjesečni troškovi** se dodaju sami, **podsjetnik** za uvoz izvoda, **tamni način**.
- **Radi offline** i instalira se na početni ekran (PWA), a za Android postoji prava aplikacija s widgetom.

## Fajlovi
| Fajl | Šta je |
|---|---|
| `index.html` | izgled (CSS) i okvir stranice |
| `app.js` | glavni kod; na vrhu je `DONATE_URL` za dugme za donacije |
| `i18n.js` | prevodi |
| `uvoz.js` | uvoz izvoda i prepoznavanje kategorija |
| `privacy.html` | politika privatnosti (treba za Google Play) |
| `store/google-play.md` | tekstovi za Google Play na svim jezicima |
| `lib/` | font, čitač PDF-a i QR kod (dio aplikacije, bez trećih strana) |

## Objava na webu (GitHub Pages)
Settings → Pages → Branch: `main`, folder `/ (root)`. Adresa: `https://TVOJE-IME.github.io/kucni-budzet/`.
Na iPhoneu: otvori adresu u Safariju → Podijeli → Dodaj na početni ekran.

## Android aplikacija (Google Play)
Folder `android-app/` je Capacitor projekt: isti web kod upakovan u pravu Android aplikaciju koja radi bez interneta,
s widgetom na početnom ekranu, mjesečnom obaviješću za izvod i dugmetom Nazad.

| Fajl | Šta je |
|---|---|
| `native.js` | veza web koda s Androidom (na webu ne radi ništa) |
| `android-app/scripts/copy-web.js` | kopira web fajlove u `android-app/www` |
| `android-app/android/app/src/main/java/.../BudgetWidget*.java` | widget |

Build (treba Node, JDK 21 i Android SDK):
```
cd android-app
npm install
npm run sync
cd android
gradlew bundleRelease      # app/build/outputs/bundle/release/app-release.aab -> Google Play
gradlew assembleRelease    # app/build/outputs/apk/release/app-release.apk  -> proba na telefonu
```
Ključ za potpisivanje se čita iz `~/kucni-budzet-kljuc/keystore.properties` i **nikad nije u repozitoriju**.
Prijava (Google, email) i sinhronizacija rade samo u Android aplikaciji, preko Firebasea (besplatni Spark plan, baza u EU).
Prije builda kopiraj `google-services.json` iz Firebase konzole (ili iz `~/kucni-budzet-kljuc/`) u `android-app/android/app/`. Ni ta datoteka nije u repozitoriju.
Prije svake nove verzije za Play povećaj `versionCode` u `android-app/android/app/build.gradle`.

## Donacije
U `app.js` postavi `DONATE_URL` (npr. `https://paypal.me/tvojeime` ili `https://ko-fi.com/tvojeime`). Dugme se prikazuje samo u web verziji, ne u aplikaciji s Google Playa, jer pravila Playa ne dozvoljavaju vanjske linkove za plaćanje.
