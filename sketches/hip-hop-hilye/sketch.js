// ─────────────────────────────────────────────────────────────────────────────
//  HILYE OF A STRANGER  v2  —  a dynamic hilye of Ferril, written by Twitch chat
//  ARIatHOME, "SEPTEMBA 2 REMEMBA", Manhattan, 9 Sept 2026, 23:42–23:57 UTC
//
//  A hilye describes a person in words, never in image. This one is written by
//  ~1,600 messages from strangers watching him beatbox on Ari's stream.
//
//    baş makam   the name they gave him: #1 STALKER, and how it was built
//    göbek       concentric zikr rings: each word repeats along its ring for as
//                long as its share of what was said; the most-said sit innermost
//    hilal       the crescent: what they called him (India, stalker, Kumar…)
//    köşeler     eight roundels, the names he was given, counted by meaning (embedding):
//                left = how they placed him, right = how they heard him; THE STARE faces FRIEND
//    ayet        the line being said right now
//    etek        the ledger, newest first; it closes on what they saw in him
//    tezhip      the border, illuminated with the emotes they threw
//
//  Files next to sketch.js: hilye.json (chat), hilye_audio.mp3 (the 14:32 set),
//  hilye_video.mp4 (optional: the same 14:32, silent). Without it, video mode streams the
//  YouTube VOD instead (muted, synced to the same clock), so nothing heavy has to be uploaded.
//  click = play/pause · ← → = ±10 s · switch on the left or V = hilye / video · usernames left out
// ─────────────────────────────────────────────────────────────────────────────

const W = 600, H = 900;                       // design space (a hilye panel is ~2:3)
const GX = 300, GY = 330, GR = 140;            // göbek centre + radius
const PAPER = '#efe5cf', INK = '#1d1a16', GOLD = '#b08d3c', LAPIS = '#24407a', VERM = '#a8332a';
const CLS_COL = { praise: INK, craft: LAPIS, identity: VERM, doubt: '#7d776d', gaze: '#97701c', name: '#6f5a2a', other: '#5c564c' };
// göbek rings: r = radius, n = how many ranked words live on it, sz = type size. Ring 0 is the hub.
const RINGS = [{ r: 0, n: 1, sz: 30 }, { r: 44, n: 3, sz: 14 }, { r: 66, n: 5, sz: 12 }, { r: 86, n: 8, sz: 10.5 },
               { r: 104, n: 12, sz: 9.5 }, { r: 120, n: 16, sz: 8.5 }, { r: 134, n: 22, sz: 7.5 }];

let D, msgs, audio, analyser, buf, level = 0, started = false, clockT = 0, useClock = false;
let idx, lastT, wordCount, wordCls, wordSeen, wordFirst, ringState, hub, rot, layoutDirty, lastLayout;
const cw = new Map();   // char-width cache
let frieze, fPtr, thCount, thHit, hilal, ledger, ayet;
let vid, videoOK = false, mode = 'hilye';
let yt, ytOK = false, ytBox, ytLastSync = 0;
const YT_ID = 'cyo_H8cCd0I', VOD_OFFSET = 3 * 3600 + 10 * 60;   // hilye t = 0  ↔  VOD 3:10:00
const cache = {};

async function setup() {
  createCanvas(windowWidth, windowHeight);
  D = await loadJSON('hilye.json');
  msgs = D.msgs;
  textFont('Georgia');
  makeAudio(true);
  // local video if it's next to the sketch, otherwise the YouTube VOD
  fetch('hilye_video.mp4', { method: 'HEAD' }).then(r => {
    if (!r.ok) throw 0;
    vid = createVideo('hilye_video.mp4'); vid.hide(); vid.elt.muted = true; vid.elt.playsInline = true;
    vid.elt.addEventListener('loadeddata', () => (videoOK = true));
  }).catch(() => setupYouTube());
  buildFrieze();
  reset();
}

// ── state ────────────────────────────────────────────────────────────────────
function reset() {
  idx = 0; lastT = 0; wordCount = new Map(); wordCls = new Map(); wordSeen = new Map(); wordFirst = new Map();
  ringState = RINGS.map(() => new Map()); hub = null; rot = RINGS.map(() => random(TWO_PI));
  layoutDirty = true; lastLayout = 0;
  fPtr = 0; frieze.forEach(s => (s.e = null));
  thCount = new Map(); thHit = new Map(); hilal = ''; ledger = []; ayet = null;
}

