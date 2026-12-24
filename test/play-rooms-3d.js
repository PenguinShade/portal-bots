// Plays every room of Portal Bots 3D without a browser, through the same inputs a controller gives.
// Run: node test/play-rooms-3d.js      It fails if a room can't be finished, or can be finished in a way it shouldn't.
const PB = require('../3d/sim.js'), { SOLO, COOP } = require('../3d/rooms.js');
const { sub, len, dot, norm, qlook } = PB.v, DT = 1 / 120;
let bad = 0;
const check = (name, ok, more) => { if (!ok) bad++; console.log((ok ? 'ok    ' : 'FAIL  ') + name + (more ? '   ' + more : '')); };

function game(def, n) {
	const S = PB.Sim(def, n), G = { S, P: S.players };
	G.run = (s, each) => { for (let i = 0; i < s / DT; i++) { if (each && each() === true) return true; S.step(DT); } return false; };
	G.until = (f, s) => G.run(s || 6, () => !!f());
	G.face = (p, to) => { p.tilt = [0, 0, 0, 1]; const d = sub(to, S.eyeState(p).p); p.yaw = Math.atan2(-d[0], -d[2]); p.pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])); };
	G.shoot = (p, n, to) => { G.face(p, to); p.in[n ? 'two' : 'one'] = true; S.step(DT); const q = S.portals[p.keys[n]]; return !!q && q.age < DT * 2; };
	// Walk to a spot by pushing the stick, whatever way the robot looks.
	G.push = (p, x, z) => { const dx = x - p.p[0], dz = z - p.p[2], l = Math.hypot(dx, dz), s = Math.min(1, l * 2) / (l || 1), c = Math.cos(p.yaw), n = Math.sin(p.yaw); p.in.mx = (dx * c - dz * n) * s; p.in.mz = -(dx * n + dz * c) * s; return l; };
	G.stop = p => { p.in.mx = p.in.mz = 0; };
	G.walk = (p, x, z, s, jump) => { const r = G.run(s || 6, () => { if (jump && p.ground) p.in.jump = true; return G.push(p, x, z) < .15; }); G.stop(p); return r; };
	G.enter = (p, k, s) => { const A = S.portals[k]; let went = false; const r = G.run(s || 5, () => { for (const e of S.events) if (e.t === 'pass' && e.i === p.i && e.a === k) went = true; S.events.length = 0; if (went) return true; G.push(p, A.c[0] - A.n[0], A.c[2] - A.n[2]); }); G.stop(p); return r; };
	G.grab = (p, b) => { G.face(p, b.p); p.in.grab = true; S.step(DT); return p.hold === b; };
	G.put = p => { p.in.grab = true; S.step(DT); };
	G.at = p => p.p.map(v => v.toFixed(1)).join(',');
	return G;
}

