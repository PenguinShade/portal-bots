// Plays the menus, touch controls and split screen of Portal Bots 3D in a real browser, and saves screenshots in gallery/. Sound stays off.
// Run: npm install once, then npm run test:gallery      Add names from SIZES to run only those. It fails if a check fails.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { chromium, devices } from 'playwright';

const { SOLO, COOP } = createRequire(import.meta.url)('../3d/rooms.js'), two = name => { const n = COOP.findIndex(r => r.name === name); if (n < 0) throw Error('no 2 Players room is called ' + name); return n; }, OF = ' of ' + COOP.length, OF1 = ' of ' + SOLO.length, one = name => { const n = SOLO.findIndex(r => r.name === name); if (n < 0) throw Error('no 1 Player room is called ' + name); return n; };
const goTo = async (page, touch, n) => { const room = page.locator(`.card[data-i="0"] [data-r="${n}"]`); for (let i = 0; i < 9 && !await room.count(); i++) await touch.tap('.card[data-i="0"] [data-leaf]'); await touch.tap(`.card[data-i="0"] [data-r="${n}"]`); }; // on a phone's menu: turn the pages up to a 1 Player room, and tap it
const ROOT = new URL('../', import.meta.url).pathname, OUT = ROOT + 'gallery/';
const TYPES = { js: 'text/javascript', html: 'text/html', json: 'application/json', mp3: 'audio/mpeg' };
const PUSHED = '2026-11-21T19:32:05Z', PUSHED_TEXT = 'Updated Nov 21, 2026, 12:32:05 PM';
const SIZES = { phone: devices['Pixel 7'], 'phone-sideways': devices['Pixel 7 landscape'], laptop: { viewport: { width: 1440, height: 900 } } }; for (const k of Object.keys(SIZES)) SIZES['shop-' + k] = SIZES['battle-' + k] = SIZES[k];
const LOOKS_LIKE_A_PAD = { index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
const SWEEPER = 'Watch out for the Sweeper!';
const NEWS = { bomb: 'New: the bomb', clock: 'New: the clock button', bubbles: 'New: bubbles', moon: 'New: the moon button', mouse: 'New: the wind-up mouse', watcher: 'New: the watcher', behind: 'Watchers can\'t see behind them', dazzle: 'Light blinds a watcher' }, [NEW, NEW2] = [SOLO, COOP].map(set => Object.entries(NEWS).map(([k, words]) => [set.findIndex(r => r.teach === k) + 1, words]).filter(q => q[0])); // the rooms that explain something new, for 1 Player and for 2
const slow = !!process.env.CI; // the publish workflow's machine has no graphics card, so there it draws small and plays one screen at a time, in the Chrome it comes with. Try that here with CI=1
const only = process.argv.slice(2);
let failed = 0;
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ ...slow && { channel: 'chrome' }, args: ['--mute-audio', ...slow ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist']] });
const jobs = { phone: onAPhone, 'phone-sideways': onAPhone, laptop: onALaptop, loading: whileLoading, 'shop-phone': inTheShop, 'shop-phone-sideways': inTheShop, 'shop-laptop': inTheShop, 'battle-phone': inABattle, 'battle-phone-sideways': inABattle, 'battle-laptop': inABattle };
const todo = Object.entries(jobs).filter(([name]) => !only.length || only.includes(name)), done = [];
if (slow) for (const [name, job] of todo) done.push(...await Promise.allSettled([job(name)])); else done.push(...await Promise.allSettled(todo.map(([name, job]) => job(name))));
for (const r of done) if (r.status === 'rejected') { failed++; console.log('FAIL ', r.reason.stack); }
await browser.close();
console.log(failed ? failed + ' failed' : 'all good');
process.exit(failed ? 1 : 0);

async function onAPhone(name) {
	const t = await open(name), { page, say, shot } = t, touch = await fingers(t), view = page.viewportSize();
	say(await page.locator('#stamp').textContent() === PUSHED_TEXT, 'the menu shows when it was pushed', await page.locator('#stamp').textContent());
	say(!await overlap(page, '#stamp', '#gear') && !await overlap(page, '#stamp', '#keys'), 'the pushed time covers nothing');
	say(!await overlap(page, '#gear', '#keys') && !await overlap(page, '#fs', '#keys'), 'the menu buttons cover no text');
	say(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
	say(await sameSize(page), 'the room numbers are all one size');
	say(await clear(page), 'the expert button covers nothing');
	await touch.tap('#expert'); say(await page.evaluate(() => __game3d.set.expert) && /is on/.test(await page.locator('#expert').textContent()) && await clear(page), 'tapping it turns expert mode on, and it still covers nothing');
	await shot('1-menu-expert'); await touch.tap('#expert'); say(await page.evaluate(() => !__game3d.set.expert), 'tapping it again turns it off');
	await shot('1-menu');

	await touch.tap('.card[data-i="0"] [data-r="3"]');
	say(await until(page, () => __game3d.screen === 'play'), 'tapping a room number starts it');
	await page.waitForTimeout(500);
	const controls = ['#tjump', '#tone', '#ttwo', '#tduck', '#tgrab', '#tpause', '#stick'];
	for (const id of controls) { const b = await page.locator(id).boundingBox(); say(b && b.x >= 0 && b.y >= 0 && b.x + b.width <= view.width && b.y + b.height <= view.height, id + ' is on the screen'); }
	for (const [i, a] of controls.entries()) for (const b of [...controls.slice(i + 1), '#stamp']) if (await overlap(page, a, b, true)) say(false, a + ' and ' + b + ' overlap');
	await shot('2-room-4'); await hears(t, ['#where', '#count', '#fuse', '.news', '#stamp', ...controls], '2-room-4-narrator');

	const before = await robot(page);
	await touch.drag(view.width * .2, view.height * .75, 0, -60, 1300);
	say((await robot(page)).z > before.z + .5, 'the left thumb walks');
	await touch.drag(view.width * .7, view.height * .4, 90, 0, 200);
	say(Math.abs((await robot(page)).yaw - before.yaw) > .2, 'the right thumb looks round');
	const up = until(page, () => __game3d.S.players[0].v[1] > 1); await touch.press('#tjump'); say(await up, 'Jump jumps');
	await until(page, () => __game3d.S.players[0].ground);
	await touch.tap('#tduck'); say(await until(page, () => __game3d.S.players[0].low), 'Crouch crouches');
	await touch.tap('#tduck'); say(await until(page, () => !__game3d.S.players[0].low), 'Crouch again stands up');
	await aim(page, 7.5, 2.5, 0); await touch.tap('#tone'); say(await until(page, () => !!__game3d.S.portals.b), 'the blue button shoots the blue portal');
	await aim(page, 3.5, 2.5, 0); await touch.tap('#ttwo'); say(await until(page, () => !!__game3d.S.portals.r), 'the red button shoots the red portal');

	await page.goBack(); say(await at(page, 'pause'), 'the back button pauses a room');
	await shot('3-paused'); for (const [i, r] of (await page.locator('#plist .row').all()).entries()) { const b = await r.boundingBox(), f = await page.locator('#fs').boundingBox(); if (f && b.x < f.x + f.width && f.x < b.x + b.width && b.y < f.y + f.height && f.y < b.y + b.height) say(false, 'the full screen button covers pause row ' + (i + 1)); }
	await page.goBack(); say(await at(page, 'play'), 'the back button closes the pause screen');
	say(await page.evaluate(() => !!__game3d.S.portals.b), 'the room is as it was');
	if (await page.evaluate(() => !!document.fullscreenElement)) {
		await page.evaluate(() => document.exitFullscreen()); say(await at(page, 'pause'), 'leaving full screen pauses a room');
		await page.goBack(); await page.waitForTimeout(200); say(await at(page, 'pause'), 'a back step that comes with it leaves the room paused');
		await touch.tap('.row >> text=Keep playing'); await at(page, 'play');
	} else console.log(`     [${name}] no full screen here, so leaving it was not checked`);
	await touch.tap('#tpause'); await at(page, 'pause'); await touch.tap('.row >> text=Main menu'); say(await at(page, 'menu'), 'Main menu leaves the room');
	await touch.tap('#gear'); await at(page, 'pause'); await page.goBack(); say(await at(page, 'menu'), 'the back button closes Settings');

	await goTo(page, touch, one('Heavy and ticking')); await at(page, 'play'); say(await page.locator('#fuse').isHidden() && await page.locator('#tgrab').textContent() === 'Bomb', 'a bomb nobody has touched shows no countdown');
	await page.evaluate(() => { const p = __game3d.S.players[0]; p.p = [13.4, 1.8, 3.2]; p.v = [0, 0, 0]; }); await aim(page, 15.5, 1.4, 3.5); await touch.tap('#tgrab');
	say(await until(page, () => __game3d.S.bomb.on && /^0:\d\d$|^1:00$/.test(document.getElementById('fuse').innerText.trim())), 'picking it up starts the countdown'); for (const q of ['#where', '#count', '#tpause', '#tgrab', '.news.on']) say(!await overlap(page, '#fuse', q), 'the countdown and ' + q + ' do not overlap'); await shot('5-bomb');
	await page.evaluate(() => { __game3d.S.bomb.left = .2; }); say(await until(page, () => /Boom/.test(document.querySelector('.news.on')?.textContent)), 'when time is up, it goes off and the screen says so'); say(await until(page, () => !__game3d.S.blown && !__game3d.S.bomb.on && __game3d.S.bomb.left === 60) && await at(page, 'play'), 'then the room starts over');
	await touch.tap('#tpause'); await at(page, 'pause'); await touch.tap('.row >> text=Main menu'); await at(page, 'menu');

	await goTo(page, touch, one('Peek under')); await at(page, 'play'); say(await until(page, () => /^Tap Crouch/.test(document.querySelector('#h0 .tip.on')?.textContent)), 'the first room that needs a crouch says to tap Crouch'); await page.waitForTimeout(250); await hears(t, ['#h0 .tip'], '5-how-to-crouch'); for (const q of ['#where', '#count', '#tpause', '#tjump', '#tone', '#ttwo', '#tduck', '#stick']) say(!await overlap(page, '#h0 .tip', q), 'how to crouch does not cover ' + q); await touch.tap('#tduck'); say(await until(page, () => !document.querySelector('.tip.on')), 'it goes once you crouch'); await touch.tap('#tpause'); await at(page, 'pause'); await touch.tap('.row >> text=Main menu'); await at(page, 'menu');
	await goTo(page, touch, one('Good throw')); await at(page, 'play'); await toBox(page); await frames(page); say(await page.locator('.tip.on').count() === 0, 'nothing about throwing before you pick up the box'); await touch.tap('#tgrab');
	say(await until(page, () => /^Tap Throw to throw the box/.test(document.querySelector('#h0 .tip.on')?.textContent)), 'picking up a box you need to throw says to tap Throw'); await page.waitForTimeout(250); await hears(t, ['#h0 .tip'], '6-how-to-throw'); await page.evaluate(() => TESS.say('end', true));
	for (const q of ['#where', '#count', '#tpause', '#stamp', '#tjump', '#tone', '#ttwo', '#tduck', '#tgrab', '#stick']) say(!await overlap(page, '#h0 .tip', q), 'how to throw does not cover ' + q); await touch.tap('#tone'); say(await until(page, () => !document.querySelector('.tip.on') && !__game3d.S.players[0].hold), 'it goes once you throw');
	for (const [r, words] of NEW) { await page.evaluate(r => __game3d.load(0, r), r - 1); say(await tipSays(page, words), `room ${r} explains: ${words}`); await page.waitForTimeout(250); await hears(t, ['#h0 .tip'], '6-new-' + r); const over = []; for (const q of ['#where', '#count', '#tpause', '#stamp', '#tjump', '#tone', '#ttwo', '#tduck', '#tgrab', '#stick']) if (await overlap(page, '#h0 .tip', q)) over.push(q); say(!over.length, 'and covers no button', over.join(' ')); }
	await page.evaluate(() => { __game3d.set.expert = true; __game3d.load(0, ROOMS.SOLO.findIndex(r => r.name === 'Tick tock')); }); say(await tipSays(page, SWEEPER), 'expert mode explains the Sweeper first'); await page.waitForTimeout(250); await hears(t, ['#h0 .tip'], '7-sweeper'); { const over = []; for (const q of ['#where', '#count', '#tpause', '#stamp', '#tjump', '#tone', '#ttwo', '#tduck', '#tgrab', '#stick']) if (await overlap(page, '#h0 .tip', q)) over.push(q); say(!over.length, 'and covers no button', over.join(' ')); }
	await page.evaluate(() => { TESS.hush(); __game3d.S.sweeper.wake = 1e6; }); say(await tipSays(page, 'New: the clock button.'), 'then the room explains its own new thing'); await page.evaluate(() => { __game3d.set.expert = false; });
	await page.evaluate(() => __game3d.load(0, ROOMS.SOLO.findIndex(r => r.name === 'Mouse hole'))); await toBox(page); say(await until(page, () => document.querySelector('#tgrab').textContent === 'Mouse'), 'by the wind-up mouse, the button says Mouse'); await touch.tap('#tgrab'); say(await until(page, () => __game3d.S.players[0].hold?.mouse), 'and picks it up'); await touch.tap('#tgrab'); say(await until(page, () => !document.querySelector('.tip.on')), 'the explanation goes once you set the mouse down');
	await touch.tap('#tpause'); await at(page, 'pause'); await touch.tap('.row >> text=Main menu'); await at(page, 'menu'); say(await page.locator(`.card[data-i="0"] [data-r="${one('Mouse hole')}"]`).isVisible() && await page.locator('.card[data-i="0"] [data-r="0"]').count() === 0, 'the menu shows the 20 rooms you were in'); await shot('7-menu-more'); say(await clear(page) && await sameSize(page), 'and still covers nothing'); say(await page.locator('.card[data-i="0"] [data-leaf]').textContent() === 'Back', 'on the last page it says Back'); await touch.tap('[data-leaf]'); say(await page.locator('.card[data-i="0"] [data-r="0"]').isVisible(), 'Back shows the first 20'); await goTo(page, touch, SOLO.length - 1); say(await at(page, 'play') && await roomShown(page) === `Room ${SOLO.length}${OF1}`, 'More leads to the last room'); await win(page); await shot('7-all-done'); say(await page.locator('.choice').count() > 0, 'the last room ends with a choice'); await touch.tap('.choice >> text=Main menu'); await at(page, 'menu'); say(await page.locator('.card[data-i="0"] [data-r="0"]').isVisible() && !await overlap(page, '#keys', '#fs'), 'the menu starts over at room 1, with the help clear of the full screen button');
	{ const seen = [], here = () => page.locator('.card[data-i="1"] [data-r]').evaluateAll(q => q.map(e => +e.dataset.r)); let more; do { seen.push(...await here()); more = await page.locator('.card[data-i="1"] [data-leaf]').textContent() === 'More'; if (more) { await touch.tap('.card[data-i="1"] [data-leaf]'); if (seen.length === 20) await shot('7-menu-more-2p-2'); } } while (more && seen.length < 200); say(seen.join() === COOP.map((r, i) => i).join(), `More leads through all ${COOP.length} rooms for 2 Players, each once`, seen.join()); } await shot('7-menu-more-2p'); say(await clear(page) && await sameSize(page) && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'and cover nothing'); { const wide = await page.addStyleTag({ content: '.rooms * { font-family: Verdana, sans-serif !important; }' }); say(await sameSize(page), 'and stay one size in a wide font'); await wide.evaluate(e => e.remove()); } await touch.tap('.card[data-i="1"] [data-leaf]'); say(await page.locator('.card[data-i="1"] [data-r="0"]').isVisible(), 'and Back goes back');

	await touch.tap('.card[data-i="0"] [data-r="0"]'); await at(page, 'play'); await win(page);
	await shot('4-won'); await hears(t, ['#rtitle', '#rstats', '#rpicks', '#fs', '#stamp'], '4-won-narrator');
	const picks = await page.locator('#rpicks .choice').evaluateAll(q => q.map(e => { const b = e.getBoundingClientRect(); return { text: e.textContent, w: Math.round(b.width), inside: b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight }; }));
	say(picks.map(q => q.text).join() === 'Next room,Play it again,Main menu', 'a win offers three buttons', JSON.stringify(picks.map(q => q.text)));
	say(picks.every(q => q.inside && q.w === picks[0].w), 'they fit and share one width');
	await touch.tap('#rpicks .choice >> text=Play it again'); say(await at(page, 'play') && await roomShown(page) === 'Room 1' + OF1, 'Play it again starts the same room');
	await win(page); await touch.tap('#rpicks .choice >> text=Next room'); say(await at(page, 'play') && await roomShown(page) === 'Room 2' + OF1, 'Next room goes on');
	await win(page); await page.goBack(); say(await at(page, 'menu'), 'the back button leaves a finished room for the menu');
	await page.goBack(); say(await page.waitForURL('**/hub', { timeout: 5000 }).then(() => true, () => false), 'one press on the menu leaves the game');
	await t.end();
}

async function onALaptop(name) {
	const t = await open(name), { page, say, shot } = t, keys = () => page.locator('#keys').innerText(), pads = n => page.evaluate(n => { window.pads = window.pads.slice(0, n); while (window.pads.length < n) window.pads.push({ ...structuredClone(LOOKS), index: window.pads.length }); }, n);
	await page.evaluate(q => { window.LOOKS = q; }, LOOKS_LIKE_A_PAD);
	say(await page.locator('#stamp').textContent() === PUSHED_TEXT, 'the menu shows when it was pushed');
	say(await sameSize(page), 'the room numbers are all one size');
	say(/Keyboard/.test(await keys()) && !/Controller/.test(await keys()), 'with no controller, the menu lists only the keyboard');
	await shot('1-menu');
	await pads(1); await frames(page);
	say(!/Keyboard/.test(await keys()) && /Controller/.test(await keys()), 'with a controller, 1 Player lists only the controller');
	await shot('2-menu-controller');
	await page.keyboard.press('ArrowRight'); await frames(page);
	say(/Keyboard/.test(await keys()) && /Controller/.test(await keys()), 'with one controller, 2 Players lists both');

	await pads(2); await frames(page); await page.keyboard.press('Enter');
	say(await at(page, 'play') && await page.evaluate(() => __game3d.S.players.length === 2 && __game3d.frames().length === 2), '2 Players splits the screen');
	const before = [await robot(page, 0), await robot(page, 1)];
	await page.evaluate(() => { pads[1].axes[1] = -1; }); await page.waitForFunction(z => __game3d.S.players[1].p[2] > z + .6, before[1].z, { timeout: 15000 }).catch(() => {}); await page.evaluate(() => { pads[1].axes[1] = 0; });
	const after = [await robot(page, 0), await robot(page, 1)];
	say(after[1].z > before[1].z + .5 && Math.abs(after[0].z - before[0].z) < .1, 'the second controller moves only the second robot');
	await page.evaluate(() => { pads[0].axes[2] = 1; }); await page.waitForFunction(yaw => Math.abs(__game3d.S.players[0].yaw - yaw) > .3, before[0].yaw, { timeout: 15000 }).catch(() => {}); await page.evaluate(() => { pads[0].axes[2] = 0; });
	say(Math.abs((await robot(page, 0)).yaw - before[0].yaw) > .2, 'the first controller turns the first robot');
	await page.evaluate(() => { TESS.hush(); TESS.say('first', true); }); say(await until(page, () => SND.talking && TESS.now.heard), 'the narrator speaks out loud');
	await shot('3-split-screen'); await hears(t, ['#where', '#count', '#fuse', '#h0 .news', '#h1 .news', '#h0 .home', '#stamp'], '3-split-screen-narrator');
	await win(page); await shot('4-won'); await hears(t, ['#rtitle', '#rstats', '#rpicks', '#rkeys', '#fs', '#stamp'], '4-won-narrator');
	const press = async b => { await page.evaluate(b => { pads[0].buttons[b] = { pressed: true, value: 1 }; }, b); await frames(page); await page.evaluate(b => { pads[0].buttons[b] = { pressed: false, value: 0 }; }, b); await frames(page); };
	const RIGHT = 15, A = 0, START = 9;
	await press(RIGHT); say(await page.locator('.choice.sel').textContent() === 'Play it again', 'a controller moves along the buttons');
	await press(A); say(await at(page, 'play') && await roomShown(page) === 'Room 1' + OF, 'A picks one');
	await page.evaluate(() => { TESS.hush(); TESS.say('win', true); }); await press(START); say(await at(page, 'pause'), 'Start pauses'); say(await page.locator('#talk').isHidden(), 'and stops the narrator'); await shot('5-paused'); await page.keyboard.press('Escape'); say(await at(page, 'play'), 'Escape closes the pause screen');
	await page.keyboard.press('Escape'); await at(page, 'pause'); const heard = [], music = page.locator('.row', { hasText: /^Music(?! volume)/ }), volume = page.locator('.row', { hasText: 'Music volume' });
	for (let i = 0; i < 4; i++) { await music.click(); await page.waitForTimeout(250); heard.push((await music.locator('span').textContent()) + '=' + await page.evaluate(() => SND.music.on ? SND.music.now.kind : 'nothing')); }
	say(/^ambient=ambient,beats=beats,off=nothing,all songs=(ambient|beats)$/.test(heard.join()), 'Music picks which songs play', heard.join());
	const loud = () => page.evaluate(() => SND.music.level); await page.evaluate(() => TESS.hush()); await page.waitForTimeout(900); const mid = await loud(); for (let i = 0; i < 6; i++) await volume.locator('[data-d="1"]').click(); await page.waitForTimeout(900); const most = await loud(); await shot('5-volume'); for (let i = 0; i < 12; i++) await volume.locator('[data-d="-1"]').click(); await page.waitForTimeout(900); const least = await loud();
	say(most > mid * 2 && least < mid * .2 && least > 0 && /1/.test(await volume.textContent()), 'Music volume goes from 1 to 10 and changes how loud it is', [least, mid, most].join()); await music.click(); await music.click(); await music.click(); say(await volume.count() === 0, 'with the music off there is no volume to set'); await music.click(); for (let i = 0; i < 4; i++) await volume.locator('[data-d="1"]').click(); say(await page.evaluate(() => __game3d.set.volume) === 5, 'five is the middle');
	await page.locator('.row >> text=Expert mode').click(); await page.keyboard.press('Escape'); await at(page, 'play');
	{ // a friend's marker that is out of view gets an arrow on your half, and on yours only
		const from = async (dx, dy, dz) => { await page.evaluate(([dx, dy, dz]) => { const S = __game3d.S, p = S.players[1]; p.yaw = 0; p.pitch = 0; const e = S.eyeState(p).p; S.pings = [{ i: 0, p: [e[0] + dx, e[1] + dy, e[2] + dz], t: 60 }]; }, [dx, dy, dz]); await frames(page); await page.waitForTimeout(200);
			return page.evaluate(() => { const box = e => { const q = e.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }, [a, b] = ['h0', 'h1'].map(h => document.querySelector(`#${h} .point`)), m = box(document.getElementById('h1')), q = box(b); return a.classList.contains('on') ? 'also for the one who pointed' : !b.classList.contains('on') ? 'none' : Math.abs(q[0] - m[0]) > Math.abs(q[1] - m[1]) ? q[0] > m[0] ? 'right' : 'left' : q[1] > m[1] ? 'down' : 'up'; }); };
		const got = [await from(0, 0, -4), await from(4, 0, 0), await from(-4, 0, 0), await from(.5, 0, 4), await from(-.5, 0, 4), await from(0, 4, -.5), await from(0, -4, -.5)].join(); say(got === 'none,right,left,right,left,up,down', "an arrow shows the way to a friend's marker that is out of view", got); await from(4, 0, 1); await shot('5-arrow'); await page.evaluate(() => { __game3d.S.pings = []; });
	}
	say(await page.evaluate(() => !!__game3d.S.sweeper && __game3d.set.expert), 'expert mode can be turned on in the middle of a room');
	say(await page.waitForFunction(w => [...document.querySelectorAll('.tip.on')].filter(e => e.textContent.startsWith(w)).length === 2, SWEEPER, { timeout: 15000 }).then(() => true, () => false), 'and both players are told about the Sweeper'); await shot('6-sweeper');
	await page.evaluate(() => { const S = __game3d.S, b = S.sweeper, p = S.players[0]; b.wake = 0; b.path = []; S.portals[p.keys[0]] = { k: p.keys[0], c: [b.p[0], b.p[1] - .34, b.p[2]], n: [0, 1, 0], up: [0, 0, 1], r: [1, 0, 0], age: 1 }; });
	say(await until(page, () => !__game3d.S.portals[__game3d.S.players[0].keys[0]] && document.querySelector('#h0 .news.on')?.textContent === 'The Sweeper swept up your portal!' && !document.querySelector('#h1 .news.on')), 'it sweeps up a portal it rolls over, and tells whose it was'); await shot('6-swept');
	await page.evaluate(() => { const S = __game3d.S, p = S.players[0], b = S.sweeper; b.wake = 0; b.path = []; b.p = [p.p[0], p.p[1] - .46, p.p[2] + .3]; });
	say(await until(page, () => [...document.querySelectorAll('.news.on')].map(e => e.textContent).join() === 'The Sweeper got you!,The Sweeper got your friend!'), 'both players are told when the Sweeper gets one of them'); await page.waitForTimeout(400); await shot('6-caught');
	say(await until(page, () => !__game3d.S.caught && __game3d.S.sweeper.wake > 0) && await at(page, 'play') && await roomShown(page) === 'Room 1' + OF, 'then the room starts over, with the Sweeper asleep');
	await page.evaluate(() => { __game3d.set.expert = false; __game3d.load(0, ROOMS.SOLO.findIndex(r => r.name === 'Bank shot')); const p = __game3d.S.players[0]; p.p = [6, 3.8, 16.5]; p.yaw = Math.PI; }); await frames(page); say(await page.evaluate(() => !__game3d.S.sweeper), 'no Sweeper without expert mode');
	await page.evaluate(() => { const p = __game3d.S.players[0]; p.in.one = true; __game3d.S.step(1 / 60); }); say(await until(page, () => /^Kaboom! Your shot bounced/.test(document.querySelector('.news.on')?.textContent) && __game3d.S.players[0].out > 0), 'a shot that comes back off a mirror blows you up, and the screen says so'); await page.waitForTimeout(500); await shot('7-kaboom'); say(await until(page, () => !__game3d.S.players[0].out) && (await robot(page)).z < 5, 'then you are put back together at the start');
	await page.evaluate(() => { __game3d.load(1, 0); const S = __game3d.S, [a, b] = S.players; a.p = [4.5, 3.8, 3]; b.p = [4.5, 3.8, 6]; a.yaw = Math.PI; a.pitch = 0; }); await frames(page); await page.evaluate(() => { __game3d.S.players[0].in.one = true; }); say(await until(page, () => [...document.querySelectorAll('.news.on')].map(e => e.textContent).join() === 'You blew up your friend!,Your friend blew you to bits!'), 'shooting your friend blows them up, and both are told'); await page.waitForTimeout(500); await shot('7-blew-up-friend'); say(await until(page, () => __game3d.S.players.every(p => !p.out)), 'and the friend comes back');
	await page.evaluate(n => __game3d.load(1, n), two('You do mine, I do yours')); say(await until(page, () => __game3d.S.bomb.on && __game3d.S.bomb.left < 39.5 && [...document.querySelectorAll('.news.on')].map(e => e.textContent).join() === 'Get home before the bomb goes off!,Get home before the bomb goes off!'), 'both players are told that a bomb is ticking'); for (const q of ['#where', '#count', '.news.on']) say(!await overlap(page, '#fuse', q), 'the countdown and ' + q + ' do not overlap');
	await page.keyboard.press('Escape'); await at(page, 'pause'); const left = await page.evaluate(() => __game3d.S.bomb.left); await page.waitForTimeout(600); say(await page.evaluate(() => __game3d.S.bomb.left) === left, 'pausing stops the countdown'); await page.keyboard.press('Escape'); await at(page, 'play');
	await page.evaluate(() => { __game3d.S.bomb.left = .2; }); say(await until(page, () => __game3d.S.blown > .3), 'the bomb goes off for both'); await shot('8-boom'); say(await until(page, () => !__game3d.S.blown && __game3d.S.bomb.left > 30) && await roomShown(page) === 'Room ' + (two('You do mine, I do yours') + 1) + OF, 'then the room starts over');
	const tips = () => page.evaluate(() => ['h0', 'h1'].map(q => document.querySelector(`#${q} .tip.on`)?.textContent || '').join('|')), X = 2, RT = 7;
	await page.evaluate(n => __game3d.load(1, n), two('Catch!')); await toBox(page); await press(X); say(await until(page, () => /^Left or right trigger throws the box/.test(document.querySelector('#h0 .tip.on')?.textContent)) && /\|$/.test(await tips()), 'with a controller, the player who lifts the box is told the triggers throw it', await tips()); await page.waitForTimeout(250); await hears(t, ['#h0 .tip'], '9-how-to-throw');
	await press(RT); say(await until(page, () => !__game3d.S.players[0].hold) && await tips() === '|', 'it goes once they throw');
	await page.evaluate(() => __game3d.load(0, ROOMS.SOLO.findIndex(r => r.name === 'Good throw'))); await toBox(page); await page.keyboard.press('KeyE'); say(await until(page, () => /^Left or right click throws the box/.test(document.querySelector('#h0 .tip.on')?.textContent)), 'with the keyboard and mouse, it names the mouse buttons', await tips()); await page.waitForTimeout(250); await shot('10-how-to-throw-mouse'); await page.keyboard.press('KeyE'); say(await until(page, () => !document.querySelector('.tip.on')), 'putting the box down hides it');
	const duckTip = q => page.waitForFunction(q => new RegExp(q).test(document.querySelector('#h0 .tip.on')?.textContent), q, { timeout: 6000 }).then(() => true, () => false); await page.evaluate(() => __game3d.load(0, ROOMS.SOLO.findIndex(r => r.name === 'Peek under'))); say(await duckTip('^Hold C or Shift to crouch'), 'the first room that needs a crouch says how, with the keyboard', await tips()); await page.waitForTimeout(250); await hears(t, ['#h0 .tip'], '11-how-to-crouch'); await page.keyboard.down('KeyC'); say(await until(page, () => !document.querySelector('.tip.on')), 'it goes once you crouch'); await page.keyboard.up('KeyC');
	await page.evaluate(n => __game3d.load(1, n), two('Duck!')); say(await duckTip('^B crouches') && /^B crouches.*\|B crouches/.test(await tips()), 'with controllers, both players are told about B', await tips()); await press(1); say(await until(page, () => __game3d.S.players[0].low) && /^\|B crouches/.test(await tips()), 'it goes for the player who crouched', await tips()); await page.evaluate(() => __game3d.load(0, ROOMS.SOLO.findIndex(r => r.name === 'The whole lot'))); await page.waitForTimeout(200); say(await tips() === '|', 'later rooms leave it out once somebody has crouched', await tips());
	await page.evaluate(() => __game3d.load(0, 3)); await toBox(page); await page.keyboard.press('KeyE'); say(await until(page, () => !!__game3d.S.players[0].hold) && await tips() === '|', 'a room that needs no throw says nothing');
	for (const [r, words] of NEW) { await page.evaluate(r => __game3d.load(0, r), r - 1); say(await tipSays(page, words), `room ${r} explains: ${words}`); await page.waitForTimeout(250); await hears(t, ['#h0 .tip', '#where', '#count'], '12-new-' + r); }
	for (const [r, words] of NEW2) { await page.evaluate(r => __game3d.load(1, r), r - 1); say(await page.waitForFunction(w => [...document.querySelectorAll('.tip.on')].filter(e => e.textContent.startsWith(w)).length === 2, words, { timeout: 15000 }).then(() => true, () => false), `2 Players room ${r} explains to both: ${words}`); await page.waitForTimeout(250); await hears(t, ['#h0 .tip', '#h1 .tip', '#where', '#count'], '12-new-2p-' + r); }
	await page.evaluate(n => __game3d.load(1, n), two('Right behind you')); say(await until(page, () => /behind your friend the purple stops/.test(document.querySelector('#h1 .tip.on')?.textContent)), 'for two, the watcher\'s explanation says a friend can hide you'); await page.evaluate(() => __game3d.load(1, ROOMS.COOP.length - 1)); say(await until(page, () => /Room (\d+) of \1\b/.test(document.querySelector('#where').textContent)), 'the last room has the last number');
	await page.evaluate(() => { __game3d.load(0, ROOMS.SOLO.findIndex(r => r.name === 'Tick tock')); __game3d.S.players[0].p = [5.5, 1.8, 6.5]; }); say(await until(page, () => __game3d.S.on.green), 'the clock button is down'); await page.evaluate(() => { __game3d.S.players[0].p = [5.5, 1.8, 12]; }); say(await until(page, () => !__game3d.S.on.green) && await until(page, () => !document.querySelector('.tip.on')), 'it runs out, and its explanation goes');
	await page.evaluate(() => { __game3d.load(0, ROOMS.SOLO.findIndex(r => r.name === 'Don\'t look now')); __game3d.S.players[0].p = [4.5, 1.8, 7]; }); say(await until(page, () => /The watcher saw you/.test(document.querySelector('#h0').textContent)), 'the watcher blows you up, and it says who did it'); await page.waitForTimeout(200); await shot('13-watcher'); await page.evaluate(() => { __game3d.load(0, ROOMS.SOLO.findIndex(r => r.name === 'Small step')); __game3d.S.boxes[0].p = [3.5, 1.6, 5.5]; }); say(await until(page, () => /Moon gravity/.test(document.querySelector('#where').textContent)), 'the top of the screen says when there is moon gravity'); await shot('14-moon');
	await page.evaluate(() => { __game3d.load(1, ROOMS.COOP.findIndex(r => r.name === 'Spin cycle')); TESS.hush(); const p = __game3d.S.players[0], e = __game3d.S.eyeState; Object.assign(p, { p: [8.5, 1.02 + p.h[1], 15.5], v: [0, 0, 0], yaw: Math.PI / 2, pitch: 0 }); p.pitch = Math.atan2(1.3 - e(p).p[1], 2.5); }); await page.waitForTimeout(300); await shot('15-tank'); // the first robot looks through glass at the side of the water, a little above its floor
	const seen = await page.evaluate(async src => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(i.width / 4 - 150, i.height / 2 - 6, 110, 12).data, sum = [0, 0, 0]; d.forEach((v, k) => { if (k % 4 < 3) sum[k % 4] += v / 1320; }); return sum.map(Math.round); }, 'data:image/png;base64,' + (await page.screenshot({ scale: 'css' })).toString('base64'));
	say(seen[2] > 170 && seen[2] - seen[0] > 90, 'water seen from the side through glass is filled in', seen.join()); await page.evaluate(() => __game3d.load(0, ROOMS.SOLO.findIndex(r => r.name === 'Small step')));
	if (!slow) {
		const paced = await page.evaluate(() => { // how sharp the picture ends up when the time between pictures is what f says
			const g = __game3d, run = (n, f) => { for (let i = 0; i < n; i++) g.pace(f(g.view.scale)); return [g.view.scale, g.view.deep]; };
			return { start: run(3000, () => 16.7), slowScreen: run(900, () => 33.3), normal: run(200, () => 16.7), slowComputer: run(900, s => 14 + 20 * s * s), after: run(9000, () => 16.7) };
		});
		say(paced.slowScreen.join() === '1,3', 'a screen that shows 30 pictures a second keeps a sharp picture', JSON.stringify(paced));
		say(paced.slowComputer[0] < .8 && paced.slowComputer[0] >= .5, 'a slow computer draws fewer pixels', JSON.stringify(paced)); say(paced.after.join() === '1,3', 'and goes back to sharp when it can', JSON.stringify(paced));
	}
	await pads(0); say(await at(page, 'pause') && await page.locator('#ptitle').textContent() === 'Controller lost', 'losing a controller pauses');
	await t.end();
}

async function whileLoading(name) {
	const late = await open(name, { hold: 'game.js' });
	late.say(/^Loading/.test(await late.page.locator('#loading').innerText()), 'a slow page says Loading');
	await late.page.waitForTimeout(300); await late.shot('1-slow'); late.letGo(); late.say(await until(late.page, () => !document.getElementById('loading')), 'the message goes once the game shows'); await late.end();
	const lost = await open(name, { lose: 'three.min.js' });
	lost.say(await until(lost.page, () => /didn't load/.test(document.getElementById('loading').innerText)) && await onTop(lost.page, '#loading button'), 'a lost file says so and offers Try again');
	await lost.shot('2-lost'); await lost.ctx.close();
	const plain = await open(name, { pushedAt: null });
	plain.say(await plain.page.locator('#stamp').textContent() === 'Not pushed', 'with no pushed time it says Not pushed');
	await plain.page.evaluate(() => { localStorage.setItem('portalbots3d-room-0', '0'); ROOMS.SOLO.slice(0, 40).forEach(r => localStorage.setItem('portalbots3d-best-0-' + r.name, '{"d":1,"t":1,"s":0}')); }); await plain.page.reload(); plain.say(await until(plain.page, () => document.querySelector('.card[data-i="0"] .pick')?.textContent === '41'), 'whoever finished the first 40 rooms starts at 41'); await plain.end();
}

async function open(name, { hold, lose, pushedAt = PUSHED } = {}) {
	const say = (ok, what, extra = '') => { if (!ok) failed++; console.log(`${ok ? 'ok   ' : 'FAIL '} [${name}] ${what} ${ok ? '' : extra}`); };
	const ctx = await browser.newContext({ ...SIZES[name] || SIZES.phone, ...slow && { deviceScaleFactor: 1 }, locale: 'en-US', timezoneId: 'America/Denver' });
	await ctx.addInitScript(() => { window.pads = []; navigator.getGamepads = () => window.pads; });
	let letGo; const held = new Promise(r => { letGo = r; });
	await ctx.route('http://game.test/**', async r => {
		const f = new URL(r.request().url()).pathname.slice(1).replace(/\/$/, '/index.html');
		if (f === 'hub') return r.fulfill({ body: 'the games hub', contentType: 'text/html' });
		if (f === 'version.json') return r.fulfill({ json: { pushedAt } });
		if (lose && f.endsWith(lose)) return r.abort(); if (hold && f.endsWith(hold)) await held;
		return fs.existsSync(ROOT + f) ? r.fulfill({ body: fs.readFileSync(ROOT + f), contentType: TYPES[f.split('.').pop()] }) : r.fulfill({ status: 404, body: '' });
	});
	const page = await ctx.newPage(), errors = [];
	page.on('pageerror', e => errors.push(e.message));
	await page.goto('http://game.test/hub'); await page.goto('http://game.test/3d/', { waitUntil: hold ? 'commit' : 'load' });
	if (hold) await page.waitForSelector('#loading');
	else if (!lose) { await page.waitForFunction(() => window.__game3d && !document.getElementById('loading'), null, { timeout: 30000 }); if (slow) await page.evaluate(() => { __game3d.view.scale = .3; __game3d.view.deep = 1; dispatchEvent(new Event('resize')); }); await page.waitForTimeout(200); }
	return { page, ctx, say, letGo, shot: n => page.screenshot({ path: `${OUT}${name}-${n}.png`, scale: 'css' }), end() { say(!errors.length, 'no errors', errors.join(' | ')); return ctx.close(); } };
}

async function inTheShop(name) { // wins stars, spends them, and wears what they bought
	const t = await open(name), { page, say, shot } = t, lap = name === 'shop-laptop', touch = lap ? null : await fingers(t), press = sel => lap ? page.locator(sel).first().click() : touch.tap(sel), purse = () => page.locator('#purse').textContent(), buy = () => page.locator('#sbuy').textContent();
	const tapGood = async id => { await press(`.good[data-i="${await page.evaluate(id => GEAR.GOODS.findIndex(g => g.id === id), id)}"]`); await frames(page); }, wears = i => page.evaluate(i => JSON.stringify(__game3d.view.outfit(i)), i);
	const fits = async (what, sels) => { const out = await page.evaluate(sels => sels.flatMap(s => [...document.querySelectorAll(s)].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1 || e.scrollWidth > e.clientWidth + 2); }).map(e => s + ' ' + e.textContent.slice(0, 20))), sels); say(!out.length, what + ' fits on the screen', out.slice(0, 4).join(' | ')); };
	say(await onTop(page, '#star') && !(await Promise.all(['#gear', '#fs', '#expert', '#keys', '#stamp', '.card[data-i="0"]', '.card[data-i="1"]'].map(q => overlap(page, '#star', q)))).some(Boolean), 'the shop button on the menu covers nothing');
	await press('.card[data-i="0"] [data-r="0"]'); if (lap) await page.keyboard.press('Enter'); await at(page, 'play'); await page.evaluate(() => { const S = __game3d.S; for (const q of S.stars) q.got = true; S.got = S.stars.length; }); await win(page); await shot('1-won-stars');
	say(/\+3 ★ for the star shop: you have 3/.test(await page.locator('#rstats').textContent()), 'a win says how many new stars there are to spend', await page.locator('#rstats').textContent());
	say((await page.locator('.choice').evaluateAll(q => q.filter(e => e.offsetWidth).map(e => e.textContent))).join() === 'Next room,Star shop,Play it again,Main menu', 'and offers the shop'); await fits('the win with four buttons', ['#rpicks .choice']); await hears(t, ['#rtitle', '#rstats', '#rpicks', '#fs'], '1-won-stars-narrator');
	await press('#rpicks .choice >> text=Star shop'); say(await at(page, 'shop') && await purse() === '★ 3', 'the shop opens with 3 stars to spend', await purse()); await page.evaluate(() => TESS.hush());
	say(await page.waitForFunction(() => { const q = [...document.querySelectorAll('.good img')]; return q.length === GEAR.GOODS.length && q.every(e => e.naturalWidth > 0) && new Set(q.map(e => e.src)).size === q.length; }, null, { timeout: 60000 }).then(() => true, () => false), 'each thing has its own picture');
	await fits('the shop', ['.good', '#sbuy', '#sback', '#purse', '#shead h2', '#swho i']); await shot('2-shop');
	await tapGood('crown'); say(await buy() === 'Crown: 17 more ★ needed', 'a thing that costs too much says how many more stars it takes', await buy()); await press('#sbuy'); await frames(page); say(await purse() === '★ 3' && await wears(0) === '{}', 'and cannot be bought'); await fits('its longest words', ['#sbuy']); await hears(t, ['#shop'], '2-shop-narrator'); say(!await page.locator('#stamp').isVisible(), 'the pushed time is out of the way');
	await tapGood('party'); say(await buy() === 'Party hat: buy for ★ 3', 'picking a thing offers to buy it', await buy()); await press('#sbuy'); await frames(page); await shot('3-bought');
	say(await purse() === '★ 0' && await wears(0) === '{"hat":"party"}' && await buy() === 'Party hat: take off', 'buying it pays for it and puts it on', [await purse(), await wears(0), await buy()].join());
	await press('#sbuy'); await frames(page); say(await wears(0) === '{}' && await buy() === 'Party hat: put on' && await purse() === '★ 0', 'the same button takes it off'); await press('#sbuy'); await frames(page); say(await wears(0) === '{"hat":"party"}' && await purse() === '★ 0', 'and puts it back on for nothing');
	await press('#swho i[data-i="2"]'); await frames(page); say(await buy() === 'Party hat: put on' && await wears(2) === '{}', 'the other robots own it too, and wear their own things'); await press('#sbuy'); await frames(page); say(await wears(2) === '{"hat":"party"}' && await wears(1) === '{}', 'Red can wear it while Blue does not');
	await tapGood('fireworks'); say(await until(page, () => __game3d.S.players[2].out > 0), 'picking an explosion shows it'); await shot('4-boom'); say(await until(page, () => !__game3d.S.players[2].out), 'and the robot comes back');
	say(await page.locator('#sback').textContent() === 'Next room', 'after a win the way out goes to the next room'); await press('#sback'); say(await at(page, 'play') && await roomShown(page) === 'Room 2' + OF1, 'and it does');
	await page.evaluate(() => __game3d.load(0, 0)); await win(page); say(!/star shop/.test(await page.locator('#rstats').textContent()) && !/Star shop/.test(await page.locator('#rpicks').textContent()), 'the same room again gives no more stars to spend');
	await page.reload(); await page.waitForFunction(() => window.__game3d && !document.getElementById('loading'), null, { timeout: 30000 }); say(await wears(0) === '{"hat":"party"}' && await wears(2) === '{"hat":"party"}', 'the hats are still on the next time the game opens');
	await press('#star'); say(await at(page, 'shop') && await page.locator('#sback').textContent() === 'Main menu', 'the menu opens the shop too'); if (lap) await page.keyboard.press('Escape'); else await page.goBack(); say(await at(page, 'menu'), lap ? 'Esc leaves it' : 'the back button leaves it');
	if (lap) { // with keys, then with a controller
		await page.keyboard.press('KeyG'); say(await at(page, 'shop'), 'G opens it'); const picked = () => page.evaluate(() => +document.querySelector('.good.sel').dataset.i), first = await picked(), key = async k => { await page.keyboard.press(k); await frames(page); };
		await key('ArrowRight'); say(await picked() === (first + 1) % 25, 'the arrow keys go along the shelf'); await key('ArrowDown'); say(await picked() === (first + 6) % 25, 'and down a shelf'); const whom = () => page.evaluate(() => +document.querySelector('#swho .sel').dataset.i), was = await whom(); await key('KeyE'); say(await whom() === (was + 1) % 3, 'E goes to the next robot'); await key('KeyQ'); say(await whom() === was, 'Q goes back'); await key('Escape'); await at(page, 'menu');
		await page.evaluate(q => { window.pads = [q]; }, LOOKS_LIKE_A_PAD); await frames(page); const push = async b => { await page.evaluate(b => { pads[0].buttons[b] = { pressed: true, value: 1 }; }, b); await frames(page); await page.evaluate(b => { pads[0].buttons[b] = { pressed: false, value: 0 }; }, b); await frames(page); };
		await push(3); say(await at(page, 'shop'), 'Y opens it'); const from = await picked(); await push(15); say(await picked() === (from + 1) % 25, 'a controller goes along the shelf'); await push(5); say(await whom() === 1, 'RB goes to the next robot', String(await whom())); await push(4); await push(4); say(await whom() === 2, 'LB goes back');
		await tapGood('party'); await push(0); say(await wears(2) === '{}', 'A takes the hat off'); await push(1); say(await at(page, 'menu'), 'B leaves');
	}
	await t.end();
}

async function inABattle(name) { // Blue against Red: the menu, who does what with which button, the score, and the end
	const t = await open(name), { page, say, shot } = t, lap = name === 'battle-laptop', touch = lap ? null : await fingers(t);
	await page.evaluate(q => { window.LOOKS = q; const was = SND.play; window.heard = []; SND.play = e => { heard.push(e); return was(e); }; }, LOOKS_LIKE_A_PAD);
	const pads = async n => { await page.evaluate(n => { window.pads = Array.from({ length: n }, (_, i) => ({ ...structuredClone(LOOKS), index: i })); }, n); await frames(page); };
	const hold = async (i, b, on) => { await page.evaluate(([i, b, on]) => { pads[i].buttons[b] = { pressed: on, value: +on }; }, [i, b, on]); await frames(page); }, push = async (i, b) => { await hold(i, b, true); await hold(i, b, false); };
	const count = (t, i) => page.evaluate(([t, i]) => heard.filter(e => e.t === t && (i == null || e.i === i)).length, [t, i]), news = () => page.evaluate(() => ['h0', 'h1'].map(q => document.querySelector(`#${q} .news.on`)?.textContent || '').join('|')), tips = () => page.evaluate(() => ['h0', 'h1'].map(q => document.querySelector(`#${q} .tip.on`)?.textContent || '').join('|')), score = () => page.locator('#score').innerText().then(q => q.replace(/\s+/g, ' ').trim());
	const more = async (t, i, act) => { const n = await count(t, i); await act(); return page.waitForFunction(([t, i, n]) => heard.filter(e => e.t === t && e.i === i).length > n, [t, i, n], { timeout: 5000 }).then(() => true, () => false); };
	const fight = arena => page.evaluate(arena => { __game3d.load(2, arena); __game3d.S.duel.wait = 0; TESS.hush(); }, arena), face = () => page.evaluate(() => { // each looks down the hall at the other, from far enough that the zap can be seen
		const S = __game3d.S, [a, b] = S.players; a.p = [5, 1.8, 3]; b.p = [5, 1.8, 12]; for (const [p, q] of [[a, b], [b, a]]) { p.v = [0, 0, 0]; p.safe = p.cool = 0; const e = S.eyeState(p).p, d = q.p.map((x, k) => x - e[k]); p.yaw = Math.atan2(-d[0], -d[2]); p.pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])); } });
	const white = (i, nth = 0) => page.evaluate(([i, nth]) => { // turns to the first place where a portal fits, or to one far enough round from it to hold the second
		const S = __game3d.S, p = S.players[i], spots = []; for (let a = 0; a < 63; a++) { p.yaw = a / 10; p.pitch = .1; if (S.fits(p, p.keys[nth], S.aim(p)) && (!nth || S.aim(p).hit.p.some((x, k) => Math.abs(x - S.portals[p.keys[0]].c[k]) > 2.5))) return; } }, [i, nth]), portals = i => page.evaluate(i => { const S = __game3d.S; return S.players[i].keys.map(k => +!!S.portals[k]).join(''); }, i);

	const card = '.card[data-i="2"]', arena = n => `${card} [data-r="${n}"]`; await shot('1-menu');
	say(await page.locator(card).evaluate(e => { const b = e.getBoundingClientRect(); return b.width > 200 && b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight; }), 'the menu shows the battle card, all of it');
	for (const q of ['#gear', '#fs', '#stamp', '#star', '#expert', '#keys', '.card[data-i="0"]', '.card[data-i="1"]']) if (await overlap(page, card, q)) say(false, 'the battle card and ' + q + ' overlap');
	say((await page.locator(card + ' .rooms i').allTextContents()).join() === 'Hall of mirrors,Pool party,Moon base,Rabbit holes', 'it lists the four arenas'); say(await page.locator(card + ' .rooms i').evaluateAll(q => q.every(e => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1 && e.offsetHeight >= 38)), 'their names fit, and are big enough to tap');
	const start = async n => { if (lap) { await page.locator(arena(n)).click(); await page.keyboard.press('Enter'); } else await touch.tap(arena(n)); };
	await start(1); await frames(page); say(await page.evaluate(() => __game3d.screen === 'menu') && /Battle needs/.test(await page.locator('#menu').innerText()), 'with no controller it says a battle needs one');
	if (lap) { await pads(2); await page.locator('.card[data-i="0"] [data-r="0"]').click(); const chosen = () => page.evaluate(() => { const c = document.querySelector('.card.sel'); return c.dataset.i + ':' + c.querySelector('.pick').textContent; }); await push(0, 15); await push(0, 15); say(await chosen() === '2:Pool party', 'the controller goes from 1 Player to 2 Players to the battle', await chosen()); await push(0, 15); say(await chosen() === '2:Moon base', 'then along the arenas', await chosen()); await push(0, 14); await push(0, 0); } else { await pads(1); await start(1); }
	say(await at(page, 'play') && await page.evaluate(() => !!__game3d.S.duel && __game3d.frames().length === 2) && await roomShown(page) === 'Pool party', 'the arena opens, split in two', await roomShown(page));
	say(await until(page, () => /^[321]$/.test(document.querySelector('#h0 .big.on')?.textContent) && document.querySelector('#h1 .big.on')), 'it counts down in both halves'); say(await score() === '0 first to 5 0' && !await page.locator('#count').textContent(), 'the score starts at nothing each, and there are no stars to count', await score());
	say(await tips() === [lap ? 'triggers' : 'Zap buttons', 'triggers'].map(q => `Both ${q} zap, and make portals on light walls. First to 5 wins`).join('|'), 'each is told their own buttons', await tips());
	await page.waitForTimeout(250); for (const q of ['#where', '#tpause', '#h0 .tip', '#h1 .tip', '#stamp']) if (await overlap(page, '#score', q)) say(false, 'the score and ' + q + ' overlap'); for (const q of ['h0', 'h1']) if (await overlap(page, `#${q} .big`, `#${q} .tip`)) say(false, 'the countdown and the tip overlap'); await hears(t, ['#where', '#score', '#h0 .tip', '#h1 .tip', ...lap ? [] : name === 'battle-phone' ? ['#tone', '#ttwo', '#tjump', '#stick'] : ['#tone', '#ttwo', '#tjump']], '2-countdown');
	const early = await count('pew'); await push(lap ? 1 : 0, 7); say(await page.evaluate(() => __game3d.S.duel.wait > 0) ? await count('pew') === early : true, 'nobody can zap before Go'); say(await until(page, () => document.querySelector('#h0 .big').textContent === 'Go!' && __game3d.S.duel.wait <= 0, 60000), 'then Go!'); // a slow computer counts slowly
	if (!lap) { const all = ['#tjump', '#tone', '#ttwo', '#tduck', '#tgrab', '#tpause', '#stick']; for (const [i, a] of all.entries()) { const b = await page.locator(a).boundingBox(), w = page.viewportSize(); if (!b && a === '#tgrab') continue; /* no box here */ if (!(b && b.x >= 0 && b.y >= 0 && b.x + b.width <= w.width && b.y + b.height <= w.height)) say(false, a + ' is off the screen'); for (const c of all.slice(i + 1)) if (await overlap(page, a, c, true)) say(false, a + ' and ' + c + ' overlap'); } }

	const red = lap ? 1 : 0; await fight(0); await face(); // red's controller is the only one when Blue plays on the glass
	if (lap) { say(await more('pew', 0, () => push(0, 7)), 'Blue zaps with the right trigger'); await fight(0); await face(); say(await more('pew', 0, () => push(0, 6)), 'or the left one'); }
	else { say(await page.locator('#tone').textContent() + await page.locator('#ttwo').textContent() === 'ZapZap', 'both portal buttons say Zap'); say(await more('pew', 0, () => touch.tap('#ttwo')), 'and Blue taps one to zap'); await fight(0); await face(); say(await more('pew', 0, () => touch.tap('#tone')), 'or the other'); }
	say(await until(page, () => __game3d.S.duel.score.join() === '1,0') && await news() === 'You zapped Red!|Blue zapped you!', 'the zap crosses the hall, Red blows up, and both are told', await news()); await page.waitForTimeout(150); await shot('3-hit'); say(await score() === '1 first to 5 0', 'and Blue has a point', await score());
	say(await until(page, () => TESS.now?.kind === 'point' || /./.test(document.querySelector('#talk.on')?.textContent || '')), 'Tess has something to say about it');
	say(await until(page, () => !__game3d.S.players[1].out && __game3d.S.players[1].safe > 0) && await page.locator('#h1.safe').count() === 1, 'Red comes back with a shield'); await shot('4-back'); say(await until(page, () => !(__game3d.S.players[1].safe > 0)), 'which wears off');
	await face(); say(await more('pew', 1, () => push(red, 7)) && await until(page, () => __game3d.S.duel.score.join() === '1,1') && await news() === 'Red zapped you!|You zapped Blue!', 'Red can do the same back', await news()); await until(page, () => !__game3d.S.players[0].out && !(__game3d.S.players[0].safe > 0));
	await fight(0); await white(1); await push(red, 6); await until(page, () => __game3d.S.portals[__game3d.S.players[1].keys[0]]); say(await portals(1) === '10', 'a zap from the left trigger opens a portal on a light wall', await portals(1)); await white(1, 1); await until(page, () => !__game3d.S.players[1].cool); await push(red, 7); await until(page, () => __game3d.S.portals[__game3d.S.players[1].keys[1]]); say(await portals(1) === '11', 'and one from the right trigger the other', await portals(1)); await shot('3-portals'); say(await more('pew', 1, () => push(red, 4)), 'LB zaps too');
	const many = await count('pew', 1); await hold(red, 7, true); say(await page.waitForFunction(n => heard.filter(e => e.t === 'pew' && e.i === 1).length >= n + 3, many, { timeout: 8000 }).then(() => true, () => false), 'holding a trigger keeps zapping'); await hold(red, 7, false);
	if (!lap) { await fight(0); await white(0); await touch.tap('#tone'); await until(page, () => __game3d.S.portals[__game3d.S.players[0].keys[0]]); say(await portals(0) === '10', 'a zap from the dark blue button opens a portal for Blue', await portals(0)); }
	else { // one controller: Blue plays with the keyboard and mouse
		await fight(0); await pads(1); await at(page, 'pause'); await page.evaluate(() => { window.pads[0].index = 0; }); await page.keyboard.press('Escape'); await at(page, 'play'); await fight(0); await white(0); await page.keyboard.press('KeyX'); await until(page, () => __game3d.S.portals[__game3d.S.players[0].keys[1]]); say(await portals(0) === '01', 'with the keyboard, a zap with X opens a portal', await portals(0)); await fight(0);
		await page.evaluate(() => { const c = document.getElementById('c'); Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => c }); }); await page.mouse.move(300, 450); // a test browser cannot catch the mouse, so say it is caught
		say(await until(page, () => /^Both mouse buttons zap/.test(document.querySelector('#h0 .tip.on')?.textContent)), 'the tip names the mouse buttons', await tips()); const right = async () => { await page.mouse.down({ button: 'right' }); await frames(page); await page.mouse.up({ button: 'right' }); await frames(page); };
		await white(0); await right(); say(await until(page, () => __game3d.S.portals[__game3d.S.players[0].keys[1]]) && await portals(0) === '01', 'right click zaps, and opens the light blue portal', await portals(0));
		const n = await count('pew', 0); await page.mouse.down(); say(await page.waitForFunction(n => heard.filter(e => e.t === 'pew' && e.i === 0).length >= n + 2, n, { timeout: 8000 }).then(() => true, () => false), 'holding left click keeps zapping'); await page.mouse.up(); await frames(page); await page.evaluate(() => { delete document.pointerLockElement; }); /* back to the truth, so the game lets go of a mouse it did catch */ await pads(2);
	}
	await fight(3); await toBox(page); if (lap) await push(0, 2); else await touch.tap('#tgrab'); say(await until(page, () => !!__game3d.S.players[0].hold), 'Blue picks up a box'); if (!lap) say(await until(page, () => document.getElementById('tone').textContent === 'Throw'), 'then Zap says Throw'); if (lap) await push(0, 7); else await touch.tap('#tone'); say(await until(page, () => !__game3d.S.players[0].hold), 'and the zap button throws it');
	await page.evaluate(() => { __game3d.S.players[0].p = [...__game3d.S.players[1].p]; }); if (!lap) await touch.tap('#tpause'); else await page.keyboard.press('Escape'); await at(page, 'pause'); const list = await page.locator('#plist').innerText(); say(/Start the battle over/.test(list) && !/Expert mode/.test(list), 'the pause screen offers to start the battle over, and no Sweeper'); await shot('5-paused'); if (lap) await page.keyboard.press('Escape'); else await page.goBack(); await at(page, 'play');

	await page.evaluate(() => { __game3d.set.expert = true; }); await fight(0); say(await page.evaluate(() => !__game3d.S.sweeper), 'expert mode puts no Sweeper in a battle'); await page.evaluate(() => { __game3d.set.expert = false; __game3d.S.duel.score = [4, 4]; }); await face(); if (lap) await push(0, 7); else await touch.tap('#tone');
	say(await at(page, 'result') && await page.locator('#rtitle').textContent() === 'Blue wins!' && /^5 to 4\b[\s\S]*Battles won: Blue 1, Red 0/.test(await page.locator('#rstats').innerText()), 'the fifth point wins, and the screen says who', await page.locator('#rstats').innerText()); await until(page, () => __game3d.S.winT > 3.3);
	const picks = () => page.locator('#rpicks .choice').evaluateAll(q => q.filter(e => e.offsetWidth).map(e => e.textContent).join()); say(await picks() === 'Rematch,Next arena,Main menu', 'then a rematch, the next arena or the menu', await picks()); await shot('6-won'); await hears(t, ['#rtitle', '#rstats', '#rpicks', '#fs'], '6-won-narrator');
	const choose = async q => { if (lap) await page.locator('#rpicks .choice >> text=' + q).click(); else await touch.tap('#rpicks .choice >> text=' + q); }; await choose('Rematch'); say(await at(page, 'play') && await roomShown(page) === 'Hall of mirrors' && await score() === '0 first to 5 0', 'Rematch starts the same arena again', await roomShown(page));
	await page.evaluate(() => { __game3d.S.duel.wait = 0; __game3d.S.duel.score = [2, 4]; }); await face(); await push(red, 7); await at(page, 'result'); say(await page.locator('#rtitle').textContent() === 'Red wins!' && /5 to 2[\s\S]*Blue 1, Red 1/.test(await page.locator('#rstats').innerText()), 'Red can win too, and the tally counts both', await page.locator('#rstats').innerText()); await until(page, () => __game3d.S.winT > 3.3); await choose('Next arena'); say(await at(page, 'play') && await roomShown(page) === 'Pool party', 'Next arena goes on', await roomShown(page));
	await page.evaluate(() => { __game3d.load(2, 4); }); say(await roomShown(page).then(() => frames(page)).then(() => roomShown(page)) === 'Hall of mirrors', 'after the last arena comes the first');
	await t.end();
}

