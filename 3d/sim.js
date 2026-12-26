// The rules of Portal Bots 3D: movement, portals, boxes, buttons, gates, light. No drawing and no page, so the tests can run it.
// Units are metres. Rooms are built from 1 m blocks. y is up. A robot looks along -z when its yaw is 0.
(function (root) {
'use strict';
const AIR = 0, WHITE = 1, DARK = 2, GLASS = 3, WATER = 4, LAMP = 5, MIRROR = 6, HOLE = 7; // WHITE takes portals; light and shots go through GLASS. HOLE is a wall with a little arch that only the mouse fits through
const GRAV = 18, RUN = 5.6, JUMP = 6.5, VMAX = 30, AIR_ACC = 18, GROUND_ACC = 60, SPEED = 1.4; // SPEED is the Sweeper's: a quarter of a robot's
const PW = .6, PH = 1; // half width and half height of a portal
const BODY = [.35, .8, .35], LOW = [.35, .45, .35], EYE_LOW = .3, SLOW = .5; // standing, and crouching: just under a block tall, at half speed
const PANE = .9, THIN = .1; // the glass that holds water in: how high and how thick
const BOX = [.4, .4, .4], EYE = .6, REACH = 2.9;
const MOON = .3, FLOAT = 3.4, WIDE = 1.2; // how heavy things are while the moon button is on; how fast a bubble stream carries, and how far from its middle
const MOUSE = [.24, .22, .24], TROT = 1.8, SEEN = .5, LANE = 1.5; // the wind-up mouse and its speed; how long a watcher looks before it zaps you, and half the width of what it sees
const ZAP = 20, COOL = .5, SHIELD = 1.6, WAIT = 3; // the battle: how fast a zap flies, seconds between two of them, how long a robot that comes back can't be hit, and the countdown
const EPS = 1e-4;

/* ---------- small vector and quaternion helpers ---------- */
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]);
const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const qmul = (a, b) => [
	a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
	a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
	a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
	a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qinv = q => [-q[0], -q[1], -q[2], q[3]];
const qrot = (q, v) => { const t = mul(cross(q, v), 2); return add(add(v, mul(t, q[3])), cross(q, t)); };
const qnorm = q => { const l = Math.hypot(...q) || 1; return q.map(v => v / l); };
const qaxis = (x, y, z, a) => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; };
const qlook = (yaw, pitch) => qmul(qaxis(0, 1, 0, yaw), qaxis(1, 0, 0, pitch));
function qbasis(x, y, z) { // the turn that takes the x, y and z axes to these three
	const m00 = x[0], m10 = x[1], m20 = x[2], m01 = y[0], m11 = y[1], m21 = y[2], m02 = z[0], m12 = z[1], m22 = z[2], t = m00 + m11 + m22;
	let q;
	if (t > 0) { const s = .5 / Math.sqrt(t + 1); q = [(m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, .25 / s]; }
	else if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); q = [.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
	else if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); q = [(m01 + m10) / s, .25 * s, (m12 + m21) / s, (m02 - m20) / s]; }
	else { const s = 2 * Math.sqrt(1 + m22 - m00 - m11); q = [(m02 + m20) / s, (m12 + m21) / s, .25 * s, (m10 - m01) / s]; }
	return qnorm(q);
}
function qease(q, k) { // k of the way from q to no turn at all
	if (q[3] < 0) q = q.map(v => -v);
	return qnorm([q[0] * (1 - k), q[1] * (1 - k), q[2] * (1 - k), q[3] + (1 - q[3]) * k]);
}

/* ---------- building a room ---------- */
// A room's build(b) gets these helpers. Cells are whole numbers; "at" positions are the middle of a cell's floor.
function builder(size, shell) {
	const [W, H, D] = size, grid = new Uint8Array(W * H * D);
	const r = { W, H, D, grid, starts: [], exits: [], boxes: [], buttons: [], gates: [], pads: [], emitters: [], receivers: [], stars: [], marks: [], vents: [], mice: [], watchers: [] };
	const at = (x, y, z) => [x + .5, y, z + .5];
	const b = {
		room: r,
		fill(x0, y0, z0, x1, y1, z1, t) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) if (x >= 0 && y >= 0 && z >= 0 && x < W && y < H && z < D) grid[x + W * (y + H * z)] = t; return b; },
		start(x, y, z, yaw) { r.starts.push({ p: at(x, y, z), yaw: yaw * Math.PI / 180 }); return b; },
		exit(x, y, z, who) { r.exits.push({ p: at(x, y, z), who: who == null ? null : who }); return b; },
		box(x, y, z) { r.boxes.push(at(x, y, z)); return b; },
		bomb(x, y, z, s, by) { r.bomb = { i: r.boxes.length, s, by: by || 'start' }; return b.box(x, y, z); }, // goes off s seconds after it starts. It starts by itself, or by: 'grab' when it is first picked up, or a channel when that comes on
		button(x, y, z, ch, clock) { r.buttons.push({ p: at(x, y, z), ch, clock: clock || 0 }); return b; }, // clock: it stays down this many seconds after everything has left it. The channel 'moon' makes everything light
		vent(x, y, z, dir) { r.vents.push({ cell: [x, y, z], dir }); b.fill(x, y, z, x, y, z, DARK); return b; }, // blows a bubble stream
		mouse(x, y, z, yaw) { r.mice.push({ p: at(x, y, z), way: Math.round(yaw / 90) }); return b; },
		watcher(x, y, z, dir) { r.watchers.push({ p: at(x, y, z), d: dir }); return b; },
		gate(x0, y0, z0, x1, y1, z1, ch, axis, inv) { r.gates.push({ a: [x0, y0, z0], b: [x1 + 1, y1 + 1, z1 + 1], ch: [].concat(ch), axis, inv: !!inv }); return b; },
		pad(x, y, z, v) { r.pads.push({ p: at(x, y, z), v }); return b; },
		emitter(x, y, z, dir) { r.emitters.push({ cell: [x, y, z], dir }); b.fill(x, y, z, x, y, z, DARK); return b; },
		receiver(x, y, z, n, ch) { r.receivers.push({ cell: [x, y, z], n, ch }); b.fill(x, y, z, x, y, z, DARK); return b; },
		mark(c, n, kind) { r.marks.push({ c, n, kind }); return b; }, // an outline on the wall: a portal shot near it lands exactly on it
		star(x, y, z) { r.stars.push([x + .5, y + .5, z + .5]); return b; },
	};
	b.fill(0, 0, 0, W - 1, H - 1, D - 1, shell == null ? DARK : shell).fill(1, 1, 1, W - 2, H - 2, D - 2, AIR);
	return b;
}

/* ---------- the game ---------- */
const MATE = { b: 'r', r: 'b', b1: 'b2', b2: 'b1', r1: 'r2', r2: 'r1' };
const blank = () => ({ mx: 0, mz: 0, jump: false, one: false, two: false, toss: false, grab: false, ping: false, crouch: false }); // in a battle, one and two stay true while they are held, and toss is what throws

