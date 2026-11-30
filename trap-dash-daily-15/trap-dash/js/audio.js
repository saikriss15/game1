// --- PROCEDURAL SOUND ENGINE ---
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let actx = null;

function playTone(freq, type, duration, slideTo = null, vol = 0.13) {
  try {
    if (!actx) actx = new AudioCtx();
    if (actx.state === 'suspended') actx.resume();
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

const sfx = {
  jump: () => (typeof theme !== 'undefined' && theme === 'cyber')
    ? playTone(210, 'sawtooth', 0.15, 620, 0.1)
    : playTone(430, 'sine', 0.16, 820),
  duck: () => playTone(280, 'triangle', 0.08, 160, 0.08),
  dash: () => playTone(640, 'sawtooth', 0.22, 180, 0.14),
  spring: () => playTone(150, 'triangle', 0.42, 1080, 0.24),
  burst: () => playTone(140, 'sawtooth', 0.32, 35, 0.22),
  crush: () => playTone(85, 'square', 0.28, 30, 0.24),
  bonk: () => playTone(310, 'square', 0.13, 105, 0.18),
  portal: () => {
    playTone(440, 'sine', 0.15, 660, 0.16);
    setTimeout(() => playTone(660, 'sine', 0.22, 990, 0.16), 90);
  },
  travel: () => {
    if (typeof theme !== 'undefined' && theme === 'cyber') {
      playTone(180, 'sawtooth', 0.5, 520, 0.08);
    } else {
      playTone(523, 'sine', 0.15, 659, 0.1);
      setTimeout(() => playTone(659, 'sine', 0.2, 784, 0.1), 160);
    }
  },
  arrive: () => {
    playTone(587, 'triangle', 0.12, 880, 0.14);
    setTimeout(() => playTone(880, 'triangle', 0.24, 1174, 0.14), 100);
  }
};
