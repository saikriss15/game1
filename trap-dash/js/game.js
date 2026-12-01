// --- TRAP DASH LEGEND 100+ ENGINE ---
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

let profile = StorageManager.load();
let theme = profile.theme || 'cyber';

let playType = 'chaos'; // 'chaos' | 'story' | 'daily'
let dailyTier = 'medium';
let gameMode = 'home';  // 'home' | 'ready' | 'dialogue' | 'playing' | 'paused' | 'mapTransition'
let currentLevel = 0;
let runDeaths = 0;
let stageElapsedMs = 0;
let lastFrameTs = performance.now();
let lastShareText = '';

let armedShield = false;
let armedXray = false;
let activeShield = false;
let activeXray = false;
let shieldInvuln = 0;

let cameraX = 0;
let shakeFrames = 0;
let hitStopFrames = 0;
let frameCount = 0;
let particles = [];
let debris = [];
let shockwaves = [];
let afterImages = [];

let activeCheckpointSpawn = null;
let checkpointAmmo = 0;
let storyDifficulty = 'easy'; // 'easy' | 'challenge'
let storyLives = 3;
let lastDeathPos = null;
let projectiles = [];
let weaponAmmo = 0;
let activeTapSwitch = null;
let dialogueQueue = [];
let dialogueIdx = 0;
let dialogueCallback = null;

const mapTrans = { fromIdx: 0, toIdx: 1, progress: 0, phase: 'celebrate', timer: 0, arriveTimer: 0, trail: [] };
const scarfNodes = Array.from({ length: 7 }, () => ({ x: 60, y: 310 }));
const weather = Array.from({ length: 36 }, () => ({
  x: Math.random() * W, y: Math.random() * H,
  spdY: 2.5 + Math.random() * 4, spdX: -1.2 - Math.random() * 1.5,
  size: 2 + Math.random() * 3, rot: Math.random() * Math.PI * 2
}));

const keys = { left: false, right: false, jump: false, duck: false };
const STAND_H = 40, CROUCH_H = 22;

const player = {
  x: 60, y: 300, w: 28, h: STAND_H, vx: 0, vy: 0,
  speed: 4.6, jumpPower: -11.5, grounded: false,
  coyoteTimer: 0, jumpBuffer: 0, crouching: false, tapDuckTimer: 0, justJumped: false,
  scaleX: 1, scaleY: 1, tilt: 0, spinAngle: 0, flungTimer: 0,
  walkCycle: 0, earLag: 0, panicTimer: 0,
  dead: false, deadTimer: 0, squashed: false,
  enteringPortal: false, portalProgress: 0, facing: 1
};

let levelState = null;

function applySettingsUI() {
  document.body.className = theme;
  document.getElementById('homeThemeToggle').textContent = `MODE: ${theme.toUpperCase()}`;
  document.getElementById('homeAudioToggle').textContent = profile.bgmOn ? '🔊 BGM: ON' : '🔇 BGM: OFF';
  document.getElementById('muteBtn').textContent = profile.bgmOn ? '🔊' : '🔇';
  document.getElementById('homeHapticToggle').textContent = profile.hapticsOn ? '📳 VIBE: ON' : '📴 VIBE: OFF';
}
applySettingsUI();

function syncCoinDisplays() {
  document.getElementById('homeCoins').textContent = `🪙 ${profile.coins}`;
  document.getElementById('hudCoins').textContent = `🪙 ${profile.coins}`;
  document.getElementById('shopCoins').textContent = `🪙 ${profile.coins}`;
}

function addCoins(amount) {
  profile.coins += amount;
  StorageManager.save(profile);
  syncCoinDisplays();
  sfx.coin();
}

function ensureTodayDailyReset() {
  const today = getTodayDateStr();
  if (profile.dailyClearedTiersDate !== today) {
    profile.dailyClearedTiersDate = today;
    profile.dailyClearedTiers = [];
    StorageManager.save(profile);
  }
}

function updateHomeCards() {
  ensureTodayDailyReset();
  syncCoinDisplays();

  const cTitle = document.getElementById('chaosTitle');
  const cTag = document.getElementById('chaosTag');
  if (profile.chaosStage > 0) {
    cTitle.textContent = `STAGE ${String(profile.chaosStage + 1).padStart(3, '0')}`;
    cTag.textContent = `CONTINUE • MAX: ${profile.chaosMaxStage + 1}`;
  } else {
    cTitle.textContent = 'ENDLESS GAUNTLET';
    cTag.textContent = '100+ ESCALATING STAGES';
  }

  const sTitle = document.getElementById('storyTitle');
  const sTag = document.getElementById('storyTag');
  if (profile.storyCleared) {
    sTitle.textContent = 'STORY — CH. 1 ★';
    sTag.textContent = 'CLEARED • REPLAY CH. 1';
  } else if (profile.storyStage > 0) {
    sTitle.textContent = `STORY: STAGE ${profile.storyStage + 1}/${STORY_CHAPTER_1.length}`;
    sTag.textContent = 'CONTINUE RESCUE';
  } else {
    sTitle.textContent = 'STORY — CH. 1';
    sTag.textContent = '6 EPIC CHAPTERS • EASY / 3-LIFE';
  }

  const today = getTodayDateStr();
  const doneToday = profile.lastDailyDate === today;
  document.getElementById('dailyTag').textContent = doneToday
    ? `✓ STREAK SAFE • 🔥 ${profile.dailyStreak}D`
    : `🔥 STREAK: ${profile.dailyStreak}D`;
  document.getElementById('dailyTitle').textContent = `DAILY RUSH #${getDailyNumber(today)}`;
  document.getElementById('dailyDesc').textContent = doneToday
    ? `Cleared (${profile.dailyClearedTiers.length}/3 tiers) • Replay anytime!`
    : 'Easy / Medium / Hard • Any 1 keeps streak!';
}

function showHome() {
  gameMode = 'home';
  activeCheckpointSpawn = null;
  updateHomeCards();
  document.getElementById('homeScreen').classList.remove('hidden');
  ['stageStartOverlay','dialogueOverlay','hud','progressBarWrap','bossHudWrap','controls','winModal','shopModal','milestonesModal','pauseModal','dailySelectModal','stageSelectModal','storyModeModal','reviveModal'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });
  hideTaunt();
}

function cloneRawLevel(raw) {
  return {
    width: raw.width || 1600,
    spawn: { ...raw.spawn },
    checkpoint: raw.checkpoint ? { ...raw.checkpoint } : null,
    checkpoints: raw.checkpoints ? raw.checkpoints.map(c => ({ ...c })) : [],
    goal: { ...raw.goal },
    chaser: raw.chaser ? { ...raw.chaser } : null,
    platforms: raw.platforms.map(p => ({ ...p })),
    traps: raw.traps.map(t => ({ ...t })),
    entities: raw.entities ? raw.entities.map(e => ({ ...e, shieldGate: e.shieldGate ? { ...e.shieldGate } : null })) : []
  };
}

function updateLifelineButtons() {
  document.getElementById('shieldCount').textContent = profile.inv.shield;
  document.getElementById('xrayCount').textContent = profile.inv.xray;
  document.getElementById('toggleShieldBtn').classList.toggle('armed', armedShield);
  document.getElementById('toggleXrayBtn').classList.toggle('armed', armedXray);
}

