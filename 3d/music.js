// The music of Portal Bots 3D: four songs of our own that take turns. One is quiet lab air with no beat. Three are slow retro beats: old synthesizers, and a worn-out drum machine echoing down a hall. Everything is made from oscillators and noise.
// A song is a list of steps. Its step(i, t) starts whatever sounds at step i, at time t. Chords list the lowest note first, as piano key numbers (60 is middle C).
(function () {
'use strict';
const LOUD = .155, HALF = .5, hz = m => 440 * Math.pow(2, (m - 69) / 12), some = (a, b) => a + Math.random() * (b - a), one = q => q[Math.floor(Math.random() * q.length)];
const M = { get level() { return out ? out.gain.value : 0; }, on: true, volume: 5, playing: false, pick: 'all', now: null, i: 0, at: 0 }; // volume: 1 to 10, where 5 is as it was written. pick: 'all', 'ambient' or 'beats'. now: the song, i: its next step, at: when that step sounds
let ac = null, out = null, room = null, hiss = null, bus = null, echo = null, drums = null; // bus: where this song's sounds go, so it can fade out while the next one starts. drums: the way there for the drums, through the distortion and their own echo
function noise(s) { const b = ac.createBuffer(1, ac.sampleRate * s, ac.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; return b; }
function make(gain, ...to) { const g = ac.createGain(); g.gain.value = gain; for (const q of to) g.connect(q); return g; }
function setup() {
	out = make(0, ac.destination); hiss = noise(1.5);
	const b = ac.createBuffer(2, ac.sampleRate * 3.5, ac.sampleRate); // a big empty room
	for (let c = 0; c < 2; c++) { const ch = b.getChannelData(c); let soft = 0; for (let i = 0; i < ch.length; i++) { soft += (Math.random() * 2 - 1 - soft) * .35; ch[i] = soft * Math.pow(1 - i / ch.length, 3.2); } }
	room = ac.createConvolver(); room.buffer = b; room.connect(make(.9, out));
}

const WORN = Float32Array.from({ length: 1025 }, (_, i) => { const x = i / 512 - 1, y = Math.tanh(x * 7 + .25) - Math.tanh(.25); return y * .8 + Math.round(y * 9) / 9 * .2; }); // squashes the loud parts, a little unevenly, and adds the grit of an old sampler
function drumsTo(beat) {
	const push = make(2.2), bent = ac.createWaveShaper(), dull = ac.createBiquadFilter(), late = ac.createDelay(2), back = make(.52, late), thin = ac.createBiquadFilter(); bent.curve = WORN; bent.oversample = '2x'; dull.type = 'lowpass'; dull.frequency.value = 3400; thin.type = 'bandpass'; thin.frequency.value = 900; thin.Q.value = .4; late.delayTime.value = beat * 6;
	push.connect(bent); bent.connect(dull); dull.connect(make(.1, bus)); dull.connect(make(.16, room)); dull.connect(make(.075, late)); late.connect(thin); thin.connect(back); thin.connect(make(1, bus, room)); return push;
}

/* ---------- instruments ---------- */
function osc(t, end, m, type, off = 0) { const o = ac.createOscillator(); o.type = type; o.frequency.value = hz(m); o.detune.value = off; o.start(t); o.stop(end); return o; }
function pad(t, notes, dur, rise, vol, bright) { // a held chord that swells and melts into the next one
	const f = ac.createBiquadFilter(), end = t + dur + rise * 1.4, g = make(0, bus, room); f.type = 'lowpass'; f.frequency.setValueAtTime(bright * .5, t); f.frequency.linearRampToValueAtTime(bright, t + dur * .55); f.frequency.linearRampToValueAtTime(bright * .45, end); f.connect(g);
	g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + rise); g.gain.setValueAtTime(1, t + dur); g.gain.linearRampToValueAtTime(0, end);
	notes.forEach((m, i) => { const wow = ac.createOscillator(), far = make(7); wow.frequency.value = some(.12, .3); wow.connect(far); wow.start(t); wow.stop(end + .1); for (const off of [-6, 6]) { const o = osc(t, end + .1, m, i ? 'triangle' : 'sine', off + some(-2, 2)); far.connect(o.detune); o.connect(make((i ? .6 : 1) * vol, f)); } }); // each note drifts a little sharp and flat, like an old tape
}
function pluck(t, m, dur, type, vol, cut, wet = 0) { // one note of a synthesizer pattern. wet: how much goes to the echo
	const a = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 3; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(Math.max(120, cut * .25), t + dur);
	a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(vol, t + .006); a.gain.exponentialRampToValueAtTime(.0004, t + dur); osc(t, t + dur + .03, m, type).connect(f); f.connect(a); a.connect(bus); if (wet) a.connect(make(wet, echo, room));
}
function glass(t, m, vol, dry = 0) { // a struck glass
	const o = osc(t, t + 2.7, m, 'sine'), w = osc(t, t + 2.7, m, 'sine'), k = ac.createGain(), a = ac.createGain(), f = hz(m); w.frequency.value = f * 3.5; k.gain.setValueAtTime(f * .7, t); k.gain.exponentialRampToValueAtTime(1, t + .7); w.connect(k); k.connect(o.frequency);
	a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(vol, t + .012); a.gain.exponentialRampToValueAtTime(.0002, t + 2.6); o.connect(a); a.connect(room); if (dry) a.connect(make(dry, bus, echo));
}
function kick(t, vol) { const o = osc(t, t + .4, 40, 'sine'), a = make(vol, drums); o.frequency.setValueAtTime(105, t); o.frequency.exponentialRampToValueAtTime(41, t + .12); a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.001, t + .36); o.connect(a); }
function tss(t, vol, dur, low) { // noise: a hat when it is high and short, a snap when it is lower and longer
	const n = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); n.buffer = hiss; f.type = low < 4000 ? 'bandpass' : 'highpass'; f.frequency.value = low; f.Q.value = .9; a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.0005, t + dur); n.connect(f); f.connect(a); a.connect(drums); n.start(t, some(0, 1)); n.stop(t + dur + .02);
}

