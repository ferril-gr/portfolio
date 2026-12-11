p5.disableFriendlyErrors = true;

const green = ['#85a545', '#456836', '#213821'];
const brown = ['#ad9968', '#6b5f43', '#332f26'];
const muddy = ['#4b9791', '#2c8287', '#0c4858'];
const blue = ['#3791a7', '#257793', '#175773'];
const white = '#f6f7f2e6';
const sky = ['#d4ecf7', '#a6d4ee', '#72b6e3'];
const sun = ['#f7d353', '#ffef8a'];
const rail = '#f4f4f2';
const stone = ['#d9d3c6', '#b5ad9e', '#8a8274'];

const SKY_FRACTION = 0.2;
const SKY_BAR = [2, 18];
const SUN_R = 70;
const SUN_RIM = 4;

const ROW = [3, 10];
const DAB_ASPECT = 4;
const FIELD_SCALE = 0.05;
const STRETCH = 4;
const WARP = 3;
const LIGHT_SCALE = 2;
const SPEED = 0.003;
const DRIFT = 0.03;
const BLUE_ABOVE = 0.55;
const BROKEN = 0.4;
const SHIMMER = 0.81;

const ANCHORS = [0.8, 0.7, 0.46, 0.4];
const COBBLE_COLS = 4;
const COBBLE_STEP = 0.075;
const POST_STEP = 0.3;
const RAIL_THICK = 0.012;
const POST_WEIGHT = 2.5;

let skyH, vp, ax, skyLayer, landLayer, dabs;

function setup() {
	createCanvas(500, 500);
	skyH = height * SKY_FRACTION;
	vp = { x: width, y: skyH };
	ax = ANCHORS.map((f) => width * (1 - f));
	skyLayer = createGraphics(width, skyH);
	paintSky(skyLayer);
	landLayer = createGraphics(width, height);
	paintLand(landLayer);
	buildDabs();
}

function draw() {
	background('#297d8d');
	image(skyLayer, 0, 0);
	drawWater();
	image(landLayer, 0, 0);
}

function paintSky(g) {
	g.noStroke();
	for (let y = skyH, k = 0; y > 0; k++) {
		const up = 1 - y / skyH;
		const h = max(1, round(lerp(SKY_BAR[0], SKY_BAR[1], up)));
		g.fill(k % 2 ? sky[1] : up < 0.5 ? sky[0] : sky[2]);
		g.rect(0, y - h, width, h);
		y -= h;
	}
	g.fill(sun[0]);
	g.arc(width, skyH, SUN_R * 2, SUN_R * 2, PI, PI + HALF_PI, PIE);
	g.noFill();
	g.stroke(sun[1]);
	g.strokeWeight(SUN_RIM);
	g.arc(width, skyH, SUN_R * 2, SUN_R * 2, PI, PI + HALF_PI, OPEN);
}

function buildDabs() {
	dabs = [];
	const waterH = height - skyH;
	for (let y = 0, row = 0; y < waterH; row++) {
		const h = lerp(ROW[0], ROW[1], y / waterH);
		const w = h * DAB_ASPECT;
		for (let x = -w; x < width + w; x += w) {
			dabs.push({
				x: x + random(-0.3, 0.3) * w,
				y: skyH + y + h / 2 + random(-0.2, 0.2) * h,
				w: w * random(1.2, 2),
				h: h,
				u: x / h,
				v: row,
				depth: y / waterH,
				j1: random(-0.5, 0.5),
				j2: random(-0.5, 0.5),
			});
		}
		y += h;
	}
}

function dabColour(d, t, drift) {
	const x = (d.u + drift) * FIELD_SCALE;
	const y = d.v * FIELD_SCALE * STRETCH;
	const qx = noise(x, y, t);
	const qy = noise(x + 5.2, y + 1.3, t);
	const m = noise(x + WARP * qx, y + WARP * qy, t * 0.5);
	const l = noise(x * LIGHT_SCALE + 40, y * LIGHT_SCALE, t * LIGHT_SCALE) + (1 - d.depth) * 0.1 + d.j2 * BROKEN;
	if (l > SHIMMER) return white;
	const tones = m + d.j1 * BROKEN > BLUE_ABOVE ? blue : muddy;
	return tones[l < 0.45 ? 2 : l < 0.58 ? 1 : 0];
}

function drawWater() {
	const t = frameCount * SPEED;
	const drift = frameCount * DRIFT;
	noStroke();
	for (const d of dabs) {
		fill(dabColour(d, t, drift));
		ellipse(d.x, d.y, d.w, d.h);
	}
}

function paintLand(g) {
	g.noStroke();
	wedge(g, ax[1], ax[2], stone[1]);
	paintCobbles(g);
	wedge(g, ax[2], ax[3], brown[1]);
	wedge(g, ax[3], width, green[0]);
	paintRailing(g);
}

function wedge(g, xa, xb, col) {
	g.fill(col);
	g.triangle(vp.x, vp.y, xa, height, xb, height);
}

function paintCobbles(g) {
	for (let row = 0; ; row++) {
		const s0 = 1 / (1 + row * COBBLE_STEP);
		const s1 = 1 / (1 + (row + 1) * COBBLE_STEP);
		if ((s0 - s1) * (height - vp.y) < 1) break;
		const y0 = lerp(vp.y, height, s0);
		const y1 = lerp(vp.y, height, s1);
		for (let col = 0; col < COBBLE_COLS; col++) {
			const xl = lerp(ax[1], ax[2], col / COBBLE_COLS);
			const xr = lerp(ax[1], ax[2], (col + 1) / COBBLE_COLS);
			g.fill(stone[(col + 2 * row) % 3]);
			g.quad(lerp(vp.x, xl, s0), y0, lerp(vp.x, xr, s0), y0, lerp(vp.x, xr, s1), y1, lerp(vp.x, xl, s1), y1);
		}
	}
}

function paintRailing(g) {
	const span = vp.x - ax[0];
	g.fill(rail);
	g.triangle(vp.x, vp.y, ax[0], height, ax[0] + RAIL_THICK * width, height);
	g.stroke(rail);
	for (let i = 0; ; i++) {
		const s = 1 / (1 + i * POST_STEP);
		if ((s - 1 / (1 + (i + 1) * POST_STEP)) * span < 1) break;
		const x = lerp(vp.x, ax[0], s);
		const foot = vp.y + (height - vp.y) * (vp.x - x) / (vp.x - ax[1]);
		g.strokeWeight(max(0.5, POST_WEIGHT * s));
		g.line(x, lerp(vp.y, height, s), x, min(foot, height));
	}
}
