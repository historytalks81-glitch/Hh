export const W = 1080;
export const H = 1920;
export const DURATION_SECONDS = 17.789;

const FONT_STACK =
  '"Inter", "Liberation Sans", "DejaVu Sans", system-ui, -apple-system, sans-serif';

interface AmbientMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  warm: boolean;
}

interface DustParticle {
  ox: number;
  oy: number;
  delay: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  tone: number;
}

interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

type CharacterType =
  | 'ironman_masked'
  | 'ironman_tony'
  | 'spidey'
  | 'spidey_unmasked'
  | 'strange'
  | 'nebula'
  | 'cap'
  | 'thor'
  | 'guardian';

type Expression = 'neutral' | 'sad' | 'shock' | 'angry' | 'closed' | 'calm' | 'teary';

interface CharacterOpts {
  type?: CharacterType;
  x?: number;
  y?: number;
  scale?: number;
  yaw?: number;
  headTilt?: number;
  bob?: number;
  expr?: Expression;
  leftArm?: number;
  rightArm?: number;
  leftElbow?: number;
  rightElbow?: number;
  alpha?: number;
  scuffs?: boolean;
  sitting?: boolean;
  dustAmount?: number;
  t?: number;
}

const clamp = (v: number, a: number, b: number): number =>
  Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const norm = (t: number, a: number, b: number): number =>
  clamp((t - a) / (b - a), 0, 1);
const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutBack = (t: number): number => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const randAmbient = mulberry32(2026);
const ambientMotes: AmbientMote[] = Array.from({ length: 85 }, () => ({
  x: randAmbient() * W,
  y: randAmbient() * H,
  r: 1.5 + randAmbient() * 5.0,
  vx: 16 + randAmbient() * 40,
  vy: -8 - randAmbient() * 18,
  alpha: 0.22 + randAmbient() * 0.58,
  warm: randAmbient() > 0.3,
}));

function makeDustCloud(
  seed: number,
  cx: number,
  cy: number,
  w: number,
  h: number,
  count = 110
): DustParticle[] {
  const r = mulberry32(seed);
  return Array.from({ length: count }, () => ({
    ox: cx + (r() - 0.5) * w,
    oy: cy + (r() - 0.5) * h,
    delay: r() * 0.38,
    vx: 140 + r() * 380,
    vy: -85 - r() * 220,
    size: 5 + r() * 13,
    rot: r() * Math.PI * 2,
    vrot: (r() - 0.5) * 7,
    tone: r(),
  }));
}

const dustCap = makeDustCloud(101, -305, 110, 150, 320, 95);
const dustThor = makeDustCloud(102, -150, 100, 150, 320, 95);
const dustSpidey = makeDustCloud(103, 155, 110, 150, 320, 95);
const dustStrange = makeDustCloud(104, 305, 100, 150, 320, 95);

const dustFallen1 = makeDustCloud(201, -310, 100, 150, 330, 110);
const dustFallen2 = makeDustCloud(202, -105, 95, 150, 330, 110);
const dustFallen3 = makeDustCloud(203, 105, 100, 150, 330, 110);
const dustFallen4 = makeDustCloud(204, 310, 105, 150, 330, 110);

const SUBTITLES: SubtitleCue[] = [
  { start: 0.05, end: 0.80, text: 'what if only' },
  { start: 0.80, end: 1.55, text: 'iron man' },
  { start: 1.55, end: 2.55, text: 'survived the snap?' },
  { start: 2.85, end: 3.60, text: 'not half' },
  { start: 3.60, end: 4.35, text: 'the avengers,' },
  { start: 4.48, end: 5.75, text: 'just tony stark.' },
  { start: 6.20, end: 7.20, text: 'day one,' },
  { start: 7.55, end: 8.35, text: 'titan is' },
  { start: 8.35, end: 9.25, text: 'dead silent.' },
  { start: 9.45, end: 10.15, text: 'spider-man,' },
  { start: 10.15, end: 10.70, text: 'strange,' },
  { start: 10.70, end: 11.25, text: 'the guardians,' },
  { start: 11.25, end: 11.90, text: 'even nebula,' },
  { start: 11.95, end: 12.95, text: 'all dust.' },
  { start: 13.25, end: 14.20, text: 'no captain marvel' },
  { start: 14.20, end: 15.15, text: 'is coming either.' },
  { start: 15.45, end: 16.30, text: 'tony is' },
  { start: 16.30, end: 17.55, text: 'completely alone.' },
];

function lerpColor(hexA: string, hexB: string, t: number): string {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return `rgb(${Math.round(lerp(ar, br, t))},${Math.round(lerp(ag, bg, t))},${Math.round(lerp(ab, bb, t))})`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill?: string | CanvasGradient,
  stroke?: string,
  lw = 6
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  col: string
): void {
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    const a2 = a + Math.PI / 5;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.lineTo(cx + Math.cos(a2) * r * 0.42, cy + Math.sin(a2) * r * 0.42);
  }
  ctx.closePath();
  ctx.fill();
}

function drawLowPolyCliff(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  h: number,
  lightCol: string,
  darkCol: string
): void {
  ctx.fillStyle = lightCol;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x + w * 0.25, baseY - h);
  ctx.lineTo(x + w * 0.68, baseY - h * 0.72);
  ctx.lineTo(x + w, baseY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = darkCol;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.25, baseY - h);
  ctx.lineTo(x + w * 0.45, baseY);
  ctx.lineTo(x + w, baseY);
  ctx.lineTo(x + w * 0.68, baseY - h * 0.72);
  ctx.closePath();
  ctx.fill();
}

