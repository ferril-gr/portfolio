// Little Genius Restore
// UI: a real MS Paint 98 screenshot, icons and cursors from jspaint by Isaiah Odhner (MIT), github.com/1j01/jspaint
// Paint bucket: stack-based flood fill (en.wikipedia.org/wiki/Flood_fill), with a tolerance because the paintings are scans.

const PAINTINGS = [ // name as I wrote it at the time, and where it sits in portfolio.jpg: x, y, w, h
  ['Bridge', 8, 109, 579, 332],
  ['Red Benz', 653, 103, 646, 394],
  ['Eifel tower, Paris-France', 1362, 97, 705, 409],
  ['Mouse-Robort', 2101, 92, 291, 321],
  ['Traditional African tent', 10, 600, 745, 427],
  ['Soccer centre', 971, 724, 489, 298],
  ['New York city', 1666, 581, 726, 438],
  ['Star cruise on sea shore', 0, 1227, 692, 390],
  ['Michael Schumacher', 780, 1269, 599, 344],
  ['Lense view', 1505, 1290, 194, 320],
  ['The heavy lorry', 1793, 1247, 594, 362],
  ['ICC World cup cricket SA03', 0, 1819, 1125, 326],
  ['TAj Mahal, Agra (UP)-India', 1600, 1747, 790, 455],
  ['TV stand', 0, 2281, 730, 409],
  ['Swiss force', 865, 2242, 744, 427],
  ['Surya stationary Madras', 1783, 2347, 574, 369],
  ['Micky mouse Male and female', 0, 2981, 817, 242],
  ['Rainbow squares', 926, 2791, 751, 428],
  ['Red pot', 1778, 2897, 614, 371],
];
const TOOLS = [2, 3, 4, 6, 7, 8, 10, 12, 14, 15]; // eraser fill pick pencil brush airbrush line rect ellipse roundrect
const CURSOR = { 3: ['fill-bucket.png', 8, 22], 4: ['eye-dropper.png', 9, 22], 6: ['pencil.png', 13, 23], 8: ['airbrush.png', 7, 22] };
const X0 = 66, Y0 = 47; // where the painting sits inside the Paint window
const ZOOM = 2.8;         // final screen: how much the viewport magnifies the portfolio

let ui, pressed, dialog, title, portfolio, picker, art, damaged, pg, preview;
let scene = 'open', pick = -1, queue = [], level = 0, tool = 6, lastTool = 6, col = [0, 0, 0];
let size = [1, 1, 8, 1, 1, 1, 1, 4, 16, 1, 1, 1, 1, 1, 1, 1]; // one size per tool, + and - change it
let mark = null, marks = [], redo = [], focus = [0, 0]; // focus: the portfolio point the final viewport looks at
let k = 1, ox = 0, oy = 0, mx = 0, my = 0; // the game is drawn at 600x400, scaled by k to fit the window; mx, my = mouse in game pixels

class Mark { // one thing the player did. The painting = the damaged image + every mark, in order.
  constructor(x, y) { this.tool = tool; this.col = col; this.size = size[tool]; this.pts = [[x, y]]; }
  draw(g) {
    let p = this.pts, a = p[0], b = p[p.length - 1];
    g.push(); g.noFill(); g.stroke(this.col); g.strokeWeight(this.size);
    g.rectMode(CORNERS); g.ellipseMode(CORNERS);
    if (this.tool == 2) { g.stroke(255); g.strokeCap(PROJECT); }        // eraser = square white brush
    if (this.tool == 6 || this.tool == 8) g.strokeWeight(1);             // pencil and airbrush dots are 1px
    if ([2, 6, 7].includes(this.tool)) for (let i = 0; i < p.length; i++) g.line(...p[max(i - 1, 0)], ...p[i]);
    if (this.tool == 8) for (let q of p) g.point(...q);
    if (this.tool == 10) g.line(...a, ...b);
    if (this.tool == 12) g.rect(...a, ...b);
    if (this.tool == 14) g.ellipse(...a, ...b);
    if (this.tool == 15) g.rect(...a, ...b, 8);
    if (this.tool == 3) fill_(g, a[0], a[1], this.col);
    g.pop();
  }
}

