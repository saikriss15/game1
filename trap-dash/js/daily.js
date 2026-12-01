// --- DAILY RUSH: 3 DIFFICULTIES (EASY / MEDIUM / HARD) + STREAK PROTECTION + SHARE CARD ---

const DAILY_TIERS = {
  easy:   { label: 'EASY',   coins: 35,  chunks: 8,  chaser: 0,    liar: false, hop: false },
  medium: { label: 'MEDIUM', coins: 60,  chunks: 10, chaser: 0,    liar: true,  hop: true  },
  hard:   { label: 'HARD',   coins: 100, chunks: 12, chaser: 1.92, liar: true,  hop: true  }
};

function getTodayDateStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getDaysBetween(dateStrA, dateStrB) {
  if (!dateStrA || !dateStrB) return 999;
  const a = new Date(dateStrA + 'T00:00:00');
  const b = new Date(dateStrB + 'T00:00:00');
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

function getDailyNumber(dateStr) {
  const epoch = new Date('2026-01-01T00:00:00');
  const cur = new Date(dateStr + 'T00:00:00');
  return Math.max(1, Math.floor((cur - epoch) / (1000 * 60 * 60 * 24)) + 1);
}

function makeSeededRng(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return function () {
    h |= 0;
    h = (h + 0x6D2B79F5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateDailyLevel(dateStr, tierKey = 'medium') {
  const cfg = DAILY_TIERS[tierKey] || DAILY_TIERS.medium;
  const rng = makeSeededRng(`TRAPDASH-${dateStr}-${tierKey.toUpperCase()}`);
  const platforms = [{ x: 0, y: 350, w: 250, h: 100, type: 'solid' }];
  const traps = [];
  let cursor = 250;

  for (let c = 0; c < cfg.chunks; c++) {
    const maxRoll = tierKey === 'easy' ? 4 : 6;
    const roll = Math.floor(rng() * maxRoll);
    if (roll === 0) {
      platforms.push({ x: cursor, y: 350, w: 105, h: 100, type: 'fall', triggered: false, vy: 0, shake: 0 });
      cursor += 105;
      platforms.push({ x: cursor, y: 350, w: 185, h: 100, type: 'solid' });
      if (rng() > 0.45) traps.push({ type: 'spring', x: cursor + 95, y: 334, w: 48, h: 16, anim: 0, taunt: "DAILY SPRING TRAP!" });
      cursor += 185;
    } else if (roll === 1) {
      platforms.push({ x: cursor, y: 350, w: 290, h: 100, type: 'solid' });
      traps.push({ type: 'crusher', x: cursor + 95, y: 55, startY: 55, w: 84, h: 55, triggerX: cursor + 60, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "CRUSHED IN DAILY RUSH!" });
      cursor += 290;
    } else if (roll === 2) {
      const gap = 80;
      traps.push({ type: 'bubble', x: cursor + gap / 2, y: 250, baseY: 250, r: 21, range: 50, speed: 0.05, burstTimer: 0, taunt: "DAILY MINE BLAST!" });
      cursor += gap;
      platforms.push({ x: cursor, y: 350, w: 220, h: 100, type: 'solid' });
      if (tierKey !== 'easy' && rng() > 0.45) {
        traps.push({ type: 'rubberband', x: cursor + 28, y: 290, w: 50, h: 60, pull: 34, triggered: false, cooldown: 0, taunt: "LAG PULL! HOLD FORWARD!" });
      }
      cursor += 220;
    } else if (roll === 3) {
      platforms.push({ x: cursor, y: 350, w: 260, h: 100, type: tierKey === 'easy' ? 'solid' : 'dontStop', stopTimer: 0 });
      traps.push({ type: 'downPusher', x: cursor + 100, y: 82, startY: 82, w: 54, h: 36, triggerX: cursor + 62, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "BAIT THE SKY PUSHER!" });
      cursor += 260;
    } else if (roll === 4) {
      platforms.push({ x: cursor, y: 350, w: 260, h: 100, type: 'solid' });
      traps.push({ type: 'jumpTrap', x: cursor + 35, y: 95, w: 190, h: 255, fired: false, boltY: 95, boltX: 0, active: false, taunt: "DON'T JUMP UNDER THE EYE!" });
      cursor += 260;
    } else {
      const gap = 78;
      traps.push({ type: 'heavyZone', x: cursor - 10, y: 120, w: gap + 20, h: 250, warned: false, taunt: "HEAVY GRAVITY! JUMP FROM THE EDGE!" });
      cursor += gap;
      platforms.push({ x: cursor, y: 350, w: 250, h: 100, type: 'solid' });
      traps.push({ type: 'hudDrop', triggerX: cursor + 15, x: cursor + 175, y: 20, w: 88, h: 24, state: 'idle', vy: 0, vx: -3.2, label: "DAILY!", taunt: "UI AMBUSH!" });
      cursor += 250;
    }
  }

  platforms.push({ x: cursor, y: 350, w: 300, h: 100, type: 'solid' });
  const totalWidth = cursor + 300;

  if (!cfg.liar) {
    traps.push({ type: 'dasher', y: 310, h: 16, w: 46, interval: 120, timer: 50, speed: 10.5, state: 'wait', x: 900, warnTimer: 0, taunt: "DUCK THE DAILY LASER!" });
  } else {
    traps.push({ type: 'lyingDasher', y: 312, baseY: 312, dipY: 333, h: 15, w: 46, interval: 130, timer: 55, speed: 11, state: 'wait', x: 900, warnTimer: 0, dipped: false, taunt: "PURPLE LASER LIES! JUMP IT!" });
  }

  return {
    width: totalWidth,
    spawn: { x: 115, y: 300 },
    goal: { x: totalWidth - 110, y: 282, w: 46, h: 68, hopPortal: cfg.hop, hopped: false },
    chaser: cfg.chaser > 0 ? { active: true, x: -85, speed: cfg.chaser } : null,
    platforms,
    traps
  };
}

function buildDailyShareText(dateStr, tierKey, fails, seconds, streak) {
  const num = getDailyNumber(dateStr);
  const tierLabel = (DAILY_TIERS[tierKey] || DAILY_TIERS.medium).label;
  const rank = fails === 0 ? '🏆 FLAWLESS LEGEND' : (fails <= 3 ? '⚡ PRO RUNNER' : (fails <= 8 ? '🔥 SURVIVOR' : '💀 NEVER GAVE UP!'));
  return `🎮 TRAP DASH — DAILY RUSH #${num} [${tierLabel}]
${rank}
💀 Fails: ${fails}  |  ⏱ ${seconds}s  |  🔥 Streak: ${streak}d
Can you beat my run?`;
}
