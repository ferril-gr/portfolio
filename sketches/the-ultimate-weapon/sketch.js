// Exquisite Cadaver: head, torso, legs.

let headImage, headLayer, colorPicker;
let layout = {}, shot = null;

async function setup() {
  createCanvas(400, 600);
  headImage = await loadImage('Head.PNG');
  headImage.resize(0, 200);
  headLayer = createGraphics(width, height);
  colorPicker = createColorPicker('#00FF00');
  colorPicker.position(10, 10);
  yelena.music = createAudio('nutcracker.mp3');
  yelena.music.elt.loop = true;
  yelena.music.elt.play().catch(() => {}); // plays now if the browser allows sound on load
}

// Back to front. Each part draws inside its own band; the bands overlap
// where the body joins.
function draw() {
  background(255);
  grid(0, 580);     // page grid, down to the floor
  torso(200, 400);  // back: the middle third, pelvis on y = 400
  legs(384);        // over the torso: the waist starts 16px above the seam, so the pelvis wears the skirt
  head(40);         // front: drawn 40px down, its collar over the torso's neck
}

function grid(y0, y1) {
  push();
  stroke(232, 236, 242);
  for (let x = 0; x < width; x += 40) line(x, y0, x, y1);
  for (let y = 0; y <= y1; y += 40) if (y >= y0) line(0, y, width, y);
  pop();
}

function mouseReleased() {
  if (mouseY > height * 2 / 3) yelena.jumpAt = millis();
  if (yelena.music.elt.paused) yelena.music.elt.play(); // otherwise the first click starts it
}


// ================= HEAD =================
// Random dark pixels of the drawing become dots. The dots pile up on
// headLayer, which is never cleared, then it is laid over everything.

function head(offsetY) {
  const offsetX = (width - headImage.width) / 2;
  headLayer.noStroke();
  headLayer.fill(colorPicker.value());
  for (let i = 0; i < 100; i++) {
    const x = floor(random(headImage.width));
    const y = floor(random(headImage.height));
    const [r, g, b] = headImage.get(x, y);
    if ((r + g + b) / 3 < 100) headLayer.circle(x + offsetX, y + offsetY, random(1, 3));
  }
  image(headLayer, 0, 0);
}


// ================= TORSO =================
// Bear-cyborg. Drawn for a 400 x 600 canvas, then fitted into its band:
// scaled by k around the centre line, pelvis (y = 462) standing on the bottom.

function torso(top, bottom) {
  fitTorso(bottom);
  push();
  clip(() => rect(0, top, width, bottom - top));
  drawGlow();
  drawBearArm();
  drawCyberArm();
  drawHips();
  drawTorso();
  drawCannon();
  drawLaser();
  pop();
}

function fitTorso(bottom) {
  const k = 0.76;
  const fx = (x) => 200 + (x - 200) * k;
  const fy = (y) => bottom - (462 - y) * k;
  layout.scale = min(width / 400, height / 600) * k;
  layout.centerX = fx(width * 0.5);
  layout.centerY = fy(height * 0.5);
  layout.bearArm = { x: fx(width * 0.21), y: fy(height * 0.5), scale: 1 };
  layout.cyberArm = { x: fx(width * 0.69), y: fy(height * 0.41), scale: 1 };
  layout.hips = { x: fx(width * 0.5), y: fy(height * 0.69), scale: 1 };
  layout.torso = { x: fx(width * 0.5), y: fy(height * 0.51), scale: 1 };
  layout.cannon = { x: fx(width * 0.75), y: fy(height * 0.49), scale: 1, length: 100, thickness: 21 };
}

function drawGlow() {
  noStroke();
  fill(0,150,220,18);
  ellipse(layout.centerX + 10 * layout.scale,layout.centerY,300 * layout.scale,300 * layout.scale);
  fill(255,90,20,10);
  ellipse(layout.centerX - 60 * layout.scale,layout.centerY,220 * layout.scale,260 * layout.scale);
}

// BEAR ARM AND HAND