function loadStage(type, idx, keepTaunt = false, waitForStart = true, isRespawn = false) {
  playType = type;
  currentLevel = idx;

  if (!isRespawn) {
    activeCheckpointSpawn = null;
    checkpointAmmo = 0;
    lastDeathPos = null;
    armedShield = false;
    armedXray = false;
    activeShield = false;
    activeXray = false;
    stageElapsedMs = 0;
    if (type === 'story' && storyDifficulty === 'challenge') {
      storyLives = 3;
    }
  }

  let raw, badgeText, stageName, stageTip;
  if (type === 'chaos') {
    raw = buildGauntletStage(idx);
    const meta = getStageMeta(idx);
    badgeText = `STAGE ${String(meta.num).padStart(3, '0')} • ${meta.arc}`;
    stageName = theme === 'cyber' ? meta.cyberName : meta.cuteName;
    stageTip = meta.tip;
    document.getElementById('levelLabel').textContent = `STG ${String(meta.num).padStart(3, '0')}`;
    document.getElementById('skipStageBtn').classList.remove('hidden');
  } else if (type === 'story') {
    const ch = STORY_CHAPTER_1[idx];
    raw = ch.level;
    badgeText = `STORY CH.1 — STAGE ${idx + 1} / ${STORY_CHAPTER_1.length}`;
    stageName = theme === 'cyber' ? ch.cyberName : ch.cuteName;
    stageTip = ch.tip;
    document.getElementById('levelLabel').textContent = `STORY ${idx + 1}/${STORY_CHAPTER_1.length}`;
    document.getElementById('skipStageBtn').classList.remove('hidden');
  } else {
    const today = getTodayDateStr();
    const tierCfg = DAILY_TIERS[dailyTier] || DAILY_TIERS.medium;
    raw = generateDailyLevel(today, dailyTier);
    badgeText = `DAILY RUSH #${getDailyNumber(today)} • ${tierCfg.label}`;
    stageName = `${today} (${tierCfg.label})`;
    stageTip = `Clear this ${tierCfg.label} course to earn +${tierCfg.coins} 🪙 & keep your streak alive!`;
    document.getElementById('levelLabel').textContent = `DAILY ${tierCfg.label}`;
    document.getElementById('skipStageBtn').classList.add('hidden');
  }

  levelState = cloneRawLevel(raw);

  if (isRespawn && activeCheckpointSpawn) {
    player.x = activeCheckpointSpawn.x;
    player.y = activeCheckpointSpawn.y;
    if (levelState.checkpoint) levelState.checkpoint.reached = true;
    if (levelState.checkpoints) levelState.checkpoints.forEach(c => { if (c.x <= activeCheckpointSpawn.x) c.reached = true; });
    if (levelState.chaser) levelState.chaser.x = Math.max(-80, player.x - 230);
    cameraX = Math.max(0, Math.min(levelState.width - W, player.x - W * 0.35));
  } else {
    player.x = levelState.spawn.x;
    player.y = levelState.spawn.y;
    cameraX = 0;
  }

  player.h = STAND_H; player.crouching = false; player.tapDuckTimer = 0;
  player.coyoteTimer = 0; player.jumpBuffer = 0;
  player.vx = 0; player.vy = 0; player.grounded = true;
  player.dead = false; player.deadTimer = 0; player.squashed = false;
  player.enteringPortal = false; player.portalProgress = 0;
  player.panicTimer = 0; player.flungTimer = 0; player.spinAngle = 0;
  player.scaleX = 1; player.scaleY = 1; player.facing = 1;
  shieldInvuln = 0;
  afterImages = []; debris = []; projectiles = []; activeTapSwitch = null;
  weaponAmmo = isRespawn ? checkpointAmmo : 0;
  if (isRespawn && weaponAmmo > 0 && levelState.entities) {
    levelState.entities.forEach(e => { if (e.type === 'weaponPickup' && e.x < player.x) e.collected = true; });
  }
  document.getElementById('bossHudWrap').classList.add('hidden');
  document.getElementById('btnAction').classList.add('hidden');
  for (const n of scarfNodes) { n.x = player.x + 14; n.y = player.y + 12; }

  document.getElementById('deathLabel').textContent = `FAILS: ${playType === 'chaos' ? profile.chaosDeaths : runDeaths}`;
  const livesEl = document.getElementById('livesLabel');
  if (playType === 'story' && storyDifficulty === 'challenge') {
    livesEl.classList.remove('hidden');
    livesEl.textContent = '❤️'.repeat(Math.max(0, storyLives)) || '💀 0';
  } else {
    livesEl.classList.add('hidden');
  }
  document.getElementById('timerLabel').textContent = `${(stageElapsedMs / 1000).toFixed(1)}s`;
  document.getElementById('progressBarFill').style.width = '0%';
  document.getElementById('homeScreen').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');
  document.getElementById('progressBarWrap').classList.remove('hidden');
  syncCoinDisplays();

  if (!keepTaunt) hideTaunt();

  if (type === 'story' && waitForStart && !isRespawn && STORY_CHAPTER_1[idx].introDialogue) {
    const lines = STORY_CHAPTER_1[idx].introDialogue[theme];
    showDialogue(lines, () => openReadyCard(badgeText, stageName, stageTip));
    return;
  }

  if (waitForStart) openReadyCard(badgeText, stageName, stageTip);
  else beginPlayingStage();
}

function openReadyCard(badge, title, tip) {
  gameMode = 'ready';
  document.getElementById('readyStageNum').textContent = badge;
  document.getElementById('readyStageName').textContent = title;
  document.getElementById('readyStageTip').textContent = tip;
  updateLifelineButtons();
  document.getElementById('stageStartOverlay').classList.remove('hidden');
  document.getElementById('controls').classList.add('hidden');
}

function beginPlayingStage() {
  if (gameMode === 'playing') return;
  if (armedShield && profile.inv.shield > 0) {
    profile.inv.shield--; activeShield = true; armedShield = false; StorageManager.save(profile);
  }
  if (armedXray && profile.inv.xray > 0) {
    profile.inv.xray--; activeXray = true; armedXray = false; StorageManager.save(profile);
  }
  lastFrameTs = performance.now();
  gameMode = 'playing';
  document.getElementById('stageStartOverlay').classList.add('hidden');
  document.getElementById('pauseModal').classList.add('hidden');
  document.getElementById('controls').classList.remove('hidden');
  sfx.start();
}

function pauseGame() {
  if (gameMode !== 'playing') return;
  gameMode = 'paused';
  keys.left = keys.right = keys.jump = keys.duck = false;
  document.getElementById('controls').classList.add('hidden');
  document.getElementById('pauseStageTitle').textContent = document.getElementById('levelLabel').textContent;
  document.getElementById('pauseStats').textContent = `Time: ${(stageElapsedMs / 1000).toFixed(1)}s • ${document.getElementById('deathLabel').textContent}`;
  document.getElementById('pauseModal').classList.remove('hidden');
}

// --- STORY DIALOGUE CONTROLLER ---
function showDialogue(lines, onDone) {
  if (!lines || lines.length === 0) { if (onDone) onDone(); return; }
  gameMode = 'dialogue';
  dialogueQueue = lines; dialogueIdx = 0; dialogueCallback = onDone;
  document.getElementById('controls').classList.add('hidden');
  document.getElementById('stageStartOverlay').classList.add('hidden');
  document.getElementById('dialogueOverlay').classList.remove('hidden');
  renderDialogueLine();
}

function renderDialogueLine() {
  const line = dialogueQueue[dialogueIdx];
  document.getElementById('dialoguePortrait').textContent = line.icon;
  document.getElementById('dialogueSpeaker').textContent = line.speaker;
  document.getElementById('dialogueText').textContent = line.text;
  document.getElementById('dialogueNextBtn').textContent = dialogueIdx + 1 < dialogueQueue.length ? 'NEXT ▶' : 'CONTINUE ▶';
  sfx.blip();
}

function advanceDialogue() {
  dialogueIdx++;
  if (dialogueIdx < dialogueQueue.length) renderDialogueLine();
  else closeDialogue();
}

function closeDialogue() {
  document.getElementById('dialogueOverlay').classList.add('hidden');
  const cb = dialogueCallback; dialogueCallback = null;
  if (cb) cb();
}

// --- DAILY RUSH COMPLETION ---
function handleDailyComplete() {
  ensureTodayDailyReset();
  const today = getTodayDateStr();
  const tierCfg = DAILY_TIERS[dailyTier] || DAILY_TIERS.medium;
  const elapsedSec = (stageElapsedMs / 1000).toFixed(1);
  let rewardMsg = '';

  if (profile.lastDailyDate !== today) {
    const gap = getDaysBetween(profile.lastDailyDate, today);
    if (gap === 1) profile.dailyStreak++;
    else if (gap === 2 && profile.inv.freeze > 0) {
      profile.inv.freeze--; profile.dailyStreak++;
      rewardMsg += '❄️ Streak Freeze saved your streak! ';
    } else profile.dailyStreak = 1;

    profile.dailyTotal++;
    profile.lastDailyDate = today;

    for (const ms of MILESTONES) {
      if (profile.dailyTotal >= ms.days && !profile.claimedMilestones.includes(ms.days)) {
        profile.claimedMilestones.push(ms.days);
        profile.coins += ms.coins;
        if (ms.unlockTrail) profile.hasRainbowTrail = true;
        if (ms.unlockSkin && !profile.unlockedSkins.includes(ms.unlockSkin)) profile.unlockedSkins.push(ms.unlockSkin);
        if (ms.unlockCrown) profile.hasCrown = true;
        rewardMsg += `🏆 UNLOCKED ${ms.title}! `;
      }
    }
  }

  if (!profile.dailyClearedTiers.includes(dailyTier)) {
    profile.dailyClearedTiers.push(dailyTier);
    addCoins(tierCfg.coins);
    rewardMsg += `+${tierCfg.coins} 🪙 (${tierCfg.label} Clear!) `;
  } else {
    rewardMsg += `${tierCfg.label} tier already claimed today!`;
  }

  StorageManager.save(profile);
  syncCoinDisplays();

  lastShareText = buildDailyShareText(today, dailyTier, runDeaths, elapsedSec, profile.dailyStreak);
  openWinModal(
    `DAILY #${getDailyNumber(today)} (${tierCfg.label}) CLEARED!`,
    `TIME: ${elapsedSec}s • 🔥 ${profile.dailyStreak}D STREAK`,
    rewardMsg,
    true,
    false
  );
}

function openWinModal(title, badge, statsText, showShare = false, showNext = false) {
  document.getElementById('controls').classList.add('hidden');
  document.getElementById('winTitle').textContent = title;
  document.getElementById('winBadge').textContent = badge;
  document.getElementById('winStats').textContent = statsText;
  document.getElementById('sharePreview').textContent = lastShareText;
  document.getElementById('sharePreview').classList.toggle('hidden', !showShare);
  document.getElementById('shareResultBtn').classList.toggle('hidden', !showShare);
  document.getElementById('nextStageBtn').classList.toggle('hidden', !showNext);
  document.getElementById('winModal').classList.remove('hidden');
}

function startMapTransition(fromIdx, toIdx) {
  profile.chaosStage = toIdx;
  if (toIdx > profile.chaosMaxStage) profile.chaosMaxStage = toIdx;
  addCoins(25);
  StorageManager.save(profile);

  gameMode = 'mapTransition';
  document.getElementById('controls').classList.add('hidden');
  document.getElementById('progressBarWrap').classList.add('hidden');
  hideTaunt();

  mapTrans.fromIdx = fromIdx; mapTrans.toIdx = toIdx;
  mapTrans.progress = 0; mapTrans.phase = 'celebrate';
  mapTrans.timer = 46; mapTrans.arriveTimer = 0; mapTrans.trail = [];
  particles = []; shockwaves = [];

  const n1 = MAP_NODES[fromIdx % MAP_NODES.length];
  sfx.celebrate();
  addShockwave(n1.x, n1.y, '#4ade80');
  spawnParticles(n1.x, n1.y, '#fef08a', 26, 5);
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
  }, 2100);
}
function hideTaunt() { document.getElementById('tauntBanner').style.opacity = '0'; }

