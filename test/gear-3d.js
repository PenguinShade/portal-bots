// Checks the star shop's goods without a browser: every one can be bought, and none changes how the game plays. Run: node test/gear-3d.js
const fs = require('fs'), GEAR = require('../3d/gear.js'), PB = require('../3d/sim.js'), { SOLO, COOP } = require('../3d/rooms.js'), { GOODS, SLOTS, SHOWROOM } = GEAR;
let failed = 0; const check = (what, ok, extra = '') => { if (!ok) failed++; console.log(`${ok ? 'ok   ' : 'FAIL '} ${what}${ok ? '' : '   ' + extra}`); };
const stars = [SOLO, COOP].flatMap((s, m) => s.map(d => PB.Sim(d, m + 1).stars.length)).reduce((a, b) => a + b, 0), dup = GOODS.map(g => g.id).filter((id, i, q) => q.indexOf(id) !== i), cheapest = Math.min(...GOODS.map(g => g.price));
check('all of it together costs less than all the stars in the game', GEAR.total < stars, `${GEAR.total} of ${stars}`);
check('the first room can pay for something', cheapest <= PB.Sim(SOLO[0], 1).stars.length, `the cheapest costs ${cheapest}`);
check('no two things share an id or a name', !dup.length && new Set(GOODS.map(g => g.name)).size === GOODS.length, dup.join());
for (const [slot, name] of SLOTS) { const q = GOODS.filter(g => g.slot === slot), at = GOODS.indexOf(q[0]); check(`${name}: whole shelves of five, side by side, cheapest first`, q.length && q.length % 5 === 0 && q.every((g, i) => GOODS[at + i] === g && (!i || g.price >= q[i - 1].price))); }
check('everything has a place on the robot', GOODS.every(g => SLOTS.some(s => s[0] === g.slot) && g.price > 0 && GEAR.slot(g.id) === g.slot));
check('the dressing room has a place for all three robots', PB.Sim(SHOWROOM, 3).players.length === 3 && new Set(PB.Sim(SHOWROOM, 3).players.map(p => p.p.join())).size === 3);
check('the rules never look at what a robot wears', !/GEAR|outfit|wear/.test(fs.readFileSync(__dirname + '/../3d/sim.js', 'utf8')));
console.log(failed ? failed + ' failed' : `all good: ${GOODS.length} things for ${GEAR.total} of ${stars} stars`); process.exit(failed ? 1 : 0);