function drawBearArm() {
  push();

  translate(layout.bearArm.x,layout.bearArm.y);
  scale(layout.scale * layout.bearArm.scale);

  // UPPER ARM
  stroke(44,27,19);
  strokeWeight(5);
  fill(112,69,43);

  beginShape();
  vertex(47,-65);
  vertex(20,-56);
  vertex(2,-26);
  vertex(-8,16);
  vertex(-1,42);
  vertex(20,44);
  vertex(28,15);
  vertex(34,-20);
  vertex(62,-36);
  endShape(CLOSE);

  // FURRY FOREARM
  fill(132,84,51);

  beginShape();
  vertex(-1,18);
  vertex(22,18);
  vertex(22,44);
  vertex(15,63);
  vertex(-6,59);
  vertex(-14,43);
  endShape(CLOSE);

  // BEAR PAW
  fill(112,69,43);
  ellipse(0,65,58,48);

  // PAW FINGERS
  ellipse(-22,54,22,27);
  ellipse(-8,44,22,27);
  ellipse(8,45,22,27);
  ellipse(22,55,20,26);

  // CLAWS
  fill(206,193,162);

  triangle(-30,59,-21,63,-26,73);
  triangle(-13,52,-4,55,-9,65);
  triangle(5,52,14,55,9,65);

  // FUR DETAILS
  stroke(174,117,76);
  strokeWeight(3);

  line(22,-40,36,-26);
  line(10,-18,22,-6);
  line(1,7,13,18);
  line(7,29,18,38);

  pop();
}

function drawCyberArm() {
  push();

  translate(layout.cyberArm.x,layout.cyberArm.y);
  scale(layout.scale * layout.cyberArm.scale);

  // SHOULDER JOINT
  stroke(12,20,29);
  strokeWeight(5);
  fill(64,81,98);

  ellipse(0,0,53,57);

  // UPPER ARM
  fill(47,61,77);

  beginShape();
  vertex(-10,-15);
  vertex(12,-14);
  vertex(37,10);
  vertex(45,32);
  vertex(29,48);
  vertex(10,32);
  vertex(-4,14);
  endShape(CLOSE);

  // ARMOUR PLATE
  fill(92,109,124);

  beginShape();
  vertex(4,-6);
  vertex(18,4);
  vertex(31,23);
  vertex(24,32);
  vertex(8,17);
  endShape(CLOSE);

  // ELBOW JOINT
  fill(25,40,54);
  ellipse(34,33,27,29);

  fill(0,185,225);
  ellipse(34,33,11,11);

  // FOREARM CONNECTOR
  fill(53,70,88);

  beginShape();
  vertex(23,32);
  vertex(45,35);
  vertex(52,53);
  vertex(42,66);
  vertex(20,56);
  endShape(CLOSE);

  // MECHANICAL WRIST
  fill(92,110,126);
  rect(18,39,24,24,4);

  // WRIST BOLTS
  noStroke();
  fill(0,210,255);

  ellipse(25,46,5,5);
  ellipse(35,55,5,5);

  pop();
}

