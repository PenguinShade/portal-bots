// Plays every room of Portal Bots 3D without a browser, through the same inputs a controller gives.
// Run: node test/play-rooms-3d.js      It fails if a room can't be finished, or can be finished in a way it shouldn't.
const PB = require('../3d/sim.js'), { SOLO, COOP } = require('../3d/rooms.js');
const { sub, len, dot, norm, qlook } = PB.v, DT = 1 / 120;
let bad = 0;
const check = (name, ok, more) => { if (!ok) bad++; console.log((ok ? 'ok    ' : 'FAIL  ') + name + (more ? '   ' + more : '')); };

function game(def, n, expert, [near, wait] = [1.7, 7]) { // near: how close the Sweeper may come before a robot runs, and wait: how far from its place it leads the Sweeper off
	const S = PB.Sim(def, n, expert), G = { S, P: S.players, dodges: 0 }, busy = new Set();
	G.run = (s, each) => { for (let i = 0; i < s / DT; i++) { if (S.caught) throw 'stopped: caught by the Sweeper ' + S.sweeper.p.map(v => v.toFixed(1)) + ' after ' + S.time.toFixed(0) + ' s, ' + G.dodges + ' dodges'; if (S.sweeper) for (const p of S.players) if (!busy.has(p) && p.ground && len(sub(p.p, S.sweeper.p)) < near) dodge(p); if (each && each() === true) return true; S.step(DT); } return false; };
	// The Sweeper is close: run off to the far end, wait for it to come along, run round it or jump over it, and carry on where you were.
	function dodge(p) {
		busy.add(p); G.dodges++; const post = p.p.slice(), was = { yaw: p.yaw, pitch: p.pitch, in: S.players.map(q => [q.in.mx, q.in.mz, q.in.crouch]) }; for (const q of S.players) q.in.mx = q.in.mz = 0; p.in.crouch = false;
		const B = S.sweeper, cellOf = q => [Math.floor(q.p[0]), Math.round(q.p[1] - q.h[1]), Math.floor(q.p[2])], ok = (x, y, z) => !S.hard(S.cell(x, y, z)) && !S.hard(S.cell(x, y + 1, z)) && S.hard(S.cell(x, y - 1, z)) && !S.gates.some(g => g.open < .9 && [x, y, z].every((v, i) => g.a[i] < v + 1 && g.b[i] > v)) && !S.boxes.some(b => !b.held && Math.abs(b.p[0] - x - .5) < .9 && Math.abs(b.p[2] - z - .5) < .9 && Math.abs(b.p[1] - y - .5) < 1) && !S.R.pads.some(q => Math.hypot(q.p[0] - x - .5, q.p[2] - z - .5) < 1.5 && Math.abs(q.p[1] - y) < 1) && !Object.values(S.portals).some(q => q && Math.hypot(q.c[0] - x - .5, q.c[2] - z - .5) < 1.3 && Math.abs(q.c[1] - y) < 1.6);
		const ways = (a, gap) => { const from = new Map([[a.join(), null]]), todo = [a]; for (const c of todo) for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = [c[0] + i, c[1], c[2] + k]; if (from.has(q.join()) || !ok(...q) || Math.hypot(q[0] + .5 - B.p[0], q[2] + .5 - B.p[2]) < gap) continue; from.set(q.join(), c); todo.push(q); } return { from, todo }; };
		const go = (w, c) => { const way = []; for (let q = c; q; q = w.from.get(q.join())) way.unshift(q); for (const q of way.slice(1)) G.run(1.5, () => { const d = sub(B.p, p.p); if (p.ground && Math.hypot(d[0], d[2]) < 1.25 && dot(d, p.v) > 0) p.in.jump = true; return G.push(p, q[0] + .5, q[2] + .5) < .3; }); G.stop(p); };
		for (let i = 0; i < 4 && len(sub(post, B.p)) < wait - 2; i++) { const w = ways(cellOf(p), 1.2), far = w.todo.slice().sort((a, b) => len(sub(b, B.p)) - len(sub(a, B.p)))[0]; go(w, far); G.run(12, () => len(sub(p.p, B.p)) < 1.6 || len(sub(post, B.p)) > wait); }
		let w = ways(cellOf(p), 1.1); const back = [Math.floor(post[0]), Math.round(post[1] - .8), Math.floor(post[2])]; if (!w.from.has(back.join())) w = ways(cellOf(p), 0); if (w.from.has(back.join())) go(w, back);
		G.walk(p, post[0], post[2], 2); p.yaw = was.yaw; p.pitch = was.pitch; S.players.forEach((q, i) => { [q.in.mx, q.in.mz, q.in.crouch] = was.in[i]; }); if (p.in.crouch) G.run(.4); busy.delete(p);
	}
	G.until = (f, s) => G.run(s || 6, () => !!f());
	G.face = (p, to) => { p.tilt = [0, 0, 0, 1]; const d = sub(to, S.eyeState(p).p); p.yaw = Math.atan2(-d[0], -d[2]); p.pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])); };
	G.shoot = (p, n, to) => { G.face(p, to); p.in[n ? 'two' : 'one'] = true; S.step(DT); const q = S.portals[p.keys[n]]; return !!q && q.age < DT * 2; };
	// Walk to a spot by pushing the stick, whatever way the robot looks.
	G.push = (p, x, z) => { const dx = x - p.p[0], dz = z - p.p[2], l = Math.hypot(dx, dz), s = Math.min(1, l * 2) / (l || 1), c = Math.cos(p.yaw), n = Math.sin(p.yaw); p.in.mx = (dx * c - dz * n) * s; p.in.mz = -(dx * n + dz * c) * s; return l; };
	G.stop = p => { p.in.mx = p.in.mz = 0; };
	G.walk = (p, x, z, s, jump) => { const r = G.run(s || 6, () => { if (jump && p.ground) p.in.jump = true; return G.push(p, x, z) < .15; }); G.stop(p); return r; };
	G.bank = (p, n, to, ...mirrors) => { let im = to; for (const [axis, at] of mirrors.reverse()) { im = im.slice(); im[axis] = 2 * at - im[axis]; } return G.shoot(p, n, im); }; // a shot off mirrors: each one is [0, 1 or 2 for x, y or z, where its face is], in the order the shot meets them
	G.throw = (p, to) => { G.face(p, to); G.run(.5); p.in.one = true; S.step(DT); };
	G.enter = (p, k, s) => { const A = S.portals[k]; let went = false; const r = G.run(s || 5, () => { for (const e of S.events) if (e.t === 'pass' && e.i === p.i && e.a === k) went = true; S.events.length = 0; if (went) return true; G.push(p, A.c[0] - A.n[0], A.c[2] - A.n[2]); }); G.stop(p); return r; };
	G.grab = (p, b) => { G.face(p, b.p); p.in.grab = true; S.step(DT); return p.hold === b; };
	G.put = p => { p.in.grab = true; S.step(DT); };
	G.at = p => p.p.map(v => v.toFixed(1)).join(',');
	return G;
}

/* ---------- what can be reached by walking, jumping and any portals, with every gate as it starts ---------- */
// One open block is enough to be somewhere, because a robot can crouch. It allows a bit more than a robot can really do (a full running jump everywhere), and it knows nothing about flings or bounce pads.
// robots: which of them move and shoot. Returns a test: can any of them stand here?
// tricks: what they may use besides that. crouch: aiming from low down. mirrors: how many a shot may turn at.
function reach(def, n, robots, { crouch = true, mirrors = 2 } = {}) {
	const S = PB.Sim(def, n), nodes = [], id = new Map(); for (let i = 0; i < 60; i++) S.step(1 / 60); // let the light settle its gates
	const hard = (x, y, z) => S.hard(S.cell(x, y, z));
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
	// The mirrors a shot could turn at, up to two in a row, as the way to the picture of a spot seen in them.
	const front = (m, p) => dot(sub(p, m.c), m.n) > .01, flip = (m, p) => sub(p, PB.v.mul(m.n, 2 * dot(sub(p, m.c), m.n))), ways = [...mirrors > 0 ? S.mirrors.map(m => [m]) : [], ...mirrors < 2 ? [] : S.mirrors.flatMap(a => S.mirrors.filter(b => b !== a && dot(a.n, sub(b.c, a.c)) > .01 && dot(b.n, sub(a.c, b.c)) > .01).map(b => [a, b]))];
	const inside = (m, p) => Math.abs(dot(sub(p, m.c), m.r)) <= m.hw && Math.abs(dot(sub(p, m.c), m.up)) <= m.hh;
	const mirrored = (o, t, n) => ways.some(w => {
		const last = w[w.length - 1]; if (!front(w[0], o) || !front(last, t)) return false; let im = t; for (let i = w.length - 1; i >= 0; i--) im = flip(w[i], im);
		const d = norm(sub(im, o)), k = dot(sub(w[0].c, o), w[0].n) / dot(d, w[0].n); if (k < 0 || !inside(w[0], PB.v.add(o, PB.v.mul(d, k)))) return false;
		const a = S.trace(o, d); return a.path.length === w.length + 1 && a.hit.hit && dot(a.hit.n, n) > .5 && len(sub(a.hit.p, t)) < .05;
	});
	S.players.forEach(p => { p.p = [-99, -99, -99]; }); // out of the way of the test shots
	const heights = crouch ? [.75, 1.4, 2.5] : [1.4, 2.5];
	const sees = (v, q) => heights.some(h => { const o = [v[0] + .5, v[1] + h, v[2] + .5]; if (h > 1 && hard(v[0], v[1] + 1, v[2])) return false; return [0, .8, -.8].some(k => mirrored(o, PB.v.add(q.c, PB.v.mul(q.up, k)), q.n)); }) || heights.some(h => { const o = [v[0] + .5, v[1] + h, v[2] + .5]; return [0, .8, -.8].some(k => { const t = PB.v.add(q.c, PB.v.mul(q.up, k)), d = sub(t, o); if (dot(d, q.n) >= -.05) return false; const c = S.cast(o, norm(d), len(d) + .2, S.opaque); return !c.gate && Math.abs(c.t - len(d)) < .05; }); });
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
	reach.last = { at, see, spots, nodes }; return (x, y, z, who) => { const i = id.get([x, y, z].join()); if (i == null) throw Error(def.name + ': nobody can stand at ' + [x, y, z]); return who == null ? at.some(s => s.has(i)) : at[robots.indexOf(who)].has(i); };
}
module.exports = { PB, SOLO, COOP, game, reach };
if (require.main !== module) return;

