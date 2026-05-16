// ─── CONSTANTS ────────────────────────────────────────────────────────────────
export const W = 360;          // canvas logical width
export const H = 640;          // canvas logical height
export const GROUND_H = 80;
export const PLAY_H = H - GROUND_H;

export const BIRD_X   = 70;
export const BIRD_W   = 38;
export const BIRD_H   = 28;
export const GRAVITY  = 0.38;   // px/frame² — tuned for fun
export const JUMP_VEL = -8.2;   // immediate upward velocity on flap
export const MAX_VEL  = 12;     // terminal velocity downward
export const PIPE_W   = 52;
export const GAP      = 155;    // pipe gap height
export const PIPE_VEL = 2.4;    // px/frame — constant, no delta scaling
export const PIPE_SPACING = 220;// px between pipes (horizontal)

// ─── PIPE POOL ─────────────────────────────────────────────────────────────────
function makePipe(x) {
  const minTop = 55;
  const maxTop = PLAY_H - GAP - 55;
  const gapTop = minTop + Math.random() * (maxTop - minTop);
  return { x, gapTop, scored: false };
}

// ─── DRAW HELPERS ──────────────────────────────────────────────────────────────
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// Pre-build offscreen sprites for performance
function buildBirdSprite(wingUp) {
  const oc = document.createElement('canvas');
  oc.width = BIRD_W + 10; oc.height = BIRD_H + 10;
  const c = oc.getContext('2d');
  const cx = BIRD_W / 2 + 5, cy = BIRD_H / 2 + 5;

  // Shadow
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 6; c.shadowOffsetY = 3;

  // Body
  const bodyGrad = c.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, BIRD_W / 2);
  bodyGrad.addColorStop(0, '#FDE68A');
  bodyGrad.addColorStop(0.6, '#FACC15');
  bodyGrad.addColorStop(1, '#EAB308');
  c.beginPath();
  c.ellipse(cx, cy, BIRD_W / 2, BIRD_H / 2, 0, 0, Math.PI * 2);
  c.fillStyle = bodyGrad;
  c.fill();
  c.restore();

  // Wing
  c.save();
  const wingX = cx - 10, wingBaseY = cy + (wingUp ? -8 : 5);
  c.beginPath();
  if (wingUp) {
    c.moveTo(cx - 3, cy - 2);
    c.bezierCurveTo(cx - 10, cy - 16, cx - 22, cy - 18, cx - 20, cy - 6);
    c.bezierCurveTo(cx - 16, cy - 2, cx - 8, cy + 1, cx - 3, cy - 2);
  } else {
    c.moveTo(cx - 3, cy + 2);
    c.bezierCurveTo(cx - 10, cy + 14, cx - 22, cy + 16, cx - 20, cy + 6);
    c.bezierCurveTo(cx - 16, cy + 2, cx - 8, cy - 1, cx - 3, cy + 2);
  }
  c.fillStyle = '#FB923C';
  c.strokeStyle = '#EA580C';
  c.lineWidth = 1;
  c.fill(); c.stroke();
  c.restore();

  // Belly
  c.beginPath();
  c.ellipse(cx + 5, cy + 4, BIRD_W * 0.28, BIRD_H * 0.3, 0.3, 0, Math.PI * 2);
  c.fillStyle = '#FEF9C3';
  c.fill();

  // Eye white
  c.beginPath();
  c.arc(cx + 9, cy - 5, 7, 0, Math.PI * 2);
  c.fillStyle = 'white';
  c.fill();
  // Pupil
  c.beginPath();
  c.arc(cx + 11, cy - 4, 4.5, 0, Math.PI * 2);
  c.fillStyle = '#0F172A';
  c.fill();
  // Shine
  c.beginPath();
  c.arc(cx + 12, cy - 6, 1.8, 0, Math.PI * 2);
  c.fillStyle = 'white';
  c.fill();

  // Beak
  c.beginPath();
  c.moveTo(cx + BIRD_W / 2 - 2, cy);
  c.lineTo(cx + BIRD_W / 2 + 10, cy + 4);
  c.lineTo(cx + BIRD_W / 2 - 2, cy + 8);
  c.closePath();
  c.fillStyle = '#FB923C';
  c.strokeStyle = '#EA580C';
  c.lineWidth = 0.8;
  c.fill(); c.stroke();

  // Blush
  c.beginPath();
  c.arc(cx + 7, cy + 5, 4, 0, Math.PI * 2);
  c.fillStyle = 'rgba(239,68,68,0.25)';
  c.fill();

  return oc;
}