function drawHips() {
  push();

  translate(layout.hips.x,layout.hips.y);
  scale(layout.scale * layout.hips.scale);

  // PELVIS SILHOUETTE
  stroke(30,21,17);
  strokeWeight(6);
  fill(112,69,43);

  beginShape();
  vertex(-68,-47);
  vertex(-43,-34);
  vertex(-16,-26);
  vertex(5,-25);
  vertex(30,-33);
  vertex(63,-50);
  vertex(82,-27);
  vertex(76,2);
  vertex(55,26);
  vertex(28,42);
  vertex(0,48);
  vertex(-29,42);
  vertex(-54,28);
  vertex(-72,5);
  vertex(-79,-22);
  endShape(CLOSE);

  // ORGANIC LEFT HIP
  noStroke();
  fill(132,82,50);

  beginShape();
  vertex(-68,-47);
  vertex(-43,-34);
  vertex(-16,-26);
  vertex(0,-25);
  vertex(0,48);
  vertex(-29,42);
  vertex(-54,28);
  vertex(-72,5);
  vertex(-79,-22);
  endShape(CLOSE);

  // FUR SHADOWS
  fill(91,54,36);
  ellipse(-43,1,42,55);

  // FUR TEXTURE
  stroke(177,119,77);
  strokeWeight(3);

  line(-63,-23,-49,-10);
  line(-55,8,-40,22);
  line(-30,27,-17,35);

  // CYBERNETIC RIGHT HIP
  stroke(12,20,29);
  strokeWeight(5);
  fill(48,62,78);

  beginShape();
  vertex(0,-25);
  vertex(30,-33);
  vertex(63,-50);
  vertex(82,-27);
  vertex(76,2);
  vertex(55,26);
  vertex(28,42);
  vertex(0,48);
  endShape(CLOSE);

  // UPPER HIP ARMOUR
  fill(86,103,119);

  beginShape();
  vertex(7,-21);
  vertex(32,-29);
  vertex(62,-41);
  vertex(71,-24);
  vertex(46,-7);
  vertex(17,-2);
  endShape(CLOSE);

  // LOWER HIP ARMOUR
  fill(34,47,63);

  beginShape();
  vertex(17,-2);
  vertex(46,-7);
  vertex(71,-24);
  vertex(66,0);
  vertex(48,20);
  vertex(26,35);
  vertex(5,39);
  endShape(CLOSE);

  // CENTRAL PELVIS PLATE
  fill(58,76,92);

  beginShape();
  vertex(0,-7);
  vertex(17,-2);
  vertex(26,35);
  vertex(5,39);
  vertex(0,33);
  endShape(CLOSE);

  // JOINT SEAMS
  stroke(13,22,34);
  strokeWeight(4);

  line(0,-7,17,-2);
  line(17,-2,5,39);
  line(46,-7,66,0);
  line(48,20,26,35);

  // HIP JOINT
  stroke(12,20,29);
  strokeWeight(4);
  fill(25,43,59);

  ellipse(25,12,24,24);

  noStroke();
  fill(0,195,240);

  ellipse(25,12,10,10);

  // ARMOUR FASTENERS
  fill(224,170,68);

  ellipse(51,-21,7,7);
  ellipse(51,11,7,7);
  ellipse(15,31,6,6);

  // CYAN STATUS LIGHT
  fill(0,205,245);
  rect(39,23,13,4);

  pop();
}