function spawnParticles(x, y, color, count = 16, speed = 5.5, square = false) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2, spd = 1.2 + Math.random() * speed;
    particles.push({
      x, y, vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd - 1.8,
      life: 24 + Math.random() * 18, maxLife: 42, size: 3 + Math.random() * 4.5, color, square
    });
  }
}

function spawnDeathFX(x, y) {
  const fx = profile.equippedFx || 'classic';
  if (fx === 'confetti') {
    ['#f43f5e', '#facc15', '#4ade80', '#38bdf8', '#c084fc'].forEach(c => spawnParticles(x, y, c, 7, 8, true));
    addShockwave(x, y, '#fef08a');
  } else if (fx === 'error404') {
    spawnParticles(x, y, '#22c55e', 28, 7.5, true);
    spawnParticles(x, y, '#ffffff', 12, 6, true);
    addShockwave(x, y, '#22c55e');
  } else {
    const pColor = theme === 'cyber' ? '#22d3ee' : '#ff2e74';
    spawnParticles(x, y, pColor, 28, 7.5, false);
    addShockwave(x, y, pColor);
  }
}

function spawnDebris(x, y, w, color) {
  for (let i = 0; i < 10; i++) {
    debris.push({
      x: x + Math.random() * w, y: y + Math.random() * 14,
      vx: (Math.random() - 0.5) * 4, vy: -2 - Math.random() * 4,
      rot: Math.random() * Math.PI, vrot: (Math.random() - 0.5) * 0.25,
      size: 6 + Math.random() * 7, life: 45, color
    });
  }
}

function addShockwave(x, y, color) { shockwaves.push({ x, y, r: 8, maxR: 85, alpha: 0.95, color }); }

