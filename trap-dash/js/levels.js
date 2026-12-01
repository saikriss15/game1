// --- 100+ ESCALATING BETRAYAL STAGES (30 DISTINCT SIGNATURE ARCS + INFINITE TIERED ENGINE) ---
// Designed so every stage introduces a fresh twist/habit-flip, runs ~45s+ of active challenge via
// multi-wave pacing & timing beats (never boring empty runway), and stays 100% completable!

const MAP_NODES = [
  { x: 95,  y: 350, cyberName: "SECTOR 01", cuteName: "SUGAR BRIDGE" },
  { x: 245, y: 340, cyberName: "SECTOR 02", cuteName: "NO PAUSE" },
  { x: 395, y: 350, cyberName: "SECTOR 03", cuteName: "STAY GROUND" },
  { x: 545, y: 340, cyberName: "SECTOR 04", cuteName: "LAG BAY" },
  { x: 695, y: 345, cyberName: "SECTOR 05", cuteName: "HEAVY SKY" },
  { x: 695, y: 225, cyberName: "SECTOR 06", cuteName: "STORM CHASE" },
  { x: 545, y: 215, cyberName: "SECTOR 07", cuteName: "LIAR LANE" },
  { x: 395, y: 225, cyberName: "SECTOR 08", cuteName: "HUD ATTACK" },
  { x: 245, y: 215, cyberName: "SECTOR 09", cuteName: "RUNAWAY" },
  { x: 95,  y: 225, cyberName: "SECTOR 10", cuteName: "BETRAYAL" },
  { x: 95,  y: 110, cyberName: "SECTOR 11", cuteName: "HEAVY MINES" },
  { x: 245, y: 100, cyberName: "SECTOR 12", cuteName: "LIAR PRESS" },
  { x: 395, y: 110, cyberName: "SECTOR 13", cuteName: "UI CHAOS" },
  { x: 545, y: 100, cyberName: "SECTOR 14", cuteName: "GLITCH RUN" },
  { x: 700, y: 105, cyberName: "OMEGA 15",  cuteName: "NIGHTMARE" }
];

