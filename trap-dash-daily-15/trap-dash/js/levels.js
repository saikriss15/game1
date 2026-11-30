// --- 15-STAGE DAILY CHALLENGE MAP NODES & ESCALATING LEVELS ---
// Snake path across 3 rows (5 nodes per row) for all 15 stages

const MAP_NODES = [
  // Row 1 (Bottom: Left -> Right)
  { x: 95,  y: 350, cyberName: "SEC-01", cuteName: "SUGAR 1" },
  { x: 245, y: 340, cyberName: "SEC-02", cuteName: "DUCK BAY" },
  { x: 395, y: 350, cyberName: "SEC-03", cuteName: "PRESS 3" },
  { x: 545, y: 340, cyberName: "SEC-04", cuteName: "BUBBLE 4" },
  { x: 695, y: 345, cyberName: "SEC-05", cuteName: "SKY DROP" },
  // Row 2 (Middle: Right -> Left)
  { x: 695, y: 225, cyberName: "SEC-06", cuteName: "CHASE 6" },
  { x: 545, y: 215, cyberName: "SEC-07", cuteName: "CLOUD 7" },
  { x: 395, y: 225, cyberName: "SEC-08", cuteName: "SLIDE 8" },
  { x: 245, y: 215, cyberName: "SEC-09", cuteName: "RUNAWAY" },
  { x: 95,  y: 225, cyberName: "SEC-10", cuteName: "GAUNTLET" },
  // Row 3 (Top: Left -> Right)
  { x: 95,  y: 110, cyberName: "SEC-11", cuteName: "MINES 11" },
  { x: 245, y: 100, cyberName: "SEC-12", cuteName: "CRUSH 12" },
  { x: 395, y: 110, cyberName: "SEC-13", cuteName: "PUSHER 13" },
  { x: 545, y: 100, cyberName: "SEC-14", cuteName: "SPRINT 14" },
  { x: 700, y: 105, cyberName: "OMEGA 15", cuteName: "STAR PEAK" }
];