function ingest(m) {
  for (const w0 of m.w) {
    const w = w0.replace(/[?!]+$/, '');
    if (w.length < 2) continue;
    wordCount.set(w, (wordCount.get(w) || 0) + 1);
    wordSeen.set(w, m.t); if (!wordFirst.has(w)) wordFirst.set(w, m.t);
    const c = wordCls.get(w) || {}; c[m.cls] = (c[m.cls] || 0) + 1; wordCls.set(w, c);
    layoutDirty = true;
  }
  for (const e of m.e) { frieze[fPtr].e = { n: e[0], k: e[1], u: e[2], t: m.t }; fPtr = (fPtr + 1) % frieze.length; }
  for (const th of m.th || []) { thCount.set(th, (thCount.get(th) || 0) + 1); thHit.set(th, m.t); }
  if (m.cls === 'identity') hilal += (hilal ? '  ✦  ' : '') + m.s;
  if (m.cls !== 'other' && m.s) { ledger.unshift(m); if (ledger.length > 40) ledger.pop(); if (m.s.split(/\s+/).length >= 3) ayet = m; }
}

function advance(t) {
  if (t < lastT - 0.5) reset();
  while (idx < msgs.length && msgs[idx].t <= t) ingest(msgs[idx++]);
  lastT = t;
}

// ── göbek layout: rank words, deal them onto rings, give each a share of its ring ──
function layout() {
  const ranked = [...wordCount.entries()].sort((a, b) => b[1] - a[1] || wordFirst.get(a[0]) - wordFirst.get(b[0]));
  hub = ranked.length ? ranked[0][0] : null;
  let k = 1;
  for (let i = 1; i < RINGS.length; i++) {
    const band = ranked.slice(k, k + RINGS[i].n); k += RINGS[i].n;
    const C = band.reduce((s, [, n]) => s + n, 0) || 1, st = ringState[i];
    for (const o of st.values()) o.tf = 0;                      // words that left this ring fade out
    for (const [w, n] of band) { const o = st.get(w) || { f: 0 }; o.tf = n / C; st.set(w, o); }
  }
  layoutDirty = false;
}

// ── draw ─────────────────────────────────────────────────────────────────────
function draw() {
  const t = currentT();
  advance(t);
  readLevel();
  if (layoutDirty && millis() - lastLayout > 200) { layout(); lastLayout = millis(); }

  if (mode === 'video' && videoOK) drawVideo(t);
  else if (mode === 'video' && ytOK) drawYouTube(t);
  else {
    if (videoOK && !vid.elt.paused) vid.elt.pause();
    if (ytBox) ytBox.style.display = 'none';
    if (ytOK && yt.getPlayerState() === 1) yt.pauseVideo();
    background('#d9ccb0');
    const s = min(width / W, height / H);
    push();
    translate((width - W * s) / 2, (height - H * s) / 2);
    scale(s);
    noStroke(); fill(PAPER); rect(0, 0, W, H);
    drawFrieze(t);
    drawBasMakam();
    drawGobek(t);
    drawHilal();
    drawCorners(t);
    drawAyet(t);
    drawEtek(t);
    pop();
  }
  drawToggle();
  if (debugOn) drawDebug(t);
  if (!started) veil('click to begin · the set is 14:32 long');
}

function drawBasMakam() {
  stroke(GOLD); strokeWeight(1); noFill(); rect(60, 46, 480, 92, 4);
  noStroke(); textAlign(CENTER, CENTER);
  fill(VERM); textStyle(BOLD); textSize(40); text(D.opening, GX, 82);
  textStyle(ITALIC); textSize(9.5); fill('#7a6a4c');
  text(D.lineage.join('   →   '), GX, 120); textStyle(NORMAL);
}

function charW(ch, sz) {
  const ck = sz + '|' + ch;
  if (!cw.has(ck)) { textSize(sz); cw.set(ck, textWidth(ch)); }
  return cw.get(ck);
}

