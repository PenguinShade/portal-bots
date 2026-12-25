// Checks that each of Tess's lines has a recording of the same words, and that she uses them all before one comes back. Run: node test/voice-3d.js
const fs = require('fs'), dir = __dirname + '/../3d/voice/', LINES = require('../3d/lines.js'), recorded = JSON.parse(fs.readFileSync(dir + 'recorded.json')), files = fs.readdirSync(dir).filter(f => f.endsWith('.mp3')), used = new Set(), texts = new Set();
let failed = 0; const bad = q => { failed++; console.log('FAIL  ' + q); };
for (const [kind, lines] of Object.entries(LINES)) lines.forEach((text, i) => {
	const id = `${kind}-${i + 1}`, f = id + '.mp3'; used.add(f); if (texts.has(text)) bad(`${id} is the same as another line`); texts.add(text);
	if (text.length > 90) bad(`${id} is too long for the screen`); if (!files.includes(f) || fs.statSync(dir + f).size < 5000) bad(`${id} has no recording`); else if (recorded[id] !== text) bad(`${id} was recorded as "${recorded[id]}" but now says "${text}"`);
});
for (const f of files) if (!used.has(f)) bad(`${f} is not used`);
// She doesn't repeat herself: a page with her in it, opened again and again with the same saved jokes
const vm = require('vm'), src = f => fs.readFileSync(__dirname + '/../3d/' + f, 'utf8'), saved = {}, S = { players: [{}], def: {}, stars: [] };
const open = () => { const el = { classList: { add() {}, remove() {} }, querySelector: () => ({}) }, c = vm.createContext({ document: { getElementById: () => el }, localStorage: { getItem: k => saved[k] ?? null, setItem: (k, q) => { saved[k] = q; } }, SND: { say: () => Promise.resolve(0), hush() {} } }); c.window = c; for (const f of ['lines.js', 'narrator.js']) vm.runInContext(src(f), c); return c.TESS; };
const after = (T, e, secs = 12) => { T.hear(e); let heard = null; for (let t = 0; t < secs; t += .1) { T.tick(.1, S); if (T.now) heard = T.now; } return heard; };
{ const heard = []; for (let i = 0; i < LINES.splash.length; i++) { const q = after(open(), { t: 'splash', i: 0 }); heard.push(q && q.text); } if (new Set(heard).size !== LINES.splash.length || heard.includes(null)) bad(`falling in ${heard.length} times, with the page opened again each time, gives ${new Set(heard).size} different lines`); }
{ const T = open(), kinds = Array.from({ length: 40 }, () => after(T, { t: 'splash', i: 0 })?.kind); if (kinds.some(k => !['splash', 'soaked'].includes(k))) bad('a fall every 12 seconds does not always get a line'); if (kinds.slice(0, 2).includes('soaked')) bad('she says you fall in a lot after one or two falls'); if (!kinds.includes('soaked')) bad('she never says you fall in a lot'); }
{ const T = open(), box = after(T, { t: 'splash', i: -1, box: true }), mouse = after(T, { t: 'splash', i: -1, box: false }); if (box?.kind !== 'sunk') bad('a box in the water gets no line'); if (mouse) bad('a mouse in the water gets a line about a box'); }
console.log(failed ? failed + ' failed' : `ok    all ${texts.size} of the narrator's lines are recorded`); process.exit(failed ? 1 : 0);
