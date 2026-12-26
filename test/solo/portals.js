// The newer rooms of the first chapter of the 1 Player rooms: how a robot gets through each one, and the plain ways that must not work.
module.exports = ({ PB, solo, so, never, can, also, without, from, lose, need }) => {
	const fetch = (G, p, S) => { G.walk(p, 6.5, 4.6); G.until(() => { G.push(p, 6.5, p.p[1] < 2.2 && p.v[1] <= 0 ? 3.5 : 3.5); return p.v[1] > 5; }, 3); G.until(() => { G.push(p, p.p[1] > 4.6 ? 3.6 : 6.3, 3.5); return p.ground && p.p[1] > 4; }, 3); G.stop(p); need(p.p[1] > 4, 'up on the ledge ' + G.at(p)); need(G.grab(p, S.boxes[0]), 'the box'); G.run(.3); G.walk(p, 4, 6.4, 3); G.until(() => p.ground, 2); need(p.hold, 'still got it'); };
	solo('Lost and found', (G, p, S) => {
		need(S.gates[1].open > .9, 'the way out starts open'); fetch(G, p, S); G.walk(p, 4.5, 8.4); G.face(p, [4.5, 1.4, 10.5]); G.run(.5); G.put(p); G.run(.5); need(S.on.purple && !S.on.green, 'on purple ' + S.boxes[0].p);
		G.walk(p, 8.5, 10); G.walk(p, 8.5, 16.5); need(p.p[2] > 16, 'in'); G.walk(p, 4.5, 16.5); need(G.shoot(p, 0, [4.5, 1, 10.5]), 'under the box'); G.walk(p, 12.5, 16.5); need(G.shoot(p, 1, [13, 9, 9.5]), 'over the water'); G.run(3); need(S.on.green, 'home again ' + S.boxes[0].p); G.walk(p, 8.5, 17); G.walk(p, 8.5, 21.5);
	});
	never('Lost and found: the first gate needs the box', so('Lost and found'), 8, 1, 16); never('Lost and found: the box needs the bounce', so('Lost and found'), 3, 4, 2);
	lose('standing on the button is no use', 'Lost and found', (G, p, S) => { G.walk(p, 4.5, 10.5); need(S.on.purple, 'purple'); G.run(.5); G.walk(p, 5.2, 11.4); G.walk(p, 7.6, 16, 2); return p.p[2] > 14 ? 'got in' : ''; });
};