function drawTorso() {
  push();

  translate(layout.torso.x,layout.torso.y);
  scale(layout.scale * layout.torso.scale);

  // OUTER SILHOUETTE
  stroke(30,21,17);
  strokeWeight(6);
  fill(112,69,43);

  beginShape();
  vertex(-72,-74);
  vertex(-42,-87);
  vertex(-5,-80);
  vertex(17,-86);
  vertex(48,-80);
  vertex(78,-66);
  vertex(96,-40);
  vertex(91,4);
  vertex(74,40);
  vertex(48,71);
  vertex(14,87);
  vertex(-26,85);
  vertex(-57,68);
  vertex(-81,37);
  vertex(-93,1);
  vertex(-89,-39);
  endShape(CLOSE);

  // ORGANIC CHEST
  noStroke();
  fill(132,82,50);

  beginShape();
  vertex(-72,-74);
  vertex(-42,-87);
  vertex(-5,-80);
  vertex(0,-63);
  vertex(0,79);
  vertex(-26,85);
  vertex(-57,68);
  vertex(-81,37);
  vertex(-93,1);
  vertex(-89,-39);
  endShape(CLOSE);

  // BELLY FUR
  fill(151,101,65);

  ellipse(-35,5,63,110);
  ellipse(-49,40,44,57);

  // FUR TEXTURE
  stroke(181,124,79);
  strokeWeight(3);

  line(-74,-38,-58,-22);
  line(-80,-5,-61,14);
  line(-68,32,-54,45);
  line(-36,-59,-23,-47);
  line(-42,64,-26,74);

  // CYBER CHEST PLATE
  stroke(12,20,29);
  strokeWeight(5);
  fill(49,63,79);

  beginShape();
  vertex(0,-80);
  vertex(17,-86);
  vertex(48,-80);
  vertex(78,-66);
  vertex(96,-40);
  vertex(91,4);
  vertex(74,40);
  vertex(48,71);
  vertex(14,87);
  vertex(0,79);
  endShape(CLOSE);

  // UPPER ARMOUR
  fill(86,103,119);

  beginShape();
  vertex(7,-70);
  vertex(45,-72);
  vertex(75,-57);
  vertex(85,-40);
  vertex(57,-18);
  vertex(22,-31);
  vertex(0,-50);
  endShape(CLOSE);

  // MAIN CHEST PLATE
  fill(34,47,63);

  beginShape();
  vertex(0,-50);
  vertex(22,-31);
  vertex(57,-18);
  vertex(78,-22);
  vertex(68,21);
  vertex(46,56);
  vertex(14,75);
  vertex(0,69);
  endShape(CLOSE);

  // LOWER ARMOUR PLATE
  fill(46,60,77);

  beginShape();
  vertex(5,-3);
  vertex(32,10);
  vertex(46,56);
  vertex(14,75);
  vertex(0,69);
  endShape(CLOSE);

  // CHEST REACTOR OUTER RING
  stroke(12,20,29);
  strokeWeight(5);
  fill(16,78,100);

  ellipse(5,-32,48,48);

  // REACTOR CORE
  noStroke();
  fill(0,210,255);

  ellipse(5,-32,30,30);

  fill(190,250,255);
  ellipse(5,-32,11,11);

  // ARMOUR SEAMS
  stroke(15,24,36);
  strokeWeight(4);

  line(0,-50,22,-31);
  line(22,-31,5,-3);
  line(57,-18,78,-22);
  line(5,-3,32,10);
  line(32,10,14,75);
  line(68,21,46,56);

  // ARMOUR BOLTS
  noStroke();
  fill(224,170,68);

  ellipse(42,-59,7,7);
  ellipse(74,-42,7,7);
  ellipse(56,35,7,7);
  ellipse(22,60,7,7);

  // CYAN STATUS LIGHTS
  fill(0,205,245);

  rect(35,-14,20,4);
  rect(40,-5,13,4);
  rect(23,43,18,4);

  pop();
}

