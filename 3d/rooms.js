// Rooms for Portal Bots 3D. Every number is a block. x goes right, y goes up, z goes away from the start.
// A robot jumps 1.1 m up and about 4.5 m across, so 5 m of water or a 2 m step needs a portal.
(function (root) {
'use strict';
const { WHITE, DARK, GLASS, WATER, AIR } = typeof module !== 'undefined' && module.exports ? require('./sim.js') : root.PB;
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
];

const api = { SOLO, COOP };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ROOMS = api;
})(typeof window !== 'undefined' ? window : globalThis);