/* ---------- songs ---------- */
const AIR = [[45, 57, 59, 64, 67], [41, 55, 57, 64, 69], [48, 55, 59, 64, 66], [40, 55, 59, 62, 69]];
const SLOW = [[38, 57, 60, 64, 65], [34, 53, 57, 62, 65], [41, 55, 57, 60, 64], [43, 53, 58, 62, 65]], SLOW_ARP = [1, 3, 2, 4, 3, 0, 4, 2, 1, 0, 3, 4, 2, 0, 4, 3];
const NIGHT = [[40, 55, 59, 62, 66], [36, 55, 59, 64, 67], [45, 55, 60, 64, 71], [35, 54, 57, 62, 66]], FIVE = [76, 71, 74, 67, 0], SEVEN = [64, 0, 69, 71, 0, 62, 0];
const BLINK = [[48, 55, 58, 63, 67], [44, 55, 60, 63, 67], [41, 56, 60, 63, 67], [43, 53, 58, 62, 65]], BLINK_ARP = [1, 2, 3, 4, 3, 2], TUNE = [79, 0, 0, 0, 0, 0, 75, 0, 77, 0, 0, 0, 0, 0, 0, 0, 74, 0, 0, 0, 0, 0, 70, 0, 72, 0, 0, 0, 0, 0, 0, 0];
const SONGS = [
	{ name: 'Lab air', kind: 'ambient', beat: 1, steps: 80, vol: .95, wait: .4, // no drums: a chord every 16 seconds, the hum of machines behind the wall, and now and then a glassy note or two far-off blips
		open(t) {
			const all = []; for (const [f, vol, slow] of [[55, .05, .05], [82.4, .022, .083], [110.3, .012, .031]]) { const o = ac.createOscillator(), l = ac.createOscillator(), a = make(vol, bus); o.frequency.value = f; l.frequency.value = slow; l.connect(make(vol * .5, a.gain)); o.connect(a); all.push(o, l); }
			const air = ac.createBufferSource(), f = ac.createBiquadFilter(); air.buffer = hiss; air.loop = true; f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .5; air.connect(f); f.connect(make(.006, bus)); all.push(air); all.forEach(q => q.start(t)); return all;
		},
		step(i, t) { const c = AIR[(i >> 4) % 4]; if (i % 16 === 0) pad(t, c, 16, 5, .022, 820); if (i > 4 && Math.random() < .15) { glass(t, one(c.slice(1)) + one([12, 24]), .022); if (Math.random() < .4) glass(t + some(.35, .7), one(c.slice(1)) + 12, .014); } if (i % 32 === 20) { const b = one([88, 91]); glass(t, b, .006); glass(t + .23, b + 5, .006); } } },
	{ name: 'Slow circuits', kind: 'beats', beat: 60 / 70 / 4, steps: 512, vol: .95, wait: 3, // a lazy swung beat, far away, under a wandering pattern
		step(i, t) {
			const s = i % 16, bar = i >> 4, c = SLOW[(bar >> 1) % 4], hits = bar >= 8 && bar < 28 && bar !== 17, late = s % 2 ? t + this.beat * .22 : t; // the odd steps come a little late, which is what makes it swing
			if (i % 32 === 0) pad(t, c, this.beat * 32, 2.6, .028, 900); const a = SLOW_ARP[(i + (bar % 4 === 3 ? 5 : 0)) % 16]; if (a && bar >= 2 && bar < 30 && s % 4 !== 1) pluck(late, c[a] + 12, .34, 'triangle', bar < 6 ? .016 : .024, bar < 8 ? 900 : 1400, .6);
			if (bar >= 4 && bar < 30) { if (s === 0) pluck(t, c[0], 1.3, 'triangle', .13, 380); if (s === 10 && bar % 2) pluck(t, c[0], .7, 'triangle', .08, 380); }
			if (hits) { if (s === 0 || s === 10 && bar % 2) kick(t, s ? .1 : .15); if (s === 8) tss(t, .11, .17, 1500); if (s === 6 || s === 15 && bar % 4 === 1) tss(late, .035, .05, 7000); }
			if (bar >= 10 && i % 64 === 38) { glass(t, c[4] + 12, .022, .3); glass(t + this.beat * 3, c[3] + 12, .017, .3); }
		} },
	{ name: 'Night shift', kind: 'beats', beat: 60 / 78 / 4, steps: 576, vol: 1, wait: 3, // two patterns, five and seven steps long, that keep sliding past each other over a slow, broken beat
		step(i, t) {
			const s = i % 16, bar = i >> 4, c = NIGHT[(bar >> 2) % 4], hits = bar >= 8 && bar < 31 && (bar < 18 || bar > 20);
			if (i % 64 === 0) pad(t, c, this.beat * 64, 3.4, .027, 720); const a = FIVE[i % 5], b = SEVEN[i % 7]; if (a && s % 2 === 0) pluck(t, a, .42, 'triangle', bar < 2 ? .018 : .03, 1900, .6); if (b && bar >= 4 && bar < 32 && s % 2) pluck(t, b, .26, 'triangle', .018, 1200, .5);
			if (bar >= 5 && bar < 33 && s === 0) pluck(t, c[0], 2, 'sawtooth', .06, 240);
			if (hits) { if (s === 0 || s === 11 && bar % 2) kick(t, .14); if (s === 8) tss(t, .1, .24, 1100); if (s === 14 && bar % 2 === 0) tss(t, .03, .07, 6500); }
			if (bar >= 12 && i % 128 === 72) glass(t, c[4] + 12, .026, .3);
		} },
	{ name: 'Blinking lights', kind: 'beats', beat: 60 / 86 / 4, steps: 576, vol: 1, wait: 3, // a rippling pattern in sixes, a soft low pulse, and a small slow tune from far off
		step(i, t) {
			const s = i % 16, bar = i >> 4, c = BLINK[(bar >> 1) % 4], hits = bar >= 8 && bar < 32 && (bar < 18 || bar > 20), n = TUNE[i % 32];
			if (i % 32 === 0) pad(t, c, this.beat * 32, 2.2, .026, 900); if (bar >= 1 && s % 2 === 0) pluck(t, c[BLINK_ARP[(i >> 1) % 6]] + 12, .3, 'triangle', .026, 1900, .6);
			if (bar >= 4 && bar < 33 && s % 4 === 0) pluck(t, c[0] - 12 + (c[0] < 43 ? 12 : 0), .5, 'sawtooth', s ? .04 : .06, 300);
			if (hits) { if (s === 0 || s === 6 && bar % 2) kick(t, .13); if (s === 12) tss(t, .1, .2, 1300); if (s === 4 && bar % 4 === 2) tss(t, .03, .06, 6500); }
			if (n && bar >= 10 && bar < 34 && bar % 8 < 4) pluck(t, n, 1.3, 'triangle', .034, 2200, .8);
		} },
];

