// Portal Bots 3D: menus, controllers, split screen and saved progress. The rules are in sim.js, the rooms in rooms.js, the drawing in view.js.
(function () {
'use strict';
const $ = id => document.getElementById(id), cv = $('c'), { SOLO, COOP, ARENAS } = ROOMS, SETS = [SOLO, COOP, ARENAS], v = PB.v, { GOODS, SLOTS, SHOWROOM } = GEAR;
let view; try { view = new View(cv); } catch (e) { if (typeof View !== 'undefined') $('sorry').style.display = 'flex'; throw e; } // with no View, its file didn't arrive: the loading message says so

/* ---------- saved settings and progress (kept apart from the 2D game's) ---------- */
const store = { get(k, d) { try { const q = localStorage.getItem('portalbots3d-' + k); return q == null ? d : JSON.parse(q); } catch (e) { return d; } }, set(k, q) { try { localStorage.setItem('portalbots3d-' + k, JSON.stringify(q)); } catch (e) {} } };
const set = Object.assign({ look: [5, 5], flip: [false, false], split: 'side', hints: false, music: true, songs: 'all', volume: 5, voice: true, swap: false, expert: false }, store.get('settings', {}));
const save = () => store.set('settings', set);
SND.music.on = set.music; SND.music.pick = set.songs; SND.music.volume = set.volume; TESS.on = set.voice;

let screen = 'menu', mode = 0, room = 0, S = null, demo = null, time = 0, roomT = 0, sel = 0, rowSel = 0, from = 'menu', pads = [], pad0 = 0;
const pick = SETS.map((s, i) => { const was = store.get('room-' + i, 0); if (i === 1 && typeof was === 'number') return 0; /* from before the 2 Players rooms got their new order */ const at = v.clamp(typeof was === 'string' ? s.findIndex(r => r.name === was) : was, 0, s.length - 1), fresh = s.findIndex(r => !store.get('best-' + i + '-' + r.name, null)); return !at && fresh > 0 ? fresh : at; }); // whoever finished every room there was starts at the first new one

/* ---------- input ---------- */
const keys = {}, prev = {}; let pressed = [], mouse = { x: 0, y: 0, one: false, two: false, held: false }, turn2 = 0, ui = {}; // turn2: which of the two portals the mouse makes next in a battle, where the other button zaps
const locked = () => document.pointerLockElement === cv;
const lock = () => { if (TOUCH.on || set.swap && mode && pads.length > 1) return; try { const r = cv.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) {} };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) e.preventDefault(); usesPad = false; if (!keys[e.code]) pressed.push(e.code); keys[e.code] = true; SND.wake(); });
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
addEventListener('mousemove', e => { if (locked() && Math.abs(e.movementX) < 250 && Math.abs(e.movementY) < 250) { mouse.x += e.movementX; mouse.y += e.movementY; } /* browsers can send one huge jump when they catch the mouse */ });
cv.addEventListener('mousedown', e => { SND.wake(); usesPad = false; if (screen !== 'play') return; if (!locked()) { lock(); return; } if (e.button === 0) mouse.one = mouse.held = true; if (e.button === 2) mouse.two = true; }); addEventListener('mouseup', e => { if (e.button === 0) mouse.held = false; });
addEventListener('contextmenu', e => e.preventDefault());
let hadLock = false; document.addEventListener('pointerlockchange', () => { if (!locked() && hadLock && screen === 'play') openPause(); hadLock = locked(); });
for (const t of ['pointerdown', 'pointerup']) addEventListener(t, () => SND.wake()); // phones allow sound only once the finger lifts
const touching = () => TOUCH.on && (mode === 0 || pads.length < 2); // with two controllers nobody needs the screen

function readPad(gp, dt) {
	const was = prev[gp.index] || { b: [], x: 0, y: 0, full: 0 }, b = i => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > .4)), edge = i => b(i) && !was.b[i];
	const stick = (x, y, dead) => { const m = Math.hypot(x, y); if (m < dead) return [0, 0, 0]; const k = Math.min(1, (m - dead) / (.95 - dead)); return [x / m * k, y / m * k, k]; };
	const [mx, my] = stick(gp.axes[0] || 0, gp.axes[1] || 0, .16), [lx, ly, lm] = stick(gp.axes[2] || 0, gp.axes[3] || 0, .12);
	const full = lm > .96 ? Math.min(.5, was.full + dt) : 0, turn = Math.pow(lm, 1.1) * (1 + full * .8) * dt; // fine near the middle, faster when held at the edge
	const o = { mx: v.clamp(mx + (b(15) ? 1 : 0) - (b(14) ? 1 : 0), -1, 1), mz: v.clamp(-my + (b(12) ? 1 : 0) - (b(13) ? 1 : 0), -1, 1), lx: lx * turn * 3.4, ly: ly * turn * 2.5, jump: edge(0), one: edge(4) || !S?.duel && edge(6), two: edge(5) || !S?.duel && edge(7), zap: b(6) || b(7), toss: edge(6) || edge(7), grab: edge(2) || edge(3), ping: edge(10) || edge(11), duck: edge(1), low: false };
	const X = o.mx < -.5 ? -1 : o.mx > .5 ? 1 : 0, Y = o.mz > .5 ? -1 : o.mz < -.5 ? 1 : 0;
	if (X && X !== was.x) ui[X < 0 ? 'left' : 'right'] = true; if (Y && Y !== was.y) ui[Y < 0 ? 'up' : 'down'] = true;
	if (edge(0)) ui.ok = true; if (edge(1)) ui.back = true; if (edge(9)) ui.start = true; if (edge(8)) ui.start = true; if (edge(3)) ui.shop = true; if (edge(2)) ui.expert = true; if (edge(4)) ui.turn = -1; if (edge(5)) ui.turn = 1;
	if (o.mx || o.mz || lm || gp.buttons.some((_, i) => b(i))) usesPad = true; if (gp.buttons.some((_, i) => edge(i))) { SND.wake(); if (mode === 0) TOUCH.set(false); } if (mode === 0 && (o.mx || o.mz || lm)) TOUCH.set(false);
	prev[gp.index] = { b: gp.buttons.map((_, i) => b(i)), x: X, y: Y, full };
	return o;
}
function readKeys(dt) {
	const duel = !!(S && S.duel), shot = duel && mouse.two; if (shot) turn2 = 1 - turn2;
	const k = (...a) => a.some(q => keys[q]) ? 1 : 0, p = (...a) => a.some(q => pressed.includes(q)), m = locked() ? .0022 : 0;
	const o = { mx: k('KeyD') - k('KeyA'), mz: k('KeyW') - k('KeyS'), lx: mouse.x * m + (k('ArrowRight') - k('ArrowLeft')) * dt * 2.4, ly: mouse.y * m + (k('ArrowDown') - k('ArrowUp')) * dt * 1.7, jump: p('Space'), one: !duel && mouse.one || shot && turn2 === 1 || p('KeyZ', 'KeyQ'), two: !duel && mouse.two || shot && turn2 === 0 || p('KeyX'), zap: mouse.one || mouse.held && locked() || !!k('KeyF') || p('KeyF'), toss: mouse.one || p('KeyF'), grab: p('KeyE'), ping: p('KeyV'), duck: false, low: !!k('KeyC', 'ShiftLeft', 'ShiftRight') };
	if (p('ArrowLeft', 'KeyA')) ui.left = true; if (p('ArrowRight', 'KeyD')) ui.right = true; if (p('ArrowUp', 'KeyW')) ui.up = true; if (p('ArrowDown', 'KeyS')) ui.down = true;
	if (p('Enter', 'Space')) ui.ok = true; if (p('Escape')) ui.back = ui.esc = true; if (p('KeyT')) ui.hints = true; if (p('KeyB')) ui.expert = true; if (p('KeyR')) ui.again = true; if (p('KeyM')) ui.music = true; if (p('KeyG')) ui.shop = true; if (p('KeyQ')) ui.turn = -1; if (p('KeyE', 'Tab')) ui.turn = 1; if (p('KeyP')) ui.start = true;
	if (p('BracketRight')) ui.skip = 1; if (p('BracketLeft')) ui.skip = -1;
	mouse = { x: 0, y: 0, one: false, two: false, held: mouse.held }; pressed = [];
	return o;
}
const mix = (a, b) => ({ mx: v.clamp(a.mx + b.mx, -1, 1), mz: v.clamp(a.mz + b.mz, -1, 1), lx: a.lx + b.lx, ly: a.ly + b.ly, jump: a.jump || b.jump, one: a.one || b.one, two: a.two || b.two, zap: a.zap || b.zap, toss: a.toss || b.toss, grab: a.grab || b.grab, ping: a.ping || b.ping, duck: a.duck || b.duck, low: a.low || b.low });
const none = () => ({ mx: 0, mz: 0, lx: 0, ly: 0, jump: false, one: false, two: false, zap: false, toss: false, grab: false, ping: false, duck: false, low: false });
const ducked = [false, false]; // a controller or the screen turns crouching on and off; a key holds it
let owner = [[], []], usesPad = false; // which controllers each robot listens to, and whether the last thing touched was a controller
function readAll(dt) {
	ui = {}; let list = []; try { list = Array.from(navigator.getGamepads ? navigator.getGamepads() : []).filter(q => q && q.connected && q.buttons.length > 3); } catch (e) {}
	pads = list.sort((a, b) => a.index - b.index); const kb = mix(readKeys(dt), TOUCH.read()), pi = pads.map(q => readPad(q, dt));
	if (mode === 0 || !S || S.players.length < 2) { owner = [pads, []]; return [pi.reduce(mix, kb)]; }
	let a, b;
	if (pi.length >= 2) { a = mix(kb, pi[0]); b = pi.slice(1).reduce(mix); owner = [[pads[0]], pads.slice(1)]; if (set.swap) { a = pi.slice(1).reduce(mix); b = mix(kb, pi[0]); owner.reverse(); } }
	else { a = kb; b = pi[0] || none(); owner = [[], pads]; if (set.swap) { [a, b] = [b, a]; owner.reverse(); } }
	return [a, b];
}
function rumble(i, strong, ms) { if (i === 0 && touching() && navigator.vibrate) navigator.vibrate(Math.round(ms * Math.min(1, .2 + strong) * .6)); for (const gp of owner[i] || []) { const q = gp.vibrationActuator; if (q && q.playEffect) { try { const r = q.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: strong * .7 }); if (r && r.catch) r.catch(() => {}); } catch (e) {} } } }