function killPlayer(tauntMsg, squash = false, sound = 'burst', ignoreShield = false) {
  if (player.dead || player.enteringPortal) return;
  if (shieldInvuln > 0 && !ignoreShield) return;

  if (activeShield && !ignoreShield) {
    activeShield = false; shieldInvuln = 65; player.vy = -10.5; player.grounded = false; shakeFrames = 10;
    sfx.shield(); showTaunt("🛡 ENERGY SHIELD SAVED YOU!");
    addShockwave(player.x + player.w / 2, player.y + player.h / 2, '#22d3ee');
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#22d3ee', 20, 6);
    return;
  }

  lastDeathPos = { x: Math.max(60, player.x - 45), y: 285 };
  player.dead = true; player.deadTimer = 44; player.squashed = squash;
  if (playType === 'chaos') {
    profile.chaosDeaths++; StorageManager.save(profile);
    document.getElementById('deathLabel').textContent = `FAILS: ${profile.chaosDeaths}`;
  } else {
    runDeaths++;
    document.getElementById('deathLabel').textContent = `FAILS: ${runDeaths}`;
  }
  shakeFrames = 16; hitStopFrames = 3;
  sfx[sound](); showTaunt(tauntMsg);
  spawnDeathFX(player.x + player.w / 2, player.y + player.h / 2);
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function getMapCurvePoint(n1, n2, t) {
  const mx = (n1.x + n2.x) / 2, my = (n1.y + n2.y) / 2 - 22, inv = 1 - t;
  return { x: inv * inv * n1.x + 2 * inv * t * mx + t * t * n2.x, y: inv * inv * n1.y + 2 * inv * t * my + t * t * n2.y };
}

function updateMapTransition() {
  const n1 = MAP_NODES[mapTrans.fromIdx % MAP_NODES.length];
  const n2 = MAP_NODES[mapTrans.toIdx % MAP_NODES.length];
  if (mapTrans.phase === 'celebrate') {
    mapTrans.timer--;
    if (mapTrans.timer <= 0) { mapTrans.phase = 'travel'; sfx.travel(); }
  } else if (mapTrans.phase === 'travel') {
    mapTrans.progress += 0.0068;
    const ease = mapTrans.progress < 0.5 ? 2 * mapTrans.progress * mapTrans.progress : 1 - Math.pow(-2 * mapTrans.progress + 2, 2) / 2;
    const pos = getMapCurvePoint(n1, n2, Math.min(1, ease));
    mapTrans.trail.push({ x: pos.x, y: pos.y, alpha: 0.95 });
    if (mapTrans.trail.length > 26) mapTrans.trail.shift();
    if (mapTrans.progress >= 1) {
      mapTrans.progress = 1; mapTrans.phase = 'arrive'; mapTrans.arriveTimer = 64;
      sfx.arrive();
      addShockwave(n2.x, n2.y, theme === 'cyber' ? '#22d3ee' : '#ff2e74');
      spawnParticles(n2.x, n2.y, theme === 'cyber' ? '#4ade80' : '#fef08a', 32, 5.5);
    }
  } else {
    mapTrans.arriveTimer--;
    if (mapTrans.arriveTimer <= 0) loadStage('chaos', mapTrans.toIdx, false, true, false);
  }
}

function update(dtMs) {
  frameCount++;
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
    const s = shockwaves[i]; s.r += 4.5; s.alpha -= 0.045;
    if (s.alpha <= 0) shockwaves.splice(i, 1);
  }

  if (gameMode === 'home' || gameMode === 'dialogue' || gameMode === 'paused') return;
  if (gameMode === 'mapTransition') { updateMapTransition(); return; }

  if (gameMode === 'ready') {
    scarfNodes[0].x = player.x + player.w / 2 - 4; scarfNodes[0].y = player.y + 14;
    for (let i = 1; i < scarfNodes.length; i++) {
      const prev = scarfNodes[i - 1], curr = scarfNodes[i];
      curr.x += -1.5 + Math.sin(frameCount * 0.15 + i) * 0.4; curr.y += 0.3 + Math.cos(frameCount * 0.15 + i) * 0.4;
      const dx = curr.x - prev.x, dy = curr.y - prev.y, dist = Math.hypot(dx, dy) || 1;
      if (dist > 5.5) { curr.x = prev.x + (dx / dist) * 5.5; curr.y = prev.y + (dy / dist) * 5.5; }
    }
    return;
  }

  if (!player.dead && !player.enteringPortal) {
    stageElapsedMs += dtMs;
    document.getElementById('timerLabel').textContent = `${(stageElapsedMs / 1000).toFixed(1)}s`;
  }

  if (hitStopFrames > 0) { hitStopFrames--; return; }
  if (shakeFrames > 0) shakeFrames--;
  if (shieldInvuln > 0) shieldInvuln--;
  if (player.panicTimer > 0) player.panicTimer--;
  if (player.tapDuckTimer > 0) player.tapDuckTimer--;
  if (player.jumpBuffer > 0) player.jumpBuffer--;
  player.justJumped = false;

  for (let i = debris.length - 1; i >= 0; i--) {
    const d = debris[i]; d.x += d.vx; d.y += d.vy; d.vy += 0.45; d.rot += d.vrot; d.life--;
    if (d.life <= 0) debris.splice(i, 1);
  }
  for (let i = afterImages.length - 1; i >= 0; i--) {
    afterImages[i].alpha -= 0.09;
    if (afterImages[i].alpha <= 0) afterImages.splice(i, 1);
  }

  if (!levelState) return;

  if (player.enteringPortal) {
    player.portalProgress += 0.036;
    const g = levelState.goal;
    const gx = g.x + g.w / 2 - player.w / 2;
    const gy = g.y + g.h / 2 - player.h / 2;
    // Spiral orbit pull into the expanded portal center
    const orbitR = (1 - player.portalProgress) * 22;
    const orbitAng = player.portalProgress * Math.PI * 5;
    player.x += (gx + Math.cos(orbitAng) * orbitR - player.x) * 0.22;
    player.y += (gy + Math.sin(orbitAng) * orbitR - player.y) * 0.22;
    player.spinAngle += 0.42;
    player.scaleX = Math.max(0.04, 1 - player.portalProgress * 0.95);
    player.scaleY = Math.max(0.04, 1 - player.portalProgress * 0.75);
    if (frameCount % 3 === 0) {
      spawnParticles(g.x + g.w / 2, g.y + g.h / 2, theme === 'cyber' ? '#22d3ee' : '#fef08a', 6, 5.5);
    }
    if (player.portalProgress >= 1) finishStage();
    return;
  }

  if (player.dead) {
    player.deadTimer--;
    if (!player.squashed) { player.vy += 0.52; player.y += player.vy; player.x += player.vx; player.spinAngle += 0.25; }
    if (player.deadTimer <= 0) {
      if (playType === 'story' && storyDifficulty === 'challenge') {
        storyLives--;
        document.getElementById('livesLabel').textContent = '❤️'.repeat(Math.max(0, storyLives)) || '💀 0';
        if (storyLives <= 0) {
          gameMode = 'paused';
          document.getElementById('controls').classList.add('hidden');
          document.getElementById('reviveCoinBtn').textContent = `🪙 150 REVIVE (HAVE ${profile.coins})`;
          document.getElementById('reviveModal').classList.remove('hidden');
          return;
        }
      }
      loadStage(playType, currentLevel, true, false, true);
    }
    return;
  }

  const wantsCrouch = (keys.duck || player.tapDuckTimer > 0) && player.grounded && player.flungTimer <= 0;
  if (wantsCrouch && !player.crouching) {
    player.crouching = true; player.y += (STAND_H - CROUCH_H); player.h = CROUCH_H; sfx.duck();
  } else if (!wantsCrouch && player.crouching) {
    player.crouching = false; player.y -= (STAND_H - CROUCH_H); player.h = STAND_H;
  }

  if (player.flungTimer > 0) {
    player.flungTimer--; player.spinAngle -= 0.36;
  } else {
    player.spinAngle = 0;
    const moveSpd = player.crouching ? player.speed * 0.75 : player.speed;
    if (keys.left) { player.vx = -moveSpd; player.facing = -1; player.walkCycle += 0.38; }
    else if (keys.right) { player.vx = moveSpd; player.facing = 1; player.walkCycle += 0.38; }
    else { player.vx *= 0.72; if (Math.abs(player.vx) < 0.1) { player.vx = 0; player.walkCycle = 0; } }
  }

  player.tilt += (player.vx * 0.035 - player.tilt) * 0.22;
  player.earLag += (player.vy * 0.45 - player.earLag) * 0.2;

  if (player.grounded) player.coyoteTimer = 6;
  else if (player.coyoteTimer > 0) player.coyoteTimer--;

  if ((keys.jump || player.jumpBuffer > 0) && player.coyoteTimer > 0 && player.flungTimer <= 0) {
    if (player.crouching) { player.crouching = false; player.tapDuckTimer = 0; player.y -= (STAND_H - CROUCH_H); player.h = STAND_H; }
    player.vy = player.jumpPower; player.grounded = false; player.coyoteTimer = 0; player.jumpBuffer = 0;
    player.justJumped = true; player.scaleX = 0.72; player.scaleY = 1.35; sfx.jump();
    spawnParticles(player.x + player.w / 2, player.y + player.h, theme === 'cyber' ? '#38bdf8' : '#fef08a', 10, 3.2);
  }

  let currentGrav = 0.58;
  for (const trap of levelState.traps) {
    if (trap.type === 'heavyZone' && rectsOverlap(player, trap)) {
      currentGrav = 0.92;
      if (!trap.warned && !player.grounded) { trap.warned = true; sfx.heavy(); showTaunt(trap.taunt); }
    }
  }

  player.vy += currentGrav;
  if (player.vy > 14) player.vy = 14;

  if ((Math.abs(player.vx) > 3.6 || !player.grounded) && frameCount % 2 === 0) {
    afterImages.push({ x: player.x, y: player.y, h: player.h, facing: player.facing, alpha: 0.35 });
  }

  player.x += player.vx;
  if (player.x < 0) player.x = 0;
  if (player.x + player.w > levelState.width) player.x = levelState.width - player.w;

  const targetCam = Math.max(0, Math.min(levelState.width - W, player.x - W * 0.35));
  cameraX += (targetCam - cameraX) * 0.12;

  const pct = Math.max(0, Math.min(100, (player.x / (levelState.goal.x || levelState.width)) * 100));
  document.getElementById('progressBarFill').style.width = `${pct}%`;

  const wasGrounded = player.grounded;
  player.grounded = false;
  player.y += player.vy;

  for (const plat of levelState.platforms) {
    if (plat.type === 'moving') {
      plat.x += plat.vx;
      if (plat.x <= plat.minX || plat.x + plat.w >= plat.maxX) plat.vx *= -1;
    }
    if (plat.type === 'fall' && plat.triggered) {
      if (plat.shake > 0) plat.shake--;
      else { plat.vy += 0.75; plat.y += plat.vy; }
    }
    if (rectsOverlap(player, plat)) {
      if (player.vy >= 0 && player.y + player.h - player.vy <= plat.y + 12) {
        player.y = plat.y - player.h; player.vy = 0; player.grounded = true; player.flungTimer = 0;
        if (plat.type === 'moving') player.x += plat.vx;
        if (!wasGrounded) {
          player.scaleX = 1.32; player.scaleY = 0.68;
          spawnParticles(player.x + player.w / 2, plat.y, theme === 'cyber' ? '#38bdf8' : '#fda4af', 7, 2.4);
        }
        if (plat.type === 'fall' && !plat.triggered) {
          plat.triggered = true; plat.shake = 6; player.panicTimer = 35; shakeFrames = 8; sfx.bonk();
          showTaunt("BRIDGE COLLAPSED!"); spawnDebris(plat.x, plat.y, plat.w, theme === 'cyber' ? '#f43f5e' : '#fda4af');
        }
        if (plat.type === 'dontStop') {
          if (Math.abs(player.vx) < 0.5) {
            plat.stopTimer = (plat.stopTimer || 0) + 1;
            if (plat.stopTimer > 16) {
              plat.stopTimer = 0; player.vx = -12.5; player.vy = -11; player.grounded = false; player.flungTimer = 22;
              shakeFrames = 14; sfx.spring(); showTaunt("NEVER STOP ON STRIPED FLOORS!");
              spawnParticles(player.x + player.w / 2, plat.y, '#f59e0b', 20, 7);
            }
          } else plat.stopTimer = 0;
        }
      }
    }
  }

  player.scaleX += (1 - player.scaleX) * 0.22;
  player.scaleY += (1 - player.scaleY) * 0.22;

  scarfNodes[0].x = player.x + player.w / 2 - player.facing * 4;
  scarfNodes[0].y = player.y + (player.crouching ? 6 : 14);
  for (let i = 1; i < scarfNodes.length; i++) {
    const prev = scarfNodes[i - 1], curr = scarfNodes[i];
    curr.x += (-player.facing * 2.2) + Math.sin(frameCount * 0.25 + i) * 0.6;
    curr.y += 0.4 + Math.cos(frameCount * 0.2 + i) * 0.5;
    const dx = curr.x - prev.x, dy = curr.y - prev.y, dist = Math.hypot(dx, dy) || 1;
    if (dist > 5.5) { curr.x = prev.x + (dx / dist) * 5.5; curr.y = prev.y + (dy / dist) * 5.5; }
  }

  const cpList = levelState.checkpoints || (levelState.checkpoint ? [levelState.checkpoint] : []);
  for (let ci = 0; ci < cpList.length; ci++) {
    const cp = cpList[ci];
    if (cp && !cp.reached && rectsOverlap(player, cp)) {
      cp.reached = true;
      activeCheckpointSpawn = { x: cp.x, y: 300 };
      checkpointAmmo = Math.max(checkpointAmmo, weaponAmmo);
      sfx.checkpoint();
      addShockwave(cp.x + cp.w / 2, cp.y + cp.h / 2, '#4ade80');
      spawnParticles(cp.x + cp.w / 2, cp.y + cp.h / 2, '#4ade80', 24, 6);
      const dlgKey = ci === 0 ? 'checkpointDialogue' : 'checkpoint2Dialogue';
      if (playType === 'story' && STORY_CHAPTER_1[currentLevel][dlgKey]) {
        const lines = STORY_CHAPTER_1[currentLevel][dlgKey][theme];
        showDialogue(lines, () => {
          lastFrameTs = performance.now();
          gameMode = 'playing';
          document.getElementById('controls').classList.remove('hidden');
        });
        return;
      } else showTaunt("★ SAVE BEACON LOCKED!");
    }
  }

  // --- STORY INTERACTIVE ENTITIES & PROJECTILES ---
  activeTapSwitch = null;
  let bossRef = null;
  if (levelState.entities) {
    for (const ent of levelState.entities) {
      if (ent.type === 'stompNode' && ent.alive) {
        ent.x += ent.vx;
        if (ent.x <= ent.minX || ent.x + ent.w >= ent.maxX) ent.vx *= -1;
        if (rectsOverlap(player, ent)) {
          if (player.vy >= 0 && player.y + player.h - player.vy <= ent.y + 14) {
            ent.alive = false;
            player.vy = -12.8;
            player.grounded = false;
            sfx.spring();
            addCoins(10);
            spawnParticles(ent.x + ent.w / 2, ent.y + ent.h / 2, '#4ade80', 22, 6);
            showTaunt("⚡ NODE STOMPED! +10 🪙");
          } else {
            killPlayer("ZAPPED BY PHASE-PYLON! JUMP ON ITS TOP CAP!", false, 'burst');
          }
        }
      }

      if (ent.type === 'sentry' && ent.alive) {
        ent.x += ent.vx;
        if (ent.x <= ent.minX || ent.x + ent.w >= ent.maxX) ent.vx *= -1;
        if (rectsOverlap(player, ent)) killPlayer("BLOCKED BY ARMORED SENTRY! OVERLOAD ITS PAD!", false, 'burst');
        if (ent.shieldGate && rectsOverlap(player, ent.shieldGate)) {
          player.x = ent.shieldGate.x - player.w;
          player.vx = 0;
          showTaunt("🔒 BARRIER LOCKED! FIND THE SWITCH PAD!");
        }
      }

      if (ent.type === 'tapSwitch' && !ent.done) {
        const padZone = { x: ent.x - 8, y: ent.y - 44, w: ent.w + 16, h: 48 };
        if (rectsOverlap(player, padZone)) activeTapSwitch = ent;
      }

      if (ent.type === 'plateCrusher') {
        if (ent.state === 'idle' && rectsOverlap(player, { x: ent.plateX, y: ent.plateY - 12, w: ent.plateW, h: 20 })) {
          ent.state = 'dropping';
          sfx.dash();
        }
        if (ent.state === 'dropping') {
          ent.vy += 2.2;
          ent.blockY += ent.vy;
          if (ent.blockY + ent.blockH >= 350) {
            ent.blockY = 350 - ent.blockH;
            ent.state = 'done';
            shakeFrames = 14;
            sfx.crush();
            const target = levelState.entities.find(e => e.id === ent.targetId);
            if (target && target.alive) {
              target.alive = false;
              spawnParticles(target.x + target.w / 2, target.y + target.h / 2, '#facc15', 28, 7);
              showTaunt("💥 WEIGHT DROPPED! SENTRY CRUSHED!");
            }
          }
        }
      }

      if (ent.type === 'turret' && ent.alive) {
        if (Math.abs(player.x - ent.x) < 640) {
          ent.timer--;
          if (ent.timer <= 0) {
            ent.timer = ent.fireInterval;
            sfx.dash();
            projectiles.push({ x: ent.x - 10, y: ent.y + 19, vx: -6.4, vy: 0, r: 7, friendly: false });
          }
        }
        if (rectsOverlap(player, ent)) killPlayer("HIT BY TURRET!", false, 'burst');
      }

      if (ent.type === 'ceilingTurret' && ent.alive) {
        if (Math.abs(player.x - ent.x) < 520) {
          ent.timer--;
          if (ent.timer <= 0) {
            ent.timer = ent.fireInterval;
            sfx.dash();
            projectiles.push({ x: ent.x + ent.w / 2, y: ent.y + ent.h + 6, vx: 0, vy: 5.8, r: 7, friendly: false });
          }
        }
      }

      if (ent.type === 'spreadTurret' && ent.alive) {
        if (Math.abs(player.x - ent.x) < 660) {
          ent.timer--;
          if (ent.timer <= 0) {
            ent.timer = ent.fireInterval;
            sfx.dash();
            projectiles.push({ x: ent.x - 10, y: ent.y + 22, vx: -6.2, vy: 0, r: 7, friendly: false });
            projectiles.push({ x: ent.x - 10, y: ent.y + 16, vx: -5.8, vy: -1.7, r: 6, friendly: false });
            projectiles.push({ x: ent.x - 10, y: ent.y + 30, vx: -5.8, vy: 1.4, r: 6, friendly: false });
          }
        }
        if (rectsOverlap(player, ent)) killPlayer("HIT BY SPREAD CANNON!", false, 'burst');
      }

      if (ent.type === 'bomberDrone' && ent.alive) {
        ent.x += ent.vx;
        if (ent.x <= ent.minX || ent.x + ent.w >= ent.maxX) ent.vx *= -1;
        if (Math.abs(player.x - ent.x) < 520) {
          ent.timer--;
          if (ent.timer <= 0) {
            ent.timer = ent.dropInterval;
            sfx.blip();
            projectiles.push({ x: ent.x + ent.w / 2, y: ent.y + ent.h + 4, vx: 0, vy: 4.8, r: 8, friendly: false });
          }
        }
      }

      if (ent.type === 'weaponPickup' && !ent.collected && rectsOverlap(player, ent)) {
        ent.collected = true;
        weaponAmmo += 10;
        sfx.coin();
        spawnParticles(ent.x + 14, ent.y + 14, '#38bdf8', 20, 6);
        showTaunt("⚡ PULSE BLASTER ARMED! (10 SHOTS)");
      }

      if (ent.type === 'boss' && ent.alive) {
        bossRef = ent;
        if (player.x > (ent.arenaStartX || 4180)) {
          const hud = document.getElementById('bossHudWrap');
          hud.classList.remove('hidden');
          document.getElementById('bossHudName').textContent = ent.pylonsLeft > 0
            ? `VILLAIN SHIELDED (${ent.pylonsLeft} PYLONS LEFT)`
            : `VILLAIN CORE EXPOSED! (${ent.hp}/${ent.maxHp} HP)`;
          document.getElementById('bossBarFill').style.width = `${(ent.hp / ent.maxHp) * 100}%`;

          ent.fireTimer--;
          if (ent.fireTimer <= 0) {
            ent.fireTimer = ent.pylonsLeft > 0 ? 85 : 62;
            sfx.dash();
            const lowShot = Math.random() > 0.5;
            projectiles.push({ x: ent.x - 8, y: lowShot ? 328 : 292, vx: -7.0, vy: 0, r: 8, friendly: false });
            if (ent.pylonsLeft <= 2) {
              projectiles.push({ x: ent.x - 8, y: 265, vx: -6.2, vy: -1.3, r: 7, friendly: false });
            }
          }
        }
        if (rectsOverlap(player, ent)) killPlayer("KNOCKED BACK BY VILLAIN AURA!", false, 'burst');
      }
    }
  }

  // Update Action Button visibility (shows 'TAP! (x/3)' on switch pads or 'FIRE ⚡' when armed!)
  const actionBtn = document.getElementById('btnAction');
  if (activeTapSwitch && !activeTapSwitch.done) {
    actionBtn.classList.remove('hidden');
    actionBtn.textContent = `TAP! ${activeTapSwitch.taps}/${activeTapSwitch.maxTaps}`;
  } else if (weaponAmmo > 0) {
    actionBtn.classList.remove('hidden');
    actionBtn.textContent = `FIRE (${weaponAmmo})`;
  } else {
    actionBtn.classList.add('hidden');
  }

  for (let pi = projectiles.length - 1; pi >= 0; pi--) {
    const pr = projectiles[pi];
    pr.x += pr.vx;
    pr.y += (pr.vy || 0);
    if (pr.x < cameraX - 60 || pr.x > cameraX + W + 60 || pr.y > 352) { projectiles.splice(pi, 1); continue; }
    if (pr.friendly) {
      let hit = false;
      for (const ent of (levelState.entities || [])) {
        if ((ent.type === 'turret' || ent.type === 'ceilingTurret' || ent.type === 'spreadTurret' || ent.type === 'bomberDrone' || ent.type === 'stompNode') && ent.alive && rectsOverlap({ x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 }, ent)) {
          ent.alive = false; hit = true; sfx.burst();
          spawnParticles(ent.x + ent.w / 2, ent.y + ent.h / 2, '#22d3ee', 20, 6);
          break;
        }
        if (ent.type === 'boss' && ent.alive && rectsOverlap({ x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 }, ent)) {
          hit = true;
          if (ent.pylonsLeft > 0) {
            sfx.bonk(); showTaunt("SHIELDED! OVERLOAD THE 3 PYLONS FIRST!");
          } else {
            ent.hp--; sfx.burst(); shakeFrames = 12;
            spawnParticles(ent.x + ent.w / 2, ent.y + ent.h / 2, '#facc15', 22, 6);
            if (ent.hp <= 0) {
              ent.alive = false;
              levelState.goal.lockedByBoss = false;
              document.getElementById('bossHudWrap').classList.add('hidden');
              sfx.celebrate();
              showTaunt("🏆 VILLAIN DEFEATED! RESCUE YOUR COMPANION!");
            }
          }
          break;
        }
      }
      if (hit) projectiles.splice(pi, 1);
    } else {
      if (rectsOverlap({ x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 }, player)) {
        projectiles.splice(pi, 1);
        killPlayer("HIT BY ENERGY ORB! DUCK OR JUMP!", false, 'burst');
      }
    }
  }

  if (levelState.chaser && levelState.chaser.active) {
    levelState.chaser.x += levelState.chaser.speed;
    if (player.x < levelState.chaser.x + 8) killPlayer("CAUGHT BY THE CHASER!", false, 'burst', true);
  }

  for (const trap of levelState.traps) {
    if (trap.type === 'spring') {
      if (trap.anim > 0) trap.anim *= 0.88;
      if (rectsOverlap(player, trap) && player.flungTimer <= 0) {
        trap.anim = 54; player.vx = -15.5; player.vy = -12.5; player.grounded = false; player.flungTimer = 28;
        player.panicTimer = 45; shakeFrames = 16; hitStopFrames = 2; sfx.spring(); showTaunt(trap.taunt);
        spawnParticles(trap.x + trap.w / 2, trap.y, '#facc15', 24, 8);
      }
    }
    if (trap.type === 'bubble') {
      trap.y = trap.baseY + Math.sin(frameCount * trap.speed) * trap.range;
      if (trap.burstTimer > 0) { trap.burstTimer--; continue; }
      if (Math.hypot(player.x + player.w / 2 - trap.x, player.y + player.h / 2 - trap.y) < trap.r + 12) {
        trap.burstTimer = 45; spawnParticles(trap.x, trap.y, '#f43f5e', 24, 8);
        killPlayer(trap.taunt, false, 'burst');
      }
    }
    if (trap.type === 'crusher') {
      if (trap.cooldown > 0) trap.cooldown--;
      if (trap.state === 'idle' && trap.cooldown <= 0 && player.x + player.w > trap.triggerX && player.x < trap.triggerX + trap.w + 20) {
        trap.state = 'slamming'; player.panicTimer = 28;
      }
      if (trap.state === 'slamming') {
        trap.vy += 2.7; trap.y += trap.vy;
        if (trap.y + trap.h >= 350) { trap.y = 350 - trap.h; trap.vy = 0; trap.state = 'waiting'; trap.waitTimer = 22; shakeFrames = 13; sfx.crush(); }
      } else if (trap.state === 'waiting') { trap.waitTimer--; if (trap.waitTimer <= 0) trap.state = 'retracting'; }
      else if (trap.state === 'retracting') { trap.y -= 2.9; if (trap.y <= trap.startY) { trap.y = trap.startY; trap.state = 'idle'; trap.cooldown = 75; } }
      if (rectsOverlap(player, trap)) killPlayer(trap.taunt, true, 'crush');
    }
    if (trap.type === 'dasher' || trap.type === 'lyingDasher') {
      if (trap.state === 'wait') {
        trap.timer--;
        if (trap.timer <= 0) {
          trap.state = 'warn'; trap.warnTimer = 30;
          if (trap.type === 'lyingDasher') { trap.y = trap.baseY; trap.dipped = false; }
          trap.x = cameraX + W + 20;
        }
      } else if (trap.state === 'warn') {
        trap.warnTimer--; trap.x = cameraX + W + 20;
        if (trap.warnTimer <= 0) { trap.state = 'dash'; sfx.dash(); }
      } else if (trap.state === 'dash') {
        trap.x -= trap.speed;
        if (trap.type === 'lyingDasher' && !trap.dipped && trap.x < cameraX + W - 75) { trap.dipped = true; sfx.fakeout(); }
        if (trap.type === 'lyingDasher' && trap.dipped) trap.y += (trap.dipY - trap.y) * 0.25;
        if (rectsOverlap(player, trap)) killPlayer(trap.taunt, false, 'burst');
        if (trap.x + trap.w < cameraX - 50) { trap.state = 'wait'; trap.timer = trap.interval; }
      }
    }
    if (trap.type === 'downPusher') {
      if (trap.cooldown > 0) trap.cooldown--;
      if (trap.state === 'idle' && trap.cooldown <= 0 && player.x + player.w > trap.triggerX && player.x < trap.triggerX + trap.w + 25) {
        trap.state = 'slamming'; trap.vy = 11.5; player.panicTimer = 25; sfx.dash();
      }
      if (trap.state === 'slamming') {
        trap.vy += 1.4; trap.y += trap.vy;
        if (trap.y + trap.h >= 348) { trap.y = 348 - trap.h; trap.vy = 0; trap.state = 'waiting'; trap.waitTimer = 18; shakeFrames = 10; sfx.crush(); }
      } else if (trap.state === 'waiting') { trap.waitTimer--; if (trap.waitTimer <= 0) trap.state = 'retracting'; }
      else if (trap.state === 'retracting') { trap.y -= 3.2; if (trap.y <= trap.startY) { trap.y = trap.startY; trap.state = 'idle'; trap.cooldown = 65; } }
      if (rectsOverlap(player, trap)) { player.vy = 14; killPlayer(trap.taunt, player.grounded, 'crush'); }
    }
    if (trap.type === 'jumpTrap') {
      if (!trap.active && player.justJumped && player.x + player.w > trap.x && player.x < trap.x + trap.w) {
        trap.active = true; trap.boltX = player.x + player.w / 2; trap.boltY = trap.y + 10; sfx.dash(); player.panicTimer = 30;
      }
      if (trap.active) {
        trap.boltY += 15;
        if (rectsOverlap(player, { x: trap.boltX - 7, y: trap.boltY, w: 14, h: 38 })) killPlayer(trap.taunt, false, 'burst');
        if (trap.boltY > 360) trap.active = false;
      }
    }
    if (trap.type === 'rubberband') {
      if (trap.cooldown > 0) trap.cooldown--;
      if (!trap.triggered && trap.cooldown <= 0 && player.grounded && rectsOverlap(player, trap)) {
        trap.triggered = true; trap.cooldown = 90; player.x -= trap.pull; player.panicTimer = 35; shakeFrames = 8;
        sfx.glitch(); showTaunt(trap.taunt);
        spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#a855f7', 16, 5);
      }
    }
    if (trap.type === 'hudDrop') {
      if (trap.state === 'idle' && player.x > trap.triggerX) { trap.state = 'falling'; trap.vy = 4; sfx.fakeout(); showTaunt("WATCH OUT! THE UI IS FALLING!"); }
      else if (trap.state === 'falling') {
        trap.vy += 0.9; trap.y += trap.vy;
        if (trap.y + trap.h >= 350) { trap.y = 350 - trap.h; trap.state = 'sliding'; shakeFrames = 10; sfx.crush(); }
      } else if (trap.state === 'sliding') {
        trap.x += trap.vx;
        if (trap.x + trap.w < cameraX - 80) trap.state = 'done';
      }
      if ((trap.state === 'falling' || trap.state === 'sliding') && rectsOverlap(player, trap)) killPlayer(trap.taunt, trap.state === 'falling', 'crush');
    }
    if (trap.type === 'hiddenBlock') {
      if (rectsOverlap(player, trap)) {
        if (player.vy >= 0 && player.y + player.h - player.vy <= trap.y + 12) {
          trap.revealed = true; player.y = trap.y - player.h; player.vy = 0; player.grounded = true;
        } else if (player.vy < 0 && player.y - player.vy >= trap.y + trap.h - 12) {
          trap.revealed = true; player.y = trap.y + trap.h; player.vy = 3.5; player.vx = 0;
          shakeFrames = 9; sfx.bonk(); showTaunt(trap.taunt);
        }
      }
    }
  }

  const g = levelState.goal;
  if (g.hopPortal && !g.hopped && Math.abs(player.x - g.x) < 95) {
    g.hopped = true; g.targetY = g.y - 60; sfx.fakeout(); showTaunt("NOT SO FAST! JUMP FOR IT!");
  }
  if (g.hopped && g.y > g.targetY) g.y += (g.targetY - g.y) * 0.22;
  if (g.runaway && !g.fled && Math.abs(player.x - g.x) < 110) { g.fled = true; sfx.spring(); showTaunt("PORTAL RELOCATING! CHASE IT!"); }
  if (g.fled && g.x > g.targetX) g.x -= 6.8;

  if (player.y > H + 20) killPlayer("FELL INTO THE ABYSS!", false, 'burst', true);

  if (rectsOverlap(player, g) && !g.lockedByBoss && (!g.runaway || g.x <= g.targetX + 5)) {
    player.enteringPortal = true; sfx.portal();
    spawnParticles(g.x + g.w / 2, g.y + g.h / 2, '#4ade80', 35, 8);
    addShockwave(g.x + g.w / 2, g.y + g.h / 2, '#4ade80');
  }
}