function drawRock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  dusk = 0
): void {
  // Soft ambient occlusion shadow
  ctx.fillStyle = 'rgba(18, 6, 4, 0.52)';
  ctx.beginPath();
  ctx.ellipse(x + 5, y + s * 0.36, s * 1.15, s * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = lerpColor('#471b10', '#1d090d', dusk);
  ctx.beginPath();
  ctx.moveTo(x - s, y + s * 0.2);
  ctx.lineTo(x - s * 0.55, y - s * 0.45);
  ctx.lineTo(x + s * 0.3, y - s * 0.55);
  ctx.lineTo(x + s, y + s * 0.15);
  ctx.lineTo(x + s * 0.2, y + s * 0.42);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = lerpColor('#873b22', '#3d171a', dusk);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.55, y - s * 0.45);
  ctx.lineTo(x + s * 0.3, y - s * 0.55);
  ctx.lineTo(x + s * 0.1, y + s * 0.05);
  ctx.lineTo(x - s, y + s * 0.2);
  ctx.closePath();
  ctx.fill();

  // Warm rim highlight edge
  ctx.strokeStyle = lerpColor('rgba(255, 190, 120, 0.35)', 'rgba(255, 130, 90, 0.16)', dusk);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.55, y - s * 0.45);
  ctx.lineTo(x + s * 0.3, y - s * 0.55);
  ctx.stroke();
}

// Multi-plane parallax Titan background matching reference depth
function drawTitanBackground(
  ctx: CanvasRenderingContext2D,
  camX = 0,
  camY = 0,
  zoom = 1.0,
  dusk = 0.0
): void {
  // Layer 0: Atmospheric sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, lerpColor('#b9522e', '#2f1628', dusk));
  sky.addColorStop(0.42, lerpColor('#e68a4c', '#7a3133', dusk));
  sky.addColorStop(0.74, lerpColor('#c25d31', '#481b1e', dusk));
  sky.addColorStop(1, lerpColor('#4f1e14', '#16080c', dusk));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Layer 1: Far parallax (Moon + Ringed Planet + Haze)
  ctx.save();
  const z1 = 1 + (zoom - 1) * 0.3;
  ctx.translate(W / 2, H / 2);
  ctx.scale(z1, z1);
  ctx.translate(-W / 2 - camX * 0.25, -H / 2 - camY * 0.25);

  const moonX = 270;
  const moonY = 500;
  const moonGlow = ctx.createRadialGradient(moonX, moonY, 60, moonX, moonY, 380);
  moonGlow.addColorStop(0, 'rgba(255, 240, 210, 0.58)');
  moonGlow.addColorStop(1, 'rgba(255, 190, 130, 0)');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 380, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = dusk > 0.4 ? '#d4b898' : '#f7e6c4';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 178, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(835, 470);
  ctx.rotate(-0.28);
  ctx.strokeStyle = 'rgba(255, 224, 185, 0.42)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(0, 0, 220, 44, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 178, 32, 0, 0, Math.PI * 2);
  ctx.stroke();
  const plGrad = ctx.createRadialGradient(-25, -25, 10, 0, 0, 95);
  plGrad.addColorStop(0, '#f7a160');
  plGrad.addColorStop(1, '#9c3a22');
  ctx.fillStyle = plGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 88, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // Layer 2: Midground parallax (Curved Alien Arch + Ruins)
  ctx.save();
  const z2 = 1 + (zoom - 1) * 0.7;
  ctx.translate(W / 2, H / 2);
  ctx.scale(z2, z2);
  ctx.translate(-W / 2 - camX * 0.7, -H / 2 - camY * 0.7);

  ctx.fillStyle = lerpColor('#a84826', '#421a21', dusk);
  const spires: number[][] = [
    [70, 1290, 150, 900, 250, 1290],
    [790, 1270, 875, 720, 1000, 1270],
    [610, 1290, 720, 950, 815, 1290],
  ];
  for (const s of spires) {
    ctx.beginPath();
    ctx.moveTo(s[0], s[1]);
    ctx.lineTo(s[2], s[3]);
    ctx.lineTo(s[4], s[5]);
    ctx.closePath();
    ctx.fill();
  }

  ctx.save();
  ctx.translate(560, 1220);
  const archR = 785;
  ctx.strokeStyle = lerpColor('#b96234', '#522424', dusk);
  ctx.lineWidth = 76;
  ctx.beginPath();
  ctx.arc(0, 0, archR, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();

  ctx.strokeStyle = lerpColor('#e8995a', '#803a32', dusk);
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(0, 0, archR - 26, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();

  for (let a = Math.PI * 1.16; a <= Math.PI * 1.85; a += 0.11) {
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = lerpColor('#8c3c20', '#381519', dusk);
    ctx.fillRect(archR - 50, -11, 100, 22);
    ctx.fillStyle = lerpColor('#ed9f5f', '#853f34', dusk);
    ctx.fillRect(archR - 48, -9, 96, 6);
    ctx.restore();
  }
  ctx.restore();

  ctx.fillStyle = lerpColor('#9c4424', '#401a1e', dusk);
  ctx.fillRect(790, 760, 130, 560);
  ctx.fillStyle = lerpColor('#632414', '#240c10', dusk);
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 3; col++) {
      ctx.fillRect(808 + col * 36, 795 + row * 68, 22, 36);
    }
  }
  ctx.restore();

  // Layer 3: Foreground ground & cliffs
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2 - camX, -H / 2 - camY);

  drawLowPolyCliff(
    ctx,
    -80,
    1340,
    300,
    460,
    lerpColor('#943c20', '#3b151a', dusk),
    lerpColor('#612314', '#210b10', dusk)
  );
  drawLowPolyCliff(
    ctx,
    840,
    1340,
    330,
    480,
    lerpColor('#8a371e', '#361318', dusk),
    lerpColor('#541d10', '#1d090d', dusk)
  );

  const groundY = 1280;
  const grd = ctx.createLinearGradient(0, groundY, 0, H + 120);
  grd.addColorStop(0, lerpColor('#a84a26', '#40191a', dusk));
  grd.addColorStop(0.4, lerpColor('#87361a', '#2d1012', dusk));
  grd.addColorStop(1, lerpColor('#47190d', '#120508', dusk));
  ctx.fillStyle = grd;
  ctx.fillRect(-260, groundY, W + 520, H - groundY + 340);

  // Subtle horizon atmospheric haze bar to push background back
  const haze = ctx.createLinearGradient(0, groundY - 120, 0, groundY + 60);
  haze.addColorStop(0, 'rgba(255, 175, 110, 0)');
  haze.addColorStop(0.55, lerpColor('rgba(255, 165, 100, 0.24)', 'rgba(130, 50, 60, 0.20)', dusk));
  haze.addColorStop(1, 'rgba(255, 175, 110, 0)');
  ctx.fillStyle = haze;
  ctx.fillRect(-260, groundY - 120, W + 520, 180);

  ctx.strokeStyle = 'rgba(35, 12, 8, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(140, 1480);
  ctx.lineTo(310, 1525);
  ctx.lineTo(260, 1610);
  ctx.moveTo(310, 1525);
  ctx.lineTo(490, 1560);
  ctx.moveTo(760, 1450);
  ctx.lineTo(660, 1530);
  ctx.lineTo(810, 1640);
  ctx.stroke();

  const rocks: [number, number, number][] = [
    [190, 1410, 38],
    [285, 1460, 26],
    [790, 1425, 44],
    [685, 1475, 24],
    [410, 1515, 30],
    [585, 1535, 34],
    [150, 1590, 48],
    [890, 1575, 50],
  ];
  for (const [rx, ry, rs] of rocks) {
    drawRock(ctx, rx, ry, rs, dusk);
  }
  ctx.restore();
}