function drawCannon() {
  // AIM DIRECTION
  let anchorX = layout.cannon.x;
  let anchorY = layout.cannon.y;

  let cannonLength = layout.cannon.length;
  let cannonHeight = layout.cannon.thickness;

  let angle = atan2(mouseY - anchorY,mouseX - anchorX);

  push();

  translate(anchorX,anchorY);
  rotate(angle);
  scale(layout.scale * layout.cannon.scale);

  // REAR MOUNT
  stroke(12,20,29);
  strokeWeight(5);
  fill(55,70,86);

  rect(-12,-cannonHeight * 0.9,31,cannonHeight * 1.8,4);

  // CANNON SHELL
  fill(66,82,98);

  beginShape();
  vertex(0,-cannonHeight);
  vertex(cannonLength * 0.48,-cannonHeight);
  vertex(cannonLength * 0.64,-cannonHeight * 0.71);
  vertex(cannonLength * 0.84,-cannonHeight * 0.71);
  vertex(cannonLength * 0.94,-cannonHeight * 0.48);
  vertex(cannonLength * 0.94,cannonHeight * 0.48);
  vertex(cannonLength * 0.84,cannonHeight * 0.71);
  vertex(cannonLength * 0.64,cannonHeight * 0.71);
  vertex(cannonLength * 0.48,cannonHeight);
  vertex(0,cannonHeight);
  endShape(CLOSE);

  // TOP ARMOUR
  noStroke();
  fill(119,135,148);

  beginShape();
  vertex(cannonLength * 0.07,-cannonHeight * 0.86);
  vertex(cannonLength * 0.47,-cannonHeight * 0.86);
  vertex(cannonLength * 0.63,-cannonHeight * 0.57);
  vertex(cannonLength * 0.23,-cannonHeight * 0.43);
  endShape(CLOSE);

  // LOWER ARMOUR
  fill(34,46,60);

  beginShape();
  vertex(cannonLength * 0.07,cannonHeight * 0.86);
  vertex(cannonLength * 0.47,cannonHeight * 0.86);
  vertex(cannonLength * 0.63,cannonHeight * 0.57);
  vertex(cannonLength * 0.23,cannonHeight * 0.43);
  endShape(CLOSE);

  // INNER BARREL
  stroke(13,20,30);
  strokeWeight(4);
  fill(22,34,48);

  rect(cannonLength * 0.3,-cannonHeight * 0.52,cannonLength * 0.53,cannonHeight * 1.04,3);

  // ENERGY CHANNEL
  noStroke();
  fill(0,175,220);

  rect(cannonLength * 0.37,-cannonHeight * 0.19,cannonLength * 0.45,cannonHeight * 0.38,2);

  fill(170,250,255);

  rect(cannonLength * 0.42,-cannonHeight * 0.10,cannonLength * 0.3,cannonHeight * 0.19);

  // MUZZLE
  stroke(10,18,28);
  strokeWeight(4);
  fill(36,51,67);

  rect(cannonLength * 0.76,-cannonHeight * 1.1,cannonLength * 0.24,cannonHeight * 2.2,4);

  // MUZZLE OPENING
  fill(8,20,31);

  rect(cannonLength * 0.89,-cannonHeight * 0.71,cannonLength * 0.11,cannonHeight * 1.42,2);

  // CHARGED ENERGY CORE
  noStroke();
  fill(0,220,255);

  ellipse(cannonLength,0,cannonHeight * 0.62,cannonHeight * 0.95);

  fill(225,255,255);

  ellipse(cannonLength * 1.01,0,cannonHeight * 0.24,cannonHeight * 0.48);

  pop();
}

function mousePressed() {
  let anchorX = layout.cannon.x;
  let anchorY = layout.cannon.y;

  let cannonLength = layout.cannon.length * layout.scale;

  let angle = atan2(mouseY - anchorY,mouseX - anchorX);

  // MUZZLE POSITION
  let muzzleX = anchorX + cos(angle) * cannonLength;
  let muzzleY = anchorY + sin(angle) * cannonLength;

  // STORE SHOT
  shot = {
    x1: muzzleX,
    y1: muzzleY,
    x2: mouseX,
    y2: mouseY,
    time: millis()
  };
}

function drawLaser() {
  if (shot == null) {
    return;
  }

  let elapsed = millis() - shot.time;

  if (elapsed > 260) {
    shot = null;
    return;
  }

  // LASER EXTENSION
  let progress = constrain(elapsed / 65,0,1);
  let endX = lerp(shot.x1,shot.x2,progress);
  let endY = lerp(shot.y1,shot.y2,progress);

  // FADE
  let fade = 255;

  if (elapsed > 100) {
    fade = map(elapsed,100,260,255,0);
  }

  // LASER GLOW
  stroke(0,170,255,fade * 0.25);
  strokeWeight(19 * layout.scale);

  line(shot.x1,shot.y1,endX,endY);

  // MAIN BEAM
  stroke(0,220,255,fade);
  strokeWeight(7 * layout.scale);

  line(shot.x1,shot.y1,endX,endY);

  // HOT CORE
  stroke(225,255,255,fade);
  strokeWeight(2 * layout.scale);

  line(shot.x1,shot.y1,endX,endY);

  // IMPACT FLASH
  if (progress >= 1) {
    noStroke();
    fill(0,220,255,fade * 0.25);

    ellipse(shot.x2,shot.y2,44 * layout.scale,44 * layout.scale);

    stroke(180,250,255,fade);
    strokeWeight(2 * layout.scale);
    noFill();

    ellipse(shot.x2,shot.y2,25 * layout.scale,25 * layout.scale);
  }
}