function buildPipeSprite(height, cap = 'bottom') {
  const oc = document.createElement('canvas');
  const CAP_H = 20, CAP_OVR = 6;
  oc.width = PIPE_W + CAP_OVR * 2 + 4;
  oc.height = height + CAP_H + 4;
  const c = oc.getContext('2d');

  const pw = PIPE_W, ox = CAP_OVR + 2;

  // Pipe body gradient
  const bodyGrad = c.createLinearGradient(ox, 0, ox + pw, 0);
  bodyGrad.addColorStop(0,   '#15803D');
  bodyGrad.addColorStop(0.3, '#22C55E');
  bodyGrad.addColorStop(0.7, '#16A34A');
  bodyGrad.addColorStop(1,   '#14532D');
  c.fillStyle = bodyGrad;
  const bodyY = cap === 'bottom' ? CAP_H : 0;
  const bodyH = height;
  roundRect(c, ox, bodyY, pw, bodyH, 4);
  c.fill();

  // Highlight on body
  c.fillStyle = 'rgba(255,255,255,0.12)';
  c.fillRect(ox + 6, bodyY, 10, bodyH);

  // Dark edge
  c.fillStyle = 'rgba(0,0,0,0.18)';
  c.fillRect(ox + pw - 9, bodyY, 9, bodyH);

  // Cap
  const capGrad = c.createLinearGradient(0, 0, oc.width, 0);
  capGrad.addColorStop(0,   '#14532D');
  capGrad.addColorStop(0.25,'#16A34A');
  capGrad.addColorStop(0.5, '#22C55E');
  capGrad.addColorStop(0.75,'#15803D');
  capGrad.addColorStop(1,   '#14532D');
  c.fillStyle = capGrad;
  const capY = cap === 'bottom' ? 0 : height;
  roundRect(c, 2, capY, PIPE_W + CAP_OVR * 2, CAP_H, 5);
  c.fill();

  // Cap highlight
  c.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(c, 6, capY + 3, 14, CAP_H - 6, 3);
  c.fill();

  return oc;
}

function buildBackgroundSprite() {
  const oc = document.createElement('canvas');
  oc.width = W; oc.height = H;
  const c = oc.getContext('2d');

  // Sky
  const sky = c.createLinearGradient(0, 0, 0, PLAY_H);
  sky.addColorStop(0,    '#0C4A6E');
  sky.addColorStop(0.35, '#0369A1');
  sky.addColorStop(0.7,  '#0EA5E9');
  sky.addColorStop(1,    '#38BDF8');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, PLAY_H);

  // Far mountains
  c.fillStyle = 'rgba(7,89,133,0.55)';
  c.beginPath();
  c.moveTo(0, PLAY_H);
  [60,120,90,160,110,200,80,240,130,290,100,330,150,370,90].forEach((y,i)=> {
    if (i%2===0) c.lineTo(i*26, PLAY_H - y);
    else c.lineTo(i*26, PLAY_H - y);
  });
  c.lineTo(W, PLAY_H); c.closePath(); c.fill();

  // Near mountains
  c.fillStyle = 'rgba(3,105,161,0.45)';
  c.beginPath();
  c.moveTo(0, PLAY_H);
  c.lineTo(0, PLAY_H - 80);
  c.lineTo(50, PLAY_H - 40);
  c.lineTo(110, PLAY_H - 100);
  c.lineTo(170, PLAY_H - 60);
  c.lineTo(220, PLAY_H - 110);
  c.lineTo(280, PLAY_H - 70);
  c.lineTo(330, PLAY_H - 95);
  c.lineTo(W, PLAY_H - 50);
  c.lineTo(W, PLAY_H);
  c.closePath(); c.fill();

  return oc;
}