function Sim(def, count, expert) { // expert: the Sweeper, a cleaning robot, comes after the robots
	const b = builder(def.size, def.shell); def.build(b);
	const R = b.room, { W, H, D, grid } = R;
	for (let x = 2; x < W - 1; x += 4) for (let y = 3; y < H; y++) for (let z = 2; z < D - 1; z += 4) if (grid[x + W * (y + H * z)] === DARK && grid[x + W * (y - 1 + H * z)] === AIR && grid[x + W * (y - 2 + H * z)] === AIR && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, k]) => grid[x + i + W * (y + H * (z + k))] !== AIR)) grid[x + W * (y + H * z)] = LAMP; // ceiling lamps, but not over a doorway
	for (let i = 0; i < grid.length - W; i++) if (grid[i] === WATER && [WHITE, DARK, MIRROR].includes(grid[i + W])) grid[i] = DARK; // no water under a block, where it would show as a black gap
	const OUT = 2.2, whole = () => S.players.filter(p => !p.out); // out: how long a robot that was shot stays in pieces before it is put back together at its start
	const S = { R, def, W, H, D, grid, portals: {}, players: [], boxes: [], gates: [], buttons: [], receivers: [], beams: [], stars: [], events: [], on: {}, time: 0, shots: 0, got: 0, winT: 0, pings: [] };
	S.duel = def.duel ? { score: [0, 0], to: def.duel, wait: WAIT, won: null } : null; S.balls = []; // a battle: the first robot with this many points wins
	const ev = (t, o) => S.events.push(Object.assign({ t }, o));
	const cell = (x, y, z) => x < 0 || y < 0 || z < 0 || x >= W || y >= H || z >= D ? DARK : grid[x + W * (y + H * z)];
	const hard = t => t === WHITE || t === DARK || t === GLASS || t === LAMP || t === MIRROR || t === HOLE;
	const opaque = t => t === WHITE || t === DARK || t === LAMP || t === WATER || t === MIRROR || t === HOLE;
	S.cell = cell;
	S.panes = []; // where water would run out of an open side, a thin sheet of glass holds it in, a little higher than the water. A robot can hop over it, and shots go through
	for (let i = 0; i < grid.length; i++) if (grid[i] === WATER) {
		const x = i % W, y = Math.floor(i / W) % H, z = Math.floor(i / W / H), top = y + (cell(x, y + 1, z) === WATER ? 1 : PANE);
		for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (cell(x + a, y, z + c) === AIR) S.panes.push({ a: [a > 0 ? x + 1 : a ? x - THIN : x, y, c > 0 ? z + 1 : c ? z - THIN : z], b: [a > 0 ? x + 1 + THIN : a ? x : x + 1, top, c > 0 ? z + 1 + THIN : c ? z : z + 1], n: [a, 0, c] });
	}

	for (let i = 0; i < count; i++) {
		const st = R.starts[i] || R.starts[0];
		const who = count === 2 ? i : count === 3 && i ? i - 1 : null; // three only stand in the dressing room: 1 Player's robot and both of 2 Players'
		S.players.push({ i, who, keys: who == null ? ['b', 'r'] : who ? ['r1', 'r2'] : ['b1', 'b2'], p: add(st.p, [0, BODY[1], 0]), v: [0, 0, 0], h: BODY, low: false, yaw: st.yaw, pitch: 0, tilt: [0, 0, 0, 1], eye: [0, EYE, 0], ground: false, coyote: 0, buf: 0, hold: null, far: 0, home: st, in: blank(), last: null, walk: 0, flash: 0, done: false, player: true, air: 0, out: 0, safe: 0, cool: 0 });
	}
	S.boxes = R.boxes.map((p, i) => ({ i, p: add(p, [0, BOX[1], 0]), v: [0, 0, 0], h: BOX, home: add(p, [0, BOX[1], 0]), held: null, yaw: 0, ground: false, pop: 0 }));
	for (const m of R.mice) { const p = add(m.p, [0, MOUSE[1], 0]); S.boxes.push({ i: S.boxes.length, mouse: true, way: m.way, first: m.way, p, v: [0, 0, 0], h: MOUSE, home: p.slice(), held: null, yaw: m.way * Math.PI / 2, ground: false, pop: 0, walk: 0 }); } // way: quarter turns, 0 is along -z
	S.watchers = R.watchers.map(w => ({ p: w.p, d: w.d, a: add(w.p, [-.36, 0, -.36]), b: add(w.p, [.36, 1.35, .36]), eye: add(w.p, [0, 1, 0]), out: 0, blind: false, sees: 0, look: 0, who: null }));
	S.bomb = R.bomb ? { box: S.boxes[R.bomb.i], by: R.bomb.by, all: R.bomb.s, left: R.bomb.s, on: false } : null; S.blown = 0; // blown: seconds since it went off
	if (S.bomb) Object.assign(S.bomb.box, { bomb: true, fixed: S.bomb.by !== 'grab' });
	S.gates = R.gates.map(g => {
		const axis = g.axis != null ? g.axis : [0, 1, 2].find(i => g.b[i] - g.a[i] === 1), mid = (g.a[axis] + g.b[axis]) / 2, a = g.a.slice(), bb = g.b.slice();
		if (axis === 1) a[1] = bb[1] - .3; else { a[axis] = mid - .15; bb[axis] = mid + .15; } // a trapdoor lies level with the floor around it
		return { a, b: bb, axis, ch: g.ch, inv: g.inv, open: g.inv ? 1 : 0, want: g.inv };
	});
	S.buttons = R.buttons.map(q => ({ p: q.p, ch: q.ch, down: false, clock: q.clock, left: 0 }));
	S.receivers = R.receivers.map(q => ({ cell: q.cell, n: q.n, ch: q.ch, lit: false, c: add(add(q.cell, [.5, .5, .5]), mul(q.n, .5)) }));
	S.stars = R.stars.map(p => ({ p, got: false }));
	const shut = g => g.open < .6;
	S.mirrors = []; // each flat stretch of mirror as one rectangle: its middle, the way it faces, and its half size along r and up
	for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
		const j = i === 0 ? 2 : 0, k = i === 1 ? 2 : 1, size = [W, H, D], used = new Set(), n = [0, 0, 0]; n[i] = s;
		const shows = (a, u, v) => { const c = [0, 0, 0]; c[i] = a; c[j] = u; c[k] = v; const f = cell(c[0] + n[0], c[1] + n[1], c[2] + n[2]); return cell(...c) === MIRROR && (f === AIR || f === GLASS || f === WATER) && !used.has([a, u, v].join()); };
		for (let a = 0; a < size[i]; a++) for (let v = 0; v < size[k]; v++) for (let u = 0; u < size[j]; u++) {
			if (!shows(a, u, v)) continue; let u1 = u, v1 = v; while (shows(a, u1 + 1, v)) u1++;
			for (let ok = true; ok;) { for (let q = u; q <= u1; q++) if (!shows(a, q, v1 + 1)) ok = false; if (ok) v1++; }
			for (let q = u; q <= u1; q++) for (let w = v; w <= v1; w++) used.add([a, q, w].join());
			const c = [0, 0, 0], up = [0, 0, 0]; c[i] = a + (s > 0 ? 1 : 0); c[j] = (u + u1 + 1) / 2; c[k] = (v + v1 + 1) / 2; up[k] = 1;
			S.mirrors.push({ c, n, up, r: cross(up, n), hw: (u1 - u + 1) / 2, hh: (v1 - v + 1) / 2 });
		}
	}

	/* ---------- portals ---------- */
	const linked = k => S.portals[k] && S.portals[MATE[k]] ? S.portals[MATE[k]] : null;
	S.linked = linked;
	const turn = (A, B) => qmul(qbasis(mul(B.r, -1), B.up, mul(B.n, -1)), qinv(qbasis(A.r, A.up, A.n)));
	S.turn = turn;
	S.through = (A, B, p) => { const d = sub(p, A.c), u = dot(d, A.r), v = dot(d, A.up), w = dot(d, A.n); return add(add(add(B.c, mul(B.r, -u)), mul(B.up, v)), mul(B.n, -w)); };
	S.throughDir = (A, B, d) => add(add(mul(B.r, -dot(d, A.r)), mul(B.up, dot(d, A.up))), mul(B.n, -dot(d, A.n)));

	function rayBox(o, d, a, b, max) { // distance to a box, or Infinity
		let t0 = 0, t1 = max;
		for (let i = 0; i < 3; i++) {
			if (Math.abs(d[i]) < 1e-9) { if (o[i] < a[i] || o[i] > b[i]) return Infinity; continue; }
			let q0 = (a[i] - o[i]) / d[i], q1 = (b[i] - o[i]) / d[i]; if (q0 > q1) { const s = q0; q0 = q1; q1 = s; }
			t0 = Math.max(t0, q0); t1 = Math.min(t1, q1); if (t0 > t1) return Infinity;
		}
		return t0;
	}
	function cast(o, d, max, stop) { // first block along a ray that "stop" says yes to, then any shut gate in front of it
		let x = Math.floor(o[0]), y = Math.floor(o[1]), z = Math.floor(o[2]), t = 0, n = [0, 0, 0], hit = false;
		const s = d.map(v => v > 0 ? 1 : -1), dt = d.map(v => v ? Math.abs(1 / v) : Infinity), c = [x, y, z];
		const m = [0, 1, 2].map(i => d[i] ? (d[i] > 0 ? c[i] + 1 - o[i] : o[i] - c[i]) * dt[i] : Infinity);
		for (let i = 0; i < 300; i++) {
			const a = m[0] < m[1] ? (m[0] < m[2] ? 0 : 2) : (m[1] < m[2] ? 1 : 2);
			t = m[a]; if (t > max) break;
			m[a] += dt[a]; c[a] += s[a]; n = [0, 0, 0]; n[a] = -s[a];
			if (stop(cell(c[0], c[1], c[2]))) { hit = true; break; }
		}
		if (!hit) t = max;
		let gate = null;
		for (const g of S.gates) if (shut(g)) { const q = rayBox(o, d, g.a, g.b, t); if (q < t) { t = q; gate = g; hit = false; } }
		return { hit, gate, t, cell: c, n, p: add(o, mul(d, t)) };
	}
	S.cast = cast; S.opaque = opaque; S.hard = hard;

	function rectFree(c, n, r, up, skip) { // can a portal sit here? every block behind it takes portals, every block in front is open
		const cells = new Set();
		for (const u of [-PW + .01, 0, PW - .01]) for (const v of [-PH + .01, -.5, 0, .5, PH - .01]) {
			const q = add(add(c, mul(r, u)), mul(up, v)), back = sub(q, mul(n, .5)).map(Math.floor), front = add(q, mul(n, .5)).map(Math.floor), key = back.join();
			if (cells.has(key)) continue; cells.add(key);
			if (cell(...back) !== WHITE) return false;
			const f = cell(...front); if (hard(f) || f === WATER) return false;
		}
		const ex = [0, 1, 2].map(i => Math.abs(r[i]) * PW + Math.abs(up[i]) * PH), lo = sub(c, ex), hi = add(c, ex);
		const a = [0, 1, 2].map(i => Math.min(lo[i], lo[i] + n[i] * .5) + .02), b = [0, 1, 2].map(i => Math.max(hi[i], hi[i] + n[i] * .5) - .02);
		for (const g of S.gates) if (shut(g) && g.a.every((v, i) => v < b[i]) && g.b.every((v, i) => v > a[i])) return false;
		for (const k in S.portals) {
			const q = S.portals[k]; if (!q || k === skip || dot(q.n, n) < .5 || Math.abs(dot(sub(q.c, c), n)) > .1) continue;
			const qe = [0, 1, 2].map(i => Math.abs(q.r[i]) * PW + Math.abs(q.up[i]) * PH);
			if ([0, 1, 2].every(i => n[i] || Math.abs(q.c[i] - c[i]) < qe[i] + ex[i] - .02)) return k;
		}
		return true;
	}
	S.rectFree = rectFree;
	// Where a portal shot at this spot would settle: the nearest half-metre place it fits, or null.
	function settle(p, n, heading, skip) {
		const wall = !n[1], ups = wall ? [[0, 1, 0]] : Math.abs(heading[0]) > Math.abs(heading[2]) ? [[Math.sign(heading[0]), 0, 0], [0, 0, Math.sign(heading[2]) || 1]] : [[0, 0, Math.sign(heading[2]) || 1], [Math.sign(heading[0]) || 1, 0, 0]];
		for (const m of R.marks) {
			const d = sub(p, m.c); if (dot(m.n, n) < .5 || Math.abs(dot(d, n)) > .1) continue;
			const r = cross([0, 1, 0], n); if (Math.abs(dot(d, r)) < .9 && Math.abs(d[1]) < 1.3 && rectFree(m.c, n, r, [0, 1, 0], skip) === true) return { c: m.c.slice(), n, up: [0, 1, 0], r, d: len(d) };
		}
		let best = null, over = null;
		for (const up of ups) {
			const r = cross(up, n), snap = v => Math.round(v * 2) / 2, base = p.map((v, i) => n[i] ? v : snap(v));
			for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
				const c = add(add(base, mul(r, i / 2)), mul(up, j / 2)), d = len(sub(c, p)) + (up === ups[0] ? 0 : .6);
				if (d > 1.7 || (best && d >= best.d)) continue;
				const ok = rectFree(c, n, r, up, skip);
				if (ok === true) best = { c, n, up, r, d }; else if (ok && (!over || d < over.d)) over = { c, n, up, r, d, over: ok };
			}
		}
		// A wall portal just above a floor drops onto it, so you can walk in without a step.
		if (best && wall) for (const d of [.5, 1]) {
			const c = [best.c[0], best.c[1] - d, best.c[2]], q = add(c, mul(n, .5));
			if (hard(cell(Math.floor(q[0]), Math.floor(c[1] - PH - .01), Math.floor(q[2]))) && rectFree(c, n, best.r, best.up, skip) === true) { best.c = c; break; }
		}
		return best || over;
	}
	S.settle = settle;
	// A shot's way: straight on, turning at each mirror, until something stops it. It strikes any robot in its way, but whoever fired it (by) only after a mirror.
	S.trace = (from, dir, by) => {
		const path = []; let o = from, d = dir, hit, struck = null;
		for (let i = 0; i < 9; i++) {
			hit = cast(o, d, 120, opaque);
			for (const q of S.players) { if (q.out || S.duel || !i && q === by) continue; const t = rayBox(o, d, sub(q.p, q.h), add(q.p, q.h), hit.t); if (t < hit.t) { struck = q; hit = { hit: false, t, p: add(o, mul(d, t)), n: hit.n, cell: hit.cell }; } }
			path.push(hit.p); if (struck || !hit.hit || cell(...hit.cell) !== MIRROR) break;
			d = d.map((v, k) => hit.n[k] ? -v : v); o = add(hit.p, mul(hit.n, 1e-4));
		}
		return { o: from, d: dir, hit, path, out: d, struck };
	};
	S.aim = p => { const e = S.eyeState(p); return S.trace(e.p, qrot(e.q, [0, 0, -1]), p); };
	S.fits = (p, k, a) => { a = a || S.aim(p); return a.hit.hit && cell(...a.hit.cell) === WHITE ? settle(a.hit.p, a.hit.n, a.path.length > 1 ? a.out : qrot(qaxis(0, 1, 0, p.yaw), [0, 0, -1]), k) : null; };
	function shoot(p, n) {
		const k = p.keys[n], a = S.aim(p), s = S.fits(p, k, a), hand = add(a.o, qrot(S.eyeState(p).q, [n ? .22 : -.22, -.2, -.5]));
		p.last = k; p.flash = 1;
		ev('shot', { from: hand, path: [...a.path.slice(0, -1), s ? s.c : a.hit.p], k, ok: !!s, i: p.i, hi: !n });
		if (a.struck) { blowUp(a.struck, p.i, a.out); return false; }
		if (s) open(k, s); return !!s;
	}
	S.shoot = shoot;
	function open(k, s) { // s: where settle says it goes
		if (s.over) S.portals[s.over] = null;
		S.portals[k] = { k, c: s.c, n: s.n, up: s.up, r: s.r, age: 0 }; S.shots++; ev('open', { p: s.c, k, n: s.n, zap: !!S.duel });
	}

	/* ---------- what a body can bump into ---------- */
	function hole(P) { // the opening behind a linked portal
		const a = [0, 0, 0], b = [0, 0, 0];
		for (let i = 0; i < 3; i++) { const e = Math.abs(P.r[i]) * (PW + .02) + Math.abs(P.up[i]) * PH; a[i] = P.c[i] - e; b[i] = P.c[i] + e; if (P.n[i] > 0) { a[i] = P.c[i] - 1.6; b[i] = P.c[i] + .01; } if (P.n[i] < 0) { a[i] = P.c[i] - .01; b[i] = P.c[i] + 1.6; } }
		return { a, b };
	}
	function carve(list, h) {
		const out = [];
		for (const s of list) {
			if (s.a.some((v, i) => v >= h.b[i] - EPS) || s.b.some((v, i) => v <= h.a[i] + EPS)) { out.push(s); continue; }
			const a = s.a.slice(), b = s.b.slice();
			for (let i = 0; i < 3; i++) {
				if (a[i] < h.a[i] - EPS) { const q = b.slice(); q[i] = h.a[i]; out.push({ a: a.slice(), b: q }); a[i] = h.a[i]; }
				if (b[i] > h.b[i] + EPS) { const q = a.slice(); q[i] = h.b[i]; out.push({ a: q, b: b.slice() }); b[i] = h.b[i]; }
			}
		}
		return out;
	}
	function solids(b, pad) {
		const lo = b.p.map((v, i) => v - b.h[i] - pad), hi = b.p.map((v, i) => v + b.h[i] + pad);
		let out = [];
		for (let x = Math.floor(lo[0]); x <= Math.floor(hi[0]); x++) for (let y = Math.floor(lo[1]); y <= Math.floor(hi[1]); y++) for (let z = Math.floor(lo[2]); z <= Math.floor(hi[2]); z++) if (hard(cell(x, y, z)) && !(b.mouse && cell(x, y, z) === HOLE)) out.push({ a: [x, y, z], b: [x + 1, y + 1, z + 1] });
		for (const k in S.portals) if (linked(k)) { const h = hole(S.portals[k]); if (h.a.every((v, i) => v < hi[i]) && h.b.every((v, i) => v > lo[i])) out = carve(out, h); }
		for (const g of S.gates) if (shut(g)) out.push(g); for (const q of S.panes) if (q.a.every((v, i) => v < hi[i]) && q.b.every((v, i) => v > lo[i])) out.push(q); for (const w of S.watchers) if (!w.out) out.push(w);
		for (const q of S.boxes) if (q !== b && !q.held && q.pop <= 0 && b.hold !== q && !overlap(b, q)) out.push({ a: sub(q.p, q.h), b: add(q.p, q.h), box: q });
		return out;
	}
	const overlap = (a, b) => [0, 1, 2].every(i => Math.abs(a.p[i] - b.p[i]) < a.h[i] + b.h[i] - .02);

	/* ---------- going through ---------- */
	function pass(b, A, B) {
		const q = turn(A, B), inSpeed = -dot(b.v, A.n);
		let p = S.through(A, B, b.p), v = S.throughDir(A, B, b.v);
		// Keep the body inside the opening it comes out of. For a robot the eye takes up the difference, so the view never jumps.
		const before = p.slice();
		for (const [ax, half] of [[B.r, PW], [B.up, PH]]) { const e = Math.abs(dot(b.h, ax)), room = Math.max(0, half - e), u = dot(sub(p, B.c), ax), c = clamp(u, -room, room); p = add(p, mul(ax, c - u)); }
		const min = B.n[1] > 0 ? 7 : B.n[1] < 0 ? 0 : 2, s = dot(v, B.n);
		if (s < min) v = add(v, mul(B.n, min - s));
		ev('pass', { a: A.k, b: B.k, speed: inSpeed, p: B.c, from: A.c, i: b.player ? b.i : -1 });
		b.p = p; b.v = v; b.ground = false;
		if (!b.player) return;
		b.coyote = 0; b.air = .25;
		b.eye = add(qrot(q, b.eye), sub(before, p));
		// Where are we looking now? Head for level, and let the leftover turn fade out.
		const look = qmul(q, S.look(b)), f = qrot(look, [0, 0, -1]), u = qrot(look, [0, 1, 0]);
		const steep = Math.abs(f[1]) > .72, h = steep ? mul(u, f[1] > 0 ? -1 : 1) : f;
		let yaw = Math.hypot(h[0], h[2]) > .05 ? Math.atan2(-h[0], -h[2]) : b.yaw, pitch = Math.asin(clamp(f[1], -1, 1));
		if (!B.n[1] && A.n[1]) { yaw = steep ? Math.atan2(-B.n[0], -B.n[2]) : yaw; pitch = steep ? 0 : pitch; } // out of a wall after a fall: look where you fly
		b.yaw = yaw; b.pitch = clamp(pitch, -1.5, 1.5);
		b.tilt = qnorm(qmul(look, qinv(qlook(b.yaw, b.pitch))));
	}
	S.look = p => qmul(p.tilt, qlook(p.yaw, p.pitch));
	// The eye can be on the other side of a portal from the body for a moment. Then the view is from over there.
	// It never gets closer than NEAR to an opening, so the picture has no gap while you cross.
	const NEAR = .04, clear = (P, e) => add(e, mul(P.n, Math.max(0, NEAR - dot(sub(e, P.c), P.n))));
	S.eyeState = p => {
		const q = S.look(p), e = add(p.p, p.eye);
		for (const k in S.portals) {
			const A = S.portals[k], B = linked(k); if (!A || !B) continue;
			const d0 = dot(sub(p.p, A.c), A.n), d1 = dot(sub(e, A.c), A.n);
			if (d0 < -.01 || d1 > NEAR) continue;
			const f = d0 - d1 > 1e-6 ? clamp(d0 / (d0 - d1), 0, 1) : 1, at = sub(add(p.p, mul(p.eye, f)), A.c);
			if (Math.abs(dot(at, A.r)) > PW || Math.abs(dot(at, A.up)) > PH) continue;
			if (d1 > 0) return { p: clear(A, e), q, via: null };
			return { p: clear(B, S.through(A, B, e)), q: qmul(turn(A, B), q), via: k };
		}
		// Not through a portal: keep the eye out of the walls while it swings back over the body.
		let f = 1;
		for (let i = 1; i <= 8; i++) { const t = add(p.p, mul(p.eye, i / 8)); if (hard(cell(...t.map(Math.floor)))) { f = (i - 1.2) / 8; break; } }
		return { p: add(p.p, mul(p.eye, Math.max(0, f))), q, via: null };
	};

	function move(b, dt, bounce) {
		const steps = Math.max(1, Math.ceil(len(b.v) * dt / .15)), h = dt / steps;
		b.ground = false; b.on = null;
		for (let s = 0; s < steps; s++) {
			const p0 = b.p.slice(), list = solids(b, .2);
			for (const i of [0, 2, 1]) {
				let d = b.v[i] * h; if (!d) continue;
				const j = (i + 1) % 3, k = (i + 2) % 3; let hit = null;
				for (const q of list) {
					if (b.p[j] + b.h[j] <= q.a[j] + EPS || b.p[j] - b.h[j] >= q.b[j] - EPS || b.p[k] + b.h[k] <= q.a[k] + EPS || b.p[k] - b.h[k] >= q.b[k] - EPS) continue;
					if (d > 0) { const gap = q.a[i] - (b.p[i] + b.h[i]); if (gap >= -.02 && gap < d) { d = Math.max(0, gap); hit = q; } }
					else { const gap = q.b[i] - (b.p[i] - b.h[i]); if (gap <= .02 && gap > d) { d = Math.min(0, gap); hit = q; } }
				}
				b.p[i] += d;
				if (hit) {
					const v = b.v[i];
					if (i === 1 && v < 0) { b.ground = true; b.on = hit; }
					if (Math.abs(v) > 4) ev('bump', { p: b.p.slice(), v: Math.abs(v), i: b.player ? b.i : -1, floor: i === 1 && v < 0 });
					b.v[i] = Math.abs(v) > 3 ? -v * bounce : 0;
				}
			}
			for (const k in S.portals) {
				const A = S.portals[k], B = linked(k); if (!A || !B) continue;
				const d0 = dot(sub(p0, A.c), A.n), d1 = dot(sub(b.p, A.c), A.n);
				if (d0 < 0 || d1 >= 0) continue;
				const at = sub(b.p, A.c);
				if (Math.abs(dot(at, A.r)) > PW + .02 || Math.abs(dot(at, A.up)) > PH) continue;
				pass(b, A, B); break;
			}
		}
		const sp = len(b.v); if (sp > VMAX) b.v = mul(b.v, VMAX / sp);
	}
	const inWater = b => cell(Math.floor(b.p[0]), Math.floor(b.p[1] - b.h[1] + .3), Math.floor(b.p[2])) === WATER;

	/* ---------- bubble streams ---------- */
	const heavy = () => GRAV * (S.on.moon ? MOON : 1), stopsBubbles = t => opaque(t) || t === GLASS;
	function streams() { // each stream as straight pieces, going on through linked portals
		S.streams = [];
		for (const e of R.vents) {
			let o = add(add(e.cell, [.5, .5, .5]), mul(e.dir, .501)), d = e.dir;
			for (let i = 0; i < 8; i++) {
				const h = cast(o, d, 120, stopsBubbles); let next = null;
				if (h.hit) for (const k in S.portals) { const A = S.portals[k], B = linked(k); if (!A || !B || dot(A.n, h.n) < .5) continue; const q = sub(h.p, A.c); if (Math.abs(dot(q, A.n)) < .05 && Math.abs(dot(q, A.r)) < PW && Math.abs(dot(q, A.up)) < PH) next = [A, B]; }
				const b = next ? next[0].c : h.p, l = len(sub(b, o)); if (l > .01) S.streams.push({ a: o, b, d: norm(sub(b, o)), l, open: !!next });
				if (!next) break; o = add(next[1].c, mul(next[1].n, .002)); d = next[1].n;
			}
		}
	}
	function ride(b, dt, wish) { // carried by a stream: along it, and gently to its middle. wish: the way a robot pushes, which can get it out at the side
		b.free = Math.max(0, (b.free || 0) - dt); let best = null, br = WIDE; const was = b.riding; b.riding = false; if (b.free || len(b.v) > 13) return false;
		for (const s of S.streams) { const t = dot(sub(b.p, s.a), s.d); if (t < -.3 || t > s.l + .5) continue; const off = sub(b.p, add(s.a, mul(s.d, t))), r = len(off); if (r < br) { br = r; best = { s, t, off }; } }
		if (!best) return false; const { s, t, off } = best, left = s.open ? 9 : s.l - t - Math.abs(dot(b.h, s.d.map(Math.abs))) - .06, push = wish ? sub(wish, mul(s.d, dot(wish, s.d))) : [0, 0, 0], m = len(push);
		const to = add(add(mul(s.d, left > .4 ? FLOAT : clamp(left * 7, -1, FLOAT)), mul(off, m > .1 ? -1.2 : -3.5)), mul(push, FLOAT)); b.v = add(b.v, mul(sub(to, b.v), Math.min(1, dt * 7))); b.riding = true; b.ground = false; if (!was) ev('ride', { p: b.p.slice(), i: b.player ? b.i : -1 }); return true;
	}

	/* ---------- watchers ---------- */
	// What stops a watcher's light: a box, carried or not, or a robot. It counts as tall enough to cover the eye, so what is safe is exactly what the purple light doesn't reach (view.js draws it from this).
	S.shades = w => [...S.boxes.filter(b => b.pop <= 0), ...whole()].filter(q => q.p[1] - q.h[1] < w.eye[1] + .5 && q.p[1] + q.h[1] > w.eye[1] - .35 && dot(sub(q.p, w.p), w.d) > 0).map(q => { const a = sub(q.p, q.h), b = add(q.p, q.h); a[1] = Math.min(a[1], q.held || q.player ? w.p[1] : a[1]); b[1] = Math.max(b[1], w.eye[1] + .25); return { q, a, b }; });
	// A friend hides you only from a step ahead of you: two robots that stand inside each other don't hide each other.
	const seesPast = (w, p) => { const to = sub(p.p, w.eye), l = len(to), d = norm(to); return cast(w.eye, d, l, opaque).t > l - .05 && !S.shades(w).some(({ q, a, b }) => q !== p && !(q.player && dot(sub(p.p, q.p), w.d) < .4) && rayBox(w.eye, d, a, b, l) < l); };
	S.inLane = (w, p) => { const d = sub(p.p, w.p), t = dot(d, w.d), side = dot(d, [w.d[2], 0, -w.d[0]]); return t > .2 && t < 40 && Math.abs(side) < LANE + p.h[0] * .5 && p.p[1] - p.h[1] - w.p[1] < 2 && p.p[1] + p.h[1] - w.p[1] > .1; };
	function blowUp(q, by, d) { ev('zap', { p: q.p.slice(), i: q.i, by, d, yaw: q.yaw }); if (q.hold) drop(q); q.out = OUT; q.v = [0, 0, 0]; q.ground = q.done = false; }
	S.blowUp = blowUp;
	function watch(dt) {
		for (const w of S.watchers) {
			if (w.out) { w.out += dt; continue; } const p = w.blind || S.winT ? null : whole().find(p => S.inLane(w, p) && seesPast(w, p)); if (p && !w.look) ev('spot', { p: w.eye.slice(), i: p.i }); w.who = p || null;
			w.look = p ? w.look + dt : Math.max(0, w.look - dt * 2); if (w.look >= SEEN) { w.look = 0; ev('stare', { from: w.eye.slice(), to: p.p.slice() }); blowUp(p, -1, w.d); }
		}
	}
	function bonk(b, v) { // a box from behind, or anything that lands on its head, knocks a watcher over for good
		for (const w of S.watchers) if (!w.out && [0, 1, 2].every(i => b.p[i] - b.h[i] < w.b[i] + .06 && b.p[i] + b.h[i] > w.a[i] - .06)) { const top = b.p[1] - b.h[1] > w.b[1] - .15 && v[1] < -3.5, back = !b.player && dot(v, w.d) > 2.5 && dot(sub(b.p, w.p), w.d) < 0; if (top || back) { w.out = 1e-6; w.look = 0; ev('bonk', { p: w.eye.slice() }); } }
	}

	/* ---------- the battle ---------- */
	// A robot that blows up or falls in the water gives the other one a point.
	function point(q, how, by) { const D = S.duel, w = 1 - q.i; if (!D || S.winT) return; D.score[w]++; ev('point', { i: w, lost: q.i, how, own: by === q.i, score: D.score.slice() }); if (D.score[w] >= D.to) { D.won = w; S.winT = 1e-6; ev('win', { i: w }); } }
	function beat(q, how, by, d) { if (q.out || q.safe > 0 || S.winT) return false; blowUp(q, by, d); point(q, how, by); return true; }
	const fizz = (b, t) => { b.gone = true; ev(t || 'fizz', { p: b.p.slice(), i: b.i }); };
	function zap(p, n) { const e = S.eyeState(p), d = qrot(e.q, [0, 0, -1]); p.last = p.keys[n]; p.cool = COOL; p.safe = 0; p.flash = 1; S.balls.push({ i: p.i, k: p.last, p: e.p.slice(), was: e.p.slice(), d, age: 0, turns: 0, run: 0, off: qrot(e.q, [.24, -.24, -.3]) }); ev('pew', { p: e.p.slice(), i: p.i }); }
	function stepBall(b, dt) { // straight on through glass, off mirrors and through portals, until it opens its own portal on a light wall. After its first turn it can hit whoever fired it, too
		b.was = b.p.slice(); b.age += dt; b.turned = false; if (b.age > 3) { fizz(b); return; } let left = ZAP * dt;
		for (let n = 0; n < 6 && left > 1e-6; n++) {
			const h = cast(b.p, b.d, left, opaque), fat = [.16, .12, .16]; let t = h.t, who = null, box = null;
			for (const q of whole()) { if (q.i === b.i && !b.turns) continue; const k = rayBox(b.p, b.d, sub(q.p, add(q.h, fat)), add(q.p, add(q.h, fat)), t); if (k < t) { t = k; who = q; } }
			for (const q of S.boxes) if (q.pop <= 0) { const k = rayBox(b.p, b.d, sub(q.p, q.h), add(q.p, q.h), t); if (k < t) { t = k; box = q; who = null; } }
			b.p = add(b.p, mul(b.d, t)); left -= t; b.run += t;
			if (who) { fizz(b, who.safe > 0 ? 'ting' : 'hit'); beat(who, 'zap', b.i, b.d); return; }
			if (box) { if (!box.held) box.v = add(box.v, mul(b.d, 4)); fizz(b, 'ting'); return; }
			if (h.gate) { fizz(b); return; } if (!h.hit) return;
			if (cell(...h.cell) === MIRROR) { b.d = b.d.map((v, k) => h.n[k] ? -v : v); b.p = add(b.p, mul(h.n, 1e-3)); b.turned = true; b.turns++; b.run = 0; ev('ricochet', { p: b.p.slice(), i: b.i }); if (b.turns > 8) { fizz(b); return; } continue; }
			let next = null; for (const k in S.portals) { const A = S.portals[k], B = linked(k); if (!A || !B || dot(A.n, h.n) < .5) continue; const q = sub(b.p, A.c); if (Math.abs(dot(q, A.n)) < .05 && Math.abs(dot(q, A.r)) < PW && Math.abs(dot(q, A.up)) < PH) next = [A, B]; }
			if (!next || b.turns > 8) { const s = !next && cell(...h.cell) === WHITE ? settle(b.p, h.n, b.d, b.k) : null; if (s) { open(b.k, s); b.gone = true; } else fizz(b); return; } b.p = add(S.through(next[0], next[1], b.p), mul(next[1].n, .01)); b.d = S.throughDir(next[0], next[1], b.d); b.turned = true; b.turns++; b.run = 0; ev('hop', { p: b.p.slice(), i: b.i });
		}
	}
	function stepDuel(dt, fell) { // fell: how fast each robot was moving before this step
		for (const b of S.balls) if (!b.gone) stepBall(b, dt);
		for (const a of S.balls) for (const b of S.balls) if (a.i < b.i && !a.gone && !b.gone && !a.turned && !b.turned) { // two zaps that meet cancel out
			const o = sub(a.was, b.was), m = sub(sub(a.p, b.p), o), t = clamp(-dot(o, m) / (dot(m, m) || 1), 0, 1); if (len(add(o, mul(m, t))) < .4) { fizz(a, 'clash'); b.gone = true; }
		}
		S.balls = S.balls.filter(b => !b.gone);
		for (const b of S.boxes) { b.flung = Math.max(0, (b.flung || 0) - dt); if (b.flung && b.pop <= 0 && len(b.quick || b.v) > 5) for (const q of whole()) if (q.i !== b.by && [0, 1, 2].every(i => Math.abs(b.p[i] - q.p[i]) < b.h[i] + q.h[i] + .12)) { if (beat(q, 'box', b.by, norm(b.quick || b.v))) b.flung = 0; } b.quick = b.v.slice(); }
		for (const p of whole()) for (const q of whole()) if (p !== q && fell[p.i][1] < -5 && Math.abs(p.p[0] - q.p[0]) < .75 && Math.abs(p.p[2] - q.p[2]) < .75 && Math.abs(p.p[1] - p.h[1] - q.p[1] - q.h[1]) < .3 && beat(q, 'stomp', p.i, [0, -1, 0])) { p.v[1] = 8; p.ground = false; } // landing on the other one's head
	}
	const comeBack = p => { const o = S.players[1 - p.i], spots = R.starts.map(s => { const at = add(s.p, [0, BODY[1] + .4, 0]), to = sub(o.p, at), l = len(to); return { s, far: l + (cast(at, norm(to), l, opaque).t < l - .5 ? 9 : 0) }; }); return spots.sort((a, b) => b.far - a.far)[0].s; }; // the place farthest from the other robot, and out of its sight if there is one

	/* ---------- robots ---------- */
	function drop(p, throwIt) {
		const b = p.hold; if (!b) return;
		p.hold = null; b.held = null; p.far = 0; b.led = true;
		if (throwIt) { b.by = p.i; b.flung = 1.2; b.quick = null; p.cool = COOL; const d = qrot(S.eyeState(p).q, [0, 0, -1]); let v = add(mul(d, 11), mul(p.v, .5)); if (b.side && linked(b.side)) v = S.throughDir(S.portals[b.side], linked(b.side), v); b.v = v; ev('throw', { p: b.p, i: p.i }); }
		else { b.v = mul(b.v, .3); ev('drop', { p: b.p }); }
	}
	S.drop = drop;
	function home(p) { // water got this robot, or it has been shot to pieces: it pops back to its start, and the room stays as it is
		if (S.duel) { p.home = comeBack(p); p.safe = SHIELD; }
		ev(p.out ? 'whole' : 'splash', { p: p.out ? p.home.p : p.p.slice(), i: p.i }); p.out = 0;
		if (p.hold) drop(p);
		p.p = add(p.home.p, [0, BODY[1], 0]); p.v = [0, 0, 0]; p.yaw = p.home.yaw; p.pitch = 0; p.tilt = [0, 0, 0, 1]; p.eye = [0, EYE, 0]; p.h = BODY; p.low = false; p.flash = 1; p.air = 0;
	}
	function holdPath(p, dist) { // where a held box belongs, and the portal the look goes through on the way there, if any
		const e = S.eyeState(p), d = qrot(e.q, [0, 0, -1]);
		if (d[1] < -.75) { const f = Math.hypot(d[0], d[2]) || 1; d[0] *= .66 / f; d[2] *= .66 / f; d[1] = -.75; } // not under your own feet
		const far = p.hold && p.hold.side ? REACH + .6 : dist + .4; // a box on the other side of a portal stays in reach until it is on this side
		const low = [0, p.low ? -.2 : -.42, 0], wall = cast(e.p, d, far, hard), to = add(add(e.p, mul(d, dist)), low); // held low, so you can see over it
		if (wall.hit) for (const k in S.portals) {
			const A = S.portals[k], B = linked(k); if (!A || !B || dot(d, A.n) >= 0) continue;
			const t = dot(sub(A.c, e.p), A.n) / dot(d, A.n), at = sub(add(e.p, mul(d, t)), A.c);
			if (t < 0 || t > far || Math.abs(dot(at, A.r)) > PW || Math.abs(dot(at, A.up)) > PH) continue;
			return { to, far: S.through(A, B, to), k };
		}
		return { to: add(add(e.p, mul(d, Math.min(dist, Math.max(.6, wall.t - .4)))), low), far: null, k: null };
	}
	S.near = p => { // the box this robot would pick up
		const e = S.eyeState(p), d = qrot(e.q, [0, 0, -1]); let best = null, bd = 1e9;
		const look = (o, dir, B) => { // B: the portal this look comes out of. Then only what shows in its opening counts, and from there on
			for (const b of S.boxes) {
				if (b.held || b.pop > 0 || b.fixed) continue;
				const to = sub(b.p, o), l = len(to), c = dot(to, dir) / (l || 1), way = norm(to); let near = 0;
				if (l > REACH + .4 || c < .8) continue;
				if (B) { near = dot(sub(B.c, o), B.n) / dot(way, B.n) + .01; const at = sub(add(o, mul(way, near)), B.c); if (!(near > 0) || Math.abs(dot(at, B.r)) > PW + .2 || Math.abs(dot(at, B.up)) > PH + .2) continue; }
				if (cast(add(o, mul(way, near)), way, Math.max(0, l - near - .5), hard).t < l - near - .55) continue;
				const score = l + (1 - c) * 6; if (score < bd) { bd = score; best = b; }
			}
		};
		look(e.p, d);
		if (best) best.seen = null; const hp = holdPath(p, REACH - .4);
		if (!best && hp.k) { const A = S.portals[hp.k], B = linked(hp.k); look(S.through(A, B, e.p), S.throughDir(A, B, d), B); if (best) best.seen = hp.k; }
		return best;
	};
	function grab(p) {
		if (p.hold) { drop(p); return; }
		const best = S.near(p); if (best) { p.hold = best; best.held = p; p.far = 0; best.side = best.seen; ev('grab', { p: best.p }); if (best.bomb) startBomb(); } else ev('no', { i: p.i });
	}
	const startBomb = () => { const B = S.bomb; if (B.on) return; B.on = true; ev('fuse', { p: B.box.p.slice(), left: B.all }); };
	function stepBomb(dt) {
		const B = S.bomb, was = Math.ceil(B.left); if (!B.on && (B.by === 'start' || S.on[B.by])) startBomb(); if (!B.on) return;
		B.left = Math.max(0, B.left - dt); if (Math.ceil(B.left) !== was && B.left) ev('tick', { left: Math.ceil(B.left) }); if (B.left) return;
		const at = B.box.p.slice(); S.blown = 1e-6; for (const p of S.players) if (p.hold) drop(p); // everybody and everything flies away from it
		for (const b of [...S.players, ...S.boxes]) { const d = sub(b.p, at), l = Math.hypot(d[0], d[2]), k = clamp(1.25 - l / 40, .6, 1.2), w = l > .1 ? [d[0] / l, d[2] / l] : [Math.sin(b.yaw), Math.cos(b.yaw)]; b.v = [w[0] * 11 * k, 7.5 * k, w[1] * 11 * k]; b.ground = false; b.fixed = false; if (b.player) b.air = .4; }
		B.box.pop = 1e9; ev('boom', { p: at });
	}
	function stepBlast(dt) { // the room is lost: bodies fall where they may until it starts over
		const was = S.blown; S.blown += dt; S.time += dt; for (const p of S.players) { p.in = blank(); stepPlayer(p, dt); } for (const b of S.boxes) stepBox(b, dt);
		for (const t of [.18, .4, .7]) if (was < t && S.blown >= t) for (const p of S.players) ev('blast', { p: add(p.p, qrot(qaxis(0, 1, 0, p.yaw + (t - .4) * 3), [0, 1.2, -5 - t * 3])) });
	}
	function stance(p, low) { // crouch or stand up. The feet stay where they are, so crouching in the air reaches no higher
		const h = low ? LOW : BODY, d = h[1] - p.h[1], b = { p: add(p.p, [0, d, 0]), h }, big = low ? p : b;
		const hits = q => [0, 1, 2].every(i => big.p[i] - big.h[i] < q.b[i] - .01 && big.p[i] + big.h[i] > q.a[i] + .01);
		for (const k in S.portals) if (linked(k) && S.portals[k].n[1] && hits(hole(S.portals[k]))) return; // not halfway through a floor or a ceiling
		if (!low && (solids(Object.assign({ hold: p.hold }, b), 0).some(hits) || S.boxes.some(q => q !== p.hold && q.pop <= 0 && overlap(b, q)))) return; // no room to stand
		p.p = b.p; p.h = h; p.low = low; p.eye = add(p.eye, [0, -d, 0]);
	}
	function stepPlayer(p, dt) {
		if (p.out) { p.out -= dt; if (p.out <= 0) { p.out = 1e-9; home(p); } return; }
		const I = p.in; if (!!I.crouch !== p.low) stance(p, !!I.crouch);
		const top = [0, p.low ? EYE_LOW : EYE, 0], pace = p.low ? RUN * SLOW : RUN;
		p.tilt = qease(p.tilt, 1 - Math.exp(-dt * 7)); const ek = Math.exp(-dt * 9);
		p.eye = add(top, mul(sub(p.eye, top), ek));
		p.flash = Math.max(0, p.flash - dt * 4); p.air = Math.max(0, p.air - dt); p.safe = Math.max(0, p.safe - dt); p.cool = Math.max(0, p.cool - dt);
		if (p.hold) { if (S.duel ? I.toss : I.one || I.two) drop(p, true); else if (I.grab) drop(p); }
		else { if (!S.duel) { if (I.one) shoot(p, 0); if (I.two) shoot(p, 1); } else if ((I.one || I.two) && !p.cool) zap(p, I.one && I.two ? +(p.last === p.keys[0]) : I.one ? 0 : 1); if (I.grab) grab(p); }
		if (I.ping) { const a = S.aim(p); S.pings = S.pings.filter(q => q.i !== p.i); S.pings.push({ i: p.i, p: add(a.hit.p, mul(a.hit.n, .05)), t: 6 }); ev('ping', { i: p.i }); }
		let m = Math.hypot(I.mx, I.mz); const sc = m > 1 ? 1 / m : 1; m = Math.min(1, m);
		const wish = qrot(qaxis(0, 1, 0, p.yaw), [I.mx * sc, 0, -I.mz * sc]);
		if (I.jump && p.riding) { p.free = .7; p.v[1] = Math.min(p.v[1], 0); I.jump = false; ev('plop', { i: p.i, p: p.p.slice() }); } const floats = S.streams.length > 0 && ride(p, dt, mul(norm(wish), m)); if (floats) p.coyote = 0;
		else if (p.ground && p.air <= 0) { // just out of a portal you keep sliding, so you clear its lip
			const dx = wish[0] * pace - p.v[0], dz = wish[2] * pace - p.v[2], l = Math.hypot(dx, dz), a = Math.min(l, GROUND_ACC * dt);
			if (l > 1e-6) { p.v[0] += dx / l * a; p.v[2] += dz / l * a; }
			p.walk += Math.hypot(p.v[0], p.v[2]) * dt; p.coyote = .1;
		} else {
			p.coyote -= dt;
			if (m > .05) { const w = norm(wish), cur = p.v[0] * w[0] + p.v[2] * w[2], a = clamp(pace * m - cur, 0, AIR_ACC * dt); const most = Math.max(RUN, Math.hypot(p.v[0], p.v[2])); p.v[0] += w[0] * a; p.v[2] += w[2] * a; const now = Math.hypot(p.v[0], p.v[2]); if (now > most) { p.v[0] *= most / now; p.v[2] *= most / now; } } // steering in the air turns you, but never makes you faster: no speed out of leaning on a wall
			else if (Math.hypot(p.v[0], p.v[2]) < RUN + .5) { const f = Math.exp(-dt * 3.5); p.v[0] *= f; p.v[2] *= f; } // stick let go: settle, unless flung
			// Falling fast toward a floor portal: a gentle pull to the middle, so a loop stays a loop. What only flies over it goes on.
			if (p.v[1] < -6 && Math.hypot(p.v[0], p.v[2]) < RUN + 2) for (const k in S.portals) {
				const A = S.portals[k]; if (!linked(k) || A.n[1] < .5) continue;
				const dx = A.c[0] - p.p[0], dz = A.c[2] - p.p[2], dy = p.p[1] - A.c[1];
				if (dy > 0 && dy < 14 && Math.abs(dx) < 1.3 && Math.abs(dz) < 1.3) { const f = Math.min(1, dt * 7); p.v[0] += (dx * 4 - p.v[0]) * f; p.v[2] += (dz * 4 - p.v[2]) * f; }
			}
		}
		// Walking at a wall portal: a nudge toward its middle, so you don't catch the frame.
		if (m > .3) for (const k in S.portals) {
			const A = S.portals[k]; if (!linked(k) || A.n[1]) continue;
			const d = sub(p.p, A.c), w = dot(d, A.n), u = dot(d, A.r);
			if (w > -.1 && w < 1.1 && Math.abs(u) < .75 && Math.abs(d[1]) < 1 && dot(wish, A.n) < -.4) p.p = add(p.p, mul(A.r, -clamp(u, -2.2 * dt, 2.2 * dt)));
		}
		if (I.jump) p.buf = .13; p.buf -= dt;
		if (p.buf > 0 && (p.ground || p.coyote > 0) && p.air <= 0) { p.v[1] = JUMP; p.buf = 0; p.coyote = 0; p.ground = false; ev('jump', { i: p.i, p: p.p.slice() }); }
		if (!floats) p.v[1] -= heavy() * dt; const v0 = p.v.slice();
		move(p, dt, 0); if (S.watchers.length) bonk(p, v0);
		for (const q of R.pads) if (p.ground && Math.abs(p.p[0] - q.p[0]) < .85 && Math.abs(p.p[2] - q.p[2]) < .85 && Math.abs(p.p[1] - p.h[1] - q.p[1]) < .1) { p.v[1] = q.v; p.ground = false; p.coyote = 0; p.buf = 0; q.t = 1; ev('pad', { p: q.p }); }
		if (!S.blown && (inWater(p) || p.p[1] < -2)) { if (S.duel) { ev('splash', { p: p.p.slice(), i: p.i }); if (p.hold) drop(p); p.out = 1.4; p.v = [0, 0, 0]; point(p, 'swim'); } else home(p); }
		if (hard(cell(...p.p.map(Math.floor)))) { // wedged inside a wall: only possible if a portal closes on you
			let in_ = false; for (const k in S.portals) if (linked(k)) { const h = hole(S.portals[k]); if (p.p.every((v, i) => v >= h.a[i] - .05 && v <= h.b[i] + .05)) in_ = true; }
			if (!in_) unstick(p);
		}
	}
	function unstick(b) {
		const c = b.p.map(Math.floor); let best = null, bd = 1e9;
		for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) {
			if (hard(cell(c[0] + x, c[1] + y, c[2] + z)) || (b.player && hard(cell(c[0] + x, c[1] + y + 1, c[2] + z)))) continue;
			const q = [c[0] + x + .5, c[1] + y + b.h[1] + .01, c[2] + z + .5], d = len(sub(q, b.p)); if (d < bd) { bd = d; best = q; }
		}
		if (best) { b.p = best; b.v = [0, 0, 0]; } else if (b.player) home(b); else { b.p = b.home.slice(); b.v = [0, 0, 0]; }
	}

	/* ---------- boxes and the wind-up mouse ---------- */
	const holes = []; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) if (cell(x, y, z) === HOLE) holes.push([x + .5, y + .5, z + .5]);
	function trot(b) { // straight on, along the middle of the blocks. Once a robot has set it down, it also finds its own way into a hole, a portal or onto a button that is up to a block to the side, so nobody has to aim it exactly
		const a = b.way * Math.PI / 2, d = [-Math.round(Math.sin(a)), 0, -Math.round(Math.cos(a))], s = d[0] ? 2 : 0; b.v = mul(d, TROT); let to = Math.floor(b.p[s]) + .5, near = 1e9; b.steers = false;
		if (b.led) for (const c of [...holes.map(c => sub(c, mul(d, .55))), ...S.buttons.map(q => q.p), ...Object.keys(S.portals).filter(k => linked(k) && dot(S.portals[k].n, d) < -.9 && S.portals[k].c[1] - PH < b.p[1]).map(k => add(S.portals[k].c, mul(d, -.05)))]) {
			const e = sub(c, b.p), f = dot(e, d); if (f < -.3 || f > near || Math.abs(e[s]) > 1.45 || Math.abs(e[1]) > PH + .1) continue; const flat = [e[0], 0, e[2]], l = len(flat); if (l > .1 && cast(b.p, norm(flat), l, hard).t < l - .1) continue; near = f; to = c[s]; b.steers = true;
		}
		b.v[s] = clamp((to - b.p[s]) * 4, b.steers ? -1.3 : -.7, b.steers ? 1.3 : .7);
	}
	function stepBox(b, dt) {
		if (b.fixed) return;
		if (b.pop > 0) { b.pop -= dt; if (b.pop <= 0) { b.p = b.home.slice(); b.v = [0, 0, 0]; if (b.mouse) { b.way = b.first; b.led = false; } ev('back', { p: b.p }); } return; }
		if (b.held) {
			const p = b.held, hp = holdPath(p, 1.65); let to = hp.to; b.side = null;
			if (hp.far && len(sub(hp.far, b.p)) < len(sub(hp.to, b.p))) { to = hp.far; b.side = hp.k; }
			const d = sub(to, b.p), l = len(d); p.far = l > 1.3 ? p.far + dt : 0;
			if (p.far > .5 || l > 6) { drop(p); return; }
			b.v = mul(d, Math.min(18, 16 / Math.max(l, .001))); b.yaw += (p.yaw - b.yaw) * Math.min(1, dt * 12);
			if (b.mouse) b.way = Math.round(b.yaw / (Math.PI / 2)); move(b, dt, 0);
			if (inWater(b)) { drop(p); }
			return;
		}
		const q = Math.PI / 2, near = (b.mouse ? b.way : Math.round(b.yaw / q)) * q; b.yaw += (near - b.yaw) * Math.min(1, dt * 10); const floats = S.streams.length > 0 && ride(b, dt), trots = b.mouse && b.ground && !floats;
		if (trots) trot(b); else if (b.ground) { const s = Math.hypot(b.v[0], b.v[2]), f = s > 0 ? Math.max(0, s - 22 * dt) / s : 0; b.v[0] *= f; b.v[2] *= f; }
		if (!floats) b.v[1] -= heavy() * dt; const v0 = b.v.slice(), old = b.p.slice(), side = b.mouse ? [b.way & 1 ? 2 : 0, b.way & 1 ? 0 : 2] : null;
		if (!b.mouse) for (const k in S.portals) { // set down on the rim of a floor portal: tip in
			const A = S.portals[k]; if (!linked(k) || A.n[1] < .5 || Math.abs(b.p[1] - b.h[1] - A.c[1]) > .3) continue;
			const d = sub(A.c, b.p), u = dot(d, A.r), w = dot(d, A.up);
			if (Math.abs(u) < PW + .1 && Math.abs(w) < PH + .1) { b.v[0] = d[0] * 6; b.v[2] = d[2] * 6; }
		}
		if (b.v[1] < -6 && Math.hypot(b.v[0], b.v[2]) < RUN + 2) for (const k in S.portals) { // falling fast at a floor portal: the same gentle pull to the middle as a robot gets
			const A = S.portals[k]; if (!linked(k) || A.n[1] < .5) continue;
			const d = sub(A.c, b.p); if (d[1] < 0 && d[1] > -14 && Math.abs(d[0]) < 1.3 && Math.abs(d[2]) < 1.3) { const f = Math.min(1, dt * 7); b.v[0] += (d[0] * 4 - b.v[0]) * f; b.v[2] += (d[2] * 4 - b.v[2]) * f; }
		}
		move(b, dt, b.mouse ? 0 : .28); if (S.watchers.length) bonk(b, v0);
		if (b.mouse) { const went = Math.abs(b.p[side[1]] - old[side[1]]); b.walk += went; if (len(sub(b.p, old)) > .7) { const h = Math.hypot(b.v[0], b.v[2]) > .4 ? Math.atan2(-b.v[0], -b.v[2]) / q : b.way; b.way = Math.round(h); b.yaw = b.way * q; } else if (trots && went < TROT * dt * .3 && !(b.steers && Math.abs(b.p[side[0]] - old[side[0]]) > dt * .15)) { b.way += 2; b.yaw = b.way * q; if (S.time > (b.hush || 0)) ev('squeak', { p: b.p.slice() }); b.hush = S.time + .5; } } // out of a portal it goes the way it came out. At a wall it turns round
		for (const q of R.pads) if (b.ground && Math.abs(b.p[0] - q.p[0]) < .8 && Math.abs(b.p[2] - q.p[2]) < .8 && Math.abs(b.p[1] - b.h[1] - q.p[1]) < .1) { b.v[1] = q.v; b.ground = false; q.t = 1; ev('pad', { p: q.p }); }
		if (inWater(b) || b.p[1] < -2) { ev('splash', { p: b.p.slice(), i: -1, box: !b.mouse && !b.bomb }); b.pop = .6; }
		else if (hard(cell(...b.p.map(Math.floor))) && !(b.mouse && cell(...b.p.map(Math.floor)) === HOLE)) { let in_ = false; for (const k in S.portals) if (linked(k)) { const h = hole(S.portals[k]); if (b.p.every((v, i) => v >= h.a[i] - .05 && v <= h.b[i] + .05)) in_ = true; } if (!in_) unstick(b); }
	}

	/* ---------- light ---------- */
	function light() {
		S.beams = []; for (const r of S.receivers) r.now = false; for (const w of S.watchers) w.lit = false;
		R.emitters.forEach((e, n) => {
			let o = add(add(e.cell, [.5, .5, .5]), mul(e.dir, .501)), d = e.dir;
			for (let i = 0; i < 12; i++) {
				const h = cast(o, d, 120, opaque); let t = h.t, body = null;
				for (const b of [...S.boxes, ...whole()]) { if (b.pop > 0) continue; const q = rayBox(o, d, sub(b.p, b.h), add(b.p, b.h), t); if (q < t && q > .02) { t = q; body = b; } }
				for (const w of S.watchers) if (!w.out) { const q = rayBox(o, d, w.a, w.b, t); if (q < t && q > .02) { t = q; body = w; if (dot(d, w.d) < -.5) w.lit = true; } }
				const end = add(o, mul(d, t)); S.beams.push({ a: o, b: end, n });
				if (body || !h.hit) break;
				let next = null;
				for (const k in S.portals) {
					const A = S.portals[k], B = linked(k); if (!A || !B || dot(A.n, h.n) < .5) continue;
					const q = sub(end, A.c); if (Math.abs(dot(q, A.n)) < .05 && Math.abs(dot(q, A.r)) < PW && Math.abs(dot(q, A.up)) < PH) next = [A, B];
				}
				if (!next) { for (const r of S.receivers) if (dot(r.n, h.n) > .5 && len(sub(end, r.c)) < .75) r.now = true; break; }
				o = add(S.through(next[0], next[1], end), mul(next[1].n, .002)); d = S.throughDir(next[0], next[1], d).map(v => Math.round(v));
			}
		});
		for (const r of S.receivers) { if (r.now !== r.lit) ev(r.now ? 'lit' : 'unlit', { p: r.c }); r.lit = r.now; }
		for (const w of S.watchers) { if (w.lit && !w.blind) ev('dazzle', { p: w.eye.slice() }); w.blind = w.lit; }
	}

	/* ---------- the Sweeper ---------- */
	// It rolls, climbs any wall and floats over water, always slowly, and takes the portals when that is shorter. Any pair it goes through is swept up, and so is a portal it rolls right over. Only a shut gate stops it. It is too light for buttons and never blocks a beam.
	const SWEEPER = [.3, .34, .3], NEXT = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]], num = (x, y, z) => x + W * (y + H * z), spot = i => [i % W, Math.floor(i / W) % H, Math.floor(i / W / H)];
	const roomFor = (x, y, z) => cell(x, y, z) === AIR && !S.gates.some(g => shut(g) && [x, y, z].every((v, i) => g.a[i] < v + .9 && g.b[i] > v + .1));
	const floorAt = (x, y, z) => hard(cell(x, y - 1, z)) || cell(x, y - 1, z) === WATER, clings = (x, y, z) => NEXT.some((d, i) => i < 4 && hard(cell(x + d[0], y, z + d[2])));
	const under = p => { const c = [Math.floor(p.p[0]), Math.floor(p.p[1] - p.h[1] + .1), Math.floor(p.p[2])]; while (c[1] > 1 && cell(...c) === AIR && !floorAt(...c)) c[1]--; return c; };
	const doorway = P => add(add(P.c, mul(P.n, .5)), P.n[1] ? [0, 0, 0] : [0, -.5, 0]).map(Math.floor);
	function paths(from) { // the shortest way from one cell to every other: 2 for a step on a floor, 3 on a wall, 1 falling
		const cost = new Int32Array(W * H * D).fill(1e9), back = new Int32Array(W * H * D).fill(-1), todo = [[num(...from)]], ways = []; cost[todo[0][0]] = 0;
		for (const k in S.portals) if (linked(k) && S.portals[k].n[1] > -.5) ways.push([num(...doorway(S.portals[k])), num(...doorway(linked(k)))]);
		const go = (a, b, c) => { if (c < cost[b]) { cost[b] = c; back[b] = a; (todo[c] = todo[c] || []).push(b); } };
		for (let c = 0; c < todo.length; c++) for (const i of todo[c] || []) {
			if (cost[i] !== c) continue; const [x, y, z] = spot(i), firm = floorAt(x, y, z), wall = !firm && clings(x, y, z);
			for (const d of NEXT) {
				const q = [x + d[0], y + d[1], z + d[2]]; if (d[1] < 0 ? firm : !firm && !wall) continue;
				if (roomFor(...q)) { const f = floorAt(...q); if (d[1] < 0 || f || clings(...q)) go(i, num(...q), c + (d[1] < 0 && !wall ? 1 : f ? 2 : 3)); else if (!d[1]) go(i, num(...q), c + 2); } // off an edge it just drops
				else if (!d[1] && roomFor(x, y + 1, z) && roomFor(q[0], y + 1, q[2])) go(i, num(q[0], y + 1, q[2]), c + 4); // up a step, or over the top of a wall
			}
			for (const [a, b] of ways) if (a === i) go(i, b, c + 3);
		}
		return { cost, back };
	}
	S.setExpert = on => {
		S.sweeper = null; if (!on) return; const beds = cost => { const l = []; for (let i = 0; i < cost.length; i++) { const c = spot(i); if (cost[i] < 1e8 && hard(cell(c[0], c[1] - 1, c[2])) && roomFor(c[0], c[1] + 1, c[2])) l.push(i); } return l; };
		const [cost, floor] = S.players.map(p => { const { cost } = paths(under(p)); return [cost, beds(cost)]; }).sort((p, q) => q[1].length - p[1].length)[0]; let best = null, far = -1; // it starts asleep, with the robot that has more room, as far from both as it can walk
		for (const i of floor) { const c = spot(i), d = Math.min(...S.players.map(p => len(sub(add(c, [.5, .5, .5]), p.p)))) * 3 + cost[i] / 2; if (d > far) { far = d; best = c; } }
		S.sweeper = { p: add(best, [.5, SWEEPER[1], .5]), h: SWEEPER, yaw: 0, climb: 0, swim: 0, walk: 0, wake: 3, path: [], v: 0 };
	};
	const stand = c => add(c, [.5, cell(c[0], c[1] - 1, c[2]) === WATER ? SWEEPER[1] - .42 : SWEEPER[1], .5]);
	function stepSweeper(dt) {
		const b = S.sweeper; if (!whole().length) return; if (b.wake > 0) { b.wake -= dt; if (b.wake <= 0) ev('rev', { p: b.p }); return; }
		let left = SPEED * dt; const here = [b.p[0], b.p[1] + .15, b.p[2]].map(Math.floor); // afloat it lies low, but it is still in the block above the water
		if (!b.path.length) { // work out the way again at every step
			const { cost, back } = paths(hard(cell(...here)) ? [here[0], here[1] + 1, here[2]] : here), goals = whole().map(under); let to = -1, best = 1e9;
			for (const g of goals) { const i = num(...g); if (cost[i] < best) { best = cost[i]; to = i; } }
			if (to < 0) { best = 1e9; for (let i = 0; i < cost.length; i++) if (cost[i] < 1e8 && floorAt(...spot(i))) for (const g of goals) { const d = len(sub(spot(i), g)) + cost[i] * 1e-4; if (d < best) { best = d; to = i; } } } // shut out: as near as it can get
			const way = []; for (let i = to; i >= 0 && back[i] >= 0; i = back[i]) way.unshift(i);
			b.path = way.slice(0, 1).map(i => { const c = spot(i), a = num(...here), k = Object.keys(S.portals).find(k => linked(k) && num(...doorway(S.portals[k])) === a && num(...doorway(linked(k))) === i); return { to: stand(c), k: k && len(sub(c, here)) > 1.5 ? k : null }; });
			b.end = !way.length;
		}
		let to = b.path.length ? b.path[0].to : null; const k = b.path.length ? b.path[0].k : null;
		if (k) { if (!linked(k)) { b.path = []; return; } const P = S.portals[k]; to = add(P.c, P.n[1] ? [0, .1, 0] : [0, SWEEPER[1] - PH, 0]); }
		if (!to) { const near = whole().sort((p, q) => len(sub(p.p, b.p)) - len(sub(q.p, b.p)))[0], d = sub(near.p, b.p); b.v = 0; b.yaw = Math.atan2(-d[0], -d[2]); if (Math.hypot(d[0], d[2]) < 1.5 && Math.abs(d[1]) < 1.2) { b.p = add(b.p, mul(norm([d[0], 0, d[2]]), Math.min(left, Math.hypot(d[0], d[2])))); b.walk += left; } return; }
		let d = sub(to, b.p); if (!k && Math.hypot(d[0], d[2]) > .05 && Math.abs(d[1]) > .05) d = d[1] > 0 ? [0, d[1], 0] : [d[0], 0, d[2]]; // up first and then over, or out first and then down, never through a corner
		const l = len(d), flat = Math.hypot(d[0], d[2]), falls = d[1] < -.1 && flat < .3 && !clings(...here); if (falls) left *= 4;
		const up = Math.abs(d[1]) > .3 && !falls && !k ? 1 : 0; b.climb += (up - b.climb) * Math.min(1, dt * 8); b.swim += ((cell(here[0], here[1] - 1, here[2]) === WATER || cell(...here) === WATER ? 1 : 0) - b.swim) * Math.min(1, dt * 6);
		let face = flat > .1 ? [d[0], d[2]] : null; if (up) { const w = NEXT.find((q, i) => i < 4 && hard(cell(here[0] + q[0], here[1], here[2] + q[2]))); if (w) face = [w[0], w[2]]; }
		if (face) { let t = Math.atan2(-face[0], -face[1]) - b.yaw; t = Math.atan2(Math.sin(t), Math.cos(t)); b.yaw += t * Math.min(1, dt * 7); }
		b.v = left / dt; b.walk += left; if (l > left) { b.p = add(b.p, mul(d, left / l)); return; }
		b.p = to; b.path.shift(); if (k) { const B = linked(k); ev('pass', { a: k, b: MATE[k], speed: 2, p: B.c, from: S.portals[k].c, i: -1 }); b.p = stand(doorway(B)); if (!b.p.map(Math.floor).every((v, i) => v === doorway(B)[i])) b.p = add(doorway(B), [.5, SWEEPER[1], .5]); sweepUp(k); sweepUp(MATE[k]); }
	}
	function sweepUp(k) { const P = S.portals[k]; if (!P) return; S.portals[k] = null; S.sweeper.path = []; ev('sweep', { k, p: P.c.slice(), n: P.n, i: S.players.findIndex(p => p.keys.includes(k)) }); }
	function rollOver(b) { // its wheels are on a portal, on the floor or on the wall it climbs. One that leads somewhere is swept up as it rolls off, since it may be about to go through
		const wall = b.climb > .5 ? [-Math.round(Math.sin(b.yaw)), 0, -Math.round(Math.cos(b.yaw))] : null;
		for (const k in S.portals) {
			const P = S.portals[k]; if (!P || P.n[1] < -.5) continue; const q = sub(b.p, P.c), t = dot(q, P.n), over = (P.n[1] ? !wall : !!wall && dot(wall, P.n) < -.5) && t > 0 && t < .7 && Math.abs(dot(q, P.r)) < PW && Math.abs(dot(q, P.up)) < PH;
			if (over ? !linked(k) : b.over === P) sweepUp(k); else if (over) b.over = P;
		}
	}
	const caughtBy = (b, p) => [0, 1, 2].every(i => Math.abs(b.p[i] - p.p[i]) < b.h[i] + p.h[i] - .04);

	/* ---------- one tick ---------- */
	const bodyIn = (b, a, c, pad) => [0, 1, 2].every(i => b.p[i] + b.h[i] > a[i] - pad && b.p[i] - b.h[i] < c[i] + pad);
	S.step = dt => {
		if (S.caught) return; // the Sweeper got somebody: everything stops until the room starts over
		if (S.blown) { stepBlast(dt); return; }
		S.time += dt; const live = [...whole(), ...S.boxes.filter(b => b.pop <= 0)];
		for (const k in S.portals) if (S.portals[k]) S.portals[k].age += dt;
		for (const q of R.pads) q.t = Math.max(0, (q.t || 0) - dt * 3);
		S.pings = S.pings.filter(q => (q.t -= dt) > 0);
		const D = S.duel; if (D && D.wait > 0) { const n = Math.ceil(D.wait); if (D.wait === WAIT) ev('count', { n }); D.wait = Math.max(0, D.wait - dt); if (Math.ceil(D.wait) !== n) ev(D.wait ? 'count' : 'go', { n: n - 1 }); for (const p of S.players) p.in = blank(); }
		const fell = S.players.map(p => p.v.slice()); streams(); for (const p of S.players) { stepPlayer(p, dt); Object.assign(p.in, { jump: false, one: false, two: false, toss: false, grab: false, ping: false }); }
		for (const b of S.boxes) stepBox(b, dt); if (D) stepDuel(dt, fell);
		light(); if (S.watchers.length) watch(dt);
		const on = {};
		for (const q of S.buttons) {
			const down = live.some(b => !(b.held) && Math.abs(b.p[0] - q.p[0]) < .6 + b.h[0] * .5 && Math.abs(b.p[2] - q.p[2]) < .6 + b.h[2] * .5 && Math.abs(b.p[1] - b.h[1] - q.p[1]) < .2);
			if (down !== q.down) ev(down ? 'press' : 'release', { p: q.p }); q.down = down; if (down) q.left = q.clock; else if (q.left) { const n = Math.ceil(q.left); q.left = Math.max(0, q.left - dt); if (Math.ceil(q.left) !== n) ev('tock', { p: q.p, left: Math.ceil(q.left) }); } if (down || q.left) on[q.ch] = true;
		}
		for (const r of S.receivers) if (r.lit) on[r.ch] = true;
		if (!!on.moon !== !!S.on.moon) ev(on.moon ? 'moon' : 'earth', {}); S.on = on;
		for (const g of S.gates) {
			let want = g.ch.every(c => on[c]); if (g.inv) want = !want;
			if (want !== g.want) { g.want = want; ev(want ? 'gate' : 'shut', { p: mul(add(g.a, g.b), .5) }); }
			if (want) g.open = Math.min(1, g.open + dt * 3); else if (!live.some(b => bodyIn(b, g.a, g.b, b.player ? .05 : -.01))) g.open = Math.max(0, g.open - dt * 3);
		}
		for (const s of S.stars) if (!s.got) for (const p of whole()) if (Math.hypot(p.p[0] - s.p[0], p.p[2] - s.p[2]) < .9 && Math.abs(p.p[1] - s.p[1]) < 1.3) { s.got = true; S.got++; ev('star', { p: s.p }); break; }
		for (const p of S.players) p.done = !p.out && R.exits.some(e => (e.who == null || p.who == null || e.who === p.who) && Math.hypot(p.p[0] - e.p[0], p.p[2] - e.p[2]) < .85 && p.p[1] - p.h[1] - e.p[1] < .8 && p.p[1] - p.h[1] - e.p[1] > -.2);
		if (S.sweeper && !S.winT) { stepSweeper(dt); if (S.sweeper.wake <= 0) rollOver(S.sweeper); const p = whole().find(p => caughtBy(S.sweeper, p)); if (p) { S.caught = p; ev('caught', { p: p.p.slice(), i: p.i }); return; } }
		if (S.winT > 0) S.winT += dt; else if (S.players.every(p => p.done)) { S.winT = dt; ev('win', {}); } else if (S.bomb) stepBomb(dt);
	};
	streams(); light(); S.events.length = 0; for (const g of S.gates) { const on = g.ch.every(c => S.receivers.some(r => r.lit && r.ch === c)); g.want = on !== g.inv; g.open = g.want ? 1 : 0; } // gates that follow a light start the way it leaves them
	if (expert) S.setExpert(true);
	S.turnLook = (p, dx, dy) => { p.yaw -= dx; p.pitch = clamp(p.pitch - dy, -1.53, 1.53); };
	return S;
}