function finishStage() {
  if (playType === 'chaos') {
    startMapTransition(currentLevel, currentLevel + 1);
  } else if (playType === 'story') {
    if (currentLevel + 1 < STORY_CHAPTER_1.length) {
      addCoins(storyDifficulty === 'challenge' ? 50 : 25);
      profile.storyStage = currentLevel + 1;
      if (profile.storyStage > profile.storyMaxStage) profile.storyMaxStage = profile.storyStage;
      StorageManager.save(profile);
      loadStage('story', currentLevel + 1, false, true, false);
    } else {
      const finaleCoins = storyDifficulty === 'challenge' ? 1200 : 600;
      addCoins(finaleCoins);
      profile.storyCleared = true;
      profile.storyStage = 0;
      StorageManager.save(profile);
      const outro = STORY_CHAPTER_1[currentLevel].outroDialogue[theme];
      showDialogue(outro, () => {
        openWinModal('CHAPTER 1 COMPLETE!', `RESCUE SUCCESS • +${finaleCoins} 🪙`, 'Villain defeated & companion rescued! Chapter 2: Sector-X coming soon!', false, false);
      });
    }
  } else {
    handleDailyComplete();
  }
}

function loop(now) {
  const dtMs = Math.min(50, Math.max(0, now - lastFrameTs));
  lastFrameTs = now;
  update(dtMs);
  draw();
  requestAnimationFrame(loop);
}