function wordColour(w, t) {
  const c = wordCls.get(w), dom = Object.keys(c).sort((a, b) => c[b] - c[a])[0];
  const fresh = constrain(1 - (t - wordSeen.get(w)) / 3, 0, 1);
  const col = color(CLS_COL[dom]); col.setAlpha(150 + 105 * fresh);
  return col;
}

function drawGobek(t) {
  // the outer gold ring breathes with the beatbox
  noFill(); stroke(GOLD); strokeWeight(1.5 + level * 14);
  circle(GX, GY, GR * 2 + 8 + level * 10);
  strokeWeight(0.8); circle(GX, GY, GR * 2 - 6);
  const dt = min(deltaTime, 50) / 1000;
  push(); translate(GX, GY); textAlign(CENTER, CENTER); textStyle(NORMAL);

  if (hub) { noStroke(); fill(wordColour(hub, t)); textSize(RINGS[0].sz * (1 + level * 0.25)); textStyle(BOLD); text(hub, 0, 0); textStyle(NORMAL); }

  for (let i = 1; i < RINGS.length; i++) {
    const { r, sz } = RINGS[i], st = ringState[i];
    rot[i] += (i % 2 ? 1 : -1) * (0.025 + level * 0.3) * dt;      // counter-rotating, faster when he's loud
    noFill(); stroke(GOLD + '40'); strokeWeight(0.5); circle(0, 0, r * 2 + sz * 1.25);
    const live = [...st.entries()].sort((a, b) => wordFirst.get(a[0]) - wordFirst.get(b[0]));
    let tot = 0;
    for (const [, o] of live) { o.f = lerp(o.f, o.tf, 0.06); tot += o.f; }
    for (const [w, o] of live) if (o.f < 0.001 && o.tf === 0) st.delete(w);
    if (tot < 0.01) continue;
    const L = TWO_PI * r;
    let a = rot[i];
    noStroke(); textSize(sz);
    for (const [w, o] of live) {
      const span = (o.f / tot) * L;
      if (span < 2) { a += span / r; continue; }
      fill(GOLD); circle(r * cos(a), r * sin(a), 2.2);              // a gold dot between words
      fill(wordColour(w, t));
      const gap = sz * 0.55;
      let used = 4, j = 0;
      while (true) {                                                // zikr: repeat the word until its arc is full
        const ch = w[j % w.length], wch = charW(ch, sz);
        if (used + wch > span - 3) break;
        const ang = a + (used + wch / 2) / r;
        push(); rotate(ang + HALF_PI); translate(0, -r); text(ch, 0, 0); pop();
        used += wch; j++;
        if (j % w.length === 0) used += gap;                        // breath between repetitions
      }
      a += span / r;
    }
  }
  pop();
}

function drawHilal() {
  // the crescent: a band under the göbek, written with what they called him
  noFill(); stroke(VERM); strokeWeight(0.8);
  arc(GX, GY, (GR + 18) * 2, (GR + 18) * 2, radians(8), radians(172));
  arc(GX, GY, (GR + 62) * 2, (GR + 62) * 2, radians(14), radians(166));
  if (!hilal) return;
  noStroke(); textSize(11.5); textAlign(CENTER, CENTER);
  const rings = [GR + 30, GR + 48];
  // newest text ends at the right tip of the outer ring; older text runs back along inner ring
  let chars = [...hilal];
  for (let r = rings.length - 1; r >= 0; r--) {
    const R = rings[r], a0 = radians(166), a1 = radians(14);
    const cap = floor((R * (a0 - a1)) / 6.6);
    const seg = chars.slice(-cap); chars = chars.slice(0, -cap);
    let a = a0 - ((cap - seg.length) * 6.6) / R;   // right-align on the arc
    for (let i = 0; i < seg.length; i++) {
      const ch = seg[i], fresh = i > seg.length - 40 && r === rings.length - 1;
      push(); translate(GX + R * cos(a), GY + R * sin(a)); rotate(atan2(-cos(a), sin(a)));
      fill(fresh ? VERM : '#b9796e'); text(ch, 0, 0); pop();
      a -= 6.6 / R;
    }
    if (!chars.length) break;
  }
}