/* ---------- heads-up display ---------- */
const arc = (a, b) => { const p = t => [23 + 16 * Math.sin(t), 23 - 16 * Math.cos(t)].map(q => q.toFixed(1)).join(' '); return `M${p(a)} A16 16 0 0 ${b > a ? 1 : 0} ${p(b)}`; };
const LEFT = arc(-.5, -2.64), RIGHT = arc(.5, 2.64);
const SWEEPER = '<svg viewBox="0 0 40 40"><path d="M5 37l-3-4M9 38l-2-5M35 37l3-4M31 38l2-5" stroke="#ffd43b" stroke-width="2.4" stroke-linecap="round"/><path d="M4 32a16 9 0 0 1 32 0z" fill="#dee2e6"/><rect x="4" y="29" width="32" height="5" rx="2.5" fill="#f76707"/><rect x="9" y="7" width="22" height="19" rx="9.5" fill="#f1f3f5"/><circle cx="20" cy="17" r="7.5" fill="#20242f"/><circle cx="20" cy="17" r="4.2" fill="#ff3b30"/><circle cx="21.6" cy="15.4" r="1.2" fill="#fff"/><path d="M10 9l20 0" stroke="#f76707" stroke-width="3.6" stroke-linecap="round"/></svg>';
const BOMB = '<svg viewBox="0 0 40 40"><path d="M24 11q3-7 9-5" fill="none" stroke="#c9a36a" stroke-width="3" stroke-linecap="round"/><circle cx="34" cy="6" r="4" fill="#ffd43b"/><rect x="18" y="8" width="10" height="7" rx="2" fill="#8d97ad" transform="rotate(20 23 11)"/><circle cx="18" cy="25" r="13" fill="#3a4152" stroke="#aab3c5" stroke-width="2"/></svg>'; $('fuse').innerHTML = BOMB + '<span></span>';
const ARROW = '<svg viewBox="0 0 80 80"><path class="f" d="M54 14l24 26-24 26q7-26 0-52z" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/><circle cx="32" cy="40" r="25" fill="#10141f" stroke="#fff" stroke-width="3"/><circle class="c" cx="32" cy="40" r="14.5" fill="none" stroke-width="6"/><circle class="f" cx="32" cy="40" r="4.5"/></svg>'; // the ring of a marker, with an arrow to the right
const news = [0, 0]; // when each player's short message goes away
function tell(i, text, s) { const e = $('h' + i).querySelector('.news'); e.textContent = text; e.classList.add('on'); news[i] = time + s; }
for (const h of ['h0', 'h1']) $(h).innerHTML = `<svg class="cross" viewBox="0 0 46 46"><path class="back" d="${LEFT}"/><path class="back" d="${RIGHT}"/><path class="l" d="${LEFT}"/><path class="r" d="${RIGHT}"/><circle cx="23" cy="23" r="2.4"/></svg><div class="flash"></div><div class="home">You're home. Waiting for your friend</div><div class="news"></div><div class="big"></div><div class="tip"></div><div class="near">${SWEEPER}</div><div class="point">${ARROW}</div>`;
function big(text) { for (const h of ['h0', 'h1']) { const e = $(h).querySelector('.big'); e.textContent = text; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); } } // the countdown
function frames() { // where each robot's picture goes, in page pixels
	const W = innerWidth, H = innerHeight;
	if (!S || S.players.length !== 2) return [{ x: 0, y: 0, w: W, h: H, fov: W > H ? 72 : 88 }];
	if (set.split === 'side') { const w = Math.floor(W / 2) - 2; return [{ x: 0, y: 0, w, h: H, fov: 80 }, { x: W - w, y: 0, w, h: H, fov: 80 }]; }
	const h = Math.floor(H / 2) - 2; return [{ x: 0, y: 0, w: W, h, fov: 60 }, { x: 0, y: H - h, w: W, h, fov: 60 }];
}
function layout() {
	const f = frames(), two = f.length > 1, on = screen !== 'menu' && screen !== 'shop'; f.forEach((q, i) => Object.assign($('h' + i).style, { display: on ? 'block' : 'none', left: q.x + 'px', top: q.y + 'px', width: q.w + 'px', height: q.h + 'px' })); if (!two || !on) $('h1').style.display = 'none';
	const s = $('seam').style; s.display = on && two ? 'block' : 'none'; Object.assign(s, set.split === 'side' ? { left: f[0].w + 'px', top: 0, width: (innerWidth - 2 * f[0].w) + 'px', height: '100%' } : { left: 0, top: f[0].h + 'px', width: '100%', height: (innerHeight - 2 * f[0].h) + 'px' });
	$('top').style.display = on ? 'flex' : 'none'; $('touch').classList.toggle('on', screen === 'play' && touching()); $('touch').classList.toggle('duel', !!(S && S.duel)); $('score').classList.toggle('on', !!(S && S.duel) && screen === 'play'); document.body.classList.toggle('touch', TOUCH.on); if (!on) $('fuse').classList.remove('on'); $('hint').style.display = on && set.hints && screen !== 'result' ? 'block' : 'none';
}
const views = []; // what each robot's picture was drawn from, for pointTo
function pointTo(i) { // where on this player's half to put an arrow toward the friend's marker, from the middle in pixels. Nothing when the marker is in the picture
	const m = S.pings.find(q => q.i !== i), f = views[i]; if (!m || !f || S.players.length < 2 || S.winT || S.blown || S.caught || S.players[i].out) return null;
	const [x, y, z] = v.qrot(v.qinv(f.quat), v.sub(m.p, f.pos)), k = f.h / 2 / Math.tan(f.fov * Math.PI / 360), px = x / -z * k, py = -y / -z * k; if (z < -.05 && Math.abs(px) < f.w / 2 - 14 && Math.abs(py) < f.h / 2 - 14) return null;
	let a = z < -.05 ? px : (Math.sign(x) || 1) * (Math.abs(x) + z), b = z < -.05 ? py : -y; const l = Math.hypot(a, b) || 1; a /= l; b /= l; // behind you, the arrow says which way round is shorter
	const r = 1 / Math.hypot(a / (f.w * .36), b / (f.h * .32)); return { i: m.i, x: a * r, y: b * r, turn: Math.atan2(b, a) * 180 / Math.PI };
}
function resize() { const dpr = Math.min(2, devicePixelRatio || 1); view.size(innerWidth, innerHeight, dpr * view.scale); layout(); if (screen === 'shop') setStage(); }
addEventListener('resize', () => { resize(); draw(0); });
const write = (e, t) => { if (e.textContent !== t) e.textContent = t; }; // setting the same words again would make the browser lay the page out again on every picture
function hud() {
	const def = SETS[mode][room]; write($('where'), (S.duel ? def.name : `Room ${room + 1} of ${SETS[mode].length}` + (set.hints ? `: ${def.name}` : '')) + (S.on.moon ? ' · Moon gravity' : '')); write($('count'), S.duel ? '' : `★ ${S.got} / ${S.stars.length}`); if (S.duel) { const [a, m, b] = $('score').children; write(a, '' + S.duel.score[0]); write(m, `first to ${S.duel.to}`); write(b, '' + S.duel.score[1]); } write($('hint'), def.hint);
	const B = S.bomb, ticking = !!B && B.on && !S.winT && !S.blown, left = B ? Math.ceil(B.left) : 0; $('fuse').classList.toggle('on', ticking); $('fuse').classList.toggle('hurry', ticking && left <= 10); if (ticking) write($('fuse').lastChild, `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`);
	const light = S.boxes.filter(b => !b.fixed); // what a robot can pick up here
	S.players.forEach((p, i) => {
		const h = $('h' + i), a = S.aim(p), full = !!p.hold; h.classList.toggle('safe', !!S.duel && p.safe > 0 && !p.out); h.querySelector('.cross').style.opacity = p.out ? 0 : full ? .35 : 1;
		['l', 'r'].forEach((c, n) => { const q = h.querySelector('.' + c); q.style.stroke = view.COL[p.keys[n]]; q.classList.toggle('on', !full && !!S.fits(p, p.keys[n], a)); });
		if (!i && touching()) { if (S.duel) write($('tzap'), full ? 'Throw' : 'Zap'); ['tone', 'ttwo'].forEach((id, n) => { const s = $(id), t = full ? 'Throw' : ''; s.style.backgroundColor = view.COL[p.keys[n]] + '9c'; write(s, t); }); $('tduck').classList.toggle('low', p.low); $('tgrab').style.display = light.length ? '' : 'none'; write($('tgrab'), full ? 'Drop' : light.some(b => !b.bomb && !b.mouse) ? 'Box' : light.some(b => b.mouse) ? 'Mouse' : 'Bomb'); $('tgrab').classList.toggle('near', full || light.length > 0 && !!S.near(p)); }
		const t = S.blown, reach = t ? view.reaches(v.len(v.sub(p.p, B.box.p))) : 0; h.querySelector('.flash').style.opacity = t ? Math.max(.5 - t * 6, Math.min(.92, Math.max(0, t - reach + .06) * 9) * Math.max(0, 1 - Math.max(0, t - reach - .12) * 1.15)) : 0; // a blink when it goes off, and then the fire, when it gets here
		h.querySelector('.home').classList.toggle('on', S.players.length > 1 && p.done && !S.winT); if (time > news[i]) h.querySelector('.news').classList.remove('on');
		howTo(i, p);
		const b = S.sweeper, near = h.querySelector('.near'), to = b ? v.sub(b.p, p.p) : null, far = b ? v.len(to) : 99, side = b ? Math.atan2(to[0] * Math.cos(p.yaw) - to[2] * Math.sin(p.yaw), -to[0] * Math.sin(p.yaw) - to[2] * Math.cos(p.yaw)) : 0, warn = b && !p.out && b.wake <= 0 && far < 9 && Math.abs(side) > .6 && !S.caught && !S.winT;
		near.classList.toggle('on', !!warn); if (warn) near.style.transform = `translate(${(Math.sin(side) * 118).toFixed(1)}px, ${(-Math.cos(side) * 118).toFixed(1)}px) scale(${(1.5 - far * .08).toFixed(2)})`; // the Sweeper's face on a ring round the middle: up is ahead, down is behind you
		const q = pointTo(i), arrow = h.querySelector('.point'); arrow.classList.toggle('on', !!q); if (q) { arrow.style.setProperty('--c', view.SKIN[S.players[q.i].who + 1][0]); arrow.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px) scale(${(1 + .12 * Math.sin(time * 9)).toFixed(3)}) rotate(${q.turn.toFixed(1)}deg)`; }
	});
}

// How to throw or crouch, for each player in a room that needs it (throws or ducks in rooms.js). It shows in the first such room of each game, and in a later one until somebody has done it on this device. It goes once that player has done it.
const did = { throws: [false, false], ducks: [false, false] };
function howTo(i, p) {
	const def = SETS[mode][room], e = $('h' + i).querySelector('.tip'), due = k => !!def[k] && !did[k][i] && (def === SETS[mode].find(q => q[k]) || !store.get('did-' + k, false)), over = S.winT || S.blown || S.caught || p.out;
	if (p.low && def.ducks) didIt('ducks', i); const k = over ? null : p.hold && due('throws') ? 'throws' : S.sweeper && meet < 9 ? 'sweeper' : !p.hold && due('ducks') && roomT < 40 ? 'ducks' : def.teach && taught && roomT < (S.duel ? 9 : 40) ? 'teach' : null; e.classList.toggle('on', !!k); e.classList.toggle('new', k === 'teach' || k === 'sweeper'); if (!k) return;
	const it = p.hold && p.hold.bomb ? 'the bomb' : p.hold && p.hold.mouse ? 'the mouse' : 'the box', by = !i && touching() ? 0 : owner[i].length > 0 && (mode || usesPad) ? 1 : 2;
	const t = k === 'teach' || k === 'sweeper' ? teachOf(k === 'teach' ? def.teach : k).replace(/\{(.*?)\}/g, (_, q) => q.split('|')[by]) : (k === 'throws' ? [`Tap <b>Throw</b> to throw ${it}`, `<b>Left or right trigger</b> throws ${it}. X puts it down`, `<b>Left or right click</b> throws ${it}. E puts it down`] : ['Tap <b>Crouch</b> to get down low. Tap it again to stand up', '<b>B</b> crouches. Press it again to stand up', 'Hold <b>C</b> or <b>Shift</b> to crouch'])[by]; if (e.dataset.t !== t) { e.dataset.t = t; e.innerHTML = t; }
}
// What each new thing does, shown in the first room that has it (teach in rooms.js) until it has been used, or for 40 seconds. In braces: the words for a phone, a controller and a keyboard.
let meet = 0; // for how long the players have been told about the Sweeper, since the page opened or expert mode was turned on
let taught = false; // there is still something to explain in this room
const TEACH = {
	bomb: '<b>New: the bomb.</b> Both of you have to be home before the time runs out',
	clock: '<b>New: the clock button.</b> It stays down for a few seconds after you step off',
	bubbles: '<b>New: bubbles.</b> They carry you, and they go through portals. {Tap Jump|Press A|Press Space} to drop out',
	moon: '<b>New: the moon button.</b> While something holds it down, everything is light and you jump three times as high',
	mouse: '<b>New: the wind-up mouse.</b> Pick it up. It runs the way you face when you set it down, and it fits through little holes',
	watcher: '<b>New: the watcher.</b> It zaps you in the purple light. Pick up a box with {the Box button|X|E}: behind it the purple stops, and you are safe',
	watcher2: '<b>New: the watcher.</b> It zaps you in the purple light. Behind a box you carry (pick it up with {the Box button|X|E}) or behind your friend the purple stops, and you are safe',
	behind: '<b>Watchers can\'t see behind them.</b> A box in the back knocks one over, and so does landing on its head',
	sweeper: '<b>Watch out for the Sweeper!</b> It thinks you\'re trash, so don\'t let it touch you. It sweeps up portals it rolls through, too',
	duel: '{Tap or hold <b>Zap</b> to fire|<b>Triggers</b> zap|<b>Left click</b> zaps}. {The other two make|<b>LB</b> and <b>RB</b> make|<b>Right click</b> makes} portals. First to 5 wins',
	dazzle: '<b>Light blinds a watcher.</b> Shine it in its eyes, and don\'t step in the way of it',
};
const teachOf = k => mode && TEACH[k + 2] || TEACH[k]; // some things are worded differently for two
const LEARNED = { bomb: (e, S) => e.t === 'press' && S.time > 8, duel: e => e.t === 'point', behind: e => e.t === 'bonk', dazzle: e => e.t === 'dazzle', clock: e => e.t === 'tock' && e.left <= 1, bubbles: e => e.t === 'ride' && e.i >= 0, moon: (e, S) => e.t === 'jump' && S.on.moon, mouse: (e, S) => e.t === 'drop' && S.boxes.some(b => b.mouse && v.len(v.sub(b.p, e.p)) < .1), watcher: (e, S) => S.players.some(p => p.hold && S.watchers.some(w => S.inLane(w, p))) };
function didIt(k, i) { if (!did[k][i]) { did[k][i] = true; store.set('did-' + k, true); } }

/* ---------- menus ---------- */
const bot = (x, a, b) => `<g transform="translate(${x} 0)"><line x1="0" y1="14" x2="0" y2="4" stroke="#8d97ad" stroke-width="3"/><circle cy="5" r="5" fill="#ff922b"/><rect x="-23" y="14" width="46" height="60" rx="14" fill="${a}" stroke="${b}" stroke-width="4"/><circle cx="-9" cy="34" r="8" fill="#fff"/><circle cx="9" cy="34" r="8" fill="#fff"/><circle cx="-6" cy="35" r="3.6"/><circle cx="12" cy="35" r="3.6"/><path d="M-7 53a10 8 0 0 0 16 0" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round"/></g>`;
const CARDS = [['1 Player', 'One robot, both portals', `<svg viewBox="-50 0 100 80">${bot(0, '#ffd43b', '#e8a700')}</svg>`], ['2 Players', 'Split screen. Two portals each.', `<svg viewBox="-70 0 140 80">${bot(-32, '#74c0fc', '#1c7ed6')}${bot(32, '#ffa8a8', '#e03131')}</svg>`], ['Battle', 'Blue against Red', `<svg viewBox="-92 0 184 80">${bot(-62, '#74c0fc', '#1c7ed6')}${bot(62, '#ffa8a8', '#e03131')}<path d="M6 12l-20 30h14l-8 26 24-34h-14z" fill="#ffd43b" stroke="#e8a700" stroke-width="3" stroke-linejoin="round"/></svg>`]];
let leaf = {}; const LEAF = 20, leaves = i => TOUCH.on ? Math.max(1, Math.ceil((SETS[i].length - 1) / LEAF)) : 1, leafOf = (i, n) => Math.min(Math.floor(n / LEAF), leaves(i) - 1), onLeaf = i => leaf[i] ?? leafOf(i, pick[i]); // on a phone the rooms come 20 at a time, so their buttons stay big enough to tap. One room left over goes on the last page
const PARTS = { together: 'working together', bomb: 'the bomb', clock: 'the clock button', bubbles: 'bubbles', moon: 'the moon', watcher: 'the watcher' }; // the chapters of the 2 Players rooms
function drawMenu() {
	$('star').innerHTML = `Star shop<b>★ ${purse()}</b>`; $('star').classList.toggle('on', canBuy());
	$('expert').innerHTML = SWEEPER + (set.expert ? 'Expert mode is on: <span>the Sweeper chases you</span>' : 'Expert mode is off'); $('expert').classList.toggle('on', set.expert);
	$('cards').innerHTML = CARDS.map((c, i) => `<div class="card${sel === i ? ' sel' : ''}${i > 1 ? ' wide' : ''}" data-i="${i}">${c[2]}<div><b>${c[0]}</b><small>${c[1]}</small></div><div class="rooms">${SETS[i].map((r, n, s) => `<i class="${pick[i] === n ? 'pick' : ''} ${store.get('best-' + i + '-' + r.name, null) ? 'done' : ''}" data-r="${n}"${r.part && !TOUCH.on && n && s[n - 1].part !== r.part ? ' style="grid-column-start: 1"' : ''}>${i > 1 ? r.name : n + 1}</i>`).filter((q, n) => leafOf(i, n) === onLeaf(i)).join('')}${leaves(i) > 1 ? `<em data-leaf="${(onLeaf(i) + 1) % leaves(i)}">${onLeaf(i) < leaves(i) - 1 ? 'More' : 'Back'}</em>` : ''}</div></div>`).join('');
	const n = pads.length, r = SETS[sel][pick[sel]];
	if (TOUCH.on) {
		$('say').innerHTML = need ? `${CARDS[sel][0]} needs a controller: connect one, then press a button on it.` : 'Tap a room number to play it' + (innerHeight > innerWidth ? '. It works best with the phone sideways' : '');
		$('keys').innerHTML = `Left thumb moves, right thumb drags to look. Tap <b>blue</b> or <b>red</b> to shoot a portal, or hold it and drag to aim, then let go.${n ? `<br><b>${n === 1 ? 'Controller' : n + ' controllers'} found.</b>` : ''}`; return;
	}
	$('say').innerHTML = (sel && !n ? `${CARDS[sel][0]} needs at least one controller. Press a button on it to wake it up.` : `${sel > 1 ? r.name : `Room ${pick[sel] + 1}${set.hints ? ': ' + r.name : ''}${r.part ? ` (${PARTS[r.part]})` : ''}`} &nbsp;·&nbsp; ${n ? n + (n === 1 ? ' controller' : ' controllers') + ' found' : 'No controller found: press a button on it, or use the keyboard and mouse'}${sel && n === 1 ? '. Player 1 uses the keyboard and mouse' : ''}`);
	const keyboard = !n || sel && n === 1; // only what somebody is about to use
	$('keys').innerHTML = [
		n && '<b>Controller:</b> left stick moves, right stick looks, A jumps, ' + (sel > 1 ? 'triggers zap, LB and RB make portals' : 'triggers shoot portals') + ', B crouches, X picks up',
		keyboard && '<b>Keyboard and mouse:</b> W A S D moves, mouse looks, Space jumps, ' + (sel > 1 ? 'left click zaps, right click makes portals' : 'left and right click shoot portals') + ', C crouches, E picks up',
		n ? 'Left stick picks a game and a room, A starts it, Y opens the star shop, X turns expert mode on or off, Start opens settings' : 'Arrow keys pick a game and a room, Enter starts it, G opens the star shop, B turns expert mode on or off, P opens settings',
	].filter(Boolean).join('<br>');
}
$('cards').addEventListener('click', e => { const c = e.target.closest('.card'); if (!c) return; sel = +c.dataset.i; if (e.target.dataset.leaf) { leaf[sel] = +e.target.dataset.leaf; SND.play({ t: 'move' }); drawMenu(); return; } if (e.target.dataset.r != null) { pick[sel] = +e.target.dataset.r; if (TOUCH.on) { begin(); return; } SND.play({ t: 'move' }); drawMenu(); return; } begin(); });
$('star').addEventListener('click', () => { $('star').blur(); openShop(); });
$('expert').addEventListener('click', () => { $('expert').blur(); toggleExpert(); });
let need = false;
const show = s => { screen = s; leaf = {}; TOUCH.clear(); $('gear').style.display = $('expert').style.display = $('star').style.display = s === 'menu' ? 'block' : 'none'; for (const p of ['menu', 'pause', 'result', 'shop']) $(p).classList.toggle('on', p === s); $('fs').style.display = s === 'play' || s === 'shop' || !document.documentElement.requestFullscreen ? 'none' : 'block'; awake(s === 'play'); arm(); SND.music.playing = s === 'play' || s === 'result' || s === 'shop'; if (s !== 'play' && locked()) { hadLock = false; document.exitPointerLock(); } layout(); };

let armed = false; // The phone's back button steps out one level, as Escape does. An extra history entry catches it while a room or a panel is open.
function arm() { if (armed || screen === 'menu') return; armed = true; history.pushState({ inside: true }, ''); }
addEventListener('popstate', () => { armed = false; if (performance.now() - shrunk < 500) arm(); else if (screen === 'menu') history.back(); else if (screen === 'play') openPause(); else if (screen === 'pause' && from !== 'menu') resume(); else if (screen === 'shop') closeShop(); else goMenu(); });

let guard = null; function awake(on) { if (on && !guard && navigator.wakeLock) { guard = navigator.wakeLock.request('screen').catch(() => null); } else if (!on && guard) { guard.then(q => q && q.release().catch(() => {})); guard = null; } } // a phone would dim while a controller is doing the playing
TOUCH.moved = () => { layout(); if (screen === 'menu') drawMenu(); if (screen === 'pause') drawRows(); };
$('gear').addEventListener('click', () => { $('gear').blur(); openPause(); });
$('tpause').addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); }); $('tpause').addEventListener('click', () => openPause());
document.addEventListener('visibilitychange', () => { if (document.hidden && TOUCH.on && screen === 'play') openPause(); if (!document.hidden && screen === 'play') { guard = null; awake(true); } }); // leaving the page lets the dimming lock go

