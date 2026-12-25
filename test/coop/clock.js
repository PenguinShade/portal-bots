// The rooms with clock buttons: a play for each one, and the plain ways that must not work.
module.exports = ({ PB, DT, game, check, need, coop, co, never, can, also, without, from, lose, both, off, CARE, LED, reach }) => {
	const near = (S, p) => Math.hypot(p.p[0] - S.sweeper.p[0], p.p[2] - S.sweeper.p[2]);
	const up = (G, p, x, z, y) => { need(G.until(() => p.p[1] > y + .8, 5), 'popped up'); G.until(() => { G.push(p, x, z); return p.ground; }, 4); G.stop(p); need(p.p[1] > y, 'on top'); };
	coop('On three', (G, a, b, S) => {
		both(G, a, 3, 4.5, b, 24, 4.5); need(S.on.green && S.on.green2, 'both pressed'); both(G, a, 12.6, 8, b, 14.4, 8); both(G, a, 12.4, 12, b, 14.6, 12, 1.5); need(a.p[2] > 11 && b.p[2] > 11, 'both in');
		need(G.shoot(a, 0, [8, 2.5, 26]), 'far wall'); need(G.shoot(a, 1, [9, 2.5, 11]), 'near wall'); need(G.shoot(b, 0, [18, 2.5, 26]), 'far wall'); need(G.shoot(b, 1, [18, 2.5, 11]), 'near wall');
		need(G.enter(a, 'b2'), 'a over'); need(G.enter(b, 'r2'), 'b over'); both(G, a, 6.5, 23.5, b, 20.5, 23.5);
	});
	coop('Airlock', (G, a, b, S) => {
		G.walk(b, 3.5, 3.6); G.walk(a, 10.5, 7); need(G.walk(a, 10.5, 11), 'a in'); G.walk(a, 4, 11); need(G.shoot(a, 0, [1.8, 2.5, 1]), 'through the window'); G.walk(a, 11, 12); need(G.shoot(a, 1, [15.5, 2.5, 10]), 'the wall inside'); need(G.enter(b, 'b1'), 'b in'); need(G.until(() => S.gates[1].open > .9, 3), 'the inner bars');
		G.walk(b, 10.5, 12); G.walk(b, 10.5, 16); G.walk(a, 10.5, 12); G.walk(a, 10.5, 15.5); need(G.shoot(b, 0, [15.5, 2.5, 15]), 'the wall outside'); G.walk(b, 4.5, 18.5); G.walk(b, 4.5, 22); G.walk(b, 9.5, 22.4); G.walk(a, 16, 18.3); need(G.until(() => S.gates[3].open > .9, 2), 'the last bars'); need(G.shoot(b, 1, [9.5, 2.5, 35]), 'over the water');
		need(G.enter(a, 'r1'), 'a over'); G.walk(b, 5, 22); G.walk(b, 4.5, 18); G.walk(b, 14, 17); need(G.enter(b, 'r1'), 'b over'); both(G, a, 5.5, 33.5, b, 13.5, 33.5);
	});
	coop('Jack-in-the-box', (G, a, b, S) => {
		G.walk(a, 6, 6); G.walk(b, 13.5, 6.5); up(G, a, 5.8, 10, 8); G.walk(a, 5.5, 9); need(G.shoot(a, 0, [12, 4.5, 1]), 'near wall'); G.walk(a, 6.5, 12.6); need(G.shoot(a, 1, [16, 4.5, 13.5]), 'side wall'); need(G.enter(b, 'b1'), 'b over');
		G.walk(b, 12, 15); G.walk(a, 6.5, 12); G.walk(b, 12, 18); up(G, b, 14.3, 18.5, 8.5); need(G.shoot(b, 0, [2.5, 9.5, 10]), 'by the button'); need(G.shoot(b, 1, [0, 9.5, 20.5]), 'behind the wall'); need(G.enter(a, 'r1'), 'a over'); both(G, a, 4.5, 21.5, b, 13.5, 22.5);
	});
	coop('Mind the gap', (G, a, b, S) => {
		both(G, a, 3, 3, b, 20, 3); need(S.on.green && S.on.purple, 'both pressed'); both(G, a, 8.5, 6.6, b, 14.5, 6.6); both(G, a, 8.5, 14.6, b, 14.5, 14.6); need(a.p[2] > 14 && b.p[2] > 14 && a.p[1] > 3 && b.p[1] > 3, 'both over');
		G.walk(b, 14.5, 19); need(G.shoot(b, 0, [22, 4.5, 19.5]), 'low wall'); G.walk(b, 12.5, 15); need(G.shoot(b, 1, [22, 7.5, 15.5]), 'high wall'); need(G.enter(b, 'r1'), 'b up'); G.run(.3);
		G.walk(a, 7, 16.5); a.in.crouch = true; G.run(.3); need(G.walk(a, 3.3, 16.5, 4), 'in the tunnel'); need(G.grab(a, S.bomb.box), 'the bomb'); G.walk(b, 20.5, 15.8); need(G.walk(a, 7.4, 16.5, 4), 'and out'); a.in.crouch = false; G.run(.3); need(a.hold, 'still held'); G.walk(a, 7.7, 18.5); G.face(a, [9.5, 3, 18.5]); G.run(.4); G.put(a); G.run(.6); need(S.on.orange, 'the bomb is on the button: ' + S.bomb.box.p.map(v => v.toFixed(2)));
		need(S.on.green2, 'the friend is on the other'); G.walk(a, 8.5, 20); need(G.walk(a, 8.5, 27.6), 'a over'); need(a.p[1] > 3.5, 'dry'); G.walk(b, 17, 15.5); G.walk(b, 14.5, 20); G.walk(b, 14.5, 27.6); need(b.p[1] > 3.5, 'dry too'); both(G, a, 8.5, 29.5, b, 14.5, 29.5);
	});
	coop('Kick-start', (G, a, b, S) => {
		need(G.shoot(a, 0, [1, 2.5, 9.5]), 'at the light'); need(G.shoot(a, 1, [4.5, 2.5, 1]), 'in line with the door'); need(G.shoot(b, 0, [18, 2.5, 6.5]), 'at the light'); need(G.shoot(b, 1, [14.5, 2.5, 1]), 'in line with the door'); G.run(.3); need(!S.on.orange && !S.on.purple, 'nothing yet');
		both(G, a, 6, 3.5, b, 13, 3.5); a.in.crouch = b.in.crouch = true; both(G, a, 3.2, 3.5, b, 16, 3.5); G.walk(a, 2.5, 5.5); G.run(1.5); need(S.on.orange && S.on.purple, 'both lights hold their doors'); G.walk(b, 16.5, 5);
		both(G, a, 2.5, 11.5, b, 16.5, 11.5); both(G, a, 4.5, 12, b, 14.5, 12); both(G, a, 4.5, 15, b, 14.5, 15); both(G, a, 6.5, 15, b, 12.5, 15); a.in.crouch = b.in.crouch = false; need(S.on.orange && S.on.purple, 'still lit'); both(G, a, 9.1, 18, b, 9.9, 18); both(G, a, 9.1, 28, b, 9.9, 28); both(G, a, 7.5, 28.5, b, 11.5, 28.5);
	});
	const foot = (G, a, b, S) => {
		G.walk(a, 10.5, 8); G.walk(b, 19.2, 4.5); need(G.walk(a, 10.5, 9.5, 2), 'foot in the door'); G.walk(b, 10.8, 7.5); need(G.walk(b, 10.8, 12), 'b through'); G.walk(a, 10.5, 12);
		G.walk(b, 9, 15); need(G.shoot(b, 0, [20, 2.5, 18.5]), 'at the light'); need(G.shoot(b, 1, [4.5, 2.5, 11]), 'in line with the door');
		G.walk(a, 12, 12.5); a.in.crouch = true; G.run(.3); need(G.walk(a, 16.6, 12.5, 4), 'in'); need(G.grab(a, S.bomb.box), 'the bomb'); G.walk(b, 5.6, 15); G.walk(b, 1.7, 11.7); need(G.walk(a, 12, 12.5, 4), 'out'); a.in.crouch = false; G.run(.3); need(a.hold, 'still held'); G.walk(a, 10.2, 12.5); G.walk(a, 10.4, 20.4); G.face(a, [8, 1, 22]); G.run(.4); need(S.on.orange && S.on.orange2, 'both pressed'); G.walk(b, 1.7, 14); G.walk(a, 8, 20.9); G.face(a, [8.4, 1, 22.6]); G.run(.3); G.put(a); G.run(3); need(S.gates[1].open > .9, 'the bomb holds the door: ' + S.bomb.box.p.map(v => v.toFixed(2))); need(S.on.purple, 'and the light goes through');
		both(G, a, 6.4, 21, b, 2.5, 20); G.walk(a, 6.4, 23.9); G.walk(b, 6, 21); G.walk(b, 6.2, 23.9); both(G, a, 17, 23.9, b, 16.8, 23.9); both(G, a, 17, 32, b, 16.8, 32); both(G, a, 8.5, 32.5, b, 12.5, 32.5);
	};
	coop('Foot in the door', foot);
	const turns = hop => (G, a, b, S) => {
		G.walk(b, 12.5, 7); G.walk(a, 5.5, 3.5); G.run(.6); G.walk(b, 12.5, 10.5); need(b.p[2] > 9, 'b through'); G.walk(b, 12.6, 11.5); G.walk(a, 5.8, 5); G.walk(a, 4, 6, 3); b.in.crouch = true; G.run(.3); G.walk(b, 10, 11.5, 4); up(G, a, 4.5, 10.5, 8); G.walk(b, 12.8, 11.5, 4); b.in.crouch = false;
		G.walk(a, 6.5, 12.5); need(G.bank(a, 0, [13.8, 4.5, 18], [2, 24]), 'off the mirror'); need(G.shoot(a, 1, [16, 4.5, 12.5]), 'side wall'); G.walk(b, 12.5, 13.8); G.walk(b, 9.5, 13.8); need(G.shoot(b, 0, [4.5, 1, 14.6]), 'floor under the ledge'); G.walk(b, 13, 12.5); need(G.enter(b, 'b2'), 'b across'); G.walk(b, 10, 21); need(G.shoot(b, 1, [4, 7.5, 19]), 'hidden wall');
		if (hop) { G.walk(a, 6.6, 8.8); G.walk(a, 1.5, 8.6, 3, true); need(G.until(() => near(S, a) < 1.7, 20), 'the Sweeper came'); G.walk(a, 5, 8.6, 2); } G.walk(a, 4.5, 11.5); S.events.length = 0; G.until(() => { G.push(a, 4.5, 14.6); return S.events.some(e => e.t === 'pass'); }, 4); G.stop(a); need(G.until(() => a.ground && a.p[2] > 26, 4), 'fly'); G.walk(a, 4.5, 31.5); G.walk(b, 11.5, 21.5);
	};
	coop('Your turn, my turn', turns());
	coop('Countdown', (G, a, b, S) => {
		need(G.shoot(a, 0, [1, 8.5, 7.5]), 'at the light'); G.walk(a, 4, 8.5); need(G.shoot(a, 1, [5.5, 4.5, 29]), 'at the far end'); need(G.shoot(b, 0, [20, 8.5, 3.5]), 'at the light'); G.walk(b, 17.2, 8.5); need(G.shoot(b, 1, [15.5, 4.5, 29]), 'at the far end'); G.run(.3); need(S.on.orange && S.on.purple, 'both bridges'); need(!S.bomb.on, 'not lit yet');
		both(G, a, 3, 3, b, 18, 3); need(S.on.green && S.on.green2 && S.bomb.on, 'lit'); both(G, a, 7.5, 9, b, 13.5, 9); both(G, a, 7.5, 13, b, 13.5, 13, 1.5); need(a.p[2] > 11 && b.p[2] > 11, 'both in'); a.in.crouch = b.in.crouch = true; both(G, a, 5.5, 15.5, b, 15.5, 15.5); both(G, a, 5.5, 24, b, 15.5, 24); need(a.p[1] > 3.3 && b.p[1] > 3.3 && a.p[2] > 23, 'over the bridges'); a.in.crouch = b.in.crouch = false;
		G.walk(a, 5, 27); G.walk(b, 18, 25.5); up(G, a, 5, 30.5, 8); G.walk(b, 16, 27); G.walk(a, 8.2, 30.5); up(G, b, 16, 30.5, 8); both(G, a, 5.5, 33.5, b, 15.5, 33.5);
	});

	/* ---------- with the Sweeper about ---------- */
	LED['Kick-start'] = (G, a, b, S) => { // Blue kicks both lights on with Red, lets the Sweeper come close by the button, hops over it and crawls off
		need(G.shoot(a, 0, [1, 2.5, 9.5]) && G.shoot(a, 1, [4.5, 2.5, 1]) && G.shoot(b, 0, [18, 2.5, 6.5]) && G.shoot(b, 1, [14.5, 2.5, 1]), 'four portals'); both(G, a, 6, 3.5, b, 13, 3.5); a.in.crouch = b.in.crouch = true; both(G, a, 3.2, 3.5, b, 16, 3.5); G.walk(b, 16.5, 5); G.walk(a, 2.5, 3.5); a.in.crouch = false; G.run(1); need(S.on.orange && S.on.purple, 'both lit');
		both(G, a, 2.5, 2.5, b, 16.5, 11.5); need(G.until(() => near(S, a) < 1.5, 25), 'the Sweeper came'); a.in.jump = true; G.walk(a, 2.5, 7.4, 3); a.in.crouch = true; G.run(.2); G.walk(a, 2.5, 11.5); both(G, a, 4.5, 12, b, 14.5, 12); both(G, a, 4.5, 15, b, 14.5, 15); both(G, a, 6.5, 15, b, 12.5, 15); a.in.crouch = b.in.crouch = false; both(G, a, 9.1, 18, b, 9.9, 18); both(G, a, 9.1, 28, b, 9.9, 28); both(G, a, 7.5, 28.5, b, 11.5, 28.5);
	};
	LED['Your turn, my turn'] = turns(true); // the Sweeper comes up the ledge, and Blue leads it into the corner before the fall
	LED['Foot in the door'] = foot; // quick enough, they shut the Sweeper out behind the first door

	/* ---------- no way round ---------- */
	const stay = (def, ...at) => from(def, ...at), hall = 'Foot in the door';
	never('On three: the gate is shut', co('On three'), 2, [0, 1], 12, 1, 12);
	lose('one robot alone cannot press both buttons', 'On three', (G, a, b, S) => { G.walk(a, 3.4, 4.5); G.walk(a, 23.6, 4.5, 8); G.run(.1); return S.on.green && S.on.green2 ? 'both down' : ''; });
	lose('with one button down the gate stays shut', 'On three', (G, a, b, S) => { G.walk(b, 14.5, 7.5); G.walk(a, 2.6, 4.5); G.run(.5); G.walk(b, 14.5, 12, 1.5); return b.p[2] > 9 ? 'through' : ''; });
	never('Airlock: nobody opens the first bars for themselves', co('Airlock'), 2, [0, 1], 9, 1, 15);
	never('Airlock: Red alone stays in', stay(co('Airlock'), [9, 1, 15]), 2, [1], 9, 1, 3);
	never('Airlock: the far end is out of reach while the lock is at rest', stay(co('Airlock'), [9, 1, 16], [9, 1, 18]), 2, [0, 1], 5, 1, 33);
	can('Airlock: with the last bars open, one robot takes both over', stay(without(co('Airlock'), 'purple'), [9, 1, 16], [9, 1, 22]), 2, [1], 5, 1, 33);
	lose('running from the button into the lock is too slow', 'Airlock', (G, a, b, S) => { a.p = [16, 1.8, 18.3]; b.p = [16, 1.8, 16]; G.run(.3); G.walk(a, 4.5, 18.6); G.walk(a, 4.5, 22, 1); return a.p[2] > 20 && S.gates[3].open > .3 ? 'inside while it counts' : ''; });
	never('Jack-in-the-box: Blue needs the bounce', co('Jack-in-the-box'), 2, [0, 1], 4, 8, 12);
	never('Jack-in-the-box: Red needs Blue up there', co('Jack-in-the-box'), 2, [0, 1], 12, 3, 13);
	can('Jack-in-the-box: from the ledge, Blue gets Red across', stay(co('Jack-in-the-box'), [5, 8, 11]), 2, [0, 1], 12, 3, 13, 1);
	never('Jack-in-the-box: Red needs the jar', stay(co('Jack-in-the-box'), [5, 8, 11], [12, 3, 13]), 2, [0, 1], 13, 9, 22);
	never('Jack-in-the-box: and Blue needs Red up there', stay(co('Jack-in-the-box'), [5, 8, 11], [12, 3, 13]), 2, [0, 1], 4, 8, 21);
	never('Mind the gap: no way over the first water', co('Mind the gap'), 2, [0, 1], 8, 3, 15); never('Mind the gap: for Red neither', co('Mind the gap'), 2, [0, 1], 14, 3, 15);
	never('Mind the gap: no way over the second', stay(co('Mind the gap'), [8, 3, 15], [14, 3, 15]), 2, [0, 1], 8, 3, 29); never('Mind the gap: for Red neither', stay(co('Mind the gap'), [8, 3, 15], [14, 3, 15]), 2, [0, 1], 14, 3, 29);
	never('Mind the gap: Red\'s ledge needs portals', stay(co('Mind the gap'), [8, 3, 15], [14, 3, 15]), 2, [0], 20, 6, 15);
	lose('a running jump does not cross the second water', 'Mind the gap', (G, a, b, S) => { a.p = [8.5, 3.8, 16]; G.run(.1); G.run(3, () => { if (a.p[2] > 20.9 && a.ground) a.in.jump = true; G.push(a, 8.5, 28); return a.p[2] > 27.5; }); return a.p[2] > 26.5 ? 'over' : ''; });
	for (const lag of [0, .2, .4, .6]) lose(`leaving the last two buttons and jumping is not enough, ${lag} s apart`, 'Mind the gap', (G, a, b, S) => { a.p = [9, 3.8, 18.9]; b.p = [19.9, 6.8, 16]; G.run(.4); const wet = [0, 0], t0 = S.time; G.run(5, () => { for (const e of S.events) if (e.t === 'splash') wet[e.i] = 1; S.events.length = 0; const go = (p, x) => { if (wet[p.i]) return G.stop(p); G.push(p, p === b && p.p[2] < 20.3 ? 15.5 : x, p === b && p.p[2] < 20.3 ? 20.8 : 40); if (p.ground && p.p[2] > 21.8 && p.p[2] < 26) p.in.jump = true; }; if (S.time - t0 >= lag) go(a, 9); go(b, 15.5); return a.p[2] > 27 && b.p[2] > 27; }); return a.p[2] > 27 && b.p[2] > 27 ? 'both over' : ''; });
	never('Kick-start: the doors are shut', co('Kick-start'), 2, [0, 1], 4, 1, 15); never('Kick-start: Red\'s too', co('Kick-start'), 2, [0, 1], 14, 1, 15);
	lose('press and run is too slow', 'Kick-start', (G, a, b, S) => { both(G, a, 3.2, 4.1, b, 15.8, 4.1); both(G, a, 4.5, 12.3, b, 14.5, 12.3, 3); both(G, a, 4.5, 15, b, 14.5, 15, 1); return a.p[2] > 14 || b.p[2] > 14 ? 'in' : ''; });
	lose('one light and a friend in the doorway is not enough', 'Kick-start', (G, a, b, S) => { need(G.shoot(a, 0, [1, 2.5, 9.5]) && G.shoot(a, 1, [4.5, 2.5, 1]), 'two portals'); G.walk(a, 2.5, 5.5); G.walk(a, 2.5, 3.6); G.walk(b, 16.2, 3.6); G.run(1); G.walk(b, 14.5, 11); G.walk(b, 14.5, 15.5); G.walk(b, 9.5, 18); G.walk(b, 9.5, 20.5); G.walk(b, 9.5, 28, 3); a.in.crouch = true; G.walk(a, 2.5, 11.5); G.walk(a, 4.5, 12); G.walk(a, 4.5, 15); G.walk(a, 6.5, 15); a.in.crouch = false; G.walk(a, 9, 18); G.walk(a, 9, 28, 4); return a.p[2] > 26.5 ? 'both over' : ''; });
	lose('walking through upright puts the light out', 'Kick-start', (G, a, b, S) => { G.shoot(a, 0, [1, 2.5, 9.5]); G.shoot(a, 1, [4.5, 2.5, 1]); G.walk(b, 16.2, 3.5); G.run(.6); if (!S.on.orange) return 'never lit'; G.walk(b, 13, 3); G.run(1.5); if (!S.on.orange) return 'went out by itself'; G.walk(a, 2.5, 11.5); G.walk(a, 4.5, 12); G.walk(a, 4.5, 15, 2); G.walk(a, 6.5, 15, 2); G.run(.5); return S.on.orange ? 'still lit' : ''; });
	never('Foot in the door: the first door is shut', co(hall), 2, [0, 1], 10, 1, 12);
	lose('running from the button to the door is too slow', hall, (G, a, b, S) => { G.walk(b, 18.8, 4.8); G.run(.3); G.walk(b, 11, 8.4); G.walk(b, 11, 12, 1); return b.p[2] > 9.5 ? 'in' : ''; });
	const inside = def => stay(def, [8, 1, 14], [10, 1, 14]);
	never('Foot in the door: the second door is shut', inside(co(hall)), 2, [0, 1], 6, 1, 23); never('Foot in the door: the water needs the bridge', inside(without(co(hall), 'orange')), 2, [0, 1], 8, 1, 32);
	const lit = (G, a, b, S) => { a.p = [8, 1.8, 15]; b.p = [9, 1.8, 15]; G.run(.2); need(G.shoot(b, 0, [20, 2.5, 18.5]), 'at the light'); need(G.shoot(b, 1, [4.5, 2.5, 11]), 'in line'); G.walk(a, 10, 20.2); G.walk(b, 5.6, 15); G.walk(b, 1.7, 11.7); G.run(.3); need(S.on.orange && S.on.orange2, 'both pressed'); };
	lose('with a robot as the foot, that robot stays behind', hall, (G, a, b, S) => { lit(G, a, b, S); G.walk(a, 7.8, 21.2); G.walk(a, 7.8, 22.5, 1); G.walk(b, 1.7, 14); G.walk(b, 3, 20); G.walk(b, 6.2, 21); G.walk(b, 6.2, 23.9); G.walk(b, 17, 23.9); G.walk(b, 17, 32); if (b.p[2] < 30) return 'the friend did not get over: ' + G.at(b); G.walk(a, 8, 23.9); G.walk(a, 17, 23.9, 3); G.walk(a, 17, 32, 3); return a.p[2] > 31 ? 'over' : ''; });
	lose('and press and run is too slow', hall, (G, a, b, S) => { lit(G, a, b, S); G.walk(a, 8.6, 21.2); G.walk(a, 8.6, 23.7, 1); G.run(4, () => { if (a.p[2] > 27 && a.ground) a.in.jump = true; G.push(a, 16.4, a.p[0] < 15.8 ? 23.8 : 32); }); return a.p[2] > 31 ? 'over' : ''; });
	lose('one robot alone cannot press both of the last buttons', hall, (G, a, b, S) => { a.p = [10, 1.8, 20]; G.run(.3); G.walk(a, 2.2, 12.2); G.run(.1); return S.on.orange && S.on.orange2 ? 'both down' : ''; });
	const turn = co('Your turn, my turn');
	never('Your turn, my turn: Blue needs the bounce', turn, 2, [0, 1], 4, 8, 10); never('Your turn, my turn: Red needs the dark', turn, 2, [0, 1], 12, 3, 10); never('Your turn, my turn: the exits are out of reach', turn, 2, [0, 1], 4, 3, 31);
	never('Your turn, my turn: past the dark gate, Red still needs Blue\'s mirror', stay(turn, null, [12, 3, 10]), 2, [0, 1], 11, 3, 21); can('Your turn, my turn: from the ledge, Blue gets Red across', stay(turn, [4, 8, 10], [12, 3, 10]), 2, [0, 1], 11, 3, 21, 1); never('Your turn, my turn: from the ledge, Blue still needs the fall', stay(turn, [4, 8, 10], [12, 3, 10]), 2, [0, 1], 4, 3, 31);
	const last = co('Countdown'), over = def => stay(def, [5, 3, 24], [15, 3, 24]);
	never('Countdown: the doors are shut', last, 2, [0, 1], 7, 3, 13); never('Countdown: with the doors open, the water still needs a bridge', without(last, 'green'), 2, [0, 1], 5, 3, 24); never('Countdown: Red\'s too', without(last, 'green'), 2, [0, 1], 15, 3, 24);
	never('Countdown: the last step needs the bounce', over(last), 2, [0, 1], 5, 8, 33); never('Countdown: Red\'s too', over(last), 2, [0, 1], 15, 8, 33); never('Countdown: with Blue up there, Red still needs a push', stay(last, [5, 8, 31], [15, 3, 24]), 2, [0, 1], 15, 8, 33);
	lose('standing up on the bridge makes it go away', 'Countdown', (G, a, b, S) => { G.shoot(a, 0, [1, 8.5, 7.5]); G.walk(a, 4, 8.5); G.shoot(a, 1, [5.5, 4.5, 29]); G.run(.3); if (!S.on.purple) return 'never lit'; a.p = [7.5, 3.8, 15]; G.walk(a, 5.5, 15.8); G.walk(a, 5.5, 24, 3); return a.p[2] > 22.5 ? 'over' : ''; });
	lose('and a jump over it is too short', 'Countdown', (G, a, b, S) => { G.shoot(a, 0, [1, 8.5, 7.5]); G.walk(a, 4, 8.5); G.shoot(a, 1, [5.5, 4.5, 29]); G.run(.3); a.p = [5.5, 3.8, 12]; G.run(4, () => { if (a.p[2] > 16.9 && a.ground) a.in.jump = true; G.push(a, 5.5, 26); return a.p[2] > 24; }); return a.p[2] > 22.5 ? 'over' : ''; });
};
