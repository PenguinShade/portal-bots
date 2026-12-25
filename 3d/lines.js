// What Tess says, by what just happened. She teases, and never anything that would really sting: the players are kids. Each line has a recording, voice/<kind>-<number>.mp3, so record a changed line again (tools/record-voice.mjs).
(function (root) {
'use strict';
const LINES = {
	hello: ["Hello, robots. I'm Tess. That's short for Testing, Evaluation and Sarcasm System."],
	back: ["Oh good, you're back. I told everybody you had quit.", "Welcome back. I kept your old scores. I laughed at them all night.", "It's you again. I'll go and find a mop."],
	start: ["New room, same robot. Let's keep our hopes low.", "I finished this room with my eyes closed. And I was unplugged.", "This room is easy. For a toaster.", "My grandmother solved this room. She's a calculator.", "I've seen your last score, so I brought a snack.", "Take your time. I'm only getting rusty.", "I believe in you. Ha ha! They told me to practice my jokes.", "Good luck. You'll need it, and I've hidden it.", "Nobody has ever gotten stuck in this room. So, no pressure.", "I made this room extra hard. You're welcome."],
	pair: ["Two robots, one brain. Please share it nicely.", "Talk to each other. One of you must know something.", "If this goes badly, blame the robot next to you.", "Teamwork makes the dream work. You two make me nervous.", "I asked for my two best robots. They were busy."],
	bear: ["I let the bear out. He has missed you.", "Expert mode? That's adorable. Go get them, bear."],
	bomb: ["Somebody left a bomb in this room. It was me.", "This room is a real blast. You'll get that joke in a minute.", "There's a bomb in here. I'm only telling you because I'm so nice."],
	fuse: ["Tick, tick, tick. That isn't my foot.", "The clock is running. You should try that too.", "The bomb is on. Now would be a great time to be clever."],
	ten: ["Ten seconds left. I'm not worried. I'm in a different room.", "Ten seconds. Should I get the broom?"],
	boom: ["Well, that's one way to redecorate.", "You had one job, and it had a clock on it.", "I found your antenna. It's on the roof.", "Boom is not the sound of winning."],
	splash: ["You're a robot. That was water. Do I need to draw you a picture?", "The way out is not at the bottom of the pool. I checked.", "Nice dive. The judges give it a two.", "Great. Now the whole lab smells like wet robot.", "I'd call you a submarine, but submarines do it on purpose."],
	zap: ["You just lost a fight with your own reflection.", "Good aim! Wrong robot.", "Mirrors, one. You, zero.", "You shot yourself with a mirror. That's almost a talent.", "You've gone to pieces. Take your time pulling yourself together."],
	friend: ["You blew up your friend. Teamwork score: minus one.", "That was your partner. Now it's a box of spare parts.", "Friendly fire! It's still fire.", "Somebody pick up those gears. I just mopped."],
	caught: ["That bear is as tall as my knee, and you lost.", "Beaten by a teddy bear. I'm writing that down.", "He only wanted a hug. A very pointy hug.", "Don't feel bad. The bear practices. You could try that."],
	miss: ["That wall said no. Walls are allowed to say no.", "You keep shooting that wall. What did it ever do to you?", "I've seen better aim from a garden hose.", "Portals don't stick there. But I do admire the hope."],
	stuck: ["Are you thinking, or did your battery die?", "I've watched paint dry faster. The paint was more fun, too.", "Would you like a hint? So would I.", "A snail came through here this morning. He's home already.", "Don't mind me. I'll just stand here and rust."],
	again: ["Starting over. The room liked you better the first time.", "From the top! Because the middle went so well.", "Take two. Or is it take twenty? I stopped counting."],
	fall: ["You found the floor. Excellent work.", "Gravity called. It says you're its favorite."],
	many: ["That's a lot of portals. Are you decorating?", "You know you don't get paid by the portal, right?"],
	star: ["A star! Don't let it go to your antenna.", "You got the star. Even a stopped clock is right twice a day."],
	first: ["Second place is first place for losers.", "One of you is home. The other one is why we have tests.", "Look who's waiting. And look who they're waiting for."],
	win: ["You did it. I'm as surprised as you are.", "Correct. I'll alert the newspapers.", "Not bad. Not good, but not bad.", "You passed. I'll have to make the next one harder.", "I'd clap for you, but my hands are expensive.", "Well done. I had to look up how to say that.", "You found the way out. The door was very proud of you.", "One more room done. My little finger did it faster."],
	pairwin: ["You both made it. One of you did most of the work, and you know who.", "Good teamwork. I've seen better from a pair of shoes.", "You're both home. I owe the bear five dollars."],
	slow: ["You finished! I had two birthdays while I waited.", "Slow and steady wins the race. You've got slow."],
	nostar: ["You forgot the star. It's crying. I hope you're happy.", "You left without the star. Bold. Wrong, but bold.", "There was a star in there. I'll let you think about that."],
	best: ["A new record! It was your own record, so the bar was low.", "Faster than last time. Were you asleep last time?"],
	end: ["That was the last room. I'm almost proud of you. Don't tell the bear."],
};
if (typeof module !== 'undefined') module.exports = LINES; else root.LINES = LINES;
})(this);