function rows() {
	const two = S && mode && from !== 'menu' || from === 'menu', who = n => two ? `Player ${n + 1}: ` : '', cap = s => s[0].toUpperCase() + s.slice(1), out = [];
	if (from !== 'menu') out.push(['Keep playing', '', () => resume()], [S.duel ? 'Start the battle over' : 'Start the room over', '', () => load(room, true)]); else out.push(['Back', '', () => goMenu()]);
	for (const n of two ? [0, 1] : [0]) out.push([cap(who(n) + 'look speed'), `<span class="step"><i data-d="-1">−</i>${set.look[n]}<i data-d="1">+</i></span>`, null, d => { set.look[n] = v.clamp(set.look[n] + d, 1, 10); }], [cap(who(n) + 'look up and down'), set.flip[n] ? 'flipped' : 'normal', null, () => { set.flip[n] = !set.flip[n]; }]);
	if (two) out.push(['Split screen', set.split === 'side' ? 'side by side' : 'top and bottom', null, () => { set.split = set.split === 'side' ? 'stack' : 'side'; }], ['Swap controllers', set.swap ? 'swapped' : 'no', null, () => { set.swap = !set.swap; }]);
	if (from === 'menu' || !S.duel) out.push(['Expert mode', set.expert ? 'the Sweeper chases you' : 'off', null, toggleExpert]);
	out.push(['Names and hints', set.hints ? 'on' : 'off', null, () => { set.hints = !set.hints; }], ['Music', set.music ? TUNES[set.songs] : 'off', null, pickMusic], ...(set.music ? [['Music volume', `<span class="step"><i data-d="-1">−</i>${set.volume}<i data-d="1">+</i></span>`, null, d => { SND.music.volume = set.volume = v.clamp(set.volume + d, 1, 10); SND.music.playing = true; }]] : []), ['Narrator', set.voice ? 'on' : 'off', null, () => { TESS.on = set.voice = !set.voice; }]);
	if (from !== 'menu') out.push(['Main menu', '', () => goMenu()]);
	return out;
}
function toggleExpert() { set.expert = !set.expert; meet = 0; save(); if (S && S !== demo && !S.duel) S.setExpert(set.expert); SND.play({ t: set.expert ? 'rev' : 'move' }); if (screen === 'menu') drawMenu(); }
const TUNES = { all: 'all songs', ambient: 'ambient', beats: 'beats' };
function pickMusic(d) { const q = [...Object.keys(TUNES), 'off'], n = q[(q.indexOf(set.music ? set.songs : 'off') + d + q.length) % q.length]; SND.music.on = set.music = n !== 'off'; if (set.music) SND.music.pick = set.songs = n; SND.music.playing = true; } // you hear what you pick while the settings are open
function toggleMusic() { set.music = !set.music; SND.music.on = set.music; save(); }
function drawRows() { $('ptitle').textContent = from === 'menu' ? 'Settings' : 'Paused'; $('plist').innerHTML = rows().map((r, i) => `<div class="row${rowSel === i ? ' sel' : ''}" data-i="${i}">${r[0]}<span>${r[1]}</span></div>`).join(''); }
function useRow(d) { const r = rows()[rowSel]; if (r[3]) { r[3](d || 1); save(); SND.play({ t: 'move' }); if (screen === 'pause') { drawRows(); layout(); } } else if (!d) { SND.play({ t: 'pick' }); r[2](); } }
$('plist').addEventListener('click', e => { const r = e.target.closest('.row'); if (!r) return; rowSel = +r.dataset.i; const d = +(e.target.dataset.d || 0); if (!d && r.querySelector('.step')) { drawRows(); return; } useRow(d); });
function openPause() {
	TESS.hush(); 	from = screen === 'menu' ? 'menu' : 'play'; rowSel = 0; show('pause'); drawRows();
	$('pkeys').innerHTML = (pads.length ? 'Up and down choose, left and right change, A selects, B goes back' : 'Up and down choose, left and right change, Enter selects, Esc goes back') + (from === 'menu' ? '' : `<br>While you play: ${pads.length ? 'click a stick or press V' : 'press V'} to point something out, R to start over` + [SETS[mode][room].teach, set.expert && !S.duel && 'sweeper'].filter(Boolean).map(k => '<br>' + teachOf(k).replace(/\{(.*?)\}/g, (_, q) => q.split('|')[TOUCH.on ? 0 : pads.length ? 1 : 2])).join(''));
}
function resume() { show('play'); if (!pads.length || mode && pads.length < 2) lock(); }
$('fs').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); $('fs').blur(); });
let shrunk = -1e9; // On Android the back button may only leave full screen, so that pauses a room too, and a back step arriving with it doesn't undo the pause
document.addEventListener('fullscreenchange', () => { $('fs').textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; if (!document.fullscreenElement && TOUCH.on && screen === 'play') { shrunk = performance.now(); openPause(); } });

