// --- CORE GAME ENGINE, PHYSICS & INPUTS ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const W = 800, H = 450;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// --- SHARED STATE ---
let theme = 'cyber';
let gameMode = 'home'; // 'home' | 'playing' | 'mapTransition'
let currentLevel = 0;
let deaths = 0;
let shakeFrames = 0;
let hitStopFrames = 0;
let frameCount = 0;
let particles = [];
let debris = [];
let shockwaves = [];
let afterImages = [];

const mapTrans = {
  fromIdx: 0,
  toIdx: 1,
  progress: 0,
  phase: 'travel',
  arriveTimer: 0,
  trail: []
};

const scarfNodes = Array.from({ length: 7 }, () => ({ x: 60, y: 310 }));

const weather = Array.from({ length: 36 }, () => ({
  x: Math.random() * W,
  y: Math.random() * H,
  spdY: 2.5 + Math.random() * 4,
  spdX: -1.2 - Math.random() * 1.5,
  size: 2 + Math.random() * 3,
  rot: Math.random() * Math.PI * 2
}));

const keys = { left: false, right: false, jump: false, duck: false };

const STAND_H = 40;
const CROUCH_H = 22;

const player = {
  x: 60, y: 300, w: 28, h: STAND_H,
  vx: 0, vy: 0,
  speed: 4.6,
  jumpPower: -11.5,
  grounded: false,
  crouching: false,
  scaleX: 1, scaleY: 1,
  tilt: 0,
  spinAngle: 0,
  flungTimer: 0,
  walkCycle: 0,
  earLag: 0,
  panicTimer: 0,
  dead: false,
  deadTimer: 0,
  squashed: false,
  enteringPortal: false,
  portalProgress: 0,
  facing: 1
};

let levelState = null;

function cloneLevel(idx) {
  const raw = LEVELS[idx];
  return {
    spawn: { ...raw.spawn },
    goal: { ...raw.goal },
    chaser: raw.chaser ? { ...raw.chaser } : null,
    platforms: raw.platforms.map(p => ({ ...p })),
    traps: raw.traps.map(t => ({ ...t }))
  };
}

function showHome() {
  gameMode = 'home';
  document.getElementById('homeScreen').classList.remove('hidden');
  document.getElementById('hud').classList.add('hidden');
  document.getElementById('controls').classList.add('hidden');
  document.getElementById('winModal').style.display = 'none';
  hideTaunt();
}

function loadLevel(idx, keepTaunt = false) {
  gameMode = 'playing';
  document.getElementById('homeScreen').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');
  document.getElementById('controls').classList.remove('hidden');
  currentLevel = idx;
  levelState = cloneLevel(idx);
  player.x = levelState.spawn.x;
  player.y = levelState.spawn.y;
  player.h = STAND_H;
  player.crouching = false;
  player.vx = 0;
  player.vy = 0;
  player.dead = false;
  player.deadTimer = 0;
  player.squashed = false;
  player.enteringPortal = false;
  player.portalProgress = 0;
  player.panicTimer = 0;
  player.flungTimer = 0;
  player.spinAngle = 0;
  player.scaleX = 1;
  player.scaleY = 1;
  afterImages = [];
  for (const n of scarfNodes) { n.x = player.x + 14; n.y = player.y + 12; }
  const num = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;
  const tot = LEVELS.length < 10 ? `0${LEVELS.length}` : `${LEVELS.length}`;
  document.getElementById('levelLabel').textContent = `STAGE ${num} / ${tot}`;
  if (!keepTaunt) hideTaunt();
}

function startMapTransition(fromIdx, toIdx) {
  gameMode = 'mapTransition';
  document.getElementById('controls').classList.add('hidden');
  hideTaunt();
  mapTrans.fromIdx = fromIdx;
  mapTrans.toIdx = toIdx;
  mapTrans.progress = 0;
  mapTrans.phase = 'travel';
  mapTrans.arriveTimer = 0;
  mapTrans.trail = [];
  particles = [];
  shockwaves = [];
  sfx.travel();
}

let tauntTimeout = null;
function showTaunt(msg) {
  const el = document.getElementById('tauntBanner');
  el.textContent = msg;
  el.style.opacity = '1';
  el.style.transform = 'translateX(-50%) scale(1.06)';
  clearTimeout(tauntTimeout);
  tauntTimeout = setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(-50%) scale(1)';
  }, 1900);
}

