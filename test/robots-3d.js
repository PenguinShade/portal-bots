// Robots that play the 3D rooms without a browser, through the same inputs a controller gives, and the checks that every room has to pass. play-rooms-3d.js (1 Player and the rules) and coop-3d.js (2 Players) use them.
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

// For the Sweeper: wait in a corner until it is close, and jump over it to the other side.
const lure = (G, p, [x, z], [u, w], d = 1.7) => { const S = G.S; if (!S.sweeper) return; G.walk(p, x, z, 8); G.until(() => len(sub(p.p, S.sweeper.p)) < d, 60); G.walk(p, u, w, 3, true); G.until(() => p.ground, 1); };
const need = (ok, what) => { if (!ok) throw 'stopped: ' + what; };
const tryIt = f => (...a) => { try { return f(...a); } catch (e) { if (typeof e === 'string') return e; throw e; } };
const used = (room, S) => { const B = S.bomb; if (B && S.winT && !B.on && B.by === 'grab') check(room + ': the bomb was never lifted', true); else if (B && S.winT) check(room + ': the bomb leaves a person at least twice the time these robots need', B.on && B.left > B.all / 2, `${(B.all - B.left).toFixed(1)} of ${B.all} s`); };
const other = k => typeof k === 'string' ? { b: 'r', r: 'b' }[k[0]] + k.slice(1) : 1 - k;
const roles = (def, f) => !def.swap ? f : (G, a, b, S) => { const enter = G.enter; G.enter = (p, k, s) => enter(p, other(k), s); return f(G, b, a, S); };

/* ---------- no way round: walking, jumping and portals alone must not reach these places ---------- */
const as = (def, n, robots, x, y, z, who, tricks) => def.swap ? reach(def, n, robots.map(other), tricks)(x, y, z, who == null ? who : other(who)) : reach(def, n, robots, tricks)(x, y, z, who);
const never = (title, ...q) => check(title, !as(...q));
const also = (def, more) => Object.assign({}, def, { build(b) { def.build(b); more(b); } });
const can = (title, ...q) => check(title, as(...q));
// Rooms where a gate or a friend stands in the way: with that gate gone, the next step still isn't free.
const without = (def, ch) => Object.assign({}, def, { build(b) { def.build(b); b.room.gates = b.room.gates.filter(g => !g.ch.includes(ch)); } });
const from = (def, ...at) => Object.assign({}, def, { build(b) { def.build(b); at.forEach((p, i) => { if (p) b.room.starts[def.swap ? 1 - i : i].p = [p[0] + .5, p[1], p[2] + .5]; }); } });

/* ---------- every button shows what it works ---------- */
function lines(list, n) { const lost = []; list.forEach(def => { const S = PB.Sim(def, n); for (const w of PB.wires(S)) if (!w.path) lost.push(`${def.name}: ${w.s.ch}`); for (const b of [...S.buttons, ...S.receivers]) if (b.ch !== 'moon' && !S.gates.some(g => g.ch.includes(b.ch)) && !(S.bomb && S.bomb.by === b.ch)) lost.push(`${def.name}: ${b.ch} works nothing`); }); check('every button and target has a line to each thing it works, behind glass too', !lost.length, lost.join('; ')); }

