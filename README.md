# Portal Bots

A kid-friendly 2D puzzle game. A robot shoots a blue portal and a red portal onto walls, floors and ceilings, and walks in one to come out of the other.

The whole game is `index.html`. Open it in a browser to play.

## Modes

The start menu offers **1 Player** (one robot shoots both portals, 27 rooms), **2 Players** (two robots, 60 rooms of their own) and **Playground** (two robots, three rooms full of toys, no puzzle). In 2 Players, each robot has its own pair of portals: player 1 has dark blue and light blue, player 2 has dark red and light red. Blue portals link only to blue, red only to red, but either robot may walk through any pair. Almost every room needs both players. Each room has a blue exit and a red exit, and each robot must stand on the exit of its own colour at the same time.

**Playground** has no exit and nothing to solve: Toy box, Bounce house and Water park. Both robots have their portals, and the rooms are full of boxes, balls, bounce pads, bubble streams and hoops.

- The **red button** drops a new toy from the yellow hatch in the ceiling. Past ten extra toys, the oldest one pops.
- The **yellow button** turns on moon time for 15 seconds: everything falls slowly and jumps go three times as high. Press it again to stop early.
- The **blue button** in Toy box opens the trapdoor under the ball closet.
- Anything that goes through a **hoop** scores a point, and the count shows at the top right.
- Light on a **light target** sets off confetti.
- A box or ball can press a button too.

Start the room over to tidy up. The numbers on the menu, or `[` and `]`, change playground.

The numbers under each mode on the start menu jump straight to that room: click or tap one, or press up or down to pick it and then start. Clicking the card itself carries on where you left off.

With two controllers, each player uses one. With one controller, the keyboard is player 1 and the controller is player 2.

Rooms 15 to 27 in 1 Player and the later 2 Players rooms add a few things. A bubble stream floats robots and boxes along it, goes through linked portals, and stops at glass; press jump to drop out. In 2 Players, a blue panel takes only player 1's portals and a red panel only player 2's. An orange gate is shut while its light target is lit. A gate never shuts on a robot or box standing in it. A robot or box moving fast passes through a bubble stream without being caught. A robot, box or ball that falls in water pops back to where it started.

1 Player rooms 20 to 27 and 2 Players rooms 21 to 30 add more:

- **Throwing.** While you carry something, the two portal buttons throw it the way you aim, so you can't make a portal with your hands full: set it down first. The box button sets it down just in front of you (or throws it if you are aiming up or down). Boxes bounce and slide.
- **Ball and hoop.** A ball in the hoop opens the yellow gates for good.
- **Watcher.** A purple robot that looks one way along the floor. If it sees you for about half a second, you pop back to your start. A box hides you. It bats away a box thrown at its front: knock it over with a box from behind or dropped on its head. Light in its eye dazzles it, and a dazzled watcher tips over if you bump it from behind.
- **Mirror box.** Sends light the way its arrow points, which is the way you last pushed while carrying it.
- **Light bridge.** A lamp shines a walkway that goes on through linked portals. Lying flat it is a floor you can jump up through; hold down and press jump to drop through it. Standing on end it is a wall.

2 Players rooms 31 to 60 add the parts below. Each one first gets an easy room of its own (the room number is in brackets). The rooms in between mix the new parts with everything above, and they get harder toward room 60.

- **Moon button** (31). A yellow button with a moon on it. While a robot or box is on it, everything falls slowly, so your friend can jump about three times as high. Step off and things fall as usual.
- **Dropped where you stood.** A robot the watcher sends home drops what it was carrying right where it stood.
- **Swap button** (34). A green button with two arrows. When a robot or box lands on it, the two robots trade places. Each keeps its own colour, portals and exit, and whatever it is carrying.
- **Exits in the air** (37). Some exits hang above the floor. You only have to be inside yours, not standing in it, at the same moment as your friend.
- **Clock button** (39). A button with a clock over it stays down for four seconds after you step off, ticking, and then its gate shuts.
- **Wind-up mouse** (42). A toy that walks until it bumps into something and then turns round. Pick it up and it walks the way you were facing when you set it down. It presses buttons, and the watcher cannot see past it.
- **Mouse hole** (42). A low arch in a wall. Only the wind-up mouse fits through.
- **Balloon** (45). It starts tied to a peg. Hold it and you fall slowly, far enough to drift across a wide gap. Let go and it floats straight up, through linked portals too. Stuck under a roof for four seconds it pops and a new one appears on the peg, unless it is holding a ceiling button up. Jump and grab the string to pull one down.
- **Ceiling button** (45). A button that hangs from a ceiling. Something has to push up on it: a balloon, or a robot's head in a low tunnel.