function hideTaunt() {
  document.getElementById('tauntBanner').style.opacity = '0';
}

function spawnParticles(x, y, color, count = 16, speed = 5.5, glow = true) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = 1.2 + Math.random() * speed;
    particles.push({
      x, y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 1.8,
      life: 24 + Math.random() * 18,
      maxLife: 42,
      size: 2.5 + Math.random() * 4,
      color,
      glow
    });
  }
}

function spawnDebris(x, y, w, color) {
  for (let i = 0; i < 10; i++) {
    debris.push({
      x: x + Math.random() * w,
      y: y + Math.random() * 14,
      vx: (Math.random() - 0.5) * 4,
      vy: -2 - Math.random() * 4,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.25,
      size: 6 + Math.random() * 7,
      life: 45,
      color
    });
  }
}

function addShockwave(x, y, color) {
  shockwaves.push({ x, y, r: 8, maxR: 85, alpha: 0.95, color });
}

function killPlayer(tauntMsg, squash = false, sound = 'burst') {
  if (player.dead || player.enteringPortal) return;
  player.dead = true;
  player.deadTimer = 44;
  player.squashed = squash;
  deaths++;
  document.getElementById('deathLabel').textContent = `FAILS: ${deaths}`;
  shakeFrames = 16;
  hitStopFrames = 3;
  sfx[sound]();
  showTaunt(tauntMsg);
  const pColor = theme === 'cyber' ? '#22d3ee' : '#ff2e74';
  spawnParticles(player.x + player.w / 2, player.y + player.h / 2, pColor, 28, 7.5);
  addShockwave(player.x + player.w / 2, player.y + player.h / 2, pColor);
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function getMapCurvePoint(n1, n2, t) {
  const mx = (n1.x + n2.x) / 2;
  const my = (n1.y + n2.y) / 2 - 22;
  const inv = 1 - t;
  return {
    x: inv * inv * n1.x + 2 * inv * t * mx + t * t * n2.x,
    y: inv * inv * n1.y + 2 * inv * t * my + t * t * n2.y
  };
}

function updateMapTransition() {
  const n1 = MAP_NODES[mapTrans.fromIdx];
  const n2 = MAP_NODES[mapTrans.toIdx];

  if (mapTrans.phase === 'travel') {
    mapTrans.progress += 0.013;
    const ease = mapTrans.progress < 0.5
      ? 2 * mapTrans.progress * mapTrans.progress
      : 1 - Math.pow(-2 * mapTrans.progress + 2, 2) / 2;

    const pos = getMapCurvePoint(n1, n2, Math.min(1, ease));
    mapTrans.trail.push({ x: pos.x, y: pos.y, alpha: 0.9 });
    if (mapTrans.trail.length > 18) mapTrans.trail.shift();

    if (frameCount % 2 === 0) {
      const pCol = theme === 'cyber' ? '#22d3ee' : '#fef08a';
      particles.push({
        x: pos.x - 10,
        y: pos.y + 4,
        vx: -1.5 - Math.random() * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        life: 20,
        maxLife: 20,
        size: theme === 'cyber' ? 3.5 : 4.5,
        color: pCol
      });
    }

    if (mapTrans.progress >= 1) {
      mapTrans.progress = 1;
      mapTrans.phase = 'arrive';
      mapTrans.arriveTimer = 46;
      sfx.arrive();
      addShockwave(n2.x, n2.y, theme === 'cyber' ? '#22d3ee' : '#ff2e74');
      spawnParticles(n2.x, n2.y, theme === 'cyber' ? '#4ade80' : '#fef08a', 24, 4.5);
    }
  } else {
    mapTrans.arriveTimer--;
    if (mapTrans.arriveTimer <= 0) {
      loadLevel(mapTrans.toIdx, false);
    }
  }
}

function update() {
  frameCount++;

  // Animate ambient weather on Home & Playing screens
  for (const w of weather) {
    w.y += theme === 'cyber' ? w.spdY * 2.2 : w.spdY * 0.45;
    w.x += theme === 'cyber' ? w.spdX * 0.5 : Math.sin(frameCount * 0.03 + w.rot) * 0.8;
    w.rot += 0.04;
    if (w.y > H) { w.y = -10; w.x = Math.random() * W; }
    if (w.x < 0) w.x = W;
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx; p.y += p.vy; p.vy += (gameMode === 'mapTransition' ? 0.04 : 0.22); p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const s = shockwaves[i];
    s.r += 5; s.alpha -= 0.055;
    if (s.alpha <= 0) shockwaves.splice(i, 1);
  }

  if (gameMode === 'home') return;
  if (gameMode === 'mapTransition') {
    updateMapTransition();
    return;
  }

  if (hitStopFrames > 0) { hitStopFrames--; return; }
  if (shakeFrames > 0) shakeFrames--;
  if (player.panicTimer > 0) player.panicTimer--;

  for (let i = debris.length - 1; i >= 0; i--) {
    const d = debris[i];
    d.x += d.vx; d.y += d.vy; d.vy += 0.45; d.rot += d.vrot; d.life--;
    if (d.life <= 0) debris.splice(i, 1);
  }
  for (let i = afterImages.length - 1; i >= 0; i--) {
    afterImages[i].alpha -= 0.09;
    if (afterImages[i].alpha <= 0) afterImages.splice(i, 1);
  }

  if (!levelState) return;

  if (player.enteringPortal) {
    player.portalProgress += 0.065;
    const g = levelState.goal;
    const gx = g.x + g.w / 2 - player.w / 2;
    const gy = g.y + g.h / 2 - player.h / 2;
    player.x += (gx - player.x) * 0.2;
    player.y += (gy - player.y) * 0.2;
    player.spinAngle += 0.35;
    player.scaleX = Math.max(0.05, 1 - player.portalProgress);
    player.scaleY = Math.max(0.05, 1 - player.portalProgress * 0.7);
    if (player.portalProgress >= 1) {
      if (currentLevel + 1 < LEVELS.length) {
        startMapTransition(currentLevel, currentLevel + 1);
      } else {
        document.getElementById('winStats').textContent = `All ${LEVELS.length} Stages Cleared! Total Fails: ${deaths}`;
        document.getElementById('winModal').style.display = 'flex';
      }
    }
    return;
  }

  if (player.dead) {
    player.deadTimer--;
    if (!player.squashed) {
      player.vy += 0.52;
      player.y += player.vy;
      player.x += player.vx;
      player.spinAngle += 0.25;
    }
    if (player.deadTimer <= 0) loadLevel(currentLevel, true);
    return;
  }

  // --- CROUCH / BEND-DOWN LOGIC ---
  const wantsCrouch = keys.duck && player.grounded && player.flungTimer <= 0;
  if (wantsCrouch && !player.crouching) {
    player.crouching = true;
    player.y += (STAND_H - CROUCH_H);
    player.h = CROUCH_H;
    sfx.duck();
  } else if (!wantsCrouch && player.crouching) {
    player.crouching = false;
    player.y -= (STAND_H - CROUCH_H);
    player.h = STAND_H;
  }

  if (player.flungTimer > 0) {
    player.flungTimer--;
    player.spinAngle -= 0.36;
  } else {
    player.spinAngle = 0;
    const moveSpd = player.crouching ? player.speed * 0.72 : player.speed;
    if (keys.left) {
      player.vx = -moveSpd;
      player.facing = -1;
      player.walkCycle += 0.38;
    } else if (keys.right) {
      player.vx = moveSpd;
      player.facing = 1;
      player.walkCycle += 0.38;
    } else {
      player.vx *= 0.72;
      if (Math.abs(player.vx) < 0.1) { player.vx = 0; player.walkCycle = 0; }
    }
  }

  player.tilt += (player.vx * 0.035 - player.tilt) * 0.22;
  player.earLag += (player.vy * 0.45 - player.earLag) * 0.2;

  if (keys.jump && player.grounded && player.flungTimer <= 0) {
    if (player.crouching) {
      player.crouching = false;
      player.y -= (STAND_H - CROUCH_H);
      player.h = STAND_H;
    }
    player.vy = player.jumpPower;
    player.grounded = false;
    player.scaleX = 0.72;
    player.scaleY = 1.35;
    sfx.jump();
    spawnParticles(player.x + player.w / 2, player.y + player.h, theme === 'cyber' ? '#38bdf8' : '#fef08a', 10, 3.2);
  }

  player.vy += 0.58;
  if (player.vy > 13.5) player.vy = 13.5;

  if ((Math.abs(player.vx) > 3.6 || !player.grounded) && frameCount % 2 === 0) {
    afterImages.push({ x: player.x, y: player.y, h: player.h, facing: player.facing, alpha: 0.35 });
  }

  player.x += player.vx;
  if (player.x < 0) player.x = 0;
  if (player.x + player.w > W) player.x = W - player.w;

  const wasGrounded = player.grounded;
  player.grounded = false;
  player.y += player.vy;

  for (const plat of levelState.platforms) {
    if (plat.type === 'fall' && plat.triggered) {
      if (plat.shake > 0) {
        plat.shake--;
      } else {
        plat.vy += 0.75;
        plat.y += plat.vy;
      }
    }

    if (rectsOverlap(player, plat)) {
      if (player.vy >= 0 && player.y + player.h - player.vy <= plat.y + 12) {
        player.y = plat.y - player.h;
        player.vy = 0;
        player.grounded = true;
        player.flungTimer = 0;
        if (!wasGrounded) {
          player.scaleX = 1.32;
          player.scaleY = 0.68;
          spawnParticles(player.x + player.w / 2, plat.y, theme === 'cyber' ? '#38bdf8' : '#fda4af', 7, 2.4);
        }
        if (plat.type === 'fall' && !plat.triggered) {
          plat.triggered = true;
          plat.shake = 6;
          player.panicTimer = 35;
          shakeFrames = 8;
          sfx.bonk();
          showTaunt("BRIDGE COLLAPSED!");
          spawnDebris(plat.x, plat.y, plat.w, theme === 'cyber' ? '#f43f5e' : '#fda4af');
        }
      }
    }
  }

  player.scaleX += (1 - player.scaleX) * 0.22;
  player.scaleY += (1 - player.scaleY) * 0.22;

  scarfNodes[0].x = player.x + player.w / 2 - player.facing * 4;
  scarfNodes[0].y = player.y + (player.crouching ? 6 : 14);
  for (let i = 1; i < scarfNodes.length; i++) {
    const prev = scarfNodes[i - 1];
    const curr = scarfNodes[i];
    curr.x += (-player.facing * 2.2) + Math.sin(frameCount * 0.25 + i) * 0.6;
    curr.y += 0.4 + Math.cos(frameCount * 0.2 + i) * 0.5;
    const dx = curr.x - prev.x;
    const dy = curr.y - prev.y;
    const dist = Math.hypot(dx, dy) || 1;
    const maxDist = 5.5;
    if (dist > maxDist) {
      curr.x = prev.x + (dx / dist) * maxDist;
      curr.y = prev.y + (dy / dist) * maxDist;
    }
  }

  // --- UPDATE CHASER WALL ---
  if (levelState.chaser && levelState.chaser.active) {
    levelState.chaser.x += levelState.chaser.speed;
    if (player.x < levelState.chaser.x + 8) {
      killPlayer("TOO SLOW! CAUGHT BY THE CHASER!", false, 'burst');
    }
  }

  // --- UPDATE TRAPS ---
  for (const trap of levelState.traps) {
    if (trap.type === 'spring') {
      if (trap.anim > 0) trap.anim *= 0.88;
      if (rectsOverlap(player, trap) && player.flungTimer <= 0) {
        trap.anim = 54;
        player.vx = -15.5;
        player.vy = -12.5;
        player.grounded = false;
        player.flungTimer = 28;
        player.panicTimer = 45;
        shakeFrames = 16;
        hitStopFrames = 2;
        sfx.spring();
        showTaunt(trap.taunt);
        spawnParticles(trap.x + trap.w / 2, trap.y, '#facc15', 24, 8);
        addShockwave(trap.x + trap.w / 2, trap.y, '#facc15');
      }
    }

    if (trap.type === 'bubble') {
      trap.y = trap.baseY + Math.sin(frameCount * trap.speed) * trap.range;
      if (trap.burstTimer > 0) { trap.burstTimer--; continue; }
      const cx = player.x + player.w / 2;
      const cy = player.y + player.h / 2;
      if (Math.hypot(cx - trap.x, cy - trap.y) < trap.r + 12) {
        trap.burstTimer = 45;
        spawnParticles(trap.x, trap.y, theme === 'cyber' ? '#f43f5e' : '#f472b6', 30, 9);
        addShockwave(trap.x, trap.y, theme === 'cyber' ? '#f43f5e' : '#f472b6');
        killPlayer(trap.taunt, false, 'burst');
      }
    }

    if (trap.type === 'crusher') {
      if (trap.cooldown > 0) trap.cooldown--;
      if (trap.state === 'idle' && trap.cooldown <= 0 &&
          player.x + player.w > trap.triggerX && player.x < trap.triggerX + trap.w + 20) {
        trap.state = 'slamming';
        player.panicTimer = 28;
      }
      if (trap.state === 'slamming') {
        trap.vy += 2.7;
        trap.y += trap.vy;
        if (trap.y + trap.h >= 350) {
          trap.y = 350 - trap.h;
          trap.vy = 0;
          trap.state = 'waiting';
          trap.waitTimer = 22;
          shakeFrames = 13;
          sfx.crush();
          spawnParticles(trap.x + trap.w / 2, 350, '#94a3b8', 18, 6);
        }
      } else if (trap.state === 'waiting') {
        trap.waitTimer--;
        if (trap.waitTimer <= 0) trap.state = 'retracting';
      } else if (trap.state === 'retracting') {
        trap.y -= 2.9;
        if (trap.y <= trap.startY) {
          trap.y = trap.startY;
          trap.state = 'idle';
          trap.cooldown = 75;
        }
      }
      if (rectsOverlap(player, trap)) killPlayer(trap.taunt, true, 'crush');
    }

    // Horizontal Head-Height Dasher (Forces Ducking!)
    if (trap.type === 'dasher') {
      if (trap.state === 'wait') {
        trap.timer--;
        if (trap.timer <= 0) {
          trap.state = 'warn';
          trap.warnTimer = 28;
          trap.x = W + 20;
        }
      } else if (trap.state === 'warn') {
        trap.warnTimer--;
        if (trap.warnTimer <= 0) {
          trap.state = 'dash';
          sfx.dash();
        }
      } else if (trap.state === 'dash') {
        trap.x -= trap.speed;
        if (rectsOverlap(player, trap)) {
          killPlayer(trap.taunt, false, 'burst');
        }
        if (trap.x + trap.w < -40) {
          trap.state = 'wait';
          trap.timer = trap.interval;
        }
      }
    }

    // Aerial Down-Pusher (Dashes Down to Push Player Down!)
    if (trap.type === 'downPusher') {
      if (trap.cooldown > 0) trap.cooldown--;
      if (trap.state === 'idle' && trap.cooldown <= 0 &&
          player.x + player.w > trap.triggerX && player.x < trap.triggerX + trap.w + 25) {
        trap.state = 'slamming';
        trap.vy = 11.5;
        player.panicTimer = 25;
        sfx.dash();
      }
      if (trap.state === 'slamming') {
        trap.vy += 1.4;
        trap.y += trap.vy;
        if (trap.y + trap.h >= 348) {
          trap.y = 348 - trap.h;
          trap.vy = 0;
          trap.state = 'waiting';
          trap.waitTimer = 18;
          shakeFrames = 10;
          sfx.crush();
          spawnParticles(trap.x + trap.w / 2, 348, '#facc15', 14, 5);
        }
      } else if (trap.state === 'waiting') {
        trap.waitTimer--;
        if (trap.waitTimer <= 0) trap.state = 'retracting';
      } else if (trap.state === 'retracting') {
        trap.y -= 3.2;
        if (trap.y <= trap.startY) {
          trap.y = trap.startY;
          trap.state = 'idle';
          trap.cooldown = 65;
        }
      }
      if (rectsOverlap(player, trap)) {
        // Violently pushes player down or squashes them!
        player.vy = 14;
        killPlayer(trap.taunt, player.grounded, 'crush');
      }
    }

    if (trap.type === 'hiddenBlock') {
      if (rectsOverlap(player, trap)) {
        if (player.vy >= 0 && player.y + player.h - player.vy <= trap.y + 12) {
          trap.revealed = true;
          player.y = trap.y - player.h;
          player.vy = 0;
          player.grounded = true;
        } else if (player.vy < 0 && player.y - player.vy >= trap.y + trap.h - 12) {
          trap.revealed = true;
          player.y = trap.y + trap.h;
          player.vy = 3.5;
          player.vx = 0;
          player.panicTimer = 35;
          shakeFrames = 9;
          sfx.bonk();
          showTaunt(trap.taunt);
          spawnParticles(trap.x + trap.w / 2, trap.y + trap.h, '#fbbf24', 14, 4.5);
          addShockwave(trap.x + trap.w / 2, trap.y + trap.h, '#fbbf24');
        }
      }
    }
  }

  const g = levelState.goal;
  if (g.runaway && !g.fled && Math.abs(player.x - g.x) < 100) {
    g.fled = true;
    player.panicTimer = 40;
    sfx.spring();
    showTaunt("PORTAL RELOCATING! CHASE IT!");
  }
  if (g.fled && g.x > g.targetX) g.x -= 6.8;

  if (player.y > H + 20) killPlayer("FELL INTO THE ABYSS!", false, 'burst');

  if (rectsOverlap(player, g) && (!g.runaway || g.x <= g.targetX + 5)) {
    player.enteringPortal = true;
    sfx.portal();
    spawnParticles(g.x + g.w / 2, g.y + g.h / 2, '#4ade80', 35, 8);
    addShockwave(g.x + g.w / 2, g.y + g.h / 2, '#4ade80');
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

// --- INPUTS & NAVIGATION ---
function bindTouch(id, keyName) {
  const el = document.getElementById(id);
  const onDown = (e) => { e.preventDefault(); keys[keyName] = true; el.classList.add('pressed'); };
  const onUp = (e) => { e.preventDefault(); keys[keyName] = false; el.classList.remove('pressed'); };
  el.addEventListener('touchstart', onDown, { passive: false });
  el.addEventListener('touchend', onUp, { passive: false });
  el.addEventListener('touchcancel', onUp, { passive: false });
  el.addEventListener('mousedown', onDown);
  el.addEventListener('mouseup', onUp);
  el.addEventListener('mouseleave', onUp);
}
bindTouch('btnLeft', 'left');
bindTouch('btnRight', 'right');
bindTouch('btnJump', 'jump');
bindTouch('btnDuck', 'duck');

window.addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
    e.preventDefault();
  }
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') keys.jump = true;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.duck = true;
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') keys.jump = false;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.duck = false;
});