// ================= LEGS =================
// Yelena. Hold the mouse in the bottom third: plié. Let go: jump.
// Otherwise she pirouettes: the skirt spins and the passé leg orbits
// the standing leg. The standing leg drags a ball and chain.

const INK = '#2e2a7a';
const SKIN = '#8f9399';

// Each pose: shackled leg hip, knee, ankle, toe, then the free leg. Floor is y = 186.
const POSES = {
  rest: [[200, 20], [200, 90], [200, 160], [200, 186],
         [228, 20], [290, 70], [224, 96], [206, 104]],
  plie: [[186, 54], [146, 110], [182, 166], [160, 186],
         [214, 54], [254, 110], [218, 166], [240, 186]],
  jump: [[186, 20], [118, 32], [50, 42], [26, 40],
         [214, 20], [282, 32], [350, 42], [374, 40]],
};

const SKIRT = { x: 200, top: 10, height: 22, topHalf: 38, bottomHalf: 80, fray: 5, waves: 24 };

let yelena = { spin: 0, squash: 1, jumpAt: -9999, pose: POSES.rest, chain: null };

function legs(top) {
  const state = mouseIsPressed && mouseY > height * 2 / 3 ? 'plie'
              : millis() - yelena.jumpAt < 600 ? 'jump'
              : 'rest';

  // ease every joint toward the pose; the free leg's sideways squash follows the spin
  const target = POSES[state];
  yelena.pose = yelena.pose.map(([x, y], i) => [lerp(x, target[i][0], 0.2), lerp(y, target[i][1], 0.2)]);
  yelena.squash = lerp(yelena.squash, state === 'rest' ? cos(yelena.spin) : 1, 0.2);
  if (state !== 'plie') yelena.spin += 0.05 - 0.03 * cos(yelena.spin);

  push();
  clip(() => rect(0, top, width, height - top));
  translate(200, top + 196); // 1.11x about the floor, which lands at top + 196
  scale(1.11);
  translate(-200, -186);

  stroke(INK);
  strokeWeight(2);
  line(-100, 186, width + 100, 186);

  const p = yelena.pose, standing = p.slice(0, 4), passe = p.slice(4, 8);
  const behind = state === 'rest' && sin(yelena.spin) > 0;
  if (behind) leg(passe, yelena.squash, 1);
  leg(standing, 1, -1);
  if (!behind) leg(passe, yelena.squash, 1);
  ballAndChain(standing[2]);

  translate(0, p[0][1] - 20);
  skirt(yelena.spin);
  pop();
}

// squash scales sideways about x = 200. The leg is a tube, so only its joints
// move; the shoe is a flat side view, so the whole drawing squashes and mirrors.
function leg(pts, squash, flip) {
  const [hip, knee, ankle] = pts.map(([x, y]) => [200 + (x - 200) * squash, y]);
  strokeCap(ROUND);
  stroke(INK);
  strokeWeight(17);
  line(...hip, ...knee);
  line(...knee, ...ankle);
  stroke(SKIN);
  strokeWeight(13);
  line(...hip, ...knee);
  line(...knee, ...ankle);

  push();
  translate(200, 0);
  scale(squash, 1);
  translate(-200, 0);
  shoe(pts[2], pts[3], flip);
  pop();
}

// Toe tip on the toe, opening up the shin.
function shoe(ankle, toe, flip) {
  push();
  translate(...toe);
  rotate(atan2(ankle[0] - toe[0], toe[1] - ankle[1]));
  scale(0.6 * flip, 0.6);
  stroke(INK);
  strokeWeight(2.5);
  SHOE.forEach((outline, i) => {
    fill(i === 0 ? '#f4a6bf' : SKIN);
    beginShape();
    outline.forEach((p) => vertex(...p));
    endShape(CLOSE);
  });
  pop();
}

