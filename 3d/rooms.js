// Rooms for Portal Bots 3D. Every number is a block. x goes right, y goes up, z goes away from the start.
// A robot jumps 1.1 m up and about 4.5 m across, so 5 m of water or a 2 m step needs a portal.
(function (root) {
'use strict';
const { WHITE, DARK, GLASS, WATER, AIR, MIRROR, HOLE } = typeof module !== 'undefined' && module.exports ? require('./sim.js') : root.PB;
const FWD = 180; // looking along +z

// The 1 Player rooms, in chapters. Each chapter brings something new, explains it in its first room, and then puts it together with everything from before it. The chapters' keys pick what test/play-rooms-3d.js runs.
const PORTALS = [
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
	{ name: 'In the way', hint: 'These gates open when the light doesn\'t reach its target. You can stand in the light and shoot from there.', size: [15, 9, 21], build(b) {
		b.fill(1, 1, 13, 13, 7, 13, DARK).fill(6, 1, 13, 8, 3, 13, AIR).gate(6, 1, 13, 8, 3, 13, 'orange', 2, true);
		b.emitter(0, 1, 9, [1, 0, 0]).receiver(14, 1, 9, [-1, 0, 0], 'orange').box(11, 1, 17);
		b.fill(1, 1, 1, 4, 7, 4, DARK).fill(1, 1, 1, 4, 3, 3, AIR).gate(4, 1, 1, 4, 3, 3, 'orange', 0, true);
		b.fill(6, 1, 0, 11, 4, 0, WHITE).fill(14, 1, 2, 14, 4, 6, WHITE).fill(1, 1, 20, 3, 4, 20, WHITE);
		b.start(8, 1, 4, FWD).exit(2, 1, 2);
		b.star(1, 1, 12).star(13, 1, 1).star(12, 1, 19);
	} },
	{ name: 'Lost and found', hint: 'What falls in the water goes back to where it came from. Who says it has to fall in from here?', size: [17, 10, 24], build(b) {
		b.fill(1, 1, 1, 4, 3, 4, DARK).button(2, 4, 2, 'green').box(2, 4, 2).pad(6, 1, 3, 11.6); // the box lives on the green button
		b.fill(3, 0, 9, 5, 0, 11, WHITE).button(4, 1, 10, 'purple').fill(11, 0, 6, 15, 0, 12, WATER).fill(10, 1, 6, 10, 8, 13, GLASS).fill(11, 9, 6, 15, 9, 12, WHITE);
		b.fill(1, 1, 14, 15, 8, 14, DARK).fill(2, 1, 14, 5, 4, 14, GLASS).fill(11, 1, 14, 14, 6, 14, GLASS).fill(7, 1, 14, 9, 3, 14, AIR).gate(7, 1, 14, 9, 3, 14, 'purple', 2);
		b.fill(1, 1, 19, 15, 8, 19, DARK).fill(7, 1, 19, 9, 3, 19, AIR).gate(7, 1, 19, 9, 3, 19, 'green', 2);
		b.start(9, 1, 3, FWD).exit(8, 1, 21);
		b.star(4, 4, 1).star(1, 1, 12).star(14, 1, 17);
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
];
const TRICKS = [
	{ name: 'Bank shot', hint: 'A shot bounces off a mirror. What you see in the middle of the mirror is what you hit. If you see yourself there, don\'t shoot.', size: [15, 12, 20], build(b) {
		b.fill(1, 1, 1, 13, 2, 18, DARK).fill(1, 2, 8, 6, 2, 13, AIR).fill(1, 1, 8, 6, 1, 13, WATER);
		b.fill(7, 3, 1, 13, 10, 13, DARK).fill(8, 3, 13, 10, 6, 13, WHITE).fill(5, 3, 19, 9, 6, 19, MIRROR); // the light wall round the corner, and the mirror that shows it
		b.fill(1, 3, 0, 6, 6, 0, WHITE).fill(0, 3, 2, 0, 6, 5, WHITE).fill(2, 11, 2, 5, 11, 5, WHITE);
		b.fill(11, 3, 14, 13, 6, 18, DARK).fill(14, 7, 14, 14, 10, 18, WHITE);
		b.start(4, 3, 3, FWD).exit(12, 7, 16);
		b.star(1, 3, 1).star(1, 3, 17).star(12, 7, 14);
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
	{ name: 'There and back', hint: 'Two mirrors, one after the other: look for the picture inside the picture. What you can see that way from here, you can see from over there too.', size: [21, 10, 13], build(b) {
		b.fill(1, 1, 1, 5, 2, 3, DARK).fill(1, 1, 4, 6, 1, 11, WATER).fill(7, 1, 1, 19, 8, 7, DARK).fill(6, 1, 1, 6, 1, 3, WATER).fill(6, 1, 8, 11, 1, 11, WATER).fill(12, 1, 8, 19, 2, 11, DARK);
		b.fill(5, 3, 12, 9, 7, 12, MIRROR).fill(8, 3, 7, 11, 7, 7, MIRROR).fill(12, 3, 12, 15, 6, 12, WHITE).fill(1, 3, 0, 5, 7, 0, WHITE).mark([14.5, 4.5, 12], [0, 0, -1], 'target');
		b.emitter(2, 6, 12, [0, 0, -1]).mark([2.5, 6.5, 1], [0, 0, 1], 'light').receiver(14, 4, 7, [0, 0, 1], 'orange').fill(16, 3, 8, 16, 8, 11, DARK).fill(16, 3, 9, 16, 5, 10, AIR).gate(16, 3, 9, 16, 5, 10, 'orange', 0);
		b.start(4, 3, 2, FWD).exit(18, 3, 9);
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
	{ name: 'Doorstop', hint: 'You have one light and two targets. Gates never close on something that stands in the doorway.', size: [17, 10, 26], build(b) {
		b.fill(16, 1, 4, 16, 6, 11, WHITE).emitter(0, 3, 5, [1, 0, 0]).receiver(0, 3, 9, [1, 0, 0], 'orange').mark([16, 3.5, 5.5], [-1, 0, 0], 'light').mark([16, 3.5, 9.5], [-1, 0, 0], 'target');
		b.fill(1, 1, 12, 15, 8, 12, DARK).fill(7, 1, 12, 9, 4, 12, AIR).gate(7, 1, 12, 9, 4, 12, 'orange', 2);
		b.fill(5, 1, 0, 11, 6, 0, WHITE).mark([8.5, 3.5, 1], [0, 0, 1], 'target').fill(1, 1, 1, 3, 3, 3, DARK).fill(1, 4, 0, 3, 7, 0, WHITE).box(2, 4, 2); // the box is up on a ledge
		b.fill(1, 0, 13, 2, 0, 14, WATER).fill(1, 1, 21, 15, 8, 21, DARK).receiver(8, 3, 21, [0, 0, -1], 'purple').fill(12, 1, 21, 14, 3, 21, AIR).gate(12, 1, 21, 14, 3, 21, 'purple', 2);
		b.start(12, 1, 3, FWD).exit(13, 1, 23);
		b.star(1, 4, 3).star(15, 1, 1).star(2, 1, 18);
	} },
	{ name: 'The whole lot', ducks: true, hint: 'Mirror, box, light, a crawl, a bounce and a long flight. Take them one at a time.', size: [23, 16, 22], build(b) {
		b.fill(1, 1, 1, 21, 2, 20, DARK).fill(1, 2, 9, 21, 2, 13, AIR).fill(1, 1, 9, 21, 1, 13, WATER).fill(1, 3, 0, 6, 6, 0, WHITE);
		b.fill(1, 3, 14, 7, 14, 14, DARK).fill(1, 4, 14, 3, 6, 14, GLASS).fill(7, 3, 14, 7, 14, 20, DARK).fill(4, 3, 15, 6, 6, 15, WHITE).fill(1, 3, 21, 6, 6, 21, MIRROR).box(3, 3, 18); // the box room
		b.emitter(0, 3, 7, [1, 0, 0]).fill(11, 3, 1, 11, 14, 8, DARK).receiver(11, 3, 7, [-1, 0, 0], 'orange').fill(11, 3, 1, 11, 3, 2, AIR).gate(11, 3, 1, 11, 3, 2, 'orange', 0, true);
		b.fill(12, 3, 8, 21, 6, 8, DARK).pad(14, 3, 4, 17).fill(17, 2, 2, 20, 2, 5, WHITE).fill(13, 9, 0, 16, 12, 0, WHITE).fill(22, 3, 2, 22, 6, 5, WHITE); // the pad room
		b.start(5, 3, 3, FWD).exit(14, 3, 18);
		b.star(10, 3, 1).star(1, 3, 20).star(14, 9, 4);
	} },
];
const SOLO_BOMB = [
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
	{ name: 'After you', throws: true, hint: 'You can\'t hold on to it while you fly. But it flies just as well as you do.', size: [13, 22, 30], build(b) {
		b.fill(1, 1, 1, 11, 9, 4, DARK).fill(1, 0, 5, 11, 0, 10, WHITE).fill(1, 0, 11, 11, 0, 14, WATER).fill(1, 1, 15, 11, 2, 28, DARK).fill(1, 16, 0, 11, 19, 0, WHITE).fill(1, 10, 7, 11, 15, 7, GLASS); // the glass stops a throw
		b.bomb(9, 10, 2, 30, 'grab').button(3, 3, 21, 'green').fill(1, 3, 25, 11, 20, 25, DARK).fill(7, 3, 25, 9, 5, 25, AIR).gate(7, 3, 25, 9, 5, 25, 'green', 2);
		b.start(5, 10, 2, FWD).exit(8, 3, 27);
		b.star(1, 10, 1).star(1, 1, 9).star(11, 3, 16);
	} },
	{ name: 'Hands off', hint: 'Five seconds, once you lift it. So who says you have to lift it?', size: [19, 12, 25], build(b) {
		const shaft = (x, z, ch) => b.fill(x - 1, 1, z - 1, x + 2, 10, z + 2, GLASS).fill(x, 1, z, x + 1, 10, z + 1, AIR).fill(x, 0, z, x + 1, 0, z + 1, WHITE).fill(x, 11, z, x + 1, 11, z + 1, WHITE).button(x + .5, 1, z + .5, ch); // glass all round, up to the light ceiling
		b.fill(3, 0, 5, 5, 0, 7, WHITE).bomb(4, 1, 6, 5, 'grab');
		b.fill(1, 1, 12, 17, 10, 12, DARK).fill(7, 1, 12, 16, 7, 12, GLASS).fill(2, 1, 12, 4, 3, 12, AIR).gate(2, 1, 12, 4, 3, 12, 'green', 2); shaft(12, 6, 'green'); shaft(12, 15, 'purple');
		b.fill(1, 1, 20, 17, 10, 20, DARK).fill(2, 1, 20, 4, 3, 20, AIR).gate(2, 1, 20, 4, 3, 20, 'purple', 2);
		b.start(8, 1, 2, FWD).exit(3, 1, 22);
		b.star(16, 1, 1).star(1, 1, 10).star(16, 1, 18);
	} },
	{ name: 'Arm\'s length', hint: 'You need it on the button and past the gate. Stand in the doorway, and see how far you can reach.', size: [17, 8, 22], build(b) {
		b.button(1, 1, 5, 'green').fill(0, 1, 3, 0, 4, 8, WHITE).fill(16, 1, 7, 16, 4, 10, WHITE).bomb(8, 1, 3, 40, 'grab');
		b.fill(1, 1, 11, 15, 6, 11, DARK).fill(14, 1, 11, 14, 3, 11, AIR).gate(14, 1, 11, 14, 3, 11, 'green', 2);
		b.fill(1, 1, 17, 15, 6, 17, DARK).fill(2, 1, 17, 4, 3, 17, AIR).gate(2, 1, 17, 4, 3, 17, 'purple', 2).button(11, 1, 14, 'purple');
		b.start(8, 1, 7, 0).exit(3, 1, 19);
		b.star(1, 1, 1).star(15, 1, 1).star(1, 1, 13);
	} },
	{ name: 'Sent home', ducks: true, hint: 'It takes a while to crawl back. There is a faster way home, and it hurts a bit.', size: [19, 9, 22], build(b) {
		b.fill(1, 1, 8, 17, 7, 14, DARK).fill(4, 1, 8, 4, 1, 9, AIR).fill(4, 1, 9, 15, 1, 9, AIR).fill(15, 1, 10, 15, 1, 11, AIR).fill(4, 1, 11, 15, 1, 11, AIR).fill(4, 1, 12, 4, 1, 13, AIR).fill(4, 1, 13, 15, 1, 13, AIR).fill(15, 1, 14, 15, 1, 14, AIR); // the crawl: there, back and there again
		b.fill(13, 1, 1, 13, 7, 7, DARK).fill(13, 1, 3, 13, 3, 5, AIR).gate(13, 1, 3, 13, 3, 5, 'green', 0).bomb(10, 1, 6, 12, 'green').box(2, 1, 2).fill(5, 1, 0, 11, 4, 0, WHITE).fill(0, 1, 3, 0, 4, 6, WHITE);
		b.button(3, 1, 18, 'green').fill(2, 1, 21, 9, 4, 21, MIRROR);
		b.start(8, 1, 4, FWD).exit(16, 1, 4);
		b.star(11, 1, 1).star(9, 1, 11).star(16, 1, 20);
	} },
	{ name: 'Fuse box', ducks: true, hint: 'The light lights the fuse and opens the gate. In the tunnel you stand in your own light, so light it when you are out.', size: [19, 11, 36], build(b) {
		b.fill(1, 1, 1, 4, 4, 3, DARK).fill(0, 5, 1, 0, 8, 4, WHITE).box(2, 5, 2).button(3, 1, 8, 'green'); // the box on its ledge
		b.emitter(0, 1, 5, [1, 0, 0]).fill(18, 1, 3, 18, 4, 8, WHITE).fill(6, 1, 0, 12, 4, 0, WHITE).mark([18, 2, 5.5], [-1, 0, 0], 'light').mark([9.5, 2, 1], [0, 0, 1], 'target');
		b.fill(1, 1, 11, 17, 9, 25, DARK).fill(9, 1, 11, 9, 1, 25, AIR).gate(9, 1, 18, 9, 1, 18, 'green', 2).receiver(9, 1, 35, [0, 0, -1], 'orange');
		b.fill(14, 1, 26, 14, 9, 34, DARK).fill(14, 1, 29, 14, 3, 31, AIR).gate(14, 1, 29, 14, 3, 31, 'orange', 0).bomb(5, 1, 30, 6, 'orange');
		b.start(9, 1, 7, FWD).exit(16, 1, 30);
		b.star(4, 5, 1).star(17, 1, 1).star(2, 1, 33);
	} },
];
const SOLO_CLOCK = [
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
	{ name: 'Wait for it', ducks: true, hint: 'The trapdoor closes when the time is up. Where would you like to be then?', size: [13, 19, 26], build(b) {
		b.button(3, 1, 3, 'green', 3).fill(0, 1, 1, 0, 4, 7, WHITE).fill(0, 1, 15, 0, 4, 21, WHITE);
		b.fill(4, 1, 18, 8, 17, 22, GLASS).fill(5, 1, 19, 7, 17, 21, AIR).fill(4, 1, 19, 4, 3, 21, AIR).gate(5, 5, 19, 7, 5, 21, 'green', 1).pad(6, 1, 20, 21); // the chute, with a trapdoor in it
		b.fill(9, 1, 17, 11, 5, 24, DARK).fill(9, 6, 17, 11, 17, 17, GLASS).fill(9, 6, 18, 9, 17, 22, GLASS).fill(8, 6, 20, 9, 6, 20, AIR).fill(9, 6, 23, 9, 17, 24, GLASS); // a low way out, just over the trapdoor
		b.start(6, 1, 6, FWD).exit(10, 6, 20);
		b.star(11, 1, 1).star(1, 1, 12).star(6, 12, 20);
	} },
	{ name: 'Touch and go', hint: 'A portal can lie right on top of a button. Then you press it on your way through.', size: [13, 20, 24], build(b) {
		b.fill(1, 1, 1, 11, 9, 4, DARK).fill(1, 19, 1, 11, 19, 4, WHITE).fill(2, 0, 5, 7, 0, 9, WHITE).button(4, 1, 7, 'green', 1).fill(12, 1, 6, 12, 4, 12, WHITE);
		b.fill(1, 7, 12, 11, 7, 22, DARK).fill(1, 8, 11, 11, 18, 11, DARK).fill(1, 7, 11, 11, 7, 11, DARK).fill(5, 7, 15, 7, 7, 17, AIR).gate(5, 7, 15, 7, 7, 17, 'green', 1).fill(5, 0, 15, 7, 0, 17, WHITE); // the room upstairs
		b.start(9, 1, 10, 20).exit(3, 8, 20);
		b.star(1, 10, 1).star(1, 1, 21).star(10, 8, 21);
	} },
	{ name: 'Domino', hint: 'You only get to press the button. The box has to do the rest, so lay out its way first. What falls in the water goes back up.', size: [19, 19, 26], build(b) {
		b.fill(2, 1, 2, 5, 17, 5, GLASS).fill(2, 1, 2, 5, 17, 2, DARK).fill(3, 1, 3, 4, 17, 4, AIR).fill(3, 0, 3, 4, 0, 4, WHITE).gate(3, 14, 3, 4, 14, 4, 'green', 1).box(3.5, 15, 3.5).button(9, 1, 5, 'green', 2); // the box in its tower
		b.fill(1, 0, 8, 17, 0, 24, WATER).fill(11, 0, 19, 14, 0, 22, DARK).fill(11, 1, 19, 14, 3, 22, GLASS).fill(11, 1, 22, 14, 17, 22, DARK).fill(12, 1, 20, 13, 3, 21, AIR).button(12.5, 1, 20.5, 'purple'); // and where it has to go
		b.fill(1, 1, 10, 17, 7, 10, GLASS).fill(12, 7, 0, 13, 17, 0, WHITE).fill(7, 7, 0, 8, 17, 0, WHITE).fill(15, 1, 1, 15, 17, 7, DARK).fill(15, 1, 3, 15, 3, 5, AIR).gate(15, 1, 3, 15, 3, 5, 'purple', 0);
		b.start(9, 1, 7, 0).exit(17, 1, 4);
		b.star(1, 1, 1).star(14, 1, 1).star(1, 1, 7);
	} },
	{ name: 'Rush hour', throws: true, hint: 'The bomb can open the bars for itself, and you can do the same. The way out is back where you started, and you know the quickest way there.', size: [13, 20, 28], build(b) {
		b.fill(1, 1, 1, 11, 9, 4, DARK).fill(1, 12, 0, 7, 15, 0, WHITE).fill(1, 0, 5, 7, 0, 10, WHITE).button(4, 1, 6, 'green', 1.6).fill(1, 0, 11, 11, 0, 16, WATER).fill(1, 1, 12, 11, 7, 12, GLASS).fill(1, 1, 17, 11, 2, 26, DARK).gate(1, 1, 14, 11, 18, 14, 'green', 2);
		b.fill(8, 10, 1, 8, 18, 4, DARK).fill(8, 10, 2, 8, 12, 3, AIR).gate(8, 10, 2, 8, 12, 3, 'purple', 0).bomb(6, 10, 1, 26, 'grab').button(9, 3, 22, 'purple');
		b.start(3, 10, 2, FWD).exit(10, 10, 2);
		b.star(1, 10, 1).star(10, 1, 6).star(1, 3, 25);
	} },
];
const SOLO_BUBBLES = [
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
	{ name: 'What goes up', hint: 'The bubbles carry you to the top. From up there, what would happen if they stopped?', size: [13, 15, 30], build(b) {
		b.vent(0, 2, 3, [1, 0, 0]).fill(12, 1, 1, 12, 4, 6, WHITE).fill(3, 0, 6, 9, 0, 9, WHITE).fill(3, 11, 0, 9, 12, 0, WHITE).fill(1, 9, 1, 11, 9, 4, DARK); // the shelf hides the high light wall from the floor
		b.fill(1, 0, 11, 11, 0, 18, WATER).fill(1, 11, 12, 11, 13, 12, DARK); // the wall that hangs down stops bubbles from up there, but not somebody who falls
		b.start(6, 1, 2, FWD).exit(6, 1, 26);
		b.star(1, 1, 9).star(11, 1, 9).star(1, 1, 28);
	} },
	{ name: 'Worth getting wet', hint: 'The bubbles don\'t take you anywhere. But look back before you fall in, and remember that your portals stay where they are.', size: [15, 10, 30], build(b) {
		b.vent(0, 2, 3, [1, 0, 0]).fill(14, 1, 1, 14, 4, 6, WHITE).fill(3, 1, 0, 7, 4, 0, WHITE).fill(1, 0, 8, 9, 0, 28, WATER);
		b.fill(10, 1, 8, 10, 8, 28, DARK).fill(11, 1, 8, 13, 8, 15, DARK).fill(10, 1, 21, 10, 5, 24, GLASS).fill(14, 1, 17, 14, 4, 20, WHITE); // the room next door, and the window that shows its light wall from the far end only
		b.start(6, 1, 5, FWD).exit(12, 1, 26);
		b.star(12, 1, 1).star(6, 2, 14).star(12, 1, 17);
	} },
	{ name: 'Mind your head', ducks: true, hint: 'Send the bomb first and keep your head down. When it hangs over its button, take the bubbles away.', size: [13, 10, 35], build(b) {
		b.fill(1, 1, 1, 11, 2, 33, DARK).fill(1, 2, 8, 11, 2, 20, AIR).fill(1, 1, 8, 11, 1, 20, WATER).vent(0, 4, 3, [1, 0, 0]).fill(12, 3, 1, 12, 6, 6, WHITE).fill(3, 3, 0, 9, 6, 0, WHITE).mark([6.5, 4.5, 1], [0, 0, 1], 'target').bomb(3, 3, 6, 50, 'grab');
		for (const z of [11, 16]) b.fill(1, 1, z, 11, 8, z, DARK).fill(5, 4, z, 7, 4, z, AIR); // slits, one block high
		b.fill(4, 1, 26, 8, 8, 30, GLASS).fill(5, 1, 27, 7, 8, 29, AIR).fill(5, 4, 26, 7, 4, 26, AIR).button(6, 1, 29, 'green').fill(0, 6, 21, 0, 8, 24, WHITE).fill(5, 0, 27, 7, 0, 29, WATER).fill(6, 0, 29, 6, 0, 29, DARK); // the bomb's cage
		b.fill(1, 3, 31, 11, 8, 31, DARK).fill(1, 3, 31, 3, 5, 31, AIR).gate(1, 3, 31, 3, 5, 31, 'green', 2);
		b.start(6, 3, 5, FWD).exit(2, 3, 33);
		b.star(1, 3, 1).star(10, 3, 23).star(9, 3, 33);
	} },
];
const SOLO_MOON = [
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
	{ name: 'Sink like a stone', hint: 'You are too light for that chimney, and too heavy to get up to it. From up there, what could you do about the box?', size: [17, 15, 24], build(b) {
		b.fill(3, 0, 3, 5, 0, 5, WHITE).button(4, 1, 4, 'moon').box(8, 1, 3).fill(1, 11, 23, 3, 14, 23, WHITE);
		b.fill(9, 1, 7, 15, 3, 9, DARK).fill(9, 1, 10, 15, 6, 12, DARK).fill(9, 1, 13, 15, 9, 15, DARK); // three high steps
		b.fill(9, 1, 16, 13, 9, 20, GLASS).fill(10, 1, 17, 12, 9, 19, AIR).fill(1, 0, 14, 8, 0, 22, WATER).vent(13, 3, 18, [-1, 0, 0]).fill(9, 2, 17, 9, 5, 19, AIR).gate(10, 1, 17, 12, 1, 19, 'moon', 1, true); // the chimney: the bubbles blow out of it at the side, over the water, and its trapdoor is shut while you are light
		b.start(12, 1, 4, 90).exit(11, 1, 18);
		b.star(1, 1, 12).star(15, 4, 8).star(15, 10, 14);
	} },
	{ name: 'High flyer', hint: 'How high you fly depends on how hard you fell. Fall heavy, fly light: the button is in the right place for that.', size: [13, 20, 22], build(b) {
		b.fill(1, 1, 1, 11, 4, 4, DARK).fill(1, 5, 0, 11, 8, 0, WHITE).fill(3, 0, 5, 9, 0, 9, WHITE).button(6, 1, 7, 'moon', 3).fill(12, 1, 7, 12, 4, 14, WHITE).fill(5, 0, 12, 7, 0, 14, WHITE);
		b.fill(1, 1, 16, 11, 11, 20, DARK);
		b.start(9, 1, 11, 20).exit(6, 12, 19);
		b.star(1, 5, 1).star(1, 1, 14).star(2, 12, 18);
	} },
	{ name: 'Here, bomb!', hint: 'You need it in three places. It can come after you every time, but what it held down lets go.', size: [13, 13, 42], build(b) {
		b.fill(2, 0, 4, 4, 0, 6, WHITE).button(3, 1, 5, 'moon').bomb(9, 1, 4, 60, 'grab').fill(1, 0, 10, 11, 0, 16, WATER).fill(1, 1, 17, 11, 3, 40, DARK);
		b.fill(2, 3, 19, 4, 3, 21, WHITE).fill(1, 4, 18, 4, 4, 18, DARK).button(3, 4, 20, 'purple').fill(8, 4, 19, 11, 7, 19, DARK).fill(9, 4, 20, 11, 7, 20, WHITE).fill(1, 4, 25, 11, 11, 25, DARK).fill(2, 4, 25, 5, 6, 25, GLASS).fill(7, 4, 25, 9, 6, 25, AIR).gate(7, 4, 25, 9, 6, 25, 'purple', 2);
		b.fill(10, 4, 26, 11, 7, 26, WHITE).button(3, 4, 29, 'moon').fill(1, 4, 34, 11, 6, 40, DARK);
		b.start(6, 1, 2, FWD).exit(6, 7, 38);
		b.star(11, 1, 9).star(1, 4, 24).star(10, 7, 35);
	} },
];
const SOLO_MOUSE = [
	{ name: 'Mouse hole', teach: 'mouse', hint: 'You don\'t fit through that hole. Somebody does, if you point it the right way.', size: [13, 8, 18], build(b) {
		b.fill(1, 1, 9, 11, 6, 9, DARK).fill(2, 2, 9, 4, 3, 9, GLASS).fill(3, 1, 9, 3, 1, 9, HOLE).fill(8, 1, 9, 10, 3, 9, AIR).gate(8, 1, 9, 10, 3, 9, 'green', 2).fill(6, 1, 10, 6, 6, 16, GLASS);
		b.button(3, 1, 13, 'green', 5).mouse(6, 1, 5, 270).start(6, 1, 2, FWD).exit(9, 1, 14);
		b.star(1, 1, 7).star(11, 1, 1).star(11, 1, 16);
	} },
	{ name: 'Round and round', ducks: true, hint: 'The bridge is only there while the light is on. One lap is not enough, so what if the mouse never got to the end?', size: [17, 8, 24], build(b) {
		b.fill(1, 1, 11, 12, 6, 11, GLASS).fill(1, 1, 15, 12, 6, 15, DARK).fill(0, 1, 12, 0, 3, 14, WHITE).fill(8, 1, 12, 12, 6, 14, DARK).fill(8, 1, 12, 8, 3, 14, WHITE).button(1, 1, 13, 'green', 3.4).fill(1, 0, 12, 7, 0, 12, WATER).fill(1, 0, 14, 7, 0, 14, WATER).fill(0, 1, 2, 0, 4, 8, WHITE).mouse(8, 1, 6, 0); // its lane: from end to end takes less time than there and back
		b.fill(12, 1, 1, 15, 6, 21, DARK).fill(12, 1, 1, 14, 6, 3, AIR).fill(13, 1, 2, 13, 1, 3, DARK).fill(13, 2, 4, 13, 2, 20, AIR).fill(13, 0, 4, 13, 0, 20, WATER).fill(13, 1, 4, 13, 1, 20, AIR).gate(13, 1, 4, 13, 1, 20, 'green', 1, true).fill(13, 1, 21, 13, 2, 21, AIR).fill(1, 1, 16, 11, 6, 22, DARK);
		b.start(5, 1, 2, FWD).exit(13, 1, 22);
		b.star(1, 1, 9).star(10, 1, 1).star(11, 1, 9);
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
];
const SOLO_WATCHER = [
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
	{ name: 'Shady business', hint: 'You can\'t carry that box, but it can go ahead of you all by itself. Stay close behind it.', size: [19, 9, 36], build(b) {
		b.fill(13, 1, 1, 13, 7, 9, GLASS).vent(15, 2, 10, [0, 0, -1]).fill(14, 1, 0, 17, 4, 0, WHITE).mark([15.5, 2, 1], [0, 0, 1], 'target').box(15, 2, 1).fill(13, 1, 10, 17, 7, 10, DARK);
		b.fill(4, 1, 0, 10, 2, 0, WHITE).mark([7, 2, 1], [0, 0, 1], 'target').fill(1, 0, 10, 12, 0, 24, WATER).fill(1, 1, 12, 4, 7, 20, DARK).fill(8, 1, 12, 17, 7, 20, DARK).watcher(6, 1, 29, [0, 0, -1]).fill(6, 0, 33, 9, 0, 34, WATER);
		b.start(10, 1, 6, 20).exit(15, 1, 30);
		b.star(6, 1, 3).star(12, 1, 8).star(2, 1, 32);
	} },
	{ name: 'Drop in', hint: 'It never looks up. You can\'t see what is above it either, but the mirror can.', size: [13, 14, 34], build(b) {
		b.fill(1, 1, 10, 4, 12, 25, DARK).fill(8, 1, 10, 11, 12, 25, DARK).fill(4, 1, 10, 4, 12, 12, AIR).fill(8, 1, 10, 8, 12, 12, AIR).fill(4, 0, 10, 4, 0, 12, WATER).fill(8, 0, 10, 8, 0, 12, WATER).fill(5, 8, 18, 7, 12, 20, DARK).fill(5, 7, 33, 7, 12, 33, MIRROR).watcher(6, 1, 27, [0, 0, -1]).fill(5, 13, 26, 7, 13, 27, WHITE).mark([6.5, 13, 27], [0, -1, 0], 'target').fill(0, 1, 2, 0, 4, 8, WHITE);
		b.start(3, 1, 3, FWD).exit(2, 1, 30);
		b.star(11, 1, 1).star(6, 1, 12).star(10, 1, 32);
	} },
	{ name: 'Final exam', hint: 'Mouse, bubbles, watcher, moon. Bring the box along: it has two more jobs to do.', size: [17, 14, 62], build(b) {
		b.fill(1, 1, 0, 9, 4, 0, WHITE).fill(11, 1, 1, 11, 12, 12, GLASS).fill(13, 1, 1, 13, 12, 12, GLASS).fill(13, 1, 6, 13, 1, 6, HOLE).fill(16, 1, 1, 16, 4, 12, WHITE).button(12, 1, 6, 'green', 7).mouse(3, 1, 9, 0).box(8, 1, 10);
		b.fill(1, 1, 13, 15, 12, 13, DARK).fill(2, 1, 13, 4, 3, 13, AIR).gate(2, 1, 13, 4, 3, 13, 'green', 2).fill(8, 1, 14, 9, 4, 14, WHITE); // a mouse opens the way
		b.vent(0, 2, 18, [1, 0, 0]).fill(16, 1, 17, 16, 4, 20, WHITE).fill(1, 0, 21, 15, 0, 31, WATER).watcher(8, 1, 36, [0, 0, -1]); // bubbles, right into the watcher's eyes
		b.button(3, 1, 40, 'moon').fill(1, 1, 44, 15, 3, 46, DARK).fill(1, 0, 47, 15, 0, 55, WATER).fill(1, 1, 56, 15, 3, 60, DARK); // and off on the moon
		b.start(6, 1, 5, FWD).exit(8, 4, 59);
		b.star(1, 1, 11).star(14, 1, 34).star(14, 4, 45);
	} },
	{ name: 'One last test', ducks: true, hint: 'You go through the tunnel, over the water and up the step. And every time, the bomb has to come too.', size: [17, 13, 62], build(b) {
		b.fill(1, 1, 10, 15, 11, 13, DARK).fill(8, 1, 10, 8, 1, 13, AIR).gate(8, 1, 10, 8, 1, 10, 'green', 2).button(15, 1, 8, 'green', 3).fill(4, 1, 10, 6, 3, 13, GLASS).fill(4, 0, 4, 6, 0, 6, WHITE).bomb(5, 1, 5, 40, 'grab'); // a tunnel with no room for the bomb
		b.fill(10, 1, 13, 13, 4, 13, WHITE).mark([11.5, 2, 14], [0, 0, 1], 'target').fill(1, 1, 13, 3, 4, 13, WHITE).fill(1, 0, 23, 15, 0, 36, WATER).fill(1, 1, 24, 9, 11, 31, DARK).fill(10, 1, 26, 10, 11, 31, DARK).fill(14, 1, 26, 15, 11, 31, DARK).vent(2, 2, 24, [0, 0, -1]).watcher(12, 1, 41, [0, 0, -1]); // bubbles, past a watcher
		b.fill(2, 0, 44, 4, 0, 46, WHITE).button(3, 1, 45, 'moon').fill(1, 4, 43, 5, 4, 47, DARK).fill(1, 1, 50, 15, 3, 60, DARK).fill(10, 4, 52, 14, 7, 52, DARK).fill(11, 4, 53, 13, 7, 53, WHITE).button(3, 4, 56, 'purple').fill(1, 4, 58, 15, 11, 58, DARK).fill(7, 4, 58, 9, 6, 58, AIR).gate(7, 4, 58, 9, 6, 58, 'purple', 2); // up on the moon, and the way out
		b.start(8, 1, 3, FWD).exit(8, 4, 60);
		b.star(15, 1, 1).star(8, 1, 21).star(14, 4, 57);
	} },
];
const chapters = list => Object.entries(list).flatMap(([part, rooms]) => rooms.map(r => Object.assign(r, { part })));
const SOLO = chapters({ portals: PORTALS, tricks: TRICKS, bomb: SOLO_BOMB, clock: SOLO_CLOCK, bubbles: SOLO_BUBBLES, moon: SOLO_MOON, mouse: SOLO_MOUSE, watcher: SOLO_WATCHER });

// The 2 Players rooms, in chapters. Each chapter brings one new part, explains it in its first room, and then puts it together with everything from before it. The chapters' keys pick what test/coop-3d.js runs.
// Working together: each robot has its own pair of portals, and there are buttons, boxes, light, bounce pads, mirrors and crouching.
const TOGETHER = [
	{ name: 'Your own portals', hint: 'You each have two portals of your own, but anyone can walk through any of them. Shots go through glass.', size: [15, 14, 22], build(b) {
		b.fill(1, 1, 1, 13, 2, 20, DARK).fill(1, 2, 8, 6, 2, 14, AIR).fill(1, 1, 8, 6, 1, 14, WATER).fill(7, 3, 1, 7, 12, 20, GLASS);
		b.fill(1, 3, 0, 6, 7, 0, WHITE).fill(1, 3, 21, 6, 7, 21, WHITE);
		b.fill(8, 3, 12, 13, 7, 20, DARK).fill(8, 13, 12, 13, 13, 20, WHITE).fill(8, 3, 0, 13, 7, 0, WHITE);
		b.start(3, 3, 4, FWD).start(11, 3, 4, FWD).exit(3, 3, 18, 0).exit(11, 8, 18, 1);
		b.star(1, 3, 6).star(13, 3, 11).star(9, 8, 13);
	} },
	{ name: 'Open sesame', hint: 'One of you holds the gate while the other goes ahead. Then take turns: each of you has a ledge to get up to.', size: [17, 12, 27], build(b) {
		b.fill(1, 1, 10, 15, 10, 10, DARK).fill(7, 1, 10, 9, 3, 10, AIR).gate(7, 1, 10, 9, 3, 10, 'green', 2);
		b.fill(1, 1, 18, 15, 10, 18, DARK).fill(7, 1, 18, 9, 3, 18, AIR).gate(7, 1, 18, 9, 3, 18, 'purple', 2);
		b.button(3, 1, 4, 'green').button(3, 1, 14, 'green');
		b.fill(12, 1, 11, 15, 4, 17, DARK).fill(16, 5, 11, 16, 9, 17, WHITE).fill(0, 1, 11, 0, 5, 17, WHITE).button(14, 5, 14, 'purple'); // one ledge for the first of you
		b.fill(1, 1, 19, 4, 4, 25, DARK).fill(0, 5, 19, 0, 9, 25, WHITE).fill(16, 1, 19, 16, 5, 25, WHITE).button(2, 5, 22, 'purple'); // and one for the other
		b.start(6, 1, 3, FWD).start(10, 1, 3, FWD).exit(7, 1, 24, 0).exit(11, 1, 24, 1);
		b.star(15, 1, 1).star(12, 5, 17).star(4, 5, 25);
	} },
	{ name: 'A portal for a friend', hint: 'Red is stuck, and nothing Red can see helps. Blue can see more from the far end of the glass. After that, Red can help back.', size: [21, 12, 23], build(b) {
		b.fill(1, 1, 1, 19, 2, 21, DARK).fill(10, 3, 1, 10, 10, 21, GLASS);
		b.fill(11, 2, 8, 19, 2, 14, AIR).fill(11, 1, 8, 19, 1, 14, WATER).fill(11, 3, 0, 19, 7, 0, WHITE);
		b.fill(11, 3, 15, 16, 10, 15, DARK).fill(15, 3, 16, 15, 7, 20, WHITE).fill(16, 3, 16, 16, 7, 20, DARK).fill(15, 8, 16, 16, 10, 20, DARK); // the light wall that only Blue can see
		b.fill(4, 3, 1, 4, 10, 6, DARK).fill(1, 3, 6, 4, 10, 6, DARK).fill(4, 3, 2, 4, 5, 4, AIR).gate(4, 3, 2, 4, 5, 4, 'purple', 0);
		b.fill(11, 3, 20, 14, 6, 21, DARK).fill(11, 7, 22, 14, 10, 22, WHITE).button(12, 7, 20, 'purple'); // Red's own ledge, once in there. Red's way home goes over it
		b.start(7, 3, 9, FWD).start(15, 3, 4, FWD).exit(2, 3, 3, 0).exit(18, 3, 18, 1);
		b.star(8, 3, 20).star(18, 3, 1).star(14, 7, 21);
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
	{ name: 'Special delivery', hint: 'Red can see into the shaft. Blue can get to the box up there, and has a light floor to drop it into.', size: [21, 13, 23], build(b) {
		b.fill(10, 1, 1, 10, 11, 21, GLASS).fill(3, 0, 8, 7, 0, 12, WHITE).fill(1, 1, 1, 3, 4, 4, DARK).fill(0, 5, 1, 0, 8, 4, WHITE).fill(5, 1, 0, 9, 4, 0, WHITE).box(2, 5, 2);
		b.fill(12, 1, 12, 15, 11, 15, DARK).fill(13, 1, 13, 14, 5, 14, AIR).fill(13, 6, 13, 14, 6, 14, WHITE).fill(15, 1, 13, 15, 5, 14, GLASS).button(13.5, 1, 13.5, 'green');
		b.fill(1, 1, 17, 9, 11, 17, DARK).fill(11, 1, 17, 19, 11, 17, DARK);
		b.fill(16, 1, 17, 18, 3, 17, AIR).gate(16, 1, 17, 18, 3, 17, 'green', 2).fill(4, 1, 17, 6, 3, 17, AIR).gate(4, 1, 17, 6, 3, 17, 'purple', 2);
		b.button(13, 1, 20, 'purple');
		b.start(7, 1, 5, 45).start(17, 1, 4, FWD).exit(5, 1, 20, 0).exit(17, 1, 20, 1);
		b.star(1, 1, 15).star(12, 1, 1).star(3, 5, 4);
	} },
	{ name: 'Catch!', throws: true, hint: 'Blue has the box and Red has the button. The portal buttons throw what you carry.', size: [17, 11, 18], build(b) {
		b.fill(8, 1, 1, 8, 3, 11, DARK).fill(1, 1, 12, 15, 9, 12, DARK).fill(3, 1, 12, 5, 3, 12, AIR).gate(3, 1, 12, 5, 3, 12, 'green', 2).fill(11, 1, 12, 13, 3, 12, AIR).gate(11, 1, 12, 13, 3, 12, 'green', 2);
		b.box(3, 1, 5).button(13, 1, 8, 'green').fill(0, 1, 3, 0, 3, 9, WHITE).fill(1, 1, 0, 7, 3, 0, WHITE).fill(16, 1, 2, 16, 3, 6, WHITE).fill(9, 1, 0, 15, 3, 0, WHITE);
		b.start(5, 1, 3, FWD).start(11, 1, 3, FWD).exit(4, 1, 15, 0).exit(12, 1, 15, 1);
		b.star(1, 1, 11).star(15, 1, 11).star(8, 4, 6);
	} },
	{ name: 'Peekaboo', hint: 'One holds the shutter up. The other bounces and shoots over the wall. Then the other way round.', size: [13, 16, 26], build(b) {
		b.fill(1, 1, 1, 11, 2, 24, DARK).fill(1, 2, 8, 11, 2, 15, AIR).fill(1, 1, 8, 11, 1, 15, WATER);
		b.fill(1, 3, 16, 11, 5, 16, DARK).fill(1, 3, 25, 11, 5, 25, WHITE).fill(1, 3, 0, 11, 6, 0, WHITE).fill(6, 3, 17, 6, 14, 25, GLASS);
		b.gate(7, 3, 24, 11, 5, 24, 'purple', 2).gate(1, 3, 24, 5, 5, 24, 'green', 2).button(2, 3, 5, 'purple').button(10, 3, 19, 'green').pad(8, 3, 4, 15); // a half for each, and the button for the left one is in the right one
		b.start(4, 3, 2, FWD).start(10, 3, 2, FWD).exit(3, 3, 21, 0).exit(8, 3, 21, 1);
		b.star(8, 9, 4).star(11, 3, 7).star(1, 3, 17);
	} },
	{ name: 'Duck!', ducks: true, hint: 'Red holds the bars up. Blue\'s shot off the mirror goes right through where Red is. So, Red: crouch.', size: [14, 9, 13], build(b) {
		b.fill(1, 1, 1, 12, 1, 8, DARK).fill(1, 1, 9, 12, 1, 11, WATER).fill(1, 2, 1, 5, 7, 8, DARK).fill(2, 1, 1, 3, 2, 7, AIR).fill(2, 1, 8, 3, 2, 8, GLASS).fill(4, 1, 2, 4, 2, 5, WHITE); // Blue's den
		b.fill(6, 2, 7, 12, 7, 8, DARK).fill(6, 2, 7, 6, 3, 7, AIR).fill(4, 2, 8, 6, 3, 8, GLASS).button(6, 2, 7, 'green'); // Red's nook
		b.fill(6, 2, 1, 12, 7, 2, DARK).fill(7, 2, 2, 9, 3, 2, WHITE).gate(7, 2, 3, 9, 3, 3, 'green', 2).fill(2, 1, 12, 10, 4, 12, MIRROR).fill(13, 2, 3, 13, 4, 6, WHITE);
		b.start(2.5, 1, 2, FWD).start(9, 2, 5, 90).exit(11, 2, 3.5, 0).exit(11, 2, 5.5, 1);
		b.star(3, 1, 7).star(12, 2, 6).star(6, 2, 3);
	} },
	{ name: 'Up the chimney', ducks: true, hint: 'The bounce is wasted on a ceiling. Red can turn it into a flight, but has to look from low down and from high up.', size: [17, 16, 26], build(b) {
		b.fill(1, 1, 6, 7, 7, 6, DARK).fill(1, 7, 1, 7, 7, 5, DARK).fill(3, 7, 2, 5, 7, 4, WHITE).pad(4, 1, 3, 20).fill(1, 9, 0, 7, 12, 0, WHITE);
		b.fill(1, 1, 7, 7, 1, 13, WATER).fill(1, 1, 14, 7, 2, 24, DARK).fill(8, 1, 1, 8, 14, 24, GLASS).fill(0, 3, 8, 0, 6, 12, WHITE);
		for (let i = 0; i < 7; i++) b.fill(9, 1 + i, 6 + i, 15, 1 + i, 24, DARK); // stairs
		b.fill(9, 8, 17, 15, 14, 17, DARK).fill(11, 8, 17, 13, 10, 17, AIR).gate(11, 8, 17, 13, 10, 17, 'purple', 2).button(2, 3, 20, 'purple');
		b.start(1, 1, 4, 270).start(12, 1, 3, FWD).exit(5, 3, 21, 0).exit(12, 8, 21, 1);
		b.star(6, 1, 1).star(15, 1, 1).star(15, 8, 15);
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
];
// The bomb: first a clock for the whole room, then something to carry, weigh, throw and hide behind.
const BOMB = [
	{ name: 'Tick tock', teach: 'bomb', ducks: true, hint: 'The bomb is ticking! Blue gets over the water, Red fetches the box, and then each of you lets the other one out.', size: [19, 8, 22], build(b) {
		b.fill(8, 1, 1, 8, 6, 20, GLASS).fill(10, 1, 1, 10, 6, 20, GLASS).fill(9, 1, 1, 9, 1, 20, DARK).bomb(9, 2, 8, 50); // on a shelf between two glass walls, where both can see it
		b.fill(1, 0, 6, 7, 0, 10, WATER).fill(1, 1, 0, 7, 4, 0, WHITE).fill(1, 1, 14, 7, 6, 14, DARK).fill(1, 1, 14, 3, 4, 14, WHITE).fill(5, 1, 14, 7, 3, 14, AIR).gate(5, 1, 14, 7, 3, 14, 'purple', 2).button(6, 1, 12, 'green');
		b.fill(11, 1, 7, 14, 3, 13, DARK).fill(12, 1, 7, 12, 1, 9, AIR).fill(11, 1, 10, 13, 2, 12, AIR).box(12, 1, 11); // Red's crawl, and the box in the den at the end of it
		b.fill(11, 1, 14, 17, 6, 14, DARK).fill(15, 1, 14, 17, 3, 14, AIR).gate(15, 1, 14, 17, 3, 14, 'green', 2).button(16, 1, 4, 'purple').fill(11, 1, 0, 17, 4, 0, WHITE).fill(11, 4, 14, 14, 6, 14, WHITE);
		b.fill(1, 1, 15, 3, 4, 15, DARK).fill(11, 4, 15, 14, 6, 15, DARK); // light walls have a dark back, so no shot from behind the bars helps
		b.start(5, 1, 3, FWD).start(13, 1, 3, FWD).exit(4, 1, 18, 0).exit(14, 1, 18, 1);
		b.star(1, 1, 11).star(11, 1, 12).star(12, 4, 12);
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
	{ name: 'Round the corner', hint: 'Red is shut in, and the bomb is ticking. There is a light wall Red can use, but Blue can only see it in the mirror.', size: [21, 10, 20], build(b) {
		b.fill(10, 1, 1, 10, 8, 12, GLASS).bomb(7, 1, 12, 45).fill(1, 1, 13, 19, 8, 13, DARK).fill(1, 2, 13, 4, 4, 13, GLASS).fill(5, 1, 14, 7, 4, 14, WHITE).fill(1, 1, 19, 8, 4, 19, MIRROR);
		b.fill(11, 1, 0, 19, 4, 0, WHITE).fill(20, 1, 4, 20, 4, 9, WHITE);
		b.fill(8, 1, 13, 9, 3, 13, AIR).gate(8, 1, 13, 9, 3, 13, 'purple', 2);
		b.fill(16, 1, 14, 19, 3, 18, DARK).fill(20, 4, 14, 20, 7, 18, WHITE).fill(12, 1, 19, 15, 4, 19, WHITE).button(18, 4, 16, 'purple'); // Red's own puzzle, once out
		b.start(4, 1, 4, FWD).start(15, 1, 4, FWD).exit(6, 1, 17, 0).exit(12, 1, 17, 1);
		b.star(9, 1, 1).star(19, 1, 12).star(19, 4, 14);
	} },
	{ name: 'Leapfrog', ducks: true, hint: 'You can only crawl in turns. The bomb starts when Blue lifts it, and it is a very long way back.', size: [17, 8, 35], build(b) {
		b.fill(1, 1, 9, 15, 6, 33, DARK).fill(6, 3, 10, 10, 6, 22, AIR).fill(6, 2, 10, 10, 2, 22, GLASS).fill(6, 4, 9, 10, 6, 9, GLASS).fill(7, 1, 9, 7, 1, 26, AIR).fill(8, 1, 9, 8, 1, 26, GLASS).fill(9, 1, 9, 9, 1, 26, AIR); // two crawls side by side, with light from above
		for (const z of [12, 14, 20, 22]) b.fill(8, 1, z, 8, 1, z, DARK); // posts, so that no shot slips home past the bars along the glass
		b.button(7, 1, 11, 'green').gate(9, 1, 12, 9, 1, 12, 'green', 2).button(9, 1, 15, 'purple').gate(7, 1, 14, 7, 1, 14, 'purple', 2).button(7, 1, 19, 'green2').gate(9, 1, 20, 9, 1, 20, 'green2', 2).button(9, 1, 23, 'purple2').gate(7, 1, 22, 7, 1, 22, 'purple2', 2);
		b.fill(2, 1, 27, 7, 6, 30, AIR).fill(3, 1, 31, 5, 3, 31, AIR).fill(3, 1, 32, 7, 3, 33, AIR).fill(9, 1, 27, 14, 6, 33, AIR).fill(8, 1, 27, 8, 6, 33, GLASS).fill(11, 4, 25, 13, 6, 26, AIR).fill(11, 4, 24, 13, 6, 24, WHITE).fill(1, 1, 27, 1, 4, 30, WHITE).fill(15, 1, 27, 15, 4, 31, WHITE);
		b.bomb(4, 1, 32, 18, 'grab').gate(3, 1, 31, 5, 3, 31, 'orange', 2).button(11, 1, 32, 'orange'); // Red uncages it for Blue
		b.fill(3, 1, 1, 3, 6, 8, DARK).fill(3, 1, 3, 3, 3, 5, AIR).gate(3, 1, 3, 3, 3, 5, 'orange2', 0).fill(13, 1, 1, 13, 6, 8, DARK).fill(13, 1, 3, 13, 3, 5, AIR).gate(13, 1, 3, 13, 3, 5, 'orange2', 0).button(8, 1, 7, 'orange2').fill(4, 1, 0, 12, 3, 0, WHITE);
		b.start(6, 1, 2, FWD).start(10, 1, 2, FWD).exit(1, 1, 4, 0).exit(15, 1, 4, 1);
		b.star(7, 1, 17).star(7, 1, 33).star(12, 4, 25);
	} },
	{ name: 'Light the fuse', ducks: true, hint: 'The light opens the gate and lights the bomb, and it takes two of your four portals. What can you get done before you light it?', size: [21, 15, 27], build(b) {
		b.fill(1, 1, 1, 19, 2, 25, DARK).fill(1, 2, 9, 19, 2, 13, AIR).fill(1, 1, 9, 19, 1, 13, WATER);
		b.emitter(0, 3, 4, [1, 0, 0]).receiver(0, 7, 6, [1, 0, 0], 'orange').fill(20, 3, 2, 20, 9, 8, WHITE).mark([20, 3.5, 4.5], [-1, 0, 0], 'light').mark([20, 7.5, 6.5], [-1, 0, 0], 'target').bomb(10, 3, 7, 40, 'orange');
		b.fill(4, 3, 0, 16, 6, 0, WHITE).fill(0, 3, 14, 0, 6, 16, WHITE).fill(20, 3, 14, 20, 6, 16, WHITE);
		b.fill(1, 3, 17, 19, 13, 17, DARK).fill(9, 3, 17, 11, 5, 17, AIR).gate(9, 3, 17, 11, 5, 17, 'orange', 2).fill(1, 3, 18, 7, 6, 18, WHITE).fill(1, 7, 18, 7, 13, 18, DARK).fill(13, 3, 18, 19, 6, 18, WHITE).fill(13, 7, 18, 19, 13, 18, DARK);
		b.fill(1, 3, 23, 19, 6, 25, DARK).fill(1, 7, 26, 8, 11, 26, WHITE).fill(15, 3, 23, 15, 3, 24, AIR).fill(11, 3, 24, 14, 3, 24, AIR).button(11, 3, 24, 'purple'); // a crawl under the ledge
		b.fill(10, 7, 22, 10, 13, 25, DARK).fill(10, 7, 23, 10, 9, 25, AIR).gate(10, 7, 23, 10, 9, 25, 'purple', 0).fill(11, 7, 22, 19, 13, 22, GLASS).button(12, 7, 24, 'purple');
		b.start(8, 3, 2, FWD).start(12, 3, 2, FWD).exit(15, 7, 24, 0).exit(18, 7, 24, 1);
		b.star(1, 3, 8).star(19, 3, 15).star(1, 7, 24);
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
	{ name: 'Simon says', ducks: true, hint: 'Each of you walks down a lane with a beam of light in it. Watch what your friend\'s bars do when you stand up and when you crouch.', size: [15, 7, 27], build(b) {
		b.fill(1, 1, 8, 13, 5, 8, GLASS).fill(1, 1, 20, 13, 5, 20, GLASS).fill(7, 1, 1, 7, 5, 25, GLASS).fill(7, 1, 9, 7, 5, 19, AIR).bomb(7, 1, 12, 60);
		for (const x of [4, 6, 8, 10]) b.fill(x, 1, 9, x, 3, 19, GLASS); // the lanes are one block wide, so nobody gets round their own beam
		for (const [x, low, ch] of [[5, 17, 'orange'], [9, 9, 'purple']]) { for (const z of [8, 12, 16, 20]) b.fill(x - 1, 1, z, x + 1, 3, z, z > 8 ? DARK : GLASS).fill(x, 1, z, x, 1, z, AIR); b.fill(x, 2, 12, x, 2, 12, GLASS).fill(x, 2, 16, x, 2, 16, GLASS).fill(x, 3, 9, x, 3, 19, GLASS).fill(x, 2, low, x, 2, low + 2, GLASS).emitter(x, 2, 8, [0, 0, 1]).receiver(x, 2, 20, [0, 0, -1], ch); } // the beam is over a crouching robot's head, and where the ceiling is low nobody can stand in it
		[false, true, true, false].forEach((dark, i) => b.gate(5, 1, 8 + i * 4, 5, 1, 8 + i * 4, 'purple', 2, dark).gate(9, 1, 8 + i * 4, 9, 1, 8 + i * 4, 'orange', 2, dark)); // in the light, in the dark, in the dark, in the light
		b.start(5, 1, 6, FWD).start(9, 1, 6, FWD).exit(4, 1, 23, 0).exit(10, 1, 23, 1);
		b.star(5, 1, 18).star(9, 1, 10).star(12, 1, 24);
	} },
	{ name: 'There and back', throws: true, hint: 'The bomb starts when Blue lifts it. It flies as well as you do, if it falls far enough, and your friend can help with that.', size: [20, 17, 29], build(b) {
		b.fill(1, 1, 1, 7, 7, 4, DARK).fill(2, 0, 5, 7, 0, 9, WHITE).fill(1, 0, 5, 1, 0, 9, WATER).bomb(4, 8, 2, 90, 'grab'); // Blue's ledge, and the pit it is thrown into
		b.fill(1, 1, 10, 7, 15, 10, DARK).fill(1, 8, 11, 7, 15, 11, DARK).fill(1, 8, 11, 7, 11, 11, WHITE).fill(3, 1, 10, 5, 3, 10, AIR).gate(3, 1, 10, 5, 3, 10, ['green', 'green2'], 2); // the wall for the way back shows only from past the bars
		b.fill(8, 1, 1, 18, 15, 27, DARK).fill(9, 1, 1, 18, 15, 15, AIR).fill(15, 1, 16, 18, 15, 19, AIR).fill(8, 1, 5, 8, 15, 9, GLASS).fill(8, 1, 12, 8, 3, 15, GLASS);
		b.fill(9, 11, 0, 14, 14, 0, WHITE).fill(9, 0, 1, 18, 0, 9, WATER).fill(12, 0, 1, 14, 0, 3, DARK).fill(9, 1, 10, 14, 6, 15, GLASS).fill(9, 7, 10, 14, 7, 15, DARK).button(10, 8, 14, 'green').button(13, 8, 14, 'green2'); // Red's ledge stands on glass, so that Blue can see the pit behind it
		b.fill(15, 0, 10, 18, 0, 19, WHITE).fill(9, 8, 17, 14, 12, 23, AIR).fill(11, 8, 16, 13, 10, 16, AIR).gate(11, 8, 16, 13, 10, 16, ['purple', 'purple2'], 2).button(2, 1, 21, 'purple').button(6, 1, 21, 'purple2').fill(1, 0, 15, 1, 0, 17, WATER);
		b.start(5, 8, 1, FWD).start(11, 8, 12, 45).exit(4, 1, 25, 0).exit(12, 8, 21, 1);
		b.star(1, 8, 1).star(13, 1, 2).star(17, 1, 18);
	} },
	{ name: 'Crossroads', swap: true, hint: 'Red\'s bars open when both lights are blocked. The bomb is in it with you: it blocks light, and it can go through portals.', size: [19, 11, 19], build(b) {
		b.fill(1, 1, 1, 17, 2, 17, DARK).fill(1, 2, 4, 9, 2, 17, AIR).fill(1, 1, 4, 9, 1, 17, WATER).fill(4, 1, 8, 6, 1, 10, DARK).fill(4, 2, 8, 6, 2, 10, WHITE).fill(3, 10, 7, 7, 10, 11, WHITE); // the island where the lights cross
		b.fill(1, 1, 5, 3, 6, 5, DARK).fill(1, 1, 4, 3, 2, 4, DARK).fill(1, 3, 4, 3, 6, 4, WHITE).fill(1, 1, 15, 2, 1, 16, DARK).fill(1, 2, 15, 2, 2, 16, WHITE).bomb(6, 3, 3, 60, 'grab'); // Blue's light wall looks away from Red's window
		b.fill(10, 3, 1, 10, 9, 17, DARK).fill(10, 3, 4, 10, 9, 4, GLASS).fill(10, 4, 7, 10, 6, 12, GLASS).fill(10, 3, 1, 10, 5, 2, AIR).gate(10, 3, 1, 10, 5, 2, 'green', 0);
		b.emitter(0, 3, 9, [1, 0, 0]).receiver(10, 3, 9, [-1, 0, 0], 'orange').emitter(5, 3, 0, [0, 0, 1]).receiver(5, 3, 18, [0, 0, -1], 'orange').fill(11, 3, 5, 17, 9, 5, DARK).fill(13, 3, 5, 15, 5, 5, AIR).gate(13, 3, 5, 15, 5, 5, 'orange', 2, true);
		b.fill(11, 3, 7, 13, 3, 12, DARK).fill(11, 4, 8, 12, 4, 11, DARK).fill(10, 7, 9, 10, 9, 12, WHITE).button(16, 3, 12, 'green').fill(11, 3, 14, 17, 9, 14, DARK).fill(13, 3, 14, 15, 5, 14, AIR).gate(13, 3, 14, 15, 5, 14, 'green', 2); // steps up to the window
		b.start(8, 3, 1, FWD).start(14, 3, 1, FWD).exit(16, 3, 2, 0).exit(14, 3, 16, 1);
		b.star(9, 3, 3).star(1, 3, 16).star(11, 3, 13).fill(16, 2, 6, 17, 2, 8, WATER); // the pool takes a robot home: nobody stays locked in
	} },
	{ name: 'Spin cycle', swap: true, ducks: true, hint: 'Red can keep Blue falling faster and faster, and then change where Blue comes out. Blue can do the same with what Red finds later on.', size: [15, 16, 34], build(b) {
		b.fill(1, 0, 1, 5, 0, 6, WHITE).fill(1, 15, 1, 5, 15, 6, WHITE).fill(1, 1, 7, 5, 14, 8, DARK).fill(1, 5, 8, 5, 6, 8, WHITE).fill(6, 1, 1, 6, 14, 28, GLASS).fill(6, 1, 20, 6, 14, 25, DARK); // past Red's gate, only Blue can see the wall he flew out of
		b.fill(1, 1, 9, 5, 1, 21, WATER).fill(1, 1, 22, 5, 2, 32, DARK).button(1, 3, 23, 'purple').button(5, 3, 23, 'green');
		b.fill(7, 1, 22, 13, 14, 22, DARK).fill(9, 1, 22, 11, 3, 22, AIR).gate(9, 1, 22, 11, 3, 22, 'purple', 2).fill(0, 3, 10, 0, 6, 16, WHITE);
		b.fill(7, 0, 24, 13, 0, 28, WHITE).fill(7, 15, 24, 13, 15, 28, WHITE).fill(11, 1, 23, 13, 3, 24, DARK).fill(11, 1, 23, 13, 1, 23, AIR).bomb(13, 1, 23, 45, 'grab').fill(1, 3, 29, 5, 14, 29, DARK).fill(2, 3, 29, 4, 5, 29, AIR).gate(2, 3, 29, 4, 5, 29, 'green', 2).fill(6, 1, 29, 6, 14, 32, DARK).fill(7, 1, 29, 13, 14, 29, DARK).fill(9, 1, 29, 11, 3, 29, AIR).gate(9, 1, 29, 11, 3, 29, 'green', 2);
		b.start(4, 1, 2, FWD).start(10, 1, 3, 90).exit(3, 3, 31, 0).exit(10, 1, 31, 1);
		b.fill(7, 0, 23, 8, 0, 24, WATER); // takes Red home, should Blue fall in on his side
		b.star(3, 8, 3).star(13, 1, 20).star(10, 9, 26);
	} },
	{ name: 'Pass the parcel', ducks: true, throws: true, hint: 'One of you crawls with the bomb while the other opens the bars ahead, and then you change over. The last bars open when the light is blocked.', size: [17, 9, 34], build(b) {
		b.fill(8, 1, 1, 8, 7, 32, GLASS).bomb(5, 1, 4, 90, 'grab');
		const crawl = (x, z, way) => { b.fill(x, 1, z, x + 6, 2, z + 7, DARK).fill(x + 1, 2, z + 1, x + 5, 2, z + 6, GLASS).fill(x, 2, z, x + 6, 7, z, DARK).fill(x, 2, z + 7, x + 6, 7, z + 7, DARK).fill(x, 4, z, x + 6, 6, z, GLASS).fill(x, 4, z + 7, x + 6, 6, z + 7, GLASS); for (const q of way) b.fill(x + q[0], 1, z + q[1], x + q[2], 1, z + q[3], AIR); }; // a winding crawl under a glass roof, with light above it
		crawl(1, 5, [[1, 0, 1, 2], [1, 2, 5, 2], [5, 2, 5, 5], [2, 5, 5, 5], [2, 5, 2, 7]]); b.gate(4, 1, 7, 4, 1, 7, 'green', 0).gate(4, 1, 10, 4, 1, 10, 'purple', 0);
		b.button(11, 1, 5, 'green').fill(9, 0, 7, 15, 0, 11, WATER).fill(9, 1, 0, 15, 3, 0, WHITE).fill(16, 1, 12, 16, 3, 15, WHITE).button(13, 1, 13, 'purple');
		b.fill(8, 1, 12, 8, 7, 16, DARK).fill(8, 4, 13, 8, 6, 15, AIR); // the hatch
		crawl(9, 17, [[5, 0, 5, 2], [1, 2, 5, 2], [1, 2, 1, 5], [1, 5, 4, 5], [4, 5, 4, 7]]); b.gate(12, 1, 19, 12, 1, 19, 'green2', 0).gate(12, 1, 22, 12, 1, 22, 'purple2', 0);
		b.button(2, 1, 14, 'green2').fill(1, 1, 17, 7, 3, 24, DARK).fill(3, 1, 17, 7, 3, 17, WHITE).fill(0, 4, 18, 0, 6, 21, WHITE).button(5, 4, 22, 'purple2');
		b.emitter(8, 1, 27, [1, 0, 0]).receiver(16, 1, 27, [-1, 0, 0], 'orange'); // only on Red's side, so the parcel has to be passed
		b.fill(1, 1, 30, 7, 7, 30, DARK).fill(3, 1, 30, 5, 3, 30, AIR).gate(3, 1, 30, 5, 3, 30, 'orange', 2, true).fill(9, 1, 30, 15, 7, 30, DARK).fill(11, 1, 30, 13, 3, 30, AIR).gate(11, 1, 30, 13, 3, 30, 'orange', 2, true);
		b.start(4, 1, 1, FWD).start(12, 1, 3, FWD).exit(4, 1, 32, 0).exit(12, 1, 32, 1);
		b.fill(1, 1, 24, 3, 3, 24, WHITE); // the way back up, for a Blue who drops down before Red is through
		b.star(6, 1, 8).star(10, 1, 20).star(1, 4, 24);
	} },
];
// Buttons with a clock.
const CLOCK = [
	{ name: 'On three', teach: 'clock', hint: 'Two buttons, two robots, one gate. Count together, then run.', size: [27, 8, 27], build(b) {
		b.fill(1, 1, 9, 25, 6, 10, DARK).fill(1, 1, 10, 25, 4, 10, WHITE).fill(12, 1, 9, 14, 3, 10, AIR).gate(12, 1, 9, 14, 3, 9, ['green', 'green2'], 2).fill(13, 1, 11, 13, 6, 25, GLASS); // the light side of the wall only shows from behind it
		b.fill(1, 0, 14, 25, 0, 20, WATER).fill(3, 1, 26, 23, 4, 26, WHITE).button(2, 1, 4, 'green', 3).button(24, 1, 4, 'green2', 3);
		b.start(10, 1, 3, FWD).start(16, 1, 3, FWD).exit(6, 1, 23, 0).exit(20, 1, 23, 1);
		b.star(13, 1, 1).star(1, 1, 12).star(24, 2, 18);
	} },
	{ name: 'Airlock', hint: 'One set of bars is always shut. Whoever gets inside can see a light wall that nobody outside can.', size: [19, 9, 36], build(b) {
		b.fill(6, 1, 1, 6, 7, 7, GLASS).fill(1, 1, 0, 5, 4, 0, WHITE).button(3, 1, 3, 'green'); // Red is shut in with the button
		b.fill(1, 1, 8, 17, 7, 8, DARK).fill(1, 2, 8, 5, 4, 8, GLASS).fill(9, 1, 8, 11, 3, 8, AIR).gate(9, 1, 8, 11, 3, 8, 'green', 2).fill(13, 1, 9, 17, 7, 9, DARK).fill(13, 1, 9, 17, 4, 9, WHITE).fill(1, 1, 13, 17, 7, 13, DARK).fill(9, 1, 13, 11, 3, 13, AIR).gate(9, 1, 13, 11, 3, 13, 'green', 2, true);
		b.fill(13, 1, 14, 17, 7, 14, DARK).fill(13, 1, 14, 17, 4, 14, WHITE).button(16, 1, 18, 'purple', 3); // the second lock has a clock, water behind it, and the light wall over there shows only while the clock runs
		b.fill(1, 1, 20, 17, 7, 20, DARK).fill(3, 1, 20, 5, 3, 20, AIR).gate(3, 1, 20, 5, 3, 20, 'purple', 2, true).fill(1, 1, 24, 17, 7, 24, DARK).fill(8, 1, 24, 10, 3, 24, AIR).gate(8, 1, 24, 10, 3, 24, 'purple', 2);
		b.fill(1, 0, 25, 17, 0, 30, WATER).fill(4, 1, 35, 14, 4, 35, WHITE);
		b.start(9, 1, 3, FWD).start(4, 1, 5, FWD).exit(5, 1, 33, 0).exit(13, 1, 33, 1);
		b.star(16, 1, 2).star(1, 1, 15).star(16, 2, 27);
	} },
	{ name: 'Jack-in-the-box', hint: 'One of you stands on the bars in the floor, and the other one opens them. The first one up has a button too.', size: [17, 15, 26], build(b) {
		b.fill(1, 1, 1, 15, 2, 24, DARK).fill(1, 3, 8, 7, 7, 24, DARK).fill(8, 3, 1, 8, 13, 24, GLASS).fill(8, 3, 10, 15, 13, 10, DARK);
		b.fill(5, 1, 5, 6, 2, 6, AIR).gate(5, 2, 5, 6, 2, 6, 'green', 1).pad(5.5, 1, 5.5, 18).button(13, 3, 6, 'green', 1.5).fill(9, 3, 0, 15, 6, 0, WHITE).fill(16, 3, 11, 16, 6, 15, WHITE); // Blue's jack
		b.fill(9, 3, 16, 15, 8, 24, DARK).fill(11, 3, 17, 12, 8, 18, AIR).fill(11, 5, 16, 12, 8, 16, GLASS).fill(11, 3, 16, 12, 4, 16, AIR).gate(11, 8, 17, 12, 8, 18, 'purple', 1).pad(11.5, 3, 17.5, 18).button(6, 8, 11, 'purple', 2.2); // Red's jack: a jar with a lid. When it shuts again, the lid is a floor
		b.fill(1, 8, 17, 7, 13, 17, DARK).fill(1, 8, 8, 3, 12, 9, DARK).fill(1, 8, 9, 3, 11, 9, WHITE).fill(0, 8, 18, 0, 11, 23, WHITE); // only from the top of the jar do both of these show
		b.start(3, 3, 3, FWD).start(11, 3, 3, FWD).exit(4, 8, 21, 0).exit(13, 9, 22, 1);
		b.fill(1, 2, 1, 2, 2, 1, WATER); // takes Red home, should both hop down on Blue's side
		b.star(1, 3, 7).star(2, 8, 15).star(10, 9, 23);
	} },
	{ name: 'Mind the gap', hint: 'My button is no use to me. But look what it does for you!', size: [23, 11, 32], build(b) {
		b.fill(1, 1, 1, 21, 2, 30, DARK).fill(1, 2, 7, 21, 2, 13, AIR).fill(1, 1, 7, 21, 1, 13, WATER).fill(1, 2, 21, 21, 2, 26, AIR).fill(1, 1, 21, 21, 1, 26, WATER).fill(11, 1, 1, 11, 9, 30, GLASS);
		b.button(2, 3, 2, 'green', 3).gate(13, 2, 7, 15, 2, 13, 'green', 1, true).button(20, 3, 2, 'purple', 3).gate(7, 2, 7, 9, 2, 13, 'purple', 1, true); // bars that lie flat are a bridge while the clock runs, each robot's for the other one
		b.fill(1, 3, 14, 5, 9, 18, DARK).fill(1, 3, 15, 2, 5, 17, AIR).fill(3, 4, 16, 5, 5, 16, GLASS).fill(3, 3, 16, 5, 3, 16, AIR).bomb(1, 3, 16, 30, 'grab').button(9, 3, 18, 'orange').gate(13, 2, 21, 15, 2, 26, 'orange', 1, true); // no clocks here: whoever crosses last needs something heavy on the friend's button
		b.fill(18, 3, 14, 21, 5, 17, DARK).button(20, 6, 15, 'green2').gate(7, 2, 21, 9, 2, 26, 'green2', 1, true).fill(22, 6, 14, 22, 9, 17, WHITE).fill(22, 3, 18, 22, 5, 20, WHITE);
		b.start(5, 3, 4, FWD).start(17, 3, 4, FWD).exit(8, 3, 29, 0).exit(14, 3, 29, 1);
		b.star(10, 3, 1).star(21, 3, 29).star(1, 3, 15);
	} },
	{ name: 'Two jobs at once', swap: true, hint: 'Red\'s way needs the button down and the light blocked, both at the same moment. Blue has to be quick, and running is too slow.', size: [19, 9, 32], build(b) {
		b.fill(9, 1, 1, 9, 7, 30, GLASS).button(2, 1, 3, 'green', 2.6).emitter(0, 1, 21, [1, 0, 0]).receiver(9, 1, 21, [-1, 0, 0], 'orange').fill(1, 1, 0, 6, 4, 0, WHITE).fill(0, 1, 16, 0, 4, 20, WHITE);
		b.fill(10, 1, 10, 17, 7, 10, DARK).fill(12, 1, 10, 14, 3, 10, AIR).gate(12, 1, 9.8, 14, 3, 9.8, 'green', 2).gate(12, 1, 10.2, 14, 3, 10.2, 'orange', 2, true); // two sets of bars in one doorway: nobody fits between them
		b.fill(1, 1, 25, 8, 7, 25, DARK).fill(3, 1, 25, 5, 3, 25, AIR).gate(3, 1, 25, 5, 3, 25, ['orange', 'purple'], 2);
		b.fill(9, 1, 11, 9, 7, 30, DARK).fill(14, 1, 17, 17, 3, 22, DARK).fill(18, 4, 17, 18, 7, 22, WHITE).fill(11, 1, 31, 16, 4, 31, WHITE).button(16, 4, 20, 'purple'); // the next puzzle, for the one who got through
		b.start(5, 1, 6, FWD).start(13, 1, 4, FWD).exit(4, 1, 28, 0).exit(13, 1, 28, 1);
		b.star(8, 1, 12).star(17, 1, 1).star(17, 1, 24);
	} },
	{ name: 'Kick-start', hint: 'Shut bars stop the light, but only the light can keep them open. Give it a push!', size: [19, 8, 31], build(b) {
		b.fill(9, 1, 1, 9, 6, 12, GLASS).fill(1, 1, 13, 17, 6, 13, DARK).fill(4, 1, 13, 4, 3, 13, AIR).fill(14, 1, 13, 14, 3, 13, AIR).gate(4, 1, 13, 4, 3, 13, 'orange', 2).gate(14, 1, 13, 14, 3, 13, 'purple', 2);
		b.fill(0, 1, 8, 0, 4, 10, WHITE).emitter(9, 2, 9, [-1, 0, 0]).mark([1, 2.5, 9.5], [1, 0, 0], 'light').fill(3, 1, 0, 5, 4, 0, WHITE).mark([4.5, 2.5, 1], [0, 0, 1], 'target').receiver(4, 2, 20, [0, 0, -1], 'orange'); // the light has to go through the very bars it opens: a push from the friend's clock, and then it holds its own door
		b.fill(18, 1, 5, 18, 4, 7, WHITE).emitter(9, 2, 6, [1, 0, 0]).mark([18, 2.5, 6.5], [-1, 0, 0], 'light').fill(13, 1, 0, 15, 4, 0, WHITE).mark([14.5, 2.5, 1], [0, 0, 1], 'target').receiver(14, 2, 20, [0, 0, -1], 'purple');
		b.button(2, 1, 3, 'purple', 1).button(16, 1, 3, 'orange', 1);
		b.fill(1, 1, 20, 17, 6, 20, DARK).receiver(4, 2, 20, [0, 0, -1], 'orange').receiver(14, 2, 20, [0, 0, -1], 'purple').fill(8, 1, 20, 10, 3, 20, AIR).fill(1, 0, 17, 2, 0, 18, WATER); // a robot that got in without its light can take the water back
		b.fill(1, 0, 21, 17, 0, 26, WATER).gate(8, 0, 21, 10, 0, 26, ['orange', 'purple'], 1, true); // the bridge needs both lights, so both have to crawl, and nobody can hold it open for the other
		b.start(6, 1, 6, FWD).start(12, 1, 3, FWD).exit(7, 1, 28, 0).exit(11, 1, 28, 1);
		b.star(1, 1, 12).star(16, 1, 15).star(4, 1, 17); // the last one is right under the light
	} },
	{ name: 'Foot in the door', hint: 'Bars never shut on somebody. Or on something!', size: [21, 8, 35], build(b) {
		b.fill(1, 1, 9, 19, 6, 10, DARK).fill(13, 1, 9, 19, 6, 10, GLASS).fill(9, 1, 9, 11, 3, 10, AIR).gate(9, 1, 9, 11, 3, 9, 'green', 2).button(19, 1, 4, 'green', 1); // too far to run: the friend has to stop in the doorway
		b.fill(3, 1, 10, 5, 4, 10, WHITE).mark([4.5, 2.5, 11], [0, 0, 1], 'target').emitter(0, 2, 18, [1, 0, 0]).fill(20, 1, 17, 20, 4, 19, WHITE).mark([20, 2.5, 18.5], [-1, 0, 0], 'light').receiver(4, 2, 34, [0, 0, -1], 'purple');
		b.fill(13, 1, 11, 19, 6, 14, DARK).fill(16, 1, 11, 18, 3, 13, AIR).fill(16, 1, 14, 18, 3, 14, GLASS).fill(13, 1, 12, 15, 1, 12, AIR).bomb(18, 1, 12, 45, 'grab');
		b.fill(1, 1, 22, 19, 6, 22, DARK).fill(4, 1, 22, 8, 3, 22, AIR).gate(4, 1, 22, 8, 3, 22, ['orange', 'orange2'], 2).button(10, 1, 20, 'orange', 1.8).button(1, 1, 11, 'orange2', 1.8).fill(1, 0, 25, 19, 0, 30, WATER).gate(16, 0, 25, 18, 0, 30, 'purple', 1, true); // both have to press, and the light through the door holds the bridge: nobody has time to be the foot in the door, so the bomb is
		b.start(7, 1, 5, FWD).start(15, 1, 5, FWD).exit(8, 1, 32, 0).exit(12, 1, 32, 1);
		b.star(1, 1, 1).star(16, 1, 13).star(1, 1, 31);
	} },
	{ name: 'Three buttons, two robots', hint: 'Blue runs from clock to clock to gate, and it is too far. Unless there are two short cuts, one from each of you.', size: [21, 8, 46], build(b) {
		b.fill(10, 1, 1, 10, 6, 44, GLASS).fill(1, 1, 13, 6, 6, 13, DARK).fill(1, 1, 31, 6, 6, 31, DARK).button(2, 1, 4, 'green', 3.6).button(2, 1, 22, 'green2', 3.6).button(13, 1, 30, 'purple');
		b.fill(0, 1, 2, 0, 4, 6, WHITE).fill(0, 1, 19, 0, 4, 25, WHITE).fill(0, 1, 34, 0, 4, 38, WHITE);
		b.fill(1, 1, 40, 19, 6, 40, DARK).fill(2, 1, 40, 4, 3, 40, AIR).gate(2, 1, 40, 4, 3, 40, ['green', 'green2', 'purple'], 2).fill(14, 1, 40, 16, 3, 40, AIR).gate(14, 1, 40, 16, 3, 40, 'orange', 2).button(8, 1, 43, 'orange');
		b.start(6, 1, 8, FWD).start(15, 1, 8, FWD).exit(3, 1, 43, 0).exit(15, 1, 43, 1);
		b.star(1, 1, 11).star(18, 1, 2).star(1, 1, 33);
	} },
	{ name: 'Your turn, my turn', hint: 'Block the light, open the floor, use the mirror, aim the fall. Each of you gets the other one further.', size: [17, 14, 35], build(b) {
		b.fill(1, 1, 1, 15, 2, 33, DARK).fill(8, 3, 1, 8, 12, 33, GLASS);
		b.emitter(0, 3, 3, [1, 0, 0]).receiver(8, 3, 3, [-1, 0, 0], 'orange').fill(3, 1, 5, 4, 2, 6, AIR).gate(3, 2, 5, 4, 2, 6, 'green', 1).pad(3.5, 1, 5.5, 18); // Blue: the light, then the floor bars, from the button at the end of Red's crawl
		b.fill(1, 3, 8, 7, 7, 12, DARK).fill(1, 1, 13, 7, 2, 16, AIR).fill(1, 0, 13, 7, 0, 15, WHITE).fill(1, 1, 16, 7, 1, 16, WATER); // the ledge and the drop. Whoever ends up down there gets out by the water
		b.fill(1, 1, 17, 7, 12, 18, DARK).fill(1, 6, 18, 7, 8, 18, WHITE).fill(1, 2, 19, 7, 2, 26, AIR).fill(1, 1, 19, 7, 1, 26, WATER).fill(0, 3, 20, 0, 6, 25, WHITE);
		b.fill(9, 3, 8, 15, 12, 8, DARK).fill(11, 3, 8, 13, 5, 8, AIR).gate(11, 3, 8, 13, 5, 8, 'orange', 2, true).fill(9, 3, 10, 11, 4, 12, DARK).fill(9, 3, 11, 11, 3, 11, AIR).button(9, 3, 11, 'green', 1.5).fill(16, 3, 10, 16, 6, 14, WHITE);
		b.fill(9, 3, 16, 15, 12, 17, DARK).fill(12, 3, 17, 15, 6, 17, WHITE).fill(9, 3, 24, 15, 12, 33, DARK).fill(9, 4, 24, 15, 9, 24, MIRROR).fill(8, 3, 16, 8, 6, 18, DARK); // too low down in the drop, the mirror is out of sight
		b.start(6, 3, 2, FWD).start(12, 3, 3, FWD).exit(4, 3, 31, 0).exit(11, 3, 21, 1);
		b.star(1, 3, 7).star(1, 8, 12).star(9, 3, 14);
	} },
	{ name: 'Countdown', hint: 'Both buttons together open the doors, and Blue\'s lights the fuse. So get everything ready first!', size: [21, 15, 37], build(b) {
		b.fill(1, 1, 1, 19, 2, 35, DARK).fill(10, 1, 1, 10, 13, 35, GLASS).fill(1, 3, 10, 19, 13, 10, GLASS).fill(6, 3, 10, 8, 5, 10, AIR).gate(6, 3, 10, 8, 5, 10, ['green', 'green2'], 2).fill(12, 3, 10, 14, 5, 10, AIR).gate(12, 3, 10, 14, 5, 10, ['green', 'green2'], 2).button(2, 3, 2, 'green', 3).button(18, 3, 2, 'green2', 3).bomb(9, 3, 5, 45, 'green');
		b.fill(1, 2, 17, 19, 2, 22, AIR).fill(1, 1, 17, 19, 1, 22, WATER).gate(5, 2, 17, 5, 2, 22, 'purple', 1, true).gate(15, 2, 17, 15, 2, 22, 'orange', 1, true).fill(4, 3, 17, 4, 5, 22, GLASS).fill(6, 3, 17, 6, 5, 22, GLASS).fill(14, 3, 17, 14, 5, 22, GLASS).fill(16, 3, 17, 16, 5, 22, GLASS);
		b.fill(1, 3, 29, 9, 7, 35, DARK).fill(11, 3, 29, 19, 7, 35, DARK).fill(4, 1, 26, 5, 2, 27, AIR).gate(4, 2, 26, 5, 2, 27, 'orange2', 1).pad(4.5, 1, 26.5, 18).button(18, 3, 25, 'orange2', 1.5).fill(15, 1, 26, 16, 2, 27, AIR).gate(15, 2, 26, 16, 2, 27, 'purple2', 1).pad(15.5, 1, 26.5, 18).button(8, 8, 30, 'purple2', 1.5);
		b.emitter(20, 8, 7, [-1, 0, 0]).fill(0, 7, 6, 0, 10, 8, WHITE).mark([1, 8.5, 7.5], [1, 0, 0], 'light').fill(4, 3, 29, 6, 6, 29, WHITE).mark([5.5, 4.5, 29], [0, 0, -1], 'target').fill(5, 3, 10, 5, 5, 10, DARK).receiver(5, 4, 10, [0, 0, 1], 'purple'); // each light comes back from the far end, right over the bridge it holds up: stand up on the bridge and it is gone
		b.emitter(0, 8, 3, [1, 0, 0]).fill(20, 7, 2, 20, 10, 4, WHITE).mark([20, 8.5, 3.5], [-1, 0, 0], 'light').fill(14, 3, 29, 16, 6, 29, WHITE).mark([15.5, 4.5, 29], [0, 0, -1], 'target').fill(15, 3, 10, 15, 5, 10, DARK).receiver(15, 4, 10, [0, 0, 1], 'orange');
		b.start(6, 3, 6, FWD).start(14, 3, 6, FWD).exit(5, 8, 33, 0).exit(15, 8, 33, 1);
		b.star(1, 3, 9).star(19, 3, 24).star(9, 8, 35);
	} },
];
// Bubbles.
const BUBBLES = [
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
	{ name: 'Eclipse', hint: 'Red\'s bars only open in the dark. Something has to stay in front of that light, out over the water.', size: [21, 9, 28], build(b) {
		b.fill(10, 1, 1, 10, 7, 20, GLASS).fill(10, 1, 1, 10, 4, 3, WHITE).vent(20, 2, 2, [-1, 0, 0]).fill(1, 1, 0, 9, 4, 0, WHITE).fill(1, 0, 8, 9, 0, 15, WATER);
		b.fill(1, 1, 16, 9, 7, 16, DARK).fill(2, 1, 16, 4, 3, 16, AIR).gate(2, 1, 16, 4, 3, 16, 'green', 2); // on the left the bubbles lead to the bars, on the right only up to a wall, and right in front of that runs the light
		b.fill(5, 0, 15, 5, 1, 15, DARK).emitter(5, 2, 15, [1, 0, 0]).receiver(10, 2, 15, [-1, 0, 0], 'purple');
		b.fill(11, 1, 14, 19, 7, 14, DARK).fill(11, 1, 14, 11, 4, 14, GLASS).fill(12, 1, 14, 14, 3, 14, AIR).gate(12, 1, 14, 14, 3, 14, 'purple', 2, true).button(13, 1, 17, 'green');
		b.fill(11, 1, 20, 15, 7, 20, GLASS).fill(16, 1, 19, 19, 7, 20, DARK).fill(15, 1, 20, 18, 4, 20, WHITE).fill(15, 1, 19, 15, 7, 19, DARK).fill(16, 1, 14, 18, 4, 14, WHITE).fill(16, 1, 13, 18, 4, 13, DARK); // the way out of there: two light walls that only show from the far end
		b.start(5, 1, 6, FWD).start(15, 1, 10, 0).exit(5, 1, 25, 0).exit(15, 1, 25, 1);
		b.star(18, 1, 11).star(5, 3, 14).star(9, 1, 18);
	} },
	{ name: 'Pass it on', hint: 'Red gets across first, with Blue\'s help. The bubbles don\'t have to stop there: they go through as many portals as you like.', size: [19, 9, 27], build(b) {
		b.fill(9, 1, 1, 9, 7, 25, GLASS).fill(9, 1, 2, 9, 4, 4, WHITE).vent(0, 2, 3, [1, 0, 0]).fill(1, 1, 6, 3, 7, 8, DARK).fill(1, 1, 8, 3, 4, 8, WHITE); // the pillar's light side looks out over the water
		b.fill(1, 0, 9, 8, 0, 19, WATER).fill(10, 0, 9, 17, 0, 19, WATER).fill(12, 1, 0, 15, 4, 0, WHITE).fill(10, 1, 25, 17, 7, 25, DARK).fill(10, 1, 25, 17, 4, 25, AIR).gate(10, 1, 25, 17, 4, 25, 'purple', 2).fill(10, 1, 26, 17, 4, 26, WHITE).button(17, 1, 22, 'purple');
		b.start(6, 1, 7, 0).start(13, 1, 5, FWD).exit(5, 1, 23, 0).exit(10, 1, 23, 1);
		b.star(8, 1, 1).star(2, 2, 14).star(17, 1, 1);
	} },
	{ name: 'Submarine', ducks: true, hint: 'The bubbles go faster than you can crawl. But a submarine has to fit through its tunnel.', size: [19, 8, 31], build(b) {
		b.fill(9, 1, 1, 9, 6, 29, GLASS).fill(9, 1, 1, 9, 4, 3, DARK).fill(8, 1, 1, 8, 4, 3, WHITE).vent(0, 2, 2, [1, 0, 0]).fill(14, 1, 0, 16, 4, 0, WHITE).mark([15.5, 2.5, 1], [0, 0, 1], 'target').fill(9, 1, 7, 9, 1, 7, AIR).bomb(9, 1, 7, 80);
		b.fill(10, 1, 9, 17, 6, 9, DARK).fill(10, 1, 21, 17, 6, 21, DARK).fill(14, 1, 10, 16, 3, 20, GLASS).fill(17, 1, 10, 17, 6, 20, DARK).fill(15, 1, 9, 15, 1, 21, WATER).fill(15, 2, 9, 15, 2, 21, AIR).gate(15, 2, 15, 15, 2, 15, 'green', 2); // Red's tunnel is glass, and bars stop the bubbles halfway
		b.vent(11, 2, 21, [0, 0, -1]).fill(10, 1, 10, 12, 4, 10, WHITE); // Red only sees this from inside the tunnel, and the wall that Blue needs too
		b.fill(1, 1, 9, 8, 6, 10, DARK).fill(1, 1, 9, 2, 3, 10, AIR).fill(4, 1, 10, 6, 4, 10, WHITE).mark([5.5, 2.5, 11], [0, 0, 1], 'target').fill(1, 1, 17, 8, 6, 21, DARK).fill(5, 1, 17, 5, 1, 21, WATER).fill(5, 2, 17, 5, 2, 21, AIR).fill(7, 1, 15, 8, 1, 16, WATER).button(3, 1, 24, 'green');
		b.fill(1, 1, 26, 8, 6, 26, DARK).fill(2, 1, 26, 4, 3, 26, AIR).gate(2, 1, 26, 4, 3, 26, 'purple', 2).button(12, 1, 24, 'purple');
		b.start(4, 1, 6, 300).start(12, 1, 6, 215).exit(3, 1, 28, 0).exit(12, 1, 28, 1);
		b.star(1, 1, 7).star(17, 1, 1).star(7, 3, 22);
	} },
	{ name: 'Air mail', hint: 'The box has to get into that shaft. One of you blows it up, the other one blows it along.', size: [21, 14, 28], build(b) {
		b.fill(10, 1, 1, 10, 12, 26, GLASS).fill(10, 1, 1, 10, 4, 3, WHITE).vent(20, 2, 2, [-1, 0, 0]).fill(2, 0, 5, 3, 0, 6, WHITE).fill(2, 13, 5, 3, 13, 6, WHITE).fill(5, 8, 0, 9, 11, 0, WHITE).mark([7.5, 9.5, 1], [0, 0, 1], 'light').box(6, 1, 9); // up on the left, along on the right
		b.fill(1, 1, 12, 9, 7, 20, DARK).fill(1, 1, 12, 3, 3, 20, AIR).gate(1, 1, 12, 3, 3, 12, 'green', 2).fill(7, 1, 19, 9, 7, 19, GLASS).fill(7, 7, 19, 7, 7, 19, AIR).button(7, 7, 19, 'green').fill(1, 8, 20, 9, 12, 20, GLASS).fill(1, 8, 17, 9, 12, 17, GLASS).fill(7, 9, 17, 7, 9, 17, AIR);
		b.fill(11, 1, 20, 19, 12, 20, DARK).fill(14, 1, 20, 16, 3, 20, AIR).gate(14, 1, 20, 16, 3, 20, 'purple', 2).button(7, 1, 23, 'purple');
		b.start(5, 1, 10, 0).start(15, 1, 9, 0).exit(3, 1, 25, 0).exit(15, 1, 25, 1);
		b.star(9, 1, 11).star(18, 1, 17).star(7, 10, 15);
	} },
	{ name: 'Bomb voyage', throws: true, hint: 'You cannot see where your own bubbles should start, but your friend can. Lift the bomb and it starts to tick.', size: [21, 9, 19], build(b) {
		b.fill(7, 0, 1, 9, 0, 10, WATER).fill(7, 0, 12, 9, 0, 17, WATER).fill(11, 0, 1, 13, 0, 11, WATER).fill(11, 0, 13, 13, 0, 17, WATER).fill(10, 1, 1, 10, 7, 17, GLASS).fill(10, 2, 4, 10, 2, 4, AIR).fill(10, 2, 8, 10, 2, 8, AIR).vent(8, 6, 18, [0, 0, -1]).fill(7, 5, 0, 9, 7, 0, WHITE).fill(6, 0, 7, 6, 0, 9, WATER).fill(14, 0, 3, 14, 0, 5, WATER); // two portholes in the glass, too far to the side of each sign for a throw
		b.fill(5, 1, 3, 5, 3, 5, DARK).fill(6, 1, 3, 6, 3, 5, WHITE).mark([7, 2.5, 4.5], [1, 0, 0], 'target').fill(15, 1, 7, 15, 3, 9, DARK).fill(14, 1, 7, 14, 3, 9, WHITE).mark([14, 2.5, 8.5], [-1, 0, 0], 'target'); // each sign shows its light side only to the other shore
		b.fill(1, 1, 11, 9, 7, 11, GLASS).fill(2, 1, 11, 4, 3, 11, AIR).gate(2, 1, 11, 4, 3, 11, ['green', 'green2'], 2).fill(8, 6, 11, 8, 6, 11, AIR).button(19, 1, 4, 'green').button(16, 1, 2, 'green2');
		b.fill(11, 1, 12, 19, 7, 12, DARK).fill(15, 1, 12, 17, 3, 12, AIR).gate(15, 1, 12, 17, 3, 12, ['purple', 'purple2'], 2).button(4, 1, 14, 'purple').button(1, 1, 8, 'purple2').bomb(3, 1, 2, 90, 'grab'); // where each stream ends there is a button right under it
		b.start(3, 1, 7, 0).start(17, 1, 6, 90).exit(2, 1, 16, 0).exit(16, 1, 15, 1);
		b.star(1, 1, 1).star(19, 1, 10).star(12, 3, 4);
	} },
	{ name: 'Catch me', hint: 'Both jumps are much too short. Good that you have a friend with bubbles.', size: [21, 10, 31], build(b) {
		b.fill(10, 1, 1, 10, 8, 29, GLASS).fill(1, 0, 8, 9, 0, 22, WATER).fill(11, 0, 8, 19, 0, 22, WATER).vent(10, 2, 11, [1, 0, 0]).fill(20, 1, 10, 20, 4, 12, WHITE).vent(10, 7, 17, [-1, 0, 0]).fill(0, 6, 16, 0, 8, 18, WHITE);
		b.pad(5, 1, 7, 13).fill(1, 0, 11, 9, 3, 12, DARK).fill(4, 1, 12, 6, 3, 12, WHITE); // Blue bounces over this wall and falls behind it. Only Red can see that its back is light
		b.fill(11, 5, 23, 19, 8, 29, DARK).fill(14, 5, 23, 16, 7, 23, WHITE).fill(15, 0, 22, 15, 0, 22, DARK).pad(15, 1, 22, 13); // Red bounces up in front of this roof. Only Blue can see that it is light there
		b.fill(1, 1, 26, 9, 8, 26, DARK).fill(4, 1, 26, 6, 3, 26, AIR).gate(4, 1, 26, 6, 3, 26, 'purple', 2).button(17, 4, 2, 'purple');
		b.fill(11, 1, 1, 19, 3, 7, DARK).fill(11, 4, 4, 19, 8, 4, DARK).fill(14, 4, 4, 16, 7, 4, AIR).gate(14, 4, 4, 16, 7, 4, 'green', 2).button(3, 1, 24, 'green');
		b.start(5, 1, 3, FWD).start(15, 1, 27, 0).exit(8, 1, 28, 0).exit(13, 4, 2, 1);
		b.star(1, 1, 1).star(5, 5, 11).star(15, 4, 14);
	} },
	{ name: 'Keep it blowing', ducks: true, hint: 'The bubbles only blow for a few seconds after each press. So who presses for the last one?', size: [21, 9, 25], build(b) {
		b.fill(6, 1, 1, 12, 7, 8, GLASS).fill(6, 1, 2, 9, 1, 2, AIR).fill(9, 1, 2, 9, 1, 6, AIR).fill(9, 1, 6, 12, 1, 6, AIR).fill(1, 0, 9, 19, 0, 16, WATER).button(5, 1, 7, 'green', 6.5); // from this button to the bubbles there is only the crawl, and that takes too long
		b.vent(12, 6, 4, [1, 0, 0]).gate(13, 6, 4, 13, 6, 4, 'green', 0).fill(20, 5, 3, 20, 7, 5, WHITE).fill(15, 3, 0, 17, 5, 0, WHITE).mark([16.5, 4.5, 1], [0, 0, 1]).pad(16, 1, 7, 11); // the way over is high up, so nobody can just walk through a portal
		b.fill(1, 1, 1, 3, 1, 2, DARK).fill(1, 1, 3, 4, 7, 3, GLASS).fill(4, 1, 1, 4, 7, 2, GLASS).fill(2, 3, 3, 2, 3, 3, AIR).button(2, 2, 1, 'green', 6.5); // a second button in a glass case. Only bubbles through the hole get something there. Each time they stop, it falls on the button and starts them again
		b.fill(15, 3, 24, 17, 5, 24, WHITE).mark([16.5, 4.5, 24], [0, 0, -1]).fill(1, 2, 24, 3, 4, 24, WHITE).mark([2.5, 3.5, 24], [0, 0, -1]).bomb(9, 1, 20, 90, 'grab').fill(1, 1, 9, 6, 7, 9, GLASS).fill(1, 2, 4, 3, 4, 9, GLASS).fill(2, 3, 4, 2, 3, 9, AIR);
		b.start(4, 1, 5, 290).start(4, 1, 7, 300).exit(7, 1, 22, 0).exit(12, 1, 22, 1);
		b.star(19, 1, 1).star(9, 1, 4).star(9, 2, 13);
	} },
	{ name: 'Deep end', ducks: true, throws: true, hint: 'First Blue dives, then Red. The bomb comes along, and it makes a good shadow.', size: [21, 9, 34], build(b) {
		b.fill(10, 1, 1, 10, 7, 32, GLASS).vent(15, 6, 33, [0, 0, -1]).gate(15, 6, 32, 15, 6, 32, 'green', 2).fill(14, 5, 7, 16, 7, 7, WHITE).fill(14, 5, 6, 16, 7, 6, DARK).button(12, 1, 2, 'green', 9); // the bubbles blow back over Red and end at a sign that Blue only sees from the far end
		b.fill(1, 0, 7, 9, 0, 19, WATER).fill(4, 3, 7, 6, 5, 19, GLASS).fill(5, 4, 7, 5, 4, 19, AIR).fill(4, 3, 0, 6, 5, 0, WHITE).mark([5.5, 4.5, 1], [0, 0, 1], 'target').pad(5, 1, 6, 9); // Blue's dive: a glass tube high over the water, and the pad only throws you high enough for bubbles to catch you
		b.bomb(2, 1, 22, 90, 'grab').fill(7, 4, 20, 9, 6, 20, WHITE).fill(7, 4, 19, 9, 6, 19, DARK).mark([8.5, 5.5, 21], [0, 0, 1]).fill(7, 4, 33, 9, 6, 33, WHITE).mark([8.5, 5.5, 33], [0, 0, -1]).emitter(0, 5, 32, [1, 0, 0]).receiver(10, 5, 32, [-1, 0, 0], 'orange').fill(1, 5, 31, 9, 7, 31, GLASS).fill(5, 4, 31, 9, 4, 31, GLASS).fill(5, 3, 31, 9, 3, 32, GLASS).fill(8, 5, 31, 8, 5, 31, AIR); // the bomb hangs in the light here, high up, until Red takes the bubbles on
		b.fill(11, 1, 14, 19, 3, 14, DARK).fill(14, 4, 14, 16, 4, 14, DARK).fill(17, 1, 14, 19, 3, 14, AIR).gate(17, 1, 14, 19, 3, 14, 'orange', 2, true).fill(11, 1, 14, 13, 3, 14, AIR).gate(11, 1, 14, 13, 3, 14, 'purple', 2).fill(14, 2, 14, 16, 4, 14, WHITE).fill(14, 2, 13, 16, 4, 13, DARK).mark([15.5, 3.5, 15], [0, 0, 1], 'target').button(19, 1, 16, 'green', 9).fill(11, 0, 18, 19, 0, 25, WATER);
		b.button(15, 1, 32, 'purple').fill(16, 1, 29, 16, 4, 32, GLASS).gate(17, 1, 29, 19, 3, 29, 'purple', 2).fill(17, 4, 29, 19, 4, 29, GLASS).fill(4, 1, 29, 4, 4, 32, GLASS).gate(1, 1, 29, 3, 3, 29, 'purple', 2).fill(1, 4, 29, 3, 4, 29, GLASS); // when the bubbles stop, the bomb drops on this
		b.start(3, 1, 4, FWD).start(13, 1, 6, FWD).exit(2, 1, 31, 0).exit(18, 1, 31, 1);
		b.star(11, 1, 1).star(8, 2, 10).star(5, 4, 13);
	} },
];
// The moon button.
const MOON = [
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
	{ name: 'Moon bounce', hint: 'One bounces and the other one picks the moment. Look what the yellow bars do when you let go.', size: [17, 17, 25], build(b) {
		b.fill(8, 1, 1, 8, 15, 18, GLASS).fill(8, 1, 13, 8, 15, 23, DARK).fill(1, 1, 9, 7, 8, 23, DARK).fill(9, 1, 9, 15, 15, 23, DARK);
		b.pad(4, 1, 5, 11.5).fill(1, 9, 9, 7, 15, 9, DARK).fill(2, 9, 9, 6, 14, 9, AIR).gate(2, 9, 9, 6, 14, 9, 'moon', 2, true).button(4, 9, 10, 'moon'); // Blue: up light, in heavy
		b.pad(12, 1, 5, 11.5).button(14, 1, 2, 'moon').gate(9, 8, 1, 15, 8, 8, 'moon', 1); // Red: up through the bars, and down on top of them
		b.fill(12, 9, 9, 12, 9, 12, AIR).gate(12, 9, 9, 12, 9, 9, 'moon', 2, true).fill(9, 9, 13, 15, 13, 18, AIR).fill(16, 9, 14, 16, 12, 17, WHITE).fill(8, 9, 13, 8, 13, 18, GLASS).button(10, 9, 17, 'purple');
		b.fill(1, 9, 15, 7, 15, 15, DARK).fill(3, 9, 15, 5, 11, 15, AIR).gate(3, 9, 15, 5, 11, 15, 'purple', 2).fill(8, 9, 19, 8, 12, 22, WHITE);
		b.start(2, 1, 2, FWD).start(11, 1, 2, FWD).exit(2, 9, 21, 0).exit(5, 9, 21, 1);
		b.star(1, 9, 13).star(14, 9, 2).star(1, 13, 1);
	} },
	{ name: 'Fall heavy, fly light', hint: 'Fall heavy and you get fast. Fly light and you get far. Or high, if you do it again and again!', size: [15, 19, 34], build(b) {
		b.fill(4, 1, 1, 4, 17, 7, DARK).fill(4, 1, 3, 4, 3, 6, GLASS).fill(5, 1, 7, 13, 4, 7, GLASS).fill(5, 5, 7, 13, 17, 7, DARK).fill(1, 5, 7, 3, 8, 7, DARK).fill(1, 0, 7, 3, 0, 7, WATER).fill(1, 0, 8, 13, 0, 19, WATER);
		b.fill(11, 1, 1, 13, 3, 2, DARK).fill(8, 1, 1, 10, 6, 2, DARK).fill(5, 1, 1, 7, 9, 2, DARK).fill(5, 0, 3, 7, 0, 6, WHITE); // Blue climbs and drops
		b.button(2, 1, 4, 'moon').fill(1, 10, 0, 3, 13, 0, WHITE).fill(1, 1, 0, 3, 4, 0, WHITE); // only Red can see where he comes out again
		b.fill(1, 1, 20, 13, 4, 32, DARK).fill(4, 4, 22, 9, 4, 25, WHITE).button(12, 5, 23, 'moon'); // two portals in one floor: up and down like a yo-yo
		b.fill(1, 5, 28, 13, 9, 32, DARK).fill(9, 5, 28, 11, 7, 31, AIR).gate(9, 5, 28, 11, 7, 28, 'purple', 2).button(3, 10, 30, 'purple');
		b.start(9, 1, 5, FWD).start(2, 1, 6, 0).exit(10, 5, 31, 0).exit(9, 10, 30, 1);
		b.star(12, 7, 1).star(2, 10, 12).star(12, 16, 30);
	} },
	{ name: 'Two moons', hint: 'I crawl, you leap. You crawl, I leap. And when the yellow bars wait on the other side, listen to the clock.', size: [17, 8, 26], build(b) {
		for (const x of [4, 8, 12]) b.fill(x, 1, 1, x, 6, 24, GLASS);
		for (const x of [5, 9]) b.fill(x, 1, 3, x + 2, 6, 9, DARK).fill(x, 1, 4, x + 2, 6, 8, GLASS).fill(x + 1, 1, 3, x + 1, 1, 9, AIR).fill(x, 0, 13, x + 2, 0, 20, WATER); // the first two lanes: Blue crawls and leaps this way, Red leaps and crawls that way
		for (const x of [1, 13]) b.fill(x, 1, 14, x + 2, 6, 20, DARK).fill(x, 1, 15, x + 2, 6, 19, GLASS).fill(x + 1, 1, 14, x + 1, 1, 20, AIR).fill(x, 0, 4, x + 2, 0, 10, WATER); // and back
		b.fill(4, 1, 21, 4, 6, 24, AIR).fill(12, 1, 1, 12, 6, 2, AIR).gate(1, 1, 4, 3, 6, 4, 'moon', 2, true).gate(13, 1, 10, 15, 6, 10, 'moon', 2, true);
		b.button(6, 1, 4, 'moon', 2.5).button(10, 1, 8, 'moon', 2.5).button(2, 1, 19, 'moon', 2.5).button(14, 1, 15, 'moon', 2.5);
		b.start(6, 1, 1, FWD).start(10, 1, 23, 0).exit(2, 1, 2, 0).exit(14, 1, 22, 1);
		b.star(5, 1, 11).star(10, 4, 16).star(1, 5, 7);
	} },
	{ name: 'Moonlight', hint: 'Light makes things light here. It takes both pairs of portals to get it there, and the yellow bars want it gone again.', size: [19, 12, 26], build(b) {
		b.fill(9, 1, 1, 9, 10, 24, GLASS).fill(1, 1, 12, 8, 3, 24, DARK).fill(10, 1, 12, 17, 3, 24, DARK).fill(1, 1, 12, 3, 3, 12, WHITE).fill(14, 1, 12, 16, 3, 12, WHITE);
		b.fill(5, 1, 6, 5, 10, 11, DARK).fill(13, 1, 6, 13, 10, 11, DARK); // each hides one light wall from the friend next door
		b.fill(0, 1, 3, 0, 4, 5, WHITE).fill(18, 1, 3, 18, 4, 5, WHITE).emitter(2, 1, 0, [0, 0, 1]).receiver(15, 1, 0, [0, 0, 1], 'moon');
		b.fill(1, 4, 18, 8, 10, 18, DARK).fill(3, 4, 18, 5, 6, 18, AIR).gate(3, 4, 18, 5, 6, 18, 'moon', 2, true).fill(10, 4, 18, 17, 10, 18, DARK).fill(13, 4, 18, 15, 6, 18, AIR).gate(13, 4, 18, 15, 6, 18, 'moon', 2, true);
		b.start(7, 1, 4, FWD).start(11, 1, 4, FWD).exit(4, 4, 22, 0).exit(14, 4, 22, 1);
		b.star(4, 1, 10).star(17, 1, 10).star(8, 4, 16);
	} },
	{ name: 'Bombs away', throws: true, hint: 'A light bomb flies a long way. And yellow bars can catch it, until you let go.', size: [15, 16, 36], build(b) {
		b.fill(1, 1, 1, 13, 6, 5, DARK).fill(3, 0, 6, 13, 0, 22, WATER).fill(1, 1, 6, 3, 6, 31, DARK).fill(3, 7, 6, 3, 14, 28, GLASS); // Blue's bank, the lake, and a way along the side
		b.fill(1, 7, 6, 2, 14, 6, DARK).fill(1, 7, 6, 2, 9, 6, AIR).gate(1, 7, 6, 2, 9, 6, ['green', 'green2'], 2).fill(1, 7, 10, 2, 14, 17, DARK).fill(2, 7, 10, 2, 7, 17, AIR);
		b.fill(4, 1, 23, 13, 6, 23, GLASS).gate(4, 3, 24, 13, 3, 27, 'moon', 1, true).fill(4, 4, 28, 13, 14, 28, GLASS).fill(4, 3, 28, 13, 3, 28, DARK); // Red's yard has a roof of yellow bars
		b.button(12, 1, 25, 'moon').button(5, 1, 25, 'green').button(8, 1, 25, 'green2').bomb(5, 7, 3, 100, 'grab');
		b.fill(3, 5, 29, 6, 6, 31, DARK).fill(7, 6, 29, 7, 7, 31, GLASS).button(3, 7, 30, 'moon').button(5, 7, 30, 'purple'); // the balcony over the back of the yard
		b.fill(1, 1, 32, 13, 14, 34, DARK).fill(4, 7, 32, 6, 9, 34, AIR).gate(4, 7, 32, 6, 9, 32, 'purple', 2).fill(9, 1, 32, 11, 3, 34, AIR).gate(9, 1, 32, 11, 3, 32, 'purple', 2);
		b.start(8, 7, 2, FWD).start(10, 1, 26, 0).exit(5, 7, 34, 0).exit(10, 1, 34, 1);
		b.star(13, 7, 1).star(12, 6, 30).star(1, 12, 27);
	} },
	{ name: 'Let go light', hint: 'Bubbles carry you up there, but not all the way across. What does the moon do to them?', size: [21, 20, 30], build(b) {
		b.vent(0, 2, 4, [1, 0, 0]).fill(8, 1, 2, 11, 4, 6, DARK).fill(8, 1, 3, 9, 3, 5, AIR).fill(10, 1, 3, 10, 3, 5, WHITE).gate(8, 1, 3, 8, 3, 5, 'moon', 0, true).button(15, 1, 4, 'moon').fill(2, 14, 0, 4, 16, 0, WHITE); // the bubbles stop when the moon is on
		b.fill(1, 1, 8, 19, 8, 8, GLASS).fill(1, 0, 9, 19, 0, 24, WATER).fill(13, 0, 10, 19, 2, 17, DARK).fill(17, 2, 15, 19, 2, 17, WHITE).fill(16, 3, 12, 16, 9, 17, DARK).button(18, 3, 12, 'moon'); // the first ledge. A wall hides its white floor from the ride
		b.fill(1, 1, 20, 13, 18, 28, DARK).fill(13, 1, 18, 13, 18, 19, DARK).fill(2, 14, 20, 4, 16, 20, WHITE).fill(14, 1, 25, 19, 7, 28, DARK);
		b.start(5, 1, 2, FWD).start(15, 1, 2, FWD).exit(15, 3, 16, 0).exit(16, 8, 27, 1);
		b.star(19, 1, 1).star(14, 3, 10).star(18, 17, 20);
	} },
	{ name: 'Eggshells', hint: 'Some yellow floors hold you while you are heavy, and some while you are light. Jump, and let your friend turn them over under you.', size: [11, 8, 36], build(b) {
		b.fill(1, 0, 4, 9, 0, 27, WATER).fill(1, 1, 1, 9, 2, 3, DARK).fill(1, 3, 1, 4, 3, 3, DARK).fill(1, 1, 28, 9, 2, 34, DARK).fill(5, 1, 4, 5, 6, 27, GLASS).button(5, 3, 2, 'moon').button(5, 3, 29, 'moon').bomb(2, 4, 1, 120, 'grab');
		b.fill(1, 6, 4, 4, 6, 7, DARK).gate(1, 3, 4, 4, 3, 11, 'moon', 1).gate(1, 2, 12, 4, 2, 18, 'moon', 1, true); // Blue's lane: run heavy, jump down, land light
		b.fill(1, 1, 19, 4, 6, 27, DARK).fill(4, 3, 19, 4, 3, 27, AIR).fill(4, 1, 20, 4, 2, 22, AIR).fill(4, 1, 24, 4, 2, 26, AIR).gate(4, 2, 20, 4, 2, 22, 'moon', 1).gate(4, 2, 24, 4, 2, 26, 'moon', 1, true); // and crawl the same way
		b.fill(6, 6, 4, 9, 6, 12, DARK).fill(6, 6, 23, 9, 6, 27, DARK).fill(6, 1, 4, 9, 5, 12, DARK).fill(6, 3, 4, 6, 3, 12, AIR).fill(6, 1, 5, 6, 2, 7, AIR).fill(6, 1, 9, 6, 2, 11, AIR).gate(6, 2, 5, 6, 2, 7, 'moon', 1, true).gate(6, 2, 9, 6, 2, 11, 'moon', 1); // Red's lane: crawl light, then heavy
		b.gate(6, 2, 13, 9, 2, 18, 'moon', 1, true).gate(6, 2, 19, 9, 2, 27, 'moon', 1); // and jump the same way
		b.fill(1, 3, 32, 9, 6, 34, DARK).fill(2, 3, 32, 4, 5, 34, AIR).fill(6, 3, 32, 8, 5, 34, AIR).gate(2, 3, 32, 4, 5, 32, 'moon', 2).gate(6, 3, 32, 8, 5, 32, 'moon', 2);
		b.start(3, 4, 2, FWD).start(7, 3, 2, 90).exit(3, 3, 34, 0).exit(7, 3, 34, 1);
		b.star(9, 3, 1).star(1, 3, 18).star(9, 4, 23);
	} },
	{ name: 'One giant leap', hint: 'One long line of light makes the moon, and you both walk in it. Duck, and it goes over you.', size: [23, 13, 33], build(b) {
		b.fill(1, 0, 1, 17, 0, 31, WATER).fill(1, 0, 1, 3, 1, 3, DARK).fill(1, 0, 29, 3, 1, 31, DARK).fill(1, 0, 13, 7, 1, 19, DARK).fill(18, 0, 1, 19, 1, 31, DARK).fill(4, 1, 1, 4, 4, 3, GLASS).fill(4, 1, 29, 4, 4, 31, GLASS);
		b.emitter(2, 3, 0, [0, 0, 1]).receiver(2, 3, 32, [0, 0, -1], 'moon'); // the light goes through both corridors, at the height of a head
		for (const z of [4, 20]) b.fill(1, 1, z, 1, 4, z + 8, DARK).fill(3, 1, z, 3, 3, z + 8, GLASS).fill(1, 4, z, 3, 4, z + 8, DARK);
		b.gate(2, 1, 4, 2, 1, 6, 'moon', 1).fill(2, 3, 4, 2, 3, 6, GLASS).fill(2, 1, 7, 2, 1, 7, DARK).gate(2, 1, 8, 2, 1, 11, 'moon', 1, true).fill(2, 1, 12, 2, 1, 12, DARK); // Blue: under the glass you must duck, but the floor is there only while it is heavy, so Red has to stand in the light
		b.gate(2, 1, 25, 2, 1, 28, 'moon', 1, true).fill(2, 1, 24, 2, 1, 24, DARK).gate(2, 1, 21, 2, 1, 23, 'moon', 1).fill(2, 3, 21, 2, 3, 23, GLASS).fill(2, 1, 20, 2, 1, 20, DARK); // Red: the same, the other way round
		b.fill(1, 5, 1, 3, 11, 12, DARK).fill(4, 8, 1, 7, 11, 12, DARK).fill(1, 5, 20, 3, 11, 31, DARK).vent(2, 7, 12, [0, 0, 1]).fill(1, 6, 20, 3, 8, 20, WHITE).fill(5, 1, 13, 7, 1, 15, WHITE).fill(4, 1, 12, 7, 7, 12, GLASS); // bubbles over the bank. Portals make a lift of them
		b.fill(5, 9, 11, 7, 11, 12, AIR).fill(6, 9, 3, 6, 9, 10, AIR).fill(2, 9, 3, 6, 9, 3, AIR).fill(2, 9, 3, 2, 9, 7, AIR).gate(6, 9, 10, 6, 9, 10, 'moon', 2, true).gate(2, 9, 7, 2, 9, 7, 'moon', 2); // the long way round to a room next door
		b.fill(1, 9, 8, 3, 11, 11, AIR).fill(1, 9, 12, 3, 11, 12, GLASS).fill(4, 9, 11, 4, 11, 11, AIR).gate(4, 9, 11, 4, 11, 11, 'green', 0).button(2, 9, 9, 'purple').button(3, 9, 11, 'green', 3); // its door opens only from inside
		b.bomb(1, 2, 1, 150, 'grab');
		b.fill(20, 1, 1, 21, 11, 31, DARK); for (const z of [11, 19]) b.fill(20, 2, z, 21, 4, z + 2, AIR).gate(20, 2, z, 20, 4, z + 2, 'purple', 0);
		b.start(2, 2, 2, FWD).start(2, 2, 30, 0).exit(21, 2, 12, 0).exit(21, 2, 20, 1);
		b.star(13, 6, 16).star(4, 9, 3).star(18, 2, 2);
	} },
];
// The watcher.
const WATCHER = [
	{ name: 'Right behind you', teach: 'watcher', hint: 'One carries the box in front of them. The other one stays close behind.', size: [16, 7, 26], build(b) {
		b.fill(4, 1, 6, 11, 5, 17, DARK).fill(7, 1, 1, 7, 5, 5, GLASS).box(5, 1, 4).watcher(2, 1, 24, [0, 0, -1]).fill(1, 3, 23, 3, 5, 24, DARK).watcher(13, 1, 1, [0, 0, 1]).fill(12, 3, 1, 14, 5, 2, DARK); // a roof and a wall: nothing gets at them from behind or above
		b.fill(9, 1, 18, 9, 5, 24, DARK).fill(9, 1, 20, 9, 3, 22, AIR).gate(9, 1, 20, 9, 3, 22, 'green', 0).button(6, 1, 20, 'green').box(7, 1, 23); // one box stays on the button, so now the other one leads
		b.start(5, 1, 2, FWD).start(6, 1, 2, FWD).exit(10, 1, 2, 0).exit(10, 1, 4, 1);
		b.star(5, 1, 24).star(1, 1, 1).star(14, 1, 24);
	} },
	{ name: 'Back to back', hint: 'Two watchers look at the same hall from both ends. You have two boxes and two backs.', size: [17, 7, 30], build(b) {
		b.fill(1, 1, 1, 6, 5, 28, DARK).fill(10, 1, 1, 15, 5, 28, DARK).watcher(8, 1, 1, [0, 0, 1]).fill(7, 3, 1, 9, 5, 2, DARK).watcher(8, 1, 28, [0, 0, -1]).fill(7, 3, 27, 9, 5, 28, DARK);
		b.fill(1, 1, 3, 6, 5, 8, AIR).box(2, 1, 4).box(2, 1, 7).button(8, 1, 14, 'green'); // a box on the button still covers whoever is behind it
		b.fill(10, 1, 20, 15, 5, 26, AIR).fill(10, 1, 20, 10, 5, 26, DARK).fill(10, 1, 21, 10, 3, 25, AIR).gate(10, 1, 21, 10, 3, 25, 'green', 0);
		b.start(4, 1, 4, 90).start(4, 1, 7, 90).exit(14, 1, 21, 0).exit(14, 1, 24, 1);
		b.star(1, 1, 5).star(8, 1, 25).star(9, 1, 3);
	} },
	{ name: 'Heads up', teach: 'behind', throws: true, hint: 'Each of you can see what your friend\'s watcher can\'t: what is above it, and what is behind it.', size: [19, 11, 29], build(b) {
		b.fill(9, 1, 1, 9, 9, 27, GLASS).fill(9, 3, 18, 9, 5, 20, AIR).fill(6, 0, 3, 8, 0, 6, WHITE).fill(1, 1, 8, 2, 9, 17, DARK).fill(6, 1, 8, 8, 9, 8, DARK).fill(6, 1, 9, 8, 9, 17, GLASS).fill(3, 4, 8, 5, 9, 12, DARK).watcher(4, 1, 15, [0, 0, -1]).fill(3, 10, 14, 5, 10, 16, WHITE); // only Red can see up there
		b.fill(10, 1, 1, 17, 9, 7, DARK).fill(10, 1, 22, 17, 9, 23, DARK).fill(14, 1, 22, 14, 2, 23, AIR).watcher(14, 1, 24, [0, 0, -1]).box(11, 1, 20).fill(13, 1, 28, 15, 4, 28, WHITE).mark([14.5, 2, 28], [0, 0, -1], 'target').fill(6, 1, 23, 6, 4, 25, WHITE).fill(7, 1, 23, 7, 4, 25, DARK); // it fills the doorway, so a box alone is no way past it
		b.start(7, 1, 2, FWD).start(12, 1, 10, 90).exit(2, 1, 26, 0).exit(11, 1, 26, 1);
		b.star(1, 1, 1).star(17, 1, 9).star(17, 1, 26);
	} },
	{ name: 'Blinds', ducks: true, hint: 'Each button opens your friend\'s door, and the blinds in front of their watcher too. But bars never shut on somebody who is in the way.', size: [21, 9, 24], build(b) {
		b.fill(4, 1, 1, 5, 7, 8, GLASS).fill(4, 1, 2, 5, 1, 6, AIR).gate(5, 1, 2, 5, 1, 6, 'orange', 0).fill(4, 1, 8, 9, 7, 10, DARK).fill(7, 1, 8, 8, 6, 9, AIR).fill(7, 3, 10, 8, 6, 10, AIR).fill(6, 3, 7, 9, 7, 7, GLASS).button(7.5, 1, 8.5, 'green');
		b.fill(1, 1, 18, 9, 7, 18, DARK).fill(1, 1, 18, 3, 3, 18, AIR).gate(1, 1, 18, 3, 3, 18, 'orange', 2).watcher(2, 1, 20, [0, 0, -1]).fill(4, 1, 19, 4, 7, 22, DARK).fill(6, 1, 18, 8, 3, 18, AIR).gate(6, 1, 18, 8, 3, 18, 'orange', 2);
		b.fill(15, 1, 1, 16, 7, 8, GLASS).fill(15, 1, 2, 16, 1, 6, AIR).gate(15, 1, 2, 15, 1, 6, 'green', 0).fill(11, 1, 8, 16, 7, 10, DARK).fill(12, 1, 8, 13, 6, 9, AIR).fill(12, 3, 10, 13, 6, 10, AIR).fill(11, 3, 7, 14, 7, 7, GLASS).button(12.5, 1, 8.5, 'orange');
		b.fill(11, 1, 18, 19, 7, 18, DARK).fill(17, 1, 18, 19, 3, 18, AIR).gate(17, 1, 18, 19, 3, 18, 'green', 2).watcher(18, 1, 20, [0, 0, -1]).fill(16, 1, 19, 16, 7, 22, DARK).fill(12, 1, 18, 14, 3, 18, AIR).gate(12, 1, 18, 14, 3, 18, 'purple', 2);
		b.fill(10, 1, 1, 10, 7, 22, GLASS).box(9, 1, 1).box(12, 1, 15).button(6, 1, 14, 'purple');
		b.start(7, 1, 2, FWD).start(13, 1, 2, FWD).exit(7, 1, 21, 0).exit(13, 1, 21, 1);
		b.star(1, 1, 17).star(19, 1, 1).star(9, 1, 16);
	} },
	{ name: 'You light mine', teach: 'dazzle', hint: 'Nobody can cross the water and blind their own watcher at the same time. So who can?', size: [19, 9, 30], build(b) {
		b.fill(9, 1, 1, 9, 7, 28, GLASS).fill(9, 1, 8, 9, 7, 17, DARK).fill(1, 0, 9, 8, 0, 14, WATER).fill(10, 0, 9, 17, 0, 14, WATER).emitter(18, 1, 3, [-1, 0, 0]).fill(0, 1, 2, 0, 4, 8, WHITE).fill(18, 1, 6, 18, 4, 8, WHITE).fill(13, 1, 0, 15, 4, 0, WHITE);
		b.fill(1, 1, 18, 2, 7, 22, DARK).fill(0, 1, 15, 0, 4, 17, WHITE).fill(6, 1, 18, 8, 7, 22, GLASS).watcher(4, 1, 25, [0, 0, -1]).emitter(4, 1, 0, [0, 0, 1]).gate(3, 1, 1, 5, 3, 1, 'purple', 2);
		b.fill(16, 1, 18, 17, 7, 22, DARK).fill(18, 1, 15, 18, 4, 17, WHITE).fill(10, 1, 18, 12, 7, 22, GLASS).watcher(14, 1, 25, [0, 0, -1]).button(11, 1, 26, 'purple');
		b.start(7, 1, 6, FWD).start(11, 1, 6, FWD).exit(1, 1, 27, 0).exit(17, 1, 27, 1);
		b.star(1, 1, 1).star(17, 1, 1).star(8, 1, 27);
	} },
	{ name: 'Something to hide behind', ducks: true, throws: true, hint: 'There is only one thing here to hide behind, and it starts ticking when you lift it. Look around first.', size: [21, 10, 35], build(b) {
		b.fill(1, 1, 1, 19, 1, 33, DARK).fill(1, 3, 9, 19, 8, 17, DARK).fill(1, 2, 9, 8, 2, 17, DARK).fill(12, 2, 9, 19, 2, 17, DARK).fill(10, 1, 23, 10, 1, 23, AIR).watcher(10, 1, 23, [0, 0, -1]).bomb(10, 2, 6, 60, 'grab'); // it peeks out of a hole in the floor, right into the tunnel
		b.fill(1, 2, 25, 19, 8, 25, GLASS).fill(3, 2, 26, 3, 8, 28, DARK).fill(3, 2, 27, 3, 3, 27, AIR).watcher(3, 2, 27, [1, 0, 0]).watcher(18, 2, 27, [-1, 0, 0]).fill(17, 5, 26, 19, 8, 28, DARK);
		b.fill(0, 2, 26, 0, 5, 28, WHITE).mark([1, 3, 27.5], [1, 0, 0], 'target').fill(0, 2, 19, 0, 5, 22, WHITE).fill(1, 2, 29, 19, 8, 29, DARK).fill(14, 2, 29, 16, 4, 29, AIR); // one of the two in the hall has its back to a light wall
		b.start(8, 2, 2, FWD).start(12, 2, 2, FWD).exit(9, 2, 32, 0).exit(11, 2, 32, 1);
		b.star(1, 2, 1).star(19, 2, 18).star(16, 2, 26);
	} },
	{ name: 'Over its head', throws: true, hint: 'A watcher\'s light is only as high as that wall. And whatever you throw while you stand on the moon button is light, too.', size: [19, 10, 31], build(b) {
		b.fill(9, 1, 1, 9, 8, 18, GLASS).fill(1, 1, 9, 5, 8, 18, DARK).fill(13, 1, 9, 17, 8, 18, DARK).fill(6, 1, 9, 8, 2, 9, DARK).fill(10, 1, 9, 12, 2, 9, DARK).watcher(7, 1, 17, [0, 0, -1]).watcher(11, 1, 17, [0, 0, -1]).button(11, 1, 3, 'moon').box(14, 1, 3); // over the wall, over the light and over the watcher
		b.fill(1, 1, 22, 17, 8, 22, DARK).fill(1, 1, 22, 4, 3, 22, AIR).fill(7, 1, 22, 17, 3, 22, GLASS).fill(1, 4, 23, 17, 8, 25, DARK).watcher(17, 1, 24, [-1, 0, 0]).button(2, 1, 24, 'moon'); // too low for a leap
		b.fill(1, 1, 26, 17, 8, 26, DARK).fill(12, 1, 26, 14, 3, 26, AIR);
		b.start(7, 1, 2, FWD).start(13, 1, 5, FWD).exit(7, 1, 28, 0).exit(9, 1, 28, 1);
		b.star(1, 1, 1).star(17, 1, 20).star(7, 4, 13);
	} },
	{ name: 'Moving cover', hint: 'The watcher looks right down your hall. Send something on ahead, and stay in its shadow!', size: [21, 12, 32], build(b) {
		b.fill(10, 1, 1, 10, 10, 22, GLASS).fill(10, 1, 23, 10, 10, 30, DARK).fill(6, 1, 1, 6, 10, 22, DARK).fill(6, 1, 7, 6, 4, 9, GLASS).fill(6, 1, 12, 6, 3, 12, AIR).fill(1, 1, 10, 5, 10, 22, DARK).fill(3, 1, 10, 3, 3, 12, AIR).fill(4, 1, 12, 5, 3, 12, AIR); // each window shows the friend's light wall, but not your own
		b.fill(14, 1, 1, 14, 10, 22, DARK).fill(14, 1, 7, 14, 4, 9, GLASS).fill(14, 1, 12, 14, 3, 12, AIR).fill(15, 1, 10, 19, 10, 22, DARK).fill(17, 1, 10, 17, 3, 12, AIR).fill(15, 1, 12, 16, 3, 12, AIR);
		b.fill(7, 0, 1, 9, 0, 22, WATER).fill(11, 0, 1, 13, 0, 22, WATER).fill(7, 1, 0, 9, 4, 0, WHITE).fill(11, 1, 0, 13, 4, 0, WHITE).mark([8.5, 2, 1], [0, 0, 1], 'light').mark([12.5, 2, 1], [0, 0, 1], 'light').watcher(8, 1, 26, [0, 0, -1]).watcher(12, 1, 26, [0, 0, -1]);
		b.vent(2, 11, 4, [0, -1, 0]).vent(18, 11, 4, [0, -1, 0]).fill(1, 0, 3, 3, 0, 5, WHITE).fill(17, 0, 3, 19, 0, 5, WHITE).fill(4, 1, 2, 4, 10, 6, GLASS).fill(1, 1, 2, 3, 10, 2, GLASS).fill(1, 1, 6, 3, 10, 6, GLASS).box(2, 1, 4).fill(16, 1, 2, 16, 10, 6, GLASS).fill(17, 1, 2, 19, 10, 2, GLASS).fill(17, 1, 6, 19, 10, 6, GLASS).box(18, 1, 4); // each box stands behind glass, so only the bubbles can take it
		b.fill(1, 1, 28, 9, 5, 30, DARK).fill(11, 1, 28, 19, 5, 30, DARK).fill(3, 0, 24, 5, 0, 26, WHITE).fill(15, 0, 24, 17, 0, 26, WHITE); // and then everybody wants their own bubbles back
		b.start(5, 1, 9, 315).start(15, 1, 9, 45).exit(4, 6, 29, 0).exit(16, 6, 29, 1);
		b.star(1, 1, 9).star(19, 1, 24).star(8, 7, 26);
	} },
	{ name: 'Blink', ducks: true, hint: 'The light can go through portals, and so can you, right behind it. Then step out of its way! Before you run off, leave a portal for your friend.', size: [19, 9, 30], build(b) {
		b.fill(9, 1, 1, 9, 7, 8, GLASS).fill(1, 1, 9, 17, 7, 12, DARK).fill(8, 1, 3, 9, 7, 5, DARK).fill(8, 1, 4, 8, 1, 4, AIR).emitter(9, 1, 4, [-1, 0, 0]).gate(8, 1, 4, 8, 1, 4, 'green', 0).button(3, 1, 7, 'green', 6.5).fill(0, 1, 3, 0, 4, 5, WHITE).mark([1, 2, 4.5], [1, 0, 0], 'light').fill(18, 1, 3, 18, 4, 7, WHITE);
		b.fill(1, 1, 12, 3, 4, 12, WHITE).mark([2.5, 2, 13], [0, 0, 1], 'target').fill(0, 1, 14, 0, 4, 17, WHITE).fill(4, 1, 13, 4, 7, 28, GLASS).fill(4, 1, 22, 4, 3, 24, AIR).watcher(2, 1, 26, [0, 0, -1]).fill(1, 1, 27, 3, 7, 28, DARK);
		b.fill(5, 1, 20, 17, 7, 20, DARK).fill(14, 1, 13, 17, 7, 19, DARK).fill(11, 1, 9, 13, 1, 12, AIR).button(7, 1, 23, 'green', 4.5); // a crawl to the one window that shows where the hall begins
		b.start(5, 1, 6, 60).start(13, 1, 4, FWD).exit(9, 1, 27, 0).exit(12, 1, 27, 1);
		b.star(7, 1, 1).star(13, 1, 19).star(1, 1, 25);
	} },
	{ name: 'Class of two', ducks: true, hint: 'Lift the bomb, and you are heavy again in four seconds. And look behind you before you jump!', size: [19, 19, 52], build(b) {
		b.fill(1, 1, 1, 17, 6, 35, DARK).fill(1, 7, 1, 17, 11, 5, DARK).fill(1, 6, 6, 17, 6, 13, WATER).fill(6, 12, 1, 12, 17, 5, DARK).fill(6, 12, 4, 8, 12, 4, AIR).fill(8, 12, 1, 8, 12, 4, AIR).fill(8, 12, 1, 10, 12, 1, AIR).fill(10, 12, 1, 10, 12, 4, AIR).fill(10, 12, 4, 12, 12, 4, AIR).fill(13, 12, 5, 17, 17, 5, GLASS).fill(6, 7, 6, 6, 17, 15, GLASS);
		b.button(14, 12, 2, 'moon', 4).bomb(14, 12, 2, 100, 'grab').fill(18, 12, 1, 18, 15, 4, WHITE).fill(8, 13, 5, 10, 15, 5, WHITE).mark([9.5, 14.5, 6], [0, 0, 1], 'target'); // 1: the bomb holds the moon, at the end of a long crawl
		b.fill(1, 7, 16, 17, 17, 16, DARK).fill(2, 7, 16, 4, 9, 16, AIR).gate(2, 7, 16, 4, 9, 16, 'green', 2).button(11, 7, 14, 'green').fill(14, 7, 16, 16, 9, 16, AIR).fill(8, 10, 16, 10, 12, 16, WHITE).fill(8, 10, 15, 10, 12, 15, DARK).fill(11, 8, 17, 11, 17, 21, DARK).fill(1, 1, 22, 17, 6, 29, AIR).fill(0, 1, 24, 0, 4, 27, WHITE).watcher(9, 7, 31, [0, 0, -1]).fill(7, 7, 32, 11, 17, 33, DARK); // 2: bubbles over the light, until the clock stops
		b.vent(14, 18, 19, [0, -1, 0]).gate(13, 12, 18, 15, 12, 20, 'orange', 1).button(16, 7, 21, 'orange', 7.5).fill(13, 6, 18, 15, 6, 20, WHITE);
		b.fill(8, 10, 33, 10, 12, 33, WHITE).fill(3, 0, 38, 5, 0, 40, WHITE).button(14, 1, 36.4, 'purple').fill(1, 1, 44, 17, 3, 50, DARK).fill(1, 4, 44, 17, 17, 44, GLASS).fill(7, 5, 44, 11, 11, 44, AIR).gate(7, 5, 44, 11, 11, 44, 'purple', 2).gate(7, 5, 45, 11, 11, 45, 'moon', 2, true); // 3: down there, out behind you, and through the window
		b.start(3, 12, 2, FWD).start(4, 12, 4, 270).exit(7, 4, 48, 0).exit(11, 4, 48, 1);
		b.star(8, 12, 1).star(2, 7, 34).star(16, 1, 43);
	} },
];
const COOP = chapters({ together: TOGETHER, bomb: BOMB, clock: CLOCK, bubbles: BUBBLES, moon: MOON, watcher: WATCHER });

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
