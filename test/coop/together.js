// Chapter 1: rooms that were built again so that both robots have something to work out
module.exports = ({ coop, co, never, can, without, need, CARE }) => {
	coop('Open sesame', (G, a, b, S) => {
		G.walk(a, 3.5, 4.5); G.walk(b, 8.5, 8.5); need(G.walk(b, 8.5, 13), 'b through'); G.walk(b, 3.5, 14.5); G.walk(a, 8.5, 8.5); need(G.walk(a, 8.5, 13), 'a through');
		need(G.shoot(a, 0, [16, 8.6, 14]), 'balcony wall'); need(G.shoot(a, 1, [1, 2.5, 12.5]), 'low wall'); need(G.enter(a, 'b2'), 'a up'); G.until(() => a.ground, 3); G.walk(a, 14.5, 14.5); G.run(1); need(S.on.purple, 'purple on');
		G.walk(b, 8.5, 15); need(G.walk(b, 8.5, 21), 'b through 2'); G.walk(b, 11, 22); need(G.shoot(b, 0, [1, 8, 22.5]), 'over the other ledge'); need(G.shoot(b, 1, [16, 2.5, 22]), 'low wall there'); need(G.enter(b, 'r2'), 'b up'); G.run(1); G.walk(b, 2.5, 22.5); need(S.on.purple, 'held from the far side');
		G.walk(a, 11, 14.5, 3); G.run(.5); G.walk(a, 8.5, 16); need(G.walk(a, 8.5, 21), 'a through 2'); G.walk(a, 7.5, 24.5); G.walk(b, 6, 22.5, 2); G.walk(b, 11.5, 24.5); });
	never('Open sesame: past the first gate', co('Open sesame'), 2, [0, 1], 8, 1, 14);
	never('Open sesame: with the first gate open, the second is still shut', without(co('Open sesame'), 'green'), 2, [0, 1], 8, 1, 21);
	can('Open sesame: with the first gate open, the first ledge takes portals', without(co('Open sesame'), 'green'), 2, [0], 14, 5, 13);

	coop('A portal for a friend', (G, a, b, S) => {
		G.walk(a, 8.5, 18.5); need(G.shoot(a, 0, [15, 5, 17.2]), 'hidden wall'); G.walk(a, 8.5, 5); need(G.shoot(a, 1, [15, 5, 1]), 'the wall behind Red'); need(G.enter(b, 'b2'), 'b in'); G.run(.3);
		G.walk(b, 12.5, 16.5); need(G.shoot(b, 0, [12.5, 9.4, 22]), 'over the ledge'); G.walk(b, 12.5, 18); need(G.shoot(b, 1, [15, 5, 19]), 'the light wall'); need(G.enter(b, 'r2'), 'b up'); G.run(1); G.walk(b, 12.5, 20.5); need(S.on.purple, 'purple');
		G.walk(a, 6.5, 3.5); need(G.walk(a, 2.5, 3.5), 'a through'); G.walk(b, 14.5, 21.4, 3); G.walk(b, 17.8, 21.4, 3); G.walk(b, 18.5, 18.5); });
	never('A portal for a friend: Red alone stays put', co('A portal for a friend'), 2, [1], 12, 3, 18);
	never('A portal for a friend: Blue alone cannot leave', co('A portal for a friend'), 2, [0], 2, 3, 3);
	never('A portal for a friend: nobody opens the gate from Blue\'s side', co('A portal for a friend'), 2, [0, 1], 2, 3, 3);
	can('A portal for a friend: Red gets out with Blue\'s help', co('A portal for a friend'), 2, [0, 1], 12, 3, 18, 1);

	coop('Special delivery', (G, a, b, S) => {
		const x = S.boxes[0]; need(G.shoot(b, 0, [5, 1, 10]), 'blue floor'); G.walk(b, 18.5, 13.5); need(G.shoot(b, 1, [14, 6, 14]), 'shaft ceiling');
		G.walk(a, 8, 6); need(G.shoot(a, 0, [1, 7.4, 2.5]), 'over the ledge'); need(G.shoot(a, 1, [7.5, 2.5, 1]), 'near wall'); need(G.enter(a, 'b2'), 'a up'); G.until(() => a.ground, 3); G.walk(a, 2, 4); G.walk(a, 3.4, 2.6); need(G.grab(a, x) || (G.walk(a, 3, 4), G.grab(a, x)), 'grab ' + x.p + ' ' + G.at(a));
		G.walk(a, 4.6, 5); G.until(() => a.ground, 3); G.walk(a, 5, 8.4); G.face(a, [5, 1.6, 9.6]); G.run(.5); G.put(a); G.until(() => S.on.green, 4); need(S.on.green, 'box in the shaft ' + x.p);
		G.walk(b, 17.5, 15.5); need(G.walk(b, 17.5, 19), 'b through'); G.walk(b, 13.5, 20.5); need(S.on.purple, 'purple'); G.walk(a, 2, 9); G.walk(a, 2, 14.5); G.walk(a, 5.5, 15); need(G.walk(a, 5.5, 20.5), 'a through'); G.walk(b, 17.5, 20.5); });
	coop('All together now', (G, a, b, S) => {
		G.walk(a, 11, 8.5); need(G.shoot(a, 0, [4.5, 18, 2.5]), 'ceiling over the ledge'); need(G.shoot(a, 1, [6, 4, 4]), 'ledge front'); G.walk(a, 14.5, 6.5); G.walk(b, 11, 8.5); G.walk(b, 9, 8.5, 2); G.walk(b, 6, 8.5, 2); need(G.enter(b, 'b2') || G.walk(b, 6, 3, 2, true) || b.p[1] > 8, 'up'); G.run(1.4); need(b.p[1] > 11, 'on the ledge');
		need(G.shoot(b, 0, [4.5, 12.5, 1]), 'wall behind'); G.walk(b, 4.5, 4.2, 1.5); need(G.shoot(b, 1, [4.5, 2, 6]), 'floor under the trapdoor'); G.until(() => { G.push(b, 4.5, 6); return b.p[2] < 3; }, 4); G.stop(b); need(G.until(() => b.ground && b.p[2] > 14.5, 4), 'fly');
		need(G.shoot(b, 1, [3, 4.5, 4]), 'ledge front from over here'); G.walk(b, 2, 17, 4); G.walk(b, 2, 22.5, 4); need(G.shoot(b, 0, [8, 4, 21]), 'far side of the wall'); G.walk(a, 9.5, 8.6, 4); need(G.walk(a, 3, 8.4, 4), 'a round'); need(G.enter(a, 'r2') || a.p[2] > 20, 'a across'); G.run(.3);
		need(G.shoot(a, 0, [5.5, 5.5, 21]), 'a under the beam'); need(G.shoot(a, 1, [15.5, 7.5, 21]), 'a across from the target'); G.run(.6); need(S.receivers[0].lit, 'lit');
		G.walk(b, 10.5, 22); need(G.shoot(b, 0, [10.5, 10, 33]), 'ledge back wall'); need(G.shoot(b, 1, [10.5, 4, 21]), 'way in'); need(G.enter(b, 'r2'), 'b up'); G.walk(b, 11.5, 30.5); G.walk(a, 12, 23.5, 4); G.walk(a, 10.5, 23, 3); need(G.enter(a, 'r2'), 'a up'); G.walk(a, 9.5, 30.5); });
	never('Special delivery: needs the box', co('Special delivery'), 2, [0, 1], 17, 1, 20);

	coop('Peekaboo', (G, a, b, S) => {
		const peek = (p, near, far) => { need(G.shoot(p, 1, near), 'near wall'); G.walk(p, 8.5, 4.5, 3); need(G.until(() => p.p[1] > 9.4 && Math.abs(p.v[1]) < 2, 4), 'bounce'); need(G.shoot(p, 0, far), 'hidden wall'); G.walk(p, 10.5, 3.5); G.until(() => p.ground, 3); };
		G.walk(a, 2.5, 5.5); peek(b, [9.5, 4, 1], [9, 5, 25]); need(G.enter(b, 'r2'), 'b in'); G.walk(b, 9.5, 21); G.walk(b, 10.5, 19.5); need(S.on.green, 'the other shutter');
		peek(a, [5, 4, 1], [3.5, 5, 25]); need(G.enter(a, 'b2'), 'a in'); G.walk(a, 3.5, 21.5); G.walk(b, 8.5, 21.5); });
	CARE['Peekaboo'] = [1.3, 4, 12];
	never('Peekaboo: needs the bounce', co('Peekaboo'), 2, [0, 1], 8, 3, 21);
	never('Peekaboo: with the first shutter up it still needs the bounce', without(co('Peekaboo'), 'purple'), 2, [0, 1], 8, 3, 21);
	never('Peekaboo: Red alone cannot get Blue in', without(co('Peekaboo'), 'purple'), 2, [1], 3, 3, 21);
};