// A fixed trapezium frames a slice of a turning circle. The circle's centre is
// where the trapezium's sides meet; its edge is frayed, r + a·sin(W·angle),
// with one spoke per fray. Turning the circle spins the skirt.
function skirt(spin) {
  const S = SKIRT;
  const cy = S.top - S.topHalf * S.height / (S.bottomHalf - S.topHalf);
  const r = dist(S.x, cy, S.x + S.bottomHalf, S.top + S.height);
  const half = atan2(S.bottomHalf, S.top + S.height - cy);
  const at = (a, rad) => [S.x + sin(a) * rad, cy + cos(a) * rad];
  const hem = (a) => r + S.fray * sin(S.waves * (a - spin));
  const rim = () => {
    for (let a = half; a >= -half; a -= 0.01) vertex(...at(a, hem(a)));
    vertex(...at(-half, hem(-half)));
  };

  fill('#f3b4c8');
  noStroke();
  beginShape();
  vertex(S.x - S.topHalf, S.top);
  vertex(S.x + S.topHalf, S.top);
  rim();
  endShape(CLOSE);

  stroke(INK);
  strokeWeight(1);
  for (let k = 0; k < S.waves; k++) {
    const a = ((spin + (HALF_PI + k * TWO_PI) / S.waves + PI) % TWO_PI + TWO_PI) % TWO_PI - PI;
    if (abs(a) <= half) line(...at(a, (S.top - cy) / cos(a)), ...at(a, hem(a)));
  }

  strokeWeight(1.5);
  noFill();
  beginShape();
  rim();
  endShape();
  line(S.x - S.topHalf, S.top, ...at(-half, hem(-half)));
  line(S.x + S.topHalf, S.top, ...at(half, hem(half)));
  strokeWeight(4);
  line(S.x - S.topHalf, S.top, S.x + S.topHalf, S.top);
}

// Verlet: each point keeps moving by what it moved last frame (inertia), plus
// gravity; then every link is pulled back to its length. The chain is tied
// to the shoe at the ankle; the ball is 10x heavier than a link.
function ballAndChain(ankle) {
  const N = 12, L = 9, R = 15, FLOOR = 186;
  if (!yelena.chain) {
    yelena.chain = Array.from({ length: N + 1 }, (_, i) => {
      const x = lerp(ankle[0], ankle[0] - 100, i / N), y = lerp(ankle[1], FLOOR - R, i / N);
      return { x, y, px: x, py: y };
    });
  }
  const c = yelena.chain;

  for (const q of c) {
    const vx = (q.x - q.px) * 0.98, vy = (q.y - q.py) * 0.98;
    q.px = q.x;
    q.py = q.y;
    q.x += vx;
    q.y += vy + 0.5;
  }
  for (let k = 0; k < 15; k++) {
    c[0].x = ankle[0];
    c[0].y = ankle[1];
    for (let i = 1; i <= N; i++) {
      const a = c[i - 1], b = c[i];
      const wa = i === 1 ? 0 : 1, wb = i === N ? 0.1 : 1;
      const dx = b.x - a.x, dy = b.y - a.y, d = sqrt(dx * dx + dy * dy) || 1;
      const f = (d - L) / d / (wa + wb);
      a.x += dx * f * wa;
      a.y += dy * f * wa;
      b.x -= dx * f * wb;
      b.y -= dy * f * wb;
    }
  }
  for (const q of c) {
    const r = q === c[N] ? R : 2;
    q.x = constrain(q.x, 30, 370);
    if (q.y > FLOOR - r) {
      q.y = FLOOR - r;
      q.px = lerp(q.px, q.x, 0.2);
    }
  }

  stroke(INK);
  strokeWeight(1.5);
  noFill();
  for (let i = 1; i < N; i++) {
    const a = c[i - 1], b = c[i];
    push();
    translate((a.x + b.x) / 2, (a.y + b.y) / 2);
    rotate(atan2(b.y - a.y, b.x - a.x));
    ellipse(0, 0, L + 3, i % 2 ? 6 : 2);
    pop();
  }
  fill('#4a4a55');
  circle(c[N].x, c[N].y, 2 * R);
}

