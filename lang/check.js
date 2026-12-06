// Prüft alle Sprachdateien in lang/ gegen die englische Referenz (en.js).
//   node lang/check.js
// Meldet fehlende Schlüssel, überzählige Schlüssel, fehlende {Platzhalter} und falsche Listenlängen.
const fs = require('fs'), path = require('path'), vm = require('vm');

const dir = __dirname;
const LANGS = {};
const sandbox = { window: { LANGS } };
vm.createContext(sandbox);
const files = fs.readdirSync(dir).filter(f => /^[a-zA-Z-]+\.js$/.test(f) && f !== 'check.js');
for (const f of files) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), sandbox, { filename: f });

const ref = LANGS.en;
if (!ref) { console.error('lang/en.js fehlt (Referenz)'); process.exit(2); }
const ph = s => [...String(s).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
let problems = 0;
const say = (code, msg) => { problems++; console.log(`[${code}] ${msg}`); };

for (const [code, L] of Object.entries(LANGS)) {
  if (!L.meta || !L.meta.name) say(code, 'meta.name fehlt');
  if (!L.meta || !L.meta.locale) say(code, 'meta.locale fehlt');
  if (!L.meta || ![12, 24].includes(L.meta.clock)) say(code, 'meta.clock muss 12 oder 24 sein');
  for (const list of ['months', 'monthsShort']) {
    if (!Array.isArray(L[list]) || L[list].length !== 12) say(code, `${list} braucht genau 12 Einträge`);
  }
  if (code === 'en') continue;
  for (const k of Object.keys(ref.strings)) {
    if (!(k in L.strings)) say(code, `fehlt: ${k}`);
    else if (ph(L.strings[k]) !== ph(ref.strings[k])) say(code, `Platzhalter von „${k}“ passen nicht (erwartet {${ph(ref.strings[k])}})`);
  }
  for (const k of Object.keys(L.strings)) if (!(k in ref.strings)) say(code, `unbekannter Schlüssel: ${k}`);
}
console.log(problems ? `\n${problems} Problem(e) gefunden.` : `Alles in Ordnung (${Object.keys(LANGS).join(', ')}).`);
process.exit(problems ? 1 : 0);