function fill_(g, x, y, c) { // paint every connected pixel close to the clicked colour
  g.loadPixels();
  let px = g.pixels, w = g.width, k = (y * w + x) * 4, t = [px[k], px[k + 1], px[k + 2]];
  let seen = new Uint8Array(w * g.height), todo = [y * w + x];
  while (todo.length) {
    let i = todo.pop(), j = i * 4;
    if (seen[i] || abs(px[j] - t[0]) + abs(px[j + 1] - t[1]) + abs(px[j + 2] - t[2]) > 60) continue;
    seen[i] = 1; px[j] = c[0]; px[j + 1] = c[1]; px[j + 2] = c[2];
    if (i % w > 0) todo.push(i - 1);                 // left
    if (i % w < w - 1) todo.push(i + 1);             // right
    if (i >= w) todo.push(i - w);                    // up
    if (i < seen.length - w) todo.push(i + w);       // down
  }
  g.updatePixels();
}

async function setup() {
  createCanvas(windowWidth, windowHeight); fit(); textFont('Tahoma'); textSize(11);
  ui = await loadImage('paint.png'); pressed = await loadImage('paint_down.png'); dialog = await loadImage('dialog.png');
  title = await loadImage('title.png'); portfolio = await loadImage('portfolio.jpg');
  picker = createColorPicker('#000000'); // invisible, sitting on the colour swatch
  picker.size(15, 15); picker.style('opacity', '0'); picker.hide();
  picker.input(() => { let c = color(picker.value()); col = [red(c), green(c), blue(c)]; });
}

function fit() { // biggest 600x400 that fits the window, centred
  k = min(width / 600, height / 400); ox = (width - 600 * k) / 2; oy = (height - 400 * k) / 2;
  if (picker && scene == 'paint') placePicker();
}
function windowResized() { resizeCanvas(windowWidth, windowHeight); fit(); }
function placePicker() { // the invisible colour picker sits on the colour swatch, wherever the canvas is on the page
  let r = drawingContext.canvas.getBoundingClientRect();
  picker.position(r.left + scrollX + ox + 13 * k, r.top + scrollY + oy + 338 * k); picker.size(15 * k, 15 * k);
}
function mouseGame() { mx = (mouseX - ox) / k; my = (mouseY - oy) / k; }

function startLevel(i) { // cut the painting out of the portfolio, then damage it with 3 white blobs
  let [name, x, y, w, h] = PAINTINGS[i], s = min(508 / w, 258 / h);
  level = i; art = portfolio.get(x, y, w, h); art.resize(round(w * s), round(h * s));
  damaged = createGraphics(art.width, art.height); pg = createGraphics(art.width, art.height); preview = createGraphics(art.width, art.height);
  damaged.pixelDensity(1); pg.pixelDensity(1); preview.pixelDensity(1);
  damaged.image(art, 0, 0); damaged.noStroke(); damaged.fill(255);
  for (let k = 0; k < 3; k++) { // one blob in each third
    let r = random(0.12, 0.2) * min(art.width, art.height);
    let cx = random(art.width * k / 3, art.width * (k + 1) / 3), cy = random(r, art.height - r);
    damaged.beginShape();
    for (let a = 0; a < TWO_PI; a += 0.2) {
      let d = r * (0.6 + 0.8 * noise(k * 9 + cos(a) + 1, sin(a) + 1)); // wobbly radius = a blob
      damaged.vertex(cx + d * cos(a), cy + d * sin(a));
    }
    damaged.endShape(CLOSE);
  }
  placePicker(); picker.show();
  marks = []; redo = []; repaint(); scene = 'paint';
}

function nextLevel() { picker.hide(); if (queue.length) startLevel(queue.shift()); else scene = 'final'; }
function repaint() { pg.image(damaged, 0, 0); for (let m of marks) m.draw(pg); }

