// --- STORY MODE CHAPTER 1: "THE CITADEL WAR" — EXPANSIVE 6-STAGE INTERACTIVE CAMPAIGN ---
// Includes:
// - Checkpoint Weapon Ammo Persistence (fixed bug where dying after Save Beacon lost weapon ammo!)
// - Multi-directional threats: Horizontal Turrets, Ceiling Drop-Turrets, 3-Way Spread Cannons, Overhead Bomber Drones
// - Interactive puzzles: 3-Tap Overload Pads ('tapSwitch'), 10T Weight-Plate Crushers ('plateCrusher'), Bounceable Phase-Pylons ('stompNode')
// - Classic betrayals mixed in from every angle: Lying Lasers, Reflex Eyes, Falling UI, Heavy Gravity, Lag Pulls & Crushers!

const STORY_CHAPTER_1 = [
  // STAGE 1: THE AMBUSH OUTSKIRTS (4,200 px • 3 Save Beacons)
  {
    cyberName: "CH.1-1: AMBUSH OUTSKIRTS",
    cuteName: "CH.1-1: STARLIGHT VALLEY",
    tip: "Bounce on Phase-Pylons, TAP Overload Pads 3x, and watch out for unexpected overhead traps!",
    introDialogue: {
      cyber: [
        { speaker: "VEX-OVERLORD", icon: "🦹", text: "You think you can breach my Citadel? My 6-Sector Defense Grid will crush you!" },
        { speaker: "MINI-BOT", icon: "🤖", text: "BEEP!! Watch EVERY direction—lasers from the right, crushers above, and lying floors!" },
        { speaker: "SHINOBI-01", icon: "🥷", text: "Stand on yellow Overload Pads and TAP 3 TIMES to blow their barrier gates!" }
      ],
      cute: [
        { speaker: "DUCHESS NYX", icon: "🦹‍♀️", text: "Hehe! Six giant kingdoms of tricks stand between you and Star-Pet!" },
        { speaker: "STAR-PET", icon: "⭐", text: "Squeak!! Watch above, below, and behind—every corner has a surprise!" },
        { speaker: "STAR-SPRITE", icon: "🐰", text: "I'll bounce on the Jelly-Nodes and TAP 3 TIMES on every Star Pad!" }
      ]
    },
    checkpointDialogue: {
      cyber: [{ speaker: "MINI-BOT", icon: "🤖", text: "Beacon 1 synced! Step on the elevated Weight-Plate to drop a 10-ton block!" }],
      cute: [{ speaker: "STAR-PET", icon: "⭐", text: "Star Flag 1 saved! Jump onto the high Weight-Plate ahead!" }]
    },
    checkpoint2Dialogue: {
      cyber: [{ speaker: "SHINOBI-01", icon: "🥷", text: "Beacon 2 locked! Watch for falling UI blocks and Reflex Eyes!" }],
      cute: [{ speaker: "STAR-SPRITE", icon: "🐰", text: "Star Flag 2 saved! Don't jump under the grumpy red eye!" }]
    },
    checkpoint3Dialogue: {
      cyber: [{ speaker: "MINI-BOT", icon: "🤖", text: "Final Beacon synced! Overload the last gate and jump for the portal!" }],
      cute: [{ speaker: "STAR-PET", icon: "⭐", text: "Final Star Flag! One last gate before the next kingdom!" }]
    },
    level: {
      width: 4300, spawn: { x: 60, y: 300 },
      checkpoints: [
        { x: 1120, y: 290, w: 36, h: 60, reached: false },
        { x: 2220, y: 290, w: 36, h: 60, reached: false },
        { x: 3320, y: 290, w: 36, h: 60, reached: false }
      ],
      goal: { x: 4160, y: 282, w: 46, h: 68, hopPortal: true, hopped: false },
      platforms: [
        { x: 0,    y: 350, w: 540, h: 100, type: 'solid' },
        { x: 540,  y: 350, w: 110, h: 100, type: 'fall', triggered: false, vy: 0, shake: 0 },
        { x: 650,  y: 350, w: 620, h: 100, type: 'solid' },
        { x: 740,  y: 255, w: 140, h: 18,  type: 'solid' },
        { x: 1350, y: 350, w: 760, h: 100, type: 'solid' },
        { x: 1450, y: 245, w: 150, h: 18,  type: 'solid' },
        { x: 2190, y: 350, w: 420, h: 100, type: 'solid' },
        { x: 2610, y: 350, w: 260, h: 100, type: 'dontStop', stopTimer: 0 },
        { x: 2870, y: 350, w: 580, h: 100, type: 'solid' },
        { x: 3530, y: 350, w: 770, h: 100, type: 'solid' },
        { x: 3620, y: 250, w: 140, h: 18,  type: 'solid' }
      ],
      entities: [
        { id: 'e1', type: 'stompNode', x: 340, y: 312, w: 38, h: 38, minX: 250, maxX: 470, vx: 1.7, alive: true },
        { id: 's1', type: 'sentry', x: 960, y: 304, w: 42, h: 46, minX: 910, maxX: 1020, vx: 1.3, alive: true, shieldGate: { x: 1050, y: 230, w: 22, h: 120 } },
        { type: 'tapSwitch', x: 780, y: 237, w: 56, h: 18, taps: 0, maxTaps: 3, targetId: 's1', done: false, label: 'OVERLOAD' },

        { id: 's2', type: 'sentry', x: 1740, y: 304, w: 46, h: 46, minX: 1690, maxX: 1820, vx: 1.4, alive: true, shieldGate: { x: 1850, y: 230, w: 22, h: 120 } },
        { type: 'plateCrusher', plateX: 1495, plateY: 233, plateW: 56, plateH: 12, blockX: 1735, blockY: 60, blockW: 76, blockH: 48, state: 'idle', vy: 0, targetId: 's2' },

        { id: 'e2', type: 'stompNode', x: 3060, y: 312, w: 38, h: 38, minX: 2960, maxX: 3180, vx: 2.0, alive: true },
        { id: 's3', type: 'sentry', x: 3850, y: 304, w: 42, h: 46, minX: 3800, maxX: 3920, vx: 1.5, alive: true, shieldGate: { x: 3960, y: 230, w: 22, h: 120 } },
        { type: 'tapSwitch', x: 3660, y: 232, w: 56, h: 18, taps: 0, maxTaps: 3, targetId: 's3', done: false, label: 'SHATTER GATE' }
      ],
      traps: [
        { type: 'spring', x: 1210, y: 334, w: 48, h: 16, anim: 0, taunt: "HYDRAULIC BETRAYAL!" },
        { type: 'jumpTrap', x: 2320, y: 95, w: 210, h: 255, fired: false, boltY: 95, boltX: 0, active: false, taunt: "REFLEX EYE! DON'T JUMP!" },
        { type: 'hudDrop', triggerX: 2920, x: 3120, y: 20, w: 92, h: 24, state: 'idle', vy: 0, vx: -3.5, label: "TRAP!", taunt: "THE UI ATTACKED YOU!" }
      ]
    }
  },

  // STAGE 2: CROSSFIRE FOUNDRY (4,600 px • 3 Save Beacons • Weapon Crates + Multi-Direction Turrets!)
  {
    cyberName: "CH.1-2: CROSSFIRE FOUNDRY",
    cuteName: "CH.1-2: CANNON CARNIVAL",
    tip: "Grab Pulse Crates to shoot back! Save Beacons now preserve your weapon ammo if you die!",
    introDialogue: {
      cyber: [
        { speaker: "VEX-OVERLORD", icon: "🦹", text: "My Prism-Turrets & Ceiling Mortars will rain plasma from every angle!" },
        { speaker: "MINI-BOT", icon: "🤖", text: "Good news! Any Pulse Ammo you collect before a Save Beacon stays locked if you respawn!" }
      ],
      cute: [
        { speaker: "DUCHESS NYX", icon: "🦹‍♀️", text: "Dodging sideways wasn't hard enough—try dodging from ABOVE too!" },
        { speaker: "STAR-PET", icon: "⭐", text: "Grab the Star-Sparks! Save Flags keep your shots safe if you get bonked!" }
      ]
    },
    checkpointDialogue: {
      cyber: [{ speaker: "SHINOBI-01", icon: "🥷", text: "Beacon 1 synced! Watch the overhead Ceiling Turret dropping bolts across the moving lift!" }],
      cute: [{ speaker: "STAR-SPRITE", icon: "🐰", text: "Checkpoint 1 saved! Watch out for falling candy-bolts over the cloud lift!" }]
    },
    checkpoint2Dialogue: {
      cyber: [{ speaker: "MINI-BOT", icon: "🤖", text: "Beacon 2 locked! Grab the fresh Pulse Crate ahead—heavy turret ambush incoming!" }],
      cute: [{ speaker: "STAR-PET", icon: "⭐", text: "Star Flag 2 lit! Grab the extra Star-Spark ahead!" }]
    },
    checkpoint3Dialogue: {
      cyber: [{ speaker: "SHINOBI-01", icon: "🥷", text: "Final Beacon synced! Overload the gate while dodging lying purple lasers!" }],
      cute: [{ speaker: "STAR-SPRITE", icon: "🐰", text: "Final Star Flag! Almost through the carnival!" }]
    },
    level: {
      width: 4700, spawn: { x: 60, y: 300 },
      checkpoints: [
        { x: 1180, y: 290, w: 36, h: 60, reached: false },
        { x: 2450, y: 290, w: 36, h: 60, reached: false },
        { x: 3620, y: 290, w: 36, h: 60, reached: false }
      ],
      goal: { x: 4560, y: 282, w: 46, h: 68 },
      platforms: [
        { x: 0,    y: 350, w: 640, h: 100, type: 'solid' },
        { x: 720,  y: 350, w: 580, h: 100, type: 'solid' },
        { x: 1360, y: 310, w: 130, h: 20,  type: 'moving', minX: 1340, maxX: 1620, vx: 2.2 },
        { x: 1800, y: 350, w: 780, h: 100, type: 'solid' },
        { x: 1920, y: 250, w: 140, h: 18,  type: 'solid' },
        { x: 2660, y: 350, w: 1060, h: 100, type: 'solid' },
        { x: 3800, y: 350, w: 900, h: 100, type: 'solid' },
        { x: 3920, y: 248, w: 150, h: 18,  type: 'solid' }
      ],
      entities: [
        { type: 'weaponPickup', x: 240, y: 312, w: 28, h: 28, collected: false },
        { id: 't1', type: 'turret', x: 560, y: 306, w: 40, h: 44, hp: 2, fireInterval: 105, timer: 45, alive: true },
        { id: 't1b', type: 'turret', x: 1050, y: 306, w: 40, h: 44, hp: 2, fireInterval: 110, timer: 60, alive: true },

        // Ceiling Drop-Turret over the moving lift!
        { id: 'ct1', type: 'ceilingTurret', x: 1500, y: 40, w: 42, h: 34, fireInterval: 85, timer: 30, alive: true },
        { id: 't2', type: 'turret', x: 1840, y: 306, w: 40, h: 44, hp: 2, fireInterval: 115, timer: 40, alive: true },
        { type: 'weaponPickup', x: 1975, y: 212, w: 28, h: 28, collected: false },

        // Post-checkpoint 2 weapon crate + 3-Way Spread Turret!
        { type: 'weaponPickup', x: 2740, y: 312, w: 28, h: 28, collected: false },
        { id: 'st1', type: 'spreadTurret', x: 3260, y: 300, w: 44, h: 50, hp: 3, fireInterval: 120, timer: 50, alive: true },
        { id: 'e3', type: 'stompNode', x: 3000, y: 312, w: 38, h: 38, minX: 2880, maxX: 3140, vx: 1.9, alive: true },

        // Final 3-Tap Overload Barrier
        { id: 's4', type: 'sentry', x: 4220, y: 304, w: 44, h: 46, minX: 4160, maxX: 4300, vx: 1.6, alive: true, shieldGate: { x: 4350, y: 230, w: 22, h: 120 } },
        { type: 'tapSwitch', x: 3965, y: 230, w: 56, h: 18, taps: 0, maxTaps: 3, targetId: 's4', done: false, label: 'DISARM GATE' }
      ],
      traps: [
        { type: 'dasher', y: 310, h: 16, w: 46, interval: 125, timer: 55, speed: 11, state: 'wait', x: 900, warnTimer: 0, taunt: "DUCK THE DRONE!" },
        { type: 'crusher', x: 2180, y: 55, startY: 55, w: 86, h: 55, triggerX: 2140, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "BAIT THE SLAM!" },
        { type: 'lyingDasher', y: 312, baseY: 312, dipY: 333, h: 15, w: 46, interval: 135, timer: 60, speed: 11, state: 'wait', x: 900, warnTimer: 0, dipped: false, taunt: "PURPLE LASER DIPS LOW! JUMP!" }
      ]
    }
  },

  // STAGE 3: GRAVITY LABYRINTH (4,800 px • 3 Save Beacons • Heavy Gravity + Bomber Drones + Lag Pulls)
  {
    cyberName: "CH.1-3: GRAVITY LABYRINTH",
    cuteName: "CH.1-3: CLOUD MAZE",
    tip: "Overhead Bomber Drones drop timed charges! Jump from the very edge inside purple gravity zones!",
    introDialogue: {
      cyber: [
        { speaker: "VEX-OVERLORD", icon: "🦹", text: "Activating Gravity Wells and Aerial Bomber Drones! Nowhere is safe!" },
        { speaker: "SHINOBI-01", icon: "🥷", text: "Stay moving—those drones drop plasma mines right on your head!" }
      ],
      cute: [
        { speaker: "DUCHESS NYX", icon: "🦹‍♀️", text: "Heavy clouds AND flying bomb-birds! Good luck hopping across!" },
        { speaker: "STAR-SPRITE", icon: "🐰", text: "Watch the shadows above and keep moving!" }
      ]
    },
    checkpointDialogue: {
      cyber: [{ speaker: "MINI-BOT", icon: "🤖", text: "Beacon 1 online! Keep holding forward when you land on lag ledges!" }],
      cute: [{ speaker: "STAR-PET", icon: "⭐", text: "Star Flag 1 saved! Hold forward when you land!" }]
    },
    checkpoint2Dialogue: {
      cyber: [{ speaker: "SHINOBI-01", icon: "🥷", text: "Beacon 2 synced! Grab the Pulse Crate and clear the turret ridge!" }],
      cute: [{ speaker: "STAR-SPRITE", icon: "🐰", text: "Star Flag 2 saved! Grab the Star-Spark!" }]
    },
    checkpoint3Dialogue: {
      cyber: [{ speaker: "MINI-BOT", icon: "🤖", text: "Final Beacon synced! Watch the runaway portal at the end!" }],
      cute: [{ speaker: "STAR-PET", icon: "⭐", text: "Final Star Flag! Chase the runaway portal!" }]
    },
    level: {
      width: 4900, spawn: { x: 60, y: 300 },
      checkpoints: [
        { x: 1200, y: 290, w: 36, h: 60, reached: false },
        { x: 2500, y: 290, w: 36, h: 60, reached: false },
        { x: 3750, y: 290, w: 36, h: 60, reached: false }
      ],
      goal: { x: 4750, y: 282, w: 46, h: 68, runaway: true, fled: false, targetX: 4380 },
      platforms: [
        { x: 0,    y: 350, w: 420, h: 100, type: 'solid' },
        { x: 500,  y: 350, w: 420, h: 100, type: 'solid' },
        { x: 1000, y: 350, w: 450, h: 100, type: 'solid' },
        { x: 1530, y: 350, w: 540, h: 100, type: 'solid' },
        { x: 1640, y: 245, w: 150, h: 18,  type: 'solid' },
        { x: 2150, y: 350, w: 620, h: 100, type: 'solid' },
        { x: 2850, y: 350, w: 260, h: 100, type: 'dontStop', stopTimer: 0 },
        { x: 3110, y: 350, w: 780, h: 100, type: 'solid' },
        { x: 3970, y: 350, w: 930, h: 100, type: 'solid' }
      ],
      entities: [
        { id: 'bd1', type: 'bomberDrone', x: 700, y: 95, w: 44, h: 28, minX: 540, maxX: 880, vx: 2.3, dropInterval: 95, timer: 40, alive: true },
        { id: 's5', type: 'sentry', x: 1880, y: 304, w: 46, h: 46, minX: 1830, maxX: 1960, vx: 1.5, alive: true, shieldGate: { x: 2000, y: 230, w: 22, h: 120 } },
        { type: 'plateCrusher', plateX: 1685, plateY: 233, plateW: 56, plateH: 12, blockX: 1875, blockY: 60, blockW: 78, blockH: 48, state: 'idle', vy: 0, targetId: 's5' },

        { type: 'weaponPickup', x: 2560, y: 312, w: 28, h: 28, collected: false },
        { id: 'st2', type: 'spreadTurret', x: 3480, y: 300, w: 44, h: 50, hp: 3, fireInterval: 115, timer: 45, alive: true },
        { id: 'bd2', type: 'bomberDrone', x: 4200, y: 95, w: 44, h: 28, minX: 4020, maxX: 4550, vx: 2.6, dropInterval: 90, timer: 35, alive: true }
      ],
      traps: [
        { type: 'heavyZone', x: 410, y: 120, w: 100, h: 250, warned: false, taunt: "HEAVY GRAVITY! JUMP AT THE EDGE!" },
        { type: 'rubberband', x: 1030, y: 290, w: 50, h: 60, pull: 36, triggered: false, cooldown: 0, taunt: "LAG SPIKE! HOLD FORWARD!" },
        { type: 'downPusher', x: 2300, y: 82, startY: 82, w: 54, h: 36, triggerX: 2260, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "SKY PUSHER AMBUSH!" },
        { type: 'jumpTrap', x: 4340, y: 95, w: 220, h: 255, fired: false, boltY: 95, boltX: 0, active: false, taunt: "DON'T PANIC JUMP UNDER THE EYE!" }
      ]
    }
  },

  // STAGE 4: REACTOR GAUNTLET (5,200 px • 3 Save Beacons • Chaser Wall + Multi-Switch Gauntlet)
  {
    cyberName: "CH.1-4: REACTOR MELTDOWN",
    cuteName: "CH.1-4: STORM EXPRESS",
    tip: "Outpace the hazard wall while solving 3-Tap Overload pads and dodging multi-direction fire!",
    introDialogue: {
      cyber: [
        { speaker: "VEX-OVERLORD", icon: "🦹", text: "Reactor overload initiated! Let's see you solve security locks while a firewall chases you!" },
        { speaker: "SHINOBI-01", icon: "🥷", text: "Move fast, tap fast—no hesitation!" }
      ],
      cute: [
        { speaker: "DUCHESS NYX", icon: "🦹‍♀️", text: "Mega Storm Cloud is chasing you! Hurry through the gates!" },
        { speaker: "STAR-SPRITE", icon: "🐰", text: "Full speed ahead!" }
      ]
    },
    checkpointDialogue: {
      cyber: [{ speaker: "MINI-BOT", icon: "🤖", text: "Beacon 1 synced! Firewall slowed—keep pushing!" }],
      cute: [{ speaker: "STAR-PET", icon: "⭐", text: "Star Flag 1 saved! Keep running!" }]
    },
    checkpoint2Dialogue: {
      cyber: [{ speaker: "SHINOBI-01", icon: "🥷", text: "Beacon 2 locked! Grab the Pulse Crate and blast the spread cannon!" }],
      cute: [{ speaker: "STAR-SPRITE", icon: "🐰", text: "Star Flag 2 saved! Blast the cannon ahead!" }]
    },
    checkpoint3Dialogue: {
      cyber: [{ speaker: "MINI-BOT", icon: "🤖", text: "Final Beacon synced! One last sprint to the Citadel elevator!" }],
      cute: [{ speaker: "STAR-PET", icon: "⭐", text: "Final Star Flag! The Fortress gates are right ahead!" }]
    },
    level: {
      width: 5200, spawn: { x: 140, y: 300 },
      checkpoints: [
        { x: 1350, y: 290, w: 36, h: 60, reached: false },
        { x: 2700, y: 290, w: 36, h: 60, reached: false },
        { x: 3950, y: 290, w: 36, h: 60, reached: false }
      ],
      goal: { x: 5060, y: 282, w: 46, h: 68, hopPortal: true, hopped: false },
      chaser: { active: true, x: -90, speed: 1.65 },
      platforms: [
        { x: 0,    y: 350, w: 720, h: 100, type: 'solid' },
        { x: 260,  y: 250, w: 140, h: 18,  type: 'solid' },
        { x: 800,  y: 350, w: 750, h: 100, type: 'solid' },
        { x: 1550, y: 350, w: 110, h: 100, type: 'fall', triggered: false, vy: 0, shake: 0 },
        { x: 1660, y: 350, w: 1200, h: 100, type: 'solid' },
        { x: 2940, y: 350, w: 1150, h: 100, type: 'solid' },
        { x: 3100, y: 250, w: 150, h: 18,  type: 'solid' },
        { x: 4170, y: 350, w: 1030, h: 100, type: 'solid' }
      ],
      entities: [
        { id: 's6', type: 'sentry', x: 520, y: 304, w: 42, h: 46, minX: 470, maxX: 580, vx: 1.4, alive: true, shieldGate: { x: 620, y: 230, w: 22, h: 120 } },
        { type: 'tapSwitch', x: 300, y: 232, w: 56, h: 18, taps: 0, maxTaps: 3, targetId: 's6', done: false, label: 'QUICK TAP' },

        { id: 'e4', type: 'stompNode', x: 1120, y: 312, w: 38, h: 38, minX: 1020, maxX: 1250, vx: 2.0, alive: true },
        { type: 'weaponPickup', x: 2760, y: 312, w: 28, h: 28, collected: false },
        { id: 'st3', type: 'spreadTurret', x: 3550, y: 300, w: 44, h: 50, hp: 3, fireInterval: 110, timer: 45, alive: true },
        { id: 's7', type: 'sentry', x: 3320, y: 304, w: 44, h: 46, minX: 3270, maxX: 3390, vx: 1.5, alive: true, shieldGate: { x: 3430, y: 230, w: 22, h: 120 } },
        { type: 'tapSwitch', x: 3145, y: 232, w: 56, h: 18, taps: 0, maxTaps: 3, targetId: 's7', done: false, label: 'BREACH' },

        { id: 'ct2', type: 'ceilingTurret', x: 4500, y: 40, w: 42, h: 34, fireInterval: 80, timer: 30, alive: true }
      ],
      traps: [
        { type: 'crusher', x: 920, y: 55, startY: 55, w: 84, h: 55, triggerX: 880, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "BAIT THE CRUSHER!" },
        { type: 'lyingDasher', y: 312, baseY: 312, dipY: 333, h: 15, w: 46, interval: 130, timer: 50, speed: 11.5, state: 'wait', x: 900, warnTimer: 0, dipped: false, taunt: "JUMP THE LYING LASER!" },
        { type: 'hudDrop', triggerX: 4220, x: 4440, y: 20, w: 92, h: 24, state: 'idle', vy: 0, vx: -3.6, label: "MELTDOWN", taunt: "FALLING HUD!" }
      ]
    }
  },

  // STAGE 5: INNER SANCTUM TRIAL (5,500 px • 3 Save Beacons • Every Mechanic Combined)
  {
    cyberName: "CH.1-5: INNER SANCTUM",
    cuteName: "CH.1-5: ROYAL LABYRINTH",
    tip: "Every trap, turret, drone, and betrayal combined—keep your cool and save your ammo!",
    introDialogue: {
      cyber: [
        { speaker: "VEX-OVERLORD", icon: "🦹", text: "Impressive... you reached my Inner Sanctum. Nobody survives the Triple-Lock Corridor!" },
        { speaker: "MINI-BOT", icon: "🤖", text: "I'm right above you in the Core Tower! Break through this corridor!" }
      ],
      cute: [
        { speaker: "DUCHESS NYX", icon: "🦹‍♀️", text: "Hmph! You won't get past my Royal Guard Cannons and Trick Floors!" },
        { speaker: "STAR-PET", icon: "⭐", text: "I can see you from the tower! Keep going!" }
      ]
    },
    checkpointDialogue: {
      cyber: [{ speaker: "SHINOBI-01", icon: "🥷", text: "Beacon 1 synced! Watch the ceiling turrets and weight plates!" }],
      cute: [{ speaker: "STAR-SPRITE", icon: "🐰", text: "Star Flag 1 saved! Watch above and below!" }]
    },
    checkpoint2Dialogue: {
      cyber: [{ speaker: "MINI-BOT", icon: "🤖", text: "Beacon 2 locked! Reflex Eyes and Bomber Drones ahead—don't panic-jump!" }],
      cute: [{ speaker: "STAR-PET", icon: "⭐", text: "Star Flag 2 saved! Stay calm under the red eyes!" }]
    },
    checkpoint3Dialogue: {
      cyber: [{ speaker: "SHINOBI-01", icon: "🥷", text: "Final Beacon synced! One last turret ridge before the Boss Throne!" }],
      cute: [{ speaker: "STAR-SPRITE", icon: "🐰", text: "Final Star Flag! Next stop: Duchess Nyx's Throne!" }]
    },
    level: {
      width: 5500, spawn: { x: 60, y: 300 },
      checkpoints: [
        { x: 1400, y: 290, w: 36, h: 60, reached: false },
        { x: 2850, y: 290, w: 36, h: 60, reached: false },
        { x: 4200, y: 290, w: 36, h: 60, reached: false }
      ],
      goal: { x: 5360, y: 282, w: 46, h: 68 },
      platforms: [
        { x: 0,    y: 350, w: 760, h: 100, type: 'solid' },
        { x: 220,  y: 250, w: 140, h: 18,  type: 'solid' },
        { x: 840,  y: 350, w: 760, h: 100, type: 'solid' },
        { x: 960,  y: 245, w: 150, h: 18,  type: 'solid' },
        { x: 1680, y: 350, w: 260, h: 100, type: 'dontStop', stopTimer: 0 },
        { x: 1940, y: 350, w: 1050, h: 100, type: 'solid' },
        { x: 3070, y: 350, w: 1250, h: 100, type: 'solid' },
        { x: 4400, y: 350, w: 1100, h: 100, type: 'solid' },
        { x: 4540, y: 248, w: 150, h: 18,  type: 'solid' }
      ],
      entities: [
        { id: 's8', type: 'sentry', x: 520, y: 304, w: 44, h: 46, minX: 470, maxX: 590, vx: 1.5, alive: true, shieldGate: { x: 630, y: 230, w: 22, h: 120 } },
        { type: 'tapSwitch', x: 260, y: 232, w: 56, h: 18, taps: 0, maxTaps: 3, targetId: 's8', done: false, label: 'LOCK 1' },

        { id: 's9', type: 'sentry', x: 1220, y: 304, w: 46, h: 46, minX: 1170, maxX: 1300, vx: 1.6, alive: true, shieldGate: { x: 1340, y: 230, w: 22, h: 120 } },
        { type: 'plateCrusher', plateX: 1005, plateY: 233, plateW: 56, plateH: 12, blockX: 1215, blockY: 60, blockW: 78, blockH: 48, state: 'idle', vy: 0, targetId: 's9' },

        { type: 'weaponPickup', x: 2020, y: 312, w: 28, h: 28, collected: false },
        { id: 'st4', type: 'spreadTurret', x: 2560, y: 300, w: 44, h: 50, hp: 3, fireInterval: 110, timer: 40, alive: true },
        { id: 'bd3', type: 'bomberDrone', x: 3450, y: 95, w: 44, h: 28, minX: 3200, maxX: 3750, vx: 2.5, dropInterval: 88, timer: 30, alive: true },

        { type: 'weaponPickup', x: 4260, y: 312, w: 28, h: 28, collected: false },
        { id: 's10', type: 'sentry', x: 4860, y: 304, w: 44, h: 46, minX: 4800, maxX: 4940, vx: 1.7, alive: true, shieldGate: { x: 4990, y: 230, w: 22, h: 120 } },
        { type: 'tapSwitch', x: 4585, y: 230, w: 56, h: 18, taps: 0, maxTaps: 3, targetId: 's10', done: false, label: 'LOCK 3' },
        { id: 'ct3', type: 'ceilingTurret', x: 5120, y: 40, w: 42, h: 34, fireInterval: 82, timer: 35, alive: true }
      ],
      traps: [
        { type: 'crusher', x: 2240, y: 55, startY: 55, w: 84, h: 55, triggerX: 2200, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "SANCTUM PRESS!" },
        { type: 'jumpTrap', x: 3320, y: 95, w: 220, h: 255, fired: false, boltY: 95, boltX: 0, active: false, taunt: "WALK UNDER THE EYE!" },
        { type: 'lyingDasher', y: 312, baseY: 312, dipY: 333, h: 15, w: 46, interval: 130, timer: 55, speed: 11.5, state: 'wait', x: 900, warnTimer: 0, dipped: false, taunt: "JUMP THE LYING LASER!" }
      ]
    }
  },

  // STAGE 6: GRAND FINALE — MULTI-BARRIER CITADEL & VILLAIN BOSS BATTLE! (6,000 px • 3 Save Beacons • 4 Boss Pylons + 10-HP Villain)
  {
    cyberName: "CH.1 FINALE: VEX CITADEL",
    cuteName: "CH.1 FINALE: NYX FORTRESS",
    tip: "Breach 3 Citadel barriers, then overload all 4 Villain Shield Pylons (3 taps each) & blast the 10-HP Boss!",
    isFinale: true,
    introDialogue: {
      cyber: [
        { speaker: "VEX-OVERLORD", icon: "🦹", text: "Welcome to the Apex Throne! Three blast barriers and 4 Shield Pylons protect my Core!" },
        { speaker: "MINI-BOT", icon: "🤖", text: "Overload all 4 Pylon Pads (3 taps each) while dodging Vex's spread cannons and ceiling bolts!" },
        { speaker: "SHINOBI-01", icon: "🥷", text: "Stay sharp—this is going to take everything we've learned!" }
      ],
      cute: [
        { speaker: "DUCHESS NYX", icon: "🦹‍♀️", text: "You'll never crack my 3 Royal Barriers AND my 4-Pylon Crystal Shield!" },
        { speaker: "STAR-PET", icon: "⭐", text: "Tap each of her 4 Star Pylons 3 times to drop her shield and free me!" },
        { speaker: "STAR-SPRITE", icon: "🐰", text: "Hold on Star-Pet! Here comes the final battle!" }
      ]
    },
    checkpointDialogue: {
      cyber: [{ speaker: "SHINOBI-01", icon: "🥷", text: "Outer barriers breached! Entering the Citadel Artillery Hall!" }],
      cute: [{ speaker: "STAR-SPRITE", icon: "🐰", text: "Outer gates down! Watch out for the cannon hall!" }]
    },
    checkpoint2Dialogue: {
      cyber: [{ speaker: "MINI-BOT", icon: "🤖", text: "Beacon 2 locked! One more barrier before Vex's Throne Arena!" }],
      cute: [{ speaker: "STAR-PET", icon: "⭐", text: "Star Flag 2 saved! Just one more barrier to the arena!" }]
    },
    checkpoint3Dialogue: {
      cyber: [{ speaker: "VEX-OVERLORD", icon: "🦹", text: "ENOUGH! Step into my Throne Arena—try surviving 4 Shield Pylons & my Omega Core!" }],
      cute: [{ speaker: "DUCHESS NYX", icon: "🦹‍♀️", text: "Hmph! Let's see you survive my 4 Crystal Pylons and Mega Volley!" }]
    },
    outroDialogue: {
      cyber: [
        { speaker: "VEX-OVERLORD", icon: "🦹", text: "IMPOSSIBLE!! My 4 Pylons... my Core... SHATTERED!! Retreating to Sector-X!" },
        { speaker: "MINI-BOT", icon: "🤖", text: "BEEP-BOOP!! I'm free!! You conquered the entire Citadel War!" },
        { speaker: "SHINOBI-01", icon: "🥷", text: "Chapter 1 Complete! (+600 🪙 Champion Reward)" }
      ],
      cute: [
        { speaker: "DUCHESS NYX", icon: "🦹‍♀️", text: "Aaaah! My Crystal Fortress crumbled! Just wait until Chapter 2!" },
        { speaker: "STAR-PET", icon: "⭐", text: "POP!! I'm free!! You're the greatest hero ever!" },
        { speaker: "STAR-SPRITE", icon: "🐰", text: "Chapter 1 Complete! (+600 🪙 Champion Reward)" }
      ]
    },
    level: {
      width: 6000, spawn: { x: 60, y: 300 },
      checkpoints: [
        { x: 1320, y: 290, w: 36, h: 60, reached: false },
        { x: 2720, y: 290, w: 36, h: 60, reached: false },
        { x: 4050, y: 290, w: 36, h: 60, reached: false }
      ],
      goal: { x: 5860, y: 274, w: 56, h: 76, isCage: true, lockedByBoss: true },
      platforms: [
        // Zone 1: Layered Barrier Gauntlet
        { x: 0,    y: 350, w: 640, h: 100, type: 'solid' },
        { x: 160,  y: 250, w: 140, h: 18,  type: 'solid' },
        { x: 720,  y: 350, w: 720, h: 100, type: 'solid' },
        { x: 850,  y: 245, w: 150, h: 18,  type: 'solid' },

        // Zone 2: Crossfire & Betrayal Corridor
        { x: 1520, y: 350, w: 280, h: 100, type: 'dontStop', stopTimer: 0 },
        { x: 1800, y: 350, w: 1020, h: 100, type: 'solid' },
        { x: 2900, y: 350, w: 110, h: 100, type: 'fall', triggered: false, vy: 0, shake: 0 },
        { x: 3010, y: 350, w: 1120, h: 100, type: 'solid' },
        { x: 3200, y: 248, w: 150, h: 18,  type: 'solid' },

        // Zone 3: EPIC BOSS ARENA (x = 4200 to 6000)
        { x: 4200, y: 350, w: 1800, h: 100, type: 'solid' },
        // 4 Elevated Pylon Platforms inside Boss Arena
        { x: 4320, y: 255, w: 140, h: 18,  type: 'solid' },
        { x: 4620, y: 225, w: 150, h: 18,  type: 'solid' },
        { x: 4940, y: 255, w: 140, h: 18,  type: 'solid' },
        { x: 5240, y: 225, w: 150, h: 18,  type: 'solid' }
      ],
      entities: [
        // Barrier 1 (3-Tap Overload)
        { id: 'b1', type: 'sentry', x: 430, y: 304, w: 44, h: 46, minX: 380, maxX: 490, vx: 1.5, alive: true, shieldGate: { x: 530, y: 220, w: 24, h: 130 } },
        { type: 'tapSwitch', x: 202, y: 232, w: 56, h: 18, taps: 0, maxTaps: 3, targetId: 'b1', done: false, label: 'BREACH 1' },

        // Barrier 2 (10T Weight-Plate Crusher)
        { id: 'b2', type: 'sentry', x: 1080, y: 304, w: 46, h: 46, minX: 1030, maxX: 1160, vx: 1.6, alive: true, shieldGate: { x: 1200, y: 220, w: 24, h: 130 } },
        { type: 'plateCrusher', plateX: 895, plateY: 233, plateW: 56, plateH: 12, blockX: 1075, blockY: 60, blockW: 78, blockH: 48, state: 'idle', vy: 0, targetId: 'b2' },

        // Zone 2 Crossfire: Spread Turret + Ceiling Turret + Barrier 3
        { type: 'weaponPickup', x: 1860, y: 312, w: 28, h: 28, collected: false },
        { id: 'st5', type: 'spreadTurret', x: 2380, y: 300, w: 44, h: 50, hp: 3, fireInterval: 105, timer: 45, alive: true },
        { id: 'ct4', type: 'ceilingTurret', x: 2560, y: 40, w: 42, h: 34, fireInterval: 80, timer: 30, alive: true },

        { id: 'b3', type: 'sentry', x: 3520, y: 304, w: 44, h: 46, minX: 3460, maxX: 3600, vx: 1.7, alive: true, shieldGate: { x: 3650, y: 220, w: 24, h: 130 } },
        { type: 'tapSwitch', x: 3245, y: 230, w: 56, h: 18, taps: 0, maxTaps: 3, targetId: 'b3', done: false, label: 'BREACH 3' },

        // BOSS ARENA: 4 Villain Shield Pylons (Each requires 3 Taps!) + Overhead Bomber Drone + Villain Boss
        { id: 'pylon1', type: 'pylon', x: 4370, y: 205, w: 38, h: 50, alive: true },
        { type: 'tapSwitch', x: 4361, y: 237, w: 56, h: 18, taps: 0, maxTaps: 3, targetId: 'pylon1', done: false, isBossPylon: true, label: 'PYLON 1/4' },

        { id: 'pylon2', type: 'pylon', x: 4675, y: 175, w: 38, h: 50, alive: true },
        { type: 'tapSwitch', x: 4666, y: 207, w: 56, h: 18, taps: 0, maxTaps: 3, targetId: 'pylon2', done: false, isBossPylon: true, label: 'PYLON 2/4' },

        { id: 'pylon3', type: 'pylon', x: 4990, y: 205, w: 38, h: 50, alive: true },
        { type: 'tapSwitch', x: 4981, y: 237, w: 56, h: 18, taps: 0, maxTaps: 3, targetId: 'pylon3', done: false, isBossPylon: true, label: 'PYLON 3/4' },

        { id: 'pylon4', type: 'pylon', x: 5295, y: 175, w: 38, h: 50, alive: true },
        { type: 'tapSwitch', x: 5286, y: 207, w: 56, h: 18, taps: 0, maxTaps: 3, targetId: 'pylon4', done: false, isBossPylon: true, label: 'PYLON 4/4' },

        // Arena Bomber Drone + Weapon Crates
        { id: 'bdBoss', type: 'bomberDrone', x: 4800, y: 85, w: 44, h: 28, minX: 4350, maxX: 5400, vx: 2.7, dropInterval: 95, timer: 45, alive: true },
        { type: 'weaponPickup', x: 4500, y: 312, w: 28, h: 28, collected: false },
        { type: 'weaponPickup', x: 5120, y: 312, w: 28, h: 28, collected: false },

        // THE VILLAIN BOSS (10 HP + Multi-Shot Volley!)
        {
          id: 'boss',
          type: 'boss',
          arenaStartX: 4180,
          x: 5620,
          y: 236,
          w: 78,
          h: 114,
          hp: 10,
          maxHp: 10,
          pylonsLeft: 4,
          fireTimer: 75,
          alive: true
        }
      ],
      traps: [
        { type: 'lyingDasher', y: 312, baseY: 312, dipY: 333, h: 15, w: 46, interval: 130, timer: 60, speed: 11.5, state: 'wait', x: 900, warnTimer: 0, dipped: false, taunt: "PURPLE LASER LIES! JUMP IT!" },
        { type: 'crusher', x: 4510, y: 55, startY: 55, w: 84, h: 55, triggerX: 4470, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "ARENA PRESS #1!" },
        { type: 'crusher', x: 5130, y: 55, startY: 55, w: 84, h: 55, triggerX: 5090, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "ARENA PRESS #2!" }
      ]
    }
  }
];
