(() => {
  'use strict';
  let enabled = false, ctx, bus, output;
  const activation = window.navigator && window.navigator.userActivation;
  let touched = false;
  if (!activation) {
    const events = ['keydown', 'pointerup', 'mousedown', 'touchend', 'click'];
    const mark = e => {
      if (!e.isTrusted) return;
      touched = true;
      events.forEach(n => window.removeEventListener(n, mark, true));
    };
    events.forEach(n => window.addEventListener(n, mark, true));
  }

  function ready() {
    if (!enabled || !(activation ? activation.hasBeenActive || activation.isActive : touched)) return false;
    try {
      if (!ctx || ctx.state === 'closed') {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return false;
        ctx = new Audio();
        output = ctx.createDynamicsCompressor();
        output.threshold.value = -16;
        output.knee.value = 9;
        output.ratio.value = 4;
        output.attack.value = 0.003;
        output.release.value = 0.18;
        output.connect(ctx.destination);
        bus = null;
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      if (!bus) {
        bus = ctx.createGain();
        bus.connect(output);
        const delay = ctx.createDelay(0.2), echo = ctx.createGain();
        delay.delayTime.value = 0.098;
        echo.gain.value = 0.115;
        bus.connect(delay).connect(echo).connect(output);
      }
      return true;
    } catch (_) { return false; }
  }

  function mute() {
    enabled = false;
    if (!bus) return;
    const old = bus;
    bus = null;
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.008);
    window.setTimeout(() => old.disconnect(), 90);
  }

  function set(on) {
    if (!on) return mute();
    enabled = true;
    ready();
  }

  // A slow fundamental and much shorter, slightly inharmonic bell partials.
  function ring(t, hz, level, length, attack = 0.007) {
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.frequency.value = hz;
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(level, t + attack);
    amp.gain.exponentialRampToValueAtTime(level * 0.18, t + length * 0.34);
    amp.gain.exponentialRampToValueAtTime(0.00001, t + length);
    osc.connect(amp).connect(bus);
    osc.start(t);
    osc.stop(t + length + 0.004);
  }

  function note(t, pitch, volume = 0.135, length = 0.85) {
    const f = 440 * 2 ** ((pitch - 69) / 12);
    ring(t, f, volume, length);
    ring(t, f * 2.002, volume * 0.19, length * 0.54);
    ring(t, f * 2.751, volume * 0.085, length * 0.26, 0.004);
  }

  function bells(t) {
    [1583, 2127, 2331, 2953].forEach((f, i) => {
      ring(t + i * 0.004, f, 0.011 - i * 0.0014, 0.19);
      ring(t + 0.069 + i * 0.003, f * 1.046, 0.005, 0.24);
    });
  }

  function play(name, k = 0) {
    if (!ready()) return;
    const t = ctx.currentTime + 0.009;
    const n = Math.max(0, k | 0);
    const run = (pitches, step, start = 0) => pitches.forEach((p, i) =>
      note(t + start + step * i, p, 0.115, 1.05));
    switch (name) {
      case 'tap':
        note(t, [69, 74, 78][Math.min(n, 2)], 0.11, 0.52);
        break;
      case 'pop':
        note(t, [74, 76, 78, 81, 83, 86][Math.min(n, 5)], 0.125, 0.72);
        if (n >= 2) bells(t);
        break;
      case 'miss':
        ring(t, 293.66, 0.084, 0.29, 0.018);
        ring(t + 0.087, 220, 0.088, 0.39, 0.02);
        break;
      case 'stage':
        run([66, 69, 74, 81], 0.093);
        bells(t + 0.265);
        break;
      case 'win':
        run([62, 69, 74, 78, 76], 0.102);
        run([67, 71, 76, 79], 0.102, 0.61);
        run([69, 73, 76, 81], 0.087, 1.11);
        run([62, 69, 78, 86], 0.055, 1.575);
        [0, 0.61, 1.11, 1.74].forEach(d => bells(t + d));
        break;
      case 'end':
        run([76, 69, 66, 62], 0.16);
        note(t + 0.48, 74, 0.064, 1.27);
        break;
    }
  }

  window.Chimes = Object.freeze({ set, play, mute });
})();
