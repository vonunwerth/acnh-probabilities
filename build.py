"""Baut index.html aus src/ zusammen.   python build.py
Builds index.html from src/.

  src/template.html  HTML + CSS (Seitengeruest / page skeleton)
  src/app.js         Programmlogik (Wahrscheinlichkeiten, Filter, Anzeige) / app logic
  src/data.json      Fische, Insekten, Tauchtiere: Spawn-Gewichte, Namen, Preise / spawn weights, names, prices
  src/images.json    Icons als base64-PNG / icons as base64 PNG
  lang/*.js          Uebersetzungen / translations (werden direkt von index.html geladen / loaded by index.html)

Die fertige index.html ist eine einzelne Datei (ausser lang/*.js) und laeuft ohne Server.
"""
import pathlib

root = pathlib.Path(__file__).parent
src = root / 'src'
read = lambda name: (src / name).read_text(encoding='utf-8')

page = read('template.html')
js = read('app.js').replace('__DATA__', read('data.json').strip()).replace('__IMG__', read('images.json').strip())
assert '__SCRIPT__' in page, 'template.html braucht den Platzhalter __SCRIPT__'
out = page.replace('__SCRIPT__', js)
with open(root / 'index.html', 'w', encoding='utf-8', newline='\n') as f:
    f.write(out)
print(f'index.html geschrieben ({len(out) // 1024} KB)')