async function fingers({ page, ctx }) { // real touches, one finger at a time
	const cdp = await ctx.newCDPSession(page), send = (type, ...points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
	const middle = async sel => { const b = await page.locator(sel).first().boundingBox({ timeout: 3000 }); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
	const press = async sel => { await send('touchStart', await middle(sel)); await frames(page); await send('touchEnd'); };
	return { press, tap: press, async drag(x, y, dx, dy, holdFor) { await send('touchStart', { x, y }); for (let i = 1; i <= 8; i++) { await send('touchMove', { x: x + dx * i / 8, y: y + dy * i / 8 }); await page.waitForTimeout(16); } await page.waitForTimeout(holdFor); await send('touchEnd'); } };
}

function clear(page) { return page.evaluate(() => { const at = e => e.getBoundingClientRect(), p = at(document.getElementById('expert')); return p.left >= 0 && p.right <= innerWidth && [...document.querySelectorAll('h1, .card, #keys, #gear, #fs, #stamp')].every(e => { const r = document.createRange(); r.selectNodeContents(e); const q = e.matches('h1') ? r.getBoundingClientRect() : at(e); return !q.width || !(p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom); }); }); }
function tipSays(page, words) { return page.waitForFunction(w => document.querySelector('#h0 .tip.on')?.textContent.startsWith(w), words, { timeout: 15000 }).then(() => true, () => false); }
function until(page, f, timeout = 15000) { return page.waitForFunction(f, null, { timeout }).then(() => true, () => false); }
function at(page, screen) { return page.waitForFunction(q => __game3d.screen === q, screen, { timeout: 15000 }).then(() => true, () => false); }
function robot(page, i = 0) { return page.evaluate(i => { const p = __game3d.S.players[i]; return { x: p.p[0], z: p.p[2], yaw: p.yaw }; }, i); }
function onTop(page, sel) { return page.locator(sel).evaluate(e => { const b = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)); }); } // visible, with nothing over it
function frames(page) { return page.evaluate(() => new Promise(r => { let n = 4; const f = () => n-- ? requestAnimationFrame(f) : r(); f(); })); } // long enough for the game to read a button, however slowly it draws
function sameSize(page) { return page.locator('.card:not(.wide) .rooms i').evaluateAll(q => new Set(q.map(e => { const b = e.getBoundingClientRect(); return Math.round(b.width) + 'x' + Math.round(b.height); })).size === 1); }
function roomShown(page) { return page.locator('#where').textContent(); }
function aim(page, x, y, z) { return page.evaluate(([x, y, z]) => { const S = __game3d.S, p = S.players[0], e = S.eyeState(p).p, d = [x - e[0], y - e[1], z - e[2]]; p.yaw = Math.atan2(-d[0], -d[2]); p.pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])); }, [x, y, z]); }
async function toBox(page) { // puts player 1 next to the box, looking at it
	await page.evaluate(() => { const S = __game3d.S, p = S.players[0], b = S.boxes[0].p; for (const [x, z] of [[1.1, 0], [0, 1.1], [-1.1, 0], [0, -1.1]]) { p.p = [b[0] + x, b[1] + .4, b[2] + z]; p.v = [0, 0, 0]; const e = S.eyeState(p).p, d = [b[0] - e[0], b[1] - e[1], b[2] - e[2]]; p.yaw = Math.atan2(-d[0], -d[2]); p.pitch = Math.atan2(d[1], Math.hypot(d[0], d[2])); if (S.near(p) === S.boxes[0]) return; } });
}
async function hears({ page, say, shot }, clear, name) { // her longest line, in this place
	await page.evaluate(() => { TESS.hush(); const q = Object.values(LINES).flat().sort((a, b) => b.length - a.length)[0], was = LINES.end; LINES.end = [q]; TESS.say('end', true); LINES.end = was; });
	say(await until(page, () => document.getElementById('talk').classList.contains('on')), 'the narrator\'s words show'); await page.waitForTimeout(250);
	say(await page.locator('#talk').evaluate(e => { const b = e.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight; }), 'they are all on the screen');
	for (const q of clear) say(!await overlap(page, '#talk', q), 'they do not cover ' + q); await shot(name); await page.evaluate(() => TESS.hush());
}
async function win(page) { // puts each robot on its exit
	await page.evaluate(() => { const S = __game3d.S; S.players.forEach((p, i) => { const e = S.R.exits.find(q => q.who === i) || S.R.exits[0]; p.p = [e.p[0], e.p[1] + .8, e.p[2]]; p.v = [0, 0, 0]; }); });
	await at(page, 'result'); await page.waitForFunction(() => __game3d.S.winT > 1.6);
}
function overlap(page, a, b, round = false) {
	return page.evaluate(([a, b, round]) => {
		const [p, q] = [a, b].map(s => document.querySelector(s).getBoundingClientRect()); if (!p.width || !q.width) return false;
		if (round && b !== '#stamp') return Math.hypot(p.x + p.width / 2 - q.x - q.width / 2, p.y + p.height / 2 - q.y - q.height / 2) < (Math.min(p.width, p.height) + Math.min(q.width, q.height)) / 2;
		return p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom;
	}, [a, b, round]);
}
