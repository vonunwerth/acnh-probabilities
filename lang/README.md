# Übersetzungen / Translations

Die Seite lädt alle Texte aus den Dateien in diesem Ordner. Jede Sprache ist **eine** Datei (`de.js`, `en.js`, …).
Namen der Fische, Insekten und Tauchtiere stecken schon in `index.html` – für **11 Sprachen**
(`de`, `en`, `fr`, `es`, `it`, `nl`, `ru`, `ja`, `ko`, `zh-TW`, `zh-CN`). Für diese Sprachen musst du also nur die Oberflächentexte übersetzen.

## Neue Sprache hinzufügen (z. B. Französisch)

1. `lang/en.js` nach `lang/fr.js` kopieren.
2. In der Datei `.en = {` zu `.fr = {` ändern – der Code (`fr`) muss zu den Namens-Codes oben passen, damit die Tiernamen übersetzt erscheinen.
3. Unter `meta` den Namen (`name`), die Flagge (`flag`), das Zahlenformat (`locale`, z. B. `fr-FR`) und die Uhrzeit-Darstellung (`clock: 24` oder `12`, `hoursSuffix`) anpassen.
4. `months` und `monthsShort` übersetzen.
5. Alle Werte unter `strings` übersetzen (die Schlüssel links bleiben unverändert).
6. In `src/template.html` eine Zeile ergänzen, direkt unter den anderen: `<script src="lang/fr.js"></script>`, dann `python build.py` ausführen
7. `node lang/check.js` ausführen – das meldet fehlende Schlüssel, falsche Platzhalter und Tippfehler.

Danach erscheint die Flagge automatisch oben rechts. Ein Link wie `https://…/?lang=fr` öffnet die Seite direkt in dieser Sprache.
Fehlt ein Schlüssel, zeigt die Seite stattdessen den englischen Text – es geht also nichts kaputt, wenn eine Übersetzung noch unvollständig ist.

## Aufbau der Datei

| Teil | Bedeutung |
| --- | --- |
| `meta.name` | Name der Sprache (Tooltip an der Flagge) |
| `meta.flag` | Flagge als SVG-Code (empfohlen, denn Emoji-Flaggen werden unter Windows nicht angezeigt) oder beliebiger Text |
| `meta.locale` | Sprachcode für Zahlen und Uhrzeit, z. B. `de-DE`, `en-US`, `fr-FR` |
| `meta.clock` / `meta.hoursSuffix` | `24` → „9–16 Uhr“ (Suffix hinten dran), `12` → „9am–4pm“ |
| `months`, `monthsShort` | Monatsnamen, je genau 12 Einträge |
| `strings` | Alle Texte, als `'schlüssel': 'Text'` |

Besonderheiten in `strings`:

- `{name}`, `{n}`, `{v}` usw. sind **Platzhalter** und müssen unverändert bleiben (die Reihenfolge im Satz darfst du ändern).
- Texte dürfen HTML enthalten (`<b>`, `<a href="…">`), wo es auch im Original so ist, vor allem bei `note.*` und `foot.*`.
- Schlüssel mit der Endung `_one` sind die Einzahl (`sum.entry_one` = „1 Eintrag“), ohne Endung die Mehrzahl.
- `where.…` übersetzt die Fundort-Beschreibungen der Insekten (der Schlüssel ist der englische Originaltext).
- `size.…` und `speed.…` übersetzen Schattengrößen und Schwimmtempo, `isl.…` die Meileninseln, `trash.…` den Müll.

---

## English

All texts of the page live in this folder, one file per language. The names of fish, bugs and sea creatures are already embedded
in `index.html` for 11 languages (`de`, `en`, `fr`, `es`, `it`, `nl`, `ru`, `ja`, `ko`, `zh-TW`, `zh-CN`), so you only translate the interface.

To add a language: copy `en.js` to `xx.js`, change `.en = {` to `.xx = {`, fill in `meta`, `months`, `monthsShort` and translate the values in `strings`
(keep the keys and `{placeholders}`), add `<script src="lang/xx.js"></script>` to `src/template.html`, run `python build.py`, then `node lang/check.js`.
Missing keys fall back to English. `?lang=xx` in the URL opens the page in that language.
