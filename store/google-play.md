# Redline na Google Playu

Ograničenja: naziv do 30 znakova, kratki opis do 80, puni opis do 4000.
Grafika je u `store/graphics/`: ikona 512×512, naslovna grafika 1024×500, 5 slika ekrana po jeziku (1080×1920).

## Osnovno (Main store listing / App content)

| Polje | Vrijednost |
|---|---|
| Kategorija | Finance |
| Oznake (tags) | Budget, Expense tracker, Personal finance |
| Email za kontakt | tvoj javni developer email |
| Web stranica | https://balta-plc.github.io/kucni-budzet/ |
| Politika privatnosti | https://balta-plc.github.io/kucni-budzet/privacy.html |
| Brisanje računa (URL) | https://balta-plc.github.io/kucni-budzet/obrisi-racun.html |
| Oglasi (Ads) | Ne |
| Ciljna publika | 18+ |
| Pristup aplikaciji (App access) | Sve radi bez prijave. Prijava je samo uz Redline Pro; za pregled napravi testni račun ili navedi da je funkcija iza kupovine |
| Proizvod u aplikaciji | `redline_pro`, jednokratno, 4,99 € |

## Data safety

- Prikuplja li aplikacija podatke? **Da** (samo kad korisnik s Pro uključi račun).
- Dijeli li podatke s trećim stranama? **Ne** (Firebase je obrađivač u ime developera, to se ne računa kao dijeljenje).
- Šifrirano u prijenosu? **Da**.
- Korisnik može tražiti brisanje? **Da** (u aplikaciji: Postavke → Račun → Obriši račun, i URL iznad).

| Vrsta podatka | Prikuplja | Obavezno? | Svrha |
|---|---|---|---|
| Personal info → Email address | Da | Neobavezno | Account management |
| Personal info → User IDs | Da | Neobavezno | Account management, App functionality |
| Financial info → Other financial info (troškovi) | Da | Neobavezno | App functionality |

Sve ostalo: **ne** (lokacija, kontakti, poruke, fotografije, uređaj/ID, analitika, izvještaji o padovima). Kupovinu obrađuje Google Play; aplikacija ne šalje podatke o plaćanju na server.

## Ocjena sadržaja (IARC upitnik)

Kategorija: **All other app types**. Nasilje, strah, seksualni sadržaj, jezik, droge, kockanje: **Ne**. Korisnici komuniciraju ili dijele sadržaj: **Ne**. Dijeli lokaciju: **Ne**. Kupovina digitalne robe: **Da**. Očekivano: PEGI 3 / Everyone.

## Ostale izjave

- Financial features: aplikacija nije banka, ne daje kredite, ne trguje i ne prenosi novac; samo vodi evidenciju troškova (izaberi opciju za alate za budžet / „none of these“ za regulisane usluge).
- Government app: Ne. Health: Ne. News: Ne. COVID: Ne.

---

## English (en-US / en-GB)
**Name:** Redline – Household Budget
**Short:** Budget with bank statement import. No ads, your data stays with you.

**Full:**
See where your money goes without typing every receipt.

Import your bank statement (PDF from online banking, CSV, CAMT.053 or MT940) and Redline sorts every payment into a category: groceries, bills, fuel, car, going out, health, clothing and other. Correct a category once and it remembers it for every future import.

• One big number: how much is left this month, and how much that is per day
• Limits per category, with a warning when one gets close
• Statistics by week, month and year
• Rent and subscriptions are added every month on their own
• A monthly reminder to import your statement
• Home screen widget and dark mode
• Works with banks across Europe, in 6 languages, and offline
• No ads and no tracking. Without an account, your data never leaves your phone
• Statement import is free and unlimited

Redline Pro is a one-time purchase, no subscription: keep the same budget on several phones, for example with your partner, with a copy in the cloud. Sign in with Google or email. You can delete the account and its data at any time in the app.

---

## Deutsch (de-DE)
**Name:** Redline – Haushaltsbuch
**Short:** Haushaltsbuch mit Kontoauszug-Import. Ohne Werbung, deine Daten bleiben bei dir.

**Full:**
Sieh, wohin dein Geld geht, ohne jeden Kassenbon abzutippen.

Importiere deinen Kontoauszug (PDF aus dem Online-Banking, CSV, CAMT.053 oder MT940) und Redline ordnet jede Zahlung einer Kategorie zu: Lebensmittel, Wohnen & Energie, Tanken, Auto, Ausgehen, Gesundheit, Kleidung und Sonstiges. Einmal korrigiert, merkt es sich die Kategorie für jeden weiteren Import.

• Eine große Zahl: wie viel diesen Monat übrig ist und wie viel pro Tag
• Limits pro Kategorie mit Warnung, wenn es knapp wird
• Statistik nach Woche, Monat und Jahr
• Miete und Abos tragen sich jeden Monat selbst ein
• Monatliche Erinnerung an den Kontoauszug
• Widget für den Startbildschirm und dunkles Design
• Für Banken in ganz Europa, in 6 Sprachen, auch offline
• Keine Werbung, kein Tracking. Ohne Konto verlassen deine Daten nie dein Handy
• Kontoauszug-Import kostenlos und unbegrenzt