/* ---------- water stays where it is ---------- */
const sides = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
const rim = def => also(def, b => { const { W, H, D, grid } = b.room, at = (x, y, z) => x + W * (y + H * z), edge = []; for (let i = 0; i < grid.length; i++) if (grid[i] === PB.WATER) { const x = i % W, y = Math.floor(i / W) % H, z = Math.floor(i / W / H); if (sides.some(n => grid[at(x + n[0], y, z + n[2])] === PB.AIR)) edge.push(i); } for (const i of edge) grid[i] = PB.GLASS; }); // the glass as something to stand on, and a little higher than it is
const places = (def, n) => { reach(def, n, n > 1 ? [0, 1] : [0]); const { at, nodes } = reach.last; return new Set(at.flatMap((q, k) => [...q].map(i => k + ': ' + nodes[i]))); };
function water(list, n) {
	const wet = list.map(def => ({ def, n, name: def.name, S: PB.Sim(def, n) }));
	{ const runs = []; for (const { S, name } of wet) for (let y = 0; y < S.H; y++) for (let z = 0; z < S.D; z++) for (let x = 0; x < S.W; x++) if (S.cell(x, y, z) === PB.WATER) { if (S.cell(x, y - 1, z) === PB.AIR) runs.push(name + ' below ' + [x, y, z]); for (const n of sides) if (S.cell(x + n[0], y, z + n[2]) === PB.AIR && !S.panes.some(q => [x + .5 + n[0] * .5, y + .8, z + .5 + n[2] * .5].every((v, i) => q.a[i] - 1e-6 <= v && v <= q.b[i] + 1e-6))) runs.push(name + ' beside ' + [x, y, z]); } check('no water stands open: a wall or a glass sheet holds it in', !runs.length, runs.slice(0, 5).join('; ')); }
	for (const { def, n, name, S: T } of wet) if (T.panes.length) {
		const q = T.panes[Math.floor(T.panes.length / 2)], mid = PB.v.mul(PB.v.add(q.a, q.b), .5), G = game(def, n), p = G.P[0], out = d => [mid[0] + q.n[0] * d, mid[2] + q.n[2] * d], gap = () => (p.p[0] - mid[0]) * q.n[0] + (p.p[2] - mid[2]) * q.n[2], dry = () => !G.S.events.some(e => e.t === 'splash');
		G.run(.3); const put = () => { const [x, z] = out(1.4); p.p = [x, q.a[1] + p.h[1], z]; p.v = [0, 0, 0]; G.S.events.length = 0; G.run(.2); };
		put(); G.until(() => { G.push(p, ...out(-2)); return false; }, 1.2); check(name + ': a robot cannot walk into the water through the glass', dry() && gap() > .3, 'gap ' + gap().toFixed(2));
		put(); p.in.crouch = true; G.until(() => { G.push(p, ...out(-2)); return false; }, 1.8); check(name + ': or crawl', dry() && gap() > .3, 'gap ' + gap().toFixed(2)); p.in.crouch = false; G.run(.4);
		put(); G.until(() => { if (gap() < 1.1 && p.ground) p.in.jump = true; G.push(p, ...out(-2)); return !dry(); }, 2.5); check(name + ': but it can hop over it into the water', !dry(), 'at ' + G.at(p));
	}
	for (const { def, n, name, S } of wet) if (S.panes.length) for (const [where, d] of [['from the start', def], ...[1.5, 2.5].map(k => { const q = S.panes[Math.floor(S.panes.length / 2)], c = [0, 1, 2].map(i => Math.floor(q.a[i] + .05 + q.n[i] * k)); c[1] = q.a[1]; return ['from beside the glass, ' + c, from(def, ...[c, c].slice(0, n))]; })]) {
		const was = places(d, n), now = [...places(rim(d), n)], more = now.filter(q => !was.has(q)), on = more.filter(q => { const [x, y, z] = q.split(': ')[1].split(',').map(Number); return S.cell(x, y - 1, z) === PB.WATER; });
		check(`${name}: standing on the glass gets a robot nowhere new, ${where}`, more.length === on.length, more.filter(q => !on.includes(q)).slice(0, 6).join('; ')); if (where !== 'from the start') check(`${name}: (and this check does climb onto it, ${where})`, on.length > 0);
	}
}