/* ---------- what can be reached by walking, jumping and any portals, with every gate as it starts ---------- */
// One open block is enough to be somewhere, because a robot can crouch. It allows a bit more than a robot can really do (a full running jump everywhere), and it knows nothing about flings or bounce pads.
// robots: which of them move and shoot. Returns a test: can any of them stand here?
function reach(def, n, robots) {
	const S = PB.Sim(def, n), nodes = [], id = new Map(), hard = (x, y, z) => S.hard(S.cell(x, y, z));
	const shut = (x, y, z) => S.gates.some(g => g.open < .6 && [x, y, z].every((v, i) => g.a[i] < v + 1 && g.b[i] > v));
	const free = (x, y, z) => !hard(x, y, z) && !shut(x, y, z);
	for (let x = 1; x < S.W - 1; x++) for (let y = 1; y < S.H - 1; y++) for (let z = 1; z < S.D - 1; z++) if (free(x, y, z) && S.cell(x, y, z) !== PB.WATER && hard(x, y - 1, z)) { id.set([x, y, z].join(), nodes.length); nodes.push([x, y, z]); }
	const open = (a, b) => { const l = Math.max(1, Math.ceil(len(sub(b, a)) * 4)); for (let i = 0; i <= l; i++) { const q = a.map((v, k) => Math.floor(v + (b[k] - v) * i / l)); if (!free(...q)) return false; } return true; };
	const hop = (a, b) => { // up over the top of the jump, across, and down
		const rise = b[1] - a[1]; if (rise > 1) return false;
		const far = Math.hypot(b[0] - a[0], b[2] - a[2]), air = PB.JUMP / PB.GRAV + Math.sqrt(2 * (1.175 - rise) / PB.GRAV);
		if (far > air * PB.RUN + .7) return false;
		if (far < 1.5 && !rise) return open([a[0] + .5, a[1] + .5, a[2] + .5], [b[0] + .5, b[1] + .5, b[2] + .5]);
		const y = Math.max(a[1], b[1]) + (rise === 1 ? .6 : 1.1), A = [a[0] + .5, y, a[2] + .5], B = [b[0] + .5, y, b[2] + .5];
		return open(A, B) && open(B, [b[0] + .5, b[1] + .5, b[2] + .5]);
	};
	const spots = [], seen = new Set(); // every place a portal fits
	for (let x = 0; x < S.W; x++) for (let y = 0; y < S.H; y++) for (let z = 0; z < S.D; z++) if (S.cell(x, y, z) === PB.WHITE) for (const nn of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
		if (hard(x + nn[0], y + nn[1], z + nn[2])) continue;
		for (const hd of nn[1] ? [[1, 0, .1], [.1, 0, 1]] : [[0, 0, 1]]) {
			const q = S.settle([x, y, z].map((v, i) => v + .5 + nn[i] * .5), nn, hd, null); if (!q) continue;
			const key = q.c.join() + nn.join(); if (seen.has(key)) continue; seen.add(key); spots.push(q);
		}
	}
	const drop = p => { for (let y = Math.floor(p[1]); y > 0; y--) { const c = [Math.floor(p[0]), y, Math.floor(p[2])]; if (!free(...c)) return null; if (S.cell(...c) === PB.WATER) return null; if (id.has(c.join())) return id.get(c.join()); } return null; };
	for (const q of spots) {
		const f = PB.v.add(q.c, PB.v.mul(q.n, q.n[1] ? 1 : .6)); q.out = drop(q.n[1] ? f : [f[0], q.c[1] - .7, f[2]]);
		q.into = nodes.map((v, i) => i).filter(i => { const v = nodes[i], m = [v[0] + .5, v[1], v[2] + .5]; if (q.n[1] < 0) return false; if (q.n[1] > 0) return Math.abs(m[0] - q.c[0]) < 1.1 && Math.abs(m[2] - q.c[2]) < 1.1 && Math.abs(m[1] - q.c[1]) < .1; return Math.abs(dot(sub(m, q.c), q.n) - .5) < .3 && Math.abs(dot(sub(m, q.c), q.r)) < .8 && q.c[1] - 1 - m[1] < 1.1 && q.c[1] - 1 - m[1] > -.6; });
	}
	const at = robots.map(i => { const p = S.players[i].p; return new Set([id.get([Math.floor(p[0]), Math.round(p[1] - .8), Math.floor(p[2])].join())]); }), see = robots.map(() => new Set());
	const sees = (v, q) => [1.4, 2.5].some(h => { const o = [v[0] + .5, v[1] + h, v[2] + .5]; return [0, .8, -.8].some(k => { const t = PB.v.add(q.c, PB.v.mul(q.up, k)), d = sub(t, o); if (dot(d, q.n) >= -.05) return false; const c = S.cast(o, norm(d), len(d) + .2, S.opaque); return !c.gate && Math.abs(c.t - len(d)) < .05; }); });
	for (let more = true; more;) {
		more = false;
		robots.forEach((_, k) => {
			const todo = [...at[k]];
			while (todo.length) { const a = todo.pop(); nodes.forEach((v, i) => { if (!at[k].has(i) && hop(nodes[a], v)) { at[k].add(i); todo.push(i); more = true; } }); }
			for (let i = 0; i < spots.length; i++) if (!see[k].has(i)) for (const a of at[k]) if (sees(nodes[a], spots[i])) { see[k].add(i); more = true; break; }
		});
		robots.forEach((_, j) => { // a pair belongs to the robot that sees both spots; any robot may use it
			const list = [...see[j]];
			robots.forEach((_, k) => { if (!list.some(i => spots[i].into.some(v => at[k].has(v)))) return; for (const i of list) if (spots[i].out != null && !at[k].has(spots[i].out)) { at[k].add(spots[i].out); more = true; } });
		});
	}
	return (x, y, z, who) => { const i = id.get([x, y, z].join()); if (i == null) throw Error(def.name + ': nobody can stand at ' + [x, y, z]); return who == null ? at.some(s => s.has(i)) : at[robots.indexOf(who)].has(i); };
}
module.exports = { PB, SOLO, COOP, game, reach };
if (require.main !== module) return;

