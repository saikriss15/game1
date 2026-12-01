// --- PROCEDURAL SOUND ENGINE, HOME & GAMEPLAY SYNTH BGM + MOBILE HAPTICS ---
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let actx = null;
let bgmTimer = null;
let bgmStep = 0;

function ensureAudio() {
  if (!actx) actx = new AudioCtx();
  if (actx.state === 'suspended') actx.resume();
}

function playTone(freq, type, duration, slideTo = null, vol = 0.13) {
  if (typeof profile !== 'undefined' && !profile.bgmOn) return;
  try {
    ensureAudio();
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, actx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, actx.currentTime + duration);
    gain.gain.setValueAtTime(vol, actx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + duration);
    osc.connect(gain);
    gain.connect(actx.destination);
    osc.start();
    osc.stop(actx.currentTime + duration);
  } catch (e) {}
}

function vibrate(pattern) {
  try {
    if (typeof profile !== 'undefined' && !profile.hapticsOn) return;
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch (e) {}
}

function startBGM() {
  if (bgmTimer) return;
  // Gameplay loops (energetic)
  const cyberBass = [110, 110, 130.8, 110, 146.8, 130.8, 98, 110];
  const cuteMelody = [523.2, 659.2, 783.9, 659.2, 587.3, 698.4, 880, 783.9];

  // Home screen theme loops (atmospheric synthwave arpeggio vs. cute music-box chime)
  const homeCyberArp = [110, 164.8, 196, 246.9, 220, 196, 164.8, 130.8];
  const homeCuteBox  = [523.2, 659.2, 783.9, 1046.5, 987.8, 783.9, 659.2, 587.3];

  bgmTimer = setInterval(() => {
    if (typeof profile !== 'undefined' && !profile.bgmOn) return;
    const mode = typeof gameMode !== 'undefined' ? gameMode : 'home';
    if (mode === 'paused') return;
    const isCyber = (typeof theme !== 'undefined' && theme === 'cyber');

    if (mode === 'home' || mode === 'ready' || mode === 'dialogue') {
      const note = isCyber ? homeCyberArp[bgmStep % homeCyberArp.length] : homeCuteBox[bgmStep % homeCuteBox.length];
      playTone(note, isCyber ? 'triangle' : 'sine', 0.28, null, isCyber ? 0.032 : 0.036);
    } else if (mode === 'playing') {
      const note = isCyber ? cyberBass[bgmStep % cyberBass.length] : cuteMelody[bgmStep % cuteMelody.length];
      playTone(note, isCyber ? 'sawtooth' : 'triangle', 0.16, null, isCyber ? 0.034 : 0.04);
    }
    bgmStep++;
  }, 240);
}

// Auto-unlock Web Audio on first user touch/click/key anywhere (including Home screen!)
['pointerdown', 'touchstart', 'keydown'].forEach(evt => {
  window.addEventListener(evt, () => {
    if (typeof profile !== 'undefined' && profile.bgmOn) {
      ensureAudio();
      startBGM();
    }
  }, { once: false, passive: true });
});

const sfx = {
  start: () => {
    startBGM();
    playTone(392, 'triangle', 0.1, 523, 0.14);
    setTimeout(() => playTone(523, 'triangle', 0.18, 784, 0.14), 80);
  },
  coin: () => {
    playTone(880, 'sine', 0.08, 1320, 0.12);
    setTimeout(() => playTone(1320, 'sine', 0.14, 1760, 0.12), 70);
  },
  checkpoint: () => {
    vibrate([25, 30, 40]);
    playTone(523, 'triangle', 0.12, 659, 0.15);
    setTimeout(() => playTone(659, 'triangle', 0.18, 1046, 0.16), 90);
  },
  shield: () => {
    vibrate([40, 20, 60]);
    playTone(320, 'sine', 0.15, 760, 0.18);
    setTimeout(() => playTone(620, 'triangle', 0.18, 220, 0.14), 80);
  },
  blip: () => playTone(460 + Math.random() * 140, 'triangle', 0.04, null, 0.05),
  jump: () => (typeof theme !== 'undefined' && theme === 'cyber')
    ? playTone(210, 'sawtooth', 0.15, 620, 0.1)
    : playTone(430, 'sine', 0.16, 820),
  duck: () => playTone(280, 'triangle', 0.08, 160, 0.08),
  dash: () => playTone(640, 'sawtooth', 0.22, 180, 0.14),
  glitch: () => {
    vibrate(35);
    playTone(900, 'square', 0.06, 220, 0.14);
    setTimeout(() => playTone(320, 'sawtooth', 0.09, 780, 0.12), 55);
  },
  fakeout: () => playTone(720, 'triangle', 0.15, 290, 0.16),
  heavy: () => playTone(110, 'sawtooth', 0.24, 55, 0.16),
  spring: () => {
    vibrate(45);
    playTone(150, 'triangle', 0.42, 1080, 0.24);
  },
  burst: () => {
    vibrate([65, 30, 65]);
    playTone(140, 'sawtooth', 0.32, 35, 0.22);
  },
  crush: () => {
    vibrate(110);
    playTone(85, 'square', 0.28, 30, 0.24);
  },
  bonk: () => {
    vibrate(30);
    playTone(310, 'square', 0.13, 105, 0.18);
  },
  portal: () => {
    vibrate([30, 20, 60]);
    playTone(330, 'sine', 0.22, 660, 0.16);
    setTimeout(() => playTone(523, 'triangle', 0.28, 1046, 0.17), 90);
    setTimeout(() => playTone(784, 'sine', 0.35, 1568, 0.16), 200);
  },
  celebrate: () => {
    playTone(523, 'triangle', 0.12);
    setTimeout(() => playTone(659, 'triangle', 0.12), 100);
    setTimeout(() => playTone(784, 'triangle', 0.22), 200);
  },
  travel: () => {
    if (typeof theme !== 'undefined' && theme === 'cyber') {
      playTone(160, 'sawtooth', 0.65, 540, 0.09);
    } else {
      playTone(523, 'sine', 0.18, 659, 0.1);
      setTimeout(() => playTone(659, 'sine', 0.24, 784, 0.1), 180);
    }
  },
  arrive: () => {
    playTone(587, 'triangle', 0.14, 880, 0.14);
    setTimeout(() => playTone(880, 'triangle', 0.28, 1174, 0.15), 110);
  }
};
