# Gates: Einbringcheck BHKW

OWNS: einbringcheck/**

Scope: Eine einzelne HTML-Datei, die den Einbringweg eines BHKW und die Längen der Anschlussleitungen prüft und ein druckbares Protokoll erzeugt.

- [x] G1: Die Rechenlogik besteht alle Tests (Maße, Ecken, Last, Lage, Leitungslängen, Summen).
  CHECK: node test-calc.mjs
  EXPECT: 12 Tests bestanden
  EVIDENCE: automatic-evidence=v1; definition-sha256=aa5e0faaae3fefe69a073b5495372dfd6367693452f8ce946895e3986153af49; exit=0; EXPECT=matched; output-sha256=b112a152150f6bf40ff1df4f2e0433959b127cf0c618f1d8ba3016e69066b192; output-bytes=581; shell=/bin/sh; cwd=/home/user/Gib-mir-die-wahrscheinlichsten-Ergebnisse-des-33.Spieltag-der-Fu-ball-Bundesliga-in-2023./einbringcheck; path=e4b20b3364d8/16 entries

- [x] G2: Die Seite lädt ohne externe Adressen (keine http-Links, keine Fremdskripte).
  CHECK: node -e "const s=require('fs').readFileSync('index.html','utf8');const m=s.match(/(src|href)=[\"']https?:/g)||[];const u=s.match(/url\(\s*[\"']?https?:/g)||[];if(m.length||u.length)process.exit(1);console.log('keine externen Adressen')"
  EXPECT: keine externen Adressen
  EVIDENCE: automatic-evidence=v1; definition-sha256=80076b97cb8e7aeb898bebdab5bb93bf81b0ef710295fad0a16aec7af73d3640; exit=0; EXPECT=matched; output-sha256=5f23da97c6855dc05d10443a84c4bcfc59d0400b7de03d45085ee1fc90ee2b19; output-bytes=24; shell=/bin/sh; cwd=/home/user/Gib-mir-die-wahrscheinlichsten-Ergebnisse-des-33.Spieltag-der-Fu-ball-Bundesliga-in-2023./einbringcheck; path=e4b20b3364d8/16 entries

- [x] G3: Im Browser (Handy 390 px und Desktop 1440 px) mit Beispieldaten: keine Konsolenfehler, kein seitliches Scrollen.
  EVIDENCE: Chromium via Playwright, 390 px und 1440 px, Beispielprojekt mit 5 Engstellen und 3 Leitungen: errors [] und horizontal overflow false (beide Breiten). Screenshots der vier Reiter angesehen.

- [x] G4: Gedrucktes Protokoll enthält nur das Protokoll, nicht die Bedienelemente.
  EVIDENCE: Chromium-PDF (A4, Druckmodus) mit pdftotext gelesen: beginnt mit Einbringprotokoll BHKW, 0 Treffer für Daten sichern, Neues Projekt, Weiter zum. 2 Seiten.
