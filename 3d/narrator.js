// Tess, the robot who runs the tests: when she talks, and the words on the screen while she does. Her lines are in lines.js, and sound.js plays the recordings.
(function () {
'use strict';
const box = document.getElementById('talk'), GAP = 16, WET = 5, TOLD = 'portalbots3d-jokes'; // GAP: seconds of quiet between small remarks, and WET before one about the water, which is funniest right away
box.innerHTML = '<svg viewBox="0 0 48 48"><path d="M24 9V3" stroke="#aab3c5" stroke-width="2.5"/><path d="M24 4l-8-3v6zM24 4l8-3v6z" fill="#f06595"/><rect x="5" y="9" width="38" height="33" rx="13" fill="#e6fcf5" stroke="#20c997" stroke-width="2.5"/><circle cx="15.5" cy="22" r="6" fill="#fff" stroke="#2b3245" stroke-width="2.2"/><circle cx="32.5" cy="22" r="6" fill="#fff" stroke="#2b3245" stroke-width="2.2"/><path d="M21.5 22h5" stroke="#2b3245" stroke-width="2.2"/><circle cx="16.5" cy="22.5" r="2.3"/><circle cx="33.5" cy="22.5" r="2.3"/><path d="M27 13.500l10-2" stroke="#2b3245" stroke-width="2.2" stroke-linecap="round"/><rect class="mouth" x="17" y="31.5" width="14" height="5" rx="2.5" fill="#f06595"/></svg><span></span>';
const words = box.querySelector('span'); let used = {}; try { used = JSON.parse(localStorage.getItem(TOLD)) || {}; } catch (e) {} // the numbers of the lines of each kind she has used, kept between visits
let on = true, now = null, next = null, quiet = GAP, still = 0, misses = 0, shots = 0, told = {}, duel = 0; // duel: how many points win this battle
const pull = kind => { // each line of a kind comes up once before any comes back
	const all = LINES[kind].map((_, i) => i), was = used[kind] || []; let left = all.filter(i => !was.includes(i));
	if (!left.length) { used[kind] = all.length > 1 ? was.slice(-1) : []; left = all.filter(i => !used[kind].includes(i)); } // all used: start over, but not with the one she just said
	const i = left[Math.floor(Math.random() * left.length)]; used[kind] = [...(used[kind] || []), i]; try { localStorage.setItem(TOLD, JSON.stringify(used)); } catch (e) {} return i;
};
function say(kind, loud) { // loud: it matters more than what she's saying now
	if (!on || now && (now.loud || !loud) || !loud && quiet < (['splash', 'soaked', 'sunk'].includes(kind) ? WET : GAP)) return false;
	hush(); const i = pull(kind), text = LINES[kind][i], me = now = { loud, kind, text, t: 0, for: 1.4 + text.length * .062, heard: false }; quiet = 0;
	SND.say(`${kind}-${i + 1}`).then(s => { if (s && now === me) { me.for = me.t + s + .5; me.heard = true; } else if (s) SND.hush(); });
	words.textContent = text; box.classList.add('on'); return true;
}
function hush() { if (now) SND.hush(); now = null; box.classList.remove('on'); }
const later = (kind, wait, loud) => { if (!next || loud || !next.loud) next = { kind, wait, loud }; };
window.TESS = {
	get now() { return now; }, say, hush() { hush(); next = null; },
	set on(q) { on = q; if (!q) TESS.hush(); }, get on() { return on; },
	start(S, { again, first, back, asked }) { // a room opens. again: the same room once more, and asked: the player chose that
		duel = S.duel ? S.duel.to : 0; still = misses = shots = 0; told.wait = 0; if (duel) { told = {}; next = null; later(first && !back ? 'hello' : again ? 'rematch' : 'duel', .3, true); return; } if (again) { if (asked && Math.random() < .4) later('again', .5); return; } told = {}; next = null; // told: what she says only once in a room, however often it starts over
		if (first) later(back ? 'back' : 'hello', .9, true); else if (S.def.teach) later(S.def.teach, .9, true); else if (S.bomb) later('bomb', .9, true); else if (S.sweeper && Math.random() < .5) later('sweeper', .9, true); else if (Math.random() < .75) later(S.players.length > 1 && Math.random() < .6 ? 'pair' : 'start', .9, true);
	},
	hear(e) { // something happened in the room
		if (duel) { if (e.t === 'point') { const [a, b] = e.score; later(a === b && a === duel - 1 ? 'match' : e.own ? 'own' : { swim: 'pool', stomp: 'squash', box: 'mailed' }[e.how] || 'point', .7, true); } return; }
		if (e.t === 'boom') later('boom', 3.4, true); if (e.t === 'caught') later('caught', 1.1, true); if (e.t === 'zap') later(e.by < 0 ? 'seen' : e.by === e.i ? 'zap' : 'friend', .9, true); if (e.t === 'bonk') later('bonk', .5, true); if (e.t === 'sweep' && !told.swept) { told.swept = true; later('swept', .7, true); } if (e.t === 'fuse' && !told.bomb) { told.bomb = true; later('fuse', .8, true); } if (e.t === 'tick' && e.left === 10 && !told.ten) { told.ten = true; later('ten', 0, true); }
		if (e.t === 'splash' && e.i >= 0) { told.dips = (told.dips || 0) + 1; later(told.dips > 2 && Math.random() < .5 ? 'soaked' : 'splash', .4); } if (e.t === 'splash' && e.box) later('sunk', .4); if (e.t === 'star') later('star', .5); if (e.t === 'bump' && e.i >= 0 && e.floor && e.v > 17) later('fall', .3);
		if (e.t === 'shot') { still = 0; if (e.ok) { if (++shots === 25) later('many', .3); } else if (++misses % 5 === 0) later('miss', .3); }
		if (['press', 'grab', 'lit', 'gate', 'pass'].includes(e.t)) still = 0;
	},
	won(S, { last, best, slow }) { later(S.duel ? 'duelwin' : last ? 'end' : S.got < S.stars.length && Math.random() < .3 ? 'nostar' : best && Math.random() < .6 ? 'best' : slow ? 'slow' : S.players.length > 1 && Math.random() < .6 ? 'pairwin' : 'win', .3, true); },
	tick(dt, S) { // S: the room while it's being played, or null
		if (next && (next.wait -= dt) <= 0) { const q = next; next = null; say(q.kind, q.loud); }
		if (now) { now.t += dt; if (now.t > now.for) hush(); } else quiet += dt;
		if (!S || S.winT || S.blown || S.caught) return; still += dt; if (still > 50 && !duel) { still = -40; say('stuck'); }
		if (S.players.length > 1 && !told.first && S.players.some(p => p.done) && !S.players.every(p => p.done)) { told.wait = (told.wait || 0) + dt; if (told.wait > 1.5) { told.first = true; say('first', true); } }
	},
};
})();