function draw() {
  cursor(ARROW); smooth(); mouseGame();
  background(0, 128, 128); translate(ox, oy); scale(k);   // Windows 98 teal desktop around the game
  switch (scene) {
    case 'open': openScreen(); break;
    case 'paint': paintScreen(); break;
    case 'ask': paintScreen(); image(dialog, 180, 150); break;
    case 'compare': compareScreen(); break;
    case 'final': finalScreen(); break;
  }
}

function openScreen() { // pick one of the 19 paintings
  image(title, 20, 12);
  fill(255); text('Some of my childhood paintings are damaged. Choose one to restore.', 20, 100);
  fill(255); stroke(0); rect(20, 110, 560, 215);
  for (let i = 0; i < 19; i++) {
    let x = 30 + 280 * floor(i / 10), y = 120 + 20 * (i % 10);
    fill(255); stroke(128); circle(x + 6, y + 6, 12);                     // radio button
    if (pick == i) { noStroke(); fill(0); circle(x + 6, y + 6, 5); }
    noStroke(); fill(0); text(PAINTINGS[i][0] + '.bmp', x + 20, y + 10);
  }
  fill(255); text('You only need the mouse, and the keys  + / -  (size)   Z (undo)   Y (redo).', 20, 345);
  fill(192); stroke(0); rect(480, 358, 100, 26); noStroke();
  fill(pick < 0 ? 128 : 0); text('Restore ›', 506, 375);                  // greyed out until a file is chosen
}

function paintScreen() {
  let x = floor(mx - X0), y = floor(my - Y0), s = size[tool];
  let onPainting = x >= 0 && y >= 0 && x < pg.width && y < pg.height;
  noSmooth(); image(ui, 0, 0);
  image(pressed, 8 + 25 * (tool % 2), 42 + 25 * floor(tool / 2), 25, 25, 25 * tool, 0, 25, 25);
  if (mark && mark.tool == 8) for (let i = 0; i < 6 + s / 5; i++) { // airbrush sprays while held, even standing still
    let a = random(TWO_PI), r = random(s / 2);
    mark.pts.push([round(x + r * cos(a)), round(y + r * sin(a))]);
  }
  if (mark) { preview.image(pg, 0, 0); mark.draw(preview); image(preview, X0, Y0); } else image(pg, X0, Y0);

  noStroke(); fill(col); rect(15, 340, 11, 11);                          // colour swatch
  fill(0); if (tool != 3 && tool != 4 && tool != 6) text(s, 28, 280);     // size, in the tool options box
  text('Fix the white patches.  + / - size   Z undo   Y redo   × when happy', 8, 389);
  if (onPainting) text(x + ',' + y, 346, 389);
  text(marks.length + ' marks', 465, 389);
  fill(255); textStyle(BOLD); text(PAINTINGS[level][0] + '.bmp - Paint', 22, 16); textStyle(NORMAL);

  if (!onPainting || scene != 'paint') return;
  let c = CURSOR[tool] || ['precise.png', 16, 16];
  cursor(c[0], c[1], c[2]);
  stroke(0); strokeWeight(1); noFill();                                  // the tool's footprint follows the mouse
  if (tool == 2) square(mx - s / 2, my - s / 2, s);
  if (tool == 7) { noStroke(); fill(col); circle(mx, my, s); }
  if (tool == 8) circle(mx, my, s);
}

function compareScreen() { // theirs beside the original
  let k = min(280 / art.width, 300 / art.height), w = art.width * k, h = art.height * k;
  fill(255); textAlign(CENTER);
  image(pg, 150 - w / 2, 60, w, h); image(art, 450 - w / 2, 60, w, h);
  textStyle(BOLD); text(PAINTINGS[level][0], 300, 30); textStyle(NORMAL);
  text('Your restoration', 150, 50); text('The original', 450, 50); text('Click anywhere to continue', 300, 380); textAlign(LEFT);
}