function buildGroundSprite() {
  const oc = document.createElement('canvas');
  oc.width = W * 2; oc.height = GROUND_H;
  const c = oc.getContext('2d');

  // Dirt
  const dirt = c.createLinearGradient(0, 0, 0, GROUND_H);
  dirt.addColorStop(0, '#92400E');
  dirt.addColorStop(0.5, '#78350F');
  dirt.addColorStop(1, '#451A03');
  c.fillStyle = dirt;
  c.fillRect(0, 0, W * 2, GROUND_H);

  // Grass
  const grass = c.createLinearGradient(0, 0, 0, 18);
  grass.addColorStop(0, '#4ADE80');
  grass.addColorStop(1, '#16A34A');
  c.fillStyle = grass;
  c.fillRect(0, 0, W * 2, 18);

  // Grass tufts
  c.strokeStyle = '#15803D';
  c.lineWidth = 2;
  for (let x = 8; x < W * 2; x += 20) {
    c.beginPath();
    c.moveTo(x, 18);
    c.quadraticCurveTo(x + 5, 8, x + 10, 18);
    c.stroke();
    c.beginPath();
    c.moveTo(x + 5, 18);
    c.quadraticCurveTo(x + 10, 5, x + 15, 18);
    c.stroke();
  }

  // Ground texture lines
  c.strokeStyle = 'rgba(0,0,0,0.12)';
  c.lineWidth = 1;
  for (let y = 28; y < GROUND_H; y += 12) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(W * 2, y); c.stroke();
  }

  return oc;
}

function buildCloudSprite(w, h) {
  const oc = document.createElement('canvas');
  oc.width = w + 10; oc.height = h + 10;
  const c = oc.getContext('2d');
  c.shadowColor = 'rgba(255,255,255,0.3)';
  c.shadowBlur = 8;
  c.fillStyle = 'rgba(255,255,255,0.88)';

  const cx = w/2+5, cy = h/2+5;
  const circles = [
    [cx, cy, h*0.55],
    [cx+w*0.2, cy-h*0.1, h*0.45],
    [cx-w*0.2, cy+h*0.05, h*0.38],
    [cx+w*0.38, cy+h*0.1, h*0.3],
    [cx-w*0.35, cy+h*0.08, h*0.28],
  ];
  circles.forEach(([x,y,r]) => {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI*2); c.fill();
  });
  return oc;
}

// ─── SOUND ENGINE ──────────────────────────────────────────────────────────────
function createSounds() {
  let ctx = null;
  const getCtx = () => {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };

  const tone = (freq, type, dur, vol=0.3, freqEnd=null) => {
    try {
      const c = getCtx();
      const o = c.createOscillator(), g = c.createGain();
      o.connect(g); g.connect(c.destination);
      o.type = type;
      o.frequency.setValueAtTime(freq, c.currentTime);
      if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, c.currentTime + dur);
      g.gain.setValueAtTime(vol, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      o.start(c.currentTime); o.stop(c.currentTime + dur);
    } catch {}
  };

  return {
    flap:  () => { tone(700, 'sine', 0.08, 0.18, 900); },
    score: () => {
      tone(523, 'sine', 0.1, 0.2);
      setTimeout(() => tone(659, 'sine', 0.1, 0.2), 80);
      setTimeout(() => tone(784, 'sine', 0.15, 0.25), 160);
    },
    hit:   () => { tone(220, 'sawtooth', 0.12, 0.35, 110); },
    die:   () => {
      setTimeout(() => tone(300, 'sawtooth', 0.2, 0.3, 150), 80);
      setTimeout(() => tone(180, 'sawtooth', 0.3, 0.4, 80), 280);
    },
    swoosh:() => { tone(400, 'sine', 0.15, 0.1, 200); },
  };
}