const SIGNATURE_STAGES = [
  // ARC 1: RULE-BREAKERS & HABIT FLIPS (STAGES 1–10)
  { num: 1,  arc: "ARC 1 • RULE BREAKERS", cyberName: "THE HOPPING EXIT",    cuteName: "HOPPING EXIT",     tip: "Watch for collapsing bridges—and don't trust the portal at the end!", pattern: ['fall','spring','fall','spring','hop'] },
  { num: 2,  arc: "ARC 1 • RULE BREAKERS", cyberName: "NO-PAUSE FLOOR",      cuteName: "NO-PAUSE FLOOR",   tip: "Duck under red lasers—and NEVER stop moving on striped floors!", pattern: ['dontStop','dasher','dontStop','spring','dasher'] },
  { num: 3,  arc: "ARC 1 • RULE BREAKERS", cyberName: "REFLEX EYE",          cuteName: "REFLEX EYE",       tip: "Bait the crushers. Under the red ceiling eye, DO NOT panic-jump!", pattern: ['crusher','jumpTrap','crusher','jumpTrap','crusher'] },
  { num: 4,  arc: "ARC 1 • RULE BREAKERS", cyberName: "LAG PULL LANDINGS",   cuteName: "LAG BAY",          tip: "Time the mines—keep holding forward when you land on lag ledges!", pattern: ['bubble','rubberband','bubble','rubberband','bubble'] },
  { num: 5,  arc: "ARC 1 • RULE BREAKERS", cyberName: "HEAVY GRAVITY",       cuteName: "HEAVY SKY",        tip: "Bait sky pushers, and jump from the very edge inside purple gravity zones!", pattern: ['downPusher','heavyZone','downPusher','heavyZone','spring'] },
  { num: 6,  arc: "ARC 1 • RULE BREAKERS", cyberName: "PACE CHECK BREATHER", cuteName: "PACE BREATHER",    tip: "Breather stage! Keep steady momentum ahead of the chaser wall.", pattern: ['fall','spring','fall','dasher','hop'] },
  { num: 7,  arc: "ARC 1 • RULE BREAKERS", cyberName: "LIAR LASERS",         cuteName: "LIAR LANE",        tip: "Purple '?' warnings LIE and dip to ankle height—JUMP over them!", pattern: ['hiddenBlock','lyingDasher','hiddenBlock','lyingDasher','spring'] },
  { num: 8,  arc: "ARC 1 • RULE BREAKERS", cyberName: "WEAPONIZED UI",       cuteName: "HUD ATTACK",       tip: "Even the game's own HUD blocks will detach and slide at you!", pattern: ['hudDrop','dasher','hudDrop','fall','hudDrop'] },
  { num: 9,  arc: "ARC 1 • RULE BREAKERS", cyberName: "RUNAWAY PORTAL",      cuteName: "RUNAWAY GOAL",     tip: "The exit bolts backward when approached—stay calm under the Reflex Eye!", pattern: ['crusher','jumpTrap','crusher','dasher','runaway'] },
  { num: 10, arc: "ARC 1 • RULE BREAKERS", cyberName: "FIRST MASHUP",        cuteName: "ARC 1 TEST",       tip: "Collapsing bridges, lag pulls, sky pushers, and a hopping exit!", pattern: ['fall','downPusher','rubberband','bubble','hop'] },

  // ARC 2: COMPOUNDING TRAPS & TIMING SHIFTS (STAGES 11–20)
  { num: 11, arc: "ARC 2 • HABIT FLIPS",   cyberName: "MINEFIELD SPRINT",    cuteName: "MINEFIELD RUN",    tip: "Chaser pressure + oscillating mines + heavy gravity edges!", pattern: ['bubble','heavyZone','bubble','fall','bubble'], chaser: 1.9 },
  { num: 12, arc: "ARC 2 • HABIT FLIPS",   cyberName: "PRESS & LIAR",        cuteName: "LIAR PRESS",       tip: "Bait 4 crushers while jumping over lying low-dip lasers!", pattern: ['crusher','lyingDasher','crusher','crusher','lyingDasher'] },
  { num: 13, arc: "ARC 2 • HABIT FLIPS",   cyberName: "UI & NO-PAUSE",       cuteName: "UI CHAOS",         tip: "Falling HUD blocks, sky pushers, and striped no-pause floors!", pattern: ['fall','dontStop','downPusher','hudDrop','dontStop'] },
  { num: 14, arc: "ARC 2 • HABIT FLIPS",   cyberName: "GLITCH SPRINT",       cuteName: "GLITCH SPRINT",    tip: "Outrun the chaser across lag-pull landings and ducking drones!", pattern: ['fall','crusher','rubberband','dasher','crusher'], chaser: 1.95 },
  { num: 15, arc: "ARC 2 • HABIT FLIPS",   cyberName: "MIDPOINT GAUNTLET",   cuteName: "MIDPOINT TRIAL",   tip: "Every Arc 1 & 2 betrayal woven into one intense run!", pattern: ['downPusher','heavyZone','crusher','hudDrop','lyingDasher','hop'], chaser: 1.95 },
  { num: 16, arc: "ARC 2 • HABIT FLIPS",   cyberName: "NERVE RESET",         cuteName: "CLOUD BREATHER",   tip: "Clean rhythm breather—nail your jumps and recharge your nerves!", pattern: ['spring','fall','bubble','spring','fall'] },
  { num: 17, arc: "ARC 2 • HABIT FLIPS",   cyberName: "DOUBLE-BEAT PRESS",   cuteName: "DOUBLE PRESS",     tip: "Staggered crushers + sky pushers—don't sprint blindly on the rebound!", pattern: ['crusher','downPusher','crusher','downPusher','crusher'] },
  { num: 18, arc: "ARC 2 • HABIT FLIPS",   cyberName: "BLIND SPOT RUSH",     cuteName: "BLIND SPOTS",      tip: "Cloaked mid-air bricks + low drones—read your jump arcs carefully!", pattern: ['hiddenBlock','dasher','hiddenBlock','spring','hiddenBlock'] },
  { num: 19, arc: "ARC 2 • HABIT FLIPS",   cyberName: "GRAVITY FLIP RHYTHM", cuteName: "GRAVITY WAVES",    tip: "Alternating normal and heavy gravity gaps—commit from the edge!", pattern: ['heavyZone','bubble','heavyZone','rubberband','heavyZone'] },
  { num: 20, arc: "ARC 2 • HABIT FLIPS",   cyberName: "THE ESCORT SQUEEZE",  cuteName: "CALM SPRINT",      tip: "Chaser behind you, Reflex Eyes above—stay fast WITHOUT panic-jumping!", pattern: ['jumpTrap','fall','jumpTrap','dasher','jumpTrap'], chaser: 1.95 },

  // ARC 3: HIGH-TENSION MASTERY (STAGES 21–30)
  { num: 21, arc: "ARC 3 • MASTERY",       cyberName: "LIAR & LAG COMBO",    cuteName: "LIAR & LAG",       tip: "Jump the purple liar laser, then hold forward on the lag-pull landing!", pattern: ['lyingDasher','rubberband','lyingDasher','rubberband','hop'] },
  { num: 22, arc: "ARC 3 • MASTERY",       cyberName: "FALLING UI STORM",    cuteName: "UI STORM",         tip: "Multiple HUD ambushes timed alongside no-pause floors!", pattern: ['hudDrop','dontStop','hudDrop','downPusher','hudDrop'] },
  { num: 23, arc: "ARC 3 • MASTERY",       cyberName: "COMPOSURE BREATHER",  cuteName: "CALM BEFORE",      tip: "Rhythmic breather stage before the final 7-stage climb!", pattern: ['crusher','spring','bubble','fall','spring'] },
  { num: 24, arc: "ARC 3 • MASTERY",       cyberName: "RUNAWAY & REFLEX",    cuteName: "FLEEING EXIT",     tip: "Chase the retreating portal while staying grounded under Reflex Eyes!", pattern: ['jumpTrap','crusher','jumpTrap','lyingDasher','runaway'] },
  { num: 25, arc: "ARC 3 • MASTERY",       cyberName: "COLLAPSING CHAIN",    cuteName: "CRUMBLE CHAIN",    tip: "Sequential collapsing bridges and springs—keep your momentum alive!", pattern: ['fall','fall','spring','fall','fall','hop'], chaser: 2.0 },
  { num: 26, arc: "ARC 3 • MASTERY",       cyberName: "HEAVY CRUSHER ALLEY", cuteName: "HEAVY PRESS",      tip: "Tight crusher timing paired with heavy gravity drops!", pattern: ['crusher','heavyZone','crusher','heavyZone','crusher'] },
  { num: 27, arc: "ARC 3 • MASTERY",       cyberName: "DRONE & LAG ALLEY",   cuteName: "DRONE ALLEY",      tip: "High-tempo dashers mixed with lag pulls and collapsing exits!", pattern: ['dasher','rubberband','fall','lyingDasher','rubberband'] },
  { num: 28, arc: "ARC 3 • MASTERY",       cyberName: "NO-MERCY RELAY",      cuteName: "RELAY CHAOS",      tip: "Multi-wave sequence blending reflex eyes, lying lasers & falling UI!", pattern: ['jumpTrap','hudDrop','lyingDasher','dontStop','hudDrop'] },
  { num: 29, arc: "ARC 3 • MASTERY",       cyberName: "PRE-FINALE TRIAL",    cuteName: "FINAL TRIAL",      tip: "A grueling test of every habit flip before Stage 30!", pattern: ['downPusher','rubberband','jumpTrap','heavyZone','lyingDasher','hop'], chaser: 2.0 },
  { num: 30, arc: "ARC 3 • MASTERY",       cyberName: "OMEGA 30 CLIMAX",     cuteName: "OMEGA 30",         tip: "30-Stage Climax! Survive every betrayal to enter Endless Tiers 31–100+!", pattern: ['fall','dontStop','downPusher','heavyZone','crusher','hudDrop','lyingDasher','hop'], chaser: 2.05 }
];

