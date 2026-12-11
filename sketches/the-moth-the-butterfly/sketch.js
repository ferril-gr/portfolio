// Experimental Clock: a seeker crosses one day of NYC, London and Chennai
// while the butterflies flutter. Assets are exported at 2x.

const START_HOUR = 8;                // the timeline opens at 8am NYC
const FROM = [8.4, 165.0];           // seeker top-left at the start of the day: tip on the 8am tick
const TO   = [560.0, 163.4];         // ...and at the end of it
const SEEKER_H = 239;                // spans the paper strip, top edge to bottom
const SEEKER_ALPHA = 0.63 * 255;     // 63% opacity

let img = {};

async function setup() {
	createCanvas(600, 600);
	img.bg = await loadImage('background.png');
	img.flutter = [await loadImage('flutter_1.png'), await loadImage('flutter_2.png')];
	img.seeker = await loadImage('seeker.png');
}

function draw() {
	flutter();
	seeker();
}

function flutter() {
	blendMode(BLEND);
	image(img.bg, 0, 0, width, height);
	blendMode(MULTIPLY);
	image(img.flutter[second() % 2], 0, 0, width, height);
}

function seeker() {
	const s = ((hour() - START_HOUR + 24) * 3600 + minute() * 60 + second()) % 86400;
	const t = s / 86400;
	push();
	blendMode(BLEND);
	tint(255, SEEKER_ALPHA);
	image(img.seeker, lerp(FROM[0], TO[0], t), lerp(FROM[1], TO[1], t), img.seeker.width / 2, SEEKER_H);
	pop();
}