// --- DAILY TIER MODAL ---
function openDailyModal() {
  ensureTodayDailyReset();
  const today = getTodayDateStr();
  document.getElementById('dailyModalTitle').textContent = `DAILY RUSH #${getDailyNumber(today)} (${today})`;
  document.getElementById('dailyModalSub').textContent =
    `Streak: ${profile.dailyStreak} 🔥 • Clear ANY 1 difficulty today to keep your streak alive!`;

  const cleared = profile.dailyClearedTiers;
  document.getElementById('easyStatus').textContent = cleared.includes('easy') ? '✓ CLEARED TODAY' : 'Reward: +35 🪙 + Streak';
  document.getElementById('medStatus').textContent  = cleared.includes('medium') ? '✓ CLEARED TODAY' : 'Reward: +60 🪙 + Streak';
  document.getElementById('hardStatus').textContent = cleared.includes('hard') ? '✓ CLEARED TODAY' : 'Reward: +100 🪙 + Streak';
  document.getElementById('dailySelectModal').classList.remove('hidden');
}

// --- STAGE SELECT MODAL ---
function openStageSelect(type) {
  const grid = document.getElementById('stageSelectGrid');
  grid.innerHTML = '';
  if (type === 'chaos') {
    const maxUnlocked = Math.max(profile.chaosMaxStage, profile.chaosStage);
    const totalToShow = Math.max(105, maxUnlocked + 15);
    document.getElementById('stageSelectTitle').textContent = `ENDLESS GAUNTLET (1–${totalToShow}+)`;
    document.getElementById('stageSelectSub').textContent = `Unlocked up to Stage ${maxUnlocked + 1} • Beat stages to unlock 100+!`;
    for (let i = 0; i < totalToShow; i++) {
      const unlocked = i <= maxUnlocked;
      const meta = getStageMeta(i);
      const tile = document.createElement('button');
      tile.className = `stage-tile ${unlocked ? '' : 'locked'} ${i === profile.chaosStage ? 'current' : ''}`;
      tile.innerHTML = `<span class="st-num">${unlocked ? `STG ${meta.num}` : `🔒 ${meta.num}`}</span><span class="st-name">${theme === 'cyber' ? meta.cyberName : meta.cuteName}</span>`;
      tile.onclick = () => {
        if (!unlocked) { sfx.bonk(); showTaunt(`CLEAR STAGE ${maxUnlocked + 1} FIRST!`); return; }
        document.getElementById('stageSelectModal').classList.add('hidden');
        loadStage('chaos', i, false, true, false);
      };
      grid.appendChild(tile);
    }
  } else {
    const maxUnlocked = profile.storyCleared ? (STORY_CHAPTER_1.length - 1) : Math.max(profile.storyMaxStage, profile.storyStage);
    document.getElementById('stageSelectTitle').textContent = 'STORY MODE — CHAPTER 1';
    document.getElementById('stageSelectSub').textContent = 'Select any unlocked Story stage';
    STORY_CHAPTER_1.forEach((st, i) => {
      const unlocked = i <= maxUnlocked;
      const tile = document.createElement('button');
      tile.className = `stage-tile ${unlocked ? '' : 'locked'} ${i === profile.storyStage ? 'current' : ''}`;
      tile.innerHTML = `<span class="st-num">${unlocked ? `CH.1-${i + 1}` : `🔒 1-${i + 1}`}</span><span class="st-name">${theme === 'cyber' ? st.cyberName : st.cuteName}</span>`;
      tile.onclick = () => {
        if (!unlocked) { sfx.bonk(); showTaunt(`CLEAR STAGE ${maxUnlocked + 1} FIRST!`); return; }
        document.getElementById('stageSelectModal').classList.add('hidden');
        runDeaths = 0;
        loadStage('story', i, false, true, false);
      };
      grid.appendChild(tile);
    });
  }
  document.getElementById('stageSelectModal').classList.remove('hidden');
}