function drawCorners(t) {
  // two columns of four: left = how they placed him, right = how they heard him
  const names = D.themes || [], ys = [GY - 150, GY - 50, GY + 50, GY + 150];
  names.forEach((name, i) => {
    const x = i < 4 ? GX - 226 : GX + 226, y = ys[i % 4], n = thCount.get(name) || 0;
    const fresh = constrain(1 - (t - (thHit.get(name) ?? -99)) / 1.5, 0, 1);
    stroke(GOLD); strokeWeight(1 + fresh * 2);
    const f = color(GOLD); f.setAlpha(min(210, n * 9 + fresh * 80)); fill(f);
    circle(x, y, 62 + fresh * 6);
    noStroke(); fill(n ? INK : '#b3a789'); textAlign(CENTER, CENTER); textStyle(BOLD);
    let sz = 9.5; textSize(sz); while (textWidth(name) > 54 && sz > 6) textSize(--sz);
    text(name, x, y - 6); textStyle(NORMAL);
    textSize(13); text(n, x, y + 10);
  });
}

function drawAyet(t) {
  const y = 600;
  stroke(GOLD); strokeWeight(1); noFill(); rect(48, y - 26, 504, 52, 2);
  if (!ayet) return;
  const a = constrain(1 - (t - ayet.t - 3) / 3, 0.35, 1);
  const c = color(CLS_COL[ayet.cls]); c.setAlpha(255 * a);
  noStroke(); fill(c); textAlign(CENTER, CENTER); textStyle(BOLD);
  let sz = 20; textSize(sz);
  while (textWidth(ayet.s) > 480 && sz > 9) textSize(--sz);
  text(ayet.s, GX, y); textStyle(NORMAL);
}

function drawEtek(t) {
  const top = 648, bot = 846;
  stroke(GOLD); strokeWeight(1); noFill(); rect(48, top, 504, bot - top, 2);
  noStroke(); textAlign(LEFT, TOP); textSize(11);
  let y = top + 10;
  for (const m of ledger.slice(1)) {
    if (y > bot - 18) break;
    const c = color(CLS_COL[m.cls]); c.setAlpha(map(y, top, bot, 230, 40));
    fill(c);
    let s = m.s; while (textWidth(s) > 480 && s.length > 4) s = s.slice(0, -2);
    text(s === m.s ? s : s + '…', 60, y);
    y += 15;
  }
  if (t >= D.closing_t) {
    fill(PAPER); rect(49, bot - 28, 502, 27);
    fill(CLS_COL.gaze); textAlign(CENTER, BOTTOM); textStyle(ITALIC); textSize(13);
    text('— ' + D.closing + ' —', GX, bot - 8); textStyle(NORMAL);
  }
}

// ── tezhip: the emote border ─────────────────────────────────────────────────
function buildFrieze() {
  frieze = [];
  const m = 14, st = 26, z = 22;
  for (let x = m + st / 2; x < W - m; x += st) frieze.push({ x, y: m + z / 2 });
  for (let y = m + st * 1.5; y < H - m - st; y += st) frieze.push({ x: W - m - z / 2, y });
  for (let x = W - m - st / 2; x > m; x -= st) frieze.push({ x, y: H - m - z / 2 });
  for (let y = H - m - st * 1.5; y > m + st; y -= st) frieze.push({ x: m + z / 2, y });
}

function drawFrieze(t) {
  stroke(GOLD); strokeWeight(1); noFill(); rect(36, 36, W - 72, H - 72);
  for (const s of frieze) {
    if (!s.e) continue;
    const fresh = constrain(1 - (t - s.e.t) / 1.5, 0, 1);
    const z = 22 * (1 + 0.5 * fresh + level * 0.6);
    drawEmote(s.e, s.x, s.y, z);
  }
}