/* ---------- 1 Player ---------- */
const plays = [[], []];
const solo = (i, f) => { plays[0][i] = f; const G = game(SOLO[i], 1); G.run(.3); let why = ''; try { why = f(G, G.P[0], G.S) || ''; } catch (e) { why = e.stack; } check('1 Player ' + (i + 1) + ', ' + SOLO[i].name, G.S.winT > 0, 'at ' + G.at(G.P[0]) + ' ' + why); used('1 Player ' + (i + 1), G.S); };
const used = (room, S) => { const B = S.bomb; if (B && S.winT) check(room + ': the bomb leaves a person at least twice the time these robots need', B.on && B.left > B.all / 2, `${(B.all - B.left).toFixed(1)} of ${B.all} s`); };
const need = (ok, what) => { if (!ok) throw 'stopped: ' + what; };
const need2 = (ok, what) => check(what, ok);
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
solo(8, tryIt((G, p) => { G.walk(p, 2.5, 5.5); need(G.bank(p, 0, [9.5, 4.5, 14], [2, 19]), 'off the mirror'); need(G.shoot(p, 1, [3.5, 4, 1]), 'near wall'); need(G.enter(p, 'r'), 'walk in'); G.walk(p, 5, 16.5); need(G.shoot(p, 1, [14, 8.5, 16]), 'over the ledge'); need(G.shoot(p, 0, [9, 4, 14]), 'back wall'); need(G.enter(p, 'b'), 'up'); G.run(.4); G.walk(p, 12.5, 16.5); }));
solo(9, tryIt((G, p, S) => { need(G.shoot(p, 1, [8.5, 2, 1]), 'near wall'); G.walk(p, 10.5, 9.5); G.run(.5); need(!S.receivers[0].lit, 'in the light'); need(G.shoot(p, 0, [2.5, 2.5, 20]), 'through the gate'); need(G.enter(p, 'r'), 'walk in'); G.walk(p, 10, 17.5); need(G.grab(p, S.boxes[0]), 'grab'); G.walk(p, 2.6, 17.2); G.face(p, [2.5, 2, 20]); G.run(.5); need(G.enter(p, 'b'), 'back'); G.run(.3); G.walk(p, 8, 7.9); G.face(p, [8, 1.4, 9.6]); G.run(.6); G.put(p); G.run(.6); need(!S.receivers[0].lit, 'box in the light ' + S.boxes[0].p); G.walk(p, 6, 2.5); G.walk(p, 2.5, 2.5); }));
solo(10, tryIt((G, p) => { need(G.shoot(p, 1, [6.5, 2, 1]), 'near wall'); G.walk(p, 4.5, 8.4); p.in.crouch = true; G.run(.8); need(G.shoot(p, 0, [4.5, 3.15, 20]), 'under and up'); p.in.crouch = false; G.run(.4); need(G.enter(p, 'r'), 'walk in'); G.run(.8); G.walk(p, 6, 18.5); p.in.crouch = true; G.run(.3); G.walk(p, 10.5, 18.6, 5); p.in.crouch = false; G.walk(p, 10.5, 19.5); }));
solo(11, tryIt((G, p, S) => { G.walk(p, 3, 6.5); need(G.bank(p, 0, [9, 4.5, 12], [2, 21]), 'into the case'); need(G.shoot(p, 1, [4.5, 4, 1]), 'near wall'); G.walk(p, 8, 3); need(G.grab(p, S.boxes[0]), 'grab'); G.walk(p, 4.5, 4.4); G.face(p, [4.5, 4.2, 1]); G.run(.6); p.in.one = true; G.run(1.5); need(S.buttons[0].down, 'box on button ' + S.boxes[0].p); G.walk(p, 10.5, 4.5); G.walk(p, 14.5, 4.5); }));
solo(12, tryIt((G, p, S) => { need(G.shoot(p, 0, [3.5, 10.5, 1]) , 'high wall'); G.walk(p, 5, 5.5); need(G.shoot(p, 1, [10.5, 3, 3.5]), 'floor'); G.walk(p, 6.5, 3.5, 3); G.until(() => { G.push(p, 10.5, 3.5); return S.events.some(e => e.t === 'pass'); }, 4); G.stop(p); need(G.until(() => p.ground && p.p[2] > 11.5, 4), 'fly'); G.walk(p, 9.5, 15.5); }));
solo(13, tryIt((G, p) => { G.walk(p, 1.5, 3.4); need(G.bank(p, 0, [13.5, 4.5, 12], [2, 12], [2, 8]), 'zigzag'); need(G.shoot(p, 1, [2.5, 4, 1]), 'near wall'); need(G.enter(p, 'r'), 'walk in'); G.walk(p, 14.5, 9.5); }));
solo(14, tryIt((G, p, S) => { need(G.shoot(p, 0, [4.5, 17.5, 1]), 'high wall'); G.walk(p, 4.5, 3.7, 1.5); need(G.shoot(p, 1, [4.5, 1, 6]), 'floor'); G.until(() => { G.push(p, 4.5, 6); return S.events.some(e => e.t === 'pass'); }, 4); G.stop(p); need(G.until(() => p.ground && p.p[1] > 12, 4), 'first fling'); S.events.length = 0; G.walk(p, 4.5, 9.9, 2); need(G.shoot(p, 0, [1, 9.5, 6.5]), 'side wall'); need(G.shoot(p, 1, [4.5, 1, 6.3]), 'floor again'); G.until(() => { G.push(p, 4.5, 6.3); return S.events.some(e => e.t === 'pass'); }, 4); G.stop(p); need(G.until(() => p.ground && p.p[0] > 12.5, 4), 'second fling'); G.walk(p, 24.5, 6.5); }));
solo(15, tryIt((G, p, S) => { need(G.shoot(p, 0, [1, 8.5, 2.5]) || (G.walk(p, 8, 7), G.shoot(p, 0, [1, 8.5, 2.5])), 'over the ledge'); need(G.shoot(p, 1, [7, 4, 1]), 'near wall'); need(G.enter(p, 'r'), 'up'); G.run(.4); need(G.grab(p, S.boxes[0]), 'grab'); G.walk(p, 5.5, 2.5); G.walk(p, 6.5, 8.2, 4); G.throw(p, [6.5, 8, 16.5]); G.run(2); need(!S.receivers[0].lit, 'box in the light ' + S.boxes[0].p); G.walk(p, 7, 2.5); G.walk(p, 12.5, 2.5); }));
solo(16, tryIt((G, p, S) => { need(G.shoot(p, 1, [9.5, 2.5, 1]), 'near wall'); need(G.shoot(p, 0, [1, 11.5, 3.5]), 'over the ledge'); need(G.enter(p, 'r'), 'up'); G.run(.5); G.walk(p, 3.5, 3.8, 2); need(G.bank(p, 0, [3.5, 1, 15.4], [1, 22]), 'floor behind the wall'); need(G.shoot(p, 1, [3.5, 1, 6.5]), 'floor below'); S.events.length = 0; G.until(() => { G.push(p, 3.5, 6.5); return S.events.some(e => e.t === 'pass'); }, 4); G.stop(p); G.until(() => { G.push(p, 5, 19); return p.ground && p.p[2] > 16.7; }, 4); need(p.p[1] > 6, 'on the ledge'); G.walk(p, 7.5, 20.5); }));
solo(17, tryIt((G, p, S) => { G.walk(p, 1.45, 8.5); need(G.bank(p, 0, [5.5, 4.4, 16], [2, 21]), 'box room'); need(G.shoot(p, 1, [3.5, 4, 1]), 'near wall'); need(G.enter(p, 'r'), 'in'); G.run(.3); G.walk(p, 4, 17.2, 3); need(G.grab(p, S.boxes[0]), 'grab'); G.walk(p, 5.2, 18.3, 3); G.face(p, [5.2, 4, 16]); G.run(.5); need(G.enter(p, 'b'), 'back'); G.run(.3); G.walk(p, 6, 5.9); G.face(p, [6, 3.4, 7.5]); G.run(.6); G.put(p); G.run(.6); need(!S.receivers[0].lit, 'box in the light ' + S.boxes[0].p); G.walk(p, 9, 2); p.in.crouch = true; G.run(.3); G.walk(p, 12.6, 2, 5); p.in.crouch = false; G.run(.4); need(p.p[0] > 12, 'crawl'); G.walk(p, 13, 6.5); need(G.shoot(p, 0, [14.5, 11, 1]), 'high wall'); need(G.shoot(p, 1, [18.5, 3, 4.5]), 'floor'); G.walk(p, 14.5, 4.5, 3); S.events.length = 0; G.until(() => { G.push(p, 18.5, 4.5); return S.events.some(e => e.t === 'pass'); }, 4); G.stop(p); need(G.until(() => p.ground && p.p[2] > 13.5, 4), 'fly'); G.walk(p, 14.5, 18.5); }));
solo(18, tryIt((G, p, S) => { // up to the ledge with the box, a portal at the end of the crawl, back through it, and then the button
	G.walk(p, 1.6, 6.4); need(G.shoot(p, 1, [18, 12.8, 3]), 'over the ledge'); need(G.shoot(p, 0, [6.5, 2, 1]), 'near wall'); G.walk(p, 5.8, 6.5); need(G.grab(p, S.boxes[0]), 'grab'); G.walk(p, 6.5, 2.6); G.face(p, [6.5, 2.4, 1]); G.run(.5); need(G.enter(p, 'b'), 'up'); G.run(.5); G.walk(p, 16.5, 4); G.face(p, [15, 9.4, 4.4]); G.run(.5); G.put(p); G.run(.4); need(S.boxes[0].p[1] > 9 && !S.bomb.on, 'box on the ledge ' + S.boxes[0].p);
	G.walk(p, 12.4, 3, 3); G.until(() => p.ground, 3); G.walk(p, 10.5, 7.6); G.walk(p, 2.5, 7.8); p.in.crouch = true; G.run(.3); for (const [x, z] of [[2.5, 10.5], [16.5, 10.5], [16.5, 12.5], [2.5, 12.5], [2.5, 15.9]]) need(G.walk(p, x, z, 8), 'crawl'); p.in.crouch = false; G.walk(p, 8, 17); need(G.shoot(p, 0, [8.5, 2, 15]), 'end of the crawl'); need(G.enter(p, 'b'), 'back to the ledge'); G.run(.4); G.walk(p, 15, 3.6, 3); need(G.shoot(p, 1, [18, 10, 3]), 'way out, low enough to walk into');
	G.walk(p, 16.3, S.boxes[0].p[2] + .2); need(G.grab(p, S.boxes[0]), 'grab again'); G.walk(p, 16.9, 2.8); G.face(p, [15.5, 9.4, 2.4]); G.run(.6); G.put(p); G.run(.4); need(S.bomb.on, 'on the button ' + S.boxes[0].p); need(G.enter(p, 'r'), 'out'); G.walk(p, 15.5, 17.6); G.walk(p, 15.5, 21.5); }));
