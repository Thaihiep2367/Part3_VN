export function createAudioFX() {
  let enabled = true;
  let ctx = null;

  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur = 0.1, type = 'triangle', vol = 0.12, delay = 0) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  return {
    get enabled() {
      return enabled;
    },
    setEnabled(val) {
      enabled = Boolean(val);
      return enabled;
    },
    tone,
    step() {
      tone(150 + Math.random() * 40, 0.045, 'sine', 0.05);
    },
    jump() {
      tone(280, 0.08, 'sine', 0.1);
      tone(420, 0.12, 'triangle', 0.1, 0.05);
    },
    plant() {
      tone(330, 0.08, 'triangle', 0.12);
      tone(440, 0.1, 'triangle', 0.12, 0.06);
    },
    harvest() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.12, 'triangle', 0.13, i * 0.055));
    },
    hit() {
      tone(180, 0.12, 'sawtooth', 0.16);
      tone(520, 0.16, 'square', 0.12, 0.04);
    },
    error() {
      tone(190, 0.14, 'sawtooth', 0.13);
      tone(145, 0.18, 'sawtooth', 0.13, 0.1);
    },
    dodge() {
      tone(340, 0.055, 'sine', 0.09);
      tone(520, 0.075, 'triangle', 0.08, 0.035);
    },
    arrow() {
      tone(780, 0.045, 'triangle', 0.09);
      tone(440, 0.06, 'triangle', 0.07, 0.025);
    },
    artifact() {
      [392, 523, 659].forEach((f, i) => tone(f, 0.13, 'triangle', 0.11, i * 0.045));
    },
    frost() {
      [880, 1174, 1568].forEach((f, i) => tone(f, 0.11, 'sine', 0.1, i * 0.035));
    },
    shieldBlock() {
      tone(260, 0.08, 'square', 0.1);
      tone(620, 0.11, 'triangle', 0.1, 0.03);
    },
    explode() {
      tone(110, 0.24, 'sawtooth', 0.16);
      tone(85, 0.28, 'triangle', 0.15, 0.04);
      tone(55, 0.3, 'sawtooth', 0.13, 0.08);
    },
    roar() {
      tone(140, 0.16, 'sawtooth', 0.15);
      tone(95, 0.22, 'sawtooth', 0.16, 0.09);
      tone(70, 0.28, 'sawtooth', 0.14, 0.18);
    },
    speakWord(word) {
      if (!enabled || !word || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(word);
        u.lang = 'en-US';
        u.rate = 0.95;
        window.speechSynthesis.speak(u);
      } catch (_) {}
    },
    dispose() {
      if (ctx && typeof ctx.close === 'function') {
        ctx.close().catch(() => {});
        ctx = null;
      }
    }
  };
}