Redline Pro ist ein einmaliger Kauf, kein Abo: dasselbe Budget auf mehreren Handys, z. B. mit deinem Partner, mit einer Kopie in der Cloud. Anmeldung mit Google oder E-Mail. Konto und Daten kannst du jederzeit in der App löschen.

---

## Slovenščina (sl)
**Name:** Redline – Družinski proračun
**Short:** Proračun z uvozom bančnega izpiska. Brez oglasov, podatki ostanejo pri tebi.

**Full:**
Poglej, kam gre denar, brez prepisovanja računov.

Uvozi izpisek iz banke (PDF iz spletne banke, CSV, CAMT.053 ali MT940) in Redline vsako plačilo razvrsti v kategorijo: hrana, položnice, gorivo, avto, zabava, zdravje, oblačila in drugo. Ko kategorijo enkrat popraviš, si jo zapomni za vsak naslednji uvoz.

• Ena velika številka: koliko ti ostane ta mesec in koliko je to na dan
• Limiti po kategorijah z opozorilom, ko se bližaš meji
• Statistika po tednih, mesecih in letih
• Najemnina in naročnine se vsak mesec vpišejo same
• Mesečni opomnik za uvoz izpiska
• Pripomoček na začetnem zaslonu in temni način
• Deluje z bankami po vsej Evropi, v 6 jezikih, tudi brez interneta
• Brez oglasov in brez sledenja. Brez računa podatki nikoli ne zapustijo telefona
• Uvoz izpiskov je brezplačen in neomejen

Redline Pro je enkraten nakup, brez naročnine: isti proračun na več telefonih, npr. s partnerjem, s kopijo v oblaku. Prijava z Googlom ali e-pošto. Račun in podatke lahko kadar koli izbrišeš v aplikaciji.

---

## Hrvatski (hr)
**Name:** Redline – Kućni budžet
**Short:** Kućni budžet s uvozom bankovnog izvoda. Bez oglasa, podaci ostaju kod tebe.

**Full:**
Pogledaj kamo ide novac bez prepisivanja računa.

Uvezi izvod iz banke (PDF iz internetskog bankarstva, CSV, CAMT.053 ili MT940) i Redline svako plaćanje razvrsta u kategoriju: hrana, režije, gorivo, auto, izlasci, zdravlje, odjeća i ostalo. Kad kategoriju jednom ispraviš, zapamti je za svaki sljedeći uvoz.

• Jedan veliki broj: koliko je ostalo ovaj mjesec i koliko je to dnevno
• Limiti po kategoriji s upozorenjem kad se približiš
• Statistika po tjednima, mjesecima i godinama
• Najam i pretplate upisuju se sami svaki mjesec
• Mjesečni podsjetnik za uvoz izvoda
• Widget na početnom zaslonu i tamni način
• Radi s bankama diljem Europe, na 6 jezika, i bez interneta
• Bez oglasa i bez praćenja. Bez računa podaci nikad ne napuštaju mobitel
• Uvoz izvoda je besplatan i neograničen

Redline Pro je jednokratna kupnja, bez pretplate: isti budžet na više mobitela, npr. s partnerom, uz kopiju u oblaku. Prijava putem Googlea ili e-pošte. Račun i podatke možeš bilo kada obrisati u aplikaciji.

---

## Bosanski (bs): Google Play nema bosanski; tekst je za web i društvene mreže
**Name:** Redline – Kućni budžet
**Short:** Kućni budžet s uvozom izvoda iz banke. Bez reklama, podaci ostaju kod tebe.

---

## Italiano (it-IT)
**Name:** Redline – Bilancio di casa
**Short:** Budget di casa con import dell'estratto conto. Senza pubblicità.

**Full:**
Scopri dove vanno i tuoi soldi senza ricopiare ogni scontrino.

Importa l'estratto conto della banca (PDF dell'home banking, CSV, CAMT.053 o MT940) e Redline assegna ogni pagamento a una categoria: spesa alimentare, bollette, carburante, auto, uscite, salute, abbigliamento e altro. Correggi una categoria una volta e se la ricorda per ogni importazione successiva.

• Un solo grande numero: quanto ti resta questo mese e quanto al giorno
• Limiti per categoria con avviso quando ti avvicini
• Statistiche per settimana, mese e anno
• Affitto e abbonamenti si inseriscono da soli ogni mese
• Promemoria mensile per importare l'estratto conto
• Widget per la schermata Home e tema scuro
• Funziona con banche in tutta Europa, in 6 lingue, anche offline
• Niente pubblicità né tracciamento. Senza account i dati non lasciano mai il telefono
• Import dell'estratto conto gratuito e illimitato

Redline Pro è un acquisto unico, senza abbonamento: lo stesso budget su più telefoni, ad es. con il partner, con una copia nel cloud. Accesso con Google o e-mail. Puoi eliminare account e dati in qualsiasi momento nell'app.