function drawFoot(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.beginPath();
  ctx.moveTo(x - 21, y + 6);
  ctx.lineTo(x + 21, y + 6);
  ctx.lineTo(x + 11, y - 14);
  ctx.lineTo(x - 11, y - 14);
  ctx.closePath();
  ctx.fill();
}

function drawJointedArm(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  side: number,
  shoulderAngle: number,
  elbowAngle: number,
  col: string,
  handCol: string
): void {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(shoulderAngle * side);

  // Upper arm (thick outlined capsule)
  ctx.strokeStyle = '#140b0b';
  ctx.lineWidth = 25;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(side * 24, 44);
  ctx.stroke();
  ctx.strokeStyle = col;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(side * 24, 44);
  ctx.stroke();

  // Elbow joint
  ctx.translate(side * 24, 44);
  ctx.rotate(elbowAngle * side);

  // Forearm
  ctx.strokeStyle = '#140b0b';
  ctx.lineWidth = 23;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(side * 22, 42);
  ctx.stroke();
  ctx.strokeStyle = col;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(side * 22, 42);
  ctx.stroke();

  // Elbow cap
  ctx.fillStyle = '#140b0b';
  ctx.beginPath();
  ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Hand
  ctx.fillStyle = handCol;
  ctx.strokeStyle = '#140b0b';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(side * 25, 48, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawFaceRig(
  ctx: CanvasRenderingContext2D,
  headY: number,
  expr: Expression,
  t: number
): void {
  const blink = Math.sin(t * 2.1 + 0.7) > 0.985 && expr !== 'shock' && expr !== 'teary';
  ctx.strokeStyle = '#140b0b';
  ctx.fillStyle = '#140b0b';
  ctx.lineCap = 'round';

  // Eyebrows (expressive thick bars)
  ctx.lineWidth = 9.5;
  ctx.beginPath();
  if (expr === 'sad' || expr === 'teary') {
    ctx.moveTo(-62, headY - 18);
    ctx.lineTo(-16, headY - 36);
    ctx.moveTo(62, headY - 18);
    ctx.lineTo(16, headY - 36);
  } else if (expr === 'shock') {
    ctx.moveTo(-60, headY - 30);
    ctx.lineTo(-16, headY - 40);
    ctx.moveTo(60, headY - 30);
    ctx.lineTo(16, headY - 40);
  } else if (expr === 'angry') {
    ctx.moveTo(-60, headY - 34);
    ctx.lineTo(-16, headY - 16);
    ctx.moveTo(60, headY - 34);
    ctx.lineTo(16, headY - 16);
  } else {
    ctx.moveTo(-56, headY - 26);
    ctx.lineTo(-18, headY - 26);
    ctx.moveTo(56, headY - 26);
    ctx.lineTo(18, headY - 26);
  }
  ctx.stroke();

  // Eyes
  if (expr === 'closed' || blink) {
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-50, headY + 5);
    ctx.quadraticCurveTo(-36, headY + 17, -22, headY + 5);
    ctx.moveTo(22, headY + 5);
    ctx.quadraticCurveTo(36, headY + 17, 50, headY + 5);
    ctx.stroke();
  } else if (expr === 'shock') {
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(-36, headY + 4, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(36, headY + 4, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#140b0b';
    ctx.beginPath();
    ctx.arc(-36, headY + 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(36, headY + 4, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#140b0b';
    ctx.beginPath();
    ctx.ellipse(-36, headY + 4, 9.5, 11.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(36, headY + 4, 9.5, 11.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-39, headY - 1, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(33, headY - 1, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cyan tear streaks for emotional beats (matching reference Spider-Man/Tony acting!)
  if (expr === 'teary') {
    const tearFall = (t * 28) % 24;
    ctx.fillStyle = 'rgba(110, 225, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(-36, headY + 20 + tearFall * 0.4, 4.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(36, headY + 24 + tearFall * 0.4, 4.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mouth
  ctx.strokeStyle = '#140b0b';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  if (expr === 'sad' || expr === 'closed' || expr === 'teary') {
    ctx.moveTo(-16, headY + 56);
    ctx.quadraticCurveTo(0, headY + 44, 16, headY + 56);
  } else if (expr === 'shock') {
    ctx.moveTo(-16, headY + 54);
    ctx.quadraticCurveTo(-5, headY + 47, 0, headY + 54);
    ctx.quadraticCurveTo(6, headY + 61, 16, headY + 54);
  } else {
    ctx.moveTo(-14, headY + 52);
    ctx.lineTo(14, headY + 52);
  }
  ctx.stroke();
}

function drawCharacter(
  ctx: CanvasRenderingContext2D,
  opts: CharacterOpts
): void {
  const {
    type = 'ironman_masked',
    x = W / 2,
    y = 1360,
    scale = 1.0,
    yaw = 0.25,
    headTilt = 0,
    bob = 0,
    expr = 'neutral',
    leftArm = 0.25,
    rightArm = -0.25,
    leftElbow = 0.12,
    rightElbow = -0.12,
    alpha = 1.0,
    scuffs = false,
    sitting = false,
    t = 0,
  } = opts;

  if (alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Real soft ground ambient occlusion shadow
  const sh = ctx.createRadialGradient(0, 10, 10, 0, 10, 96);
  sh.addColorStop(0, 'rgba(15, 5, 4, 0.60)');
  sh.addColorStop(1, 'rgba(15, 5, 4, 0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(0, 12, 96, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  const extX = yaw * 26;
  const extY = 5;
  const bodyY = (sitting ? -145 : -180) + bob;
  const headY = bodyY - 122 + bob * 0.4;

  const legColors: Record<CharacterType, string> = {
    ironman_masked: '#6e161d',
    ironman_tony: '#6e161d',
    spidey: '#1c44ad',
    spidey_unmasked: '#1c44ad',
    strange: '#18243b',
    nebula: '#2d202d',
    cap: '#1d2d4a',
    thor: '#1d2433',
    guardian: '#3b241d',
  };

  ctx.strokeStyle = legColors[type];
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (!sitting) {
    ctx.beginPath();
    ctx.moveTo(-36, bodyY + 95);
    ctx.lineTo(-46, -42);
    ctx.lineTo(-44, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(36, bodyY + 95);
    ctx.lineTo(46, -42);
    ctx.lineTo(44, 0);
    ctx.stroke();
    ctx.fillStyle = '#241414';
    drawFoot(ctx, -46, 4);
    drawFoot(ctx, 46, 4);
  } else {
    ctx.fillStyle = '#471c12';
    ctx.beginPath();
    ctx.ellipse(0, -10, 96, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#180907';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = legColors[type];
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(-36, bodyY + 85);
    ctx.lineTo(-68, -28);
    ctx.lineTo(-56, 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(36, bodyY + 85);
    ctx.lineTo(68, -28);
    ctx.lineTo(56, 8);
    ctx.stroke();
    ctx.fillStyle = '#241414';
    drawFoot(ctx, -56, 10);
    drawFoot(ctx, 56, 10);
  }

  if (type === 'strange' || type === 'thor') {
    ctx.fillStyle = '#b51d26';
    ctx.strokeStyle = '#140b0b';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-74, bodyY - 58);
    ctx.lineTo(74, bodyY - 58);
    ctx.lineTo(94, bodyY + 115);
    ctx.lineTo(-94, bodyY + 115);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Thick 2.5D extruded dark torso slab
  drawRoundedRect(
    ctx,
    -68 + extX,
    bodyY - 68 + extY,
    136,
    174,
    46,
    '#1b100f',
    '#100808',
    8
  );

  // Shaded torso gradient for directional 3D lighting (key light top-left)
  const suitBase: Record<CharacterType, [string, string]> = {
    ironman_masked: ['#e32d37', '#8f1119'],
    ironman_tony: ['#e32d37', '#8f1119'],
    spidey: ['#295bd4', '#14317d'],
    spidey_unmasked: ['#295bd4', '#14317d'],
    strange: ['#255bb0', '#122f5e'],
    nebula: ['#ad2f5a', '#631731'],
    cap: ['#2259c4', '#112f6e'],
    thor: ['#2a3f66', '#141f33'],
    guardian: ['#822e2e', '#471515'],
  };
  const [sLight, sDark] = suitBase[type];
  const torsoGrad = ctx.createLinearGradient(-68, bodyY - 68, 68, bodyY + 106);
  torsoGrad.addColorStop(0, sLight);
  torsoGrad.addColorStop(1, sDark);

  drawRoundedRect(ctx, -68, bodyY - 68, 136, 174, 46, torsoGrad, '#140b0b', 8);

  // Warm rim highlight inside torso top-left edge
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 215, 165, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-58, bodyY + 20);
  ctx.lineTo(-58, bodyY - 38);
  ctx.quadraticCurveTo(-58, bodyY - 58, -28, bodyY - 58);
  ctx.stroke();
  ctx.restore();

  if (type === 'ironman_masked' || type === 'ironman_tony') {
    const abGrad = ctx.createLinearGradient(-40, bodyY - 6, 40, bodyY + 68);
    abGrad.addColorStop(0, '#ffd452');
    abGrad.addColorStop(1, '#c98e14');
    drawRoundedRect(ctx, -40, bodyY - 6, 80, 74, 10, abGrad, '#140b0b', 5);
    ctx.strokeStyle = '#140b0b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-38, bodyY + 18);
    ctx.lineTo(38, bodyY + 18);
    ctx.moveTo(-38, bodyY + 42);
    ctx.lineTo(38, bodyY + 42);
    ctx.stroke();

    // Glowing Arc Reactor with bloom
    const rx = 0;
    const ry = bodyY - 34;
    const pulse = 0.85 + 0.15 * Math.sin(t * 5);
    const glow = ctx.createRadialGradient(rx, ry, 4, rx, ry, 62 * pulse);
    glow.addColorStop(0, 'rgba(145, 248, 255, 0.98)');
    glow.addColorStop(0.38, 'rgba(56, 189, 248, 0.48)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(rx, ry, 62 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#a8f6ff';
    ctx.strokeStyle = '#140b0b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(rx, ry, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(rx, ry, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'spidey' || type === 'spidey_unmasked') {
    drawRoundedRect(ctx, -38, bodyY - 64, 76, 152, 22, '#d62222', '#140b0b', 4);
    ctx.strokeStyle = '#140b0b';
    ctx.lineWidth = 2.5;
    for (let wy = bodyY - 10; wy <= bodyY + 55; wy += 24) {
      ctx.beginPath();
      ctx.moveTo(-36, wy);
      ctx.quadraticCurveTo(0, wy + 8, 36, wy);
      ctx.stroke();
    }
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.ellipse(0, bodyY - 22, 10, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 8, bodyY - 24);
      ctx.lineTo(s * 30, bodyY - 40);
      ctx.moveTo(s * 8, bodyY - 20);
      ctx.lineTo(s * 34, bodyY - 20);
      ctx.moveTo(s * 8, bodyY - 16);
      ctx.lineTo(s * 30, bodyY + 2);
      ctx.stroke();
    }
  } else if (type === 'strange') {
    ctx.fillStyle = '#d1a226';
    ctx.fillRect(-66, bodyY + 34, 132, 16);
    ctx.fillStyle = '#c41d26';
    ctx.strokeStyle = '#140b0b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-64, bodyY - 42);
    ctx.lineTo(-32, bodyY - 82);
    ctx.lineTo(-14, bodyY - 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(64, bodyY - 42);
    ctx.lineTo(32, bodyY - 82);
    ctx.lineTo(14, bodyY - 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e6b835';
    ctx.beginPath();
    ctx.arc(0, bodyY - 38, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'nebula') {
    ctx.fillStyle = '#3a1a26';
    ctx.fillRect(-66, bodyY + 42, 132, 16);
    ctx.fillStyle = '#f8d0de';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0, bodyY - 24 + i * 24, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'cap') {
    ctx.fillStyle = '#d62222';
    ctx.fillRect(-38, bodyY + 6, 76, 44);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-20, bodyY + 6, 14, 44);
    ctx.fillRect(6, bodyY + 6, 14, 44);
    drawStar(ctx, 0, bodyY - 26, 16, '#f8fafc');
  } else if (type === 'thor') {
    ctx.fillStyle = '#cfd8e3';
    ctx.strokeStyle = '#140b0b';
    ctx.lineWidth = 3.5;
    for (let row = 0; row < 3; row++) {
      for (const sx of [-28, 28]) {
        ctx.beginPath();
        ctx.arc(sx, bodyY - 30 + row * 34, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  } else if (type === 'guardian') {
    ctx.fillStyle = '#3b241d';
    ctx.fillRect(-24, bodyY - 64, 48, 164);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-64, bodyY + 34, 128, 14);
  }

  const handColors: Record<CharacterType, string> = {
    ironman_masked: '#f0b829',
    ironman_tony: '#f0b829',
    spidey: '#d62222',
    spidey_unmasked: '#d62222',
    strange: '#f5e4d4',
    nebula: '#7c9cd9',
    cap: '#b82525',
    thor: '#f2e4cf',
    guardian: '#334155',
  };

  drawJointedArm(ctx, -68, bodyY - 40, -1, leftArm, leftElbow, sLight, handColors[type]);
  drawJointedArm(ctx, 68, bodyY - 40, 1, rightArm, rightElbow, sLight, handColors[type]);

  // --- HEAD GROUP (Supports expressive headTilt!) ---
  ctx.save();
  ctx.translate(0, headY);
  ctx.rotate(headTilt);

  const headRx = 114;
  const headRy = 104;
  if (type === 'thor') {
    ctx.fillStyle = '#e5c13b';
    ctx.strokeStyle = '#140b0b';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-124, -8);
    ctx.quadraticCurveTo(-124, -122, 0, -122);
    ctx.quadraticCurveTo(124, -122, 124, -8);
    ctx.lineTo(132, 78);
    ctx.lineTo(-132, 78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Dark extruded head rim
  ctx.fillStyle = '#1b100f';
  ctx.strokeStyle = '#100808';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(extX, extY, headRx, headRy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Shaded radial face gradient for 3D spherical feel
  const facePalettes: Record<CharacterType, [string, string]> = {
    ironman_masked: ['#e32d37', '#941118'],
    ironman_tony: ['#fff7ee', '#e0cab5'],
    spidey: ['#eb2a2a', '#991212'],
    spidey_unmasked: ['#fff7ee', '#e0cab5'],
    strange: ['#fff2e4', '#dbbe9f'],
    nebula: ['#96b7f2', '#5270ab'],
    cap: ['#fff9f2', '#ded1c1'],
    thor: ['#fff7ee', '#e0ceba'],
    guardian: ['#9aa6ba', '#535e70'],
  };
  const [fLight, fDark] = facePalettes[type];
  const fGrad = ctx.createRadialGradient(-34, -36, 16, 0, 0, 122);
  fGrad.addColorStop(0, fLight);
  fGrad.addColorStop(1, fDark);

  ctx.fillStyle = fGrad;
  ctx.strokeStyle = '#140b0b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.ellipse(0, 0, headRx, headRy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (type === 'ironman_masked') {
    const fpGrad = ctx.createLinearGradient(-70, -70, 70, 80);
    fpGrad.addColorStop(0, '#ffd859');
    fpGrad.addColorStop(1, '#c98e14');
    ctx.fillStyle = fpGrad;
    ctx.strokeStyle = '#140b0b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-78, -48);
    ctx.lineTo(-42, -76);
    ctx.lineTo(-16, -56);
    ctx.lineTo(16, -56);
    ctx.lineTo(42, -76);
    ctx.lineTo(78, -48);
    ctx.lineTo(68, 62);
    ctx.quadraticCurveTo(0, 98, -68, 62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const eyeGlow = ctx.createRadialGradient(0, -2, 10, 0, -2, 95);
    eyeGlow.addColorStop(0, 'rgba(155, 245, 255, 0.52)');
    eyeGlow.addColorStop(1, 'rgba(155, 245, 255, 0)');
    ctx.fillStyle = eyeGlow;
    ctx.beginPath();
    ctx.arc(0, -2, 95, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#dffbff';
    ctx.strokeStyle = '#140b0b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-64, -12);
    ctx.lineTo(-14, -2);
    ctx.lineTo(-18, 14);
    ctx.lineTo(-60, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(64, -12);
    ctx.lineTo(14, -2);
    ctx.lineTo(18, 14);
    ctx.lineTo(60, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-28, 54);
    ctx.lineTo(28, 54);
    ctx.stroke();
  } else if (type === 'spidey') {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, headRx - 4, headRy - 4, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = '#140b0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -headRy);
    ctx.lineTo(0, headRy);
    ctx.moveTo(-headRx, 0);
    ctx.lineTo(headRx, 0);
    ctx.moveTo(-90, -80);
    ctx.lineTo(90, 80);
    ctx.moveTo(90, -80);
    ctx.lineTo(-90, 80);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 68, 60, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#140b0b';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-80, -18);
    ctx.quadraticCurveTo(-45, -46, -14, 12);
    ctx.quadraticCurveTo(-58, 26, -80, -18);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(80, -18);
    ctx.quadraticCurveTo(45, -46, 14, 12);
    ctx.quadraticCurveTo(58, 26, 80, -18);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'guardian') {
    ctx.fillStyle = '#5a6578';
    ctx.strokeStyle = '#140b0b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-88, -10);
    ctx.lineTo(88, -10);
    ctx.lineTo(74, 76);
    ctx.lineTo(-74, 76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#754829';
    ctx.beginPath();
    ctx.moveTo(-104, -26);
    ctx.quadraticCurveTo(0, -128, 104, -26);
    ctx.quadraticCurveTo(0, -60, -104, -26);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff4d4d';
    ctx.beginPath();
    ctx.arc(-36, 4, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(36, 4, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    if (type === 'ironman_tony') {
      ctx.fillStyle = '#1b1a1f';
      ctx.strokeStyle = '#140b0b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-108, -18);
      ctx.quadraticCurveTo(-70, -118, 0, -108);
      ctx.quadraticCurveTo(80, -118, 108, -18);
      ctx.quadraticCurveTo(40, -58, -14, -76);
      ctx.quadraticCurveTo(-60, -48, -108, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#1b1a1f';
      ctx.beginPath();
      ctx.moveTo(-26, 40);
      ctx.quadraticCurveTo(0, 24, 26, 40);
      ctx.lineTo(20, 78);
      ctx.quadraticCurveTo(0, 94, -20, 78);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = fLight;
      ctx.beginPath();
      ctx.ellipse(0, 54, 14, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'spidey_unmasked') {
      ctx.fillStyle = '#4e2b1d';
      ctx.strokeStyle = '#140b0b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-110, -12);
      ctx.quadraticCurveTo(-80, -122, 0, -112);
      ctx.quadraticCurveTo(85, -120, 110, -12);
      ctx.quadraticCurveTo(32, -56, -24, -64);
      ctx.quadraticCurveTo(-72, -38, -110, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (type === 'strange') {
      ctx.fillStyle = '#1a1b22';
      ctx.strokeStyle = '#140b0b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-108, -16);
      ctx.quadraticCurveTo(0, -122, 108, -16);
      ctx.quadraticCurveTo(0, -64, -108, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(-102, -2);
      ctx.quadraticCurveTo(-96, -36, -78, -40);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(102, -2);
      ctx.quadraticCurveTo(96, -36, 78, -40);
      ctx.stroke();

      ctx.fillStyle = '#1a1b22';
      ctx.beginPath();
      ctx.moveTo(-22, 42);
      ctx.quadraticCurveTo(0, 28, 22, 42);
      ctx.lineTo(14, 82);
      ctx.lineTo(-14, 82);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = fLight;
      ctx.fillRect(-10, 48, 20, 10);
    } else if (type === 'nebula') {
      ctx.fillStyle = '#4776c2';
      ctx.strokeStyle = '#140b0b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-108, -20);
      ctx.quadraticCurveTo(-76, -102, 14, -98);
      ctx.lineTo(-10, -12);
      ctx.lineTo(-82, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-80, -48);
      ctx.lineTo(-26, -34);
      ctx.stroke();
    } else if (type === 'cap') {
      ctx.fillStyle = '#1746a2';
      ctx.strokeStyle = '#140b0b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-112, -14);
      ctx.quadraticCurveTo(0, -130, 112, -14);
      ctx.quadraticCurveTo(0, -32, -112, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = `900 54px ${FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.fillText('A', 0, -36);
    } else if (type === 'thor') {
      ctx.fillStyle = '#e5c13b';
      ctx.strokeStyle = '#140b0b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-106, -22);
      ctx.quadraticCurveTo(0, -118, 106, -22);
      ctx.quadraticCurveTo(22, -62, -106, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    if (scuffs) {
      ctx.strokeStyle = 'rgba(85, 38, 28, 0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-64, 16);
      ctx.lineTo(-42, 28);
      ctx.moveTo(-58, 26);
      ctx.lineTo(-40, 36);
      ctx.moveTo(46, -30);
      ctx.lineTo(66, -22);
      ctx.stroke();
    }

    drawFaceRig(ctx, 0, expr, t);
  }

  ctx.restore(); // end head tilt group
  ctx.restore();
}

function drawDustCloud(
  ctx: CanvasRenderingContext2D,
  particles: DustParticle[],
  progress: number,
  anchorX: number,
  anchorY: number,
  scale = 1.0
): void {
  if (progress <= 0 || progress >= 1.2) return;
  ctx.save();
  ctx.translate(anchorX, anchorY);
  ctx.scale(scale, scale);
  for (const p of particles) {
    const lp = clamp((progress - p.delay) / 0.65, 0, 1);
    if (lp <= 0) continue;
    const e = easeOutCubic(lp);
    const px = p.ox + p.vx * e;
    const py = p.oy + p.vy * e - 22 * Math.sin(lp * Math.PI);
    const alpha = (1 - lp) * 0.94;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(p.rot + p.vrot * lp);
    ctx.fillStyle =
      p.tone > 0.55
        ? `rgba(72, 38, 28, ${alpha})`
        : p.tone > 0.2
          ? `rgba(218, 160, 118, ${alpha})`
          : `rgba(255, 215, 165, ${alpha * 0.85})`;
    const sz = p.size * (1 - lp * 0.45);
    ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
    ctx.restore();
  }
  ctx.restore();
}

function drawAmbientMotes(
  ctx: CanvasRenderingContext2D,
  t: number,
  intensity = 1.0
): void {
  ctx.save();
  for (const m of ambientMotes) {
    const x = ((m.x + t * m.vx) % (W + 40)) - 20;
    const y = (((m.y + t * m.vy) % (H + 40)) + (H + 40)) % (H + 40) - 20;
    ctx.fillStyle = m.warm
      ? `rgba(255, 206, 150, ${m.alpha * intensity})`
      : `rgba(255, 248, 235, ${m.alpha * 0.6 * intensity})`;
    ctx.beginPath();
    ctx.arc(x, y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Clean Top-Left Editorial Slate (matches original reference framing!)
function drawEditorialSlate(
  ctx: CanvasRenderingContext2D,
  localT: number,
  topLabel: string,
  mainLabel: string
): void {
  const enter = easeOutCubic(norm(localT, 0.0, 0.35));
  const exit = 1 - easeInOutCubic(norm(localT, 2.55, 3.05));
  const a = clamp(enter * exit, 0, 1);
  if (a <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = a;
  const x = 68 - (1 - enter) * 28;
  const y = 135;

  // Vertical gold accent bar
  ctx.fillStyle = '#f5c767';
  ctx.fillRect(x, y, 7, 108);

  // Subtle dark frosted backing
  ctx.fillStyle = 'rgba(12, 16, 26, 0.58)';
  ctx.fillRect(x + 7, y, 310, 108);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f5c767';
  ctx.font = `800 28px ${FONT_STACK}`;
  ctx.fillText(topLabel, x + 28, y + 40);

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 52px ${FONT_STACK}`;
  ctx.fillText(mainLabel, x + 28, y + 92);
  ctx.restore();
}

function drawVignette(ctx: CanvasRenderingContext2D, strength = 0.45): void {
  const vg = ctx.createRadialGradient(
    W / 2,
    H / 2,
    W * 0.34,
    W / 2,
    H / 2,
    H * 0.66
  );
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, `rgba(6, 4, 10, ${strength})`);
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}

function drawSubtitles(ctx: CanvasRenderingContext2D, t: number): void {
  const sub = SUBTITLES.find((s) => t >= s.start && t <= s.end);
  if (!sub) return;
  const pop = easeOutBack(norm(t, sub.start, sub.start + 0.1));
  const scale = 0.9 + 0.1 * pop;

  ctx.save();
  ctx.translate(W / 2, H * 0.785);
  ctx.scale(scale, scale);
  ctx.font = `900 76px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  ctx.shadowColor = 'rgba(0, 0, 0, 0.90)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = 22;
  ctx.strokeText(sub.text, 0, 0);

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(sub.text, 0, 0);
  ctx.restore();
}

export function renderFrame(ctx: CanvasRenderingContext2D, t: number): void {
  ctx.clearRect(0, 0, W, H);
  const bob = Math.sin(t * 3.4) * 5;

  if (t < 2.75) {
    // Shot 1: Hook — Masked Iron Man on Titan
    const lt = t;
    const zoom = lerp(1.0, 1.15, easeInOutCubic(lt / 2.75));
    drawTitanBackground(ctx, 0, 0, zoom, 0.05);
    drawCharacter(ctx, {
      type: 'ironman_masked',
      x: W / 2,
      y: 1410 + (zoom - 1) * 180,
      scale: 1.4 * zoom,
      yaw: 0.28,
      headTilt: Math.sin(t * 1.4) * 0.03,
      bob,
      leftArm: 0.22 + Math.sin(t * 2) * 0.04,
      rightArm: -0.22 - Math.sin(t * 2) * 0.04,
      t,
    });
    drawAmbientMotes(ctx, t, 0.9);
    drawVignette(ctx, 0.42);

    const flash = norm(lt, 2.35, 2.68);
    if (flash > 0) {
      const fa = Math.sin(flash * Math.PI);
      ctx.fillStyle = `rgba(255, 245, 220, ${fa * 0.92})`;
      ctx.fillRect(0, 0, W, H);
    }
  } else if (t < 4.45) {
    // Shot 2: "Not half the Avengers," — Flanking heroes dust away
    const lt = t - 2.75;
    const zoom = lerp(1.02, 1.11, lt / 1.7);
    drawTitanBackground(ctx, 20, -10, zoom, 0.14);

    const dustP = norm(lt, 0.22, 1.55);
    const fadeOthers = clamp(1 - norm(lt, 0.26, 1.0), 0, 1);

    drawCharacter(ctx, {
      type: 'cap',
      x: W / 2 - 305,
      y: 1350,
      scale: 0.92,
      yaw: 0.35,
      headTilt: -0.05,
      expr: 'shock',
      alpha: fadeOthers,
      t,
    });
    drawCharacter(ctx, {
      type: 'thor',
      x: W / 2 - 150,
      y: 1365,
      scale: 0.95,
      yaw: 0.28,
      headTilt: -0.03,
      expr: 'shock',
      alpha: fadeOthers,
      t,
    });
    drawCharacter(ctx, {
      type: 'spidey',
      x: W / 2 + 155,
      y: 1365,
      scale: 0.92,
      yaw: -0.28,
      headTilt: 0.04,
      alpha: fadeOthers,
      t,
    });
    drawCharacter(ctx, {
      type: 'strange',
      x: W / 2 + 305,
      y: 1350,
      scale: 0.92,
      yaw: -0.35,
      headTilt: 0.02,
      expr: 'calm',
      alpha: fadeOthers,
      t,
    });

    drawDustCloud(ctx, dustCap, dustP, W / 2, 1140, 1.0);
    drawDustCloud(ctx, dustThor, dustP, W / 2, 1140, 1.0);
    drawDustCloud(ctx, dustSpidey, dustP, W / 2, 1140, 1.0);
    drawDustCloud(ctx, dustStrange, dustP, W / 2, 1140, 1.0);

    drawCharacter(ctx, {
      type: 'ironman_masked',
      x: W / 2,
      y: 1415,
      scale: 1.2,
      yaw: 0.2,
      bob,
      leftArm: 0.35,
      rightArm: -0.35,
      t,
    });

    drawAmbientMotes(ctx, t, 1.15);
    drawVignette(ctx, 0.48);
  } else if (t < 6.1) {
    // Shot 3: "just Tony Stark." — Tight push-in on unmasked scuffed Tony
    const lt = t - 4.45;
    const zoom = lerp(1.12, 1.25, easeOutCubic(lt / 1.65));
    const shakeX = lt < 0.25 ? Math.sin(lt * 80) * 6 : 0;
    drawTitanBackground(ctx, shakeX, -60, zoom, 0.2);

    drawCharacter(ctx, {
      type: 'ironman_tony',
      x: W / 2 + shakeX,
      y: 1580,
      scale: 1.85 * (zoom / 1.12),
      yaw: 0.18,
      headTilt: -0.04,
      bob: bob * 0.6,
      expr: 'shock',
      scuffs: true,
      leftArm: 0.18,
      rightArm: -0.18,
      t,
    });
    drawAmbientMotes(ctx, t, 1.0);
    drawVignette(ctx, 0.55);
  } else if (t < 9.4) {
    // Shot 4: "Day one, Titan is dead silent." — Top-left editorial slate + pull-back
    const lt = t - 6.1;
    const p = easeInOutCubic(lt / 3.3);
    const zoom = lerp(1.18, 0.94, p);
    drawTitanBackground(ctx, 0, lerp(-30, 55, p), zoom, lerp(0.18, 0.28, p));

    drawCharacter(ctx, {
      type: 'ironman_tony',
      x: W / 2,
      y: lerp(1425, 1385, p),
      scale: lerp(1.08, 0.72, p),
      yaw: 0.24,
      headTilt: 0.05,
      bob: bob * 0.5,
      expr: 'sad',
      scuffs: true,
      leftArm: 0.12,
      rightArm: -0.12,
      t,
    });

    drawAmbientMotes(ctx, t, 0.85);
    drawEditorialSlate(ctx, lt, 'TITAN', 'DAY 01');
    drawVignette(ctx, 0.5);
  } else if (t < 11.9) {
    // Shot 5: Fallen team lineup with expressive teary Peter & subtle leans
    const lt = t - 9.4;
    const panX = lerp(-115, 115, easeInOutCubic(lt / 2.5));
    drawTitanBackground(ctx, panX * 0.4, -20, 1.06, 0.24);

    const hlSpidey = lt < 0.75 ? 1.08 : 0.95;
    const hlStrange = lt >= 0.75 && lt < 1.3 ? 1.08 : 0.95;
    const hlGuardian = lt >= 1.3 && lt < 1.85 ? 1.08 : 0.95;
    const hlNebula = lt >= 1.85 ? 1.08 : 0.95;

    drawCharacter(ctx, {
      type: 'spidey_unmasked',
      x: W / 2 - 310 - panX * 0.35,
      y: 1385,
      scale: 0.96 * hlSpidey,
      yaw: 0.28,
      headTilt: -0.06,
      expr: 'teary',
      bob,
      t,
    });
    drawCharacter(ctx, {
      type: 'strange',
      x: W / 2 - 105 - panX * 0.35,
      y: 1370,
      scale: 0.96 * hlStrange,
      yaw: 0.16,
      headTilt: 0.02,
      expr: 'calm',
      bob: -bob * 0.5,
      t,
    });
    drawCharacter(ctx, {
      type: 'guardian',
      x: W / 2 + 105 - panX * 0.35,
      y: 1375,
      scale: 0.96 * hlGuardian,
      yaw: -0.16,
      bob,
      t,
    });
    drawCharacter(ctx, {
      type: 'nebula',
      x: W / 2 + 310 - panX * 0.35,
      y: 1385,
      scale: 0.96 * hlNebula,
      yaw: -0.28,
      headTilt: 0.04,
      expr: 'angry',
      bob: -bob * 0.5,
      t,
    });

    drawAmbientMotes(ctx, t, 1.0);
    drawVignette(ctx, 0.46);
  } else if (t < 13.2) {
    // Shot 6: "all dust." — Simultaneous dissolve
    const lt = t - 11.9;
    const zoom = lerp(1.06, 1.14, easeOutCubic(lt / 1.3));
    drawTitanBackground(ctx, 45, -20, zoom, 0.3);

    const dustP = norm(lt, 0.0, 1.15);
    const fadeA = clamp(1 - norm(lt, 0.04, 0.52), 0, 1);

    drawCharacter(ctx, {
      type: 'spidey_unmasked',
      x: W / 2 - 310,
      y: 1385,
      scale: 0.96,
      yaw: 0.28,
      expr: 'teary',
      alpha: fadeA,
      t,
    });
    drawCharacter(ctx, {
      type: 'strange',
      x: W / 2 - 105,
      y: 1370,
      scale: 0.96,
      yaw: 0.16,
      expr: 'calm',
      alpha: fadeA,
      t,
    });
    drawCharacter(ctx, {
      type: 'guardian',
      x: W / 2 + 105,
      y: 1375,
      scale: 0.96,
      yaw: -0.16,
      alpha: fadeA,
      t,
    });
    drawCharacter(ctx, {
      type: 'nebula',
      x: W / 2 + 310,
      y: 1385,
      scale: 0.96,
      yaw: -0.28,
      expr: 'sad',
      alpha: fadeA,
      t,
    });

    drawDustCloud(ctx, dustFallen1, dustP, W / 2, 1140, 1.0);
    drawDustCloud(ctx, dustFallen2, dustP, W / 2, 1140, 1.0);
    drawDustCloud(ctx, dustFallen3, dustP, W / 2, 1140, 1.0);
    drawDustCloud(ctx, dustFallen4, dustP, W / 2, 1140, 1.0);

    drawAmbientMotes(ctx, t, 1.35);
    drawVignette(ctx, 0.52);
  } else if (t < 15.35) {
    // Shot 7: Stays anchored on Titan at dusk! (No jarring space-sky cut)
    const lt = t - 13.2;
    const p = easeInOutCubic(lt / 2.15);
    const zoom = lerp(1.04, 1.12, p);
    drawTitanBackground(ctx, lerp(-30, 30, p), -40, zoom, lerp(0.36, 0.58, p));

    // Tony looking up toward empty Titan sky — subtle hopeless lean
    drawCharacter(ctx, {
      type: 'ironman_tony',
      x: W / 2 - 80,
      y: 1425,
      scale: 1.05,
      yaw: 0.35,
      headTilt: -0.09,
      bob: bob * 0.4,
      expr: 'sad',
      scuffs: true,
      leftArm: 0.14,
      rightArm: -0.14,
      t,
    });

    drawAmbientMotes(ctx, t, 0.7);
    drawVignette(ctx, 0.56);
  } else {
    // Shot 8: "Tony is completely alone." — Dusk pull-back, seated on boulder
    const lt = t - 15.35;
    const p = easeInOutCubic(lt / 2.45);
    const zoom = lerp(1.06, 0.90, p);
    drawTitanBackground(ctx, 0, lerp(0, 42, p), zoom, lerp(0.58, 0.80, p));

    drawCharacter(ctx, {
      type: 'ironman_tony',
      x: W / 2,
      y: lerp(1425, 1405, p),
      scale: lerp(1.12, 0.88, p),
      yaw: 0.26,
      headTilt: 0.08,
      bob: bob * 0.3,
      expr: 'closed',
      scuffs: true,
      sitting: true,
      leftArm: 0.08,
      rightArm: -0.08,
      t,
    });

    drawAmbientMotes(ctx, t, 0.65);
    drawVignette(ctx, 0.68);

    const fadeEnd = norm(t, 17.35, DURATION_SECONDS);
    if (fadeEnd > 0) {
      ctx.fillStyle = `rgba(5, 5, 10, ${fadeEnd * 0.85})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  drawSubtitles(ctx, t);
}
