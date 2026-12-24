// Sound for Portal Bots 3D. The music is the 2D game's own loop. Everything is made from oscillators.
(function () {
'use strict';
let ac = null;
const music = { on: true, playing: false, next: 0, step: 0, out: null, send: null, noise: null };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const CHORDS = [[45, 57, 60, 64, 67], [41, 53, 57, 60, 64], [48, 55, 60, 64, 69], [43, 55, 59, 62, 64]]; // bass, then four arp notes
const ARP = [1, 3, 2, 4, 3, 2, 4, 1, 2, 4, 3, 1, 4, 2, 3, 4];
const LEAD = [76, 0, 0, 72, 0, 0, 74, 0, 76, 0, 0, 79, 0, 0, 76, 0, 74, 0, 0, 72, 0, 0, 69, 0, 72, 0, 0, 0, 0, 0, 0, 0];
function musicSetup() {
	music.out = ac.createGain(); music.out.gain.value = .55; music.out.connect(ac.destination);
	const d = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain();
	d.delayTime.value = 60 / 104 * .75; fb.gain.value = .35; wet.gain.value = .5;
	music.send = ac.createGain(); music.send.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(music.out);
	const buf = ac.createBuffer(1, ac.sampleRate * .2, ac.sampleRate), ch = buf.getChannelData(0);
	for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
	music.noise = buf;
}
function note(t, f, dur, type, vol, cut, echo) {
	const o = ac.createOscillator(), a = ac.createGain(), fl = ac.createBiquadFilter();
	o.type = type; o.frequency.setValueAtTime(f, t);
	fl.type = 'lowpass'; fl.frequency.setValueAtTime(cut, t); fl.frequency.exponentialRampToValueAtTime(Math.max(200, cut * .3), t + dur);
	a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(vol, t + .008); a.gain.exponentialRampToValueAtTime(.0005, t + dur);
	o.connect(fl); fl.connect(a); a.connect(music.out); if (echo) a.connect(music.send);
	o.start(t); o.stop(t + dur + .03);
}
function drum(t, kind) {
	if (kind === 'kick') {
		const o = ac.createOscillator(), a = ac.createGain();
		o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .12);
		a.gain.setValueAtTime(.22, t); a.gain.exponentialRampToValueAtTime(.001, t + .16);
		o.connect(a); a.connect(music.out); o.start(t); o.stop(t + .18);
	} else {
		const n = ac.createBufferSource(), a = ac.createGain(), fl = ac.createBiquadFilter();
		n.buffer = music.noise; fl.type = 'highpass'; fl.frequency.value = kind === 'snare' ? 1800 : 7000;
		a.gain.setValueAtTime(kind === 'snare' ? .07 : .035, t); a.gain.exponentialRampToValueAtTime(.001, t + (kind === 'snare' ? .12 : .04));
		n.connect(fl); fl.connect(a); a.connect(music.out); n.start(t); n.stop(t + .15);
	}
}
function musicStep(i, t) {
	const bar = Math.floor(i / 16), s = i % 16, c = CHORDS[Math.floor(bar / 2) % 4], lap = Math.floor(i / 128) % 2;
	if (s % 4 === 0) drum(t, 'kick');
	if (s % 4 === 2) drum(t, 'hat');
	if (bar % 2 === 1 && (s === 4 || s === 12)) drum(t, 'snare');
	if ([0, 3, 6, 8, 11, 14].includes(s)) note(t, hz(c[0]), .2, 'sawtooth', .1, 700, false);
	note(t, hz(c[ARP[s]] + (bar % 4 === 3 && s > 11 ? 12 : 0)), .13, 'square', .035, 2600, true);
	const l = LEAD[i % 32];
	if (lap === 1 && l) note(t, hz(l), .32, 'triangle', .07, 3000, true);
}
function musicTick() {
	if (!ac || ac.state !== 'running') return;
	if (!music.out) musicSetup();
	music.out.gain.value = music.on && music.playing ? .4 : 0;
	if (!music.on || !music.playing) { music.next = 0; return; }
	const spb = 60 / 104 / 4;
	if (music.next < ac.currentTime) music.next = ac.currentTime + .05;
	while (music.next < ac.currentTime + .4) { musicStep(music.step, music.next); music.next += spb; music.step = (music.step + 1) % 256; }
}
setInterval(musicTick, 100);
function beep(f0, f1, dur, type, vol, wait) {
	if (!ac || ac.state !== 'running') return;
	const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + (wait || 0);
	o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
	a.gain.setValueAtTime(vol || .12, t); a.gain.exponentialRampToValueAtTime(.001, t + dur);
	o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + dur);
}
// The wind you hear when you fall or fly fast.
let wind = null;
function fast(v) {
	if (!ac || ac.state !== 'running') return;
	if (!wind) {
		const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), ch = buf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
		const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = buf; n.loop = true; f.type = 'bandpass'; f.Q.value = .8; g.gain.value = 0; n.connect(f); f.connect(g); g.connect(ac.destination); n.start(); wind = { f, g };
	}
	const k = Math.max(0, Math.min(1, (v - 9) / 21)); wind.g.gain.setTargetAtTime(k * k * .22, ac.currentTime, .06); wind.f.frequency.setTargetAtTime(300 + k * 900, ac.currentTime, .06);
}
function boom(vol, dur, wait) { // a long rumble that gets lower, with a thump under it
	if (!ac || ac.state !== 'running') return; const t = ac.currentTime + (wait || 0), n = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(), buf = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), ch = buf.getChannelData(0);
	for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; n.buffer = buf; f.type = 'lowpass'; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(70, t + dur); a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.001, t + dur); n.connect(f); f.connect(a); a.connect(ac.destination); n.start(t); beep(120, 28, dur * .7, 'sine', vol * .9, wait);
}
function play(e) {
	const t = e.t;
	if (t === 'shot') e.ok ? beep(e.hi ? 520 : 390, e.hi ? 1040 : 780, .18, 'triangle', .13) : beep(180, 90, .15, 'square', .05);
	if (t === 'pass') { const s = Math.min(30, e.speed || 0); beep(260 + s * 12, 620 + s * 26, .14, 'sine', .12); }
	if (t === 'jump') beep(240, 420, .1, 'sine', .07);
	if (t === 'bump' && e.floor) beep(120, 55, .1, 'sine', Math.min(.2, e.v * .012));
	if (t === 'pad') beep(180, 720, .22, 'triangle', .14);
	if (t === 'press') beep(330, 440, .08, 'square', .06);
	if (t === 'release') beep(330, 240, .08, 'square', .05);
	if (t === 'gate') { beep(200, 420, .22, 'sawtooth', .045); beep(300, 630, .22, 'sawtooth', .03, .06); }
	if (t === 'shut') beep(380, 150, .2, 'sawtooth', .045);
	if (t === 'lit') { beep(660, 660, .12, 'triangle', .09); beep(990, 990, .2, 'triangle', .09, .09); }
	if (t === 'grab') beep(420, 560, .07, 'triangle', .09);
	if (t === 'drop') beep(420, 300, .07, 'triangle', .08);
	if (t === 'throw') beep(300, 620, .12, 'triangle', .1);
	if (t === 'no') beep(200, 170, .07, 'square', .035);
	if (t === 'splash') { beep(520, 90, .3, 'sine', .15); beep(900, 200, .22, 'triangle', .06, .05); }
	if (t === 'zap') { beep(1400, 90, .3, 'sawtooth', .12); beep(700, 60, .35, 'square', .06, .04); }
	if (t === 'paw') beep(95, 55, .09, 'sine', .22 * e.near);
	if (t === 'growl') { beep(110, 70, .45, 'sawtooth', .07); beep(140, 85, .4, 'triangle', .1, .05); }
	if (t === 'caught') { beep(160, 60, .6, 'sawtooth', .13); [392, 330, 262].forEach((f, i) => beep(f, f * .97, .2, 'triangle', .12, .25 + i * .16)); }
	if (t === 'fuse') { boom(.05, .9); [392, 523].forEach((f, i) => beep(f, f, .14, 'square', .06, i * .15)); }
	if (t === 'tick') { const near = e.left <= 10; beep(near ? 980 : 1500, near ? 980 : 1300, near ? .09 : .025, near ? 'square' : 'triangle', near ? .07 : .045); if (e.left <= 5) beep(980, 980, .09, 'square', .07, .5); }
	if (t === 'boom') boom(.32, 2.4); if (t === 'blast') boom(.13, .9); // the loudest sounds in the game, but not by so much that a TV makes people jump
	if (t === 'star') [784, 988, 1319].forEach((f, i) => beep(f, f, .14, 'triangle', .1, i * .07));
	if (t === 'ping') [880, 1175].forEach((f, i) => beep(f, f, .1, 'sine', .1, i * .1));
	if (t === 'win') [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, f, .28, 'triangle', .13, i * .1));
	if (t === 'move') beep(440, 480, .04, 'triangle', .05);
	if (t === 'pick') beep(523, 784, .12, 'triangle', .1);
}
window.SND = { music, play, fast, wake() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} } };
})();
