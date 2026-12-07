# ACNH Probabilities

Catch probabilities for **Animal Crossing: New Horizons** — fish, bugs and sea creatures, by month, time of day, hemisphere, location and size.

**Live:** https://vonunwerth.github.io/acnh-probabilities/

Made with a lot of vibe coding, checked against the game's own spawn data. If something looks off, please open an issue or a pull request.

## How it's built

The site is a single static page: plain HTML, CSS and vanilla JavaScript, no framework, no server. `index.html` is generated from the files in `src/` and is committed, so GitHub Pages can serve it as it is.

| Path | What it is |
| --- | --- |
| `src/template.html` | page skeleton and CSS |
| `src/app.js` | all logic: probability model, filters, rendering |
| `src/data.json` | per creature: spawn weights per month, time slot and hemisphere, names in 11 languages, price, shadow size, location |
| `src/images.json` | icons as base64 PNG |
| `lang/*.js` | UI translations (see [`lang/README.md`](lang/README.md)) |
| `build.py` | puts it all together into `index.html` |

To change something, edit the file in `src/` (or `lang/`) and run:

```powershell
python build.py
```

Then open `index.html` in a browser. Python 3 is enough, there are no dependencies. Changes to `lang/*.js` take effect without rebuilding, because `index.html` loads them directly.

## Adding a language

Copy `lang/en.js`, translate it, add one `<script src="lang/xx.js">` line to `src/template.html`, run `python build.py` and `node lang/check.js`. Details are in [`lang/README.md`](lang/README.md). Creature names already exist for de, en, fr, es, it, nl, ru, ja, ko, zh-TW and zh-CN, so only the interface needs translating.

## Where the numbers come from

Spawn weights are the game's own tables (the `FishAppear*`, `InsectAppear*` and `SeafoodAppear*` files). Names, prices and locations come from the community datasets of [Norviah's Animal Crossing API](https://github.com/Norviah/animal-crossing). The probability model makes a few assumptions, for example how the spawn pool is shared between river, clifftop and mouth, or between sea and pier. Not all of them are verified, so corrections are very welcome.

## License

The code is released under the [MIT License](LICENSE). Animal Crossing, its characters, names and images (including the icons in `src/images.json`) belong to Nintendo and are not covered by this license. This is an unofficial fan project.

---

## Deutsch

Fang-Wahrscheinlichkeiten für **Animal Crossing: New Horizons** — Fische, Insekten und Tauchtiere nach Monat, Tageszeit, Hemisphäre, Fundort und Größe.

Die Seite ist eine einzelne statische Datei. `index.html` wird aus `src/` erzeugt (`python build.py`) und mit eingecheckt. Übersetzungen liegen in `lang/`, eine neue Sprache anzulegen ist in [`lang/README.md`](lang/README.md) beschrieben. Verbesserungen, Fehlermeldungen und Übersetzungen gerne per Issue oder Pull Request.

Der Code steht unter der [MIT-Lizenz](LICENSE). Animal Crossing, Namen und Bilder (auch die Icons in `src/images.json`) gehören Nintendo und fallen nicht unter diese Lizenz.