Room names and hints are hidden. The **Names and hints** switch at the top right of the start menu (or Y on a controller, T on the keyboard) turns them on if you get stuck.

When a room is finished it shows how many portals you placed and how long it took, and remembers your best.

To point something out to your partner, click a stick on the controller (V for player 1 or N for player 2 on the keyboard): a marker pulses where you are aiming.

## Controls

| Action | Controller | Keyboard (player 1) | Keyboard (player 2) | Phone (held sideways) |
| --- | --- | --- | --- | --- |
| Move | Left stick or d-pad | Arrow keys | J and L | Left and right arrows |
| Aim | Right stick, any direction | Up and down arrows, with left or right for a diagonal | I and K | Up and down arrows |
| Jump | A | Space | U | Jump |
| First portal (blue; dark in 2 Players), or throw what you carry | Left trigger, left bumper or X | Z | O | Blue button |
| Second portal (red; light in 2 Players), or throw what you carry | Right trigger, right bumper or B | X | P | Red button |
| Pick up or set down a box, ball or mirror | Y | C | H | Box |
| Start the room over | Start | R | R | Round arrow |
| Back to the menu | Back | Esc | Esc | |

Press M, or the Music button, to turn the music on or off. A browser only starts sound after a click or a key press, so a controller alone can't start it. The `[` and `]` keys skip back and forward a room.

## Portal Bots 3D

A first-person version with the same idea, in the `3d` folder. Open `3d/index.html` in a browser to play, or add `/3d/` to the address of the 2D game. The 2D game doesn't use anything in that folder.

There are 60 rooms for **1 Player** and 62 for **2 Players**, who share a split screen. Cream tiles take portals. Sky-blue and slate blocks don't. You can see and shoot through glass, and you can look through a portal before you walk in. Where a pool has an open side, a thin glass wall holds the water in; shots go through it, and a robot can hop over it. Speed going in is speed coming out, so a long fall into a floor portal throws you out of a wall. Water sends you back to where you started. A crouching robot bends its knees, is just under a block tall and walks at half speed. A box can stop a light, be thrown, or go through a portal. In the two rooms about light, dashed marks on the wall show where a portal catches the light and where it has to come out. A portal shot near a mark lands exactly on it. A mirror has a white frame. A portal shot bounces off it, so what you see in the mirror under the mark in the middle of the screen is what the shot will hit. A shot that comes back and hits a robot blows it up. Each room has three stars to find, and stars, portals placed and time are remembered.

| Action | Controller | Keyboard and mouse |
| --- | --- | --- |
| Move | Left stick or d-pad | W A S D |
| Look | Right stick | Mouse, or arrow keys |
| Jump | A | Space |
| First portal, or throw what you carry | Left trigger or bumper | Left click, or Z |
| Second portal, or throw what you carry | Right trigger or bumper | Right click, or X |
| Crouch | B, on and off | Hold C or Shift |
| Pick up or set down | X or Y | E |
| Point something out (an arrow shows a friend who looks away which way to turn) | Click a stick | V |
| Pause and settings | Start or Back | Esc, or P |
| Start the room over | In the pause menu | R |

With two controllers, each player uses one. With one controller, player 1 has the keyboard and mouse and player 2 the controller. 2 Players needs at least one controller. The pause menu sets each player's look speed and up-and-down direction, the split (side by side, or top and bottom), and swaps the controllers. The `[` and `]` keys skip back and forward a room, and M turns the music on or off.

The music is four songs of its own that take turns: one quiet and ambient with no beat, and three slow retro beats, with old-synthesizer sounds and worn, echoing drums. Music in Settings or the pause menu picks all songs, only the ambient one, only the beats, or off, and Music volume under it goes from 1 to 10. You hear your pick right there.

