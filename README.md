# Kućni budžet

Kućni budžet za telefon i računar: troškovi po kategorijama, mjesečni limiti, statistika i uvoz izvoda iz banke.

- **Uvoz izvoda:** PDF iz e-bankarstva, CSV, CAMT.053 (XML) i MT940. Kategorija se prepoznaje po opisu, MCC kodu i rječniku trgovaca iz cijele EU.
- **6 jezika:** bosanski, hrvatski, slovenački, njemački, italijanski, engleski. 12 valuta.
- **Privatno:** podaci ostaju u browseru na uređaju (localStorage). Bez servera, reklama i praćenja.
- **Radi offline** i instalira se na početni ekran (PWA).

## Fajlovi
| Fajl | Šta je |
|---|---|
| `index.html` | izgled (CSS) i okvir stranice |
| `app.js` | glavni kod; na vrhu je `DONATE_URL` za dugme za donacije |
| `i18n.js` | prevodi |
| `uvoz.js` | uvoz izvoda i prepoznavanje kategorija |
| `privacy.html` | politika privatnosti (treba za Google Play) |
| `store/google-play.md` | tekstovi za Google Play na svim jezicima |

## Objava na webu (GitHub Pages)
Settings → Pages → Branch: `main`, folder `/ (root)`. Adresa: `https://TVOJE-IME.github.io/kucni-budzet/`.
Na iPhoneu: otvori adresu u Safariju → Podijeli → Dodaj na početni ekran.

## Android aplikacija (APK/AAB) preko PWABuildera, besplatno
1. Otvori https://www.pwabuilder.com i upiši adresu s GitHub Pagesa.
2. Package for stores → Android → Generate. Dobiješ `.aab` (za Google Play), `.apk` (za probu na telefonu) i `assetlinks.json`.
3. Fajl `assetlinks.json` stavi u repo kao `.well-known/assetlinks.json`, pa uključi fajl `.nojekyll` u korijenu (već postoji) da GitHub Pages servira folder `.well-known`.
   Pažnja: `assetlinks.json` mora biti na korijenu domene (`https://TVOJE-IME.github.io/.well-known/assetlinks.json`). Za to napravi poseban repo `TVOJE-IME.github.io` i u njega stavi samo taj folder.
4. Sačuvaj ključ za potpisivanje (signing key) koji PWABuilder napravi. Bez njega ne možeš objaviti nove verzije.
5. Svaka promjena na webu se automatski vidi i u Android aplikaciji, bez nove objave.

## Donacije
U `app.js` postavi `DONATE_URL` (npr. `https://paypal.me/tvojeime` ili `https://ko-fi.com/tvojeime`). Dugme se prikazuje samo u web verziji, ne u aplikaciji s Google Playa, jer pravila Playa ne dozvoljavaju vanjske linkove za plaćanje.
