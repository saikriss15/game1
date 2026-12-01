// --- SAFE LOCAL STORAGE PROFILE (100+ STAGES, 3-TIER DAILY, SKINS, AUDIO & HAPTICS) ---
const SAVE_KEY = 'trap_dash_legend_100plus_v4';

const SKIN_CATALOG = [
  { id: 'classic',  name: 'Classic Hero',     price: 0,   swatch: '#22d3ee', desc: 'Original Shinobi / Star-Sprite', milestone: 0 },
  { id: 'crimson',  name: 'Crimson / Mochi',  price: 300, swatch: '#f43f5e', desc: 'Crimson Ronin / Strawberry Mochi', milestone: 0 },
  { id: 'toxic',    name: 'Toxic / Matcha',   price: 500, swatch: '#84cc16', desc: 'Toxic Neon / Matcha Bunny', milestone: 0 },
  { id: 'frost',    name: 'Frost / Midnight', price: 800, swatch: '#60a5fa', desc: 'Frost Mecha / Midnight Cat', milestone: 0 },
  { id: 'phantom',  name: 'Phantom / Angel',  price: -1,  swatch: '#e2e8f0', desc: '30-Day Daily Rush Reward (Translucent)', milestone: 30 },
  { id: 'gold',     name: 'Solar Gold',       price: -1,  swatch: '#facc15', desc: '90-Day Daily Rush Reward (Golden Aura)', milestone: 90 },
  { id: 'glitch',   name: 'Glitch / Galaxy',  price: -1,  swatch: '#c084fc', desc: '180-Day Daily Rush Reward (Color Shift)', milestone: 180 }
];

const FX_CATALOG = [
  { id: 'classic',  name: 'Classic Burst',   price: 0,   swatch: '#38bdf8', desc: 'Standard neon shockwave' },
  { id: 'confetti', name: 'Confetti Cannon', price: 400, swatch: '#f472b6', desc: 'Explode into rainbow party confetti' },
  { id: 'error404', name: '404 Pixel Crash', price: 600, swatch: '#22c55e', desc: 'Matrix digital glitch shatter' }
];

const ITEM_CATALOG = [
  { id: 'xray',   name: 'Trap X-Ray',     price: 150, swatch: '#a855f7', desc: 'Reveals hidden bricks, lag zones & lying lasers for 1 stage' },
  { id: 'shield', name: 'Energy Shield',  price: 200, swatch: '#22d3ee', desc: 'Absorbs 1 lethal hit and bounces you safely upward' },
  { id: 'freeze', name: 'Streak Freeze',  price: 300, swatch: '#60a5fa', desc: 'Auto-protects your Daily Rush streak if you miss 1 day' }
];

const MILESTONES = [
  { days: 7,   title: 'WEEKLY WARRIOR (7 Days)',    coins: 250,   rewardText: '+250 🪙 + Plasma / Rainbow Scarf Trail', unlockTrail: true },
  { days: 30,  title: 'MONTHLY MASTER (30 Days)',   coins: 1500,  rewardText: '+1,500 🪙 + Phantom / Cloud Angel Skin', unlockSkin: 'phantom' },
  { days: 90,  title: 'QUARTERLY KING (90 Days)',   coins: 5000,  rewardText: '+5,000 🪙 + Solar Gold / Royal Sprite',  unlockSkin: 'gold' },
  { days: 180, title: 'HALF-YEAR TITAN (180 Days)', coins: 12000, rewardText: '+12,000 🪙 + Glitch / Galaxy Skin',      unlockSkin: 'glitch' },
  { days: 365, title: 'IMMORTAL LEGEND (365 Days)', coins: 30000, rewardText: '+30,000 🪙 + Floating Legend Crown',     unlockCrown: true }
];

function defaultProfile() {
  return {
    theme: 'cyber',
    bgmOn: true,
    hapticsOn: true,
    coins: 120,
    chaosStage: 0,
    chaosMaxStage: 0,
    chaosDeaths: 0,
    storyStage: 0,
    storyMaxStage: 0,
    storyCleared: false,
    dailyStreak: 0,
    dailyTotal: 0,
    lastDailyDate: null,
    dailyClearedTiersDate: null,
    dailyClearedTiers: [],
    unlockedSkins: ['classic'],
    equippedSkin: 'classic',
    unlockedFx: ['classic'],
    equippedFx: 'classic',
    hasRainbowTrail: false,
    hasCrown: false,
    claimedMilestones: [],
    inv: { xray: 1, shield: 1, freeze: 0 }
  };
}

const StorageManager = {
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultProfile();
      const parsed = JSON.parse(raw);
      const base = defaultProfile();
      return {
        ...base,
        ...parsed,
        inv: { ...base.inv, ...(parsed.inv || {}) },
        unlockedSkins: Array.isArray(parsed.unlockedSkins) ? parsed.unlockedSkins : base.unlockedSkins,
        unlockedFx: Array.isArray(parsed.unlockedFx) ? parsed.unlockedFx : base.unlockedFx,
        claimedMilestones: Array.isArray(parsed.claimedMilestones) ? parsed.claimedMilestones : [],
        dailyClearedTiers: Array.isArray(parsed.dailyClearedTiers) ? parsed.dailyClearedTiers : []
      };
    } catch (e) {
      return defaultProfile();
    }
  },
  save(profile) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(profile));
    } catch (e) {}
  }
};