// --- SHOP & MILESTONES UI ---
let currentShopTab = 'skins';

function renderShop() {
  syncCoinDisplays();
  const grid = document.getElementById('shopGrid');
  grid.innerHTML = '';

  if (currentShopTab === 'skins') {
    SKIN_CATALOG.forEach(item => {
      const owned = profile.unlockedSkins.includes(item.id);
      const equipped = profile.equippedSkin === item.id;
      const div = document.createElement('div');
      div.className = 'shop-item';
      const btnText = equipped ? '✓ EQUIPPED' : (owned ? 'EQUIP' : (item.price < 0 ? `🔒 ${item.milestone}D STREAK` : `BUY ${item.price} 🪙`));
      const btnCls = equipped ? 'equipped' : (item.price < 0 && !owned ? 'locked-btn' : '');
      div.innerHTML = `
        <div class="shop-item-top"><span class="shop-item-name">${item.name}</span><span class="swatch" style="background:${item.swatch}"></span></div>
        <div class="shop-item-desc">${item.desc}</div>
        <button class="shop-action-btn ${btnCls}">${btnText}</button>
      `;
      div.querySelector('button').onclick = () => {
        if (owned) { profile.equippedSkin = item.id; StorageManager.save(profile); sfx.jump(); renderShop(); }
        else if (item.price > 0 && profile.coins >= item.price) {
          profile.coins -= item.price; profile.unlockedSkins.push(item.id); profile.equippedSkin = item.id;
          StorageManager.save(profile); sfx.coin(); renderShop();
        } else if (item.price > 0) { sfx.bonk(); showTaunt(`NEED ${item.price - profile.coins} MORE COINS!`); }
      };
      grid.appendChild(div);
    });
  } else if (currentShopTab === 'fx') {
    FX_CATALOG.forEach(item => {
      const owned = profile.unlockedFx.includes(item.id);
      const equipped = profile.equippedFx === item.id;
      const div = document.createElement('div');
      div.className = 'shop-item';
      div.innerHTML = `
        <div class="shop-item-top"><span class="shop-item-name">${item.name}</span><span class="swatch" style="background:${item.swatch}"></span></div>
        <div class="shop-item-desc">${item.desc}</div>
        <button class="shop-action-btn ${equipped ? 'equipped' : ''}">${equipped ? '✓ EQUIPPED' : (owned ? 'EQUIP' : `BUY ${item.price} 🪙`)}</button>
      `;
      div.querySelector('button').onclick = () => {
        if (owned) { profile.equippedFx = item.id; StorageManager.save(profile); sfx.jump(); renderShop(); }
        else if (profile.coins >= item.price) {
          profile.coins -= item.price; profile.unlockedFx.push(item.id); profile.equippedFx = item.id;
          StorageManager.save(profile); sfx.coin(); renderShop();
        } else { sfx.bonk(); showTaunt(`NEED ${item.price - profile.coins} MORE COINS!`); }
      };
      grid.appendChild(div);
    });
  } else {
    ITEM_CATALOG.forEach(item => {
      const count = profile.inv[item.id] || 0;
      const div = document.createElement('div');
      div.className = 'shop-item';
      div.innerHTML = `
        <div class="shop-item-top"><span class="shop-item-name">${item.name} (x${count})</span><span class="swatch" style="background:${item.swatch}"></span></div>
        <div class="shop-item-desc">${item.desc}</div>
        <button class="shop-action-btn">BUY ${item.price} 🪙</button>
      `;
      div.querySelector('button').onclick = () => {
        if (profile.coins >= item.price) {
          profile.coins -= item.price; profile.inv[item.id] = count + 1;
          StorageManager.save(profile); sfx.coin(); renderShop();
        } else { sfx.bonk(); showTaunt(`NEED ${item.price - profile.coins} MORE COINS!`); }
      };
      grid.appendChild(div);
    });
  }
}

function renderMilestones() {
  document.getElementById('milestoneSub').textContent =
    `Total Daily Clears: ${profile.dailyTotal} • Current Streak: ${profile.dailyStreak} 🔥 • Freezes: ${profile.inv.freeze} ❄️`;
  const list = document.getElementById('milestoneList');
  list.innerHTML = '';
  MILESTONES.forEach(ms => {
    const done = profile.dailyTotal >= ms.days;
    const row = document.createElement('div');
    row.className = `milestone-row ${done ? 'unlocked' : ''}`;
    row.innerHTML = `
      <div><div class="ms-title">${ms.title}</div><div class="ms-reward">${ms.rewardText}</div></div>
      <div class="ms-status">${done ? '✓ UNLOCKED' : `${profile.dailyTotal} / ${ms.days} DAYS`}</div>
    `;
    list.appendChild(row);
  });
}

// --- CONTROLS & EVENTS ---
function handleActionTap() {
  if (gameMode !== 'playing' || player.dead) return;
  // Priority 1: Standing on a 3-Tap Overload Pad!
  if (activeTapSwitch && !activeTapSwitch.done) {
    activeTapSwitch.taps++;
    sfx.blip();
    vibrate(30);
    spawnParticles(activeTapSwitch.x + activeTapSwitch.w / 2, activeTapSwitch.y, '#facc15', 10, 4);
    if (activeTapSwitch.taps >= activeTapSwitch.maxTaps) {
      activeTapSwitch.done = true;
      sfx.burst();
      shakeFrames = 12;
      const target = (levelState.entities || []).find(e => e.id === activeTapSwitch.targetId);
      if (target) {
        target.alive = false;
        spawnParticles(target.x + target.w / 2, target.y + target.h / 2, '#4ade80', 28, 7);
        if (activeTapSwitch.isBossPylon) {
          const boss = levelState.entities.find(e => e.type === 'boss');
          if (boss) {
            boss.pylonsLeft = Math.max(0, boss.pylonsLeft - 1);
            if (boss.pylonsLeft === 0) {
              weaponAmmo = Math.max(weaponAmmo, 12);
              showTaunt("⚡ VILLAIN SHIELD SHATTERED! FIRE AT THE BOSS!");
            } else {
              showTaunt(`PYLON DESTROYED! (${boss.pylonsLeft} LEFT)`);
            }
          }
        } else {
          showTaunt("⚡ OVERLOAD COMPLETE! PATH CLEARED!");
        }
      }
    }
    return;
  }

  // Priority 2: Fire Hero Pulse Shot if armed!
  if (weaponAmmo > 0) {
    weaponAmmo--;
    sfx.dash();
    projectiles.push({
      x: player.x + (player.facing === 1 ? player.w + 4 : -4),
      y: player.y + player.h * 0.45,
      vx: player.facing * 9.5,
      r: 6,
      friendly: true
    });
  }
}


function bindTouch(id, keyName) {
  const el = document.getElementById(id);
  const onDown = (e) => {
    e.preventDefault(); keys[keyName] = true; el.classList.add('pressed');
    if (keyName === 'jump') player.jumpBuffer = 6;
    if (keyName === 'duck') player.tapDuckTimer = 26;
  };
  const onUp = (e) => { e.preventDefault(); keys[keyName] = false; el.classList.remove('pressed'); };
  el.addEventListener('touchstart', onDown, { passive: false });
  el.addEventListener('touchend', onUp, { passive: false });
  el.addEventListener('touchcancel', onUp, { passive: false });
  el.addEventListener('mousedown', onDown); el.addEventListener('mouseup', onUp); el.addEventListener('mouseleave', onUp);
}
bindTouch('btnLeft', 'left'); bindTouch('btnRight', 'right'); bindTouch('btnJump', 'jump'); bindTouch('btnDuck', 'duck');
document.getElementById('btnAction').addEventListener('touchstart', (e) => { e.preventDefault(); handleActionTap(); }, { passive: false });
document.getElementById('btnAction').addEventListener('mousedown', (e) => { e.preventDefault(); handleActionTap(); });

window.addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyP' || e.code === 'Escape') {
    if (gameMode === 'playing') { pauseGame(); return; }
    if (gameMode === 'paused') { beginPlayingStage(); return; }
  }
  if (gameMode === 'dialogue' && (e.code === 'Space' || e.code === 'Enter')) { advanceDialogue(); return; }
  if (gameMode === 'ready' && (e.code === 'Space' || e.code === 'Enter')) { beginPlayingStage(); return; }
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { if (!keys.jump) player.jumpBuffer = 6; keys.jump = true; }
  if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.duck = true;
  if (e.code === 'KeyF' || (gameMode === 'playing' && e.code === 'Enter')) handleActionTap();
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') keys.jump = false;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.duck = false;
});