/* ---------- 1 Player ---------- */
const solo = (i, f) => { const G = game(SOLO[i], 1); G.run(.3); let why = ''; try { why = f(G, G.P[0], G.S) || ''; } catch (e) { why = e.stack; } check('1 Player ' + (i + 1) + ', ' + SOLO[i].name, G.S.winT > 0, 'at ' + G.at(G.P[0]) + ' ' + why); };
const need = (ok, what) => { if (!ok) throw 'stopped: ' + what; };
const tryIt = f => (...a) => { try { return f(...a); } catch (e) { if (typeof e === 'string') return e; throw e; } };
solo(0, tryIt((G, p) => { need(G.shoot(p, 0, [5.5, 5, 21]), 'far wall'); need(G.shoot(p, 1, [5.5, 5, 1]), 'near wall'); need(G.enter(p, 'r'), 'walk in'); G.walk(p, 5.5, 17.5); }));
solo(1, tryIt((G, p) => { need(G.shoot(p, 0, [6.5, 13, 15.5]), 'ceiling'); need(G.shoot(p, 1, [6.5, 2, 1]), 'near wall'); need(G.enter(p, 'r'), 'walk in'); G.run(1.2); G.walk(p, 6.5, 16.5); }));
solo(2, tryIt((G, p, S) => { need(G.shoot(p, 0, [5.5, 11.5, 1]), 'wall'); G.walk(p, 5.5, 4.8); need(G.shoot(p, 1, [5.5, 1, 7.5]), 'floor'); G.until(() => { G.push(p, 5.5, 7.5); return p.p[2] < 4; }, 4); G.stop(p); need(G.until(() => p.ground && p.p[2] > 15, 4), 'fly'); G.walk(p, 5.5, 20.5); }));
solo(3, tryIt((G, p, S) => { need(G.shoot(p, 0, [14, 8.5, 6.5]), 'ledge wall'); need(G.shoot(p, 1, [5.5, 2, 1]), 'near wall'); need(G.enter(p, 'r'), 'walk in'); G.run(.5); G.walk(p, 12.6, 8.2); need(G.grab(p, S.boxes[0]), 'grab'); G.walk(p, 9, 8.5, 3); G.run(.6); G.walk(p, 5.2, 7.5); G.face(p, [3.5, 1.4, 7.5]); G.run(.4); G.put(p); G.run(.5); need(S.buttons[0].down, 'box on button ' + S.boxes[0].p); G.walk(p, 7.5, 12); G.walk(p, 7.5, 18.5); }));
solo(4, tryIt((G, p, S) => { need(G.shoot(p, 0, [14, 3.5, 4.5]), 'under the beam'); need(G.shoot(p, 1, [14, 6.5, 11.5]), 'across from the target'); G.run(.3); need(S.receivers[0].lit, 'light on target'); G.walk(p, 7.5, 12); G.walk(p, 7.5, 19.5); }));
solo(5, tryIt((G, p, S) => { need(G.shoot(p, 1, [2.5, 4, 1]), 'near wall'); G.walk(p, 5.5, 4.5, 3); need(G.until(() => p.p[1] > 9 && Math.abs(p.v[1]) < 2, 4), 'bounce'); need(G.shoot(p, 0, [5.5, 5, 23]), 'hidden wall'); G.walk(p, 2.5, 4); G.until(() => p.ground, 3); need(G.enter(p, 'r'), 'walk in'); G.walk(p, 5.5, 19.5); }));
solo(6, tryIt((G, p, S) => { need(G.shoot(p, 0, [6.5, 3, 6.5]), 'floor'); need(G.shoot(p, 1, [6.5, 14, 6.5]), 'ceiling'); G.until(() => { G.push(p, 6.5, 6.5); return p.v[1] < -8; }, 5); G.stop(p); G.run(2.5); const v = p.v[1]; let hit = false; G.until(() => { if (p.p[1] < 9 || p.p[1] > 12.5) return; return hit = G.shoot(p, 1, [6.5, p.p[1] + .6, 1]); }, 3); need(hit, 'high wall'); need(G.until(() => p.ground && p.p[2] > 21, 5), 'fly at ' + v.toFixed(1)); G.walk(p, 6.5, 29.5); return 'speed ' + v.toFixed(1); }));
solo(7, tryIt((G, p, S) => {
	need(G.shoot(p, 0, [4.5, 16, 2]) || (G.walk(p, 8, 8), G.shoot(p, 0, [4.5, 16, 2])), 'ceiling over the ledge'); G.walk(p, 5, 6.5); need(G.shoot(p, 1, [5, 4, 4]), 'ledge front'); need(G.enter(p, 'r'), 'up'); G.run(1.2); need(p.p[1] > 11, 'on the ledge');
	need(G.shoot(p, 0, [4.5, 12.5, 1]), 'wall behind'); G.walk(p, 4.5, 4.2, 1.5); need(G.shoot(p, 1, [4.5, 3, 6]), 'floor below'); G.until(() => { G.push(p, 4.5, 6); return p.p[2] < 3; }, 4); G.stop(p); need(G.until(() => p.ground && p.p[2] > 13.5, 4), 'fly');
	G.walk(p, 9.5, 17.5); need(G.grab(p, S.boxes[0]) || (G.walk(p, 10.8, 17.5), G.grab(p, S.boxes[0])), 'grab'); G.face(p, [9.5, 3.3, 15]); G.run(.4); G.put(p); G.run(.4);
	G.walk(p, 9.2, 14.6); need(G.shoot(p, 1, [5.5, 4, 4]), 'ledge front from over here'); G.walk(p, 9.5, 17.8, 2); G.walk(p, 6, 19); need(G.shoot(p, 0, [5.5, 4, 17]), 'behind the pillar'); G.walk(p, S.boxes[0].p[0] - 1.6, S.boxes[0].p[2] + .9, 3); need(G.grab(p, S.boxes[0]), 'grab again'); G.walk(p, 5.5, 19); G.face(p, [5.5, 4.4, 17]); G.run(.4); need(G.enter(p, 'b'), 'back'); G.run(.4);
	G.walk(p, 8.6, 6.2); G.face(p, [10.5, 3.4, 5.5]); G.run(.5); G.put(p); G.run(.6); need(S.buttons[0].down, 'box on button ' + S.boxes[0].p);
	G.walk(p, 12.5, 7.8); need(G.shoot(p, 0, [18, 4.5, 6.5]), 'under the beam'); need(G.shoot(p, 1, [18, 8.5, 6.5]), 'across from the target'); G.run(.4); need(S.receivers[0].lit, 'light on target');
	G.walk(p, 15.5, 5.5, 3); G.until(() => p.p[1] > 9 && p.v[1] < 3, 4); G.walk(p, 15.5, 1.6, 4); }));