solo(19, tryIt((G, p, S) => { G.walk(p, 9.5, 5); need(G.shoot(p, 0, [12.5, 2, 1]), 'near wall'); G.walk(p, 14, 4.2); need(G.grab(p, S.boxes[0]), 'lift'); G.walk(p, 9, 8.2); G.face(p, [3, 1.8, 8.2]); G.run(.4); G.walk(p, 3.5, 8.2); G.face(p, [3.5, 1.6, 4]); G.run(.4); G.walk(p, 3.5, 4.2); G.face(p, [3.5, 1.4, 2.5]); G.run(.5); G.put(p); G.run(.4); need(S.on.green, 'bomb on the button ' + S.boxes[0].p);
	G.walk(p, 4, 8.2); G.walk(p, 14.5, 8.6); G.walk(p, 14.5, 13); need(p.p[2] > 12, 'in'); G.walk(p, 9, 14); need(G.shoot(p, 1, [8.5, 2, 12]), 'inside wall'); need(G.enter(p, 'r'), 'back out'); G.walk(p, 8, 8.2); G.walk(p, 3.5, 7.5); G.walk(p, 3.5, 4.4); need(G.grab(p, S.boxes[0]), 'take it back'); G.walk(p, 3.5, 8.2); G.face(p, [9, 1.8, 8.2]); G.run(.4); G.walk(p, 9, 8.2); G.walk(p, 12.5, 2.8); G.face(p, [12.5, 2.4, 1]); G.run(.4); need(G.enter(p, 'b'), 'in with it');
	G.run(.3); G.walk(p, 8.5, 14.2); G.face(p, [8.5, 1.4, 15.5]); G.run(.5); G.put(p); G.run(.5); need(!S.on.orange, 'bomb in the light ' + S.boxes[0].p); G.walk(p, 6, 14); G.until(() => { if (p.ground && Math.abs(p.p[2] - 14.6) < .2) p.in.jump = true; return G.push(p, 3.5, 18) < .2; }, 4); G.walk(p, 3.5, 22.5); }));

solo(20, tryIt((G, p, S) => { need(G.shoot(p, 0, [2.5, 2.5, 27]), 'far wall'); need(G.shoot(p, 1, [5.5, 2.5, 1]), 'near wall'); G.walk(p, 5.5, 6.3); need(S.on.green, 'pressed'); need(G.enter(p, 'r'), 'short cut'); G.walk(p, 7.5, 25.6, 2); G.walk(p, 7.5, 30.5, 2); }));
solo(21, tryIt((G, p, S) => { G.walk(p, 4, 7); need(G.shoot(p, 0, [3.5, 2.5, 1]), 'by the first'); G.walk(p, 27, 7); need(G.shoot(p, 1, [29.5, 2.5, 1]), 'by the second'); G.walk(p, 5, 7); G.walk(p, 3.5, 4.5); need(G.enter(p, 'b'), 'across'); G.walk(p, 29.5, 4.4, 2); need(S.on.green && S.on.green2, 'both ticking'); G.walk(p, 17, 9.8, 4); G.walk(p, 16.5, 13.5, 2); }));
solo(22, tryIt((G, p, S) => { G.walk(p, 5.5, 7.8); G.walk(p, 2.5, 7.5); need(G.shoot(p, 1, [2.5, 2.5, 1]), 'by the button'); G.walk(p, 2.5, 4.5); G.walk(p, 3.3, 8, 2); need(S.on.green && G.shoot(p, 0, [7.5, 2.5, 24]), 'through the open bars'); G.run(5); need(!S.on.green, 'shut again'); G.walk(p, 2.5, 4.5); need(G.enter(p, 'r'), 'in'); G.walk(p, 7.5, 21, 2); G.walk(p, 3.5, 20.5); }));
solo(23, tryIt((G, p, S) => { G.walk(p, 3, 3.5); need(G.shoot(p, 0, [2, 11.5, 1]), 'high wall'); G.walk(p, 2, 4.8, 2); need(G.shoot(p, 1, [2, 1, 7]), 'pit floor'); G.walk(p, 3.6, 3.8); G.run(3.5); G.walk(p, 1.8, 2.6); need(S.on.green, 'pressed'); S.events.length = 0; G.until(() => { G.push(p, 2, 7); return S.events.some(e => e.t === 'pass'); }, 3); G.stop(p); need(G.until(() => p.ground && p.p[2] > 15, 4), 'fly'); G.walk(p, 9.5, 22.5); }));
solo(24, tryIt((G, p, S) => { need(G.shoot(p, 0, [12, 2.5, 5.5]), 'where they end'); need(G.shoot(p, 1, [6.5, 2.5, 1]), 'near wall'); G.walk(p, 6.5, 7, 1); need(G.until(() => p.p[2] > 21, 9), 'ride'); p.in.jump = true; G.run(.5); G.walk(p, 4.5, 22.5); }));
solo(25, tryIt((G, p, S) => { G.walk(p, 6.5, 2.5); need(G.shoot(p, 0, [12, 2.5, 4.5]), 'where they end'); need(G.shoot(p, 1, [6.5, 1, 8.4]), 'floor'); G.walk(p, 9, 6.6); G.until(() => { G.push(p, 6.5, 8.4); return p.riding; }, 3); G.stop(p); need(G.until(() => p.p[1] > 9.2, 7), 'float'); need(G.until(() => { G.push(p, 6.5, 12.5); return p.ground && p.p[1] > 8; }, 7), 'up'); G.stop(p); G.walk(p, 6.5, 13); need(G.shoot(p, 1, [6.5, 9.5, 1]), 'high wall'); need(G.until(() => p.p[2] > 29, 9), 'across'); p.in.jump = true; G.run(.6); G.walk(p, 3.5, 30.5); }));
solo(26, tryIt((G, p, S) => { G.walk(p, 9, 5.6); need(G.shoot(p, 0, [14, 2.5, 5.5]), 'where they end'); need(G.shoot(p, 1, [8.5, 2.5, 1]), 'near wall'); G.walk(p, 8.5, 3.6); need(S.on.green, 'pressed'); G.walk(p, 10.4, 6, 2); G.walk(p, 10.4, 13.2, 3); G.until(() => { G.push(p, 8.5, 14); return p.riding; }, 2); G.stop(p); need(G.until(() => p.p[2] > 23.3, 6), 'ride'); G.run(1.5); G.walk(p, 3.5, 27.5); }));
solo(27, tryIt((G, p, S) => { const x = S.boxes[0]; G.walk(p, 9, 7.6); need(G.shoot(p, 0, [18, 2.5, 4.5]), 'where they end'); need(G.shoot(p, 1, [9.5, 8, 1]), 'high wall'); G.walk(p, 6.8, 7.6); need(G.grab(p, x), 'grab'); G.walk(p, 6.8, 6.2); G.face(p, [6.8, 2.3, 4.6]); G.run(.5); G.put(p); need(G.until(() => x.p[2] > 18.4, 12), 'box over the shaft ' + x.p); G.run(1); need(G.shoot(p, 1, [3.5, 2, 1]), 'take them away'); G.run(1.5); need(S.on.green, 'box on button ' + x.p); G.walk(p, 5, 7.5); G.walk(p, 3.5, 7.6); G.until(() => p.riding, 1); need(G.until(() => p.p[2] > 16, 7), 'ride'); p.in.jump = true; G.run(.5); G.walk(p, 7, 16.3); G.walk(p, 11, 16.4); G.walk(p, 15.5, 17.5); }));
solo(28, tryIt((G, p, S) => { const x = S.boxes[0]; G.walk(p, 9.5, 3.8); need(G.grab(p, x), 'grab'); G.walk(p, 5, 5.5); G.face(p, [3.5, 1.6, 5.5]); G.run(.5); G.put(p); G.run(.5); need(S.on.moon, 'moon'); G.walk(p, 6.5, 11); G.walk(p, 6.5, 17.5, 4, true); }));
solo(29, tryIt((G, p, S) => { const x = S.boxes[0]; G.walk(p, 6, 3.5); G.walk(p, 3.6, 3.5); need(S.on.moon, 'moon'); G.walk(p, 7.6, 3.5, 2); G.walk(p, 9.6, 3.5, 3, true); G.until(() => p.ground, 3); need(p.p[1] > 4, 'on the ledge'); need(G.grab(p, x), 'grab'); G.walk(p, 7.5, 5); G.until(() => p.ground, 3); G.walk(p, 6.5, 13.6); G.face(p, [6.5, 1.6, 15.5]); G.run(.5); G.put(p); G.run(.5); need(S.on.moon, 'moon to stay'); G.walk(p, 3.5, 13); G.walk(p, 3.5, 19.6); G.walk(p, 3.5, 32, 4, true); G.walk(p, 6.5, 34.5); }));
solo(30, tryIt((G, p, S) => { const x = S.boxes[0]; G.walk(p, 9.5, 8.2); need(G.grab(p, x), 'grab'); G.walk(p, 6.5, 6.3); G.face(p, [6.5, 1.6, 4.4]); G.run(.5); G.put(p); G.run(.5); need(S.on.moon, 'moon'); need(G.shoot(p, 0, [9.5, 2.5, 1]), 'near wall'); G.walk(p, 9, 9); G.walk(p, 9, 12, 4, true); G.until(() => p.ground, 3); G.walk(p, 9, 17.5, 5, true); G.until(() => p.ground, 3); need(p.p[1] > 7, 'at the top'); G.walk(p, 3, 18.6); need(G.shoot(p, 1, [2.8, 8.4, 17]), 'behind the wall'); need(G.enter(p, 'r'), 'back down'); G.walk(p, 7.8, 3.5); need(G.grab(p, x), 'take it back'); G.face(p, [9.5, 2, 1]); G.run(.4); need(G.enter(p, 'b'), 'up with it'); G.walk(p, 7.7, 17.6); G.face(p, [9.5, 7.8, 17.5]); G.run(.5); G.put(p); G.run(.5); need(S.on.green, 'on the button'); G.walk(p, 6.5, 18.6); G.walk(p, 6.5, 23.5); }));
solo(31, tryIt((G, p, S) => { const x = S.boxes[0]; G.walk(p, 5.4, 7.4); need(S.on.moon, 'moon'); G.walk(p, 8, 4.4, 2); G.walk(p, 10, 2.6, 3, true); G.until(() => p.ground, 3); need(p.p[1] > 4, 'on the ledge'); need(G.grab(p, x), 'grab'); G.walk(p, 7, 5); G.until(() => p.ground, 3); G.walk(p, 5.5, 7.5); G.face(p, [6.5, 18, 27.5]); G.run(.8); need(S.on.moon, 'light'); p.in.one = true; S.step(DT); need(G.until(() => S.on.green, 14), 'caught by the bubbles ' + x.p); G.walk(p, 9, 6.5); G.walk(p, 15.5, 6.5); }));
solo(32, tryIt((G, p, S) => { const m = S.boxes[0]; need(G.until(() => { G.push(p, m.p[0], m.p[2] - 1.6); return len(sub(m.p, p.p)) < 2; }, 6), 'catch up'); G.stop(p); need(G.grab(p, m), 'grab'); G.walk(p, 3.5, 4.5); G.face(p, [3.5, 1.4, 9]); G.run(.5); G.put(p); need(G.until(() => S.on.green, 7), 'through the hole ' + m.p); G.walk(p, 9.5, 7.5); G.walk(p, 9.5, 14.5); }));
solo(33, tryIt((G, p, S) => { const m = S.boxes[0]; G.walk(p, 5.5, 5.5); need(G.shoot(p, 0, [16, 2, 13.5]), 'in line with the hole'); need(G.shoot(p, 1, [1, 2, 4.5]), 'near wall'); need(G.until(() => { G.push(p, m.p[0] - 1.4, m.p[2]); return len(sub(m.p, p.p)) < 2; }, 6), 'catch up'); G.stop(p); need(G.grab(p, m), 'grab'); G.walk(p, 5.5, 4.5); G.face(p, [1, 1.3, 4.5]); G.run(.5); G.put(p); G.run(.2); G.walk(p, 9.8, 4.5); need(G.until(() => S.on.green, 9), 'through the hole ' + m.p); G.walk(p, 14.5, 4.5); }));
solo(34, tryIt((G, p, S) => { const [x, m] = S.boxes[0].mouse ? [S.boxes[1], S.boxes[0]] : S.boxes; G.walk(p, 10.3, 8.5); need(G.shoot(p, 0, [1, 7, 8.5]), 'over the ledge'); G.walk(p, 6, 8); need(G.shoot(p, 1, [3, 2, 1]), 'near wall'); G.walk(p, 3, 4.5); need(G.enter(p, 'r'), 'up'); G.walk(p, 1.6, 7.6); need(G.grab(p, x), 'grab the box'); G.walk(p, 6, 8.5); G.until(() => p.ground, 2); G.face(p, [8, 1.4, 8.5]); G.run(.5); G.put(p); G.run(.3);
	need(G.until(() => { G.push(p, m.p[0] + 1.4, m.p[2]); return len(sub(m.p, p.p)) < 2; }, 8), 'catch the mouse'); G.stop(p); need(G.grab(p, m), 'grab the mouse'); G.walk(p, 8, 6.5); G.face(p, [12, 1.3, 6.5]); G.run(.5); G.put(p); need(G.until(() => m.p[0] > 11.6, 5), 'in ' + m.p); G.walk(p, 7.6, 7.2); need(G.grab(p, x), 'the box again'); G.walk(p, 8.9, 6.5); G.face(p, [12, 1.2, 6.5]); G.run(.5); G.put(p); G.run(3); need(S.on.green, 'shut in ' + m.p + ' box ' + x.p); G.run(3); need(S.on.green, 'still on');
	G.walk(p, 7.5, 6); G.until(() => { G.push(p, 7.5, 12); return p.riding; }, 2); G.stop(p); need(G.until(() => p.p[2] > 27, 9), 'ride'); p.in.jump = true; G.run(.6); G.walk(p, 3.5, 30.5); }));