function drawEmote(e, x, y, z) {
  if (!e.u) {                          // typed, resolves to nothing: a ghost
    noStroke(); fill(120, 110, 90, 140); textAlign(CENTER, CENTER); textSize(6); textStyle(ITALIC);
    text(e.n, x, y); textStyle(NORMAL); return;
  }
  let c = cache[e.u];
  if (!c) {
    c = cache[e.u] = {};
    if (e.k === 'bttv') {             // BTTV sends no CORS header: draw the raw <img> instead
      const im = new Image(); im.onload = () => (c.raw = im); im.src = e.u;
    } else {
      loadImage(e.u).then(i => (c.img = i)).catch(() => (c.fail = true));
    }
  }
  const im = c.img || c.raw;
  if (!im) return;
  const r = (im.width || 1) / (im.height || 1), w = r >= 1 ? z : z * r, h = r >= 1 ? z / r : z;
  if (c.img) { imageMode(CENTER); image(c.img, x, y, w, h); imageMode(CORNER); }
  else drawingContext.drawImage(c.raw, x - w / 2, y - h / 2, w, h);
}

// ── time + sound ─────────────────────────────────────────────────────────────
function currentT() {
  if (useClock) { if (started && isLooping()) clockT += deltaTime / 1000; return clockT; }
  return audio ? audio.currentTime : 0;
}

function readLevel() {
  if (!analyser) return;
  analyser.getByteTimeDomainData(buf);
  let sum = 0; for (const v of buf) sum += ((v - 128) / 128) ** 2;
  level = lerp(level, constrain(sqrt(sum / buf.length) * 3, 0, 1), 0.3);
}

// The mp3 may live on another origin (OpenProcessing serves uploads from a CDN). Routing a
// cross-origin <audio> through WebAudio without CORS plays silence, so: try with CORS first;
// if that load fails, fall back to plain playback and skip the analyser (no ring breathing).
let audioCORS = true;
function makeAudio(cors) {
  audioCORS = cors;
  audio = new Audio(); if (cors) audio.crossOrigin = 'anonymous';
  audio.preload = 'auto'; audio.src = 'hilye_audio.mp3';
  audio.addEventListener('error', () => {
    console.log('audio error', cors ? '(cors)' : '(plain)', audio.src);
    if (cors) makeAudio(false); else useClock = true;
  });
}

function startAudio() {
  started = true;
  if (useClock) return;
  console.log('audio', audio.currentSrc || audio.src, 'cors:', audioCORS, 'ready:', audio.readyState);
  if (!analyser && audioCORS) {
    try {
      const ac = new AudioContext(), src = ac.createMediaElementSource(audio);
      analyser = ac.createAnalyser(); analyser.fftSize = 1024; buf = new Uint8Array(analyser.fftSize);
      src.connect(analyser); analyser.connect(ac.destination);
    } catch (e) { console.log('no analyser', e); }
  }
  audio.play().catch(() => (useClock = true));
}

function mousePressed() {
  if (overToggle()) return toggleMode();
  if (!started) return startAudio();
  if (useClock) return isLooping() ? noLoop() : loop();
  audio.paused ? audio.play() : audio.pause();
}

let debugOn = false;
function drawDebug(t) {
  const a = audio || {}, e = a.error;
  const lines = [`t ${nf(t, 1, 2)}  useClock ${useClock}  started ${started}`,
    `audio cors ${audioCORS}  ready ${a.readyState}  net ${a.networkState}  paused ${a.paused}  time ${nf(a.currentTime || 0, 1, 2)}`,
    `err ${e ? e.code + ' ' + (e.message || '') : 'none'}  analyser ${!!analyser}  level ${nf(level, 1, 3)}`,
    `src ${(a.currentSrc || a.src || '').slice(0, 110)}`];
  noStroke(); fill(0, 200); rect(70, 8, width - 80, 74);
  fill(255); textAlign(LEFT, TOP); textSize(12); textStyle(NORMAL);
  lines.forEach((l, i) => text(l, 78, 14 + i * 16));
}

function keyPressed() {
  if (key === 'd' || key === 'D') { debugOn = !debugOn; return; }
  if (key === 'v' || key === 'V') return toggleMode();
  const d = key === 'ArrowRight' ? 10 : key === 'ArrowLeft' ? -10 : 0;
  if (!d) return;
  if (useClock) clockT = constrain(clockT + d, 0, D.end); else audio.currentTime = constrain(audio.currentTime + d, 0, D.end);
}

function veil(msg) {
  fill(239, 229, 207, 200); noStroke(); rect(0, 0, width, height);
  fill(INK); textAlign(CENTER, CENTER); textSize(18); textStyle(ITALIC); text(msg, width / 2, height / 2); textStyle(NORMAL);
}