/* ---------- 2 Players ---------- */
const coop = (i, f) => { const G = game(COOP[i], 2); G.run(.3); let why = ''; try { why = tryIt(f)(G, G.P[0], G.P[1], G.S) || ''; } catch (e) { why = e.stack; } G.run(.2); check('2 Players ' + (i + 1) + ', ' + COOP[i].name, G.S.winT > 0, 'at ' + G.at(G.P[0]) + ' and ' + G.at(G.P[1]) + ' ' + why); };
coop(0, (G, a, b) => { need(G.shoot(a, 0, [3.5, 5, 21]), 'a far'); need(G.shoot(a, 1, [3.5, 5, 1]), 'a near'); need(G.enter(a, 'b2'), 'a in'); G.walk(a, 3.5, 18.5); need(G.shoot(b, 0, [11, 13, 15]), 'b ceiling'); need(G.shoot(b, 1, [11, 5, 1]), 'b near'); need(G.enter(b, 'r2'), 'b in'); G.run(1.2); G.walk(b, 11.5, 18.5); });
coop(1, (G, a, b, S) => { G.walk(a, 3.5, 4.5); G.walk(b, 8.5, 8.5); need(G.walk(b, 8.5, 13), 'b through'); G.walk(b, 3.5, 14.5); G.walk(a, 8.5, 8.5); need(G.walk(a, 8.5, 13), 'a through'); need(G.shoot(a, 0, [16, 8.6, 14]), 'balcony wall'); need(G.shoot(a, 1, [1, 2.5, 12.5]), 'low wall'); need(G.enter(a, 'b2'), 'a up'); G.until(() => a.ground, 3); G.walk(a, 14.5, 14.5); G.run(1); need(S.on.purple, 'purple on'); G.walk(b, 8.5, 15); need(G.walk(b, 8.5, 20.5), 'b through 2'); G.walk(b, 3.5, 22.5); G.walk(a, 11, 14.5, 3); G.run(.5); G.walk(a, 8.5, 16); need(G.walk(a, 8.5, 21), 'a through 2'); G.walk(a, 6.5, 24.5); G.walk(b, 5, 23.5, 2); G.walk(b, 8.5, 22.5, 2); G.walk(b, 10.5, 24.5); });
coop(2, (G, a, b, S) => { G.walk(a, 8.5, 18.5); need(G.shoot(a, 0, [15, 5, 18]), 'hidden wall'); G.walk(a, 8.5, 5); need(G.shoot(a, 1, [15, 5, 1]), 'cell wall'); need(G.enter(b, 'b2'), 'b in'); G.run(.3); G.walk(b, 12.5, 18.5); need(S.on.purple, 'purple'); G.walk(a, 6.5, 3.5); need(G.walk(a, 2.5, 3.5), 'a through'); G.walk(b, 13, 21.3, 3); G.walk(b, 17.8, 21.4, 3); G.walk(b, 18.5, 18.5); });
coop(3, (G, a, b, S) => { need(G.shoot(b, 0, [4, 1, 6.5]), 'floor'); need(G.shoot(b, 1, [4, 10, 5]), 'tower face'); G.until(() => { G.push(a, 4, 6.7); return S.events.some(e => e.t === 'pass'); }, 5); G.stop(a); need(G.until(() => a.ground && a.p[2] > 14.6, 4), 'fly'); G.walk(a, 4.5, 21.5); need(S.on.purple, 'purple'); G.walk(b, 12.5, 16.5); need(G.walk(b, 12.5, 25.5), 'b through'); G.walk(a, 4.5, 26.5); });
coop(4, (G, a, b, S) => { need(G.shoot(a, 0, [4.5, 3.5, 13]), 'a under the beam'); G.walk(a, 7.5, 9); need(G.shoot(a, 1, [1, 6.5, 6.5]), 'a window wall'); need(G.shoot(b, 0, [20, 6.5, 6.5]), 'b high wall'); need(G.shoot(b, 1, [16.5, 3.5, 13]), 'b across from the target'); G.run(.3); need(S.receivers[0].lit, 'lit'); G.walk(a, 8.5, 11); G.walk(a, 8.5, 16.5); G.walk(a, 5.5, 16.5); G.walk(b, 12.5, 11); G.walk(b, 12.5, 16.5); G.walk(b, 15.5, 16.5); });
coop(5, (G, a, b, S) => { need(G.shoot(b, 0, [5, 1, 10]), 'blue floor'); G.walk(b, 18.5, 13.5); need(G.shoot(b, 1, [14, 6, 14]), 'shaft ceiling'); G.walk(a, 5.5, 2.9, 2); need(G.grab(a, S.boxes[0]), 'grab'); G.walk(a, 5, 8.4); G.face(a, [5, 1.6, 9.6]); G.run(.5); G.put(a); G.until(() => S.on.green, 4); need(S.on.green, 'box in the shaft ' + S.boxes[0].p); G.walk(b, 17.5, 15.5); need(G.walk(b, 17.5, 19), 'b through'); G.walk(b, 13.5, 20.5); need(S.on.purple, 'purple'); G.walk(a, 2, 9); G.walk(a, 2, 14.5); G.walk(a, 5.5, 15); need(G.walk(a, 5.5, 20.5), 'a through'); G.walk(b, 17.5, 20.5); });
coop(6, (G, a, b, S) => { need(G.shoot(b, 1, [9.5, 4, 1]), 'near wall'); G.walk(a, 2.5, 5.5); G.walk(b, 8.5, 4.5, 3); need(G.until(() => b.p[1] > 9.4 && Math.abs(b.v[1]) < 2, 4), 'bounce'); need(G.shoot(b, 0, [7.5, 5, 25]), 'hidden wall'); G.walk(b, 10.5, 3.5); G.until(() => b.ground, 3); need(G.enter(b, 'r2'), 'b in'); G.walk(b, 7, 21); G.walk(b, 2.5, 19.5); G.walk(a, 5, 3, 3); need(G.enter(a, 'r2'), 'a in'); G.walk(a, 5.5, 21.5); G.walk(b, 5, 19, 3); G.walk(b, 8.5, 21.5); });
coop(7, (G, a, b, S) => {
	G.walk(a, 14.5, 6.5); G.walk(b, 11, 8.5); need(G.shoot(b, 0, [4.5, 18, 2.5]), 'ceiling over the ledge'); need(G.shoot(b, 1, [6, 4, 4]), 'ledge front'); G.walk(b, 9, 8.5, 2); G.walk(b, 6, 8.5, 2); need(G.enter(b, 'r2') || G.walk(b, 6, 3, 2, true) || b.p[1] > 8, 'up'); G.run(1.4); need(b.p[1] > 11, 'on the ledge');
	need(G.shoot(b, 0, [4.5, 12.5, 1]), 'wall behind'); G.walk(b, 4.5, 4.2, 1.5); need(G.shoot(b, 1, [4.5, 2, 6]), 'floor under the trapdoor'); G.until(() => { G.push(b, 4.5, 6); return b.p[2] < 3; }, 4); G.stop(b); need(G.until(() => b.ground && b.p[2] > 14.5, 4), 'fly');
	need(G.shoot(b, 1, [4.5, 4.5, 4]), 'ledge front from over here'); G.walk(b, 2, 17, 4); G.walk(b, 2, 22.5, 4); need(G.shoot(b, 0, [8, 4, 21]), 'far side of the wall'); G.walk(a, 9.5, 8.6, 4); need(G.walk(a, 4.5, 8.4, 4), 'a round'); need(G.enter(a, 'r2') || a.p[2] > 20, 'a across'); G.run(.3);
	need(G.shoot(a, 0, [5.5, 5.5, 21]), 'a under the beam'); need(G.shoot(a, 1, [15.5, 7.5, 21]), 'a across from the target'); G.run(.6); need(S.receivers[0].lit, 'lit');
	G.walk(b, 10.5, 22); need(G.shoot(b, 0, [10.5, 10, 33]), 'ledge back wall'); need(G.shoot(b, 1, [10.5, 4, 21]), 'way in'); need(G.enter(b, 'r2'), 'b up'); G.walk(b, 11.5, 30.5); G.walk(a, 12, 23.5, 4); G.walk(a, 10.5, 23, 3); need(G.enter(a, 'r2'), 'a up'); G.walk(a, 9.5, 30.5); });