On a phone or tablet, touch controls come up by themselves. The left thumb moves: a stick appears where it lands. The right thumb drags to look, and has buttons for Jump, Crouch, blue, red and, in rooms with something to pick up, Box or Bomb. Tap blue or red to shoot, or hold it, drag to aim and let go. Tap a room number to start it; More and Back flip through the rooms, 20 at a time. It works best sideways. The phone's back button steps out one level: from a room to the pause menu, from Settings or a finished room to the main menu, and from the main menu out of the game. Using a controller with the phone hides the touch controls, and touching the screen brings them back. 2 Players still needs a controller: with one, player 1 has the touch screen.

In the first room of each game that needs a throw ("Good throw" for 1 Player, "Catch!" for 2 Players), picking up the box shows how to throw it, worded for that player's controller, mouse or phone, until they throw. A later room shows it only if nobody has thrown in one of these rooms on that device. Mark such a room `throws: true` in `3d/rooms.js`. Crouching is explained the same way in "Peek under" for 1 Player and "Duck!" for 2 Players, with `ducks: true`.

**Shooting a robot** blows it to pieces: gears, springs, a surprised head and all. That goes for your friend, and for you when your own shot comes back off a mirror. After two seconds it is put back together at its start, and the room stays as it was.

The rooms for **1 Player** come in eight chapters: portals, new tricks (mirrors, throwing and crouching), the bomb, the clock button, bubbles, the moon, the wind-up mouse and the watcher. On the menu, each chapter is a row. The first room of a chapter is easy and explains its new thing on screen until it has been used. The rest get harder and mix it with everything from the chapters before, and the last room of a chapter is its exam. The last two rooms use nearly everything.

- **Clock button**. Stays down for a few seconds after you step off, ticking. The lights round it go out one by one.
- **Bubbles**. A stream carries robots, boxes and mice along, and goes through portals. Push to the side or press jump to drop out.
- **Moon button**. While something holds it down, everything is light: a jump goes three times as high and as far.
- **Wind-up mouse** (only for 1 Player). Walks straight on, turns round at a wall, goes through portals, presses buttons and fits through mouse holes.
- **Watcher**. Blows you up if it sees you in its purple light for half a second. A box hides you, and so does a friend in front of you. A box at its back or a robot on its head knocks it over (first in "Stare-down"), and light in its eyes blinds it (first in "Lights out").

The rooms for **2 Players** come in six chapters: working together, the bomb, the clock button, bubbles, the moon and the watcher. On the menu, each chapter is a row. A chapter brings in one new thing, explains it in its first room, and then puts it together with everything from the chapters before, so the bomb and the crawl tunnels keep coming back to the end. In every room both robots do about as much of the tricky work, and the test counts it.

Mark a room that explains something `teach: 'clock'` (or another key of `TEACH` in `3d/game.js`; a key with a 2 after it, such as `watcher2`, is the wording for 2 Players).

**Bombs** tick from the third chapter on for 1 Player, and from the second for 2 Players. If the time runs out before everybody is home, a huge explosion ends the room and it starts over. What sets a bomb off depends on the room: it ticks from the start, or it starts when a button is pressed, when a light reaches its target, or when somebody first picks it up. The time left shows on the bomb and at the top of the screen, and turns red for the last 10 seconds. Pausing stops it. A bomb you can pick up works like a box: it holds down a button, stops a light and can be thrown. Dropping it is safe.

**Expert mode** puts the Sweeper in every room, with 1 or 2 players. It's Tess's cleaning robot, and it thinks you're trash. It sleeps for 3 seconds, then follows whoever it can reach, at a quarter of a robot's speed. It rolls, climbs walls, floats over water and uses your portals, and only shut gates stop it. It sweeps up portals too: both of a pair when it goes through them, and any single one it rolls over. The screen says so when expert mode starts, and tells you when it has swept up yours. It doesn't press buttons or block light, and you can jump over it. If it gets anyone, the whole room starts over. When it's close and you aren't looking at it, its face shows near the middle of the screen, on the side it's coming from (below the middle means behind you). Turn it on with the button on the main menu (X on a controller, B on the keyboard), in Settings, or in the pause menu.