/* ---------- rooms ---------- */
let met = false; // whether she has said hello since the page opened
function load(i, asked) { const was = S !== demo && SETS[mode][room]; room = (i + SETS[mode].length) % SETS[mode].length; pick[mode] = room; store.set('room-' + mode, SETS[mode][room].name); S = PB.Sim(SETS[mode][room], mode ? 2 : 1, set.expert && mode < 2); ducked.fill(false); caughtT = paws = 0; news.fill(0); for (const e of document.querySelectorAll('.tip')) e.classList.remove('on'); view.build(S); roomT = 0; pad0 = pads.length; resume(); TESS.start(S, { again: was === SETS[mode][room], asked, first: !met, back: store.get('met-tess', false) }); if (was !== SETS[mode][room]) for (const k in did) did[k].fill(false); taught = !!SETS[mode][room].teach; if (!met) { met = true; store.set('met-tess', true); } }
function begin() {
	need = sel > 0 && !pads.length; if (need) { SND.play({ t: 'no' }); drawMenu(); return; }
	if (TOUCH.on && !document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => window.screen.orientation.lock('landscape')).catch(() => {});
	SND.play({ t: 'pick' }); mode = sel; load(pick[sel]);
}
function goMenu() { TESS.hush(); if (S && S !== demo && screen !== 'shop') sel = mode; makeDemo(); show('menu'); drawMenu(); }
function makeDemo() { // the room turning slowly behind the menu
	demo = S = PB.Sim(SOLO[7], 1); mode = 0; const p = S.players[0]; p.p = [10, 3.8, 7.5]; p.yaw = -2.2;
	const put = (k, c, n, up) => { S.portals[k] = { k, c, n, up, r: v.cross(up, n), age: 1 }; }; put('b', [4.5, 4, 4], [0, 0, 1], [0, 1, 0]); put('r', [18, 5, 6.5], [-1, 0, 0], [0, 1, 0]); view.build(S);
}
function finishBattle() { // who won, and how many battles each has won so far on this device
	const w = S.duel.won, won = store.get('battles', [0, 0]), [a, b] = S.duel.score, t = Math.round(roomT); won[w]++; store.set('battles', won); $('rtitle').innerHTML = `<span style="color:${WHO[w + 1][1]}">${WHO[w + 1][0]} wins!</span>`;
	$('rstats').innerHTML = `${Math.max(a, b)} to ${Math.min(a, b)} &nbsp;·&nbsp; ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}<br>Battles won: Blue ${won[0]}, Red ${won[1]}`; rich = false; TESS.won(S, {}); again = 0; show('result'); drawPicks();
}
function finish() {
	if (S.duel) { finishBattle(); return; }
	const def = SETS[mode][room], k = 'best-' + mode + '-' + def.name, old = store.get(k, null), t = Math.round(roomT), now = { d: S.shots, t, s: S.got }, clock = q => `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`;
	const best = old ? { d: Math.min(old.d, now.d), t: Math.min(old.t, t), s: Math.max(old.s, now.s) } : now; store.set(k, best);
	const last = room === SETS[mode].length - 1; if (!last) { pick[mode] = room + 1; store.set('room-' + mode, room + 1); } else store.set('room-' + mode, 0);
	$('rtitle').textContent = last ? 'You finished every room!' : ['Home!', 'Nicely done!', 'That works!', 'Clever!'][room % 4];
	$('rstats').innerHTML = `${S.shots} ${S.shots === 1 ? 'portal' : 'portals'} <em>best ${best.d}</em> &nbsp;·&nbsp; ${clock(t)} <em>best ${clock(best.t)}</em> &nbsp;·&nbsp; ${'★'.repeat(S.got)}${'☆'.repeat(S.stars.length - S.got)}`;
	const more = best.s - (old ? old.s || 0 : 0); if (more > 0) $('rstats').innerHTML += `<br>+${more} ★ for the star shop: you have ${purse()}`; rich = more > 0 && canBuy();
	TESS.won(S, { last, best: !!old && t < old.t, slow: t > 240 }); again = 0; show('result'); drawPicks();
}
let again = 0, rich = false; // the button picked after a win, and whether new stars can buy something
const choices = () => { if (S.duel) return [['Rematch', () => load(room)], ['Next arena', () => load(room + 1)], ['Main menu', goMenu]]; const shop = rich ? [['Star shop', openShop]] : []; return room === SETS[mode].length - 1 ? [['Main menu', next], ...shop, ['Play it again', () => load(room)]] : [['Next room', next], ...shop, ['Play it again', () => load(room)], ['Main menu', goMenu]]; };
const settled = () => S.winT > (S.duel ? 3.2 : 1.5); // so a jump pressed as the room ends doesn't pick a button
function drawPicks() {
	$('rpicks').innerHTML = choices().map((c, i) => `<button class="choice${i ? '' : ' main'}${i === again ? ' sel' : ''}" data-i="${i}">${c[0]}</button>`).join('');
	$('rkeys').textContent = `Left and right choose, ${pads.length ? 'A' : 'Enter'} selects`;
}
function choose(i) { if (!settled()) return; SND.play({ t: 'pick' }); choices()[i][1](); }
$('rpicks').addEventListener('click', e => { const b = e.target.closest('.choice'); if (b) choose(+b.dataset.i); });
function next() { if (room === SETS[mode].length - 1) { pick[mode] = 0; goMenu(); } else load(room + 1); }