function finalScreen() { // the whole portfolio on the left, a magnified viewport on the right
  let s = 400 / portfolio.height, pw = portfolio.width * s, vw = 600 - pw;
  let sw = vw / s / ZOOM, sh = 400 / s / ZOOM;                           // size of the zoomed area, in portfolio pixels
  if (mx < pw) focus = [mx / s, my / s];                    // follow the mouse while it's on the portfolio
  let sx = constrain(focus[0] - sw / 2, 0, portfolio.width - sw), sy = constrain(focus[1] - sh / 2, 0, portfolio.height - sh);
  image(portfolio, 0, 0, pw, 400);
  image(portfolio, pw, 0, vw, 400, sx, sy, sw, sh);
  noFill(); stroke(255, 0, 0); rect(sx * s, sy * s, sw * s, sh * s);
  noStroke(); fill(0, 0, 128); rect(pw, 380, vw, 20); fill(255);
  text('Click any painting to restore it.', pw + 8, 394);
  if (mx < pw && paintingAt(mx / s, my / s) >= 0) cursor(HAND);
}

function paintingAt(x, y) { return PAINTINGS.findIndex(([n, px, py, w, h]) => x > px && x < px + w && y > py && y < py + h); }

function mousePressed() {
  mouseGame();
  let x = floor(mx - X0), y = floor(my - Y0);
  if (scene == 'open') {
    let i = floor((my - 120) / 20) + 10 * floor((mx - 30) / 280);
    if (my > 118 && my < 320 && mx > 20 && mx < 580 && i >= 0 && i < 19) pick = i; // choose a file
    if (pick >= 0 && mx > 480 && mx < 580 && my > 358 && my < 384) { queue = [pick]; nextLevel(); }
    return;
  }
  if (scene == 'final') {
    let i = paintingAt(mx * portfolio.height / 400, my * portfolio.height / 400);
    if (i >= 0 && mx < portfolio.width * 400 / portfolio.height) { queue = [i]; nextLevel(); }
    return;
  }
  if (scene == 'compare') return nextLevel();
  if (scene == 'ask') {                                                   // the dialog's Yes / No
    if (my > 220 && my < 243 && mx > 214 && mx < 289) { scene = 'compare'; picker.hide(); }
    if (my > 220 && my < 243 && mx > 311 && mx < 386) scene = 'paint';
    return;
  }
  if (mx > 575 && mx < 600 && my >= 0 && my < 22) return scene = 'ask';                 // title-bar ×
  if (mx < 58 && my >= 42 && my < 242) {                     // toolbox
    let i = floor((my - 42) / 25) * 2 + floor((mx - 8) / 25);
    if (TOOLS.includes(i)) { lastTool = tool; tool = i; }
    return;
  }
  if (mx >= 39 && mx < 263 && my > 330 && my < 365)      // palette: read the colour off the screenshot
    return col = ui.get(47 + 16 * floor((mx - 39) / 16), my < 347 ? 338 : 355).slice(0, 3);
  if (x < 0 || y < 0 || x >= pg.width || y >= pg.height) return;
  if (tool == 4) { col = pg.get(x, y).slice(0, 3); tool = lastTool; return; } // pick colour, then back to the last tool
  mark = new Mark(x, y);
  if (tool == 3) mouseReleased();                                         // fill happens on click
}

function mouseDragged() {
  mouseGame();
  if (!mark || mark.tool == 8) return;
  let p = [floor(mx - X0), floor(my - Y0)];
  if ([2, 6, 7].includes(mark.tool)) mark.pts.push(p); else mark.pts[1] = p;
}

function mouseReleased() {
  if (!mark) return;
  mark.draw(pg); marks.push(mark); redo = []; mark = null;
}

function keyPressed() { // the only four keys: + - Z Y
  if (scene != 'paint') return;
  if (key == '+' || key == '=') size[tool] = min(size[tool] + 1, 40);
  if (key == '-') size[tool] = max(size[tool] - 1, 1);
  if ((key == 'z' || key == 'Z') && marks.length) { redo.push(marks.pop()); repaint(); }
  if ((key == 'y' || key == 'Y') && redo.length) { marks.push(redo.pop()); repaint(); }
}