solo(35, tryIt((G, p, S) => { const m = S.boxes[0]; need(G.shoot(p, 0, [2.5, 2, 19]), 'end of the first'); need(G.shoot(p, 1, [6.5, 2, 19]), 'end of the second'); need(G.until(() => { G.push(p, m.p[0], m.p[2] - 1.5); return len(sub(m.p, p.p)) < 2; }, 8), 'catch up'); G.stop(p); need(G.grab(p, m), 'grab'); G.walk(p, 2.5, 4.5); G.face(p, [2.5, 1.4, 9]); G.run(.5); G.put(p); need(G.until(() => S.on.green, 14), 'first button ' + m.p); G.walk(p, 9.5, 5); G.run(.3); need(G.shoot(p, 0, [10.5, 2, 19]), 'end of the third'); need(G.until(() => S.on.purple, 14), 'second button ' + m.p); G.walk(p, 10.5, 4.5); G.walk(p, 15.5, 4.5); }));
solo(36, tryIt((G, p, S) => { const x = S.boxes[0]; G.walk(p, 7.5, 3.6); need(G.grab(p, x), 'grab'); const hide = () => G.face(p, [4.5, 2, 21.5]); const to = (x, z) => G.run(5, () => { hide(); return G.push(p, x, z) < .2; }); hide(); G.run(.5); to(7.2, 6); to(4.6, 6.4); to(4.6, 17.7); to(7.3, 17.9); need(!p.out, 'unseen'); G.walk(p, 7.5, 20.5); }));
solo(37, tryIt((G, p, S) => { const [x, y] = S.boxes; G.walk(p, 9.5, 3.4); need(G.shoot(p, 0, [1, 2, 8.5]), 'behind the near one'); need(G.shoot(p, 1, [9.5, 2, 1]), 'near wall'); G.walk(p, 10.6, 3.5); need(G.grab(p, x), 'grab'); G.walk(p, 9.5, 4); G.throw(p, [9.5, 1.9, 1]); need(G.until(() => S.watchers[0].out, 3), 'over it goes ' + x.p); need(G.shoot(p, 0, [22, 2, 8.4]), 'behind the far one'); G.walk(p, 13.6, 3.5); need(G.grab(p, y), 'grab the other'); G.walk(p, 9.5, 4); G.throw(p, [9.5, 1.9, 1]); need(G.until(() => S.watchers[1].out, 3), 'and the other ' + y.p); G.walk(p, 6.5, 5); G.walk(p, 6.5, 8.5); G.walk(p, 13.5, 8.5); G.walk(p, 13.5, 12); G.walk(p, 5.5, 12.5); }));
solo(38, tryIt((G, p, S) => { G.walk(p, 5.5, 7.5); need(G.shoot(p, 0, [18, 2, 4.5]), 'where the light ends'); need(G.shoot(p, 1, [9.5, 2, 1]), 'opposite the watcher'); G.walk(p, 3.5, 7.6); need(S.on.green, 'open'); G.walk(p, 7.4, 8.6, 2); G.walk(p, 8.5, 10.5, 2); G.walk(p, 8.5, 19.5, 3); need(!p.out, 'unseen'); G.walk(p, 6.5, 20.5, 2); need(S.watchers[0].blind, 'blind'); G.walk(p, 6.5, 23.3); G.walk(p, 12.5, 23.3); G.walk(p, 15.5, 21.5); }));
solo(39, tryIt((G, p, S) => { const [x, m] = S.boxes[0].mouse ? [S.boxes[1], S.boxes[0]] : S.boxes; need(G.shoot(p, 0, [16, 2, 6.5]), 'in line with the hole'); need(G.shoot(p, 1, [5.5, 2, 1]), 'near wall'); need(G.until(() => { G.push(p, m.p[0] + 1.4, m.p[2]); return len(sub(m.p, p.p)) < 2; }, 8), 'catch the mouse'); G.stop(p); need(G.grab(p, m), 'grab the mouse'); G.walk(p, 5.5, 9); G.face(p, [5.5, 1.4, 1]); G.run(.5); G.put(p); G.run(.2); G.walk(p, 7, 9.4); G.walk(p, 8.5, 8.8); need(G.grab(p, x), 'grab the box'); G.walk(p, 3.5, 11.5); need(G.until(() => S.on.green, 9), 'open ' + m.p); G.walk(p, 3.5, 15.6, 3); need(p.p[2] > 15, 'in');
	G.face(p, [2.4, 1.3, 15.6]); G.run(.4); G.put(p); G.run(.3); G.walk(p, 4.5, 16); need(G.shoot(p, 0, [16, 2.5, 18.5]), 'where they end'); G.walk(p, 6.3, 16.2); need(G.shoot(p, 1, [9, 2, 15]), 'toward the watcher'); G.walk(p, 4, 15.6); need(G.grab(p, x), 'the box again'); const hide = () => G.face(p, [8.5, 2, 36.5]); hide(); G.run(.4); need(G.until(() => { hide(); G.push(p, 9, 16.4); return p.riding && p.p[0] > 8.4; }, 4), 'aboard'); G.stop(p); need(G.until(() => { hide(); return p.p[2] > 33; }, 9), 'ride ' + p.p); G.run(3, () => { hide(); if (p.riding) p.in.jump = true; return G.push(p, 5.6, 34) < .2; }); need(!p.out, 'unseen');
	G.walk(p, 3.5, 38.6); G.face(p, [3.5, 1.6, 40.5]); G.run(.5); G.put(p); G.run(.5); need(S.on.moon, 'moon'); G.walk(p, 4.5, 41.5); G.walk(p, 4.5, 45.3, 4, true); G.until(() => p.ground, 3); need(p.p[1] > 4, 'up'); G.walk(p, 8.5, 44.4); G.walk(p, 8.5, 46.7); G.walk(p, 8.5, 59.5, 5, true); }));

/* ---------- 2 Players ---------- */
const coop = (i, f) => { plays[1][i] = tryIt(f); const G = game(COOP[i], 2); G.run(.3); let why = ''; try { why = tryIt(f)(G, G.P[0], G.P[1], G.S) || ''; } catch (e) { why = e.stack; } if (!G.S.caught) G.run(.2); check('2 Players ' + (i + 1) + ', ' + COOP[i].name, G.S.winT > 0, 'at ' + G.at(G.P[0]) + ' and ' + G.at(G.P[1]) + ' ' + why); used('2 Players ' + (i + 1), G.S); };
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
coop(8, (G, a, b, S) => { G.walk(a, 1.5, 12.4); need(G.bank(a, 0, [6.5, 2.4, 15], [2, 19]), 'off the mirror'); need(G.shoot(a, 1, [14, 2.5, 1]), 'near wall'); need(G.enter(b, 'b2'), 'b in'); G.walk(b, 15.5, 16.5); need(S.on.purple, 'purple'); G.walk(a, 9, 11.5); G.walk(a, 9, 16); G.walk(a, 6.5, 17.5); G.walk(b, 12.5, 17.5); });
coop(9, (G, a, b, S) => { G.walk(a, 4.6, 3.6); need(G.grab(a, S.boxes[0]), 'grab'); G.walk(a, 5.5, 4.5); G.throw(a, [8.5, a.p[1] + .6 + 3 * Math.tan(1.03), 4.5]); G.run(2.5); const x = S.boxes[0]; need(x.p[0] > 9, 'over the wall ' + x.p); G.walk(b, x.p[0] - 1.4, x.p[2] - .6, 4); need(G.grab(b, x), 'b grab ' + x.p); G.walk(b, 12.2, 6.6, 4); G.face(b, [13.4, 1.4, 8.4]); G.run(.6); G.put(b); G.run(.6); need(S.on.green, 'box on button ' + x.p); G.walk(a, 4.5, 11); G.walk(a, 4.5, 15.5); G.walk(b, 11, 9); G.walk(b, 12, 11); G.walk(b, 12.5, 15.5); });
coop(10, (G, a, b, S) => { G.walk(a, 4, 6); G.walk(b, 13.5, 6.5); need(G.until(() => a.p[1] > 9, 4), 'boing'); G.until(() => { G.push(a, 4.5, 11); return a.ground; }, 3); need(a.p[1] > 8, 'on the ledge'); G.walk(a, 5, 9.2); need(G.shoot(a, 1, [12, 5, 1]), 'near wall'); G.walk(a, 7.4, 13); need(G.shoot(a, 0, [12, 5, 19]), 'far wall'); need(G.enter(b, 'b2'), 'b in'); G.walk(b, 12.5, 15.5); G.walk(a, 4.5, 15.5); });
coop(11, (G, a, b, S) => { G.walk(b, 12, 6.8); G.walk(a, 4.5, 5.5); G.run(.6); G.walk(b, 12, 10.5); G.walk(a, 4.5, 9); G.run(.6); G.walk(b, 16, 10.5); G.walk(b, 16, 14.5); G.walk(a, 4.5, 5.5); G.run(.6); G.walk(b, 12, 14.5); G.walk(b, 12, 18); G.walk(b, 15.5, 20.5); need(S.on.purple, 'purple'); G.walk(a, 5, 14); G.walk(a, 5, 18); G.walk(a, 4.5, 20.5); G.walk(b, 9.5, 20.5); });
coop(12, (G, a, b, S) => {
	G.walk(b, 6.5, 6.4); G.walk(b, 6.5, 7.5); need(S.on.green, 'green'); G.walk(a, 3.5, 7.6); S.events.length = 0; G.bank(a, 0, [8, 3.5, 3], [2, 12]); need(S.events.some(e => e.t === 'zap' && e.i === 1), 'a standing Red gets hit'); G.run(.5);
	G.walk(b, 6.5, 6.4); G.walk(b, 6.5, 7.5); b.in.crouch = true; G.run(.6); need(G.bank(a, 0, [8, 3.5, 3], [2, 12]), 'over Red'); need(G.shoot(a, 1, [4, 2, 4]), 'own wall'); need(G.enter(a, 'b2'), 'a out'); b.in.crouch = false; G.walk(a, 8, 5); G.walk(a, 11.5, 4); G.walk(b, 6.5, 5.5); G.walk(b, 11.5, 6); });