/* ---------- the star shop ---------- */
// Stars pay for things to wear, for each of the three robots: 1 Player's, Blue and Red. A star counts once, however often its room is played, and a thing you own fits all three.
const LINE = 5, gear = Object.assign({ own: [], wear: [{}, {}, {}] }, store.get('gear', {})), WHO = [['1 Player', '#ffd43b', '#e8a700'], ['Blue', '#74c0fc', '#1c7ed6'], ['Red', '#ffa8a8', '#e03131']], icons = {};
const GONE = ['Mouse post', 'Round trip', 'Message in a bubble', 'Photo finish', 'Red light, green light', 'Box launch']; // 2 Players rooms that are no longer in the game. Whoever found stars in them keeps those
const purse = () => SETS.reduce((n, s, i) => [...s.map(r => r.name), ...i === 1 ? GONE : []].reduce((m, name) => m + ((store.get(`best-${i}-${name}`, null) || {}).s || 0), n), 0) - GOODS.reduce((n, g) => n + (gear.own.includes(g.id) ? g.price : 0), 0);
const canBuy = () => GOODS.some(g => !gear.own.includes(g.id) && g.price <= purse());
view.outfit = i => gear.wear[i];
let who = 0, at = 0, rest = 0, shopFrom = 'menu', stage = { w: 1, h: 1 }, camX = 0; // who: which robot is trying things on. at: the thing picked. rest: seconds until the picked explosion goes off
function openShop() {
	const was = screen; shopFrom = was; who = (was === 'menu' ? sel : mode) ? 1 : 0; S = PB.Sim(SHOWROOM, 3); view.build(S); camX = S.players[who].home.p[0];
	SND.play({ t: 'pick' }); show('shop'); $('sback').textContent = shopFrom === 'result' && room < SETS[mode].length - 1 ? 'Next room' : 'Main menu'; tryOn(); setStage(); TESS.hush(); TESS.say('shop', true);
}
function closeShop() { SND.play({ t: 'pick' }); TESS.hush(); if (shopFrom === 'result') next(); else goMenu(); }
const setStage = () => { const q = $('shop').getBoundingClientRect(); stage = q.left > 0 ? { w: q.left, h: innerHeight } : { w: innerWidth, h: q.top + 18 }; }; // where the robot stands: beside the shelves, or above them on an upright phone
function tryOn(off) { const g = GOODS[at], w = gear.wear[who]; view.wear(who, off ? w : { ...w, [g.slot]: g.id }); rest = g.slot === 'boom' && !off ? .45 : 0; drawShop(); }
function pickGood(n) { at = n; SND.play({ t: 'move' }); tryOn(); }
function pickWho(n) { if (n === who) return; view.wear(who, gear.wear[who]); who = n; SND.play({ t: 'move' }); tryOn(); }
function useGood() {
	const g = GOODS[at], w = gear.wear[who], p = S.players[who], cost = !gear.own.includes(g.id);
	if (cost && g.price > purse()) { SND.play({ t: 'no' }); $('sbuy').classList.remove('nudge'); void $('sbuy').offsetWidth; $('sbuy').classList.add('nudge'); if (!TESS.now) TESS.say('broke', true); return; }
	const off = !cost && w[g.slot] === g.id; if (off) delete w[g.slot]; else w[g.slot] = g.id; if (cost) gear.own.push(g.id); store.set('gear', gear); tryOn(off); if (!cost) { SND.play({ t: 'pick' }); return; }
	SND.play({ t: 'win' }); view.burst(v.add(p.p, [0, .5, -.4]), 60, ['#ffd43b', '#fff3bf', '#ff922b'], 4, 3, 1.3, 1.1); if (g.slot !== 'boom') p.in.jump = true; TESS.say('buy', true);
}
function drawShop() {
	const have = purse(), w = gear.wear[who], g = GOODS[at], own = gear.own.includes(g.id), short = own ? 0 : g.price - have; $('purse').textContent = '★ ' + have;
	$('swho').innerHTML = WHO.map((q, i) => `<i class="${i === who ? 'sel' : ''}" data-i="${i}"><svg viewBox="-28 0 56 78">${bot(0, q[1], q[2])}</svg><span>${q[0]}</span></i>`).join('');
	$('goods').innerHTML = GOODS.map((q, i) => { const mine = gear.own.includes(q.id), on = w[q.slot] === q.id, first = GOODS.findIndex(o => o.slot === q.slot) === i, rows = GOODS.filter(o => o.slot === q.slot).length / LINE; return (first ? `<em style="grid-row: span ${rows}">${SLOTS.find(o => o[0] === q.slot)[1]}</em>` : '') + `<div class="good${i === at ? ' sel' : ''}${on ? ' worn' : ''}${mine ? ' own' : q.price > have ? ' far' : ''}" data-i="${i}"><img ${icons[q.id] ? `src="${icons[q.id]}"` : ''} alt=""><span>${on ? '✓ on' : mine ? '✓' : '★ ' + q.price}</span></div>`; }).join('');
	$('sbuy').textContent = `${g.name}: ` + (short > 0 ? `${short} more ★ needed` : !own ? `buy for ★ ${g.price}` : w[g.slot] === g.id ? 'take off' : 'put on'); $('sbuy').classList.toggle('far', short > 0);
	$('skeys').innerHTML = (pads.length ? 'Left stick picks, A buys or puts on, LB and RB change robot, B leaves' : 'Arrow keys pick, Enter buys or puts on, Q and E change robot, Esc leaves') + '<br>You get stars by finishing a room with them. Each one can be spent once';
}
$('goods').addEventListener('click', e => { const q = e.target.closest('.good'); if (!q) return; if (+q.dataset.i === at) useGood(); else pickGood(+q.dataset.i); });
$('swho').addEventListener('click', e => { const q = e.target.closest('i'); if (q) pickWho(+q.dataset.i); });
$('sbuy').addEventListener('click', () => { $('sbuy').blur(); useGood(); }); $('sback').addEventListener('click', () => { $('sback').blur(); closeShop(); });
function shopTick(dt) {
	for (let i = 0, k = 0; i < GOODS.length && k < 3; i++) if (!icons[GOODS[i].id]) { k++; icons[GOODS[i].id] = view.icon(GOODS[i].id, 160, '#5a6b91'); $('goods').querySelectorAll('img')[i].src = icons[GOODS[i].id]; } // the pictures, a few at a time so the shop opens at once
	const n = GOODS.length, step = ui.left ? -1 : ui.right ? 1 : ui.up ? -LINE : ui.down ? LINE : 0; if (ui.back || ui.start) { closeShop(); return; } if (ui.turn) pickWho((who + ui.turn + 3) % 3); if (step) pickGood((at + step + n) % n); if (ui.ok) useGood();
	if (rest > 0 && (rest -= dt) <= 0 && !S.players[who].out) S.blowUp(S.players[who], who, [0, 0, -.7]);
	S.players.forEach((p, i) => { const to = i === who && GOODS[at].slot === 'back' ? Math.PI * .82 + Math.sin(time * .8) * .35 : Math.sin(time * .8 + i) * .4; p.yaw += Math.atan2(Math.sin(to - p.yaw), Math.cos(to - p.yaw)) * Math.min(1, dt * 5); });
}