// Pointe shoe from Ballet Curves.svg: outline, then the three gaps between the ribbons.
// Toe tip at (0, 0), opening at y = -79.
const SHOE = [
  [[19.4, -48.7], [19.3, -51.3], [18.9, -53.6], [18.3, -55.6], [17.6, -57.4], [16.8, -59], [15.9, -60.6], [14.9, -62.3], [14, -64.2], [13.2, -66.3], [12.5, -68.8], [12, -71.7], [11.7, -75.2], [11.5, -76.1], [11.1, -77], [10.5, -77.7], [9.8, -78.3], [8.9, -78.6], [7.9, -78.7], [-7.9, -78.7], [-8.9, -78.6], [-9.7, -78.3], [-10.5, -77.7], [-11.1, -77], [-11.5, -76.2], [-11.7, -75.3], [-12.1, -69.2], [-12.3, -62.2], [-12.4, -54.6], [-12.4, -46.5], [-12.1, -38.2], [-11.5, -29.8], [-11.2, -25.8], [-10.8, -21.8], [-10.3, -17.8], [-9.7, -13.8], [-9.1, -9.8], [-8.4, -5.9], [-7.9, -4.3], [-7.1, -2.8], [-6, -1.7], [-4.7, -0.8], [-3.1, -0.2], [-1.5, 0], [-0.5, -0.1], [0.5, -0.3], [1.4, -0.6], [2.3, -1.1], [3.1, -1.6], [3.8, -2.3], [5.2, -3.9], [7, -6.3], [8.9, -9.4], [10.5, -13.2], [11.6, -17.7], [11.6, -22.7], [11.5, -27.1], [11.8, -30.8], [12.6, -33.8], [13.6, -36.3], [14.8, -38.4], [16.1, -40.4], [17, -41.6], [17.7, -42.9], [18.4, -44.2], [19, -45.6], [19.3, -47.1], [19.4, -48.7]],
  [[-8.7, -53.2], [-8.7, -56.1], [-8.6, -58.9], [-8.6, -61.7], [-8.5, -64.4], [-8.4, -66.9], [-8.3, -69.4], [8.5, -69.4], [8.7, -68.4], [8.9, -67.5], [9.1, -66.7], [9.4, -65.8], [9.6, -65.1], [9.9, -64.3], [6.4, -62.6], [3, -60.7], [-0.2, -58.8], [-3.3, -56.9], [-6.1, -55], [-8.7, -53.2]],
  [[-6.5, -18.1], [-6.8, -20.1], [-7, -22.1], [-7.2, -24.1], [-7.4, -26.1], [-7.6, -28.1], [-7.8, -30.1], [-7.8, -30.6], [-7.9, -31.1], [-7.9, -31.6], [-8, -32], [-8, -32.5], [-8, -33], [-6.6, -31.7], [-5.1, -30.5], [-3.6, -29.2], [-2, -27.9], [-0.3, -26.5], [1.5, -25.2], [0.4, -23.7], [-0.7, -22.3], [-2, -21], [-3.4, -19.9], [-4.9, -18.9], [-6.5, -18.1]],
  [[4.4, -37.5], [4.4, -36.7], [4.4, -35.8], [4.3, -35], [4.3, -34.2], [4.2, -33.4], [4.1, -32.7], [1.6, -34.6], [-0.6, -36.5], [-2.8, -38.3], [-4.7, -40], [-6.4, -41.7], [-8, -43.1], [-8.1, -43.3], [-8.2, -43.6], [-8.3, -43.8], [-8.2, -44.1], [-8.1, -44.3], [-7.9, -44.5], [-5.5, -46.3], [-2.8, -48.2], [0.4, -50.3], [3.8, -52.5], [7.5, -54.6], [11.3, -56.7], [9.1, -54.4], [7.3, -51.8], [6, -48.9], [5.1, -45.6], [4.6, -41.8], [4.4, -37.5]],
];

