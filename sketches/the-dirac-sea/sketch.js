// Lilac chaser, seven ways. Click cycles.
const CORE = 0.25, HZ = 10, PINK = '#d77fd0', BG = '#bebebe';
let c = 0;

const CASES = [
	() => ring(200, 40, 1, 12),                                    // 1. single ring, clockwise
	() => ring(200, 40, -1, 12),                                   // 2. single ring, counter-clockwise
	() => { ring(240, 48, -1, 12); ring(120, 24, -1, 12); },       // 3. two rings, same way
	() => { ring(240, 48, -1, 12); ring(120, 24, 1, 12); },        // 4. two rings, opposite ways
	() => field(28, 12, (R, r) => [R + 28, r]),                    // 5. even fill
	() => field(50, 4.5, (R, r) => [R * 1.2, r * 1.2]),            // 6. discs grow with distance
	() => field(56, 12, (R, r, k) => {                             // 7. hybrid: 6 even, then 4 growing
		const s = k < 5 ? r : r * 1.4;
		return [R + r + s + 4, s];
	}),
];

function setup() {
	createCanvas(600, 600);
}

function draw() {
	background(BG);
	translate(width / 2, height / 2);
	line(-8, 0, 8, 0);
	line(0, -8, 0, 8);
	CASES[c]();
}

function mousePressed() {
	c = (c + 1) % CASES.length;
}

// 10 rings, alternating direction; next(R, r, k) gives the following ring's [R, r]
function field(R, r, next) {
	let k = 0;
	while (k < 10) {
		ring(R, r, k % 2 ? -1 : 1);
		[R, r] = next(R, r, k);
		k++;
	}
}

// R: ring radius, r: disc radius, dir: 1 clockwise / -1 counter-clockwise, n: discs (default 2.5 r apart)
function ring(R, r, dir, n = round(TWO_PI * R / (2.5 * r))) {
	const gap = floor(millis() / 1000 * HZ) % n;
	let i = 0;
	while (i < n) {
		if (i != gap) {
			const x = R * cos(TWO_PI * i / n), y = dir * R * sin(TWO_PI * i / n);
			const g = drawingContext.createRadialGradient(x, y, 0, x, y, r);
			g.addColorStop(CORE, PINK);
			g.addColorStop(1, BG);
			drawingContext.fillStyle = g;
			drawingContext.beginPath();
			drawingContext.arc(x, y, r, 0, TWO_PI);
			drawingContext.fill();
		}
		i++;
	}
}
