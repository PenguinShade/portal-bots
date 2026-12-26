// The newer rooms of the bubbles chapter of the 1 Player rooms: how a robot gets through each one, and the plain ways that must not work.
module.exports = ({ PB, solo, so, never, can, also, without, from, lose, need, lure, CARE, LED }) => {
	const into = (G, p, S, x, z, s = 4) => { G.until(() => { G.push(p, x, z); return p.riding; }, s); G.stop(p); need(p.riding, 'in the bubbles ' + G.at(p)); };
	// == What goes up
	const up = (G, p, S) => { need(G.shoot(p, 0, [12, 2, 3.5]), 'where they end'); need(G.shoot(p, 1, [6.5, 1, 8]), 'floor'); into(G, p, S, 6.5, 8); need(G.until(() => p.p[1] > 12, 8), 'up ' + G.at(p)); G.run(.5); };
	solo('What goes up', (G, p, S) => { up(G, p, S); need(G.shoot(p, 0, [6.5, 12, 1]), 'the high wall'); G.until(() => p.ground && p.p[2] > 18, 5); need(p.p[2] > 18, 'over ' + G.at(p)); G.walk(p, 6.5, 26.5); });
	never('What goes up: nobody walks over', so('What goes up'), 6, 1, 26);
	lose('from the floor nobody can shoot the high wall', 'What goes up', (G, p) => { for (let x = 1.5; x < 12; x += 1.25) for (let z = 1.5; z < 11; z += 1.2) for (const y of [11.2, 12, 12.8]) { p.p = [x, 1.8, z]; p.v = [0, 0, 0]; G.run(.02); if (G.shoot(p, 0, [6.5, y, 1])) return 'from ' + [x, z, y]; } });
	// == Worth getting wet
	const getWet = (G, p, S) => { need(G.shoot(p, 0, [14, 2, 3.5]), 'where they end'); need(G.shoot(p, 1, [5.5, 2, 1]), 'behind you'); into(G, p, S, 5.5, 6.5); G.run(.1); need(G.until(() => p.p[2] > 28, 12), 'to the far end ' + G.at(p)); G.run(.4); need(G.shoot(p, 0, [14, 2, 19]), 'the wall next door'); G.until(() => p.p[2] < 7, 4); need(p.p[2] < 7, 'home'); need(G.enter(p, 'r'), 'through'); G.walk(p, 12.5, 22); G.walk(p, 12.5, 26.5); }; solo('Worth getting wet', getWet); LED["Worth getting wet"] = (G, p, S) => { lure(G, p, [13.4, 6.4], [10, 6.4]); getWet(G, p, S); };
	never('Worth getting wet: from the bank nobody sees the way', so('Worth getting wet'), 12, 1, 22);
	// == Mind your head
	const ways = (G, p) => { need(G.shoot(p, 0, [12, 4, 3.5]), 'where they end'); need(G.shoot(p, 1, [6.5, 4.5, 1]), 'behind you'); G.run(.3); };
	const duckAndRide = (G, p, S) => { const x = S.boxes[0]; ways(G, p); G.walk(p, 3.5, 5); need(G.grab(p, x), 'lift'); G.walk(p, 4.6, 5.4); G.face(p, [6.5, 4.4, 5.4]); G.run(.4); G.put(p); G.run(1.2); need(x.p[2] > 8, 'it floats ' + x.p); p.in.crouch = true; into(G, p, S, 6.5, 6); need(G.until(() => p.p[2] > 22, 14), 'over ' + G.at(p)); p.in.jump = true; G.run(.1); G.walk(p, 3.5, 23, 2); p.in.crouch = false; G.until(() => x.p[2] > 29, 6); G.run(.5); need(G.shoot(p, 1, [1, 7, 23.5]), 'take them away'); G.run(1.4); need(S.on.green, 'on the button ' + x.p); G.walk(p, 2.5, 28); G.walk(p, 2.5, 33.5); }; solo('Mind your head', duckAndRide); LED["Mind your head"] = (G, p, S) => { lure(G, p, [11.4, 1.6], [8, 1.6]); duckAndRide(G, p, S); };
	never('Mind your head: nobody walks over', so('Mind your head'), 2, 3, 23); never('Mind your head: the way out needs the bomb', so('Mind your head'), 2, 3, 33);
	lose('standing up you get stuck', 'Mind your head', (G, p, S) => { ways(G, p); into(G, p, S, 6.5, 6); G.run(8); return p.p[2] > 11.4 ? 'got to ' + G.at(p) : ''; });
};
