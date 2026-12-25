// The watcher: its plays, and what must not get past it.
module.exports = ({ coop, co, never, can, also, without, from, lose, both, off, need, check, game, reach, PB, CARE, LED }) => {
	const zapped = (G, S) => { const z = [0, 0], was = G.run; G.run = (s, each) => was(s, () => { for (const e of S.events) if (e.t === 'zap') z[e.i]++; S.events.length = 0; return each && each(); }); return z; }; // counts who gets zapped
	const N = 0, Z = Math.PI, look = (p, yaw) => { p.yaw = yaw; p.pitch = -.1; p.tilt = [0, 0, 0, 1]; }; // N: along -z, Z: along +z
	// p leads with a box in front, and q stays close behind it, all the way to z
	const lead = (G, p, q, x, z, s) => { const d = Math.sign(z - p.p[2]); look(p, d > 0 ? Z : N); const r = G.run(s || 9, () => { G.push(q, x, p.p[2] - d * .9); return G.push(p, x, z) < .2; }); G.stop(p); G.stop(q); return r; };
	// what a robot can see from a part of the room, standing, crouching or in a jump: [x0, x1, z0, z1] of its feet, and the places where a portal would help. yes: it should see one of them
	const blind = (room, what, [x0, x1, z0, z1], ts, yes, floor = 1) => { const def = co(room); if (!def) return; const S = PB.Sim(def, 2), { sub, len, norm } = PB.v; for (let k = 0; k < 90; k++) S.step(1 / 60); S.players.forEach(p => { p.p = [-99, -99, -99]; }); let r = ''; for (let x = x0; x <= x1; x += .4) for (let z = z0; z <= z1; z += .4) for (const y of [.75, 1.4, 2.5]) if (!S.hard(S.cell(...[x, floor + y, z].map(Math.floor)))) for (const q of ts) { const o = [x, floor + y, z], h = S.trace(o, norm(sub(q, o))); if (h.hit.hit && len(sub(h.hit.p, q)) < .25) r = o.map(v => v.toFixed(1)) + ' sees ' + q; } check(room + ': ' + what, !!r === !!yes, r); };
	const led = (G, S, p, at, q, on, near = 3) => { both(G, p, ...at, q, ...on); G.until(() => Math.min(...S.players.map(p => Math.hypot(...p.p.map((v, i) => v - S.sweeper.p[i])))) < near, 60); }; // for the Sweeper runs: wait at these places until it is close

	coop('Right behind you', (G, a, b, S) => {
		const [x, y] = S.boxes; G.walk(a, 5, 2.4); need(G.grab(a, x), 'box'); look(a, Z); G.walk(a, 4.8, 3.6); G.walk(b, 4.9, 2.4); G.until(() => G.push(a, 2.5, 3.6) + G.push(b, 2.5, 2.7) < .4, 3); need(lead(G, a, b, 2.5, 19), 'down the hall'); G.until(() => { G.push(b, 5, 18.6); return G.push(a, 5, 19.6) < .2; }, 3); G.stop(a); G.stop(b);
		G.face(a, [6.5, .9, 20.5]); G.run(.5); G.put(a); G.run(.5); need(S.on.green, 'on the button'); G.walk(b, 7.6, 21.8); need(G.grab(b, y), 'the other box'); G.walk(b, 7.8, 21.5); look(b, -Z / 2); G.walk(b, 10.4, 21.4); look(b, N); G.run(.3); G.walk(a, 7.5, 22); G.walk(a, 10.5, 22.4);
		G.until(() => G.push(b, 13.5, 21.4) + G.push(a, 13.5, 22.3) < .4, 3); need(lead(G, b, a, 13.5, 4.3), 'and back'); G.until(() => G.push(b, 10.5, 4.3) + G.push(a, 10.5, 5.2) < .5, 3); G.walk(b, 9.5, 4); G.walk(a, 10.5, 2.5); G.walk(b, 10.5, 4.5);
	});
	{ // what the hall does to anybody without cover: running, crouching, or too far behind
		const hall = (f, who = [1, 1]) => (G, a, b, S) => { const z = zapped(G, S); f(G, a, b, S); return who.every((n, i) => !n || z[i]) ? '' : 'not seen: ' + z; };
		for (const [how, low] of [['running', false], ['crouching', true]]) lose(how + ' down the first hall', 'Right behind you', hall((G, a, b) => { a.in.crouch = b.in.crouch = low; G.until(() => { G.push(a, 2.2, 19); return G.push(b, 2.8, 19) < .3; }, 7); }));
		lose('the second one comes along later', 'Right behind you', hall((G, a, b, S) => { G.walk(a, 5, 2.4); need(G.grab(a, S.boxes[0]), 'grab'); look(a, Z); G.walk(a, 4.8, 3.6); G.walk(a, 2.5, 3.6); G.walk(a, 2.5, 19); G.walk(a, 5, 19.6); G.walk(b, 4.6, 5); G.walk(b, 2.5, 19, 4); }, [0, 1]));
		lose('two robots inside each other', 'Right behind you', hall((G, a, b) => { a.p = [2.4, 1.8, 5.5]; b.p = [2.4, 1.8, 5.45]; G.run(5, () => { G.push(a, 2.4, 19); G.push(b, 2.4, 19); }); }));
		lose('running back', 'Right behind you', hall((G, a, b) => { a.p = [10.5, 1.8, 20]; b.p = [10.5, 1.8, 21]; G.until(() => { G.push(a, 13.2, 4); return G.push(b, 13.8, 4) < .3; }, 7); }));
	}
	never('Right behind you: the second hall needs a box on the button', co('Right behind you'), 2, [0, 1], 10, 1, 20);

	const both2 = (G, p, q, z, dz) => (look(p, Z), look(q, N), G.until(() => { G.push(p, 8.5, Math.min(z, q.p[2] + dz + 1)); return G.push(q, 8.5, Math.min(z, p.p[2]) - dz) < .2 && p.p[2] > z - .3; }, 9)); // back to back up the hall
	coop('Back to back', (G, a, b, S) => {
		const [x, y] = S.boxes; G.walk(a, 4, 7.5); need(G.grab(a, y), 'Blue\'s box'); look(a, Z); G.walk(a, 5.2, 6.6); G.walk(b, 4, 4.5); need(G.grab(b, x), 'Red\'s box'); look(b, N); G.walk(b, 5.2, 5.7);
		G.until(() => G.push(a, 8.5, 6.4) + G.push(b, 8.5, 5.6) < .4, 3); need(both2(G, a, b, 16.9, .8), 'up the hall'); G.stop(a); G.stop(b); b.pitch = -.5; G.run(.4); G.put(b); G.run(.4); need(S.on.green, 'box on the button ' + x.p); need(!b.out && !a.out, 'still covered');
		need(G.until(() => { G.push(b, 8.5, a.p[2] - .8); return G.push(a, 8.5, 22.3) < .2; }, 6), 'on'); G.until(() => { G.push(b, 11.6, 21.6); return G.push(a, 12, 22.3) < .3; }, 4); need(!b.out && !a.out, 'both in'); G.walk(b, 13.5, 24.5); G.walk(a, 13.2, 21.5); G.walk(b, 14.5, 24.5); G.walk(a, 14.5, 21.5);
	});
	{
		const go = (f, who = [1, 1]) => (G, a, b, S) => { const z = zapped(G, S); f(G, a, b, S); return who.every((n, i) => !n || z[i]) ? '' : 'not seen: ' + z; };
		for (const [how, low] of [['running', false], ['crouching', true]]) lose(how + ' down the hall', 'Back to back', go((G, a, b) => { a.in.crouch = b.in.crouch = low; G.until(() => { G.push(a, 8.2, 22); return G.push(b, 8.8, 22) < .3; }, 7); }));
		for (const [what, k, yaw] of [['covering only the front', 1, Z], ['covering only the back', 0, N]]) lose(what, 'Back to back', go((G, a, b, S) => { const x = S.boxes[k]; G.walk(a, 4, k ? 7.5 : 4.5); need(G.grab(a, x), 'grab'); look(a, yaw); G.walk(a, 5.5, 5.8); G.walk(a, 8.5, 5.8); G.walk(a, 8.5, 21, 5); }, [1, 0]));
	}
	never('Back to back: the way out needs the button', co('Back to back'), 2, [0, 1], 12, 1, 23);
	Object.assign(CARE, { 'Right behind you': [1.4, 4, 20], 'Back to back': [1.6, 6, 0] });

	coop('Heads up', (G, a, b, S) => {
		const x = S.boxes[0]; G.walk(b, 11.5, 13); need(G.shoot(b, 0, [4.5, 10, 15.5]), 'over its head'); G.walk(b, 11, 9.5); need(G.shoot(b, 1, [7.5, 1, 5]), 'floor'); G.until(() => { if (a.p[1] < 3) G.push(a, 7.5, 5); else G.stop(a); return S.watchers[0].out; }, 6); G.stop(a); need(S.watchers[0].out, 'stomp ' + G.at(a));
		G.walk(b, 11.5, 18.7); need(G.grab(b, x), 'grab'); G.walk(b, 12.5, 19.5); G.run(.2); G.walk(a, 4.5, 21.5); G.throw(b, [9.5, 4.6, 19.5]); G.run(1.2); need(x.p[0] < 9, 'over to Blue ' + x.p);
		G.walk(a, 7, 21.5); need(G.shoot(a, 0, [14.5, 2.5, 28]), 'behind it'); G.walk(a, 3, 22); G.walk(a, 3, 24.5); need(G.shoot(a, 1, [6, 2.5, 24.5]), 'here, behind the pillar'); G.walk(a, x.p[0] - 1.3, x.p[2]); need(G.grab(a, x), 'Blue grabs it'); G.walk(a, 3, 22); G.walk(a, 3, 24.5); G.throw(a, [6, 2.2, 24.5]); need(G.until(() => S.watchers[1].out, 4), 'from behind ' + x.p);
		G.walk(b, 14.5, 20.5); G.walk(b, 14.5, 21.6); G.run(.6); if (x.p[2] < 25) need(G.grab(b, x), 'it lies in the doorway'); look(b, Z); G.walk(b, 14.5, 24.5, 3); G.walk(b, 12.8, 24.6); G.walk(b, 11.5, 26.5); G.walk(a, 2.5, 26.5);
	});
	{ // each of them needs the other
		const over = []; for (const x of [3.2, 4, 4.5, 5, 5.8]) for (const z of [14.2, 15, 15.5, 16, 16.8]) over.push([x, 10, z]); blind('Heads up', 'Blue cannot see the ceiling over the watcher', [1.3, 8.7, 1.3, 10.7], over); blind('Heads up', '(but Red can)', [10.3, 17.7, 8.3, 21.7], over, true);
		const go = (f, who) => (G, a, b, S) => { const z = zapped(G, S); f(G, a, b, S); return who.every((n, i) => !n || z[i]) ? S.watchers.some(w => w.out) ? 'one is out' : '' : 'not seen: ' + z; };
		for (const [how, low] of [['running', 0], ['crouching', 1]]) lose(how + ' at it', 'Heads up', go((G, a, b) => { a.in.crouch = b.in.crouch = !!low; G.until(() => { G.push(a, 5.2, 14); return G.push(b, 14.5, 23) < .3; }, 5); }, [1, 1]));
		blind('Heads up', 'Red cannot see the light wall by Blue\'s way out', [10.3, 17.7, 8.3, 21.7], [1.5, 2.5, 3.5].flatMap(y => [23.3, 24, 24.5, 25, 25.7].map(z => [6, y, z]))); blind('Heads up', '(but Blue can)', [1.3, 5, 20, 26], [[6, 2.5, 24.5]], true);
		lose('Red cannot get past it with the box in front', 'Heads up', (G, a, b, S) => { const x = S.boxes[0]; G.walk(b, 11.5, 18.7); need(G.grab(b, x), 'grab'); look(b, Z); G.walk(b, 14.5, 18, 3); G.walk(b, 14.5, 26, 4); G.throw(b, [14.5, 3.2, 24]); G.run(1); G.walk(b, 14.5, 26, 2); return S.watchers[1].out ? 'it is out' : b.p[2] > 24 ? 'got past' : ''; });
		lose('nor can Red throw the box over the other one\'s head', 'Heads up', (G, a, b, S) => { for (const h of [4.4, 5.5, 7]) for (const [z, to] of [[17.2, 15.5], [19.5, 18.2], [21, 18.2]]) { const x = S.boxes[0]; x.p = [11.5, 1.4, 14]; x.v = [0, 0, 0]; G.walk(b, 11.5, z > 15 ? 12.7 : 15); need(G.grab(b, x), 'grab'); G.walk(b, 11.5, z); G.throw(b, [9.5, h, to]); G.run(1.4); if (S.watchers[0].out) return 'it is out'; } return ''; });
	}
	Object.assign(CARE, { 'Heads up': [1.5, 8, 0] });

	const duck = (G, p, on) => { p.in.crouch = on; G.run(.25); };
	coop('Blinds', (G, a, b, S) => {
		const [x, y] = S.boxes; G.walk(a, 8, 6.5); G.walk(a, 8, 8.8); need(S.on.green, 'Blue on the button'); G.walk(b, 13.6, 4.5); duck(G, b, true); G.walk(b, 15.5, 4.5); G.walk(a, 8, 6.4); G.run(.6); need(!S.on.green && S.gates[3].open > .9 && S.gates[4].open < .1, 'the door waits, the blinds do not');
		G.walk(b, 18, 4.5); duck(G, b, false); need(G.walk(b, 18, 13), 'Red in the dark'); G.walk(b, 13.9, 14.2); need(G.grab(b, y), 'the box'); G.walk(b, 13, 14.2); G.throw(b, [13, 5.2, 10.5]); need(G.until(() => S.on.orange, 3), 'over the wall and onto the button ' + y.p);
		G.walk(a, 8.6, 3.6); need(G.grab(a, x), 'the other box'); look(a, Z); G.walk(a, 6.6, 3); a.pitch = 0; duck(G, a, true); G.walk(a, 4.6, 3); G.walk(a, 2.5, 3); duck(G, a, false); look(a, Z); need(G.walk(a, 2.5, 13.5), 'Blue in the light'); G.walk(a, 5, 13.5, 2);
		G.walk(a, 5.2, 14.6); G.face(a, [6.8, 1, 14.6]); G.run(.5); G.put(a); G.run(.5); need(S.on.purple, 'purple ' + x.p); G.walk(a, 5.2, 16.5); G.walk(a, 7.5, 17); G.walk(a, 7.5, 21); G.walk(b, 13.5, 16.5); G.walk(b, 13.5, 21);
	});
	{
		for (const who of [0, 1]) never(`Blinds: ${['Blue', 'Red'][who]} needs the friend's button`, co('Blinds'), 2, [0, 1], who ? 15 : 5, 1, 13);
		const lit = (low, f) => (G, a, b, S) => { const z = zapped(G, S); G.walk(a, 8, 6.5); G.walk(a, 8, 8.8); need(S.on.green, 'green'); G.walk(b, 13.6, 4.5); duck(G, b, true); G.walk(b, 16.5, 4.5); if (!low) { G.walk(b, 17.2, 4.5); duck(G, b, false); } G.walk(b, 18, 13, 4); return z[1] ? '' : 'got through'; };
		lose('with the friend still on the button, the watcher sees who runs', 'Blinds', lit(0)); lose('and who crawls', 'Blinds', lit(1));
		lose('with the box on the button Blue needs cover', 'Blinds', (G, a, b, S) => { const z = zapped(G, S), y = S.boxes[1]; y.p = [13, 1.4, 9]; G.run(.5); need(S.on.orange, 'orange'); G.walk(a, 6.6, 3); duck(G, a, true); G.walk(a, 3.7, 3); duck(G, a, false); G.walk(a, 2.5, 13.5, 4); return z[0] ? '' : 'got through'; });
		lose('nobody jumps through the window from a box', 'Blinds', (G, a, b, S) => { const x = S.boxes[0], y = S.boxes[1]; for (const [p, q, at, dz] of [[b, y, 11.5, -1], [a, x, 9.5, 1]]) for (const k of [0, .2]) { const X = p === a ? 8 : 13; q.p = [X, 1.4, at - dz * k]; q.v = [0, 0, 0]; p.p = [X, 2.65, at - dz * (k + .2)]; p.v = [0, 0, 0]; G.run(.3); p.in.jump = true; G.run(1.2, () => { G.push(p, X, 10.5 + dz * 5); }); G.stop(p); if (dz > 0 ? p.p[2] > 10.2 : p.p[2] < 10.8) return 'got through at ' + G.at(p); } return ''; });
	}
	Object.assign(CARE, { 'Blinds': [1.5, 6, 4] });

	const crawl = (G, p, q, z) => { look(p, Z); p.pitch = 0; p.in.crouch = q.in.crouch = true; const r = G.run(9, () => { G.push(q, p.p[0], p.p[2] - .85); return G.push(p, 10.5, z) < .2; }); G.stop(p); G.stop(q); return r; };
	const hide = (G, a, b, S) => {
		const x = S.boxes[0]; G.until(() => G.push(a, 10.5, 3.9) + G.push(b, 10.5, 3) < .4, 3); need(G.grab(a, x), 'the bomb'); need(crawl(G, a, b, 19.9), 'through the tunnel'); G.walk(b, 7.9, 19); G.walk(a, 7.9, 20); a.in.crouch = b.in.crouch = false; G.stop(a); G.stop(b); G.run(.4); need(!a.out && !b.out, 'both through');
		G.walk(b, 8, 21); need(G.shoot(b, 0, [1, 3.2, 27.5]), 'behind the first'); need(G.shoot(b, 1, [1, 3.2, 21]), 'over here'); G.walk(b, 7.5, 23.5); G.walk(a, 4.5, 21); G.throw(a, [1, 3.2, 21]); need(G.until(() => S.watchers[1].out, 3), 'in the back ' + x.p);
		need(G.enter(b, 'r2'), 'Red after it'); G.walk(b, 1.45, 26.6); need(G.enter(a, 'r2'), 'Blue too'); G.walk(a, 1.45, 28.4); G.walk(b, 1.4, 27.3); need(G.grab(b, x), 'the bomb again ' + x.p); look(b, -Z / 2); G.walk(b, 1.5, 27.5);
		need(G.until(() => { if (b.p[0] > 2.3) G.push(a, b.p[0] - .9, 27.5); return G.push(b, 15.3, 27.5) < .2; }, 6), 'up the hall'); G.walk(a, 14.6, 30); G.walk(b, 15.5, 30); G.walk(a, 9.5, 32.5); G.walk(b, 11.5, 32.5);
	};
	coop('Something to hide behind', hide);
	{
		for (const [how, low] of [['running', 0], ['in the crouch', 1]]) lose(`nobody gets through the tunnel ${how} with nothing in front`, 'Something to hide behind', (G, a, b, S) => { const z = zapped(G, S); a.in.crouch = b.in.crouch = true; G.walk(a, 11.2, 7.8, 1); a.p = [10.2, 2.45, 9]; b.p = [10.8, 2.45, 9]; G.run(3, () => { G.push(a, 10.2, 19); G.push(b, 10.8, 19); }); return z[0] && z[1] ? '' : 'not seen: ' + z; });
		lose('the second one comes along later', 'Something to hide behind', (G, a, b, S) => { const z = zapped(G, S); G.walk(a, 10.5, 3.9); need(G.grab(a, S.boxes[0]), 'grab'); look(a, Z); a.pitch = 0; a.in.crouch = true; G.walk(a, 10.5, 19.9, 9); G.walk(a, 7.9, 20); b.in.crouch = true; G.walk(b, 10.5, 8); G.walk(b, 10.5, 20, 3); return z[1] ? '' : 'not seen'; });
		const past = (G, S) => { const w = S.watchers[1]; w.out = 1; S.step(1 / 120); };
		for (const [how, low] of [['running', false], ['crouching', true]]) lose(`with one watcher out, the other one still sees the hall: ${how}`, 'Something to hide behind', (G, a, b, S) => { past(G, S); const z = zapped(G, S); a.p = [1.6, 2.8, 27.4]; b.p = [1.6, 2.8, 27.6]; a.in.crouch = b.in.crouch = low; G.run(4, () => { G.push(a, 15.2, 27.2); G.push(b, 15.2, 27.8); }); return z[0] && z[1] ? '' : 'not seen: ' + z; });
		lose('the way past the other watcher is blocked by it', 'Something to hide behind', (G, a, b, S) => { a.p = [1.6, 2.8, 27.5]; G.run(.2); for (const j of [0, 1]) G.walk(a, 8, 27.5, 2, j); return a.p[0] > 3.4 && a.p[2] > 25 ? 'got past' : ''; });
	}
	LED['Something to hide behind'] = (G, a, b, S) => { led(G, S, a, [18.4, 1.7], b, [18.4, 3], 3.4); G.walk(b, 12.5, 4.5); G.walk(a, 13, 3); return hide(G, a, b, S); }; // it follows them into the far corner first

	const leap = (G, p, x, from, to) => { G.walk(p, x, from); let up = false; G.until(() => { if (!up && p.p[2] > 7) p.in.jump = up = true; G.push(p, x, to + 4); return p.p[2] > to && p.ground; }, 5); G.stop(p); return p.p[2] > to; };
	const over = (G, a, b, S) => {
		const x = S.boxes[0]; G.walk(b, 11.5, 3.5); need(S.on.moon, 'moon'); need(leap(G, a, 7.5, 2.5, 18.3), 'Blue over it'); G.walk(b, 13, 3.6); need(G.grab(b, x), 'the box'); look(b, Z); G.walk(b, 11.5, 3.5); G.run(.3); need(S.on.moon, 'moon again'); G.throw(b, [11.5, 5, 9]); need(G.until(() => x.ground && x.p[2] > 18, 6), 'thrown to Blue ' + x.p);
		G.walk(b, 11.5, 2); G.walk(a, x.p[0] - 1.2, x.p[2]); need(G.grab(a, x), 'Blue takes it ' + x.p); G.walk(a, 2, 20.5); look(a, -Z / 2); G.walk(a, 1.8, 24.5); G.run(.3); a.pitch = -.4; G.run(.3); G.put(a); G.run(.3); G.walk(a, 2.4, 24.5); need(S.on.moon, 'moon, behind the box'); need(leap(G, b, 11.5, 2, 18.3), 'Red over it');
		G.walk(b, 3, 20.6); G.walk(b, 1.5, 22.5); need(G.grab(a, x), 'on with it'); look(a, -Z / 2); G.until(() => G.push(a, 3, 24.5) + G.push(b, 2, 24.5) < .4, 3); need(G.until(() => { G.push(b, a.p[0] - .9, 24.5); return G.push(a, 13.2, 24.5) < .2; }, 6), 'up the hall'); both(G, a, 13.5, 27.5, b, 12.6, 27.5); both(G, a, 7.5, 28.5, b, 9.5, 28.5);
	};
	coop('Over its head', over);
	LED['Over its head'] = (G, a, b, S) => { led(G, S, a, [1.4, 1.4], b, [16.6, 1.4], 3); return over(G, a, b, S); };
	{
		for (const c of [[7, 1, 19], [11, 1, 19]]) never(`Over its head: ${c} needs the moon`, co('Over its head'), 2, [0, 1], ...c);
		lose('heavy, not even from the top of the box', 'Over its head', (G, a, b, S) => { const x = S.boxes[0]; for (const k of [0, .25]) { x.p = [11.5, 1.4, 8.55 - k]; x.v = [0, 0, 0]; b.p = [11.5, 2.65, 8.4 - k]; b.v = [0, 0, 0]; G.run(.3); b.in.jump = true; G.run(1.2, () => { G.push(b, 11.5, 14); }); G.stop(b); if (b.p[2] > 9) return 'got over at ' + G.at(b); } return ''; });
		lose('Red gets only half way while Blue is on the button without cover', 'Over its head', (G, a, b, S) => { for (const wait of [0, .15, .3]) { a.p = [2.5, 1.8, 20.6]; a.v = [0, 0, 0]; G.walk(b, 11.5, 5.5); const z = zapped(G, S); let up = false, on = 0, far = 0; G.run(4, () => { G.push(a, 2.5, 24.4); if (S.on.moon) on += 1 / 120; if (!up && on > wait && b.p[2] > 7) { b.in.jump = up = true; } if (!z[1]) far = Math.max(far, b.p[2]); G.push(b, 11.5, on > wait || b.p[2] < 6.6 ? 26 : 6.6); }); G.stop(a); G.stop(b); if (far > 17) return 'got over with wait ' + wait; G.run(2.5); } return ''; });
		for (const [how, low, j] of [['running', false], ['crouching', true], ['leaping', false, true]]) lose(`the last hall needs cover: ${how}`, 'Over its head', (G, a, b, S) => { const x = S.boxes[0]; x.p = [11.5, 1.4, 3.5]; a.p = [2, 1.8, 20.5]; b.p = [3, 1.8, 20.5]; G.run(.3); need(S.on.moon, 'moon'); const z = zapped(G, S); G.walk(a, 3.4, 22.6); G.walk(b, 3.6, 22.4); a.in.crouch = b.in.crouch = low; G.run(5, () => { if (j) for (const p of [a, b]) if (p.ground) p.in.jump = true; if (a.p[2] > 21) G.push(a, 13, 24.6); if (b.p[2] > 21) G.push(b, 13, 24.3); return z[0] && z[1]; }); return z[0] && z[1] ? '' : 'not seen: ' + z; });
	}

	coop('Moving cover', (G, a, b, S) => {
		const [x, y] = S.boxes; both(G, a, 5.4, 9.5, b, 15.6, 9.5); need(G.shoot(a, 0, [12.5, 2.2, 1]), 'Blue\'s bubbles for Red'); need(G.shoot(b, 0, [8.5, 2.2, 1]), 'Red\'s for Blue'); both(G, a, 5.5, 7.4, b, 15.5, 7.4); need(G.shoot(a, 1, [2.5, 1, 4.5]), 'and in here'); need(G.shoot(b, 1, [18.5, 1, 4.5]), 'and in there'); both(G, a, 5, 9, b, 16, 9);
		both(G, a, 3.5, 9, b, 17.5, 9); both(G, a, 3.5, 12.5, b, 17.5, 12.5); both(G, a, 6, 12.5, b, 15, 12.5); need(G.until(() => x.p[0] > 11 && y.p[0] < 9 && Math.min(x.p[2], y.p[2]) > 13.5, 6), 'the boxes are on ahead ' + x.p + ' ' + y.p); G.until(() => { if (!a.riding) G.push(a, 8.5, 12.5); else G.stop(a); if (!b.riding) G.push(b, 12.5, 12.5); else G.stop(b); return a.p[2] > 23.9 && b.p[2] > 23.9; }, 12); need(a.p[2] > 23.9 && b.p[2] > 23.9, 'over the water'); a.in.jump = b.in.jump = true; both(G, a, 6.2, 24.3, b, 14.8, 24.3, 3);
		need(G.shoot(a, 0, [4.5, 1, 25.5]), 'my bubbles back'); need(G.shoot(b, 0, [16.5, 1, 25.5]), 'mine too'); G.until(() => { for (const [p, u] of [[a, 4.5], [b, 16.5]]) G.push(p, u, p.p[1] > 7.2 ? 29.5 : 25.5); return a.p[2] > 28.7 && b.p[2] > 28.7 && a.ground && b.ground; }, 9);
		both(G, a, 4.5, 29.5, b, 16.5, 29.5);
	});
	{
		const wall = x => [1.2, 1.7, 2.2, 2.8, 3.3].flatMap(y => [.1, .5, 1, 1.5, 2, 2.5, 2.9].map(k => [x + k, y, 1]));
		for (const [who, x, pen, door] of [['Blue', 7, [1.25, 5.66], [3.35, 6.8]], ['Red', 11, [15.35, 19.7], [14.2, 17.7]]]) { blind('Moving cover', who + ' cannot see the light wall of the own hall', [...pen, 1.25, 9.66], wall(x)); blind('Moving cover', who + ' cannot see it from the door either', [...door, 10.35, 12.66], wall(x)); }
		blind('Moving cover', '(but Red sees Blue\'s)', [14.2, 15.7, 7.7, 9.7], wall(7), true); blind('Moving cover', '(and Blue sees Red\'s)', [5.3, 5.7, 7.7, 9.7], wall(11), true);
		const lent = (G, a, b, S) => { need(G.shoot(a, 0, [12.5, 2.2, 1]), 'b1'); both(G, a, 4.8, 6, b, 17.5, 9.3); need(G.shoot(a, 1, [2.5, 1, 4.5]), 'b2'); both(G, a, 3.5, 9, b, 17.5, 12.5); G.walk(b, 15, 12.5); }; // Blue's bubbles in Red's hall
		lose('nobody can carry a box into the bubbles', 'Moving cover', (G, a, b, S) => { for (const [p, x, l] of [[a, S.boxes[0], [[5.4, 4.5], [3, 7.6], [5.4, 7.4]]], [b, S.boxes[1], [[15.6, 4.5], [18, 7.6], [15.6, 7.4]]]]) for (const q of l) { G.walk(p, ...q, 3); if (G.grab(p, x)) return 'got it at ' + G.at(p); } return ''; });
		lose('nobody rides by the watcher without cover', 'Moving cover', (G, a, b, S) => { const z = zapped(G, S); lent(G, a, b, S); G.until(() => { if (!b.riding) G.push(b, 12.5, 12.5); else G.stop(b); return z[1] || b.p[2] > 23.5; }, 9); return z[1] ? '' : 'not seen'; });
		lose('nor in the crouch', 'Moving cover', (G, a, b, S) => { const z = zapped(G, S); lent(G, a, b, S); b.in.crouch = true; G.until(() => { if (!b.riding) G.push(b, 12.5, 12.5); else G.stop(b); return z[1] || b.p[2] > 23.5; }, 9); return z[1] ? '' : 'not seen'; });
		lose('the exits are too high without the bubbles', 'Moving cover', (G, a, b, S) => { a.p = [8.5, 3.2, 26.5]; a.v = [0, 0, 0]; G.run(.3); a.in.jump = true; G.run(1.5, () => { G.push(a, 8.5, 31); }); return a.p[1] > 5 ? 'got up' : ''; });
	}
	Object.assign(CARE, { 'Moving cover': [1.5, 6, 0] });

	const blinkRun = (G, a, S) => { G.walk(a, 3.5, 6.4); G.walk(a, 3.5, 7.4); need(S.on.green, 'the clock'); G.walk(a, 2.6, 5); let q = false; G.until(() => { for (const e of S.events) if (e.t === 'pass' && e.i === a.i && e.speed < 9) q = true; S.events.length = 0; G.push(a, 0, 4.5); return q; }, 4); G.until(() => { G.push(a, 3.4, a.p[2] > 21.8 ? 23 : a.p[2] + 3); return a.p[2] > 22.4; }, 4); G.walk(a, 6, 23.2); };
	coop('Blink', (G, a, b, S) => {
		G.walk(b, 14, 7.6); need(G.shoot(b, 0, [1, 2.2, 4.5]), 'where the light lands'); both(G, a, 7, 7.5, b, 12.5, 7.5); need(G.shoot(a, 0, [18, 2.5, 5]), 'a way out for Red'); duck(G, b, true); G.walk(b, 12.5, 13.8); duck(G, b, false); G.walk(b, 7, 18); need(G.shoot(b, 1, [2.5, 2.2, 13]), 'where the hall begins');
		both(G, a, 3.6, 6, b, 12.5, 14); duck(G, b, true); G.walk(b, 12.5, 7.5); duck(G, b, false); G.walk(b, 16, 5); blinkRun(G, a, S); need(!a.out && a.p[0] > 5 && a.p[2] > 21, 'Blue through');
		need(G.shoot(a, 1, [1, 2.5, 15.5]), 'the other end'); G.walk(a, 7.5, 23.5); need(S.on.green, 'the clock again'); G.run(.4); need(S.watchers[0].blind, 'blind'); need(G.enter(b, 'b1'), 'Red in'); G.until(() => { G.push(b, 1.5, b.p[2] + 3); return b.p[2] > 22.8; }, 4); G.walk(b, 5.6, 23.2); need(!b.out && b.p[0] > 5, 'Red through'); both(G, a, 9.5, 27.5, b, 12.5, 27.5);
	});
	{
		const wall = [1.2, 2, 2.8, 3.8].flatMap(y => [1.3, 2, 2.5, 3, 3.7].map(x => [x, y, 13]));
		blind('Blink', 'the start of the hall cannot be seen from Blue\'s part', [1.25, 8.7, 1.25, 8.7], wall); blind('Blink', 'nor from where Red starts', [10.3, 17.7, 1.25, 8.7], wall); blind('Blink', '(but from the window)', [5.3, 7, 16, 19], wall, true);
		for (const [how, low, j] of [['running'], ['crouching', true], ['leaping', false, true]]) for (const who of [0, 1]) lose(`nobody gets past the open eye: ${how}, ${who ? 'Red' : 'Blue'}`, 'Blink', (G, a, b, S) => { const z = zapped(G, S), p = S.players[who]; p.p = [1.5, 1.8, 13.5]; p.v = [0, 0, 0]; p.in.crouch = !!low; G.run(6, () => { if (j && p.ground) p.in.jump = true; G.push(p, p.p[2] > 21.9 ? 7 : 1.5, p.p[2] > 21.9 ? 23 : 24); return z[who] || p.p[0] > 5; }); return z[who] ? '' : 'got through'; });
		lose('whoever sets off late is seen', 'Blink', (G, a, b, S) => { const z = zapped(G, S); need(G.shoot(a, 0, [1, 2.2, 4.5]), 'b1'); b.p = [7, 1.8, 18]; b.v = [0, 0, 0]; G.run(.2); S.portals.b2 = { ...S.portals.b1, k: 'b2', c: [2.5, 2, 13], n: [0, 0, 1], r: [1, 0, 0] }; G.walk(a, 3.5, 7.4); need(S.on.green, 'clock'); G.walk(a, 3.5, 6); G.run(1.8); need(S.watchers[0].blind, 'blind'); G.walk(a, 2.6, 4.5); G.until(() => { G.push(a, a.p[2] > 12 ? 1.6 : 0, a.p[2] > 12 ? 24 : 4.5); return z[0] || a.p[2] > 22; }, 6); return z[0] ? '' : 'got through'; });
	}
	Object.assign(CARE, { 'Blink': [1.5, 6, 0] });

	// both walk their own way at the same time: a list of [x, z] and things to do
	const ways = (G, a, as, b, bs, s = 15) => { const w = [[a, as.slice()], [b, bs.slice()]]; const r = G.run(s, () => { for (const [p, l] of w) if (l.length) { const n = l[0]; if (typeof n === 'function' ? n(p) : G.push(p, ...n) < .25) { l.shift(); G.stop(p); } } return !w[0][1].length && !w[1][1].length; }); G.stop(a); G.stop(b); return r; };
	const across = [[3.5, 5], p => { G0.push(p, 4.5, 9); p.in.jump = true; return p.p[2] > 6; }, p => { G0.push(p, 5, 15.3); return p.ground && p.p[2] > 14; }, [5.3, 15.3]]; let G0;
	const class1 = (G, a, b, S) => { G0 = G;
		const x = S.boxes[0], low = on => p => { p.in.crouch = on; return true; };
		ways(G, a, a.p[2] > 14 ? [] : across, b, [low(true), [8.5, 4.5], [8.5, 1.5], [10.5, 1.5], [10.5, 4.5], [13.8, 4.4], low(false)]);
		need(G.shoot(a, 0, [18, 14, 3]), 'next to the bomb'); need(G.shoot(a, 1, [9.5, 14.5, 6]), 'over the water');
		G.walk(b, 13.5, 3.2); look(b, 1.5 * Z); G.run(.2); need(G.grab(b, x), 'the bomb'); look(b, 1.5 * Z); b.pitch = 0; G.walk(b, 14.5, 3.45); need(G.enter(b, 'b1'), 'Red through'); G.until(() => { G.push(b, 12, 16); return b.ground && b.p[2] > 13.6; }, 4); need(b.p[2] > 13.5 && b.hold === x, 'Red over the water ' + G.at(b));
	};
	const class2 = (G, a, b, S) => {
		const x = S.boxes[0]; ways(G, a, [[3.5, 15], () => S.gates[0].open > .9, [3.5, 18], [3.5, 20.5]], b, [[11.5, 14.6], () => a.p[2] > 17.5, [15.5, 14.6], p => { look(p, Z); return true; }, [15.5, 17.6]]); need(G.shoot(a, 0, [9.5, 11.5, 17]), 'high over the light'); need(G.shoot(a, 1, [14.5, 7, 19.5]), 'under the bubbles');
		G.walk(b, 16.7, 20.2); G.walk(b, 16.7, 21); need(S.on.orange, 'the clock'); G.face(b, [14.5, 8, 19.5]); G.run(.3); G.put(b);
	};
	const last = (G, a, b, S) => {
		const x = S.boxes[0]; class1(G, a, b, S); class2(G, a, b, S); G.run(.3); need(G.until(() => { if (x.p[2] > 20) G.push(b, 15.3, 17.8); return S.watchers[0].out; }, 25), 'on its head ' + x.p); G.stop(b);
		ways(G, a, [[9.7, 20.5], p => p.in.crouch = true, [12.6, 20.5], p => { p.in.crouch = false; return true; }], b, []); G.walk(b, 16.7, 21); need(S.on.orange, 'the clock again'); G.walk(a, 13, 20.5);
		const ride = (p, X) => { if (!p.riding && p.p[2] < 29 && p.p[0] > 12) G.push(p, 14.5, 19.5); else { G.stop(p); if (p.p[2] > 30.3 && p.riding) p.in.jump = true; if (p.p[2] > 29.4 && !p.riding) G.push(p, X, 30.8); } return p.p[2] > 30.1 && p.p[1] < 8 && p.ground; };
		need(G.until(() => { const q = ride(a, 6), r = ride(b, 13); return q && r; }, 14), 'both over ' + G.at(a) + G.at(b)); G.stop(a); G.stop(b);
		G.walk(b, 11, 30.7); look(b, Z / 2); need(G.grab(b, x), 'the bomb again ' + x.p); G.walk(b, 13, 30.5); look(b, Z); ways(G, a, [[5, 32], [5, 34.7], [8, 35]], b, [[14.5, 35.4]]); G.face(b, [14.5, 6, 37.6]); G.run(.4); G.put(b); need(G.until(() => S.on.purple, 3), 'down on the button ' + x.p);
		need(G.shoot(a, 0, [9.5, 11.5, 34]), 'behind us'); G.walk(a, 4.5, 35.7); need(G.shoot(a, 1, [4.5, 1, 39.5]), 'and down there');
		const jump = (p, X) => { if (p.p[2] > 45.5) return G.push(p, X, 48) < .5 && p.ground; if (p.p[0] > 7.5) G.push(p, 9.5, 62); else G.push(p, 4.5, 39.5); return false; };
		both(G, a, 4.5, 35, b, 6.5, 35); G.until(() => { if (a.p[1] < 5 || a.p[0] > 7.5) jump(b, 11); return jump(a, 8) && b.p[2] > 47; }, 8); G.stop(a); G.stop(b);
		both(G, a, 7.5, 48.5, b, 11.5, 48.5);
	};
	coop('Class of two', last);
	{
		const at = (p, x, y, z) => { p.p = [x, y, z]; p.v = [0, 0, 0]; }, dim = (G, S) => { S.boxes[0].p = [16.5, 12.4, 1.5]; G.until(() => !S.on.moon, 6); };
		lose('the water is too wide without the moon', 'Class of two', (G, a, b, S) => { dim(G, S); for (const t of [5.5, 5.8, 6.1]) { at(a, 4, 12.8, 2); let up = false; G.run(2.2, () => { if (!up && a.p[2] > t) a.in.jump = up = true; G.push(a, 4, 20); }); if (a.p[2] > 13.5) return 'got over ' + G.at(a); } return ''; });
		lose('there is no time to crawl back with the bomb', 'Class of two', (G, a, b, S) => { const x = S.boxes[0]; b.p = [13.5, 12.8, 3.3]; b.v = [0, 0, 0]; G.run(.2); need(G.grab(b, x), 'the bomb'); x.held = null; b.hold = null; x.p = [16.5, 12.4, 3.5]; b.in.crouch = true; G.run(.1); for (const q of [[12.5, 4.5], [10.5, 4.5], [10.5, 1.5], [8.5, 1.5], [8.5, 4.5], [5.5, 4.5]]) G.walk(b, ...q, 4); b.in.crouch = false; need(!S.on.moon, 'the moon is still on'); G.walk(b, 4.5, 3); let up = false; G.run(2.5, () => { if (!up && b.p[2] > 5.6) b.in.jump = up = true; G.push(b, 4.5, 20); }); return b.p[2] > 13.5 ? 'got over ' + G.at(b) : ''; });
		lose('the portal over the water is no good without the moon', 'Class of two', (G, a, b, S) => { S.boxes[0].p = [16.5, 12.4, 1.5]; b.p = [9.5, 14.3, 6.5]; b.v = [0, 0, 5.6]; G.until(() => !S.on.moon, 6); b.p = [9.5, 14.3, 6.5]; b.v = [0, 0, 5.6]; G.run(2, () => { G.push(b, 9.5, 20); }); return b.p[2] > 13.5 && b.p[2] < 40 ? 'got over ' + G.at(b) : ''; });
		for (const [how, low] of [['running'], ['crouching', true]]) lose(`the watcher sees who stops at the water: ${how}`, 'Class of two', (G, a, b, S) => { dim(G, S); at(a, 6.5, 7.8, 20); a.in.crouch = !!low; const z = zapped(G, S); G.run(3, () => { G.push(a, 9.5, 21); return z[0]; }); return z[0] ? '' : 'not seen'; });
		lose('the window stays shut while the bomb holds the moon', 'Class of two', (G, a, b, S) => { need(S.on.moon, 'moon'); S.on.purple = true; at(b, 9.5, 7.8, 34.6); let up = false; G.run(3, () => { if (!up && b.p[2] > 35.3) b.in.jump = up = true; G.push(b, 9.5, 60); a.p = [14.5, 1.8, 36.9]; a.v = [0, 0, 0]; }); need(S.on.purple, 'purple'); return b.p[2] > 45.5 ? 'got through ' + G.at(b) : ''; });
		lose('the window is too far for a jump', 'Class of two', (G, a, b, S) => { dim(G, S); for (const t of [35, 35.3]) for (const z0 of [34.6, 34.9]) { S.boxes[0].p = [14.5, 1.4, 36.9]; G.run(.8); need(S.on.purple, 'purple'); at(b, 9.5, 7.8, z0); let up = false; G.run(2.2, () => { if (!up && b.p[2] > t + .6) b.in.jump = up = true; G.push(b, 9.5, 60); }); if (b.p[2] > 44) return 'got through ' + G.at(b); } return ''; });
		lose('Red cannot come out over the far side of the first water', 'Class of two', (G, a, b, S) => { at(a, 4, 12.8, 2); a.yaw = Z; for (const x of [2, 4, 5]) for (const z of [1.5, 3, 4.6]) { at(a, x, 12.8, z); G.run(.05); for (const X of [8.6, 9.5, 10.4]) for (const y of [10.5, 11.5, 12.5]) if (G.shoot(a, 0, [X, y, 15]) && S.portals.b1.c[2] < 16) return 'a portal on its front'; } return ''; });
		blind('Class of two', '(from down there you see the way back up)', [4, 14, 42, 43.5], [[9.5, 11, 34], [9.5, 12.5, 34]], true); blind('Class of two', 'Red cannot see where the bubbles have to come out', [11.4, 17.6, 17.4, 21.6], [[8.3, 10.5, 17], [9.5, 10.5, 17], [9.5, 11.5, 17], [9.5, 12.7, 17]], false, 7);
	}
	LED['Class of two'] = (G, a, b, S) => { G0 = G; ways(G, a, across, b, [[1.4, 1.4]]); G.until(() => Math.hypot(...b.p.map((v, i) => v - S.sweeper.p[i])) < 2.4, 40); b.in.jump = true; G.until(() => { G.push(b, 5, 4.5); return b.ground && b.p[0] > 4.3; }, 4); G.stop(b); return last(G, a, b, S); }; // over it, on the moon
};