**Tess** (Testing, Evaluation and Sarcasm System) is the robot who runs the tests. She talks while you play and teases you about what just happened: a missed shot, a swim, a bomb, a friend who got home first. Her words show at the bottom of the screen too, so the game works with the sound off. Each of her jokes about a moment comes up once before any comes back, even if you close the game in between. She never gives hints. Narrator in Settings or the pause menu turns her off.

**Battle** puts Blue against Red in one of four arenas: Hall of mirrors, Pool party, Moon base and Rabbit holes. The first to 5 points wins. You score by zapping the other robot, hitting it with a thrown box or landing on its head. If you fall in the water or your own zap comes back and hits you, the point goes to your friend. Both triggers zap (hold one to keep zapping), and so do left and right click and the two portal buttons on a phone. A zap that hits a light wall opens a portal there, dark for the left one and light for the right one, and anybody can go through a pair. Zaps bounce off mirrors, go through portals and glass, and fizzle on a dark wall. After each point the robot that blew up comes back out of sight, with a shield for a moment. The arenas are at the bottom of `3d/rooms.js`: draw one half of the floor and the other half is the same, turned round, so both robots get the same chances.

**The star shop** (Y on a controller, G on a keyboard, or the button on the menu) sells hats, faces, things for the back, and funnier explosions for the stars you have found. Each star counts once, and what you buy fits all three robots. Nothing in it changes how the game plays. To add something, see the top of `3d/gear.js`.

After a win you can go on to the next room, play the same one again (to get a missed star, say) or go to the main menu.

The two halves of the mark in the middle of the screen light up when that portal would fit where you aim.

| File | What it holds |
| --- | --- |
| `3d/sim.js` | The rules: movement, portals, boxes, light, mirrors, bombs, the Sweeper. No drawing, so the tests can run it |
| `3d/rooms.js` | The rooms |
| `3d/view.js` | The drawing |
| `3d/touch.js` | The touch controls for phones and tablets |
| `3d/game.js` | Menus, controllers, split screen, saved progress |
| `3d/gear.js` | The star shop: what each thing costs and how it is built |
| `3d/lines.js` | Everything Tess can say |
| `3d/narrator.js` | When she says it, and her words on the screen |
| `3d/voice/` | The recordings of her lines |
| `3d/sound.js` | Sound, and playing Tess's recordings |
| `3d/music.js` | The four songs |
| `3d/three.min.js` | The parts of [three.js](https://threejs.org) 0.188.0 the game uses, in one file (MIT license, in `3d/three.LICENSE`) |

## Test

`node test/play-rooms.js` plays each 2D room without a browser. `node test/play-rooms-3d.js` plays each 3D room for one, and `node test/coop-3d.js` each room for two, with and without the Sweeper. They check that walking, jumping and portals alone can't skip the puzzles. The second one also counts what each robot does and fails if one of them does more than 62% of it. Add a chapter's name (`together`, `bomb`, `clock`, `bubbles`, `moon` or `watcher`) or a room's to run only that: `node test/coop-3d.js bomb`. The rooms of a chapter are in `3d/rooms.js`, and the way to finish them is in `test/coop/`. The same goes for 1 Player: `node test/play-rooms-3d.js watcher` plays the newer rooms of a chapter, whose ways are in `test/solo/`. Without a name, it plays them all.

`npm run test:gallery` (run `npm install` once first) opens the 3D game in a browser at Pixel and laptop sizes and works its menus, touch controls and split screen with touches, keys and pretend controllers. It saves screenshots in `gallery/`. The publish workflow runs all of these, with the screens split over three machines to be done sooner, and a failure in any 3D test keeps the live game as it was.

`node test/voice-3d.js` checks that each of Tess's lines has a recording of the same words. After changing a line, record it again: the top of `tools/record-voice.mjs` says how. Her voice is [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0 license), a free voice maker, with a robot effect added. The publish workflow runs this check too.

`node test/gear-3d.js` checks that the star shop's prices fit the number of stars in the game. The publish workflow runs it.

`node test/battle-3d.js` checks the battle's rules and lets two simple robots fight in every arena, to see that neither side has it easier. The publish workflow runs it.

`npm run test:speed` times how long each 3D room and arena takes to draw at 4K on your graphics card, with portals open. A screen that shows 60 pictures a second leaves 16.7 ms for each.