/* ---------- the Sweeper ---------- */
function sweeps(list, n, mode) {
	const slow = [], stuck = [];
	list.forEach((def, i) => {
		let S = PB.Sim(def, n, true), t = 0; while (!S.caught && t < 60) { S.step(1 / 60); t += 1 / 60; } if (!S.caught || t < 6) slow.push(def.name + ' (' + t.toFixed(0) + ' s)'); // long enough to get going, but it does come
		// robots that wander, jump and shoot about for a while: the Sweeper never ends up inside a wall
		S = PB.Sim(def, n, true); let r = 7 + i; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647;
		for (let k = 0; k < 60 * 20 && !S.caught; k++) { for (const p of S.players) { if (k % 30 === 0) { p.in.mx = rnd() * 2 - 1; p.in.mz = rnd() * 2 - 1; p.yaw = rnd() * 7; p.pitch = rnd() * 2 - 1; } if (rnd() < .02) p.in.jump = true; if (rnd() < .03) p.in[rnd() < .5 ? 'one' : 'two'] = true; } S.step(1 / 60); if (S.hard(S.cell(...S.sweeper.p.map(Math.floor)))) { stuck.push(def.name + ' at ' + S.sweeper.p.map(v => v.toFixed(2)) + ' ' + JSON.stringify(S.sweeper.path)); break; } }
	});
	check(mode + 'rooms: the Sweeper reaches a robot that stands still, everywhere', !slow.length, slow.join(', ')); check(mode + 'rooms: the Sweeper stays out of the walls', !stuck.length, stuck.join(', '));
}
// Expert mode can be won too: the same plays with the Sweeper awake, by robots that lead it off when it gets close.
// care: by name, [how close it may come, how far they lead it off, how long they wait first]. A few rooms have their own play in led: a robot leads the Sweeper into a corner, jumps over it and has a while to itself.
function expert(list, n, mode, plays, care, led) {
	const lost = []; list.forEach(def => { const own = led[def.name], [near, wait, first] = care[def.name] || [2, 8, 0], G = game(def, n, true, own ? [0, 0] : [near, wait]); let why = ''; try { G.run(.3 + first); why = (own || plays[def.name])(G, ...G.P, G.S) || ''; if (!G.S.caught) G.run(.2); } catch (e) { why = e.stack || e; } if (!G.S.winT) lost.push(def.name + ' (' + why + ')'); });
	check(mode + 'rooms: every one can be finished with the Sweeper about', !lost.length, lost.join(', '));
}

/* ---------- how much a room asks of its players ---------- */
// What counts as a tricky thing: a portal, picking up, setting down or throwing a box, a flight, a ride, a bounce, a crawl, being on a button. A third flight in one room and more don't count: that is a loop.
const TRICKY = { portal: 1, lift: 1, throw: 1, 'set down': .5, flight: 1, ride: 1, bounce: 1, crouch: 1, button: .5 };
function tricky(S) { // counts them for each robot while the room is played
	const w = { sum: S.players.map(() => 0), did: S.players.map(() => ({})) }, did = (i, what) => { w.did[i][what] = (w.did[i][what] || 0) + 1; if (what !== 'flight' || w.did[i][what] < 3) w.sum[i] += TRICKY[what]; }, push = S.events.push, step = S.step, was = S.players.map(() => ({}));
	const by = (p, up) => S.players.findIndex(q => Math.hypot(q.p[0] - p[0], q.p[2] - p[2]) < 1 && Math.abs(q.p[1] - q.h[1] - p[1]) < up);
	S.events.push = (...es) => { for (const e of es) { if (e.t === 'open') did(S.players.length > 1 && e.k[0] === 'r' ? 1 : 0, 'portal'); if (e.t === 'throw') did(e.i, 'throw'); if (e.t === 'ride' && e.i >= 0) did(e.i, 'ride'); if (e.t === 'pass' && e.i >= 0 && e.speed > 9) did(e.i, 'flight'); if (e.t === 'pad' && by(e.p, .6) >= 0) did(by(e.p, .6), 'bounce'); if (e.t === 'press' && by(e.p, .4) >= 0) did(by(e.p, .4), 'button'); } return push.apply(S.events, es); };
	S.step = dt => { step(dt); S.players.forEach((p, i) => { const q = was[i]; if (p.hold && !q.hold) did(i, 'lift'); if (!p.hold && q.hold && !p.cool) did(i, 'set down'); if (p.low && !q.low) did(i, 'crouch'); q.hold = p.hold; q.low = p.low; }); };
	return w;
}

const done = () => { console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0); };
module.exports = { PB, SOLO, COOP, DT, game, reach, check, lure, need, tryIt, used, other, roles, as, never, can, also, without, from, lines, water, sweeps, expert, tricky, done };
