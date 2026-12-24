<!-- GENERATED FILE - do not edit. -->
<!-- Source: agent-instructions/projects/portal-bots.md in main-configuration -->
<!-- Regenerate: npm run push:instructions -->
<!-- content-hash: 4b2205f446cf5ae439795ed5fb89893f4bf1b9896cd85e66462f65c5ae40b6aa -->

# Agent instructions

Guidance for agents working in this repo (Portal Bots, two browser games on
GitHub: the 2D game in `index.html` and the 3D game in `3d/`, published to
GitHub Pages by `.github/workflows/pages.yml` on each push to `main` and
linked from games.arknote.app through the `games-hub` repo). Only Christian
works in it. README.md says what each file holds and lists the controls.

## Product brief

A puzzle game Christian plays with his son. A robot shoots two linked portals
and walks in one to come out of the other. The 2D game is seen from the side;
the 3D game is first person, with a split screen for two players. Each has
rooms for 1 Player and its own rooms for 2 Players. The two games share no
code, and a change to one leaves the other alone. Rooms, characters and
gadgets are original, never copied from Portal.

The 2D game's saved-game keys start with `doorbot-`, its old name, so players
keep their progress: don't rename them.

## App profile

Christian's answers, 12-24-2026: 1B 2C 3B 4B 5B 6B 7C 8B. He and his family
play it, on a laptop with game controllers and on a phone held sideways; it
runs on the internet with nothing real at stake. He wants each finished change
pushed straight to `main`, with no screen check first. When an answer changes,
run the `app-profile` skill again.

<!-- BEGIN partial: web-building-principles -->

# Web-building principles

Christian's rules for every app built around screens a person uses, whoever
uses it and wherever it runs. Follow them unprompted when you build or change
a screen, and check each one when you audit one. A correction he makes that
would hold in another app belongs in this list, or in the partial for the
feature it needs, such as payments or notifications.

## How we work

- **Start from use cases.** Before a new app or a big feature, write what it
  does, who uses it and its main flows, and split the work into phases he can
  use as each one lands.
- **Mock up before you build what he will see.** For a new app, draw each
  use case's flow as a diagram with a rough mock-up of each screen in it,
  such as "check out" as cart, address, then confirmation, and mock up one
  screen in two or three styles; build nothing until he has critiqued every
  flow and picked a style. For a new screen, or a new look for one, show him
  a mock-up, or two or three when the look is open, and build what he
  picks. A fix to how something already works needs none.
- **Ask before a big build.** Read what you can first, then ask him three to
  five questions, none you could look up.
- **Say how you will prove it works before you build**, not only after.
- **Act on what you're sure of.** Make an improvement you are at least 7/10
  sure of and tell him; propose one you are less sure of.
- **Finish what he approved.** Build every phase of an approved plan without
  stopping to check in between. He would rather review three finished phases
  than one half-finished screen.
- **He often reviews from his phone**, whatever the app runs on. Send
  screenshots and mock-ups, diagrams included, as images or an artifact he
  can open there, never only as a chat widget, which his phone doesn't show,
  and propose a to-do
  app task for any step that needs his computer.
- **Keep what's left in his task list.** Propose each thing that must happen
  before release as a to-do app task, not a line in chat.
- **Do setup for him.** Do console settings, account configuration and
  hosting yourself, in his browser when no command reaches them. Stop and
  ask him for passwords, payments, security settings and any change to a live
  copy that holds real data or money.
- **Keep sound off while you work.** Mute any music or sound effects in the
  browser you drive to test an app, since Christian hears them on his
  computer.
- **Tell him before anything costs money.** Name the price, set a hard
  spending limit, and prefer a free tier or a subscription he already pays
  for to a paid API.

## Every screen

- **One clear next action.** Each screen or card shows the one thing to do
  now: make it the one filled button and any other action an outline button
  or a plain link. Aim for one filled button in view at a time. Two is fine
  when one is a card's own action and the other is a pinned bar; three in
  view at once is never fine. Buttons in a row are the same size. A secondary
  action offered everywhere, such as Help, is one floating control, not a
  button on every card and page.
- **What waits on the person is in one place.** When something needs their
  answer or action, whatever the cause, it shows in one small "Needs you"
  area at the top, led by the single thing to do next, and leaves it once it
  no longer needs them. Nothing waiting on someone else is ever the next
  thing: an order stuck on a failed payment shows there, and one waiting on
  the courier doesn't.