// ─── MAIN ENGINE CLASS ─────────────────────────────────────────────────────────
export class FlappyEngine {
  constructor(canvas, onStateChange) {
    this.canvas = canvas;
    this.ctx    = canvas.getContext('2d');
    this.onStateChange = onStateChange; // called only on game-state transitions
    this.sounds = createSounds();
    this.soundOn = true;
    this.state = 'start';   // start | playing | paused | dead | dying

    // Bird
    this.birdY   = PLAY_H / 2 - BIRD_H / 2;
    this.birdVel = 0;
    this.birdAngle = 0;
    this.wingUp  = false;
    this.wingTimer = 0;

    // Pipes
    this.pipes = [];
    this.pipeTimer = 0;
    this.score = 0;
    this.bestScore = parseInt(localStorage.getItem('flappy_best') || '0');

    // Ground scroll
    this.groundX = 0;

    // Clouds (x, y, w, h, speed)
    this.clouds = [
      { x: 40,  y: 45,  w: 90,  h: 44, spd: 0.3  },
      { x: 160, y: 80,  w: 70,  h: 34, spd: 0.2  },
      { x: 270, y: 30,  w: 100, h: 48, spd: 0.25 },
      { x: 350, y: 60,  w: 80,  h: 38, spd: 0.22 },
    ];

    // Particles
    this.particles = [];

    // Dying bounce
    this.dyingTimer = 0;

    // Sprites
    this.sprites = {};
    this._buildSprites();

    // Start loop
    this.raf = null;
    this._loop = this._loop.bind(this);
    this.raf = requestAnimationFrame(this._loop);
  }

  _buildSprites() {
    this.sprites.birdUp   = buildBirdSprite(true);
    this.sprites.birdDown = buildBirdSprite(false);
    this.sprites.bg       = buildBackgroundSprite();
    this.sprites.ground   = buildGroundSprite();
    this.sprites.cloudA   = buildCloudSprite(90, 44);
    this.sprites.cloudB   = buildCloudSprite(70, 34);
    this.sprites.cloudC   = buildCloudSprite(100, 48);
    this.sprites.cloudD   = buildCloudSprite(80, 38);
    this._cloudSprites     = [this.sprites.cloudA, this.sprites.cloudB, this.sprites.cloudC, this.sprites.cloudD];
  }

  flap() {
    if (this.state === 'dead' || this.state === 'dying') return;
    if (this.state === 'start') {
      this.state = 'playing';
      this.pipeTimer = PIPE_SPACING; // spawn first pipe quickly
      this.onStateChange('playing');
    }
    if (this.state !== 'playing') return;
    this.birdVel = JUMP_VEL;
    this.wingUp  = true;
    this.wingTimer = 10; // frames
    if (this.soundOn) this.sounds.flap();
  }