/* ---------- the dashed lines ---------- */
// The shortest way along floors and walls from each button and target to every gate it works. It may pass under or over a glass wall, but goes round when it can.
function wires(S) {
	const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], face = (c, n) => c.join() + '|' + n.join(), hard = c => S.cell(...c) !== GLASS && S.hard(S.cell(...c)), out = [];
	const from = [...S.buttons.map(q => ({ c: [Math.floor(q.p[0]), q.p[1] - 1, Math.floor(q.p[2])], n: [0, 1, 0], ch: q.ch })), ...S.receivers.map(q => ({ c: q.cell, n: q.n, ch: q.ch, light: true }))];
	const ends = [...S.gates]; if (S.bomb) { const c = S.bomb.box.home.map(Math.floor); ends.push({ ch: [S.bomb.by], a: c, b: c.map(v => v + 1), exact: true }); } // and to a bomb that they start
	for (const s of from) for (const g of ends.filter(g => g.ch.includes(s.ch))) {
		const lo = g.a.map(Math.floor), hi = g.b.map(v => Math.ceil(v) - 1), near = c => c.every((v, i) => v >= lo[i] - (g.exact || i === g.axis ? 0 : 1) && v <= hi[i] + (g.exact || i === g.axis ? 0 : 1));
		const seen = new Map([[face(s.c, s.n), { c: s.c, n: s.n, d: 0, from: null }]]), open = [seen.get(face(s.c, s.n))]; let end = null;
		while (open.length) {
			open.sort((a, b) => a.d - b.d); const f = open.shift(); if (f.gone) continue; f.gone = true;
			const air = add(f.c, f.n); if (near(air)) { end = f; break; }
			for (const t of DIRS) {
				if (dot(t, f.n)) continue;
				const a = add(air, t), b = add(f.c, t); let c, n;
				if (hard(a)) { c = a; n = mul(t, -1); } else if (hard(b)) { c = b; n = f.n; } else { c = f.c; n = t; }
				const type = S.cell(...c), over = S.cell(...add(c, n)); if (type === GLASS || type === MIRROR || c.some((v, i) => v < 0 || v >= [S.W, S.H, S.D][i])) continue;
				const d = f.d + 1 + (type === WHITE ? 2 : 0) + (f.t && dot(f.t, t) < .5 ? .3 : 0) + (over === WATER ? 6 : over === GLASS ? 40 : 0), k = face(c, n), old = seen.get(k);
				if (old && old.d <= d) continue; const q = { c, n, d, from: f, t }; seen.set(k, q); open.push(q);
			}
		}
		const path = []; for (let f = end; f; f = f.from) path.unshift(f); out.push({ s, g, path: end && path });
	}
	return out;
}

const api = { Sim, builder, blank, wires, MATE, PW, PH, EYE, BODY, LOW, BOX, RUN, JUMP, GRAV, SPEED, AIR, WHITE, DARK, GLASS, WATER, LAMP, MIRROR, HOLE, MOUSE, FLOAT, WIDE, LANE, ZAP, SHIELD, v: { add, sub, mul, dot, cross, len, norm, clamp, qmul, qinv, qrot, qlook, qaxis, qbasis } };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PB = api;
})(typeof window !== 'undefined' ? window : globalThis);