- **Show only what applies now.** Hide what doesn't fit the current state or
  what the person hasn't reached yet, but keep it reachable: no "Refund"
  button on an unpaid order, and no list of every setting before they pick
  what to set up. A section people rarely need, such as switching plans,
  starts collapsed. A check that ran and found nothing still shows, as one
  line that needs nothing from the person: "Bank charges: nothing new since
  yesterday".
- **Most important first.** What happened outranks who did it, labels sit
  above values, and answers read as words: "Wants delivery", not
  "Pickup: No".
- **Count the taps on common flows** and remove them: if marking a task done
  takes three taps, make it one.
- **Fewer buttons, less text, each thing said once.** Cut a line or button
  this screen doesn't need, and cut a long page rather than make it scroll.
  Show each fact or notice once, at the step where it matters: a delivery
  fee at checkout, not on every step. Leave no large empty space: close up a
  tall gap above a short card, and give a half-empty sidebar something
  useful to hold.
- **Don't hand anyone a step the app can do.** When the app or an agent can
  do a step or tell that it's done, it does so and marks it done, rather than
  leaving a box to tick or a button to press: a "Back up photos" item ticks
  itself once the backup has run.
- **Every mark says what it means.** A colour, outline, badge or status word
  is either obvious to a newcomer or labelled in words, so no one has to ask
  what a yellow dot means.
- **A change shows the change.** A history entry, or a screen or message
  proposing a change, highlights what differs, old and new, such as "Size:
  M → **L**". A history calls an edit an edit rather than "Added", and an
  edit that changed nothing adds no entry.
- **Each item on a to-do or today list names an action and where to take
  it**: "Approve the quote in the Builders tab", not "Quote ready".
- **Words match the moment.** A title names the screen it is on, and a
  first-time user isn't greeted with "Welcome back".
- **Numbers a person acts on go in charts**, most important first. Cut the
  ones he says he doesn't care about.
- **Links read as links.** A web address shows as short tappable text,
  never a raw address or markdown, and an item whose details live elsewhere,
  such as an event or an order, links to them. A link to another site opens
  in a new tab, so the app stays where the person left it.
- **Back steps out one level.** The phone's back button, and Escape on a
  keyboard, leave what the person last went into: a task back to its list, a
  form's step back to the step before, search back to the page it was opened
  from. They never jump to an unrelated page seen earlier.
- **One sheet at a time.** A sheet or dialog never opens another on top of
  itself: put the second choice inside the first, such as a date field in
  place of a "Pick another day" button.

## Speed and feedback

- **A tap shows something at once.** Every button looks pressed the moment
  it is touched, and anything that waits on the network shows progress right
  away: a progress bar for a page change, a spinner on the button for an
  action, and a "Loading…" message once it takes more than a second. A failed
  load says so and offers "Try again".
- **A button press answers within about a second.** When one can't, find why,
  such as a cold start or requests sent one after another instead of
  together, and tell Christian.
- **Switch at once, then update.** Show the data you have, mark it as
  updating, then replace it. Correct data beats saved data.
- **The screen is always true.** After any action, and whenever the data
  changes underneath it, such as an agent or a background job updating it,
  the screen shows the change within about a second, with no refresh.
- **Nothing moves under the person.** Content, controls and the scroll
  position stay put while something near them changes, such as a "Saved"
  notice, which floats over the page instead of pushing it down.
- **A change the app can reverse offers Undo.** Ticking, moving or deleting
  an item shows a toast with Undo for a few seconds.

## Forms and input

- **A form can't hold an invalid state.** When you add or change a form, list
  the combinations of its fields that make no sense and make each one
  impossible to enter, not just refused on submit. Limit the inputs (`min`,
  `max`, disabled choices), and when one field changes, set any field it made
  invalid to the nearest valid value or clear it. For example, picking a
  start date of May 10 sets the end date's `min` to May 10, and an end date
  already set to May 5 becomes May 10. Keep the server's refusal as the
  backstop, and where the form and server can share code, have both use one
  function per rule. This is about what a person can enter, not guards inside
  code.
- **Default to the common case, and pre-fill what you can work out.** Most
  trips are one day, so the end date starts equal to the start date. Let the
  person change it, and never suggest something impossible, such as a time
  that has passed.