  pause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.onStateChange('paused');
      if (this.soundOn) this.sounds.swoosh();
    } else if (this.state === 'paused') {
      this.state = 'playing';
      this.onStateChange('playing');
    }
  }

  reset() {
    this.state     = 'start';
    this.birdY     = PLAY_H / 2 - BIRD_H / 2;
    this.birdVel   = 0;
    this.birdAngle = 0;
    this.wingUp    = false;
    this.wingTimer = 0;
    this.pipes     = [];
    this.pipeTimer = 0;
    this.score     = 0;
    this.particles = [];
    this.dyingTimer= 0;
    this.groundX   = 0;
    this.onStateChange('start', { score: 0, bestScore: this.bestScore });
  }

  setSound(on) { this.soundOn = on; }

  destroy() {
    if (this.raf) cancelAnimationFrame(this.raf);
  }

  _loop() {
    this._update();
    this._draw();
    this.raf = requestAnimationFrame(this._loop);
  }

  _update() {
    const { state } = this;

    // Always scroll ground while not dead
    if (state === 'playing' || state === 'start') {
      this.groundX = (this.groundX - (state === 'playing' ? PIPE_VEL : 1.2)) % W;
    }

    // Clouds always drift
    this.clouds.forEach(cl => {
      cl.x -= cl.spd;
      if (cl.x + cl.w < 0) cl.x = W + 10;
    });

    // Particles
    this.particles = this.particles.filter(p => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.25; p.life--;
      return p.life > 0;
    });

    if (state === 'start') {
      // Gentle bob on start screen
      this.birdY = PLAY_H / 2 - BIRD_H / 2 + Math.sin(Date.now() / 500) * 10;
      return;
    }

    if (state === 'paused') return;

    if (state === 'dying') {
      // Bird falls after hitting pipe, brief delay before game over screen
      this.birdVel = Math.min(this.birdVel + GRAVITY * 1.5, MAX_VEL * 1.5);
      this.birdY  += this.birdVel;
      this.birdAngle = 90;
      this.dyingTimer--;
      if (this.dyingTimer <= 0 || this.birdY > PLAY_H) {
        this.state = 'dead';
        this.onStateChange('dead', { score: this.score, bestScore: this.bestScore });
      }
      return;
    }

    if (state !== 'playing') return;

    // ── Bird physics ──
    this.birdVel = Math.min(this.birdVel + GRAVITY, MAX_VEL);
    this.birdY  += this.birdVel;

    // Smooth angle: nose up on flap, nose down while falling
    const targetAngle = Math.min(Math.max(this.birdVel * 5.5, -28), 90);
    this.birdAngle += (targetAngle - this.birdAngle) * 0.18;

    // Wing animation
    if (this.wingTimer > 0) {
      this.wingTimer--;
      if (this.wingTimer === 0) this.wingUp = false;
    }

    // ── Pipes ──
    this.pipeTimer += PIPE_VEL;
    if (this.pipeTimer >= PIPE_SPACING) {
      this.pipes.push(makePipe(W + PIPE_W));
      this.pipeTimer = 0;
    }

    const difficulty = this._getDifficulty();
    const speed = PIPE_VEL * difficulty.speedMult;

    this.pipes.forEach(p => { p.x -= speed; });
    this.pipes = this.pipes.filter(p => p.x > -PIPE_W - 10);

    // Score
    this.pipes.forEach(p => {
      if (!p.scored && p.x + PIPE_W < BIRD_X) {
        p.scored = true;
        this.score++;
        if (this.soundOn) this.sounds.score();
        this.onStateChange('score', { score: this.score });
        this._spawnScoreParticles();
      }
    });

    // ── Collision ──
    if (this._checkCollision()) {
      this._die();
      return;
    }

    // Ceiling
    if (this.birdY < -5) {
      this.birdY   = -5;
      this.birdVel = 2;
    }
  }

  _getDifficulty() {
    const s = this.score;
    if (s >= 30) return { speedMult: 1.7, gapMult: 0.78 };
    if (s >= 20) return { speedMult: 1.45, gapMult: 0.85 };
    if (s >= 10) return { speedMult: 1.25, gapMult: 0.92 };
    if (s >= 5)  return { speedMult: 1.1,  gapMult: 0.97 };
    return { speedMult: 1.0, gapMult: 1.0 };
  }

  _checkCollision() {
    const pad = 4; // forgiveness pixels
    const bL = BIRD_X - BIRD_W / 2 + pad + 6;
    const bR = BIRD_X + BIRD_W / 2 - pad - 2;
    const bT = this.birdY + pad + 2;
    const bB = this.birdY + BIRD_H - pad - 2;

    // Ground
    if (bB >= PLAY_H - 2) return true;

    for (const p of this.pipes) {
      const pL = p.x + 2;
      const pR = p.x + PIPE_W - 2;
      if (bR < pL || bL > pR) continue;
      if (bT < p.gapTop || bB > p.gapTop + GAP) return true;
    }
    return false;
  }

  _die() {
    if (this.soundOn) { this.sounds.hit(); this.sounds.die(); }
    this._spawnDeathParticles();
    const nb = Math.max(this.bestScore, this.score);
    this.bestScore = nb;
    try { localStorage.setItem('flappy_best', String(nb)); } catch {}
    this.state = 'dying';
    this.dyingTimer = 38; // frames of dying animation
    this.birdVel = -4;    // small bounce up first
  }

  _spawnDeathParticles() {
    const colors = ['#FACC15','#FB923C','#EF4444','#38BDF8','#10B981','#FBBF24'];
    for (let i = 0; i < 16; i++) {
      const angle = (Math.PI * 2 * i) / 16;
      const spd   = 2 + Math.random() * 3.5;
      this.particles.push({
        x: BIRD_X, y: this.birdY + BIRD_H / 2,
        vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd - 2,
        color: colors[i % colors.length], r: 5 + Math.random() * 5,
        life: 30 + Math.random() * 20 | 0,
      });
    }
  }

  _spawnScoreParticles() {
    const colors = ['#FACC15','#FDE68A','#FEF08A'];
    for (let i = 0; i < 6; i++) {
      this.particles.push({
        x: BIRD_X + (Math.random() - 0.5) * 20,
        y: this.birdY,
        vx: (Math.random() - 0.5) * 2,
        vy: -2 - Math.random() * 2,
        color: colors[i % colors.length], r: 4,
        life: 20 + Math.random() * 10 | 0,
      });
    }
  }

  _draw() {
    const ctx = this.ctx;
    const { state } = this;

    // Background
    ctx.drawImage(this.sprites.bg, 0, 0);

    // Clouds
    this.clouds.forEach((cl, i) => {
      const spr = this._cloudSprites[i % this._cloudSprites.length];
      ctx.globalAlpha = 0.85;
      ctx.drawImage(spr, cl.x, cl.y);
      ctx.globalAlpha = 1;
    });

    // Pipes
    this.pipes.forEach(p => {
      const CAP_H = 20, CAP_OVR = 6;
      const topH  = p.gapTop;
      const botY  = p.gapTop + GAP;
      const botH  = PLAY_H - botY;

      // Top pipe body
      const bodyGrad = ctx.createLinearGradient(p.x, 0, p.x + PIPE_W, 0);
      bodyGrad.addColorStop(0,   '#15803D');
      bodyGrad.addColorStop(0.3, '#22C55E');
      bodyGrad.addColorStop(0.7, '#16A34A');
      bodyGrad.addColorStop(1,   '#14532D');

      // Top body
      if (topH > 0) {
        roundRect(ctx, p.x, 0, PIPE_W, topH, 0);
        ctx.fillStyle = bodyGrad; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(p.x + 5, 0, 9, topH);
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.fillRect(p.x + PIPE_W - 8, 0, 8, topH);
        // Top cap
        const capGrad = ctx.createLinearGradient(p.x - CAP_OVR, 0, p.x + PIPE_W + CAP_OVR, 0);
        capGrad.addColorStop(0, '#14532D'); capGrad.addColorStop(0.4, '#22C55E'); capGrad.addColorStop(1, '#14532D');
        roundRect(ctx, p.x - CAP_OVR, topH - CAP_H, PIPE_W + CAP_OVR * 2, CAP_H, 5);
        ctx.fillStyle = capGrad; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        roundRect(ctx, p.x - CAP_OVR + 4, topH - CAP_H + 3, 12, CAP_H - 6, 3); ctx.fill();
      }

      // Bottom body
      if (botH > 0) {
        roundRect(ctx, p.x, botY, PIPE_W, botH, 0);
        ctx.fillStyle = bodyGrad; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(p.x + 5, botY, 9, botH);
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.fillRect(p.x + PIPE_W - 8, botY, 8, botH);
        // Bottom cap
        const capGrad2 = ctx.createLinearGradient(p.x - CAP_OVR, 0, p.x + PIPE_W + CAP_OVR, 0);
        capGrad2.addColorStop(0, '#14532D'); capGrad2.addColorStop(0.4, '#22C55E'); capGrad2.addColorStop(1, '#14532D');
        roundRect(ctx, p.x - CAP_OVR, botY, PIPE_W + CAP_OVR * 2, CAP_H, 5);
        ctx.fillStyle = capGrad2; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        roundRect(ctx, p.x - CAP_OVR + 4, botY + 3, 12, CAP_H - 6, 3); ctx.fill();
      }
    });

    // Ground (scrolling)
    ctx.drawImage(this.sprites.ground, this.groundX, PLAY_H);
    ctx.drawImage(this.sprites.ground, this.groundX + W, PLAY_H);

    // Particles
    this.particles.forEach(p => {
      ctx.globalAlpha = Math.max(0, p.life / 40);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Bird
    const birdSpr = this.wingUp ? this.sprites.birdUp : this.sprites.birdDown;
    ctx.save();
    ctx.translate(BIRD_X, this.birdY + BIRD_H / 2);
    ctx.rotate((this.birdAngle * Math.PI) / 180);
    ctx.drawImage(birdSpr, -birdSpr.width / 2, -birdSpr.height / 2);
    ctx.restore();

    // Score in-game (only while playing)
    if (state === 'playing' || state === 'paused' || state === 'dying') {
      this._drawScore(ctx);
    }
  }

  _drawScore(ctx) {
    const s = String(this.score);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = `bold 52px 'Poppins', sans-serif`;
    // Outline
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.strokeText(s, W / 2, 72);
    // Fill
    ctx.fillStyle = 'white';
    ctx.fillText(s, W / 2, 72);
    ctx.restore();
  }
}