const LEVELS = [
  // STAGE 01: Warm-Up (Collapsing Floor + Spring)
  {
    spawn: { x: 50, y: 300 },
    goal: { x: 710, y: 282, w: 46, h: 68 },
    platforms: [
      { x: 0, y: 350, w: 230, h: 100, type: 'solid' },
      { x: 230, y: 350, w: 120, h: 100, type: 'fall', triggered: false, vy: 0, shake: 0 },
      { x: 350, y: 350, w: 450, h: 100, type: 'solid' }
    ],
    traps: [
      { type: 'spring', x: 620, y: 334, w: 50, h: 16, anim: 0, taunt: "HYDRAULIC LAUNCH! JUMP OVER IT!" }
    ]
  },

  // STAGE 02: Bend Down / Duck Intro (Head-Height Horizontal Dashers!)
  {
    spawn: { x: 45, y: 300 },
    goal: { x: 715, y: 282, w: 46, h: 68 },
    platforms: [
      { x: 0, y: 350, w: 800, h: 100, type: 'solid' }
    ],
    traps: [
      { type: 'dasher', y: 312, h: 16, w: 46, interval: 115, timer: 40, speed: 10.5, state: 'wait', x: 840, warnTimer: 0, taunt: "HOLD DOWN / DUCK TO DODGE!" }
    ]
  },

  // STAGE 03: Overhead Hydraulic / Cake Crushers
  {
    spawn: { x: 45, y: 300 },
    goal: { x: 715, y: 282, w: 46, h: 68 },
    platforms: [
      { x: 0, y: 350, w: 800, h: 100, type: 'solid' }
    ],
    traps: [
      { type: 'crusher', x: 245, y: 55, startY: 55, w: 90, h: 55, triggerX: 205, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "BAIT THE SLAM, THEN SPRINT!" },
      { type: 'crusher', x: 485, y: 55, startY: 55, w: 95, h: 55, triggerX: 445, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "GOOD! NOW BAIT THE SECOND PRESS!" }
    ]
  },

  // STAGE 04: Mid-Air Bursting Bubbles / Plasma Mines
  {
    spawn: { x: 45, y: 300 },
    goal: { x: 715, y: 282, w: 46, h: 68 },
    platforms: [
      { x: 0, y: 350, w: 210, h: 100, type: 'solid' },
      { x: 280, y: 350, w: 190, h: 100, type: 'solid' },
      { x: 540, y: 350, w: 260, h: 100, type: 'solid' }
    ],
    traps: [
      { type: 'bubble', x: 245, y: 255, baseY: 255, r: 22, range: 52, speed: 0.045, burstTimer: 0, taunt: "OVERLOAD BLAST! WATCH THE ARC!" },
      { type: 'bubble', x: 505, y: 245, baseY: 245, r: 24, range: 62, speed: 0.058, burstTimer: 0, taunt: "DETONATED! TIME YOUR LEAP!" }
    ]
  },

  // STAGE 05: Aerial Down-Pusher Intro (Dashes down to push you into pits!)
  {
    spawn: { x: 45, y: 300 },
    goal: { x: 715, y: 282, w: 46, h: 68 },
    platforms: [
      { x: 0, y: 350, w: 240, h: 100, type: 'solid' },
      { x: 330, y: 350, w: 180, h: 100, type: 'solid' },
      { x: 600, y: 350, w: 200, h: 100, type: 'solid' }
    ],
    traps: [
      { type: 'downPusher', x: 260, y: 85, startY: 85, w: 54, h: 36, triggerX: 215, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "SLAMMED DOWN! BAIT THE AIR PUSHER!" },
      { type: 'downPusher', x: 530, y: 85, startY: 85, w: 54, h: 36, triggerX: 485, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "PUSHED INTO THE PIT! TIMING!" }
    ]
  },

  // STAGE 06: Something Chasing You! (Chaser Wall + Collapsing Bridge)
  {
    spawn: { x: 110, y: 300 },
    goal: { x: 720, y: 282, w: 46, h: 68 },
    chaser: { active: true, x: -70, speed: 1.95 },
    platforms: [
      { x: 0, y: 350, w: 290, h: 100, type: 'solid' },
      { x: 290, y: 350, w: 110, h: 100, type: 'fall', triggered: false, vy: 0, shake: 0 },
      { x: 400, y: 350, w: 400, h: 100, type: 'solid' }
    ],
    traps: [
      { type: 'spring', x: 615, y: 334, w: 48, h: 16, anim: 0, taunt: "DON'T HIT THE SPRING WHILE CHASED!" }
    ]
  },

  // STAGE 07: Cloaked Mid-Air Barriers + Dasher
  {
    spawn: { x: 45, y: 300 },
    goal: { x: 715, y: 282, w: 46, h: 68 },
    platforms: [
      { x: 0, y: 350, w: 230, h: 100, type: 'solid' },
      { x: 325, y: 350, w: 155, h: 100, type: 'solid' },
      { x: 575, y: 350, w: 225, h: 100, type: 'solid' }
    ],
    traps: [
      { type: 'hiddenBlock', x: 256, y: 235, w: 40, h: 28, revealed: false, taunt: "CLOAKED BARRIER! JUMP EARLIER!" },
      { type: 'hiddenBlock', x: 506, y: 230, w: 40, h: 28, revealed: false, taunt: "AMBUSHED AGAIN!" },
      { type: 'dasher', y: 312, h: 16, w: 46, interval: 130, timer: 60, speed: 11, state: 'wait', x: 840, warnTimer: 0, taunt: "DUCK RIGHT AFTER LANDING!" }
    ]
  },

  // STAGE 08: Duck & Chase! (Chaser + Head-Height Dashers)
  {
    spawn: { x: 110, y: 300 },
    goal: { x: 720, y: 282, w: 46, h: 68 },
    chaser: { active: true, x: -80, speed: 1.8 },
    platforms: [
      { x: 0, y: 350, w: 800, h: 100, type: 'solid' }
    ],
    traps: [
      { type: 'dasher', y: 312, h: 16, w: 48, interval: 95, timer: 30, speed: 12, state: 'wait', x: 840, warnTimer: 0, taunt: "CROUCH-WALK TO KEEP MOVING!" }
    ]
  },

  // STAGE 09: Runaway Portal + Crusher + Dasher
  {
    spawn: { x: 50, y: 300 },
    goal: { x: 690, y: 282, w: 46, h: 68, runaway: true, fled: false, targetX: 105 },
    platforms: [
      { x: 0, y: 350, w: 800, h: 100, type: 'solid' },
      { x: 350, y: 272, w: 92, h: 18, type: 'solid' }
    ],
    traps: [
      { type: 'crusher', x: 350, y: 45, startY: 45, w: 92, h: 45, triggerX: 325, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "CRUSHED ON THE CHASE!" },
      { type: 'dasher', y: 312, h: 16, w: 46, interval: 125, timer: 55, speed: 11.5, state: 'wait', x: 840, warnTimer: 0, taunt: "WATCH THE LOW BEAM!" }
    ]
  },

  // STAGE 10: The Gauntlet (Fall + DownPusher + Spring)
  {
    spawn: { x: 40, y: 300 },
    goal: { x: 720, y: 282, w: 46, h: 68 },
    platforms: [
      { x: 0, y: 350, w: 185, h: 100, type: 'solid' },
      { x: 185, y: 350, w: 95, h: 100, type: 'fall', triggered: false, vy: 0, shake: 0 },
      { x: 280, y: 350, w: 150, h: 100, type: 'solid' },
      { x: 515, y: 350, w: 285, h: 100, type: 'solid' }
    ],
    traps: [
      { type: 'downPusher', x: 445, y: 80, startY: 80, w: 54, h: 36, triggerX: 405, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "PUSHED OFF THE JUMP!" },
      { type: 'spring', x: 635, y: 334, w: 48, h: 16, anim: 0, taunt: "SO CLOSE! LEAP THE SPRING!" }
    ]
  },

  // STAGE 11: Minefield Sprint (Chaser + Bubbles)
  {
    spawn: { x: 105, y: 300 },
    goal: { x: 725, y: 282, w: 46, h: 68 },
    chaser: { active: true, x: -75, speed: 2.0 },
    platforms: [
      { x: 0, y: 350, w: 260, h: 100, type: 'solid' },
      { x: 335, y: 350, w: 170, h: 100, type: 'solid' },
      { x: 580, y: 350, w: 220, h: 100, type: 'solid' }
    ],
    traps: [
      { type: 'bubble', x: 298, y: 250, baseY: 250, r: 21, range: 52, speed: 0.055, burstTimer: 0, taunt: "KEEP MOVING! TIME THE MINE!" },
      { type: 'bubble', x: 542, y: 245, baseY: 245, r: 22, range: 55, speed: 0.065, burstTimer: 0, taunt: "BLASTED UNDER PRESSURE!" }
    ]
  },

  // STAGE 12: Crusher Corridor (Triple Crushers + Dasher)
  {
    spawn: { x: 40, y: 300 },
    goal: { x: 725, y: 282, w: 46, h: 68 },
    platforms: [
      { x: 0, y: 350, w: 800, h: 100, type: 'solid' }
    ],
    traps: [
      { type: 'crusher', x: 180, y: 55, startY: 55, w: 80, h: 55, triggerX: 145, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "PRESS #1 GOT YOU!" },
      { type: 'crusher', x: 365, y: 55, startY: 55, w: 80, h: 55, triggerX: 330, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "PRESS #2 GOT YOU!" },
      { type: 'crusher', x: 550, y: 55, startY: 55, w: 80, h: 55, triggerX: 515, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "PRESS #3 GOT YOU!" },
      { type: 'dasher', y: 312, h: 16, w: 46, interval: 110, timer: 50, speed: 12, state: 'wait', x: 840, warnTimer: 0, taunt: "DUCK BETWEEN CRUSHERS!" }
    ]
  },

  // STAGE 13: Gravity Betrayal (Double DownPushers + Collapsing Floor)
  {
    spawn: { x: 40, y: 300 },
    goal: { x: 725, y: 282, w: 46, h: 68 },
    platforms: [
      { x: 0, y: 350, w: 190, h: 100, type: 'solid' },
      { x: 190, y: 350, w: 95, h: 100, type: 'fall', triggered: false, vy: 0, shake: 0 },
      { x: 285, y: 350, w: 160, h: 100, type: 'solid' },
      { x: 530, y: 350, w: 270, h: 100, type: 'solid' }
    ],
    traps: [
      { type: 'downPusher', x: 210, y: 80, startY: 80, w: 54, h: 36, triggerX: 165, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "SLAMMED ON THE BRIDGE!" },
      { type: 'downPusher', x: 460, y: 80, startY: 80, w: 54, h: 36, triggerX: 420, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "PUSHED MID-JUMP!" },
      { type: 'dasher', y: 312, h: 16, w: 46, interval: 105, timer: 35, speed: 12.5, state: 'wait', x: 840, warnTimer: 0, taunt: "DUCK THE LASER DRONE!" }
    ]
  },

  // STAGE 14: Escape Velocity (Fast Chaser + Crusher + Dasher + Fall)
  {
    spawn: { x: 110, y: 300 },
    goal: { x: 725, y: 282, w: 46, h: 68 },
    chaser: { active: true, x: -75, speed: 2.15 },
    platforms: [
      { x: 0, y: 350, w: 260, h: 100, type: 'solid' },
      { x: 260, y: 350, w: 100, h: 100, type: 'fall', triggered: false, vy: 0, shake: 0 },
      { x: 360, y: 350, w: 440, h: 100, type: 'solid' }
    ],
    traps: [
      { type: 'crusher', x: 470, y: 55, startY: 55, w: 85, h: 55, triggerX: 425, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "FAST BAIT! IT'S CATCHING UP!" },
      { type: 'dasher', y: 312, h: 16, w: 48, interval: 90, timer: 25, speed: 13, state: 'wait', x: 840, warnTimer: 0, taunt: "DUCK AND RUN!" }
    ]
  },

  // STAGE 15: DAILY NIGHTMARE FINALE (All Mechanics Combined!)
  {
    spawn: { x: 105, y: 300 },
    goal: { x: 725, y: 282, w: 46, h: 68 },
    chaser: { active: true, x: -80, speed: 2.2 },
    platforms: [
      { x: 0, y: 350, w: 210, h: 100, type: 'solid' },
      { x: 210, y: 350, w: 95, h: 100, type: 'fall', triggered: false, vy: 0, shake: 0 },
      { x: 305, y: 350, w: 155, h: 100, type: 'solid' },
      { x: 540, y: 350, w: 260, h: 100, type: 'solid' }
    ],
    traps: [
      { type: 'bubble', x: 498, y: 248, baseY: 248, r: 21, range: 52, speed: 0.06, burstTimer: 0, taunt: "FINAL MINE! DON'T BLINK!" },
      { type: 'downPusher', x: 355, y: 80, startY: 80, w: 54, h: 36, triggerX: 315, state: 'idle', vy: 0, waitTimer: 0, cooldown: 0, taunt: "DODGE THE SKY PUSHER!" },
      { type: 'dasher', y: 312, h: 16, w: 48, interval: 95, timer: 30, speed: 13.5, state: 'wait', x: 840, warnTimer: 0, taunt: "DUCK AT THE FINISH LINE!" }
    ]
  }
];