/* ---------- playing them ---------- */
function begin(n) { // fades this song out and starts another
	const t = ac.currentTime; if (bus) { const old = bus, more = M.more; old.gain.setTargetAtTime(0, t, M.now.wait > 1 ? .9 : 1.6); setTimeout(() => { more.forEach(q => q.stop()); old.disconnect(); }, 9000); }
	const s = M.now = SONGS[n]; bus = make(s.vol, out); echo = ac.createDelay(1.5); const back = make(.4, echo), dim = ac.createBiquadFilter(); echo.delayTime.value = Math.min(1.4, s.beat * 3); dim.type = 'lowpass'; dim.frequency.value = 1800; echo.connect(dim); dim.connect(back); dim.connect(make(.55, bus)); drums = drumsTo(s.beat);
	M.i = 0; M.at = t + s.wait; M.more = s.open ? s.open(t) : [];
}
const fits = s => M.pick === 'all' || s.kind === M.pick;
function next() { let n = M.now ? SONGS.indexOf(M.now) : M.pick === 'beats' ? 0 : SONGS.length - 1; do n = (n + 1) % SONGS.length; while (!fits(SONGS[n])); begin(n); } // the first song is the quiet one
function tick() {
	ac = SND.ac; if (!ac || ac.state !== 'running') return; if (!out) setup();
	const now = ac.currentTime, on = M.on && M.playing; out.gain.setTargetAtTime(on ? LOUD * Math.pow(M.volume / 5, 1.35) * (SND.speaking ? HALF : 1) : 0, now, on ? .2 : .15); if (!on) return; // it steps back while she talks
	if (!M.now || !fits(M.now)) next(); if (M.at < now) { M.i -= M.i % 16; M.at = now + .05; } // after a pause it picks up at the start of the bar
	while (M.at < now + .4) { if (M.i >= M.now.steps) { next(); return; } M.now.step(M.i++, M.at); M.at += M.now.beat; }
}
setInterval(tick, 100);
SND.music = Object.assign(M, { begin });
})();