coop(13, (G, a, b, S) => { need(G.shoot(a, 0, [5, 9, 10]), 'ceiling'); need(G.shoot(a, 1, [2.5, 4, 1]), 'near wall'); G.walk(b, 14.5, 4.4); need(G.enter(a, 'b2'), 'a in'); G.until(() => a.ground, 3); G.walk(a, 5.5, 9.5, 3); G.run(.6); G.walk(b, 14.5, 7); need(b.p[2] > 6, 'b through'); G.walk(b, 14.5, 12.5); need(S.on.green, 'green'); G.walk(a, 5, 6, 2); G.run(.5); G.walk(a, 8.5, 2); G.walk(a, 13, 2); G.walk(a, 16.5, 2.5); G.walk(b, 12.5, 14.5); });
coop(14, (G, a, b, S) => { need(G.shoot(b, 0, [4.5, 7, 3.5]), 'ceiling from below'); G.until(() => { if (b.ground && b.p[2] > 5) b.in.jump = true; return G.push(b, 12, 14) < .3; }, 12); G.stop(b); need(b.p[1] > 8, 'up the stairs'); need(G.shoot(b, 1, [4.5, 11.8, 1]), 'loft wall'); G.walk(a, 4.5, 3.5, 3); G.until(() => { G.push(a, 4.5, 3.5); return S.events.some(e => e.t === 'pass'); }, 3); G.stop(a); G.until(() => a.ground && a.p[2] > 8, 4); need(a.p[1] > 3 && a.p[2] > 13, 'fly'); G.walk(a, 2.5, 20.5); need(S.on.purple, 'purple'); G.walk(b, 12.5, 16); G.walk(b, 12.5, 21.5); G.walk(a, 5.5, 21.5); });
coop(15, (G, a, b, S) => { need(G.shoot(b, 0, [3.5, 1, 4]), 'floor'); need(G.shoot(b, 1, [3.5, 15, 4]), 'ceiling'); G.until(() => { G.push(a, 3.5, 4); return a.v[1] < -8; }, 5); G.stop(a); G.walk(b, 9, 12); G.run(1); need(G.shoot(b, 1, [3.5, 6, 9]), 'hidden wall'); need(G.until(() => a.ground && a.p[2] > 21, 5), 'fly'); G.walk(a, 2.5, 25.5); need(S.on.purple, 'purple'); G.walk(b, 10.5, 21); G.walk(b, 10.5, 26.5); G.walk(a, 4.5, 27.5); });
coop(16, (G, a, b, S) => { need(G.shoot(b, 0, [4.5, 1, 5.4]), 'floor'); need(G.shoot(b, 1, [13, 11, 1]), 'high wall'); G.walk(a, 5.5, 1.5); G.walk(a, 4.5, 1.2); need(G.grab(a, S.boxes[0]), 'grab'); G.walk(a, 4.5, 3.4, 2); G.face(a, [4.5, 8.2, 5.4]); G.run(.6); G.put(a); const x = S.boxes[0]; G.run(4); need(x.p[0] > 9 && x.p[2] > 13, 'box flew ' + x.p); G.walk(b, x.p[0], x.p[2] - 1.5, 4); need(G.grab(b, x), 'b grab ' + x.p); G.walk(b, 13.8, 16.5, 4); G.face(b, [15.5, 2.4, 16.5]); G.run(.6); G.put(b); G.run(.6); need(S.on.green, 'box on button ' + x.p); G.walk(b, 12.5, 19); G.walk(b, 12.5, 25.5); G.walk(a, 6.5, 5, 2); G.run(.8); G.walk(a, 2.5, 8); G.walk(a, 2.5, 12.5); });
coop(17, (G, a, b, S) => { G.walk(b, 12.5, 7); G.walk(a, 5.5, 3.5); G.run(.6); G.walk(b, 12.5, 10.5); need(b.p[2] > 9, 'b through'); G.walk(a, 5.8, 5); G.walk(a, 4, 6, 3); G.walk(b, 14.5, 11.5); need(G.until(() => a.p[1] > 9, 4), 'boing'); G.until(() => { G.push(a, 4.5, 10.5); return a.ground; }, 3); need(a.p[1] > 8, 'on the ledge');
	G.walk(a, 6.5, 12.5); need(G.bank(a, 0, [13.8, 4.5, 18], [2, 24]), 'off the mirror'); need(G.shoot(a, 1, [16, 4.5, 12.5]), 'side wall'); G.walk(b, 9.5, 13.6); need(G.shoot(b, 0, [4.5, 1, 14.6]), 'floor under the ledge'); G.walk(b, 13, 12.5); need(G.enter(b, 'b2'), 'b across'); G.walk(b, 10, 21); need(G.shoot(b, 1, [4, 7.5, 19]), 'hidden wall');
	G.walk(a, 4.5, 11.5); S.events.length = 0; G.until(() => { G.push(a, 4.5, 14.6); return S.events.some(e => e.t === 'pass'); }, 4); G.stop(a); need(G.until(() => a.ground && a.p[2] > 26, 4), 'fly'); G.walk(a, 4.5, 31.5); G.walk(b, 11.5, 21.5); });
coop(18, (G, a, b, S) => { need(G.shoot(b, 0, [10.5, 4, 1]), 'near wall'); G.walk(b, 9, 7.6); need(G.shoot(b, 1, [1, 4, 15.5]), 'far side'); need(G.enter(b, 'r1'), 'b over'); need(G.enter(a, 'r1'), 'a over'); need(!S.bomb.on, 'not lit yet'); G.walk(a, 3, 15.5); need(G.shoot(a, 0, [20, 3.5, 4.5]), 'under the beam'); need(G.shoot(a, 1, [20, 7.5, 6.5]), 'across from the target'); G.run(.5); need(S.bomb.on, 'lit');
	G.walk(b, 10.5, 15.5); G.walk(b, 10.5, 20); need(b.p[2] > 19, 'b through the gate'); need(G.shoot(b, 0, [10.5, 9.8, 26]), 'over the ledge'); need(G.shoot(b, 1, [6, 4, 19]), 'inside wall'); G.walk(b, 7, 20.3); need(G.enter(b, 'r2'), 'b up'); G.walk(a, 10.5, 15.4); G.walk(a, 10.5, 20); G.walk(b, 13.5, 24.5); G.walk(a, 7, 20.3); need(G.enter(a, 'r2'), 'a up'); G.run(.3); G.walk(a, 7.5, 24.5); });
coop(19, (G, a, b, S) => { G.walk(a, 4, 7.4); G.walk(b, 17, 7.4); need(G.shoot(a, 0, [16, 4, 19.6]), 'the wall Red needs'); need(G.shoot(b, 0, [5, 4, 19.6]), 'the wall Blue needs'); need(G.shoot(a, 1, [13.5, 4, 1]), 'Red\'s near wall'); need(G.shoot(b, 1, [7.5, 4, 1]), 'Blue\'s near wall'); need(G.enter(a, 'r2'), 'a over'); need(G.enter(b, 'b2'), 'b over'); G.run(.3);
	G.walk(a, 7.5, 18.5); need(S.on.green, 'green'); G.walk(b, 13.5, 20); G.walk(b, 13.5, 24.5); need(S.on.purple, 'purple'); G.walk(a, 7.5, 23); G.walk(a, 3.5, 24.5); G.walk(b, 17.5, 24.5); });
coop(20, (G, a, b, S) => { const x = S.boxes[0], lob = (p, at, to) => { G.walk(p, ...at); G.throw(p, to); G.run(1.8); };
	G.walk(a, 4.5, 6.9); need(G.grab(a, x), 'lift'); G.walk(a, 4.4, 7.2); G.face(a, [2.5, 1.4, 5.5]); G.run(.5); G.walk(a, 3.7, 6.7); G.face(a, [2.5, 1.4, 5.5]); G.run(.4); G.put(a); G.run(.4); need(S.on.green, 'bomb on green ' + x.p); G.walk(b, 12.5, 7.6); G.walk(a, 6.5, 5.5); need(S.on.green2, 'both green'); G.walk(b, 12.5, 12); need(b.p[2] > 10, 'b through');
	G.walk(a, 3.8, 6.8); need(G.grab(a, x), 'a takes it'); lob(a, [4.6, 11.6], [8.5, 7.6, 11.9]); need(x.p[0] > 9, 'over to Red ' + x.p); G.walk(b, x.p[0] - .4, x.p[2] + 1.7, 3); need(G.grab(b, x), 'b takes it ' + x.p + ' ' + G.at(b)); G.walk(b, 12, 13.6); G.face(b, [10.5, 1.4, 15.5]); G.run(.5); G.walk(b, 11.7, 14.3); G.face(b, [10.5, 1.4, 15.5]); G.run(.4); G.put(b); G.run(.4); need(S.on.purple, 'bomb on purple ' + x.p); G.walk(a, 4.5, 12.6); G.walk(b, 14.5, 15.5); need(S.on.purple2, 'both purple'); G.walk(a, 4.5, 16.5); need(a.p[2] > 15, 'a through');
	G.walk(b, 11.9, 14.4); need(G.grab(b, x), 'b takes it back'); lob(b, [12.2, 16.8], [8.5, 7.6, 16.9]); need(x.p[0] < 8, 'over to Blue ' + x.p); G.walk(a, x.p[0] + 1.6, x.p[2] + .6, 3); need(G.grab(a, x), 'a takes it ' + x.p + ' ' + G.at(a)); G.walk(a, 4, 18.6); G.face(a, [2.5, 1.4, 20.5]); G.run(.5); G.walk(a, 3.6, 19.2); G.face(a, [2.5, 1.4, 20.5]); G.run(.4); G.put(a); G.run(.4); need(S.on.orange, 'bomb on orange ' + x.p); G.walk(b, 12.5, 17.4); G.walk(a, 6.5, 20.5); need(S.on.orange2, 'both orange'); G.walk(b, 12.5, 24.5); G.walk(a, 4.5, 24.5); });