/* ---------- no way round: walking, jumping and portals alone must not reach these places ---------- */
const never = (title, def, n, robots, x, y, z, who) => check(title, !reach(def, n, robots)(x, y, z, who));
const can = (title, def, n, robots, x, y, z, who) => check(title, reach(def, n, robots)(x, y, z, who));
can('1 Player 2: portals alone reach the exit (the search itself works)', SOLO[1], 1, [0], 6, 7, 16);
never('1 Player 3: needs a fling', SOLO[2], 1, [0], 5, 3, 20);
never('1 Player 4: needs the gate', SOLO[3], 1, [0], 7, 1, 18);
can('1 Player 4: the box can be reached', SOLO[3], 1, [0], 12, 5, 7);
never('1 Player 5: needs the light', SOLO[4], 1, [0], 7, 1, 19);
never('1 Player 6: needs the bounce', SOLO[5], 1, [0], 5, 3, 19);
never('1 Player 7: needs the loop', SOLO[6], 1, [0], 6, 3, 29);
never('1 Player 8: the box needs a fling', SOLO[7], 1, [0], 12, 3, 18);
never('1 Player 8: the exit needs its gate', SOLO[7], 1, [0], 15, 8, 1);
never('2 Players 2: past the first gate', COOP[1], 2, [0, 1], 8, 1, 14);
never('2 Players 3: Red alone stays put', COOP[2], 2, [1], 12, 3, 18);
never('2 Players 3: Blue alone cannot leave', COOP[2], 2, [0], 2, 3, 3);
never('2 Players 3: nobody opens the gate from Blue\'s side', COOP[2], 2, [0, 1], 2, 3, 3);
can('2 Players 3: Red gets out with Blue\'s help', COOP[2], 2, [0, 1], 12, 3, 18, 1);
never('2 Players 4: needs a fling', COOP[3], 2, [0, 1], 4, 5, 22);
never('2 Players 5: needs the light', COOP[4], 2, [0, 1], 8, 1, 16);
never('2 Players 6: needs the box', COOP[5], 2, [0, 1], 17, 1, 20);
never('2 Players 7: needs the bounce', COOP[6], 2, [0, 1], 5, 3, 21);
never('2 Players 8: needs a fling', COOP[7], 2, [0, 1], 15, 3, 16);
never('2 Players 8: the exits need their gate', COOP[7], 2, [0, 1], 9, 7, 30);

