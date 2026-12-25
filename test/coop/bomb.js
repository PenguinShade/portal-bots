// The rooms of the bomb chapter: how two robots get through each one, and the plain ways that must not work.
module.exports = ({ PB, coop, co, never, can, also, without, from, lose, both, game, need, check, roles, CARE, LED }) => {
	const set = (G, p, x, z, to, y = 1.4) => { G.walk(p, x, z); G.face(p, [to[0], y, to[1]]); G.run(.5); G.put(p); G.run(.4); }; // walk somewhere and set down what you hold
	const duck = (G, p, on) => { p.in.crouch = on; G.run(.3); };
	const works = (name, room, f) => { const def = co(room); if (!def) return; const G = game(def, 2); G.run(.3); let why = ''; try { roles(def, f)(G, ...G.P, G.S); } catch (e) { why = e.stack || e; } check(room + ': ' + name, !why, why); }; // a way home that must be there. f stops with need
	// == Tick tock
	coop('Tick tock', (G, a, b, S) => {
		need(G.shoot(a, 0, [2.5, 2.4, 14]), 'far wall'); need(G.shoot(a, 1, [2.5, 2.4, 1]), 'near wall'); G.walk(b, 12.5, 5.5); duck(G, b, true); G.walk(b, 12.5, 9.8); need(G.grab(b, S.boxes[1]), 'the box');
		G.walk(b, 12.5, 5); duck(G, b, false); need(b.hold, 'the box comes along'); set(G, b, 15, 5.4, [16.5, 4.5]); need(S.on.purple, 'purple ' + S.boxes[1].p);
		need(G.enter(a, 'b2'), 'a over'); G.walk(a, 6.5, 12.5); need(S.on.green, 'green'); G.walk(b, 15.6, 7); G.walk(b, 16.5, 12); G.walk(b, 16.5, 16.5); need(b.p[2] > 16, 'b out'); G.walk(a, 6.5, 17); G.walk(a, 4.5, 18.5); G.walk(b, 14.5, 18.5);
	});
	never('Tick tock: Blue needs the bars open', co('Tick tock'), 2, [0, 1], 4, 1, 18); never('Tick tock: so does Red', co('Tick tock'), 2, [0, 1], 14, 1, 18);
	lose('without the box', 'Tick tock', (G, a, b, S) => { G.shoot(a, 0, [2.5, 2.4, 14]); G.shoot(a, 1, [2.5, 2.4, 1]); G.enter(a, 'b2'); G.walk(a, 6.5, 12.5); G.walk(b, 16.5, 14.5); G.walk(b, 16.5, 18); G.walk(b, 14.5, 18.5); G.walk(a, 6.5, 18, 2); if (a.p[2] > 14) return 'Blue got out'; });
	// == Round the corner
	lose('no light wall can be shot from behind the bars', 'Tick tock', (G, a, b, S) => { G.shoot(a, 0, [2.5, 2.4, 14]); G.shoot(a, 1, [2.5, 2.4, 1]); G.enter(a, 'b2'); G.walk(a, 6.5, 12.5); G.walk(b, 16.5, 17); for (const [x, z] of [[12, 18.5], [14, 16], [11.5, 16.5]]) { G.walk(b, x, z); for (const X of [1.6, 2.5, 3.4]) for (const y of [1.6, 2.5, 3.8]) if (G.shoot(b, 1, [X, y, 15]) && S.portals.r2.c[0] < 8) return 'from ' + G.at(b); } });
	coop('Round the corner', (G, a, b, S) => {
		G.walk(a, 1.5, 12.4); need(G.bank(a, 0, [6.5, 2.4, 15], [2, 19]), 'off the mirror'); need(G.shoot(a, 1, [14, 2.5, 1]), 'near wall'); need(G.enter(b, 'b2'), 'b in');
		G.walk(b, 12.5, 16); need(G.shoot(b, 0, [20, 6, 16]), 'over the ledge'); need(G.shoot(b, 1, [12.5, 2, 19]), 'mirror wall'); need(G.enter(b, 'r2'), 'b up'); G.run(.4); G.until(() => b.ground, 2); G.walk(b, 18.5, 16.5); need(S.on.purple, 'purple');
		G.walk(a, 9, 11.5); G.walk(a, 9, 16); G.walk(a, 6.5, 17.5); G.walk(b, 14, 16.5); G.walk(b, 12.5, 17.5);
	});
	never('Round the corner: needs the mirror', co('Round the corner'), 2, [0, 1], 12, 1, 17, null, { mirrors: 0 }); never('Round the corner: Red alone stays put', co('Round the corner'), 2, [1], 12, 1, 17); never('Round the corner: Blue alone cannot leave', co('Round the corner'), 2, [0], 6, 1, 17);
	CARE['Round the corner'] = [1.5, 4, 0];
	// == Leapfrog
	const leap = (G, a, b, S) => { // the crawl, in turns
		both(G, a, 7.5, 8, b, 9.5, 8, 3); a.in.crouch = b.in.crouch = true; G.run(.3); G.walk(a, 7.5, 11.5); need(S.on.green, 'one'); G.walk(b, 9.5, 15.5); need(S.on.purple, 'two'); G.walk(a, 7.5, 19.5, 7); need(S.on.green2, 'three'); G.walk(b, 9.5, 23.5, 7); need(S.on.purple2, 'four'); G.walk(a, 7.5, 27.6, 7); G.walk(b, 9.5, 27.6, 7); a.in.crouch = b.in.crouch = false; G.run(.3); need(a.p[2] > 27 && b.p[2] > 27, 'both through');
	};
	const lift = (G, a, b, S) => { G.walk(b, 11.5, 32.5); need(S.on.orange, 'the cage'); need(G.shoot(a, 1, [2, 2.4, 28.5]), 'a end'); G.walk(a, 4.5, 29.5); G.walk(a, 4.5, 30.8); need(G.grab(a, S.boxes[0]), 'lift'); };
	coop('Leapfrog', (G, a, b, S) => {
		need(G.shoot(a, 0, [6.5, 2.4, 1]), 'home a'); need(G.shoot(b, 0, [10.5, 2.4, 1]), 'home b'); leap(G, a, b, S);
		lift(G, a, b, S); G.walk(a, 4.5, 28.5, 2); G.face(a, [2, 2.4, 28.5]); G.run(.4); need(G.enter(a, 'b2'), 'a home'); need(a.hold, 'with the bomb'); set(G, a, 7.7, 5.9, [8.5, 7.5]); need(S.on.orange2, 'home button ' + S.boxes[0].p + ' ' + G.at(a)); need(G.shoot(b, 1, [15, 2.4, 29.5]), 'b end'); need(G.enter(b, 'r2'), 'b home'); both(G, a, 4.5, 4.5, b, 12, 4.5); both(G, a, 1.5, 4.5, b, 15.5, 4.5);
	});
	never('Leapfrog: nobody gets out without the bomb', co('Leapfrog'), 2, [0, 1], 1, 1, 4); never('Leapfrog: Blue cannot crawl through alone', co('Leapfrog'), 2, [0], 4, 1, 29);
	CARE.Leapfrog = [1.7, 4, 0];
	lose('crawling back is too slow, even in perfect turns', 'Leapfrog', (G, a, b, S) => {
		G.shoot(b, 0, [10.5, 2.4, 1]); leap(G, a, b, S); G.shoot(b, 1, [15, 2.4, 29.5]); lift(G, a, b, S); G.walk(b, 10, 28); b.in.crouch = true; G.walk(b, 9.5, 23.5); G.walk(a, 7.5, 28.5); duck(G, a, true); a.yaw = 0; a.pitch = 0; G.walk(a, 7.5, 19.5, 8); G.walk(b, 9.5, 15.5, 8); G.walk(a, 7.5, 11.5, 8); G.walk(a, 7.5, 7, 8); G.stop(a); G.put(a); a.in.crouch = false; G.until(() => { G.push(b, 9.5, b.p[2] > 8.2 ? 7.8 : 4.5); G.push(a, 1.5, 4.5); return S.blown; }, 12); if (!S.blown) return 'time enough: ' + S.bomb.left;
	});
	// == Light the fuse
	coop('Light the fuse', (G, a, b, S) => {
		need(G.shoot(b, 0, [10.5, 4, 1]), 'near wall'); G.walk(b, 9, 7.6); need(G.shoot(b, 1, [1, 4, 15.5]), 'far side'); need(G.enter(b, 'r1'), 'b over'); need(G.enter(a, 'r1'), 'a over'); need(!S.bomb.on, 'not lit yet');
		G.walk(a, 3, 15.5); need(G.shoot(a, 0, [20, 3.5, 4.5]), 'under the beam'); need(G.shoot(a, 1, [20, 7.5, 6.5]), 'across from the target'); G.run(.5); need(S.bomb.on, 'lit'); both(G, b, 10, 15.5, a, 11, 14.8); both(G, b, 9.8, 20, a, 11.2, 20); need(b.p[2] > 19 && a.p[2] > 19, 'both in');
		need(G.shoot(b, 0, [6.5, 9.8, 26]), 'over the ledge'); need(G.shoot(b, 1, [5, 4, 19]), 'inside wall'); G.walk(a, 15.5, 21.8); duck(G, a, true); G.walk(a, 15.5, 24.5); G.walk(a, 11.5, 24.5); need(S.on.purple, 'purple'); G.walk(b, 5, 20.4); need(G.enter(b, 'r2'), 'b up'); G.run(.3); G.walk(b, 12.5, 24.5); need(b.p[0] > 12, 'b behind the bars');
		G.walk(a, 15.5, 24.5); G.walk(a, 15.5, 22); duck(G, a, false); G.walk(a, 5, 20.4); need(G.enter(a, 'r2'), 'a up'); G.run(.3); G.walk(a, 8, 24.5); G.walk(a, 13.6, 23.6); G.walk(a, 15.5, 24.5); G.walk(b, 14, 23.6); G.walk(b, 18.5, 24.5);
	});
	CARE['Light the fuse'] = [1.5, 4, 12];	never('Light the fuse: needs the light', co('Light the fuse'), 2, [0, 1], 10, 3, 20); can('Light the fuse: one pair of portals takes both across', co('Light the fuse'), 2, [1], 10, 3, 15);
	never('Light the fuse: with the gate open, the exits still need the crawl', without(co('Light the fuse'), 'orange'), 2, [0, 1], 15, 7, 24); can('Light the fuse: with the gate open, portals reach the ledge', without(co('Light the fuse'), 'orange'), 2, [0, 1], 8, 7, 24);
	lose('one robot alone cannot hold its own bars', 'Light the fuse', (G, a, b, S) => { G.shoot(b, 0, [10.5, 4, 1]); G.walk(b, 9, 7.6); G.shoot(b, 1, [1, 4, 15.5]); G.enter(b, 'r1'); G.enter(a, 'r1'); G.walk(a, 3, 15.5); G.shoot(a, 0, [20, 3.5, 4.5]); G.shoot(a, 1, [20, 7.5, 6.5]); G.run(.5); G.walk(b, 10, 15.5); G.walk(b, 10, 20); G.shoot(b, 0, [6.5, 9.8, 26]); G.shoot(b, 1, [5, 4, 19]); G.walk(b, 15.5, 21.8); duck(G, b, true); G.walk(b, 15.5, 24.5); G.walk(b, 11.5, 24.5); G.walk(b, 15.5, 24.5); G.walk(b, 15.5, 22); duck(G, b, false); G.walk(b, 5, 20.4); G.enter(b, 'r2'); G.walk(b, 12.5, 24.5); if (b.p[0] > 10.6 && b.p[1] > 7) return 'through the bars'; });
	// == Simon says
	const how = (G, p, q, x, z, dark, what) => { duck(G, q, !dark); G.run(.4); G.walk(p, x, z, 5); need(Math.abs(p.p[2] - z) < .3, what + ' ' + G.at(p)); }; // p crawls on to z, and q stands in its own light or keeps under it
	coop('Simon says', (G, a, b, S) => {
		both(G, a, 5.5, 7, b, 9.5, 7); a.in.crouch = b.in.crouch = true; G.run(.3); both(G, a, 5.5, 10.5, b, 9.5, 10.5); how(G, b, a, 9.5, 14.5, true, 'Red, past the second'); duck(G, a, true); how(G, a, b, 5.5, 14.5, true, 'Blue, past the second'); duck(G, b, true);
		how(G, b, a, 9.5, 18.5, true, 'Red, past the third'); duck(G, a, true); how(G, a, b, 5.5, 18.5, true, 'Blue, past the third'); duck(G, b, true); both(G, a, 5.5, 21.8, b, 9.5, 21.8); a.in.crouch = b.in.crouch = false; both(G, a, 4.5, 23.5, b, 10.5, 23.5);
	});
	CARE['Simon says'] = [.5, 4, 0];
	lose('nobody can hold a friend\'s bars from where the ceiling is low', 'Simon says', (G, a, b, S) => { both(G, a, 5.5, 7, b, 9.5, 7); a.in.crouch = b.in.crouch = true; G.run(.3); both(G, a, 5.5, 10.5, b, 9.5, 10.5); b.in.crouch = false; G.run(.5); G.walk(a, 5.5, 14, 3); if (a.p[2] > 13) return 'Blue got past'; });
	lose('running ahead leaves the other one behind', 'Simon says', (G, a, b, S) => { both(G, a, 5.5, 7, b, 9.5, 7); a.in.crouch = b.in.crouch = true; G.run(.3); both(G, a, 5.5, 10.5, b, 9.5, 10.5); how(G, b, a, 9.5, 14.5, true, 'on'); how(G, b, a, 9.5, 18.5, true, 'on'); duck(G, a, true); how(G, b, a, 9.5, 21.8, false, 'out'); b.in.crouch = false; G.walk(a, 5.5, 14, 3); if (a.p[2] > 13) return 'Blue got past'; });
	// == There and back
	const over = (G, p, x, z, to) => { G.walk(p, x, z, 3); G.face(p, to); G.run(.6); G.put(p); G.run(3); }; // drop what you hold off a ledge
	CARE['There and back'] = [1.3, 4, 0];	coop('There and back', (G, a, b, S) => { const x = S.boxes[0];
		G.walk(b, 10.4, 10.3); need(G.shoot(b, 0, [4.5, 1, 6.6]), 'under Blue\'s ledge'); need(G.shoot(b, 1, [11.5, 13, 1]), 'the high wall'); need(G.grab(a, x), 'lift'); over(G, a, 4.5, 4.6, [4.5, 7.6, 6.6]); need(x.p[2] > 10 && x.p[1] > 8, 'over to Red ' + x.p);
		G.walk(b, x.p[0], x.p[2] - 1.6, 3); need(G.grab(b, x), 'Red takes it ' + x.p + G.at(b)); set(G, b, 11.8, 13.2, [10.5, 14.5], 8.4); need(S.on.green, 'one ' + x.p); G.walk(b, 13.5, 14.5); need(S.on.green2, 'both green');
		G.walk(a, 2.6, 6, 3); G.walk(a, 4.5, 9); G.walk(a, 4.5, 13); need(a.p[2] > 12, 'Blue through ' + G.at(a)); G.walk(a, 6.6, 14); need(G.shoot(a, 0, [16.4, 1, 13]), 'under Red\'s ledge'); need(G.shoot(a, 1, [4.5, 10, 12]), 'the wall over the bars');
		G.walk(b, 11.9, 13.2); need(G.grab(b, x), 'Red takes it again'); over(G, b, 14.6, 13, [16.6, 7.6, 13]); need(x.p[0] < 8 && x.p[2] > 11, 'and back to Blue ' + x.p);
		G.walk(a, x.p[0], x.p[2] - 1.6, 4); need(G.grab(a, x), 'Blue takes it ' + x.p + G.at(a)); set(G, a, 5.8, 20, [6.5, 21.5]); need(S.on.purple2, 'one ' + x.p); G.walk(b, 12, 13.6); G.walk(a, 2.5, 21.5); need(S.on.purple, 'both purple'); G.walk(b, 12.3, 15); G.walk(b, 12.5, 21.5); G.walk(a, 4.5, 25.5);
	});
	never('There and back: Blue needs both of Red\'s buttons', co('There and back'), 2, [0, 1], 4, 1, 20); never('There and back: Red needs both of Blue\'s', co('There and back'), 2, [0, 1], 12, 8, 20); never('There and back: with Blue\'s bars open, Red still waits', without(co('There and back'), 'green'), 2, [0, 1], 12, 8, 20);
	lose('one button is not enough', 'There and back', (G, a, b, S) => { G.walk(b, 13.5, 14.5); G.walk(a, 4.5, 6, 3); G.walk(a, 4.5, 13, 3); if (a.p[2] > 11) return 'Blue got through'; });
	lose('a bomb that does not fall far lands in the water', 'There and back', (G, a, b, S) => { const x = S.boxes[0]; G.walk(b, 10.4, 10.3); G.shoot(b, 0, [4.5, 1, 6.6]); G.shoot(b, 1, [11.5, 13, 1]); G.grab(a, x); G.walk(a, 2.6, 6.5, 3); set(G, a, 2.8, 6.6, [4.5, 6.6], .9); G.run(2); if (x.p[2] > 9 && x.p[0] > 8) return 'it got over to Red ' + x.p; if (!S.events.some(e => e.t === 'splash') && x.p[1] < 8) return 'it did not even fly ' + x.p; });
	// == Crossroads
	const cross = (G, a, S) => { // Blue takes the bomb to the island and stands it where the lights cross
		need(G.shoot(a, 0, [5.5, 10, 9.5]), 'ceiling'); need(G.shoot(a, 1, [2.5, 5, 4]), 'the wall on the bank'); G.walk(a, 7, 1.8); need(G.grab(a, S.boxes[0]), 'lift'); G.walk(a, 2.5, 2); G.face(a, [2.5, 4.4, 4]); G.run(.4); need(G.enter(a, 'b2'), 'a in'); G.until(() => a.ground, 3); set(G, a, 4.4, 8.4, [5.5, 9.5], 3.4); need(!S.on.orange, 'both dark ' + S.boxes[0].p);
	};
	const window = (G, b, first) => { G.walk(b, 14.5, 4.4); G.walk(b, 14.5, 7); G.walk(b, 14.7, 9.5); if (first) first(); G.walk(b, 13.5, 9.5, 2, true); G.until(() => b.ground, 2); G.walk(b, 11.5, 9.5, 2, true); G.until(() => b.ground, 2); need(b.p[1] > 5.5, 'at the window ' + G.at(b)); };
	coop('Crossroads', (G, a, b, S) => { const x = S.boxes[0];
		cross(G, a, S); G.walk(a, 5.5, 6.5, 2); G.run(.4); need(!S.on.orange, 'still dark'); window(G, b, () => need(G.shoot(b, 0, [11, 8.5, 10.5]), 'over here, above the window')); need(G.shoot(b, 1, [6.6, 3, 9.5]), 'under the bomb'); G.run(1.5); need(x.p[0] > 11, 'the bomb comes over ' + x.p + JSON.stringify(S.portals.r2.c));
		G.walk(b, x.p[0] - 1.4, x.p[2], 3); G.until(() => b.ground, 2); need(G.grab(b, x), 'b takes it ' + x.p + G.at(b)); set(G, b, 15.2, 11, [16.5, 12.5], 3.4); need(S.on.green, 'green ' + x.p); both(G, a, 9, 2, b, 14.5, 12.5); both(G, a, 13, 2, b, 14.5, 16.5); G.walk(a, 16.5, 2.5);
	});
	lose('the way out of the side room cannot be shot from the water', 'Crossroads', (G, a, b, S) => { for (const p of [a, b]) for (let x = 1.5; x < 10; x += 1) for (let z = 1.5; z < 17; z += 1) for (const y of [4, 5.5, 7]) { if (S.hard(S.cell(...[x, y, z].map(Math.floor)))) continue; p.p = [x, y, z]; p.v = [0, 0, 0]; for (const Y of [7.6, 8.5, 9.4]) for (const Z of [9.8, 10.5, 11.5]) if (G.shoot(p, 0, [11, Y, Z]) && S.portals[p.keys[0]].c[0] > 10.5) return 'from ' + G.at(p); } });
	never('Crossroads: needs both lights blocked', co('Crossroads'), 2, [0, 1], 15, 3, 9); never('Crossroads: Blue needs Red to let him out', co('Crossroads'), 2, [0, 1], 16, 3, 2, 0); can('Crossroads: Blue gets to the crossing', co('Crossroads'), 2, [0], 5, 3, 9);
	works('whoever falls through without the bomb gets home by the pool', 'Crossroads', (G, a) => { a.p = [14.5, 3.8, 10]; G.run(.3); G.walk(a, 15, 7.5, 3); G.walk(a, 16.8, 7.5, 3); G.run(1); need(a.p[0] < 9 && a.p[2] < 4, 'at ' + G.at(a)); });
	// == Spin cycle
	const spin = (G, a, b, S) => { // Red keeps Blue falling, and lets him out over the water
		need(G.shoot(b, 0, [3.5, 1, 4]), 'floor'); need(G.shoot(b, 1, [3.5, 15, 4]), 'ceiling'); G.until(() => { G.push(a, 3.5, 4); return a.v[1] < -8; }, 5); G.stop(a); G.walk(b, 9, 12); G.run(1); need(G.shoot(b, 1, [3.5, 6, 9]), 'hidden wall'); need(G.until(() => a.ground && a.p[2] > 21, 5), 'fly'); G.walk(a, 1.5, 23.5); need(S.on.purple, 'purple'); G.walk(b, 10.5, 21); G.walk(b, 10.5, 23.3); need(b.p[2] > 23, 'b through');
	};
	coop('Spin cycle', (G, a, b, S) => { const x = S.boxes[0];
		spin(G, a, b, S); G.walk(a, 5.4, 27.8); need(G.shoot(a, 0, [9.5, 1, 26.5]), 'Red\'s floor'); need(G.shoot(a, 1, [9.5, 15, 26.5]), 'Red\'s ceiling'); G.walk(a, 5, 26); G.walk(b, 10.5, 23.5); duck(G, b, true); G.walk(b, 11.4, 23.5); need(G.grab(b, x), 'lift'); G.walk(b, 9.8, 23.6); duck(G, b, false); need(b.hold, 'out of the hole'); G.walk(b, 9.5, 24.9); G.face(b, [9.5, 1.2, 26.5]); G.run(.5); G.put(b); need(G.until(() => x.v[1] < -20, 5), 'the bomb falls round and round ' + x.p); G.run(1.2);
		need(G.shoot(a, 1, [3.5, 6, 9]), 'the wall he came from'); need(G.until(() => x.ground && x.p[2] > 21, 5), 'the bomb flies ' + x.p); G.run(.8); G.walk(a, x.p[0], x.p[2] - 1.6, 3); need(G.grab(a, x), 'a takes it ' + x.p + G.at(a)); set(G, a, 4.2, 24.8, [5.5, 23.5], 3.4); need(S.on.green, 'green ' + x.p); both(G, a, 3, 27.5, b, 12.6, 25.6); both(G, a, 3, 27.9, b, 12.6, 28.4); both(G, a, 3, 28.2, b, 10.5, 28.5); both(G, a, 3.5, 31.5, b, 10.5, 31.5);
	});
	CARE['Spin cycle'] = [1.5, 6, 8];	lose('the bomb falls short without a few turns first', 'Spin cycle', (G, b, a, S) => { const x = S.boxes[0]; a.p = [3, 3.8, 26]; b.p = [10.5, 1.8, 23.5]; G.run(.3); G.walk(a, 5.4, 27.8); G.shoot(a, 0, [9.5, 1, 26.5]); G.shoot(a, 1, [3.5, 6, 9]); duck(G, b, true); G.walk(b, 11.4, 23.5); G.grab(b, x); G.walk(b, 9.8, 23.6); duck(G, b, false); G.walk(b, 9.5, 24.9); G.face(b, [9.5, 1.2, 26.5]); G.run(.5); S.events.length = 0; G.put(b); G.run(3); if (!S.events.some(e => e.t === 'pass' || e.t === 'splash')) return 'it never went in ' + x.p; if (x.p[2] > 21.5 && x.p[0] < 6) return 'it got over ' + x.p; });	never('Spin cycle: needs the speed', co('Spin cycle'), 2, [0, 1], 4, 3, 27); never('Spin cycle: the exits need the bomb', from(co('Spin cycle'), [3, 3, 25], [10, 1, 23]), 2, [0, 1], 3, 3, 31); never('Spin cycle: Red\'s too', from(co('Spin cycle'), [3, 3, 25], [10, 1, 23]), 2, [0, 1], 10, 1, 31);
	works('the pool takes Red home, should Blue fall in later on', 'Spin cycle', (G, a, b) => { b.p = [10.5, 1.8, 24]; G.run(.3); G.walk(b, 7.9, 23.9, 3); G.run(1); need(b.p[2] < 6, G.at(b)); });
	// == Pass the parcel
	const along = (G, p, ...way) => { for (const [x, z] of way) { p.yaw = Math.atan2(-(x - p.p[0]), -(z - p.p[2])); p.pitch = 0; G.walk(p, x, z, 5); } }; // a crawl, looking where you go, with the bomb in front
	coop('Pass the parcel', (G, a, b, S) => { const x = S.boxes[0];
		G.walk(b, 11.5, 5.5); need(S.on.green, 'the first bars'); G.walk(a, 3, 3.4); need(G.grab(a, x), 'lift'); G.walk(a, 2.5, 3.6); a.yaw = Math.PI; a.pitch = 0; G.run(.4); duck(G, a, true); along(G, a, [2.5, 7.5], [5.6, 7.5]); need(a.hold && a.p[0] > 5.4, 'past the first ' + G.at(a) + x.p);
		need(G.shoot(b, 0, [16, 2.5, 13.5]), 'far side'); need(G.shoot(b, 1, [11.5, 2.5, 1]), 'near wall'); need(G.enter(b, 'r2'), 'b over'); G.walk(b, 13.5, 13.5); need(S.on.purple, 'the second bars');
		along(G, a, [6.5, 7.5], [6.5, 10.5], [3.5, 10.5], [3.5, 13.8]); duck(G, a, false); need(a.hold && a.p[2] > 13, 'in the hall ' + G.at(a) + x.p);
		G.walk(a, 5, 14.5); G.throw(a, [8.5, 6.4, 14.5]); G.run(1.8); need(x.p[0] > 9, 'over to Red ' + x.p);
		both(G, a, 2.5, 14.5, b, 13.4, 14.6); need(S.on.green2, 'the third bars'); need(G.grab(b, x), 'b takes it ' + x.p + G.at(b)); G.walk(b, 14.5, 15.2); b.yaw = Math.PI; b.pitch = 0; G.run(.4); duck(G, b, true); along(G, b, [14.5, 19.5], [11.4, 19.5]); need(b.hold && b.p[0] < 11.6, 'past the third ' + G.at(b) + x.p);
		G.walk(a, 6.3, 13.6); need(G.shoot(a, 0, [1, 5.3, 19.4]), 'up on the roof'); need(G.shoot(a, 1, [5.5, 2.5, 17]), 'in the hall'); need(G.enter(a, 'b2'), 'a up'); G.walk(a, 5.5, 22.5); need(S.on.purple2, 'the last bars');
		along(G, b, [10.5, 19.5], [10.5, 22.5], [13.5, 22.5], [13.5, 25.6]); duck(G, b, false); need(b.hold, 'out with it'); set(G, b, 12.5, 25.8, [12.5, 27.5]); need(!S.on.orange, 'the bomb in the light ' + x.p); G.walk(a, 4.5, 25.8); both(G, a, 4.5, 28, b, 14.2, 27.5); both(G, a, 4.5, 32.2, b, 12.5, 29.2); G.walk(b, 12.5, 32.2);
	});
	CARE['Pass the parcel'] = [1.3, 4, 8];
	{ const P = co('Pass the parcel'); never('Pass the parcel: nobody gets through a crawl alone, Blue', P, 2, [0], 3, 1, 14); never('Pass the parcel: nor Red', without(P, 'purple'), 2, [1], 13, 1, 26); never('Pass the parcel: the exits need the light blocked', P, 2, [0, 1], 4, 1, 32); never('Pass the parcel: Red\'s too', P, 2, [0, 1], 12, 1, 32); }
	lose('whoever stands in the light cannot leave', 'Pass the parcel', (G, a, b, S) => { a.p = [4.5, 1.8, 26]; b.p = [12.5, 1.8, 26]; G.run(.2); G.walk(b, 12.5, 27.5); if (S.on.orange) return 'the light still shines'; G.walk(a, 4.5, 32.2); if (a.p[2] < 31) return 'Blue should get out'; G.walk(b, 12.5, 32.2, 3); if (b.p[2] > 30.8) return 'Red got out too'; });
	works('whoever drops down too soon gets back up', 'Pass the parcel', (G, a) => { a.p = [4, 1.8, 28.8]; G.run(.3); need(G.shoot(a, 0, [1, 6, 21]), 'the roof wall'); need(G.shoot(a, 1, [2.5, 2.5, 25]), 'the low wall'); need(G.enter(a, 'b2'), 'in'); G.run(.5); need(a.p[1] > 4.5, 'on the roof ' + G.at(a)); });
};