/* ---------- every frame ---------- */
let caughtT = 0, caughtYaw = 0, paws = 0, was = 0, fovs = [0, 0], shown = -1;
function tick(dt) {
	time += dt; const inp = readAll(dt);
	if (ui.music) { toggleMusic(); if (screen === 'pause') drawRows(); }
	if (screen === 'menu') {
		if (sel > 1 && (ui.left && pick[2] || ui.right)) { pick[2] = Math.min(ARENAS.length - 1, pick[2] + (ui.right ? 1 : -1)); SND.play({ t: 'move' }); drawMenu(); } // the arenas lie side by side
		else if (ui.left || ui.right || sel > 1 && (ui.up || ui.down)) { sel = sel > 1 ? (ui.left || ui.up ? 1 : 0) : v.clamp(sel + (ui.right ? 1 : -1), 0, 2); SND.play({ t: 'move' }); drawMenu(); }
		else if (ui.up || ui.down) { const n = SETS[sel].length; pick[sel] = (pick[sel] + (ui.down ? 1 : n - 1)) % n; SND.play({ t: 'move' }); drawMenu(); }
		if (shown !== pads.length) { shown = pads.length; need = false; drawMenu(); }
		if (ui.hints) { set.hints = !set.hints; save(); drawMenu(); } if (ui.expert) toggleExpert(); if (ui.start) openPause(); else if (ui.shop) openShop(); else if (ui.ok) begin(); return;
	}
	if (screen === 'pause') {
		const n = rows().length; if (ui.up || ui.down) { rowSel = (rowSel + (ui.down ? 1 : n - 1)) % n; SND.play({ t: 'move' }); drawRows(); }
		if (ui.left) useRow(-1); else if (ui.right) useRow(1); else if (ui.ok) useRow(0); else if (ui.back || ui.start) { if (from === 'menu') goMenu(); else resume(); } return;
	}
	if (screen === 'play') {
		if (ui.start || ui.esc && !locked()) { openPause(); return; }
		if (pads.length < pad0) { pad0 = pads.length; openPause(); $('ptitle').textContent = 'Controller lost'; return; } if (pads.length !== pad0) { pad0 = pads.length; layout(); }
		if (ui.again) { load(room, true); return; } if (ui.skip) { load(room + ui.skip); return; }
		S.players.forEach((p, i) => { const q = inp[i] || none(), k = .4 + set.look[i] * .12; S.turnLook(p, q.lx * k, q.ly * k * (set.flip[i] ? -1 : 1)); if (q.duck) ducked[i] = !ducked[i]; if (q.jump) ducked[i] = false; Object.assign(p.in, { mx: q.mx, mz: q.mz, crouch: ducked[i] || q.low }); for (const b of ['jump', 'one', 'two', 'zap', 'toss', 'grab', 'ping']) if (q[b]) p.in[b] = true; });
		roomT += dt; if (S.sweeper) meet += dt;
	}
	if (screen === 'shop') { shopTick(dt); if (screen !== 'shop') return; }
	if (screen === 'result') {
		if (settled()) {
			const n = choices().length, by = ui.right || ui.down ? 1 : ui.left || ui.up ? n - 1 : 0; if (by) { again = (again + by) % n; SND.play({ t: 'move' }); drawPicks(); }
			if (ui.ok) { choose(again); return; } if (ui.again) { load(room); return; } if (ui.back) { goMenu(); return; }
		}
		for (const p of S.players) p.in = PB.blank();
	}
	if (S.caught) { // the caught robot turns round to see the Sweeper tip up, then the room starts over
		const p = S.caught, b = S.sweeper, k = Math.min(1, dt * 9), e = S.eyeState(p).p, d = v.sub(b.p, p.p), t = (caughtT ? caughtYaw : caughtYaw = Math.atan2(-d[0], -d[2])) - p.yaw;
		p.yaw += Math.atan2(Math.sin(t), Math.cos(t)) * k; p.pitch += (-.12 - p.pitch) * k; b.climb += (.75 - b.climb) * k; b.yaw = caughtYaw + Math.PI;
		b.p = v.add(b.p, v.mul(v.sub([e[0] - Math.sin(caughtYaw) * 1.35, e[1] - .5 + Math.abs(Math.sin(caughtT * 7)) * .1, e[2] - Math.cos(caughtYaw) * 1.35], b.p), k));
		caughtT += dt; if (caughtT > 1.8) { load(room); return; }
	}
	if (S.blown) { // everybody turns to see it while the blast throws them back, then the room starts over
		if (S.blown > 2.6) { load(room); return; }
		if (S.blown < .5) for (const p of S.players) { const d = v.sub(S.bomb.box.p, p.p), t = Math.atan2(-d[0], -d[2]) - p.yaw, k = Math.min(1, dt * 12); p.yaw += Math.atan2(Math.sin(t), Math.cos(t)) * k; p.pitch += (.08 - p.pitch) * k; }
	}
	const n = Math.max(1, Math.ceil(dt * 120)); for (let i = 0; i < n; i++) S.step(dt / n);
	for (const e of S.events) {
		if (screen === 'shop') { view.fx(e); SND.play(e); continue; }
		if (taught && LEARNED[SETS[mode][room].teach](e, S)) taught = false; view.fx(e); SND.play(e); if (screen === 'play') TESS.hear(e);
		if (e.t === 'pass' && e.i >= 0) rumble(e.i, Math.min(.8, .15 + e.speed * .025), 90); if (e.t === 'bump' && e.i >= 0 && e.floor) rumble(e.i, Math.min(1, e.v * .04), 110); if (e.t === 'shot') rumble(e.i, .18, 45); if (e.t === 'splash' && e.i >= 0) rumble(e.i, .6, 220); if (e.t === 'zap') rumble(e.i, 1, 600); if (e.t === 'caught') rumble(e.i, 1, 500);
		if (e.t === 'boom') S.players.forEach((p, i) => { rumble(i, 1, 1200); tell(i, 'Boom! Too late', 3); }); if (e.t === 'fuse') S.players.forEach((p, i) => tell(i, 'Get home before the bomb goes off!', 3)); if (e.t === 'tick' && e.left <= 5) S.players.forEach((p, i) => rumble(i, .25, 70));
		if (e.t === 'sweep') tell(e.i, S.events.filter(q => q.t === 'sweep' && q.i === e.i).length > 1 ? 'The Sweeper swept up your portals!' : 'The Sweeper swept up your portal!', 2.5);
		if (e.t === 'throw' && SETS[mode][room].throws) didIt('throws', e.i);
		if (e.t === 'count') big(e.n); if (e.t === 'go') big('Go!'); if (e.t === 'point') { const [w, l] = [WHO[e.i + 1][0], WHO[e.lost + 1][0]], q = $('score').children[e.i * 2]; q.classList.remove('up'); void q.offsetWidth; q.classList.add('up'); rumble(e.i, .4, 160); tell(e.lost, e.own ? 'Your own zap got you!' : { zap: `${w} zapped you!`, swim: `You fell in! Point for ${w}`, box: `${w} hit you with a box!`, stomp: `${w} landed on your head!` }[e.how], 2.6); tell(e.i, e.own ? `${l} zapped itself! Point for you` : { zap: `You zapped ${l}!`, swim: `${l} fell in! Point for you`, box: `Box shot! You got ${l}`, stomp: `You squashed ${l}!` }[e.how], 2.6); }
		if (e.t === 'zap' && !S.duel) { if (e.by < 0) tell(e.i, 'The watcher saw you!', 3); else if (e.by === e.i) tell(e.i, 'Kaboom! Your shot bounced off a mirror and hit you', 3); else { tell(e.i, 'Your friend blew you to bits!', 3); tell(e.by, 'You blew up your friend!', 3); } } if (e.t === 'caught') S.players.forEach((p, i) => tell(i, S.players.length < 2 || p === S.caught ? 'The Sweeper got you!' : 'The Sweeper got your friend!', 3));
	}
	if (S.sweeper && Math.floor(S.sweeper.walk / .4) !== paws) { paws = Math.floor(S.sweeper.walk / .4); const near = 1 - Math.min(...S.players.map(p => v.len(v.sub(p.p, S.sweeper.p)))) / 10; if (near > 0) SND.play({ t: 'roll', near }); }
	S.events.length = 0; TESS.tick(dt, screen === 'play' ? S : null); SND.fast(screen === 'play' ? Math.max(...S.players.map(p => v.len(p.v))) : 0);
	if (S.winT > (S.duel ? 2.4 : .9) && screen === 'play') finish();
}
function wreck(p, dt) { // a robot in pieces sees them fly from a step back, on the side with the most room
	if (!p.cam) { let best = 0; for (const a of [0, .7, -.7, 1.4, -1.4, 2.1, -2.1, Math.PI]) { const y = p.yaw + a, d = v.norm([Math.sin(y), .42, Math.cos(y)]), t = Math.min(2.9, S.cast(p.p, d, 3.2, S.hard).t - .3); if (t > best + .4) { best = t; p.cam = { d, far: t, t: 0 }; } } p.cam = p.cam || { d: [0, 1, 0], far: .5, t: 0 }; }
	const c = p.cam; c.t += dt; const pos = v.add(p.p, v.mul(c.d, c.far * (1 - .75 * Math.exp(-c.t * 6)))), to = v.sub(v.add(p.p, [0, .15, 0]), pos); return { who: null, pos, quat: v.qlook(Math.atan2(-to[0], -to[2]), Math.atan2(to[1], Math.hypot(to[0], to[2]))), fov: 74 };
}
function draw(dt) {
	view.sync(dt, time); const H = innerHeight;
	if (screen === 'menu' || S === demo) { const a = time * .1, pos = [9.5 + Math.sin(a) * 6.2, 8.2 + Math.sin(a * .7) * .8, 11 + Math.cos(a) * 6.5], to = v.sub([9.5, 5, 7.5], pos); view.draw([{ x: 0, y: 0, w: innerWidth, h: H, fov: 64, who: null, pos, quat: v.qlook(Math.atan2(-to[0], -to[2]), Math.atan2(to[1], Math.hypot(to[0], to[2]))) }], H); return; }
	if (screen === 'shop') { const q = S.players[who].home.p; camX += (q[0] - camX) * Math.min(1, dt * 6); const pos = [camX - 1.3 + Math.sin(time * .5) * .3, 2.35, q[2] - 3.6], to = v.sub([camX, 1.98, q[2]], pos); view.draw([{ x: 0, y: 0, ...stage, fov: stage.w > stage.h ? 54 : 46, who: null, pos, quat: v.qlook(Math.atan2(-to[0], -to[2]), Math.atan2(to[1], Math.hypot(to[0], to[2]))) }], H); return; }
	const f = frames(), shake = S.blown ? .055 * Math.exp(-S.blown * 1.5) : 0; S.players.forEach((p, i) => { if (p.out) { Object.assign(f[i], wreck(p, dt)); return; } p.cam = null; const e = S.eyeState(p), s = v.len(p.v); fovs[i] += (v.clamp((s - 8) * .8, 0, 13) - fovs[i]) * Math.min(1, dt * 7); Object.assign(f[i], { who: i, pos: e.p, quat: shake ? v.qmul(e.q, v.qmul(v.qaxis(0, 0, 1, shake * Math.sin(time * 61 + i)), v.qaxis(1, .6, 0, shake * Math.sin(time * 47)))) : e.q, fov: f[i].fov + fovs[i], deep: f.length > 1 ? Math.min(2, view.deep) : view.deep }); });
	view.draw(f, H); f.forEach((q, i) => { views[i] = q; }); hud();
}
const steady = { gaps: [], good: 0, beat: 0, helps: false, trial: null }; // beat: the time between pictures on a screen slower than 60 a second, such as a wireless HDMI box at 30
const sharp = (scale, deep) => { view.deep = deep; if (view.scale !== scale) { view.scale = scale; resize(); } };
function pace(ms) { // keep it smooth: fewer pixels first, then fewer portals inside portals. A short look at the plainest picture tells a slow computer from a slow screen, where a plainer picture gains nothing
	const q = steady; if (document.hidden || ms > 200) return; q.gaps.push(ms); if (q.gaps.length < (q.trial ? 15 : 45)) return;
	const mid = q.gaps.slice(3).sort((a, b) => a - b)[(q.gaps.length - 3) >> 1], { scale, deep } = view; q.gaps = [];
	if (q.trial) { const t = q.trial; q.trial = null; q.helps = mid < t.mid * .85; if (!q.helps) { q.beat = t.mid; sharp(t.scale, t.deep); return; } q.beat = 0; sharp(Math.max(.5, t.scale * .82), t.deep); return; }
	if (mid < q.beat * .8) q.beat = 0;
	if (mid > Math.max(21, q.beat * 1.25)) {
		q.good = 0; if (scale <= .5 && deep <= 1) return;
		if (!q.helps) { q.trial = { mid, scale, deep }; sharp(Math.min(scale, .5), 1); } else if (scale > .55) sharp(Math.max(.5, scale * .82), deep); else sharp(scale, deep - 1);
	} else if (++q.good > 26) { q.good = 0; if (deep < 3) sharp(scale, deep + 1); else if (scale < 1) sharp(Math.min(1, scale * 1.1), deep); else q.helps = false; }
}
function frame(now) { const ms = now - was, dt = Math.min(.05, ms / 1000 || .016); was = now; pace(ms); tick(dt); draw(dt); if ($('loading')) $('loading').remove(); requestAnimationFrame(frame); }
fetch('../version.json', { cache: 'no-cache' }).then(r => r.json()).then(q => { if (q.pushedAt) $('stamp').textContent = 'Updated ' + new Date(q.pushedAt).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit' }); }).catch(() => {}); // "Not pushed" stays when there is no time
makeDemo(); resize(); show('menu'); drawMenu(); requestAnimationFrame(frame);
window.__game3d = { get S() { return S; }, get screen() { return screen; }, view, set, load(m, i) { mode = m; load(i); }, tick, draw, frames, pace };
})();