/* ---------- marks and crouching ---------- */
for (const [def, n] of [[SOLO[4], 1], [COOP[4], 2]]) for (const m of PB.Sim(def, n).R.marks) { // shot anywhere near a mark, a portal lands on it
	const S = PB.Sim(def, n), r = PB.v.cross([0, 1, 0], m.n); let ok = true;
	for (const u of [-.7, 0, .7]) for (const w of [-1, 0, 1]) { const q = S.settle(PB.v.add(PB.v.add(m.c, PB.v.mul(r, u)), [0, w, 0]), m.n, [0, 0, 1], null); if (!q || len(sub(q.c, m.c)) > 1e-6) ok = false; }
	check(def.name + ': a portal clicks onto the ' + m.kind + ' mark', ok);
}
{
	const G = game(SOLO[4], 1), p = G.P[0]; G.run(.3); G.shoot(p, 0, [14, 4.2, 4.0]); G.shoot(p, 1, [14, 5.8, 12.1]); G.run(.3); check('1 Player 5: careless shots near the marks light the target', G.S.receivers[0].lit);
	const { DARK, WHITE } = PB, hall = { name: 'crouch', size: [7, 9, 20], build(b) { b.fill(1, 2, 8, 5, 7, 11, DARK).fill(1, 0, 14, 5, 0, 17, WHITE).fill(1, 1, 0, 5, 5, 0, WHITE).start(3, 1, 4, 180).exit(5, 1, 18); } };
	const H = game(hall, 1), q = H.P[0], feet = () => q.p[1] - q.h[1]; H.run(.3);
	H.walk(q, 3.5, 13, 3); check('a standing robot does not fit under a low roof', q.p[2] < 8, 'z ' + q.p[2].toFixed(2));
	H.walk(q, 3.5, 5); const eye = H.S.eyeState(q).p[1]; q.in.crouch = true; H.run(.6); check('crouching lowers the eye and keeps the feet down', Math.abs(feet() - 1) < .01 && eye - H.S.eyeState(q).p[1] > .5);
	let far = 0; H.run(5, () => { H.push(q, 3.5, 10); far = Math.max(far, Math.hypot(q.v[0], q.v[2])); return q.p[2] > 9.8; }); H.stop(q); H.run(.2); check('a crouching robot crawls in, at half speed', q.p[2] > 9.5 && far < PB.RUN * .55, 'z ' + q.p[2].toFixed(2) + ' speed ' + far.toFixed(1));
	q.in.crouch = false; H.run(.5); check('it cannot stand up under the roof', q.low && Math.abs(feet() - 1) < .01); H.walk(q, 3.5, 12.8, 4); H.run(.5); check('it stands up once there is room', !q.low && Math.abs(feet() - 1) < .01 && q.p[2] > 12);
	let top = 0; q.in.jump = true; H.run(.9, () => { if (q.v[1] < .5) q.in.crouch = true; top = Math.max(top, feet()); }); q.in.crouch = false; H.run(.6); check('crouching in the air reaches no higher', top < 2.2 && !q.low, 'feet at ' + (top - 1).toFixed(2));
	H.S.portals.b = { k: 'b', c: [3.5, 1, 16], n: [0, 1, 0], up: [0, 0, 1], r: PB.v.cross([0, 0, 1], [0, 1, 0]), age: 1 }; H.S.portals.r = { k: 'r', c: [3.5, 3, 1], n: [0, 0, 1], up: [0, 1, 0], r: PB.v.cross([0, 1, 0], [0, 0, 1]), age: 1 };
	let lost = 0; for (let i = 0; i < 40; i++) { q.p = [3.5, 1.85, 13.2]; q.h = PB.BODY; q.low = false; q.in.crouch = false; q.v = [0, 0, 0]; q.air = 0; H.run(.1); let t = 0; H.run(2.5, () => { H.push(q, 3.5, 16); t += DT; q.in.crouch = Math.floor((t + i * .013) / (.08 + i * .004)) % 2 === 0; return q.p[2] < 7; }); H.stop(q); q.in.crouch = false; H.run(.4); if (q.p[2] > 7 || feet() < .95) lost++; } check('ducking up and down on a floor portal never gets a robot stuck', !lost, lost + ' stuck');
}

console.log(bad ? bad + ' failed' : 'all good');
process.exit(bad ? 1 : 0);
