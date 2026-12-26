// The newer rooms of the second chapter of the 1 Player rooms: how a robot gets through each one, and the plain ways that must not work.
module.exports = ({ PB, solo, so, never, can, also, without, from, lose, need }) => {
	const light = (G, p) => { G.walk(p, 12.5, 7.5); need(G.shoot(p, 0, [16, 3.5, 5.5]), 'the light'); need(G.shoot(p, 1, [16, 3.5, 9.5]), 'across from the target'); G.run(.4); };
	solo('Doorstop', (G, p, S) => {
		need(G.shoot(p, 0, [2.5, 5.5, 1]), 'over the ledge'); G.walk(p, 8.5, 5.5); need(G.shoot(p, 1, [10.5, 2, 1]), 'near wall'); need(G.enter(p, 'r'), 'up'); G.run(.6); need(G.grab(p, S.boxes[0]) || (G.walk(p, 1.6, 1.6), G.grab(p, S.boxes[0])), 'the box'); G.walk(p, 5.5, 3, 3); G.until(() => p.ground, 2); need(p.hold, 'with the box');
		G.walk(p, 8.5, 9.4); G.face(p, [8.5, 1.4, 12.5]); G.run(.3); G.put(p); G.run(.3); light(G, p); need(S.on.orange, 'the first target'); G.walk(p, 8.5, 9); need(G.grab(p, S.boxes[0]), 'again'); G.walk(p, 8.5, 10.9); G.face(p, [8.5, 1.4, 12.6]); G.run(.5); G.put(p); G.run(.3);
		G.walk(p, 7.4, 7); need(G.shoot(p, 1, [8.5, 3.5, 1]), 'the wall behind you'); G.run(.4); need(S.on.purple && !S.on.orange, 'the second target, box at ' + S.boxes[0].p); G.walk(p, 7.4, 11); G.walk(p, 7.4, 14); G.walk(p, 13.5, 18); G.walk(p, 13.5, 23.5);
	});
	never('Doorstop: needs the light', so('Doorstop'), 8, 1, 16); never('Doorstop: with the first gate open, the second still needs it', without(so('Doorstop'), 'orange'), 13, 1, 23);
	lose('with nothing in the doorway the gate shuts and cuts the light', 'Doorstop', (G, p, S) => { light(G, p); G.walk(p, 8.5, 10); G.walk(p, 9.4, 12.4); need(G.shoot(p, 1, [8.5, 3.5, 1]), 'from the doorway'); G.run(.4); need(S.on.purple, 'while you stand there'); G.walk(p, 13.5, 20, 3); G.walk(p, 13.5, 23.5, 2); return S.on.purple ? 'still lit' : ''; });
	// == There and back
	const zig = (G, p) => { G.walk(p, 1.5, 3.4); need(G.bank(p, 0, [14, 4.5, 12], [2, 12], [2, 8]), 'zigzag'); G.walk(p, 4.5, 3.2); need(G.shoot(p, 1, [4.4, 4, 1]), 'near wall'); need(G.enter(p, 'r'), 'walk in'); G.walk(p, 13, 11); };
	solo('There and back', (G, p, S) => { zig(G, p); need(!S.on.orange, 'dark'); G.walk(p, 13.2, 11.5); need(G.bank(p, 1, [2.7, 6.5, 1], [2, 8], [2, 12]), 'zigzag back ' + G.at(p)); G.run(.5); need(S.on.orange, 'the light comes along'); G.walk(p, 13.4, 9.5); G.walk(p, 18.5, 9.5); });
	never('There and back: one mirror is not enough', so('There and back'), 14, 3, 9, null, { mirrors: 1 }); never('There and back: the way out needs the light', so('There and back'), 18, 3, 9);
};
