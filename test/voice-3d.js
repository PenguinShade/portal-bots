// Checks that each of Miss Take's lines has a recording of the same words. Run: node test/voice-3d.js
const fs = require('fs'), dir = __dirname + '/../3d/voice/', LINES = require('../3d/lines.js'), recorded = JSON.parse(fs.readFileSync(dir + 'recorded.json')), files = fs.readdirSync(dir).filter(f => f.endsWith('.mp3')), used = new Set(), texts = new Set();
let failed = 0; const bad = q => { failed++; console.log('FAIL  ' + q); };
for (const [kind, lines] of Object.entries(LINES)) lines.forEach((text, i) => {
	const id = `${kind}-${i + 1}`, f = id + '.mp3'; used.add(f); if (texts.has(text)) bad(`${id} is the same as another line`); texts.add(text);
	if (text.length > 90) bad(`${id} is too long for the screen`); if (!files.includes(f) || fs.statSync(dir + f).size < 5000) bad(`${id} has no recording`); else if (recorded[id] !== text) bad(`${id} was recorded as "${recorded[id]}" but now says "${text}"`);
});
for (const f of files) if (!used.has(f)) bad(`${f} is not used`);
console.log(failed ? failed + ' failed' : `ok    all ${texts.size} of the narrator's lines are recorded`); process.exit(failed ? 1 : 0);