- **Every question can be answered at first read.** Name what it asks about
  rather than pointing back ("Will the ceremony and the reception happen at
  the same time?", not "Will any of those happen at the same time?"), use
  plain words instead of a field's or a note's jargon, and ask only what the
  person can answer on the spot.
- **Ask a question at the step that needs its answer.** Ask for a delivery
  address at checkout, not while the person is still choosing what to buy.
- **Required means required.** Mark a field optional only when it truly is.
- **A long form saves as it is filled**, debounced, so leaving and coming
  back restores a half-finished form, and it tells the person "Your progress
  is saved." Opening it again, from a link or in a second tab, continues it
  rather than starting over.
- **A new step starts at its top.** When a step, page or result replaces what
  was on screen without a page load, scroll to the top of the new content and
  move focus to its heading. Show which step of how many.

## Look and feel

- **Use an established component library and design system**, such as
  Material, rather than hand-built components.
- **Use the design system's named colour roles, never raw colours**:
  `primary` or `surface`, not `#1a73e8`, so a new brand or a dark mode is one
  file's change.
- **Follow the device's light or dark setting**, with an override in the
  app's settings.
- **One capitalization style for titles.** Match a new heading or button to
  the app's others: not "Choose a plan" among "Pick Your Size" and "Check
  Out".
- **Draw the eye to one thing at a time.** What needs the person stands out,
  and what needs nothing from them recedes, such as finished orders tinted
  and set apart.
- **The same thing looks and works the same everywhere.** A kind of item
  keeps one colour on every screen, its own edit page and search results
  included, and a control or indicator, such as a picker or a loading
  animation, is one shared component wherever it appears, grouping its
  choices the same way.

## How it's built

- **Facts live in one config.** Prices, limits, hours, settings and fixed
  wording are read from one place by every screen, with a test that fails
  when a copy appears elsewhere.
- **The app refuses invalid states itself**, from one source of truth for
  each piece of data. A health check is the backup, not the plan.
- **Don't build for what hasn't happened.** Handle a rare case with a notice
  and a manual fix, and drop options that add complexity.
- **One way to do a thing**: no two screens or code paths for the same job.
- **Every automatic step can also be done or undone by hand.**
- **Failures are loud.** A broken background job or outside service shows on
  his home screen, and logs are readable from a terminal.
- **Record what he'll want to learn from**, such as how long his own tasks
  take.
- **Schedule one job for when it's needed** rather than checking all day: to
  act when a timer ends, schedule a job for that time instead of looking
  every minute.
- **Give him a way to clear test data** so he can practise.

## Tests

- **Every edge case you name gets a test**, and a list of edge cases names
  the test that covers each.
- **Browser tests walk the main flows end to end.**
- **Time-based behaviour gets a fast test with a fake clock**, not one that
  waits.
- **Tests clean up after themselves.** Nothing they create reaches his inbox,
  calendar, phone or the screens he uses.
- **When a bug gets past the tests, tell him why** and add the test that
  would have caught it.
- **Send him screenshots of each change he can see**, at each width the app
  is used at: phone, desktop or both. Save them with the repo's Playwright script
  `test:gallery`, adding one if it has none (it runs outside the sandbox), and
  show each one in the chat as an image, with its path.
- **Turn a repeated rule into a check.** A test that fails when a component
  uses a raw colour beats a rule someone must remember.
- **Audit by using the flow, not by reading its code**, and do it unasked
  after each phase lands. Walk every flow as a person would, with wrong input too, at
  each width the app is used at, look at where the page lands after
  each press, and fix what is confusing, slow or dead.

<!-- END partial: web-building-principles -->

<!-- BEGIN partial: game-instructions -->

## A game to beat

This is a game a player tries to beat, with levels, waves or a score.

- **It keeps getting harder, in new ways.** Each level or wave is harder than
  the last by a step the player feels, and asks for something new, such as a
  new enemy, a new move or a mix of earlier ones, rather than more of the
  same: after a few waves of walkers, add one that must be hit twice.
- **Prove each challenge is beatable, and only as intended.** Play it, or
  script a play-through, before you ship it. Never ask for faster input than
  a person can give, and close the shortcuts a player would try, such as
  pressing every button at once.

<!-- END partial: game-instructions -->

<!-- BEGIN partial: other-people-app-instructions -->

## Other people use it

People other than Christian use this app, such as customers, family or
players.

### Wording they read

- **Plain words for someone who doesn't know the field**, with exact details
  behind a button for those who want them. Simple must still be accurate:
  "Enough paint for one bedroom", with "3.8 litres, eggshell finish" behind
  "See details".
- **Explain a term a person may not know** with an info button beside the
  choice, saying what it is and what it is good for.
- **Say why, not only what.** Not "We emailed your link", but what the email
  holds and why: "We emailed you a link back to this form, so you can finish
  it later."
- **They see an error only when they must.** Recover quietly where you can,
  such as by retrying a request, and show nothing for an error they can't
  act on, such as one inside an analytics script. When something they did
  failed and a retry didn't fix it, say so softly, not in a large way:
  "Something went wrong. Try again.", not the technical reason staff see.
  On their screens this replaces the front-end rule's toast for every
  error.

### Their side and his

- **Write personas from his real users**, weighted by how common each is,
  and walk every flow as each one before proposing a change.
- **Let him see what they see** without it counting as their visit.
- **When he does their steps for them, he uses their flow**, not a second
  form.
- **Each person signs in as themselves, by invitation only**, when the app
  has sign-in, so its history says who did what. Public pages have no admin
  powers.
- **One floating "Ask a question" control**, not a question box on every
  page. A question reaches him with their details and a link to answer it.
- **A button that reaches them asks first.** One that emails a person or
  changes their order asks "Are you sure?" and says what they will get, and
  one that forces a change on them says so and points to the gentler
  option, such as "Suggest a new time".
- **A test checks both sides agree** at each step: when they cancel an order,
  his list shows it cancelled.
- **Record how far people get** and what they asked for that the app
  couldn't do.

<!-- END partial: other-people-app-instructions -->

<!-- BEGIN partial: phone-app-instructions -->

## Phone screens

People use this app on a phone. Design every screen at phone width first, so
it works with one thumb on a narrow screen, and check every change at phone
width: no sideways scroll, no stretched icons and no word split mid-word.
Buttons that stack share one width, and a bar pinned to the bottom counts as
a button in view. Christian's phone is a Google Pixel running Brave, so phone
browser tests and screenshots include a Pixel emulated in Chromium with
touch on, and a test fails when a bar pinned to the screen's edge, such as
the bottom tabs, scrolls out of view.

<!-- END partial: phone-app-instructions -->

<!-- BEGIN partial: desktop-app-instructions -->

## Desktop screens

People use this app on a desktop or laptop. Use the width of a wide window,
with panels side by side, rather than one phone-width column stretched across
it, and check every change at laptop width: no stretched icons or buttons,
and nothing cut off at the edge. Cap the width of text, cards and each
column so they stay easy to read, and let only a whole board, a table, a
chart or a game's play area span the window. When the app isn't also used on
a phone, don't build a phone layout; if someone asks for one, ask Christian
before adding it.

<!-- END partial: desktop-app-instructions -->

<!-- BEGIN partial: vibe-coded-application-instructions -->

# Vibe-coded applications

## Keep personal workflows portable

Design recurring workflows so Christian can switch between agents mid-task.
Keep the steps in shared skills and save reports, answers and progress in
files or apps either agent can use. A provider's scheduler can start the
skill. Reserve provider-specific artifacts for quick, nonessential work
or when a shared solution is impractical.

## Decide the code yourself

Christian steers these apps by what they do, not how they're built. Make every
implementation decision yourself (structure, refactors, naming, test shape,
which duplicate to migrate) and mention it in a line at most; never end a turn
on a code-level question. Ask him only about the product, meaning what the app
does and how it looks, sounds and feels to play or use, and about high-level
design such as a new screen or a change to how a feature works. Where a shared
rule says to let him decide a code-level choice, such as migrating
hand-written copies of a helper, decide it yourself here.

## Try it before you tell him

Before you tell Christian how to do something in the app, do it that way
yourself, so the steps you give him are ones you have seen work.

## Finish each change

Whenever you add or change something in this application, finish the logical
change before ending the turn, unless it waits on Christian's screen check:
run `jj fix`, then the required checks, push and verify any tracked files,
then always run this entire final sequence as one shell command joined with
`&&`:

```sh
jj describe -m "<specific description>" && jj new && jj b a && jj push
```

Describe what changed and why. Do not split the sequence into separate
commands, except in Claude Code: there run `jj push` alone right after the
rest, so it runs outside the sandbox.
Afterward, verify `jj st` shows the new working copy is empty.

Where jj isn't installed, as in a Claude Code cloud session, skip `jj fix`
and finish with git:
`git add -A && git commit -m "<specific description>" && git push origin HEAD:main`.
Push to `main`, as the jj sequence does, not only to the session's own
branch; if `main` moved, run `git pull --rebase origin main`, rerun the
checks and push again. A change waiting on Christian's screen check goes only
to the session's branch until he approves it.

## Product brief and app profile

A new app or tool's instructions get a "Product brief" and an "App profile"
that picks the partials it loads, such as `[[web-building-principles]]`, from
the `app-profile` skill: run it before the first build. Run it again for an
app when a change makes it deploy, take money, send messages or gain other
users.

<!-- BEGIN partial: go-to-choices -->

## Go-to choices

Christian's defaults for setting up a new app or tool:

- **Every app or tool:** TypeScript, Vitest for tests and Prettier for
  formatting, plus Playwright to drive any screens.
- **A website or app with screens, other than a video game:** Angular with
  Angular Material. A game picks what fits it.
- **Anything that runs on the internet:** Firebase for hosting, login and
  data, chosen for its free tier.

When you pick something else, say why in one line. Never move an existing app
to these unless he asks: a React app stays React.

Code another of his apps already has gets copied, unless the app's
instructions say where shared code lives. When the same piece is about to be
copied into a third app, tell him a shared library is now worth it.

<!-- END partial: go-to-choices -->
<!-- END partial: vibe-coded-application-instructions -->

<!-- BEGIN partial: deployed-app-instructions -->

## Show when it was pushed

Show when the running version was pushed, small, in the bottom-left corner of
every screen, in the device's time zone with seconds, such as "Updated Nov 21,
2026, 12:32:05 PM", so Christian can tell which update each device runs. Leave
it off screens a business's customers see, such as its marketing site; its
admin app keeps it. Have
the deploy job stamp it before any build step: overwrite a file the app reads
with the push time in ISO 8601, `$CI_PIPELINE_CREATED_AT` on GitLab, or
`date -u +%Y-%m-%dT%H:%M:%SZ` right after checkout on GitHub Actions. Commit
that file with no time
(`null`) and show "Not pushed" when it has none. If the app keeps an offline
cache, such as a service worker, add the stamp file to any list of files it
keeps. Have it fetch each file fresh first when online
(`fetch(url, { cache: 'no-cache' })`), using the saved copy only offline or
after a few seconds, and have a new worker take over at once (`skipWaiting`,
`clients.claim`) and reload the page when it does, unless that interrupts the
user. A cache that serves its saved copy first and refreshes in the background
leaves each device a launch behind every push. Add this to such an app the
next time you change it.

<!-- END partial: deployed-app-instructions -->

## Levels

- **Prove each level with its game's test** (below). Check that its intended
  solution wins, then try the usual shortcuts: a portal on an open ceiling,
  both players dropping at once, a box thrown at an enemy (2D), or skipping
  the block or button the level is about.
- **New levels combine mechanics.** After a level introduces a
  mechanic, the next ones combine it with earlier ones, such as a high jump
  into a floor portal or the infinite fall, and offer more portal surfaces
  than the answer needs, none of which wins on its own, so the answer isn't
  obvious. No level repeats another's trick: cut the weaker of two that do.
- **Level names and hints are off by default**, behind a setting on the main
  page that players turn on when stuck.

## This repo's checks

It has no build step. After a change, run both:

- `node test/play-rooms.js` plays each 2D room and prints its state without
  asserting; its header comment says which lines must show `win=true`.
- `node test/play-rooms-3d.js` plays each 3D room and fails when a room can't
  be finished or its puzzle can be skipped. Give each new 3D room a
  play-through and a `never` check for the shortcut it must not allow.

After a change to the 3D game's screens or controls, also run
`npm run test:gallery`, after `npm install` and, on a machine without
Playwright's Chromium, `npx playwright install chromium`. It plays the 3D
game with touches, keys and pretend controllers at Pixel and laptop sizes,
fails when a check fails, and saves screenshots in `gallery/`.

The publish workflow runs all three, but only the 3D tests fail the run, so a
2D room that stops winning still goes live: read the 2D output yourself.