// Deterministic RNG for Stages 31 to 100+ (Every stage has a unique seed & escalating tier!)
function stageRng(stageIdx) {
  let h = (2166136261 ^ ((stageIdx + 1) * 2654435761)) >>> 0;
  return function () {
    h |= 0;
    h = (h + 0x6D2B79F5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getStageMeta(idx) {
  const num = idx + 1;
  if (idx < SIGNATURE_STAGES.length) {
    const s = SIGNATURE_STAGES[idx];
    return {
      num,
      arc: s.arc,
      cyberName: s.cyberName,
      cuteName: s.cuteName,
      tip: s.tip
    };
  }
  const tierNames = [
    { cyber: "OVERCLOCK TIER", cute: "SUGAR RUSH TIER" },
    { cyber: "GLITCHSTORM TIER", cute: "STARLIGHT TIER" },
    { cyber: "ABYSSAL TIER", cute: "DREAMSCAPE TIER" },
    { cyber: "IMMORTAL OMEGA", cute: "LEGEND REALM" }
  ];
  const tierIdx = Math.min(tierNames.length - 1, Math.floor((num - 31) / 20));
  const isBreather = (num % 5 === 0 && num % 10 !== 0);
  return {
    num,
    arc: `${tierNames[tierIdx].cyber} • STAGE ${num}`,
    cyberName: isBreather ? `SECTOR ${num}: RHYTHM` : `SECTOR ${num}: BETRAYAL`,
    cuteName: isBreather ? `CLOUD ${num}: BREEZE` : `TRIAL ${num}: CHAOS`,
    tip: isBreather
      ? "Breather stage! Clean jumps and steady timing before the next spike."
      : "Procedural Tier Stage — stay alert for stacked habit-flips and lying warnings!"
  };
}

// Builds a rich, multi-wave, 100%-completable stage (~45s+ of active gameplay pacing) for ANY stage index (0 to 100+)
function buildGauntletStage(idx) {
  const rng = stageRng(idx);
  const num = idx + 1;
  let pattern = [];
  let chaserSpeed = 0;

  if (idx < SIGNATURE_STAGES.length) {
    const sig = SIGNATURE_STAGES[idx];
    // Repeat & escalate the signature motif across 3 waves so the stage plays ~45-55s with changing beats!
    pattern = [...sig.pattern, ...sig.pattern.slice().reverse(), ...sig.pattern];
    chaserSpeed = sig.chaser || 0;
  } else {
    const modules = ['fall', 'dontStop', 'crusher', 'jumpTrap', 'bubble', 'rubberband', 'downPusher', 'heavyZone', 'hiddenBlock', 'hudDrop'];
    const isBreather = (num % 5 === 0 && num % 10 !== 0);
    const waveLen = isBreather ? 10 : Math.min(16, 11 + Math.floor((num - 30) / 15));
    for (let i = 0; i < waveLen; i++) {
      pattern.push(modules[Math.floor(rng() * modules.length)]);
    }
    if (rng() > 0.45) pattern.push('hop');
    else if (rng() > 0.75) pattern.push('runaway');
    if (!isBreather && num % 3 === 0) {
      chaserSpeed = Math.min(2.15, 1.9 + (num - 30) * 0.002);
    }
  }

  const platforms = [{ x: 0, y: 350, w: 260, h: 100, type: 'solid' }];
  const traps = [];
  let cursor = 260;
  let hasHop = false;
  let hasRunaway = false;
  let hasDasher = false;
  let hasLyingDasher = false;

  for (let i = 0; i < pattern.length; i++) {
    const mod = pattern[i];
    if (mod === 'hop') { hasHop = true; continue; }
    if (mod === 'runaway') { hasRunaway = true; continue; }
    if (mod === 'dasher') { hasDasher = true; continue; }
    if (mod === 'lyingDasher') { hasLyingDasher = true; continue; }

    if (mod === 'fall') {
      platforms.push({ x: cursor, y: 350, w: 105, h: 100, type: 'fall', triggered: false, vy: 0, shake: 0 });
      cursor += 105;
      platforms.push({ x: cursor, y: 350, w: 180, h: 100, type: 'solid' });
      cursor += 180;
    } else if (mod === 'spring') {
      platforms.push({ x: cursor, y: 350, w: 240, h: 100, type: 'solid' });
      traps.push({ type: 'spring', x: cursor + 110, y: 334, w: 48, h: 16, anim: 0, taunt: "HYDRAULIC LAUNCH! JUMP OVER IT!" });
      cursor += 240;
    } else if (mod === 'dontStop') {
      platforms.push({ x: cursor, y: 350, w: 250, h: 100, type: 'dontStop', stopTimer: 0 });
      cursor += 250;
      platforms.push({ x: cursor, y: 350, w: 120, h: 100, type: 'solid' });
      cursor += 120;
    } else if (mod === 'crusher') {
      platforms.push({ x: cursor, y: 350, w: 290, h: 100, type: 'solid' });
      traps.push({ type: 'crusher', x: cursor + 100, y: 55, startY: 55, w: 84, h: 55, triggerX: cursor + 65, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "BAIT THE SLAM, THEN SPRINT!" });
      cursor += 290;
    } else if (mod === 'jumpTrap') {
      platforms.push({ x: cursor, y: 350, w: 260, h: 100, type: 'solid' });
      traps.push({ type: 'jumpTrap', x: cursor + 35, y: 95, w: 190, h: 255, fired: false, boltY: 95, boltX: 0, active: false, taunt: "REFLEX EYE! JUST WALK — DON'T JUMP!" });
      cursor += 260;
    } else if (mod === 'bubble') {
      const gap = 80;
      traps.push({ type: 'bubble', x: cursor + gap / 2, y: 250, baseY: 250, r: 21, range: 52, speed: 0.052, burstTimer: 0, taunt: "TIME THE FLOATING MINE!" });
      cursor += gap;
      platforms.push({ x: cursor, y: 350, w: 210, h: 100, type: 'solid' });
      cursor += 210;
    } else if (mod === 'rubberband') {
      const gap = 78;
      cursor += gap;
      platforms.push({ x: cursor, y: 350, w: 240, h: 100, type: 'solid' });
      traps.push({ type: 'rubberband', x: cursor + 28, y: 290, w: 50, h: 60, pull: 35, triggered: false, cooldown: 0, taunt: "LAG SPIKE! KEEP HOLDING FORWARD!" });
      cursor += 240;
    } else if (mod === 'downPusher') {
      platforms.push({ x: cursor, y: 350, w: 260, h: 100, type: 'solid' });
      traps.push({ type: 'downPusher', x: cursor + 105, y: 82, startY: 82, w: 54, h: 36, triggerX: cursor + 65, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "BAIT THE SKY PUSHER!" });
      cursor += 260;
    } else if (mod === 'heavyZone') {
      const gap = 78;
      traps.push({ type: 'heavyZone', x: cursor - 12, y: 120, w: gap + 24, h: 250, warned: false, taunt: "HEAVY GRAVITY! JUMP FROM THE EDGE!" });
      cursor += gap;
      platforms.push({ x: cursor, y: 350, w: 210, h: 100, type: 'solid' });
      cursor += 210;
    } else if (mod === 'hiddenBlock') {
      const gap = 82;
      traps.push({ type: 'hiddenBlock', x: cursor + 20, y: 235, w: 40, h: 28, revealed: false, taunt: "CLOAKED BARRIER! JUMP EARLIER!" });
      cursor += gap;
      platforms.push({ x: cursor, y: 350, w: 210, h: 100, type: 'solid' });
      cursor += 210;
    } else if (mod === 'hudDrop') {
      platforms.push({ x: cursor, y: 350, w: 300, h: 100, type: 'solid' });
      traps.push({ type: 'hudDrop', triggerX: cursor + 25, x: cursor + 185, y: 20, w: 90, h: 24, state: 'idle', vy: 0, vx: -3.2, label: `STG ${num}`, taunt: "CRUSHED BY YOUR OWN UI! JUMP IT!" });
      cursor += 300;
    }
  }

  // Safe final stretch
  platforms.push({ x: cursor, y: 350, w: 380, h: 100, type: 'solid' });
  const totalWidth = cursor + 380;

  if (hasDasher) {
    traps.push({ type: 'dasher', y: 310, h: 16, w: 46, interval: 120, timer: 50, speed: 11, state: 'wait', x: 900, warnTimer: 0, taunt: "DUCK UNDER THE LASER!" });
  }
  if (hasLyingDasher) {
    traps.push({ type: 'lyingDasher', y: 312, baseY: 312, dipY: 333, h: 15, w: 46, interval: 130, timer: 55, speed: 11, state: 'wait', x: 900, warnTimer: 0, dipped: false, taunt: "PURPLE '?' LASER DIPS LOW! JUMP IT!" });
  }

  const goalX = totalWidth - 110;
  return {
    width: totalWidth,
    spawn: { x: 115, y: 300 },
    goal: {
      x: goalX,
      y: 282,
      w: 46,
      h: 68,
      hopPortal: hasHop,
      hopped: false,
      runaway: hasRunaway,
      fled: false,
      targetX: Math.max(400, goalX - 380)
    },
    chaser: chaserSpeed > 0 ? { active: true, x: -85, speed: chaserSpeed } : null,
    platforms,
    traps
  };
}