function toggleTheme(btn) {
  theme = theme === 'cyber' ? 'cute' : 'cyber';
  document.body.className = theme;
  document.getElementById('themeToggle').textContent = `MODE: ${theme.toUpperCase()}`;
  document.getElementById('homeThemeToggle').textContent = `MODE: ${theme.toUpperCase()}`;
  if (btn) btn.blur();
  sfx.jump();
}

document.getElementById('themeToggle').addEventListener('click', (e) => toggleTheme(e.currentTarget));
document.getElementById('homeThemeToggle').addEventListener('click', (e) => toggleTheme(e.currentTarget));

document.getElementById('startDailyBtn').addEventListener('click', (e) => {
  e.currentTarget.blur();
  deaths = 0;
  document.getElementById('deathLabel').textContent = 'FAILS: 0';
  loadLevel(0);
});

document.getElementById('storyBtn').addEventListener('click', (e) => {
  e.currentTarget.blur();
  sfx.bonk();
  showTaunt("STORY CHAPTER 1 COMING SOON! PLAY DAILY CHALLENGE!");
});

document.getElementById('homeBtn').addEventListener('click', (e) => {
  e.currentTarget.blur();
  showHome();
});

document.getElementById('restartBtn').addEventListener('click', (e) => {
  e.currentTarget.blur();
  loadLevel(currentLevel);
});

document.getElementById('playAgainBtn').addEventListener('click', (e) => {
  e.currentTarget.blur();
  deaths = 0;
  document.getElementById('deathLabel').textContent = 'FAILS: 0';
  document.getElementById('winModal').style.display = 'none';
  loadLevel(0);
});

document.getElementById('winHomeBtn').addEventListener('click', (e) => {
  e.currentTarget.blur();
  showHome();
});

showHome();
loop();