/* ---------- no way round: walking, jumping and portals alone must not reach these places ---------- */
const never = (title, def, n, robots, x, y, z, who, tricks) => check(title, !reach(def, n, robots, tricks)(x, y, z, who));
const also = (def, more) => Object.assign({}, def, { build(b) { def.build(b); more(b); } });
const can = (title, def, n, robots, x, y, z, who, tricks) => check(title, reach(def, n, robots, tricks)(x, y, z, who));
can('1 Player 2: portals alone reach the exit (the search itself works)', SOLO[1], 1, [0], 6, 7, 16);
never('1 Player 3: needs a fling', SOLO[2], 1, [0], 5, 3, 20);
never('1 Player 4: needs the gate', SOLO[3], 1, [0], 7, 1, 18);
can('1 Player 4: the box can be reached', SOLO[3], 1, [0], 12, 5, 7);
never('1 Player 5: needs the light', SOLO[4], 1, [0], 7, 1, 19);
never('1 Player 6: needs the bounce', SOLO[5], 1, [0], 5, 3, 19);
never('1 Player 7: needs the loop', SOLO[6], 1, [0], 6, 3, 29);
never('1 Player 8: the box needs a fling', SOLO[7], 1, [0], 12, 3, 18);
never('1 Player 8: the exit needs its gate', SOLO[7], 1, [0], 15, 8, 1);
never('1 Player 9: needs the mirror', SOLO[8], 1, [0], 4, 3, 16, null, { mirrors: 0 });
never('1 Player 10: needs the light blocked', SOLO[9], 1, [0], 10, 1, 17);
never('1 Player 10: the exit needs its gate', SOLO[9], 1, [0], 2, 1, 2);
never('1 Player 11: needs to crouch', SOLO[10], 1, [0], 10, 1, 19, null, { crouch: false });
never('1 Player 12: the case needs the mirror', SOLO[11], 1, [0], 8, 3, 12, null, { mirrors: 0 });
never('1 Player 12: the exit needs its gate', SOLO[11], 1, [0], 14, 3, 4);
never('1 Player 13: needs a bounce', SOLO[12], 1, [0], 9, 3, 15);
never('1 Player 14: one mirror is not enough', SOLO[13], 1, [0], 14, 3, 9, null, { mirrors: 1 });
never('1 Player 15: the high ledge needs a fling', SOLO[14], 1, [0], 4, 12, 12);
never('1 Player 15: so does the exit', SOLO[14], 1, [0], 24, 4, 6);
never('1 Player 16: the light is out of reach', SOLO[15], 1, [0], 7, 2, 17);
never('1 Player 16: the exit needs its gate', SOLO[15], 1, [0], 12, 3, 2);
never('1 Player 17: needs the ceiling mirror', SOLO[16], 1, [0], 7, 1, 15, null, { mirrors: 0 });
never('1 Player 17: needs the fall', SOLO[16], 1, [0], 7, 6, 20);
never('1 Player 18: the box needs the mirror', SOLO[17], 1, [0], 3, 3, 19, null, { mirrors: 0 });
never('1 Player 18: the pad room needs its gate', SOLO[17], 1, [0], 13, 3, 6);
never('1 Player 18: the exit needs the flight', SOLO[17], 1, [0], 14, 3, 18);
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
never('2 Players 9: needs the mirror', COOP[8], 2, [0, 1], 12, 1, 17, null, { mirrors: 0 });
never('2 Players 9: Red alone stays put', COOP[8], 2, [1], 12, 1, 17);
never('2 Players 10: needs the box', COOP[9], 2, [0, 1], 12, 1, 15);
never('2 Players 10: Blue cannot carry it over', COOP[9], 2, [0], 12, 1, 5);
never('2 Players 11: needs the bounce', COOP[10], 2, [0, 1], 4, 8, 15);
never('2 Players 11: Red needs Blue up there', COOP[10], 2, [0, 1], 12, 3, 15);
never('2 Players 12: needs the light and the dark', COOP[11], 2, [0, 1], 9, 1, 20);
never('2 Players 14: needs both lights blocked', COOP[13], 2, [0, 1], 12, 3, 14);
never('2 Players 14: Blue needs Red to let him out', COOP[13], 2, [0, 1], 16, 3, 2, 0);
can('2 Players 14: Blue gets to the crossing', COOP[13], 2, [0], 5, 3, 9);
never('2 Players 15: needs the bounce', COOP[14], 2, [0, 1], 5, 3, 21);
never('2 Players 16: needs the speed', COOP[15], 2, [0, 1], 4, 3, 27);
never('2 Players 17: Blue cannot carry it over', COOP[16], 2, [0, 1], 12, 2, 16, 0);
never('2 Players 17: the exits need the box', COOP[16], 2, [0, 1], 12, 2, 25);
never('2 Players 18: Blue needs the bounce', COOP[17], 2, [0, 1], 4, 8, 10);
never('2 Players 18: Red needs the dark', COOP[17], 2, [0, 1], 12, 3, 10);
never('2 Players 18: the exits are out of reach', COOP[17], 2, [0, 1], 4, 3, 31);
never('1 Player 19: the exit needs its gate', SOLO[18], 1, [0], 15, 1, 21);
can('1 Player 19: the crawl leads to the far side', SOLO[18], 1, [0], 8, 1, 17);
never('1 Player 19: nothing but the crawl does', also(SOLO[18], b => b.fill(2, 1, 9, 2, 1, 9, PB.DARK)), 1, [0], 8, 1, 17);
never('1 Player 20: needs the bomb on the button', SOLO[19], 1, [0], 9, 1, 14);
never('1 Player 21: needs the clock', SOLO[20], 1, [0], 7, 1, 30);
never('1 Player 22: needs both clocks', SOLO[21], 1, [0], 16, 1, 13);
never('1 Player 23: needs a portal behind the bars', SOLO[22], 1, [0], 3, 1, 20);
never('1 Player 24: needs the fall', SOLO[23], 1, [0], 9, 3, 22);
never('1 Player 25: needs the bubbles', SOLO[24], 1, [0], 4, 1, 22);
never('1 Player 26: the ledge needs the bubbles', SOLO[25], 1, [0], 6, 8, 12);
never('1 Player 26: so does the exit', SOLO[25], 1, [0], 3, 8, 30);
never('1 Player 27: needs the bubbles', SOLO[26], 1, [0], 3, 1, 27);
never('1 Player 28: nobody walks to the shaft', SOLO[27], 1, [0], 9, 1, 18);
never('1 Player 28: the exit needs its gate', SOLO[27], 1, [0], 15, 1, 17);
never('1 Player 29: needs the moon', SOLO[28], 1, [0], 6, 4, 17);
never('1 Player 30: the box needs the moon', SOLO[29], 1, [0], 10, 4, 3);
never('1 Player 30: so does the exit', SOLO[29], 1, [0], 6, 1, 34);
never('1 Player 31: the top needs the moon', SOLO[30], 1, [0], 6, 7, 18);
never('1 Player 32: the box needs the moon', SOLO[31], 1, [0], 10, 4, 2);
never('1 Player 32: nobody walks to the button', SOLO[31], 1, [0], 6, 1, 27);
never('1 Player 32: the exit needs its gate', SOLO[31], 1, [0], 15, 1, 6);
never('1 Player 33: needs the mouse', SOLO[32], 1, [0], 9, 1, 14);
never('1 Player 34: only the mouse gets to the button', SOLO[33], 1, [0], 3, 1, 13);
never('1 Player 34: the exit needs its gate', SOLO[33], 1, [0], 14, 1, 4);
never('1 Player 35: only the mouse gets to the button', SOLO[34], 1, [0], 12, 1, 6);
never('1 Player 35: needs the bubbles', SOLO[34], 1, [0], 3, 1, 30);
never('1 Player 36: nobody else gets into the maze', SOLO[35], 1, [0], 6, 1, 12);
never('1 Player 36: the exit needs its gate', SOLO[35], 1, [0], 15, 1, 4);
never('1 Player 39: needs the clock', SOLO[38], 1, [0], 15, 1, 21);
never('1 Player 40: needs the mouse', SOLO[39], 1, [0], 3, 1, 16);
never('1 Player 40: only the mouse gets to the button', SOLO[39], 1, [0], 12, 1, 6);
{ // what the search can't know about: too slow, too little air, or seen
	const lose = (name, i, f) => { const G = game(SOLO[i], 1); G.run(.3); let why = ''; try { why = f(G, G.P[0], G.S) || ''; } catch (e) { why = e.stack || e; } check(name, !G.S.winT && !why, why); }, zapped = (G, S) => { let z = false; const was = G.run; G.run = (s, each) => was(s, () => { for (const e of S.events) if (e.t === 'stare') z = true; S.events.length = 0; return each && each(); }); return () => z; };
	lose('1 Player 21: running is too slow', 20, (G, p, S) => { G.walk(p, 5.5, 6.6); G.walk(p, 7.5, 30, 6); return p.p[2] > 27 ? 'got through' : ''; });
	lose('1 Player 22: running is too slow', 21, (G, p, S) => { G.walk(p, 3.6, 4.6); G.walk(p, 29.4, 4.6, 7); G.walk(p, 17.5, 10.4, 5); return S.on.green && S.on.green2 ? 'both still down' : ''; });
	lose('1 Player 30: the clock is too short for the water', 29, (G, p, S) => { G.walk(p, 3.6, 3.6); G.walk(p, 5, 19.6, 6); G.walk(p, 5, 33, 4, true); return p.p[2] > 30 ? 'got across' : ''; });
	{ // room 26: nowhere on the floor can you see the high wall, not even crouching or in a jump
		const S = PB.Sim(SOLO[25], 1); let seen = ''; for (let x = 1.5; x < 12; x += .5) for (let z = 1.4; z < 10; z += .4) for (const y of [1.75, 2.4, 3.57]) for (let u = 3.2; u < 10; u += .8) for (const h of [8.2, 9, 10, 11, 11.8]) { const o = [x, y, z], t = S.trace(o, norm(sub([u, h, 1], o))); if (t.hit.hit && t.hit.cell[1] >= 8 && t.hit.cell[2] === 0) seen = o + ' sees ' + [u, h]; } check('1 Player 26: the high wall is out of sight from the floor', !seen, seen);
	}
	for (const [i, from, to, press] of [[29, 19.6, 31, [3.6, 3.6]], [31, 9.6, 25, [5.5, 7.5]]]) { let far = 0; for (const x of [2, 4, 6, 8, 10]) for (const edge of [from, from + .4, from + .72]) for (const hold of [0, .6]) { const G = game(SOLO[i], 1), p = G.P[0], S = G.S; G.run(.3); G.walk(p, ...press); G.run(hold); let up = false; G.until(() => { G.push(p, x, up || p.p[2] > press[1] + .4 ? 60 : p.p[2] + 3); if (!up && p.p[2] > edge) { p.in.jump = true; up = true; } far = Math.max(far, p.p[2]); return up && (p.p[2] < edge - 2 || p.ground && p.p[2] > to); }, 9); } check(`1 Player ${i + 1}: no moon jump gets over the water off the clock`, far < to, 'got to ' + far.toFixed(1) + ' of ' + to); }
	lose('1 Player 38: nor is coming in behind one, with a box', 37, (G, p, S) => { const z = zapped(G, S); G.walk(p, 9.5, 3.4); need(G.shoot(p, 0, [22, 2, 8.4]), 'behind the far one'); need(G.shoot(p, 1, [9.5, 2, 1]), 'near wall'); G.walk(p, 10.6, 3.5); need(G.grab(p, S.boxes[0]), 'grab'); G.walk(p, 9.5, 4); G.face(p, [9.5, 2, 1]); G.run(.3); G.enter(p, 'r', 2); const hide = () => G.face(p, [3, 2, 8.5]); G.run(3, () => { hide(); return G.push(p, 18, 9.3) < .2; }); G.run(3, () => { hide(); return G.push(p, 13.5, 9.3) < .2; }); G.walk(p, 13.5, 12, 1); return z() ? '' : 'not seen'; });
	lose('1 Player 38: nor is running', 37, (G, p, S) => { const z = zapped(G, S); G.walk(p, 7.4, 5); G.walk(p, 7.4, 6.6, 1); G.walk(p, 12.4, 9.6, 3); G.walk(p, 13, 12, 1); return z() ? '' : 'not seen'; });
	lose('1 Player 32: no throw gets there without the moon', 31, (G, p, S) => { const x = S.boxes[0]; x.p = [8, 1.5, 6]; G.run(.5); G.walk(p, 7.6, 4.4); need(G.grab(p, x), 'grab'); for (const y of [8, 11, 14, 18]) { G.walk(p, 7, 4); G.face(p, [6.5, y, 27.5]); G.run(.4); G.until(() => { G.push(p, 6.7, 12); return p.p[2] > 9.7; }, 2); G.stop(p); p.in.one = true; G.run(3); if (S.on.green) return 'thrown there'; G.until(() => x.pop <= 0, 2); x.p = [8, 1.5, 6]; x.v = [0, 0, 0]; G.walk(p, 7.6, 4.4); G.run(.3); need(G.grab(p, x), 'grab again'); } });
	lose('1 Player 35: a loose mouse is not enough', 34, (G, p, S) => { const m = S.boxes.find(b => b.mouse); G.walk(p, 8, 6.5); m.p = [10, 1.3, 6.5]; m.way = 3; G.walk(p, 7.5, 9.4); G.until(() => S.on.green, 5); G.walk(p, 7.5, 24, 9, true); return p.p[2] > 25 ? 'got across' : ''; });
	lose('1 Player 37: the watcher sees who hides behind nothing', 36, (G, p, S) => { const z = zapped(G, S); G.walk(p, 7, 6.5); G.walk(p, 4.5, 7, 2); G.walk(p, 4.5, 20, 4); return z() ? '' : 'not seen'; });
	lose('1 Player 38: a box in front is not enough', 37, (G, p, S) => { const z = zapped(G, S); G.walk(p, 12.3, 5); need(G.grab(p, S.boxes[0]), 'grab'); G.walk(p, 6.5, 5); const hide = () => G.face(p, [19, 2, 8.5]); G.run(4, () => { hide(); return G.push(p, 6.5, 8.5) < .2; }); G.run(4, () => { hide(); return G.push(p, 16, 8.5) < .2; }); return z() ? '' : 'not seen'; });
	lose('1 Player 39: nor in the dark', 38, (G, p, S) => { const z = zapped(G, S); G.walk(p, 3.5, 7.6); G.walk(p, 7.4, 8.6, 2); G.walk(p, 8.5, 10.5, 2); G.walk(p, 8.5, 19.5, 3); return z() ? '' : 'not seen'; });
	lose('1 Player 40: nor on the bubbles', 39, (G, p, S) => { const z = zapped(G, S); p.p = [9, 2, 22]; S.portals.b = null; G.run(.1); p.p = [9, 1.8, 20]; G.run(1.2); return z() ? '' : 'not seen'; });
}
never('2 Players 19: needs the light', COOP[18], 2, [0, 1], 10, 3, 20);
can('2 Players 19: one pair of portals takes both across', COOP[18], 2, [1], 10, 3, 15);
const own20 = x => also(COOP[19], b => { b.fill(10, 3, 7, 10, 3, 7, PB.DARK); /* the bomb fills that hole */ for (let i = x; i < x + 10; i++) for (let y = 3; y < 10; y++) for (let z = 0; z < 27; z++) if (b.room.grid[i + 21 * (y + 11 * z)] === PB.WHITE) b.fill(i, y, z, i, y, z, PB.DARK); });
never('2 Players 20: Blue cannot get over from their own side', own20(11), 2, [0], 7, 3, 18);
never('2 Players 20: Red cannot get over from their own side', own20(0), 2, [1], 13, 3, 18);
can('2 Players 20: Red gets Blue across', COOP[19], 2, [0, 1], 7, 3, 18, 0);
never('2 Players 20: Blue needs to be let out', COOP[19], 2, [0, 1], 3, 3, 24);
never('2 Players 20: Red needs to be let out', COOP[19], 2, [0, 1], 17, 3, 24);
never('2 Players 21: the first gate needs two buttons', COOP[20], 2, [0, 1], 12, 1, 12);
/* Rooms where a gate or a friend stands in the way: with that gate gone, the next step still isn't free. */
const without = (def, ch) => Object.assign({}, def, { build(b) { def.build(b); b.room.gates = b.room.gates.filter(g => !g.ch.includes(ch)); } });
const from = (def, ...at) => Object.assign({}, def, { build(b) { def.build(b); at.forEach((p, i) => { if (p) b.room.starts[i].p = [p[0] + .5, p[1], p[2] + .5]; }); } });
never('1 Player 18: from the pad room, only the flight reaches the exit', from(SOLO[17], [13, 3, 6]), 1, [0], 14, 3, 18);
never('2 Players 13: with the bars up, Red alone cannot fetch Blue', without(COOP[12], 'green'), 2, [1], 3, 1, 4);
never('2 Players 13: with the bars up, Blue needs the mirror', without(COOP[12], 'green'), 2, [0, 1], 11, 2, 4, 0, { mirrors: 0 });
can('2 Players 13: with the bars up, the mirror is enough', without(COOP[12], 'green'), 2, [0, 1], 11, 2, 4, 0);
never('2 Players 18: past the dark gate, Red still needs Blue\'s mirror', from(COOP[17], null, [12, 3, 10]), 2, [0, 1], 11, 3, 21);
can('2 Players 18: from the ledge, Blue gets Red across', from(COOP[17], [4, 8, 10], [12, 3, 10]), 2, [0, 1], 11, 3, 21, 1);
never('2 Players 18: from the ledge, Blue still needs the fall', from(COOP[17], [4, 8, 10], [12, 3, 10]), 2, [0, 1], 4, 3, 31);

