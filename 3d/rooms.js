// Rooms for Portal Bots 3D. Every number is a block. x goes right, y goes up, z goes away from the start.
// A robot jumps 1.1 m up and about 4.5 m across, so 5 m of water or a 2 m step needs a portal.
(function (root) {
'use strict';
const { WHITE, DARK, GLASS, WATER, AIR, MIRROR, HOLE } = typeof module !== 'undefined' && module.exports ? require('./sim.js') : root.PB;
const FWD = 180; // looking along +z

const SOLO = [
	{ name: 'Two portals', hint: 'Shoot one portal at the light wall across the water and one at the light wall behind you. Then walk in.', size: [11, 10, 22], build(b) {
		b.fill(1, 1, 1, 9, 2, 20, DARK).fill(1, 2, 8, 9, 2, 14, AIR).fill(1, 1, 8, 9, 1, 14, WATER);
		b.fill(1, 3, 0, 9, 7, 0, WHITE).fill(1, 3, 21, 9, 7, 21, WHITE);
		b.start(5, 3, 4, FWD).exit(5, 3, 17);
		b.star(2, 3, 2).star(8, 3, 6).star(2, 3, 19);
	} },
	{ name: 'Look up', hint: 'Portals stick to ceilings too. Anything light will do.', size: [13, 14, 20], build(b) {
		b.fill(1, 1, 12, 11, 6, 18, DARK).fill(2, 13, 12, 10, 13, 18, WHITE).fill(2, 1, 0, 10, 5, 0, WHITE);
		b.start(6, 1, 5, FWD).exit(6, 7, 16);
		b.star(1, 1, 1).star(11, 1, 11).star(2, 7, 13);
	} },
	{ name: 'Big jump', hint: 'Speed going in is speed coming out. One portal on the floor far below, one on the wall behind you. Step off.', size: [11, 20, 25], build(b) {
		b.fill(1, 1, 1, 9, 9, 4, DARK).fill(1, 0, 5, 9, 0, 10, WHITE).fill(1, 0, 11, 9, 0, 14, WATER).fill(1, 1, 15, 9, 2, 23, DARK);
		b.fill(1, 10, 0, 9, 13, 0, WHITE).fill(1, 19, 1, 9, 19, 4, WHITE);
		b.start(5, 10, 2, FWD).exit(5, 3, 20);
		b.star(1, 10, 1).star(9, 1, 9).star(1, 3, 22);
	} },
	{ name: 'Heavy box', hint: 'The gate stays open only while something is on the button. There is a box up on the ledge.', size: [15, 12, 21], build(b) {
		b.fill(1, 1, 14, 13, 10, 14, DARK).fill(6, 1, 14, 8, 3, 14, AIR).gate(6, 1, 14, 8, 3, 14, 'green', 2);
		b.fill(10, 1, 4, 13, 4, 9, DARK).fill(14, 5, 4, 14, 9, 9, WHITE).fill(1, 1, 0, 9, 5, 0, WHITE);
		b.button(3, 1, 7, 'green').box(12, 5, 6);
		b.start(5, 1, 4, FWD).exit(7, 1, 18);
		b.star(10, 5, 9).star(1, 1, 13).star(12, 1, 17);
	} },
	{ name: 'Light the way', hint: 'Light goes through portals. The target wants a beam pointing straight at it. The dashed marks show the two spots.', size: [15, 11, 22], build(b) {
		b.fill(14, 1, 2, 14, 8, 13, WHITE).emitter(0, 3, 4, [1, 0, 0]).receiver(0, 6, 11, [1, 0, 0], 'orange').mark([14, 3.5, 4.5], [-1, 0, 0], 'light').mark([14, 6.5, 11.5], [-1, 0, 0], 'target');
		b.fill(1, 1, 15, 13, 9, 15, DARK).fill(6, 1, 15, 8, 3, 15, AIR).gate(6, 1, 15, 8, 3, 15, 'orange', 2);
		b.start(5, 1, 8, FWD).exit(7, 1, 19);
		b.star(1, 1, 1).star(13, 1, 14).star(1, 1, 18);
	} },
	{ name: 'Boing', hint: 'The light wall is hiding behind the high one. You can only see it from the top of a bounce.', size: [11, 16, 24], build(b) {
		b.fill(1, 1, 1, 9, 2, 22, DARK).fill(1, 2, 8, 9, 2, 15, AIR).fill(1, 1, 8, 9, 1, 15, WATER);
		b.fill(1, 3, 16, 9, 5, 16, DARK).fill(1, 3, 23, 9, 5, 23, WHITE).fill(1, 3, 0, 9, 6, 0, WHITE);
		b.pad(5, 3, 4, 14).start(2, 3, 2, FWD).exit(5, 3, 19);
		b.star(5, 8, 4).star(9, 3, 1).star(1, 3, 21);
	} },
	{ name: 'Faster and faster', hint: 'A floor portal under a ceiling portal never stops. When you are fast enough, shoot the ceiling one again, at the high light wall.', size: [13, 15, 34], build(b) {
		b.fill(1, 1, 1, 11, 2, 32, DARK).fill(1, 2, 11, 11, 2, 20, AIR).fill(1, 1, 11, 11, 1, 20, WATER);
		b.fill(4, 2, 5, 8, 2, 8, WHITE).fill(4, 14, 5, 8, 14, 8, WHITE).fill(2, 9, 0, 10, 13, 0, WHITE);
		b.start(2, 3, 3, FWD).exit(6, 3, 29);
		b.star(6, 9, 6).star(11, 3, 9).star(1, 3, 23);
	} },
	{ name: 'One thing after another', hint: 'Fall far to fly over the water. Bring the box back: the wall behind the pillar can help. The box uncovers a light, the light opens a gate, and the pad reaches it.', size: [19, 17, 22], build(b) {
		b.fill(1, 1, 1, 17, 2, 20, DARK).fill(1, 2, 9, 17, 2, 13, AIR).fill(1, 1, 9, 17, 1, 13, WATER);
		b.fill(1, 3, 1, 8, 10, 3, DARK).fill(2, 3, 3, 7, 6, 3, WHITE).fill(1, 11, 0, 8, 14, 0, WHITE).fill(1, 16, 1, 8, 16, 3, WHITE); // the tall ledge
		b.fill(2, 2, 4, 7, 2, 7, WHITE);
		b.fill(3, 3, 15, 7, 7, 15, DARK).fill(3, 3, 16, 7, 7, 16, WHITE).box(12, 3, 17); // over the water
		b.button(10, 3, 5, 'green').emitter(0, 4, 6, [1, 0, 0]).gate(1, 3, 5, 1, 5, 7, 'green', 0).receiver(0, 8, 6, [1, 0, 0], 'orange').fill(18, 3, 4, 18, 10, 8, WHITE);
		b.fill(11, 3, 1, 17, 7, 3, DARK).fill(11, 8, 1, 11, 11, 3, DARK).fill(11, 12, 1, 17, 12, 3, DARK).fill(12, 8, 3, 13, 11, 3, DARK).fill(17, 8, 3, 17, 11, 3, DARK).gate(14, 8, 3, 16, 11, 3, 'orange', 2);
		b.pad(15, 3, 5, 14.6);
		b.start(12, 3, 7, 90).exit(15, 8, 1);
		b.star(1, 11, 2).star(17, 3, 20).star(5, 3, 18);
	} },
	{ name: 'Bank shot', hint: 'A shot bounces off a mirror. What you see in the middle of the mirror is what you hit. If you see yourself there, don\'t shoot.', size: [15, 12, 20], build(b) {
		b.fill(1, 1, 1, 13, 2, 18, DARK).fill(1, 2, 8, 6, 2, 13, AIR).fill(1, 1, 8, 6, 1, 13, WATER);
		b.fill(7, 3, 1, 13, 10, 13, DARK).fill(8, 3, 13, 10, 6, 13, WHITE).fill(5, 3, 19, 9, 6, 19, MIRROR); // the light wall round the corner, and the mirror that shows it
		b.fill(1, 3, 0, 6, 6, 0, WHITE).fill(0, 3, 2, 0, 6, 5, WHITE).fill(2, 11, 2, 5, 11, 5, WHITE);
		b.fill(11, 3, 14, 13, 6, 18, DARK).fill(14, 7, 14, 14, 10, 18, WHITE);
		b.start(4, 3, 3, FWD).exit(12, 7, 16);
		b.star(1, 3, 1).star(1, 3, 17).star(12, 7, 14);
	} },
	{ name: 'In the way', hint: 'These gates open when the light doesn\'t reach its target. You can stand in the light and shoot from there.', size: [15, 9, 21], build(b) {
		b.fill(1, 1, 13, 13, 7, 13, DARK).fill(6, 1, 13, 8, 3, 13, AIR).gate(6, 1, 13, 8, 3, 13, 'orange', 2, true);
		b.emitter(0, 1, 9, [1, 0, 0]).receiver(14, 1, 9, [-1, 0, 0], 'orange').box(11, 1, 17);
		b.fill(1, 1, 1, 4, 7, 4, DARK).fill(1, 1, 1, 4, 3, 3, AIR).gate(4, 1, 1, 4, 3, 3, 'orange', 0, true);
		b.fill(6, 1, 0, 11, 4, 0, WHITE).fill(14, 1, 2, 14, 4, 6, WHITE).fill(1, 1, 20, 3, 4, 20, WHITE);
		b.start(8, 1, 4, FWD).exit(2, 1, 2);
		b.star(1, 1, 12).star(13, 1, 1).star(12, 1, 19);
	} },
	{ name: 'Peek under', ducks: true, hint: 'Get down low by the little window and look up.', size: [13, 11, 23], build(b) {
		b.fill(1, 1, 9, 11, 9, 9, DARK).fill(2, 1, 9, 6, 1, 9, GLASS).fill(1, 3, 20, 7, 6, 20, WHITE).fill(1, 1, 21, 11, 9, 21, DARK);
		b.fill(8, 1, 10, 8, 9, 20, DARK).fill(8, 1, 18, 8, 1, 18, AIR).fill(9, 1, 10, 11, 1, 16, WATER).fill(9, 2, 10, 11, 9, 10, WHITE);
		b.fill(1, 1, 0, 11, 4, 0, WHITE).fill(12, 1, 2, 12, 4, 7, WHITE);
		b.start(9, 1, 4, FWD).exit(10, 1, 19);
		b.star(11, 1, 1).star(1, 1, 8).star(1, 1, 12);
	} },
	{ name: 'Air mail', hint: 'The button is in a glass case that faces the wrong way. A box can go where a portal goes.', size: [17, 10, 22], build(b) {
		b.fill(1, 1, 1, 15, 2, 7, DARK).fill(1, 1, 8, 15, 1, 20, WATER);
		b.fill(7, 1, 11, 10, 8, 14, DARK).fill(8, 3, 12, 9, 6, 13, AIR).fill(8, 3, 14, 9, 6, 14, GLASS).fill(8, 3, 11, 9, 6, 11, WHITE).fill(7, 1, 10, 10, 8, 10, DARK).button(8.5, 3, 12.5, 'green');
		b.fill(3, 3, 21, 10, 6, 21, MIRROR).fill(1, 3, 0, 9, 6, 0, WHITE).fill(0, 3, 1, 0, 6, 6, WHITE).box(9, 3, 2);
		b.fill(12, 3, 1, 12, 8, 7, DARK).fill(12, 3, 3, 12, 5, 5, AIR).gate(12, 3, 3, 12, 5, 5, 'green', 0);
		b.start(6, 3, 4, FWD).exit(14, 3, 4);
		b.star(1, 3, 7).star(11, 3, 7).star(14, 3, 1);
	} },
	{ name: 'Superbounce', hint: 'The higher you start, the faster you leave. Bounce first, then come down in the portal. A high way out carries you further.', size: [13, 15, 19], build(b) {
		b.fill(1, 1, 1, 11, 2, 17, DARK).fill(1, 2, 7, 11, 2, 11, AIR).fill(1, 1, 7, 11, 1, 11, WATER);
		b.fill(9, 2, 2, 11, 2, 5, WHITE).pad(6, 3, 3, 15).fill(2, 3, 0, 4, 11, 0, WHITE).fill(12, 3, 2, 12, 6, 5, WHITE);
		b.start(3, 3, 4, FWD).exit(9, 3, 15);
		b.star(6, 8, 3).star(11, 3, 6).star(1, 3, 17);
	} },
	{ name: 'Zigzag', hint: 'Two mirrors, one after the other. Move about until you see the light wall in the picture inside the picture.', size: [17, 9, 13], build(b) {
		b.fill(1, 1, 1, 5, 2, 3, DARK).fill(1, 1, 4, 5, 1, 11, WATER).fill(6, 1, 1, 15, 7, 7, DARK).fill(6, 1, 8, 11, 1, 11, WATER).fill(12, 1, 8, 15, 2, 11, DARK);
		b.fill(5, 3, 12, 9, 6, 12, MIRROR).fill(8, 3, 7, 11, 6, 7, MIRROR).fill(12, 3, 12, 14, 6, 12, WHITE).fill(1, 3, 0, 5, 6, 0, WHITE).fill(0, 3, 1, 0, 6, 3, WHITE);
		b.start(4, 3, 2, FWD).exit(14, 3, 9);
		b.star(1, 3, 1).star(5, 3, 3).star(12, 3, 8);
	} },
	{ name: 'Step by step', hint: 'Your first ledge isn\'t high enough for the long jump. Use it to get to a higher one.', size: [28, 23, 16], build(b) {
		b.fill(1, 1, 1, 7, 6, 3, DARK).fill(1, 0, 4, 7, 0, 9, WHITE).fill(1, 1, 10, 7, 11, 14, DARK).fill(1, 15, 0, 7, 18, 0, WHITE).fill(0, 8, 4, 0, 10, 9, WHITE);
		b.fill(8, 1, 1, 26, 21, 3, DARK).fill(8, 1, 10, 26, 21, 14, DARK).fill(8, 1, 4, 14, 1, 9, WATER).fill(15, 1, 4, 26, 3, 9, DARK);
		b.start(4, 7, 2, 215).exit(24, 4, 6);
		b.star(1, 7, 1).star(7, 12, 14).star(18, 4, 9);
	} },
	{ name: 'Good throw', throws: true, hint: 'The two portal buttons throw what you carry. Aim up a little, along the light.', size: [15, 11, 21], build(b) {
		b.fill(1, 1, 1, 13, 2, 8, DARK).fill(1, 1, 9, 13, 1, 15, WATER).fill(1, 1, 16, 13, 1, 19, DARK).emitter(6, 2, 20, [0, 0, -1]).receiver(6, 2, 8, [0, 0, 1], 'orange');
		b.fill(1, 3, 1, 3, 6, 3, DARK).fill(0, 7, 1, 0, 9, 4, WHITE).fill(5, 3, 0, 9, 6, 0, WHITE).box(2, 7, 2).fill(14, 3, 6, 14, 6, 8, WHITE);
		b.fill(10, 3, 1, 13, 9, 4, DARK).fill(10, 3, 1, 13, 5, 3, AIR).gate(10, 3, 1, 10, 5, 3, 'orange', 0, true);
		b.start(6, 3, 5, FWD).exit(12, 3, 2);
		b.star(1, 7, 1).star(13, 3, 5).star(1, 3, 8);
	} },
	{ name: 'Up and over', hint: 'The mirror is on the ceiling. It shows you the floor behind the wall. Come up out of that floor fast enough and you reach the ledge.', size: [15, 23, 24], build(b) {
		b.fill(1, 1, 1, 5, 7, 3, DARK).fill(0, 9, 1, 0, 13, 4, WHITE).fill(7, 1, 0, 13, 4, 0, WHITE).fill(1, 0, 4, 5, 0, 9, WHITE);
		b.fill(1, 1, 12, 13, 6, 12, DARK).fill(2, 22, 4, 12, 22, 16, MIRROR).fill(1, 0, 13, 9, 0, 16, WHITE).fill(1, 1, 17, 13, 5, 22, DARK);
		b.start(11, 1, 7, 125).exit(7, 6, 20);
		b.star(1, 8, 1).star(13, 1, 11).star(12, 6, 18);
	} },
	{ name: 'The whole lot', ducks: true, hint: 'Mirror, box, light, a crawl, a bounce and a long flight. Take them one at a time.', size: [23, 16, 22], build(b) {
		b.fill(1, 1, 1, 21, 2, 20, DARK).fill(1, 2, 9, 21, 2, 13, AIR).fill(1, 1, 9, 21, 1, 13, WATER).fill(1, 3, 0, 6, 6, 0, WHITE);
		b.fill(1, 3, 14, 7, 14, 14, DARK).fill(1, 4, 14, 3, 6, 14, GLASS).fill(7, 3, 14, 7, 14, 20, DARK).fill(4, 3, 15, 6, 6, 15, WHITE).fill(1, 3, 21, 6, 6, 21, MIRROR).box(3, 3, 18); // the box room
		b.emitter(0, 3, 7, [1, 0, 0]).fill(11, 3, 1, 11, 14, 8, DARK).receiver(11, 3, 7, [-1, 0, 0], 'orange').fill(11, 3, 1, 11, 3, 2, AIR).gate(11, 3, 1, 11, 3, 2, 'orange', 0, true);
		b.fill(12, 3, 8, 21, 6, 8, DARK).pad(14, 3, 4, 17).fill(17, 2, 2, 20, 2, 5, WHITE).fill(13, 9, 0, 16, 12, 0, WHITE).fill(22, 3, 2, 22, 6, 5, WHITE); // the pad room
		b.start(5, 3, 3, FWD).exit(14, 3, 18);
		b.star(10, 3, 1).star(1, 3, 20).star(14, 9, 4);
	} },
	{ name: 'Mind the button', ducks: true, hint: 'That button opens the last gate, but it starts the bomb too. Get your way out ready before you press it. The crawl takes too long.', size: [19, 15, 24], build(b) {
		b.fill(13, 1, 1, 17, 8, 5, DARK).fill(18, 9, 1, 18, 13, 5, WHITE).button(15, 9, 2, 'green').box(4, 1, 6).bomb(9, 1, 6, 12, 'green');
		b.fill(1, 1, 9, 17, 13, 14, DARK).fill(2, 1, 9, 2, 1, 10, AIR).fill(2, 1, 10, 16, 1, 10, AIR).fill(16, 1, 11, 16, 1, 12, AIR).fill(2, 1, 12, 16, 1, 12, AIR).fill(2, 1, 12, 2, 1, 14, AIR); // the crawl: there, back, and out the far side
		b.fill(1, 1, 0, 9, 4, 0, WHITE).fill(0, 1, 2, 0, 4, 7, WHITE).fill(0, 1, 15, 0, 4, 18, WHITE).fill(5, 1, 14, 11, 4, 14, WHITE);
		b.fill(1, 1, 19, 17, 13, 19, DARK).fill(14, 1, 19, 16, 3, 19, AIR).gate(14, 1, 19, 16, 3, 19, 'green', 2);
		b.start(6, 1, 3, FWD).exit(15, 1, 21);
		b.star(17, 9, 5).star(11, 1, 1).star(9, 1, 12);
	} },
	{ name: 'Heavy and ticking', hint: 'The bomb is the only heavy thing here, and you need it in two places. It starts when you lift it, so look round first.', size: [19, 11, 24], build(b) {
		b.fill(6, 1, 1, 6, 9, 6, DARK).button(3, 1, 2, 'green').bomb(15, 1, 3, 60, 'grab');
		b.fill(1, 1, 10, 17, 9, 11, DARK).fill(13, 1, 10, 15, 3, 11, AIR).gate(13, 1, 10, 15, 3, 10, 'green', 2).fill(3, 1, 11, 11, 4, 11, WHITE); // the far side of this wall takes portals
		b.fill(0, 1, 1, 0, 4, 8, WHITE).fill(8, 1, 0, 16, 4, 0, WHITE).fill(18, 1, 2, 18, 4, 8, WHITE);
		b.emitter(0, 1, 15, [1, 0, 0]).receiver(18, 1, 15, [-1, 0, 0], 'orange');
		b.fill(1, 1, 20, 17, 9, 20, DARK).fill(2, 1, 20, 4, 3, 20, AIR).gate(2, 1, 20, 4, 3, 20, 'orange', 2, true);
		b.start(8, 1, 2, 240).exit(3, 1, 22);
		b.star(1, 1, 9).star(17, 1, 13).star(9, 1, 18);
	} },
	// 21 to 24: the clock button
	{ name: 'Tick tock', teach: 'clock', hint: 'You can\'t run that far in three seconds. Have a short cut ready before you step on it.', size: [11, 8, 33], build(b) {
		b.fill(1, 1, 27, 9, 6, 27, DARK).fill(1, 1, 27, 4, 5, 27, WHITE).fill(6, 1, 27, 8, 3, 27, AIR).gate(6, 1, 27, 8, 3, 27, 'green', 2).fill(1, 1, 0, 9, 5, 0, WHITE);
		b.button(5, 1, 6, 'green', 3).start(5, 1, 3, FWD).exit(7, 1, 30);
		b.star(1, 1, 1).star(9, 1, 16).star(2, 1, 30);
	} },
	{ name: 'Two clocks', hint: 'Both have to be ticking when you get to the gate. Which is the slow part?', size: [33, 8, 16], build(b) {
		b.fill(1, 1, 11, 31, 6, 11, DARK).fill(15, 1, 11, 17, 3, 11, AIR).gate(15, 1, 11, 17, 3, 11, ['green', 'green2'], 2);
		b.fill(1, 1, 0, 6, 5, 0, WHITE).fill(26, 1, 0, 31, 5, 0, WHITE).button(3, 1, 4, 'green', 5).button(29, 1, 4, 'green2', 5);
		b.start(16, 1, 4, FWD).exit(16, 1, 13);
		b.star(1, 1, 9).star(31, 1, 9).star(16, 1, 1);
	} },
	{ name: 'Shutter', hint: 'The only light wall over there is behind the bars. The clock gives you time for one thing. So do two things, one at a time.', size: [15, 9, 25], build(b) {
		b.fill(1, 0, 9, 13, 0, 15, WATER).fill(1, 1, 23, 13, 7, 23, DARK).fill(5, 1, 23, 9, 4, 23, AIR).fill(5, 1, 24, 9, 4, 24, WHITE).gate(5, 1, 23, 9, 4, 23, 'green', 2);
		b.fill(4, 1, 1, 4, 7, 6, DARK).fill(1, 1, 0, 3, 5, 0, WHITE).fill(5, 1, 0, 13, 5, 0, WHITE).button(2, 1, 4, 'green', 4.5);
		b.start(8, 1, 4, FWD).exit(3, 1, 20);
		b.star(13, 1, 1).star(1, 1, 1).star(12, 1, 21);
	} },
	{ name: 'On the fly', hint: 'Press it, fall, and fly through the bars before they shut. Where you come down matters.', size: [13, 20, 27], build(b) {
		b.fill(1, 1, 1, 11, 9, 4, DARK).fill(1, 0, 5, 11, 0, 10, WHITE).fill(1, 0, 11, 11, 0, 14, WATER).fill(1, 1, 15, 11, 2, 25, DARK).gate(1, 3, 15, 11, 18, 15, 'green', 2);
		b.fill(1, 10, 0, 11, 13, 0, WHITE).fill(1, 19, 1, 11, 19, 4, WHITE).button(1, 10, 2, 'green', 3.3);
		b.start(8, 10, 2, FWD).exit(9, 3, 22);
		b.star(11, 10, 1).star(11, 1, 6).star(1, 3, 24);
	} },
	// 25 to 28: bubbles
	{ name: 'Bubble ride', teach: 'bubbles', hint: 'Bubbles go in one portal and come out of the other, just as you do.', size: [13, 9, 26], build(b) {
		b.fill(1, 0, 9, 11, 0, 18, WATER).vent(0, 2, 5, [1, 0, 0]).fill(12, 1, 3, 12, 4, 7, WHITE).fill(1, 1, 0, 11, 4, 0, WHITE);
		b.start(6, 1, 2, FWD).exit(4, 1, 22);
		b.star(1, 1, 1).star(8, 2, 13).star(11, 1, 24);
	} },
	{ name: 'Going up', hint: 'Bubbles from the floor go up. From up there you can send them somewhere else.', size: [13, 17, 34], build(b) {
		b.vent(0, 2, 4, [1, 0, 0]).fill(12, 1, 2, 12, 4, 6, WHITE).fill(1, 0, 7, 11, 0, 9, WHITE).fill(1, 1, 10, 11, 7, 15, DARK).fill(1, 0, 16, 11, 0, 26, WATER).fill(1, 1, 27, 11, 7, 32, DARK).fill(3, 8, 0, 9, 11, 0, WHITE).fill(1, 7, 1, 11, 7, 5, DARK); // the shelf hides the high wall from the floor
		b.start(6, 1, 2, FWD).exit(3, 8, 30);
		b.star(1, 1, 9).star(11, 8, 14).star(6, 9, 21);
	} },
	{ name: 'Catch the wave', hint: 'The bubbles only blow while the clock is ticking. You run faster than they float.', size: [15, 9, 31], build(b) {
		b.fill(1, 1, 3, 2, 5, 7, DARK).fill(1, 1, 4, 2, 4, 6, AIR).vent(0, 2, 5, [1, 0, 0]).gate(2, 1, 4, 2, 4, 6, 'green', 0).fill(14, 1, 3, 14, 4, 7, WHITE).fill(4, 1, 0, 12, 4, 0, WHITE);
		b.fill(1, 0, 15, 13, 0, 22, WATER).button(8, 1, 3, 'green', 5.4);
		b.start(11, 1, 9, 45).exit(3, 1, 27);
		b.star(1, 1, 13).star(8, 2, 18).star(12, 1, 29);
	} },
	{ name: 'Let go', hint: 'A box floats too. When it hangs right over the place you want it, take the bubbles away.', size: [19, 12, 20], build(b) {
		b.vent(0, 2, 4, [1, 0, 0]).fill(18, 1, 2, 18, 4, 6, WHITE).fill(2, 1, 0, 16, 9, 0, WHITE).fill(1, 0, 9, 17, 0, 14, WATER).box(5, 1, 7).mark([9.5, 8, 1], [0, 0, 1], 'light');
		b.fill(8, 1, 17, 10, 6, 18, GLASS).fill(9, 1, 18, 9, 6, 18, AIR).fill(9, 1, 17, 9, 2, 17, AIR).gate(9, 1, 17, 9, 2, 17, 'green', 2).button(9, 1, 18, 'green');
		b.fill(12, 1, 15, 17, 10, 15, DARK).fill(12, 1, 15, 12, 10, 18, DARK).fill(12, 1, 16, 12, 3, 17, AIR).gate(12, 1, 16, 12, 3, 17, 'green', 0);
		b.start(4, 1, 2, FWD).exit(15, 1, 17);
		b.star(17, 1, 8).star(1, 1, 18).star(9, 7, 13);
	} },
	// 29 to 32: the moon button
	{ name: 'Small step', teach: 'moon', hint: 'You can\'t hold the button down and be somewhere else. Something else can.', size: [13, 10, 21], build(b) {
		b.fill(1, 1, 13, 11, 3, 19, DARK).button(3, 1, 5, 'moon').box(9, 1, 5);
		b.start(6, 1, 2, FWD).exit(6, 4, 17);
		b.star(1, 1, 11).star(11, 4, 14).star(6, 5, 9);
	} },
	{ name: 'Giant leap', hint: 'The one with the clock is only good for a quick hop. What could make it last?', size: [13, 13, 38], build(b) {
		b.fill(1, 0, 20, 11, 0, 30, WATER).fill(9, 1, 1, 11, 3, 5, DARK).box(10, 4, 3).button(3, 1, 3, 'moon', 3).button(6, 1, 15, 'moon');
		b.start(6, 1, 8, FWD).exit(6, 1, 34);
		b.star(1, 1, 18).star(10, 4, 1).star(6, 4, 25);
	} },
	{ name: 'Forget something?', hint: 'You need the box down there to get up here. And then you need it up here.', size: [13, 15, 27], build(b) {
		b.fill(1, 1, 0, 11, 4, 0, WHITE).fill(1, 1, 11, 11, 3, 13, DARK).fill(1, 1, 14, 11, 6, 25, DARK).fill(1, 7, 15, 4, 10, 15, DARK).fill(1, 7, 16, 4, 10, 16, WHITE);
		b.button(6, 1, 4, 'moon').box(9, 1, 6).fill(1, 7, 20, 11, 13, 20, DARK).fill(5, 7, 20, 7, 9, 20, AIR).gate(5, 7, 20, 7, 9, 20, 'green', 2).button(9, 7, 17, 'green');
		b.start(3, 1, 7, FWD).exit(6, 7, 23);
		b.star(1, 1, 9).star(11, 4, 12).star(11, 7, 24);
	} },
	{ name: 'Moon shot', throws: true, hint: 'Light things fly far. The bubbles over there blow straight down, and they catch what comes near.', size: [19, 15, 32], build(b) {
		b.fill(12, 1, 1, 12, 13, 30, DARK).fill(13, 1, 10, 17, 13, 30, DARK).fill(1, 0, 10, 11, 0, 24, WATER).vent(6, 14, 27, [0, -1, 0]).button(6, 1, 27, 'green');
		b.fill(9, 1, 1, 11, 3, 3, DARK).box(10, 4, 2).button(5, 1, 7, 'moon', 3).fill(12, 1, 5, 12, 3, 7, AIR).gate(12, 1, 5, 12, 3, 7, 'green', 0);
		b.start(2, 1, 3, FWD).exit(15, 1, 6);
		b.star(1, 1, 9).star(9, 4, 1).star(16, 1, 2);
	} },
	// 33 to 36: the wind-up mouse
	{ name: 'Mouse hole', teach: 'mouse', hint: 'You don\'t fit through that hole. Somebody does, if you point it the right way.', size: [13, 8, 18], build(b) {
		b.fill(1, 1, 9, 11, 6, 9, DARK).fill(2, 2, 9, 4, 3, 9, GLASS).fill(3, 1, 9, 3, 1, 9, HOLE).fill(8, 1, 9, 10, 3, 9, AIR).gate(8, 1, 9, 10, 3, 9, 'green', 2).fill(6, 1, 10, 6, 6, 16, GLASS);
		b.button(3, 1, 13, 'green', 5).mouse(6, 1, 5, 270).start(6, 1, 2, FWD).exit(9, 1, 14);
		b.star(1, 1, 7).star(11, 1, 1).star(11, 1, 16);
	} },
	{ name: 'In line', hint: 'The mouse comes out of a portal and keeps going straight. So what matters is where on the wall you put it.', size: [17, 9, 20], build(b) {
		b.fill(1, 1, 9, 15, 7, 9, GLASS).fill(6, 1, 10, 6, 7, 18, GLASS).fill(6, 1, 13, 6, 1, 13, HOLE).button(3, 1, 13, 'green', 5).fill(16, 1, 10, 16, 4, 18, WHITE).fill(0, 1, 1, 0, 4, 7, WHITE);
		b.fill(11, 1, 1, 11, 7, 8, DARK).fill(11, 1, 3, 11, 3, 5, AIR).gate(11, 1, 3, 11, 3, 5, 'green', 0).mouse(8, 1, 6, 0);
		b.start(5, 1, 2, FWD).exit(14, 1, 4);
		b.star(1, 1, 8).star(8, 1, 17).star(14, 1, 7);
	} },
	{ name: 'Shut the door', hint: 'It always comes back out. Unless it can\'t.', size: [15, 11, 34], build(b) {
		b.fill(5, 1, 1, 9, 5, 2, DARK).fill(6, 1, 1, 8, 4, 2, AIR).vent(7, 2, 0, [0, 0, 1]).gate(6, 1, 2, 8, 4, 2, 'green', 2).fill(1, 0, 10, 13, 0, 25, WATER);
		b.fill(11, 1, 3, 13, 3, 9, DARK).fill(11, 2, 5, 11, 2, 7, GLASS).fill(12, 1, 6, 12, 2, 6, AIR).fill(11, 1, 6, 11, 1, 6, HOLE).button(12, 1, 6, 'green', 1.6).mouse(4, 1, 4, 180);
		b.fill(1, 1, 7, 3, 4, 9, DARK).box(2, 5, 8).fill(0, 5, 6, 0, 8, 9, WHITE).fill(1, 1, 0, 4, 4, 0, WHITE);
		b.start(7, 1, 6, 0).exit(3, 1, 30);
		b.star(13, 1, 1).star(3, 5, 7).star(12, 1, 31);
	} },
	{ name: 'Mouse maze', hint: 'You can\'t get in there, but your shots can. A portal can lead somewhere else by the time the mouse comes back to it.', size: [19, 8, 20], build(b) {
		b.fill(1, 1, 9, 17, 6, 9, GLASS).fill(4, 1, 10, 4, 6, 18, GLASS).fill(8, 1, 10, 8, 6, 18, GLASS).fill(12, 1, 1, 12, 6, 18, DARK).fill(13, 1, 9, 17, 6, 18, DARK);
		b.fill(2, 1, 9, 2, 1, 9, HOLE).fill(1, 1, 19, 3, 4, 19, WHITE).fill(5, 1, 19, 7, 4, 19, WHITE).fill(9, 1, 19, 11, 4, 19, WHITE);
		b.button(6, 1, 12, 'green', 6).gate(9, 1, 18, 11, 6, 18, 'green', 2).button(10, 1, 12, 'purple', 8).fill(12, 1, 3, 12, 3, 5, AIR).gate(12, 1, 3, 12, 3, 5, 'purple', 0).mouse(6, 1, 5, 270);
		b.start(6, 1, 2, FWD).exit(15, 1, 4);
		b.star(1, 1, 1).star(10, 1, 8).star(14, 1, 7);
	} },
	// 37 to 40: the watcher
	{ name: 'Don\'t look now', teach: 'watcher', hint: 'Carry something big in front of you, and keep facing it.', size: [9, 7, 24], build(b) {
		b.fill(1, 1, 8, 2, 5, 16, DARK).fill(6, 1, 8, 7, 5, 16, DARK).watcher(4, 1, 21, [0, 0, -1]).box(7, 1, 5);
		b.start(7, 1, 2, FWD).exit(7, 1, 20);
		b.star(1, 1, 6).star(1, 1, 18).star(1, 1, 22);
	} },
	{ name: 'Stare-down', teach: 'behind', throws: true, hint: 'A box in front of you is no use when there is one behind you too. But who is behind them?', size: [23, 8, 15], build(b) {
		b.fill(1, 1, 6, 21, 6, 6, DARK).fill(1, 2, 6, 21, 3, 6, GLASS).fill(5, 1, 6, 7, 6, 6, AIR).fill(1, 1, 10, 21, 6, 10, DARK).fill(12, 1, 10, 14, 3, 10, AIR).watcher(3, 1, 8, [1, 0, 0]).watcher(19, 1, 8, [-1, 0, 0]);
		b.fill(0, 1, 7, 0, 4, 9, WHITE).fill(22, 1, 7, 22, 4, 9, WHITE).fill(1, 1, 0, 21, 4, 0, WHITE).box(12, 1, 3).box(15, 1, 3);
		b.start(9, 1, 2, FWD).exit(5, 1, 12);
		b.star(1, 1, 1).star(21, 1, 4).star(20, 1, 12);
	} },
	{ name: 'Lights out', teach: 'dazzle', hint: 'The bars open for a few seconds. Have the light waiting behind them, and run beside it, not through it.', size: [19, 9, 25], build(b) {
		b.emitter(0, 1, 4, [1, 0, 0]).fill(18, 1, 2, 18, 4, 7, WHITE).fill(4, 1, 0, 15, 4, 0, WHITE);
		b.fill(1, 1, 10, 7, 7, 18, DARK).fill(11, 1, 10, 17, 7, 18, DARK).gate(8, 1, 18, 10, 7, 18, 'green', 2).button(3, 1, 7, 'green', 4.5).watcher(9, 1, 22, [0, 0, -1]);
		b.start(5, 1, 7, 0).exit(15, 1, 21);
		b.star(1, 1, 1).star(17, 1, 9).star(2, 1, 22);
	} },
	{ name: 'Final exam', hint: 'Mouse, bubbles, watcher, moon. Bring the box along: it has two more jobs to do.', size: [17, 14, 62], build(b) {
		b.fill(1, 1, 0, 9, 4, 0, WHITE).fill(11, 1, 1, 11, 12, 12, GLASS).fill(13, 1, 1, 13, 12, 12, GLASS).fill(13, 1, 6, 13, 1, 6, HOLE).fill(16, 1, 1, 16, 4, 12, WHITE).button(12, 1, 6, 'green', 7).mouse(3, 1, 9, 0).box(8, 1, 10);
		b.fill(1, 1, 13, 15, 12, 13, DARK).fill(2, 1, 13, 4, 3, 13, AIR).gate(2, 1, 13, 4, 3, 13, 'green', 2).fill(8, 1, 14, 9, 4, 14, WHITE); // a mouse opens the way
		b.vent(0, 2, 18, [1, 0, 0]).fill(16, 1, 17, 16, 4, 20, WHITE).fill(1, 0, 21, 15, 0, 31, WATER).watcher(8, 1, 36, [0, 0, -1]); // bubbles, right into the watcher's eyes
		b.button(3, 1, 40, 'moon').fill(1, 1, 44, 15, 3, 46, DARK).fill(1, 0, 47, 15, 0, 55, WATER).fill(1, 1, 56, 15, 3, 60, DARK); // and off on the moon
		b.start(6, 1, 5, FWD).exit(8, 4, 59);
		b.star(1, 1, 11).star(14, 1, 34).star(14, 4, 45);
	} },
];

const COOP = [
	{ name: 'Your own portals', hint: 'You each have two portals of your own, but anyone can walk through any of them. Shots go through glass.', size: [15, 14, 22], build(b) {
		b.fill(1, 1, 1, 13, 2, 20, DARK).fill(1, 2, 8, 6, 2, 14, AIR).fill(1, 1, 8, 6, 1, 14, WATER).fill(7, 3, 1, 7, 12, 20, GLASS);
		b.fill(1, 3, 0, 6, 7, 0, WHITE).fill(1, 3, 21, 6, 7, 21, WHITE);
		b.fill(8, 3, 12, 13, 7, 20, DARK).fill(8, 13, 12, 13, 13, 20, WHITE).fill(8, 3, 0, 13, 7, 0, WHITE);
		b.start(3, 3, 4, FWD).start(11, 3, 4, FWD).exit(3, 3, 18, 0).exit(11, 8, 18, 1);
		b.star(1, 3, 6).star(13, 3, 11).star(9, 8, 13);
	} },
	{ name: 'Open sesame', hint: 'One of you holds the gate while the other goes ahead. Look for another way to hold it from the far side.', size: [17, 12, 27], build(b) {
		b.fill(1, 1, 10, 15, 10, 10, DARK).fill(7, 1, 10, 9, 3, 10, AIR).gate(7, 1, 10, 9, 3, 10, 'green', 2);
		b.fill(1, 1, 18, 15, 10, 18, DARK).fill(7, 1, 18, 9, 3, 18, AIR).gate(7, 1, 18, 9, 3, 18, 'purple', 2);
		b.button(3, 1, 4, 'green').button(3, 1, 14, 'green');
		b.fill(12, 1, 11, 15, 4, 17, DARK).fill(16, 5, 11, 16, 9, 17, WHITE).fill(0, 1, 11, 0, 5, 17, WHITE).button(14, 5, 14, 'purple');
		b.button(3, 1, 22, 'purple');
		b.start(6, 1, 3, FWD).start(10, 1, 3, FWD).exit(6, 1, 24, 0).exit(10, 1, 24, 1);
		b.star(15, 1, 1).star(12, 5, 17).star(15, 1, 25);
	} },
	{ name: 'A portal for a friend', hint: 'Red is stuck, and nothing Red can see helps. Blue can see more from the far end of the glass.', size: [21, 12, 23], build(b) {
		b.fill(1, 1, 1, 19, 2, 21, DARK).fill(10, 3, 1, 10, 10, 21, GLASS);
		b.fill(11, 2, 8, 19, 2, 14, AIR).fill(11, 1, 8, 19, 1, 14, WATER).fill(11, 3, 0, 19, 7, 0, WHITE);
		b.fill(11, 3, 15, 16, 10, 15, DARK).fill(15, 3, 16, 15, 7, 20, WHITE).fill(16, 3, 16, 16, 7, 20, DARK).fill(15, 8, 16, 16, 10, 20, DARK); // the light wall that only Blue can see
		b.fill(4, 3, 1, 4, 10, 6, DARK).fill(1, 3, 6, 4, 10, 6, DARK).fill(4, 3, 2, 4, 5, 4, AIR).gate(4, 3, 2, 4, 5, 4, 'purple', 0);
		b.button(12, 3, 18, 'purple');
		b.start(7, 3, 9, FWD).start(15, 3, 4, FWD).exit(2, 3, 3, 0).exit(18, 3, 18, 1);
		b.star(8, 3, 20).star(18, 3, 1).star(11, 3, 20);
	} },
	{ name: 'Fling a friend', hint: 'Blue has the height and Red has the view. A portal under the fall, and one on the face of the tower.', size: [17, 24, 30], build(b) {
		b.fill(1, 1, 1, 7, 13, 4, DARK).fill(1, 0, 5, 7, 0, 8, WHITE).fill(1, 7, 4, 7, 11, 4, WHITE).fill(1, 0, 9, 7, 0, 14, WATER).fill(1, 1, 15, 7, 4, 28, DARK);
		b.fill(8, 1, 1, 8, 22, 28, GLASS);
		b.fill(9, 1, 19, 15, 22, 19, DARK).fill(11, 1, 19, 13, 3, 19, AIR).gate(11, 1, 19, 13, 3, 19, 'purple', 2);
		b.button(4, 5, 21, 'purple');
		b.start(4, 14, 2, FWD).start(12, 1, 12, 45).exit(4, 5, 26, 0).exit(12, 1, 25, 1);
		b.star(1, 14, 1).star(15, 1, 2).star(1, 5, 16);
	} },
	{ name: 'Pass the light', hint: 'Two rooms, one light. Blue sends it through the little window. Red takes it from there. The dashed marks show where the light lands and where it has to come out.', size: [21, 13, 20], build(b) {
		b.fill(10, 1, 1, 10, 11, 18, DARK).fill(10, 6, 6, 10, 6, 6, GLASS);
		b.fill(1, 1, 13, 19, 11, 13, DARK).fill(2, 1, 13, 6, 6, 13, WHITE).fill(14, 1, 13, 18, 6, 13, WHITE);
		b.fill(0, 5, 5, 0, 8, 8, WHITE).fill(20, 5, 5, 20, 8, 8, WHITE);
		b.emitter(4, 3, 0, [0, 0, 1]).receiver(16, 3, 0, [0, 0, 1], 'orange').mark([4.5, 3.5, 13], [0, 0, -1], 'light').mark([16.5, 3.5, 13], [0, 0, -1], 'target');
		b.fill(7, 1, 13, 9, 3, 13, AIR).gate(7, 1, 13, 9, 3, 13, 'orange', 2).fill(11, 1, 13, 13, 3, 13, AIR).gate(11, 1, 13, 13, 3, 13, 'orange', 2);
		b.start(7, 1, 4, FWD).start(13, 1, 4, FWD).exit(5, 1, 16, 0).exit(15, 1, 16, 1);
		b.star(1, 1, 1).star(19, 1, 1).star(9, 1, 17);
	} },
	{ name: 'Special delivery', hint: 'Red can see into the shaft. Blue has the box, and a light floor to drop it into.', size: [21, 13, 23], build(b) {
		b.fill(10, 1, 1, 10, 11, 21, GLASS).fill(3, 0, 8, 7, 0, 12, WHITE).box(5, 1, 4);
		b.fill(12, 1, 12, 15, 11, 15, DARK).fill(13, 1, 13, 14, 5, 14, AIR).fill(13, 6, 13, 14, 6, 14, WHITE).fill(15, 1, 13, 15, 5, 14, GLASS).button(13.5, 1, 13.5, 'green');
		b.fill(1, 1, 17, 9, 11, 17, DARK).fill(11, 1, 17, 19, 11, 17, DARK);
		b.fill(16, 1, 17, 18, 3, 17, AIR).gate(16, 1, 17, 18, 3, 17, 'green', 2).fill(4, 1, 17, 6, 3, 17, AIR).gate(4, 1, 17, 6, 3, 17, 'purple', 2);
		b.button(13, 1, 20, 'purple');
		b.start(7, 1, 3, FWD).start(17, 1, 4, FWD).exit(5, 1, 20, 0).exit(17, 1, 20, 1);
		b.star(1, 1, 15).star(12, 1, 1).star(8, 1, 20);
	} },
	{ name: 'Peekaboo', hint: 'One holds the shutter up. The other bounces and shoots over the wall. Someone has to hold it from the far side too.', size: [13, 16, 26], build(b) {
		b.fill(1, 1, 1, 11, 2, 24, DARK).fill(1, 2, 8, 11, 2, 15, AIR).fill(1, 1, 8, 11, 1, 15, WATER);
		b.fill(1, 3, 16, 11, 5, 16, DARK).fill(1, 3, 25, 11, 5, 25, WHITE).fill(1, 3, 0, 11, 6, 0, WHITE);
		b.gate(1, 3, 24, 11, 5, 24, 'purple', 2).button(2, 3, 5, 'purple').button(2, 3, 19, 'purple').pad(8, 3, 4, 15);
		b.start(4, 3, 2, FWD).start(10, 3, 2, FWD).exit(5, 3, 21, 0).exit(8, 3, 21, 1);
		b.star(8, 9, 4).star(11, 3, 7).star(11, 3, 17);
	} },
	{ name: 'All together now', hint: 'Hold the trapdoor for a friend with a long way to fall. Whoever lands first can make the way across. Then one lights the target and the other finds the way up.', size: [21, 19, 34], build(b) {
		b.fill(1, 1, 1, 19, 2, 32, DARK).fill(1, 2, 10, 19, 2, 14, AIR).fill(1, 1, 10, 19, 1, 14, WATER);
		b.fill(1, 3, 1, 8, 10, 3, DARK).fill(2, 3, 3, 7, 6, 3, WHITE).fill(1, 11, 0, 8, 14, 0, WHITE).fill(1, 18, 1, 8, 18, 3, WHITE);
		b.fill(2, 2, 5, 7, 2, 7, AIR).fill(2, 1, 5, 7, 1, 7, WHITE).gate(2, 2, 5, 7, 2, 7, 'green', 1).button(14, 3, 6, 'green');
		b.fill(3, 3, 19, 17, 9, 19, DARK).fill(3, 3, 20, 17, 9, 20, WHITE); // its far side takes portals
		b.emitter(5, 5, 33, [0, 0, -1]).receiver(15, 7, 33, [0, 0, -1], 'orange');
		b.fill(7, 3, 28, 13, 12, 32, DARK).fill(8, 7, 28, 12, 10, 32, AIR).fill(8, 7, 33, 12, 10, 33, WHITE).gate(8, 7, 28, 12, 10, 28, 'orange', 2);
		b.start(12, 3, 3, FWD).start(16, 3, 3, FWD).exit(9, 7, 30, 0).exit(11, 7, 30, 1);
		b.star(1, 11, 2).star(18, 3, 17).star(1, 3, 31);
	} },
	{ name: 'Round the corner', hint: 'Red is shut in. There is a light wall Red can use, but Blue can only see it in the mirror.', size: [21, 10, 20], build(b) {
		b.fill(10, 1, 1, 10, 8, 12, GLASS).fill(1, 1, 13, 19, 8, 13, DARK).fill(1, 2, 13, 4, 4, 13, GLASS).fill(5, 1, 14, 7, 4, 14, WHITE).fill(1, 1, 19, 8, 4, 19, MIRROR);
		b.fill(11, 1, 0, 19, 4, 0, WHITE).fill(20, 1, 4, 20, 4, 9, WHITE);
		b.fill(8, 1, 13, 9, 3, 13, AIR).gate(8, 1, 13, 9, 3, 13, 'purple', 2);
		b.fill(16, 1, 14, 19, 3, 18, DARK).fill(20, 4, 14, 20, 7, 18, WHITE).fill(11, 1, 19, 15, 4, 19, WHITE).button(18, 4, 16, 'purple'); // Red's own puzzle, once out
		b.start(4, 1, 4, FWD).start(15, 1, 4, FWD).exit(6, 1, 17, 0).exit(12, 1, 17, 1);
		b.star(9, 1, 1).star(19, 1, 12).star(19, 4, 14);
	} },
	{ name: 'Catch!', throws: true, hint: 'Blue has the box and Red has the button. The portal buttons throw what you carry.', size: [17, 11, 18], build(b) {
		b.fill(8, 1, 1, 8, 3, 11, DARK).fill(1, 1, 12, 15, 9, 12, DARK).fill(3, 1, 12, 5, 3, 12, AIR).gate(3, 1, 12, 5, 3, 12, 'green', 2).fill(11, 1, 12, 13, 3, 12, AIR).gate(11, 1, 12, 13, 3, 12, 'green', 2);
		b.box(3, 1, 5).button(13, 1, 8, 'green').fill(0, 1, 3, 0, 3, 9, WHITE).fill(1, 1, 0, 7, 3, 0, WHITE).fill(16, 1, 2, 16, 3, 6, WHITE).fill(9, 1, 0, 15, 3, 0, WHITE);
		b.start(5, 1, 3, FWD).start(11, 1, 3, FWD).exit(4, 1, 15, 0).exit(12, 1, 15, 1);
		b.star(1, 1, 11).star(15, 1, 11).star(8, 4, 6);
	} },
	{ name: 'Jack-in-the-box', swap: true, hint: 'Look down through the floor bars. Someone has to stand on them, and someone has to open them.', size: [17, 14, 20], build(b) {
		b.fill(1, 1, 1, 15, 2, 18, DARK).fill(1, 3, 8, 7, 7, 18, DARK).fill(8, 3, 1, 8, 12, 18, GLASS).fill(8, 3, 10, 15, 12, 10, DARK);
		b.fill(3, 1, 5, 4, 2, 6, AIR).gate(3, 2, 5, 4, 2, 6, 'green', 1).pad(3.5, 1, 5.5, 18).button(13, 3, 6, 'green');
		b.fill(9, 3, 0, 15, 6, 0, WHITE).fill(9, 3, 19, 15, 6, 19, WHITE).fill(1, 3, 0, 7, 6, 0, WHITE).fill(0, 3, 1, 0, 6, 6, WHITE);
		b.start(5, 3, 3, FWD).start(11, 3, 3, FWD).exit(4, 8, 15, 0).exit(12, 3, 15, 1);
		b.star(1, 3, 7).star(4, 9, 6).star(15, 3, 12);
	} },
	{ name: 'Red light, green light', hint: 'Some gates open in the light and some in the dark. Blue is the switch. Talk to each other.', size: [19, 8, 24], build(b) {
		b.fill(9, 1, 1, 9, 6, 7, GLASS).fill(9, 1, 8, 9, 6, 16, DARK).emitter(0, 1, 5, [1, 0, 0]).receiver(9, 1, 5, [-1, 0, 0], 'orange');
		b.fill(10, 1, 8, 17, 6, 8, DARK).fill(11, 1, 8, 12, 3, 8, AIR).gate(11, 1, 8, 12, 3, 8, 'orange', 2, true);
		b.fill(10, 1, 12, 17, 6, 12, DARK).fill(15, 1, 12, 16, 3, 12, AIR).gate(15, 1, 12, 16, 3, 12, 'orange', 2);
		b.fill(1, 1, 16, 17, 6, 16, DARK).fill(11, 1, 16, 12, 3, 16, AIR).gate(11, 1, 16, 12, 3, 16, 'orange', 2, true).fill(4, 1, 16, 5, 3, 16, AIR).gate(4, 1, 16, 5, 3, 16, 'purple', 2);
		b.button(15, 1, 20, 'purple').fill(1, 1, 0, 8, 4, 0, WHITE).fill(10, 1, 0, 17, 4, 0, WHITE).fill(0, 1, 8, 0, 4, 13, WHITE).fill(18, 1, 2, 18, 4, 6, WHITE);
		b.start(4, 1, 2, FWD).start(14, 1, 2, FWD).exit(4, 1, 20, 0).exit(9, 1, 20, 1);
		b.star(1, 1, 14).star(10, 1, 10).star(17, 1, 14);
	} },
	{ name: 'Duck!', ducks: true, hint: 'Red holds the bars up. Blue\'s shot off the mirror goes right through where Red is. So, Red: crouch.', size: [14, 9, 13], build(b) {
		b.fill(1, 1, 1, 12, 1, 8, DARK).fill(1, 1, 9, 12, 1, 11, WATER).fill(1, 2, 1, 5, 7, 8, DARK).fill(2, 1, 1, 3, 2, 7, AIR).fill(2, 1, 8, 3, 2, 8, GLASS).fill(4, 1, 2, 4, 2, 5, WHITE); // Blue's den
		b.fill(6, 2, 7, 12, 7, 8, DARK).fill(6, 2, 7, 6, 3, 7, AIR).fill(4, 2, 8, 6, 3, 8, GLASS).button(6, 2, 7, 'green'); // Red's nook
		b.fill(6, 2, 1, 12, 7, 2, DARK).fill(7, 2, 2, 9, 3, 2, WHITE).gate(7, 2, 3, 9, 3, 3, 'green', 2).fill(2, 1, 12, 10, 4, 12, MIRROR).fill(13, 2, 3, 13, 4, 6, WHITE);
		b.start(2.5, 1, 2, FWD).start(9, 2, 5, 90).exit(11, 2, 3.5, 0).exit(11, 2, 5.5, 1);
		b.star(3, 1, 7).star(12, 2, 6).star(6, 2, 3);
	} },
	{ name: 'Crossroads', swap: true, hint: 'Red\'s gate needs both lights blocked at the same time. Find the one place where a single robot can do that.', size: [19, 10, 17], build(b) {
		b.fill(1, 1, 1, 17, 2, 15, DARK).fill(1, 2, 4, 9, 2, 15, AIR).fill(1, 1, 4, 9, 1, 15, WATER).fill(4, 1, 9, 5, 2, 10, DARK).fill(10, 3, 1, 10, 8, 15, GLASS);
		b.emitter(0, 3, 9, [1, 0, 0]).receiver(10, 3, 9, [-1, 0, 0], 'orange').emitter(5, 3, 0, [0, 0, 1]).receiver(5, 3, 16, [0, 0, -1], 'orange');
		b.fill(3, 9, 8, 6, 9, 11, WHITE).fill(1, 3, 0, 3, 6, 0, WHITE).fill(0, 3, 1, 0, 6, 6, WHITE).fill(7, 9, 1, 9, 9, 4, WHITE);
		b.fill(11, 3, 5, 17, 8, 5, DARK).fill(13, 3, 5, 15, 5, 5, AIR).gate(13, 3, 5, 15, 5, 5, 'orange', 2, true).fill(10, 3, 6, 10, 8, 15, DARK).fill(15, 3, 9, 17, 5, 12, DARK).fill(18, 6, 9, 18, 8, 12, WHITE).fill(11, 3, 16, 17, 6, 16, WHITE).button(16, 6, 11, 'green').fill(10, 3, 1, 10, 5, 2, AIR).gate(10, 3, 1, 10, 5, 2, 'green', 0);
		b.start(7, 3, 2, FWD).start(12, 3, 3, FWD).exit(16, 3, 2, 0).exit(12, 3, 14, 1);
		b.star(9, 3, 3).star(4, 3, 10).star(17, 3, 7);
	} },
	{ name: 'Up the chimney', ducks: true, hint: 'The bounce is wasted on a ceiling. Red can turn it into a flight, but has to look from low down and from high up.', size: [17, 16, 26], build(b) {
		b.fill(1, 1, 6, 7, 7, 6, DARK).fill(1, 7, 1, 7, 7, 5, DARK).fill(3, 7, 2, 5, 7, 4, WHITE).pad(4, 1, 3, 20).fill(1, 9, 0, 7, 12, 0, WHITE);
		b.fill(1, 1, 7, 7, 1, 13, WATER).fill(1, 1, 14, 7, 2, 24, DARK).fill(8, 1, 1, 8, 14, 24, GLASS).fill(0, 3, 8, 0, 6, 12, WHITE);
		for (let i = 0; i < 7; i++) b.fill(9, 1 + i, 6 + i, 15, 1 + i, 24, DARK); // stairs
		b.fill(9, 8, 17, 15, 14, 17, DARK).fill(11, 8, 17, 13, 10, 17, AIR).gate(11, 8, 17, 13, 10, 17, 'purple', 2).button(2, 3, 20, 'purple');
		b.start(1, 1, 4, 270).start(12, 1, 3, FWD).exit(5, 3, 21, 0).exit(12, 8, 21, 1);
		b.star(6, 1, 1).star(15, 1, 1).star(15, 8, 15);
	} },
	{ name: 'Spin cycle', swap: true, hint: 'Red can keep Blue falling faster and faster. Then Red moves the way out to where only Red can see.', size: [15, 16, 30], build(b) {
		b.fill(1, 0, 1, 5, 0, 6, WHITE).fill(1, 15, 1, 5, 15, 6, WHITE).fill(1, 1, 7, 5, 14, 8, DARK).fill(1, 5, 8, 5, 6, 8, WHITE).fill(6, 1, 1, 6, 14, 28, GLASS);
		b.fill(1, 1, 9, 5, 1, 21, WATER).fill(1, 1, 22, 5, 2, 28, DARK).button(2, 3, 25, 'purple');
		b.fill(7, 1, 22, 13, 14, 22, DARK).fill(9, 1, 22, 11, 3, 22, AIR).gate(9, 1, 22, 11, 3, 22, 'purple', 2).fill(0, 3, 10, 0, 6, 16, WHITE);
		b.start(4, 1, 2, FWD).start(10, 1, 3, 90).exit(4, 3, 27, 0).exit(10, 1, 26, 1);
		b.star(3, 8, 3).star(13, 1, 1).star(13, 1, 20);
	} },
	{ name: 'Box launch', hint: 'A box flies too, if it falls far enough. Red picks where it goes in and where it comes out.', size: [19, 14, 28], build(b) {
		b.fill(1, 1, 1, 7, 8, 3, DARK).fill(1, 0, 4, 7, 0, 8, WHITE).fill(0, 9, 1, 0, 11, 3, WHITE).fill(0, 1, 4, 0, 3, 8, WHITE).box(4, 9, 2).fill(8, 1, 1, 8, 12, 26, GLASS);
		b.fill(1, 1, 9, 7, 12, 9, GLASS).fill(1, 1, 9, 3, 3, 9, AIR).gate(1, 1, 9, 3, 3, 9, 'green', 2).fill(1, 1, 14, 7, 12, 26, DARK);
		b.fill(9, 1, 1, 17, 1, 12, WATER).fill(9, 1, 13, 17, 1, 26, DARK).fill(9, 8, 0, 17, 11, 0, WHITE).fill(18, 3, 2, 18, 6, 8, WHITE).button(15, 2, 16, 'green');
		b.fill(9, 2, 22, 17, 12, 22, DARK).fill(11, 2, 22, 13, 4, 22, AIR).gate(11, 2, 22, 13, 4, 22, 'green', 2);
		b.start(6, 9, 1, FWD).start(12, 2, 15, 0).exit(2, 1, 12, 0).exit(12, 2, 25, 1);
		b.star(1, 9, 1).star(7, 1, 8).star(17, 2, 21);
	} },
	{ name: 'Your turn, my turn', hint: 'Block the light, open the floor, use the mirror, aim the fall. Each of you gets the other one further.', size: [17, 14, 35], build(b) {
		b.fill(1, 1, 1, 15, 2, 33, DARK).fill(8, 3, 1, 8, 12, 33, GLASS);
		b.emitter(0, 3, 3, [1, 0, 0]).receiver(8, 3, 3, [-1, 0, 0], 'orange').fill(3, 1, 5, 4, 2, 6, AIR).gate(3, 2, 5, 4, 2, 6, 'green', 1).pad(3.5, 1, 5.5, 18); // Blue: the light, then the floor bars
		b.fill(1, 3, 8, 7, 7, 12, DARK).fill(1, 1, 13, 7, 2, 16, AIR).fill(1, 0, 13, 7, 0, 15, WHITE).fill(1, 1, 16, 7, 1, 16, WATER); // the ledge and the drop. Whoever ends up down there gets out by the water
		b.fill(1, 1, 17, 7, 12, 18, DARK).fill(1, 6, 18, 7, 8, 18, WHITE).fill(1, 2, 19, 7, 2, 26, AIR).fill(1, 1, 19, 7, 1, 26, WATER).fill(0, 3, 20, 0, 6, 25, WHITE);
		b.fill(9, 3, 8, 15, 12, 8, DARK).fill(11, 3, 8, 13, 5, 8, AIR).gate(11, 3, 8, 13, 5, 8, 'orange', 2, true).button(14, 3, 11, 'green').fill(16, 3, 10, 16, 6, 14, WHITE);
		b.fill(9, 3, 16, 15, 12, 17, DARK).fill(12, 3, 17, 15, 6, 17, WHITE).fill(9, 3, 24, 15, 12, 33, DARK).fill(9, 4, 24, 15, 9, 24, MIRROR).fill(8, 3, 16, 8, 6, 18, DARK); // too low down in the drop, the mirror is out of sight
		b.start(6, 3, 2, FWD).start(12, 3, 3, FWD).exit(4, 3, 31, 0).exit(11, 3, 21, 1);
		b.star(1, 3, 7).star(1, 8, 12).star(9, 3, 14);
	} },
	{ name: 'Light the fuse', hint: 'The light opens the gate and lights the bomb. It holds two of your four portals. What can you get done before you light it?', size: [21, 15, 27], build(b) {
		b.fill(1, 1, 1, 19, 2, 25, DARK).fill(1, 2, 9, 19, 2, 13, AIR).fill(1, 1, 9, 19, 1, 13, WATER);
		b.emitter(0, 3, 4, [1, 0, 0]).receiver(0, 7, 6, [1, 0, 0], 'orange').fill(20, 3, 2, 20, 9, 8, WHITE).mark([20, 3.5, 4.5], [-1, 0, 0], 'light').mark([20, 7.5, 6.5], [-1, 0, 0], 'target').bomb(10, 3, 7, 22, 'orange');
		b.fill(4, 3, 0, 16, 6, 0, WHITE).fill(0, 3, 14, 0, 6, 16, WHITE).fill(20, 3, 14, 20, 6, 16, WHITE);
		b.fill(1, 3, 17, 19, 13, 17, DARK).fill(9, 3, 17, 11, 5, 17, AIR).gate(9, 3, 17, 11, 5, 17, 'orange', 2).fill(1, 3, 18, 7, 6, 18, WHITE).fill(1, 7, 18, 7, 13, 18, DARK).fill(13, 3, 18, 19, 6, 18, WHITE).fill(13, 7, 18, 19, 13, 18, DARK);
		b.fill(1, 3, 23, 19, 6, 25, DARK).fill(3, 7, 26, 17, 11, 26, WHITE);
		b.start(8, 3, 2, FWD).start(12, 3, 2, FWD).exit(7, 7, 24, 0).exit(13, 7, 24, 1);
		b.star(1, 3, 8).star(19, 3, 15).star(10, 7, 24);
	} },
	{ name: 'You do mine, I do yours', hint: 'The bomb is ticking already! Each of you can see the wall your friend needs, but not your own. Shoot for each other, then let each other out.', size: [21, 11, 28], build(b) {
		b.fill(1, 1, 1, 19, 2, 26, DARK).fill(1, 2, 8, 19, 2, 14, AIR).fill(1, 1, 8, 19, 1, 14, WATER).fill(10, 3, 1, 10, 9, 26, GLASS).fill(10, 3, 7, 10, 3, 7, AIR).bomb(10, 3, 7, 40);
		b.fill(1, 3, 15, 7, 9, 15, DARK).fill(4, 3, 16, 4, 9, 20, WHITE).fill(3, 3, 16, 3, 9, 20, DARK).fill(13, 3, 15, 19, 9, 15, DARK).fill(16, 3, 16, 16, 9, 20, WHITE).fill(17, 3, 16, 17, 9, 20, DARK); // each hidden wall shows only from across the glass
		b.fill(1, 3, 0, 9, 6, 0, WHITE).fill(11, 3, 0, 19, 6, 0, WHITE).fill(0, 3, 2, 0, 6, 6, WHITE).fill(20, 3, 2, 20, 6, 6, WHITE);
		b.fill(1, 3, 21, 9, 9, 21, DARK).fill(6, 3, 21, 8, 5, 21, AIR).gate(6, 3, 21, 8, 5, 21, 'purple', 2).fill(11, 3, 21, 19, 9, 21, DARK).fill(12, 3, 21, 14, 5, 21, AIR).gate(12, 3, 21, 14, 5, 21, 'green', 2);
		b.button(7, 3, 18, 'green').button(13, 3, 24, 'purple');
		b.start(7, 3, 2, FWD).start(13, 3, 2, FWD).exit(3, 3, 24, 0).exit(17, 3, 24, 1);
		b.star(1, 3, 7).star(19, 3, 7).star(9, 3, 24);
	} },
	{ name: 'Hot potato', throws: true, hint: 'Every gate needs two buttons pressed on the other side: stand on one, and put the bomb on the other. Then throw it to your friend through the gap. It starts ticking when you lift it.', size: [17, 10, 28], build(b) {
		b.fill(8, 1, 1, 8, 8, 26, GLASS).fill(8, 1, 9, 8, 7, 9, DARK).fill(8, 3, 9, 8, 7, 19, DARK).fill(8, 1, 14, 8, 7, 14, DARK).fill(8, 1, 19, 8, 7, 19, DARK).fill(8, 4, 10, 8, 6, 13, AIR).fill(8, 4, 15, 8, 6, 18, AIR); // two windows without glass, in a frame that shows them and carries the dashed lines
		b.fill(9, 1, 9, 15, 8, 9, DARK).fill(11, 1, 9, 13, 3, 9, AIR).gate(11, 1, 9, 13, 3, 9, ['green', 'green2'], 2).button(2, 1, 5, 'green').button(6, 1, 5, 'green2');
		b.fill(1, 1, 14, 7, 8, 14, DARK).fill(3, 1, 14, 5, 3, 14, AIR).gate(3, 1, 14, 5, 3, 14, ['purple', 'purple2'], 2).button(10, 1, 15, 'purple').button(14, 1, 15, 'purple2');
		b.fill(9, 1, 19, 15, 8, 19, DARK).fill(11, 1, 19, 13, 3, 19, AIR).gate(11, 1, 19, 13, 3, 19, ['orange', 'orange2'], 2).button(2, 1, 20, 'orange').button(6, 1, 20, 'orange2');
		b.bomb(4, 1, 8, 90, 'grab').fill(0, 1, 2, 0, 4, 7, WHITE).fill(16, 1, 2, 16, 4, 7, WHITE).fill(9, 1, 0, 15, 4, 0, WHITE).fill(16, 1, 21, 16, 4, 25, WHITE);
		b.start(4, 1, 2, FWD).start(12, 1, 2, FWD).exit(4, 1, 24, 0).exit(12, 1, 24, 1);
		b.star(1, 1, 12).star(15, 1, 11).star(1, 1, 26);
	} },
	// 22 to 25: buttons with a clock
	{ name: 'On three', teach: 'clock', hint: 'Two buttons, two robots, one gate. Count together, then run.', size: [31, 8, 27], build(b) {
		b.fill(1, 1, 9, 29, 6, 10, DARK).fill(1, 1, 10, 29, 4, 10, WHITE).fill(14, 1, 9, 16, 3, 10, AIR).gate(14, 1, 9, 16, 3, 9, ['green', 'green2'], 2);
		b.fill(1, 0, 14, 29, 0, 20, WATER).fill(10, 1, 26, 20, 4, 26, WHITE).button(2, 1, 4, 'green', 4).button(28, 1, 4, 'green2', 4);
		b.start(12, 1, 3, FWD).start(18, 1, 3, FWD).exit(12, 1, 23, 0).exit(18, 1, 23, 1);
		b.star(15, 1, 1).star(1, 1, 12).star(29, 1, 24);
	} },
	{ name: 'Airlock', hint: 'One set of bars is always shut. Whoever gets inside can see a light wall that nobody outside can.', size: [19, 9, 27], build(b) {
		b.fill(1, 1, 12, 17, 7, 12, DARK).fill(2, 1, 13, 6, 7, 13, DARK).fill(2, 1, 13, 6, 4, 13, WHITE).fill(8, 1, 12, 10, 3, 12, AIR).gate(8, 1, 12, 10, 3, 12, 'green', 2).fill(12, 2, 12, 16, 4, 12, GLASS);
		b.fill(1, 1, 18, 17, 7, 18, DARK).fill(8, 1, 18, 10, 3, 18, AIR).gate(8, 1, 18, 10, 3, 18, 'green', 2, true).button(2, 1, 3, 'green').fill(1, 1, 0, 5, 4, 0, WHITE);
		b.start(8, 1, 4, FWD).start(11, 1, 4, FWD).exit(5, 1, 23, 0).exit(13, 1, 23, 1);
		b.star(16, 1, 2).star(16, 1, 15).star(2, 1, 25);
	} },
	{ name: 'Two jobs at once', swap: true, hint: 'Red\'s way needs the button down and the light blocked, both at the same moment. Blue has to be quick, and running is too slow.', size: [19, 9, 32], build(b) {
		b.fill(9, 1, 1, 9, 7, 30, GLASS).button(2, 1, 3, 'green', 2.6).emitter(0, 1, 21, [1, 0, 0]).receiver(9, 1, 21, [-1, 0, 0], 'orange').fill(1, 1, 0, 6, 4, 0, WHITE).fill(0, 1, 16, 0, 4, 20, WHITE);
		b.fill(10, 1, 10, 17, 7, 10, DARK).fill(12, 1, 10, 14, 3, 10, AIR).gate(12, 1, 9.8, 14, 3, 9.8, 'green', 2).gate(12, 1, 10.2, 14, 3, 10.2, 'orange', 2, true); // two sets of bars in one doorway: nobody fits between them
		b.fill(1, 1, 25, 8, 7, 25, DARK).fill(3, 1, 25, 5, 3, 25, AIR).gate(3, 1, 25, 5, 3, 25, ['orange', 'purple'], 2);
		b.fill(9, 1, 11, 9, 7, 30, DARK).fill(14, 1, 17, 17, 3, 22, DARK).fill(18, 4, 17, 18, 7, 22, WHITE).fill(11, 1, 31, 16, 4, 31, WHITE).button(16, 4, 20, 'purple'); // the next puzzle, for the one who got through
		b.start(5, 1, 6, FWD).start(13, 1, 4, FWD).exit(4, 1, 28, 0).exit(13, 1, 28, 1);
		b.star(8, 1, 12).star(17, 1, 1).star(17, 1, 24);
	} },
	{ name: 'Three buttons, two robots', hint: 'Blue runs from clock to clock to gate, and it is too far. Unless there are two short cuts, one from each of you.', size: [21, 8, 46], build(b) {
		b.fill(10, 1, 1, 10, 6, 44, GLASS).fill(1, 1, 13, 6, 6, 13, DARK).fill(1, 1, 31, 6, 6, 31, DARK).button(2, 1, 4, 'green', 3.6).button(2, 1, 22, 'green2', 3.6).button(13, 1, 30, 'purple');
		b.fill(0, 1, 2, 0, 4, 6, WHITE).fill(0, 1, 19, 0, 4, 25, WHITE).fill(0, 1, 34, 0, 4, 38, WHITE);
		b.fill(1, 1, 40, 19, 6, 40, DARK).fill(2, 1, 40, 4, 3, 40, AIR).gate(2, 1, 40, 4, 3, 40, ['green', 'green2', 'purple'], 2).fill(14, 1, 40, 16, 3, 40, AIR).gate(14, 1, 40, 16, 3, 40, 'orange', 2).button(8, 1, 43, 'orange');
		b.start(6, 1, 8, FWD).start(15, 1, 8, FWD).exit(3, 1, 43, 0).exit(15, 1, 43, 1);
		b.star(1, 1, 11).star(18, 1, 2).star(1, 1, 33);
	} },
	// 26 to 29: bubbles
	{ name: 'Bubble post', teach: 'bubbles', hint: 'The bubbles are on Blue\'s side, and the water is on Red\'s.', size: [17, 9, 26], build(b) {
		b.fill(8, 1, 1, 8, 7, 24, GLASS).fill(8, 1, 2, 8, 4, 4, WHITE).vent(0, 2, 3, [1, 0, 0]).fill(11, 1, 0, 15, 4, 0, WHITE).fill(9, 0, 8, 15, 0, 18, WATER);
		b.fill(1, 1, 14, 7, 7, 14, DARK).fill(3, 1, 14, 5, 3, 14, AIR).gate(3, 1, 14, 5, 3, 14, 'purple', 2).button(9, 1, 21, 'purple');
		b.start(4, 1, 9, 0).start(12, 1, 4, FWD).exit(4, 1, 21, 0).exit(9, 1, 24, 1);
		b.star(1, 1, 12).star(12, 2, 13).star(1, 1, 24);
	} },
	{ name: 'Don\'t let go', swap: true, hint: 'Red floats up as high as the bubbles go. What if they came from somewhere else all of a sudden?', size: [19, 14, 30], build(b) {
		b.fill(9, 1, 1, 9, 12, 28, GLASS).fill(9, 1, 2, 9, 4, 4, WHITE).vent(0, 2, 3, [1, 0, 0]);
		b.fill(12, 0, 3, 17, 0, 8, WHITE).fill(12, 8, 0, 17, 11, 0, WHITE).fill(10, 0, 10, 17, 0, 19, WATER).fill(10, 1, 20, 17, 7, 28, DARK).button(10, 8, 22, 'purple');
		b.fill(1, 1, 18, 8, 12, 18, DARK).fill(3, 1, 18, 5, 3, 18, AIR).gate(3, 1, 18, 5, 3, 18, 'purple', 2);
		b.start(4, 1, 9, 0).start(13, 1, 9, 0).exit(4, 1, 24, 0).exit(10, 8, 26, 1);
		b.star(1, 1, 16).star(13, 10, 14).star(17, 1, 1);
	} },
	{ name: 'Pass it on', hint: 'Red gets across first, with Blue\'s help. The bubbles don\'t have to stop there: they go through as many portals as you like.', size: [19, 9, 27], build(b) {
		b.fill(9, 1, 1, 9, 7, 25, GLASS).fill(9, 1, 2, 9, 4, 4, WHITE).vent(0, 2, 3, [1, 0, 0]).fill(1, 1, 6, 3, 7, 8, DARK).fill(1, 1, 8, 3, 4, 8, WHITE); // the pillar's light side looks out over the water
		b.fill(1, 0, 9, 8, 0, 19, WATER).fill(10, 0, 9, 17, 0, 19, WATER).fill(12, 1, 0, 15, 4, 0, WHITE).fill(10, 1, 25, 17, 7, 25, DARK).fill(10, 1, 25, 17, 4, 25, AIR).gate(10, 1, 25, 17, 4, 25, 'purple', 2).fill(10, 1, 26, 17, 4, 26, WHITE).button(17, 1, 22, 'purple');
		b.start(6, 1, 7, 0).start(13, 1, 5, FWD).exit(5, 1, 23, 0).exit(10, 1, 23, 1);
		b.star(8, 1, 1).star(2, 2, 14).star(17, 1, 1);
	} },
	{ name: 'Air mail', hint: 'The box has to get into that shaft. Blue loads it, Red flies it: up, along, and then let go.', size: [21, 14, 28], build(b) {
		b.fill(10, 1, 1, 10, 12, 26, GLASS).fill(10, 1, 3, 10, 4, 6, WHITE).vent(20, 2, 4, [-1, 0, 0]);
		b.fill(5, 0, 3, 7, 0, 8, WHITE).fill(3, 8, 0, 9, 11, 0, WHITE).mark([6.5, 9.5, 1], [0, 0, 1], 'light').box(8, 1, 10);
		b.fill(1, 1, 12, 9, 7, 20, DARK).fill(1, 1, 12, 3, 3, 20, AIR).gate(1, 1, 12, 3, 3, 12, 'green', 2).fill(6, 1, 19, 9, 7, 19, GLASS).fill(6, 1, 19, 6, 7, 19, AIR).button(6, 1, 19, 'green').fill(1, 8, 20, 9, 12, 20, GLASS);
		b.fill(11, 1, 20, 19, 12, 20, DARK).fill(14, 1, 20, 16, 3, 20, AIR).gate(14, 1, 20, 16, 3, 20, 'purple', 2).button(7, 1, 23, 'purple');
		b.start(3, 1, 10, 0).start(15, 1, 9, 0).exit(3, 1, 25, 0).exit(15, 1, 25, 1);
		b.star(1, 1, 1).star(18, 1, 17).star(6, 10, 15);
	} },
	// 30 to 33: the moon button
	{ name: 'One small step', teach: 'moon', hint: 'One holds the button and one goes up. Then send something down that can hold it instead.', size: [13, 11, 23], build(b) {
		b.fill(1, 1, 13, 11, 3, 21, DARK).button(3, 1, 5, 'moon').box(9, 4, 16);
		b.start(5, 1, 2, FWD).start(8, 1, 2, FWD).exit(4, 4, 19, 0).exit(8, 4, 19, 1);
		b.star(11, 1, 11).star(1, 4, 14).star(6, 6, 10);
	} },
	{ name: 'Time and tide', hint: 'Yellow bars are open only while everything is heavy. So take off light and come down heavy. Shout "now!"', size: [15, 12, 29], build(b) {
		b.fill(7, 1, 1, 7, 10, 27, GLASS).fill(1, 0, 8, 6, 0, 16, WATER).fill(8, 0, 8, 13, 0, 16, WATER).gate(1, 1, 16, 6, 10, 16, 'moon', 2, true).gate(8, 1, 16, 13, 10, 16, 'moon', 2, true);
		b.button(10, 1, 4, 'moon').button(4, 1, 21, 'moon');
		b.start(3, 1, 2, FWD).start(11, 1, 2, FWD).exit(3, 1, 25, 0).exit(11, 1, 25, 1);
		b.star(1, 1, 1).star(3, 4, 12).star(13, 1, 24);
	} },
	{ name: 'Fall heavy, fly light', swap: true, hint: 'Light things fly far, but they fall slowly. So when should that button be down, and when not?', size: [14, 14, 36], build(b) {
		b.fill(10, 1, 1, 12, 3, 2, DARK).fill(7, 1, 1, 9, 6, 2, DARK).fill(4, 1, 1, 6, 9, 2, DARK).fill(1, 8, 0, 3, 11, 0, WHITE).fill(4, 0, 3, 6, 0, 6, WHITE).fill(1, 0, 7, 12, 0, 22, WATER).button(11, 1, 5, 'moon');
		b.fill(7, 1, 27, 12, 5, 27, DARK).fill(7, 1, 28, 12, 4, 28, WHITE); // its light side looks the other way
		b.start(8, 1, 4, FWD).start(2, 1, 4, FWD).exit(4, 1, 32, 0).exit(9, 1, 32, 1);
		b.star(1, 1, 2).star(2, 6, 15).star(12, 1, 24);
	} },
	{ name: 'Moonlight', hint: 'Light makes things light here. It takes both pairs of portals to get it there, and the yellow bars want it gone again.', size: [19, 12, 26], build(b) {
		b.fill(9, 1, 1, 9, 10, 24, GLASS).fill(1, 1, 12, 8, 3, 24, DARK).fill(10, 1, 12, 17, 3, 24, DARK).fill(1, 1, 12, 3, 3, 12, WHITE).fill(14, 1, 12, 16, 3, 12, WHITE);
		b.fill(5, 1, 6, 5, 10, 11, DARK).fill(13, 1, 6, 13, 10, 11, DARK); // each hides one light wall from the friend next door
		b.fill(0, 1, 3, 0, 4, 5, WHITE).fill(18, 1, 3, 18, 4, 5, WHITE).emitter(2, 1, 0, [0, 0, 1]).receiver(15, 1, 0, [0, 0, 1], 'moon');
		b.fill(1, 4, 18, 8, 10, 18, DARK).fill(3, 4, 18, 5, 6, 18, AIR).gate(3, 4, 18, 5, 6, 18, 'moon', 2, true).fill(10, 4, 18, 17, 10, 18, DARK).fill(13, 4, 18, 15, 6, 18, AIR).gate(13, 4, 18, 15, 6, 18, 'moon', 2, true);
		b.start(7, 1, 4, FWD).start(11, 1, 4, FWD).exit(4, 4, 22, 0).exit(14, 4, 22, 1);
		b.star(4, 1, 10).star(17, 1, 10).star(8, 4, 16);
	} },
	// 34 to 37: the wind-up mouse
	{ name: 'Mouse post', teach: 'mouse', hint: 'It fits through both holes, but it only goes straight on. Somebody has to turn it round the corner.', size: [17, 8, 22], build(b) {
		b.fill(8, 1, 1, 8, 6, 20, GLASS).fill(8, 1, 5, 8, 1, 5, HOLE).fill(1, 1, 9, 7, 6, 9, DARK).fill(3, 1, 9, 5, 3, 9, AIR).gate(3, 1, 9, 5, 3, 9, 'green', 2);
		b.fill(9, 1, 9, 15, 6, 9, DARK).fill(9, 2, 9, 11, 3, 9, GLASS).fill(10, 1, 9, 10, 1, 9, HOLE).fill(13, 1, 9, 15, 3, 9, AIR).gate(13, 1, 9, 15, 3, 9, 'green', 2).fill(12, 1, 10, 12, 6, 20, GLASS);
		b.button(10, 1, 13, 'green', 6).mouse(4, 1, 2, 180).start(6, 1, 3, FWD).start(13, 1, 3, FWD).exit(4, 1, 16, 0).exit(14, 1, 16, 1);
		b.star(1, 1, 1).star(15, 1, 1).star(1, 1, 19);
	} },
	{ name: 'Round trip', hint: 'Red\'s mouse opens the way for Blue. And Blue can see where it runs to next.', size: [21, 8, 27], build(b) {
		b.fill(9, 1, 1, 9, 6, 9, GLASS).fill(1, 1, 10, 19, 6, 10, DARK).fill(2, 1, 10, 4, 3, 10, AIR).gate(2, 1, 10, 4, 3, 10, 'green', 2).fill(11, 1, 10, 11, 1, 10, HOLE).fill(15, 1, 10, 17, 3, 10, AIR).gate(15, 1, 10, 17, 3, 10, 'purple', 2);
		b.fill(5, 1, 11, 5, 6, 25, GLASS).fill(9, 1, 11, 9, 6, 25, GLASS).fill(13, 1, 11, 13, 6, 25, GLASS).fill(6, 1, 26, 8, 4, 26, WHITE).fill(10, 1, 26, 12, 4, 26, WHITE);
		b.button(11, 1, 13, 'green', 7).button(7, 1, 18, 'purple', 10).mouse(16, 1, 5, 90).start(5, 1, 4, FWD).start(14, 1, 3, FWD).exit(2, 1, 23, 0).exit(16, 1, 23, 1);
		b.star(1, 1, 1).star(19, 1, 1).star(19, 1, 25);
	} },
	{ name: 'Message in a bubble', swap: true, hint: 'Blue has the bubbles, Red has the mouse, and the hole is over there. Mind which way it is looking, and take the bubbles away when it has landed.', size: [25, 9, 30], build(b) {
		b.fill(9, 1, 1, 9, 7, 28, GLASS).fill(9, 1, 2, 9, 4, 4, WHITE).vent(0, 2, 3, [1, 0, 0]).fill(10, 1, 0, 17, 4, 0, WHITE).fill(10, 0, 9, 23, 0, 18, WATER);
		b.fill(10, 1, 20, 23, 7, 20, GLASS).fill(13, 1, 20, 13, 1, 20, HOLE).button(13, 1, 24, 'green', 7).mouse(12, 1, 5, 270);
		b.fill(20, 1, 1, 20, 7, 8, DARK).fill(20, 1, 3, 20, 3, 5, AIR).gate(20, 1, 3, 20, 3, 5, 'green', 0).fill(20, 1, 9, 23, 7, 9, DARK).fill(1, 1, 14, 8, 7, 14, DARK).fill(3, 1, 14, 5, 3, 14, AIR).gate(3, 1, 14, 5, 3, 14, 'green', 2);
		b.start(5, 1, 8, 0).start(14, 1, 6, FWD).exit(4, 1, 20, 0).exit(22, 1, 2, 1);
		b.star(1, 1, 12).star(10, 2, 13).star(1, 1, 27);
	} },
	{ name: 'Photo finish', hint: 'Two mice, two buttons, and one second when both are down. Red\'s mouse has the longer way, so who goes first?', size: [19, 9, 31], build(b) {
		b.fill(9, 1, 1, 9, 7, 29, GLASS).fill(1, 1, 9, 17, 7, 9, GLASS).fill(4, 1, 10, 4, 7, 29, GLASS).fill(14, 1, 10, 14, 7, 29, GLASS).fill(2, 1, 9, 2, 1, 9, HOLE).fill(16, 1, 9, 16, 1, 9, HOLE);
		b.fill(6, 1, 9, 8, 3, 9, AIR).gate(6, 1, 9, 8, 3, 9, ['green', 'green2'], 2).fill(10, 1, 9, 12, 3, 9, AIR).gate(10, 1, 9, 12, 3, 9, ['green', 'green2'], 2);
		b.button(2, 1, 12, 'green', 1.2).fill(1, 0, 14, 3, 0, 29, WATER).mouse(2, 1, 5, 270);
		b.fill(15, 1, 15, 17, 4, 15, WHITE).fill(15, 1, 16, 17, 4, 16, DARK).fill(15, 1, 30, 17, 4, 30, WHITE).button(16, 1, 23, 'green2', 1.2).fill(15, 0, 17, 17, 0, 20, WATER).mouse(16, 1, 5, 90);
		b.start(6, 1, 3, FWD).start(12, 1, 3, FWD).exit(6, 1, 25, 0).exit(12, 1, 25, 1);
		b.star(8, 1, 1).star(17, 1, 1).star(8, 1, 28);
	} },
	// 38 to 41: the watcher
	{ name: 'Right behind you', teach: 'watcher', hint: 'One carries the box in front of them. The other one stays close behind.', size: [9, 7, 26], build(b) {
		b.fill(1, 1, 8, 2, 5, 17, DARK).fill(6, 1, 8, 7, 5, 17, DARK).watcher(4, 1, 24, [0, 0, -1]).fill(3, 3, 23, 5, 5, 24, DARK).box(7, 1, 5); // a roof and a wall: nothing gets at it from behind or above
		b.start(1, 1, 2, FWD).start(7, 1, 2, FWD).exit(1, 1, 21, 0).exit(7, 1, 21, 1);
		b.star(1, 1, 6).star(1, 1, 24).star(7, 1, 24);
	} },
	{ name: 'Heads up', teach: 'behind', throws: true, hint: 'Red can see what is right above Blue\'s watcher. And Blue can see what is right behind Red\'s.', size: [19, 11, 28], build(b) {
		b.fill(9, 1, 1, 9, 9, 26, GLASS).fill(1, 1, 10, 2, 9, 15, DARK).fill(6, 1, 10, 8, 9, 10, DARK).fill(6, 1, 11, 8, 9, 15, GLASS).fill(3, 4, 10, 5, 9, 15, DARK).watcher(4, 1, 19, [0, 0, -1]).fill(3, 10, 18, 5, 10, 20, WHITE).fill(6, 0, 4, 8, 0, 7, WHITE);
		b.fill(10, 1, 10, 12, 9, 18, DARK).fill(16, 1, 10, 17, 9, 17, DARK).fill(13, 4, 10, 15, 9, 17, DARK).watcher(14, 1, 19, [0, 0, -1]).fill(13, 1, 22, 15, 4, 22, WHITE).fill(0, 1, 20, 0, 4, 24, WHITE).box(6, 1, 24);
		b.start(7, 1, 2, FWD).start(11, 1, 5, FWD).exit(2, 1, 25, 0).exit(11, 1, 25, 1);
		b.star(1, 1, 1).star(17, 1, 1).star(17, 1, 25);
	} },
	{ name: 'You light mine', teach: 'dazzle', hint: 'Nobody can cross the water and blind their own watcher at the same time. So who can?', size: [19, 9, 30], build(b) {
		b.fill(9, 1, 1, 9, 7, 28, GLASS).fill(9, 1, 8, 9, 7, 17, DARK).fill(1, 0, 9, 8, 0, 14, WATER).fill(10, 0, 9, 17, 0, 14, WATER).emitter(18, 1, 3, [-1, 0, 0]).fill(0, 1, 2, 0, 4, 8, WHITE).fill(18, 1, 6, 18, 4, 8, WHITE).fill(13, 1, 0, 15, 4, 0, WHITE);
		b.fill(1, 1, 18, 2, 7, 22, DARK).fill(0, 1, 15, 0, 4, 17, WHITE).fill(6, 1, 18, 8, 7, 22, GLASS).watcher(4, 1, 25, [0, 0, -1]).emitter(4, 1, 0, [0, 0, 1]).gate(3, 1, 1, 5, 3, 1, 'purple', 2);
		b.fill(16, 1, 18, 17, 7, 22, DARK).fill(18, 1, 15, 18, 4, 17, WHITE).fill(10, 1, 18, 12, 7, 22, GLASS).watcher(14, 1, 25, [0, 0, -1]).button(11, 1, 26, 'purple');
		b.start(7, 1, 6, FWD).start(11, 1, 6, FWD).exit(1, 1, 27, 0).exit(17, 1, 27, 1);
		b.star(1, 1, 1).star(17, 1, 1).star(8, 1, 27);
	} },
	{ name: 'Class of two', hint: 'A mouse, a box, some bubbles, a watcher and the moon. You have done all of it before, just not at once.', size: [19, 13, 54], build(b) {
		b.fill(9, 1, 1, 9, 11, 12, GLASS).fill(4, 1, 1, 4, 11, 4, DARK).fill(4, 1, 5, 4, 11, 12, GLASS).fill(1, 1, 0, 3, 4, 0, WHITE).fill(18, 1, 5, 18, 4, 11, WHITE).fill(16, 1, 1, 16, 11, 12, GLASS).fill(16, 1, 8, 16, 1, 8, HOLE).button(2, 1, 6, 'green', 7).mouse(13, 1, 4, 180);
		b.fill(1, 1, 13, 17, 11, 13, DARK).fill(5, 1, 13, 7, 3, 13, AIR).gate(5, 1, 13, 7, 3, 13, 'green', 2).fill(12, 1, 13, 14, 3, 13, AIR).gate(12, 1, 13, 14, 3, 13, 'green', 2); // a mouse opens the way
		b.fill(8, 1, 14, 10, 4, 14, WHITE).vent(15, 12, 17, [0, -1, 0]).fill(14, 0, 16, 16, 0, 18, WHITE).fill(1, 0, 21, 17, 0, 31, WATER).box(3, 1, 19).watcher(9, 1, 38, [0, 0, -1]); // bubbles, right into the watcher's eyes
		b.button(16, 1, 41, 'moon').fill(1, 1, 45, 13, 3, 52, DARK).gate(1, 4, 45, 13, 11, 45, 'moon', 2, true).fill(14, 1, 45, 14, 11, 52, DARK).fill(15, 4, 45, 17, 11, 52, DARK).gate(15, 1, 45, 17, 3, 45, 'orange', 2).button(3, 4, 49, 'orange'); // up light, in heavy
		b.start(6, 1, 8, FWD).start(11, 1, 8, FWD).exit(16, 1, 50, 0).exit(7, 4, 50, 1);
		b.star(8, 1, 1).star(1, 1, 34).star(12, 4, 51);
	} },
];

// swap: the two robots trade places, words included, so that each of them is about as often the one who waits
for (const r of COOP) if (r.swap) { const build = r.build; r.hint = r.hint.replace(/Red|Blue/g, q => q === 'Red' ? 'Blue' : 'Red'); r.build = b => { build(b); b.room.starts.reverse(); for (const e of b.room.exits) if (e.who != null) e.who = 1 - e.who; }; }

// Battles for two: the first robot to score wins. Each arena is built twice, the second time turned halfway round, so neither robot has the better side.
const arena = (name, hint, size, plan) => ({ name, hint, duel: 5, teach: 'duel', size, build(b) {
	const [W, , D] = size, a = {
		fill(x0, y0, z0, x1, y1, z1, t) { b.fill(x0, y0, z0, x1, y1, z1, t).fill(W - 1 - x1, y0, D - 1 - z1, W - 1 - x0, y1, D - 1 - z0, t); return a; },
		start(x, y, z, yaw) { b.start(x, y, z, yaw).start(W - 1 - x, y, D - 1 - z, yaw + 180); return a; },
		pad(x, y, z, v) { b.pad(x, y, z, v).pad(W - 1 - x, y, D - 1 - z, v); return a; },
		box(x, y, z) { b.box(x, y, z).box(W - 1 - x, y, D - 1 - z); return a; },
		vent(x, y, z, d) { b.vent(x, y, z, d).vent(W - 1 - x, y, D - 1 - z, [-d[0], d[1], -d[2]]); return a; },
	}; plan(a, b);
} });
const ARENAS = [
	arena('Hall of mirrors', 'A zap bounces off a mirror. So does the one you just fired.', [17, 7, 23], (a, b) => {
		a.fill(0, 1, 7, 0, 4, 15, MIRROR); // a long mirror on each side, so a zap can go round the block in the middle
		a.fill(0, 1, 2, 0, 3, 5, WHITE).fill(16, 1, 2, 16, 3, 5, WHITE).fill(3, 1, 0, 13, 4, 0, WHITE);
		b.fill(6, 1, 10, 10, 3, 12, DARK).fill(6, 3, 10, 10, 3, 12, WHITE); // the block in the middle: jump up there from a pad
		a.fill(3, 1, 5, 4, 2, 5, DARK).fill(12, 1, 5, 13, 2, 5, DARK).fill(8, 1, 6, 8, 2, 7, DARK);
		a.pad(3, 1, 10, 12.6).start(8, 1, 2, FWD).start(2, 1, 2, FWD).start(14, 1, 2, FWD);
	}),
	arena('Pool party', 'Falling in counts. Look up: the ceiling takes portals.', [19, 9, 19], (a, b) => {
		b.fill(4, 0, 4, 14, 0, 14, WATER).fill(8, 0, 8, 10, 0, 10, WHITE).fill(3, 8, 3, 15, 8, 15, WHITE); // an island in a pool under a white ceiling
		a.fill(5, 0, 8, 6, 0, 10, DARK).fill(8, 0, 4, 10, 0, 6, DARK); // stepping stones
		a.fill(3, 1, 0, 15, 4, 0, WHITE).fill(0, 1, 6, 0, 4, 12, WHITE);
		b.fill(9, 1, 9, 9, 2, 9, DARK); a.fill(5, 1, 3, 7, 1, 3, DARK).fill(13, 1, 2, 13, 2, 3, DARK).fill(2, 1, 5, 2, 2, 6, DARK);
		a.pad(1, 1, 9, 15).start(9, 1, 1, FWD).start(1, 1, 1, FWD).start(17, 1, 1, FWD);
	}),
	arena('Moon base', 'Somebody should press that button.', [17, 11, 21], (a, b) => {
		b.fill(7, 1, 9, 9, 1, 11, DARK).button(8, 2, 10, 'moon', 8); // step on it and everybody floats for a while
		a.fill(1, 4, 1, 5, 4, 4, GLASS).fill(11, 4, 1, 15, 4, 4, GLASS).fill(6, 7, 1, 10, 7, 3, DARK).vent(3, 0, 6, [0, 1, 0]); // glass shelves with a stream of bubbles up to them
		a.fill(4, 1, 0, 12, 9, 0, WHITE).fill(0, 1, 8, 0, 8, 12, WHITE); a.fill(5, 1, 6, 5, 3, 6, DARK).fill(11, 1, 5, 11, 2, 6, DARK).fill(13, 1, 8, 14, 2, 8, DARK).fill(8, 1, 5, 8, 2, 5, DARK);
		a.start(8, 1, 2, FWD).start(2, 1, 2, FWD).start(14, 1, 2, FWD);
	}),
	arena('Rabbit holes', 'Crouch to get into the holes. Boxes stop zaps, and boxes fly.', [17, 5, 19], (a, b) => {
		a.fill(3, 1, 5, 7, 3, 5, DARK).fill(5, 1, 5, 5, 1, 5, AIR).fill(3, 2, 5, 4, 3, 5, GLASS).fill(10, 1, 5, 13, 3, 5, DARK).fill(12, 1, 5, 12, 1, 5, AIR); // walls with a hole at the bottom, and a window
		a.fill(1, 1, 8, 3, 3, 8, DARK).fill(2, 1, 8, 2, 1, 8, AIR).fill(5, 1, 7, 5, 3, 8, DARK).fill(5, 1, 8, 5, 1, 8, AIR);
		b.fill(7, 1, 9, 9, 3, 9, DARK); a.fill(4, 1, 0, 12, 3, 0, WHITE).fill(0, 1, 2, 0, 3, 7, WHITE);
		a.box(6, 1, 2).box(10, 1, 2).start(8, 1, 1, FWD).start(2, 1, 1, FWD).start(14, 1, 1, FWD);
	}),
];

const api = { SOLO, COOP, ARENAS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ROOMS = api;
})(typeof window !== 'undefined' ? window : globalThis);
