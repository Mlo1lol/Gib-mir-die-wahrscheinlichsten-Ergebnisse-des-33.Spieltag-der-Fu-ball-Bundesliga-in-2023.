# Projektregeln

## Websites und Frontend
Wenn eine Website, Landingpage oder Oberfläche gebaut oder überarbeitet wird, immer die Design-Skills in `.claude/skills/` nutzen:

1. **Neue Website von Grund auf** → Skill `design-taste-frontend` (Taste Skill) für Aufbau, Design-System, Fotos und die Browser-Prüfung am Ende.
2. **Verfeinern und prüfen** → Skill `impeccable`:
   - `/impeccable critique` und `/impeccable audit` vor der Fertigmeldung
   - `/impeccable polish`, `adapt` (Mobilgeräte), `harden` und `optimize` für den Feinschliff
3. Ergebnis immer im echten Browser prüfen: mit dem Playwright-MCP-Server (`.mcp.json`) die Seite öffnen, durchklicken, Konsole auf Fehler prüfen und Screenshots auf Desktop (1440 px) und Handy (390 px) machen.

## Einbringcheck BHKW
`einbringcheck/index.html` ist eine einzelne Datei ohne externe Abhängigkeiten (Einbringweg, Leitungslängen, Protokoll). Rechenlogik zwischen `CALC:START` und `CALC:END`. Nach jeder Änderung `node einbringcheck/test-calc.mjs` ausführen.

## Unternehmensideen prüfen
Für Geschäftsideen die Skills `founder-*` in `.claude/skills/` nutzen: `founder-board` (Beirat nach Hormozi, Thiel, Jobs), `founder-competitors`, `founder-consumer` (simuliertes Käufer-Panel), `founder-pricing`, `founder-cfo`, `founder-offer`, `founder-marketing`, `founder-brand`, `founder-ops`, `founder-plan`, `founder-launch`. Auf Deutsch antworten. Immer klar sagen: Das Panel besteht aus simulierten Käufern und der Beirat spielt Rollen nach veröffentlichten Ideen. Beides ersetzt keine Gespräche mit echten Kunden. Zahlen, die der Nutzer nicht genannt hat, als Annahme kennzeichnen.

## Große Aufgaben
Bei langen oder mehrteiligen Aufgaben den Skill `unlazy` nutzen: zuerst `GATES.md` mit prüfbaren Teilzielen anlegen, am Ende mit `node .claude/skills/unlazy/scripts/gate-check.mjs --status GATES.md` prüfen und erst dann „fertig“ melden. Nichts als erledigt melden, was nicht belegt ist. Keine Platzhalter.

Ziel: moderne, hochwertige, schnelle Websites ohne generischen „KI-Look“.

## Quellen
- `.claude/skills/impeccable` und `.claude/agents/impeccable-*`: https://github.com/pbakaus/impeccable (Apache 2.0). Nur die Dateien, ohne Hooks.
- `.claude/skills/taste-skill`: https://github.com/Leonxlnx/taste-skill (MIT)
- `.mcp.json` → Playwright MCP: https://github.com/microsoft/playwright-mcp (Apache 2.0)
- `.claude/skills/unlazy`: https://github.com/Leonxlnx/unlazy (MIT). Ohne Hook-Installer.
- `.claude/skills/founder-*`: https://github.com/Jakeschincariol/founder-skill (MIT). Skripte nur Python-Standardbibliothek, keine Hooks.