never('1 Player 20: with the button held, the exit still needs the light blocked', without(SOLO[19], 'green'), 1, [0], 3, 1, 22);
never('2 Players 21: with the first gate open, Blue still needs the second', without(COOP[20], 'green'), 2, [0, 1], 4, 1, 17);
can('2 Players 19: with the gate open, portals reach the ledge', without(COOP[18], 'orange'), 2, [0, 1], 10, 7, 24);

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

/* ---------- shooting a robot ---------- */
{
	const G = game({ name: 'range', size: [9, 6, 16], build(b) { b.fill(1, 1, 15, 7, 4, 15, PB.WHITE).start(2, 1, 2, 180).start(6, 1, 2, 180).button(4, 1, 8, 'green').box(1, 1, 10).exit(1, 1, 13).exit(7, 1, 13); } }, 2), [a, b] = G.P, S = G.S; G.run(.3);
	G.walk(b, 4.5, 8.5); G.walk(a, 4.5, 3); need2(S.on.green, 'the friend holds the button down'); G.face(b, [6, 1, 11]); S.events.length = 0; check('your own shot does not hit you as it leaves', G.shoot(a, 0, [2, 3, 15]) && !a.out);
	G.shoot(a, 1, b.p); const z = S.events.find(e => e.t === 'zap'); check('a shot at your friend blows them up instead of making a portal', z && z.i === 1 && z.by === 0 && b.out > 0 && !S.portals.b2); G.run(.5); check('a robot in pieces does not hold a button down', !S.on.green); check('shots go through where it stood', G.shoot(a, 1, [4.5, 2, 15])); b.in.one = true; G.run(.2); check('and it cannot shoot', !S.portals.r1);
	G.run(2); check('it is put back together at its own start', !b.out && Math.hypot(b.p[0] - 6.5, b.p[2] - 2.5) < .1 && b.ground); G.walk(b, 4.5, 8.5); check('and carries on', S.on.green); G.walk(b, 2.6, 10.5); if (G.grab(b, S.boxes[0])) { G.shoot(a, 0, b.p); check('it drops what it was carrying where it stood', b.out > 0 && !b.hold && !S.boxes[0].held && len(sub(S.boxes[0].p, b.p)) < 2.5); } else check('grab', false);
}

/* ---------- the bomb ---------- */
{
	const idle = (def, n, s) => { const S = PB.Sim(def, n), seen = []; for (let i = 0; i < s * 60 && !S.blown; i++) { S.events.length = 0; S.step(1 / 60); seen.push(...S.events.map(e => e.t)); } return { S, seen }; };
	for (const [i, def] of COOP.entries()) if (i === 19) { const { S, seen } = idle(def, 2, 60); check('a bomb that starts by itself goes off when its time is up', S.blown > 0 && Math.abs(S.time - S.bomb.all) < .1 && seen.filter(t => t === 'tick').length === S.bomb.all - 1 && seen.filter(t => t === 'boom').length === 1, 'after ' + S.time.toFixed(1) + ' s'); check('it throws the robots about', S.players.every(p => len(p.v) > 5)); const at = S.players.map(p => p.p.slice()); for (let k = 0; k < 120; k++) S.step(1 / 60); check('and nobody can finish after that', S.players.every((p, k) => len(sub(p.p, at[k])) > 1) && !S.winT && !S.players.some(p => S.hard(S.cell(...p.p.map(Math.floor))))); }
	for (const [def, n, how] of [[SOLO[18], 1, 'a button'], [SOLO[19], 1, 'being lifted'], [COOP[18], 2, 'the light'], [COOP[20], 2, 'being lifted']]) check(def.name + ': the bomb waits for ' + how, !idle(def, n, 30).S.bomb.on);
	const G = game(SOLO[19], 1), S = G.S; G.run(.3); G.walk(G.P[0], 14, 4.2); G.grab(G.P[0], S.boxes[0]); check('lifting it starts it', S.bomb.on); G.run(3); G.P[0].p = [3.5, 1.8, 22.5]; G.run(.3); const left = S.bomb.left; G.run(3); check('getting home stops it', S.winT > 0 && S.bomb.left === left && !S.blown);
	const C = game(SOLO[18], 1), q = C.P[0]; C.S.boxes[0].p = [15.5, 9.6, 2.5]; C.run(.4); q.p = [2.5, 1.8, 8.4]; q.in.crouch = true; C.run(.3); for (const [x, z] of [[2.5, 10.5], [16.5, 10.5], [16.5, 12.5], [2.5, 12.5], [2.5, 15.9]]) C.walk(q, x, z, 8); q.in.crouch = false; C.walk(q, 15.5, 17.8); C.walk(q, 15.5, 21.5); check('1 Player 19: after the button, the crawl takes too long', C.S.bomb.on && C.S.blown > 0 && !C.S.winT);
	const W = game(COOP[20], 2), x = W.S.boxes[0]; W.run(.2); x.p = [8.5, 4.4, 12.5]; x.v = [0, 0, 0]; W.walk(W.P[0], 7, 12.5); W.run(.3); W.face(W.P[0], x.p); W.P[0].in.jump = true; W.run(.3); check('2 Players 21: a bomb that lands in the window can be taken out with a jump', W.grab(W.P[0], x), 'bomb at ' + x.p.map(v => v.toFixed(1)));
}