// ── video mode: the same 14:32, silent, slaved to the audio clock ──────────────
function drawVideo(t) {
  background(12);
  const e = vid.elt, playing = started && (useClock ? isLooping() : !audio.paused);
  if (abs(e.currentTime - t) > 0.3) e.currentTime = t;
  if (playing && e.paused) e.play().catch(() => {});
  if (!playing && !e.paused) e.pause();
  const r = (e.videoWidth || 16) / (e.videoHeight || 9), w = min(width, height * r), h = w / r;
  image(vid, (width - w) / 2, (height - h) / 2, w, h);
}

// ── YouTube fallback: the original VOD, muted, slaved to the audio clock ─────
function setupYouTube() {
  if (ytBox) return;
  ytBox = document.createElement('div');
  Object.assign(ytBox.style, { position: 'fixed', display: 'none', pointerEvents: 'none', zIndex: 5 });
  const inner = document.createElement('div'); inner.id = 'yt-hilye'; ytBox.appendChild(inner);
  document.body.appendChild(ytBox);
  window.onYouTubeIframeAPIReady = () => {
    yt = new YT.Player('yt-hilye', {
      videoId: YT_ID, width: '100%', height: '100%',
      playerVars: { start: VOD_OFFSET, controls: 0, mute: 1, playsinline: 1, rel: 0, modestbranding: 1, disablekb: 1, cc_load_policy: 0, iv_load_policy: 3 },
      events: { onReady: () => { yt.mute(); ytOK = true; } },
    });
  };
  const tag = document.createElement('script'); tag.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(tag);
}

function drawYouTube(t) {
  background(12);
  const w = min(width - 2 * (TG.x + TG.w + 14), height * 16 / 9), h = w * 9 / 16;   // leave the switch clear
  Object.assign(ytBox.style, { display: 'block', left: (width - w) / 2 + 'px', top: (height - h) / 2 + 'px', width: w + 'px', height: h + 'px' });
  const f = ytBox.querySelector('iframe'); if (f) { f.style.width = '100%'; f.style.height = '100%'; }
  const playing = started && (useClock ? isLooping() : !audio.paused), st = yt.getPlayerState();
  if (millis() - ytLastSync > 500) {
    ytLastSync = millis();
    if (abs(yt.getCurrentTime() - (VOD_OFFSET + t)) > 0.8) yt.seekTo(VOD_OFFSET + t, true);
  }
  if (playing && st !== 1 && st !== 3) yt.playVideo();
  if (!playing && st === 1) yt.pauseVideo();
}

// ── the switch, left edge, outside the panel ─────────────────────────────────
const TG = { x: 18, w: 26, h: 74 };
function haveVideo() { return videoOK || ytOK; }
function overToggle() {
  if (!haveVideo()) return false;
  const y = height / 2 - TG.h / 2;
  return mouseX > TG.x - 12 && mouseX < TG.x + TG.w + 12 && mouseY > y - 22 && mouseY < y + TG.h + 22;
}
function toggleMode() { if (haveVideo()) mode = mode === 'hilye' ? 'video' : 'hilye'; }
function drawToggle() {
  if (!haveVideo()) return;
  const y = height / 2 - TG.h / 2, onVideo = mode === 'video', cx = TG.x + TG.w / 2;
  const ink = onVideo ? '#efe5cf' : INK;
  noFill(); stroke(GOLD); strokeWeight(1.2); rect(TG.x, y, TG.w, TG.h, TG.w / 2);
  noStroke(); fill(GOLD); circle(cx, onVideo ? y + TG.h - TG.w / 2 : y + TG.w / 2, TG.w - 8);
  textAlign(CENTER, CENTER); textSize(9); textStyle(BOLD);
  fill(ink); globalAlpha(onVideo ? 0.45 : 1); text('HILYE', cx, y - 11);
  globalAlpha(onVideo ? 1 : 0.45); text('VIDEO', cx, y + TG.h + 11); globalAlpha(1); textStyle(NORMAL);
}
function globalAlpha(a) { drawingContext.globalAlpha = a; }

function windowResized() { resizeCanvas(windowWidth, windowHeight); }