function toggleTheme(btn) {
  theme = theme === 'cyber' ? 'cute' : 'cyber';
  profile.theme = theme;
  StorageManager.save(profile);
  applySettingsUI();
  if (btn) btn.blur();
  if (profile.bgmOn) startBGM();
  sfx.jump();
}

function toggleBGM(btn) {
  profile.bgmOn = !profile.bgmOn;
  StorageManager.save(profile);
  applySettingsUI();
  if (btn) btn.blur();
  if (profile.bgmOn) sfx.start();
}

function toggleHaptics(btn) {
  profile.hapticsOn = !profile.hapticsOn;
  StorageManager.save(profile);
  applySettingsUI();
  if (btn) btn.blur();
  if (profile.hapticsOn) vibrate(40);
}

document.getElementById('homeThemeToggle').onclick = (e) => toggleTheme(e.currentTarget);
document.getElementById('homeAudioToggle').onclick = (e) => toggleBGM(e.currentTarget);
document.getElementById('homeHapticToggle').onclick = (e) => toggleHaptics(e.currentTarget);
document.getElementById('muteBtn').onclick = (e) => toggleBGM(e.currentTarget);

document.getElementById('startChaosBtn').onclick = (e) => { e.currentTarget.blur(); loadStage('chaos', profile.chaosStage, false, true, false); };
document.getElementById('startStoryBtn').onclick = (e) => {
  e.currentTarget.blur();
  document.getElementById('storyModeModal').classList.remove('hidden');
};
document.getElementById('closeStoryModeBtn').onclick = () => document.getElementById('storyModeModal').classList.add('hidden');
document.getElementById('playStoryEasyBtn').onclick = (e) => {
  e.currentTarget.blur();
  storyDifficulty = 'easy';
  runDeaths = 0;
  document.getElementById('storyModeModal').classList.add('hidden');
  loadStage('story', profile.storyStage, false, true, false);
};
document.getElementById('playStoryChallengeBtn').onclick = (e) => {
  e.currentTarget.blur();
  storyDifficulty = 'challenge';
  storyLives = 3;
  runDeaths = 0;
  document.getElementById('storyModeModal').classList.add('hidden');
  loadStage('story', profile.storyStage, false, true, false);
};

function reviveInPlace() {
  document.getElementById('reviveModal').classList.add('hidden');
  storyLives = 2;
  document.getElementById('livesLabel').textContent = '❤️❤️';
  if (lastDeathPos) {
    player.x = lastDeathPos.x;
    player.y = lastDeathPos.y;
  }
  player.dead = false; player.deadTimer = 0; player.squashed = false;
  player.vx = 0; player.vy = 0; player.spinAngle = 0;
  shieldInvuln = 110;
  projectiles = [];
  if (levelState && levelState.chaser) levelState.chaser.x = Math.max(-90, player.x - 260);
  lastFrameTs = performance.now();
  gameMode = 'playing';
  document.getElementById('controls').classList.remove('hidden');
  sfx.shield();
  showTaunt("⚡ REVIVED AT DEATH SPOT! (+2 ❤️)");
}

document.getElementById('reviveVideoBtn').onclick = (e) => {
  const btn = e.currentTarget;
  btn.disabled = true;
  let sec = 3;
  btn.textContent = `🎬 AD PLAYING (${sec}s)...`;
  const iv = setInterval(() => {
    sec--;
    if (sec > 0) btn.textContent = `🎬 AD PLAYING (${sec}s)...`;
    else {
      clearInterval(iv);
      btn.disabled = false;
      btn.textContent = '🎬 WATCH VIDEO (+2 ❤️)';
      reviveInPlace();
    }
  }, 1000);
};

document.getElementById('reviveCoinBtn').onclick = (e) => {
  e.currentTarget.blur();
  if (profile.coins < 150) { sfx.bonk(); showTaunt(`NEED ${150 - profile.coins} MORE COINS!`); return; }
  profile.coins -= 150;
  StorageManager.save(profile);
  syncCoinDisplays();
  reviveInPlace();
};

document.getElementById('reviveRestartBtn').onclick = (e) => {
  e.currentTarget.blur();
  document.getElementById('reviveModal').classList.add('hidden');
  storyLives = 3;
  runDeaths = 0;
  loadStage('story', currentLevel, false, true, false);
};

document.getElementById('reviveHomeBtn').onclick = (e) => {
  e.currentTarget.blur();
  showHome();
};
document.getElementById('openDailyModalBtn').onclick = (e) => { e.currentTarget.blur(); openDailyModal(); };
document.getElementById('closeDailyModalBtn').onclick = () => document.getElementById('dailySelectModal').classList.add('hidden');

['easy','medium','hard'].forEach(t => {
  const btnId = t === 'easy' ? 'playDailyEasyBtn' : (t === 'medium' ? 'playDailyMedBtn' : 'playDailyHardBtn');
  document.getElementById(btnId).onclick = (e) => {
    e.currentTarget.blur();
    dailyTier = t;
    runDeaths = 0;
    document.getElementById('dailySelectModal').classList.add('hidden');
    loadStage('daily', 0, false, true, false);
  };
});

document.getElementById('openChaosSelectBtn').onclick = (e) => { e.currentTarget.blur(); openStageSelect('chaos'); };
document.getElementById('openStorySelectBtn').onclick = (e) => { e.currentTarget.blur(); openStageSelect('story'); };
document.getElementById('closeStageSelectBtn').onclick = () => document.getElementById('stageSelectModal').classList.add('hidden');

document.getElementById('toggleShieldBtn').onclick = (e) => {
  e.currentTarget.blur();
  if (profile.inv.shield <= 0) { sfx.bonk(); showTaunt("BUY SHIELDS IN THE VAULT!"); return; }
  armedShield = !armedShield; sfx.jump(); updateLifelineButtons();
};

document.getElementById('toggleXrayBtn').onclick = (e) => {
  e.currentTarget.blur();
  if (profile.inv.xray <= 0) { sfx.bonk(); showTaunt("BUY X-RAY IN THE VAULT!"); return; }
  armedXray = !armedXray; sfx.jump(); updateLifelineButtons();
};

document.getElementById('skipStageBtn').onclick = (e) => {
  e.currentTarget.blur();
  if (profile.coins < 500) { sfx.bonk(); showTaunt(`NEED ${500 - profile.coins} MORE COINS TO SKIP!`); return; }
  profile.coins -= 500; StorageManager.save(profile); syncCoinDisplays();
  showTaunt("STAGE SKIPPED!"); finishStage();
};

document.getElementById('stageStartBtn').onclick = (e) => { e.currentTarget.blur(); beginPlayingStage(); };
document.getElementById('dialogueNextBtn').onclick = (e) => { e.currentTarget.blur(); advanceDialogue(); };
document.getElementById('dialogueSkipBtn').onclick = (e) => { e.currentTarget.blur(); closeDialogue(); };

document.getElementById('pauseBtn').onclick = (e) => { e.currentTarget.blur(); pauseGame(); };
document.getElementById('resumeBtn').onclick = (e) => { e.currentTarget.blur(); beginPlayingStage(); };
document.getElementById('pauseRestartBtn').onclick = (e) => { e.currentTarget.blur(); document.getElementById('pauseModal').classList.add('hidden'); loadStage(playType, currentLevel, false, true, false); };
document.getElementById('pauseThemeBtn').onclick = (e) => { toggleTheme(e.currentTarget); };
document.getElementById('pauseHomeBtn').onclick = (e) => { e.currentTarget.blur(); showHome(); };
document.getElementById('restartBtn').onclick = (e) => { e.currentTarget.blur(); loadStage(playType, currentLevel, false, true, false); };

document.getElementById('openShopBtn').onclick = (e) => { e.currentTarget.blur(); renderShop(); document.getElementById('shopModal').classList.remove('hidden'); };
document.getElementById('closeShopBtn').onclick = () => { document.getElementById('shopModal').classList.add('hidden'); updateHomeCards(); };
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active'); currentShopTab = btn.dataset.tab; renderShop();
  };
});

document.getElementById('openMilestonesBtn').onclick = (e) => { e.currentTarget.blur(); renderMilestones(); document.getElementById('milestonesModal').classList.remove('hidden'); };
document.getElementById('closeMilestonesBtn').onclick = () => document.getElementById('milestonesModal').classList.add('hidden');

document.getElementById('shareResultBtn').onclick = async () => {
  if (navigator.share) {
    try { await navigator.share({ title: 'Trap Dash Daily Rush', text: lastShareText }); return; } catch (e) {}
  }
  try { await navigator.clipboard.writeText(lastShareText); showTaunt("📋 SCORE COPIED!"); }
  catch (e) { showTaunt("COPY YOUR SCORE FROM THE BOX ABOVE!"); }
};

document.getElementById('nextStageBtn').onclick = (e) => {
  e.currentTarget.blur();
  document.getElementById('winModal').classList.add('hidden');
  loadStage(playType, currentLevel + 1, false, true, false);
};
document.getElementById('playAgainBtn').onclick = (e) => {
  e.currentTarget.blur();
  document.getElementById('winModal').classList.add('hidden');
  runDeaths = 0;
  loadStage(playType, playType === 'daily' ? 0 : currentLevel, false, true, false);
};
document.getElementById('winHomeBtn').onclick = (e) => { e.currentTarget.blur(); showHome(); };

showHome();
requestAnimationFrame(loop);