/* ---------- the Sweeper ---------- */
for (const [list, n, mode] of [[SOLO, 1, '1 Player '], [COOP, 2, '2 Players ']]) {
	const slow = [], stuck = [];
	list.forEach((def, i) => {
		let S = PB.Sim(def, n, true), t = 0; while (!S.caught && t < 60) { S.step(1 / 60); t += 1 / 60; } if (!S.caught || t < 6) slow.push(i + 1 + ' (' + t.toFixed(0) + ' s)'); // long enough to get going, but it does come
		// robots that wander, jump and shoot about for a while: the Sweeper never ends up inside a wall
		S = PB.Sim(def, n, true); let r = 7 + i; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647;
		for (let k = 0; k < 60 * 20 && !S.caught; k++) { for (const p of S.players) { if (k % 30 === 0) { p.in.mx = rnd() * 2 - 1; p.in.mz = rnd() * 2 - 1; p.yaw = rnd() * 7; p.pitch = rnd() * 2 - 1; } if (rnd() < .02) p.in.jump = true; if (rnd() < .03) p.in[rnd() < .5 ? 'one' : 'two'] = true; } S.step(1 / 60); if (S.hard(S.cell(...S.sweeper.p.map(Math.floor)))) { stuck.push(i + 1 + ' at ' + S.sweeper.p.map(v => v.toFixed(2)) + ' ' + JSON.stringify(S.sweeper.path)); break; } }
	});
	check(mode + 'rooms: the Sweeper reaches a robot that stands still, everywhere', !slow.length, slow.join(', ')); check(mode + 'rooms: the Sweeper stays out of the walls', !stuck.length, stuck.join(', '));
}
{
	const S = PB.Sim(SOLO[0], 1, true); while (!S.caught) S.step(1 / 60); const at = S.time; for (let i = 0; i < 60; i++) S.step(1 / 60); check('being caught stops the room', S.time === at && !S.winT); S.setExpert(false); check('no Sweeper without expert mode', !S.sweeper && !PB.Sim(SOLO[0], 1).sweeper);
}
{ // it sweeps up the portals it goes through or rolls over, and leaves the rest
	const way = [], T = PB.Sim(SOLO[0], 1, true); while (!T.caught) { T.step(DT); const b = T.sweeper; if (b.wake <= 0 && b.climb < .05 && Math.abs((b.p[1] - .34) % 1) < .01) way.push(b.p.slice()); } // where it goes on a floor when nobody moves
	const far = way[0], from = k => way.find(q => len(sub(q, far)) > k).map((v, i) => i === 1 ? v - .34 : v), on = from(1.6), by = way.find(q => len(sub(q, way[way.length - 1])) < 1.5).map((v, i) => i === 1 ? v - .34 : v);
	const lab = (s, at, ...doors) => { const S = PB.Sim(SOLO[0], 1, true), b = S.sweeper, seen = []; b.p = at.slice(); b.wake = 0; for (const [k, c] of doors) S.portals[k] = { k, c, n: [0, 1, 0], up: [0, 0, 1], r: [1, 0, 0], age: 1 }; return { S, seen, go() { for (let t = 0; t < s && !S.caught; t += DT) { S.step(DT); for (const e of S.events) if (e.t === 'sweep') seen.push(e.k); S.events.length = 0; } return seen.sort().join(); } }; };
	const A = lab(3, far, ['b', on]); check('the Sweeper sweeps up a portal it rolls over', A.go() === 'b' && !A.S.portals.b, A.seen + ' ' + A.S.sweeper.p + ' portal ' + on);
	const B = lab(6, far, ['b', on], ['r', by]); check('the Sweeper takes a pair of portals and sweeps up both', B.go() === 'b,r' && B.S.time < T.time - 3 - 1.5, B.seen + ' ' + B.S.sweeper.p + ' ' + B.S.time + ' ' + T.time);
	const D = lab(4, far, ['b', on], ['r', [far[0], far[1] + 2.5, far[2]]]); D.S.portals.r.n = [0, -1, 0]; const past = D.go(); check('the Sweeper sweeps up a working portal when it rolls off it', past === 'b' && !!D.S.portals.r, past + ' ' + D.S.sweeper.p);
	const C = lab(1.5, far, ['b', by]); check('the Sweeper leaves a portal it has not reached', C.go() === '' && !!C.S.portals.b);
	const E = lab(2, [on[0], far[1], on[2]], ['b', on]); E.S.sweeper.wake = 3; check('the Sweeper sweeps up nothing while it is asleep', E.go() === '', E.seen);
}

// Expert mode can be won too: the same plays with the Sweeper awake, by robots that lead it off when it gets close.
// [how close it may come, how far they lead it off, how long they wait first]. Two rooms have their own play: a robot leads the Sweeper into a corner, jumps over it and has a while to itself.
const CARE = { '2 Players 7': [1.5, 4, 10], '2 Players 9': [1.5, 4, 0], '2 Players 15': [1.5, 4, 0], '1 Player 19': [1.5, 4, 28], '2 Players 19': [1.5, 4, 5], '2 Players 20': [1.3, 4, 8], '2 Players 21': [1.5, 6, 0], '1 Player 21': [1.3, 4, 12], '1 Player 24': [1.6, 6, 30], '2 Players 8': [1.3, 4, 12], '1 Player 28': [1.3, 4, 5], '1 Player 30': [1.3, 4, 5], '1 Player 31': [1.3, 4, 5], '1 Player 36': [2, 4, 12], '1 Player 40': [1.3, 4, 5] };
const LED = {};
LED['1 Player 20'] = tryIt((G, p, S) => { const close = d => G.until(() => len(sub(p.p, S.sweeper.p)) < d, 30);
	need(G.shoot(p, 0, [12.5, 2, 1]), 'near wall'); G.walk(p, 16.8, 1.6); close(1.7); G.walk(p, 13.7, 1.7, 3, true); G.until(() => p.ground, 1); need(G.grab(p, S.boxes[0]), 'lift'); G.walk(p, 9, 7.4); G.face(p, [3, 1.8, 7.8]); G.run(.3); G.walk(p, 3.5, 7.8); G.face(p, [3.5, 1.6, 4]); G.run(.4); G.walk(p, 3.5, 4.2); G.face(p, [3.5, 1.4, 2.5]); G.run(.4); G.put(p); G.run(.3); need(S.on.green, 'on the button');
	G.walk(p, 2, 8.4); close(2.2); G.walk(p, 4, 9.4, 1); G.walk(p, 7, 8.6, 1.5, true); G.walk(p, 14.5, 8.6); G.walk(p, 14.5, 13); need(p.p[2] > 12, 'in'); need(G.shoot(p, 1, [4, 2, 12]) || (G.walk(p, 12, 14.5), G.shoot(p, 1, [4, 2, 12])), 'inside wall'); G.walk(p, 16.5, 18.8); close(2.4);
	G.walk(p, 13, 19.2, 1.2, true); G.walk(p, 4, 14); need(G.enter(p, 'r'), 'back out'); G.walk(p, 8, 8.2); G.walk(p, 3.5, 7.5); G.walk(p, 3.5, 4.4); need(G.grab(p, S.boxes[0]), 'take it back'); G.walk(p, 3.5, 8.2); G.face(p, [9, 1.8, 8.2]); G.run(.3); G.walk(p, 9, 8.2); G.walk(p, 12.5, 2.8); G.face(p, [12.5, 2.4, 1]); G.run(.4); need(G.enter(p, 'b'), 'in with it');
	G.walk(p, 5.5, 14.2); G.face(p, [5.5, 1.4, 15.5]); G.run(.5); G.put(p); G.run(.4); need(!S.on.orange, 'in the light ' + S.boxes[0].p); G.walk(p, 3.5, 14.2); G.until(() => { if (p.ground && Math.abs(p.p[2] - 14.6) < .2) p.in.jump = true; return G.push(p, 3.5, 18) < .2; }, 4); G.walk(p, 3.5, 22.5); });
LED['2 Players 13'] = tryIt((G, a, b, S) => {
	G.walk(a, 3.5, 7.6); G.walk(b, 12.4, 3.5); G.until(() => len(sub(b.p, S.sweeper.p)) < 1.5, 25); G.walk(b, 8.4, 5, 3, true); G.walk(b, 6.5, 6.2); /* right over the Sweeper */ G.walk(b, 6.5, 7.5); b.in.crouch = true; G.run(.35);
	need(G.bank(a, 0, [8, 3.5, 3], [2, 12]), 'over Red'); need(G.shoot(a, 1, [4, 2, 4]), 'own wall'); need(G.enter(a, 'b2'), 'a out'); b.in.crouch = false; G.walk(a, 8, 4.4); G.walk(b, 6.5, 5.6, 1); G.run(4, () => { const u = G.push(a, 11.5, 4), w = G.push(b, 11.5, 6); return u + w < .3; }); });
for (const [m, list] of [SOLO, COOP].entries()) {
	const lost = []; list.forEach((def, i) => { const room = (m ? '2 Players ' : '1 Player ') + (i + 1), own = LED[room], [near, wait, first] = CARE[room] || [2, 8, 0], G = game(def, m + 1, true, own ? [0, 0] : [near, wait]); let why = ''; try { G.run(.3 + first); why = (own || plays[m][i])(G, ...G.P, G.S) || ''; if (!G.S.caught) G.run(.2); } catch (e) { why = e.stack || e; } if (!G.S.winT) lost.push(i + 1 + ' (' + why + ')'); });
	check((m ? '2 Players' : '1 Player') + ' rooms: every one can be finished with the Sweeper about', !lost.length, lost.join(', '));
}

console.log(bad ? bad + ' failed' : 'all good');
process.exit(bad ? 1 : 0);
