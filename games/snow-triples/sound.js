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

  // Three independent buses, unlocked by a real gesture. Decode each bed once.
  let fxVolume=.65, active=false, inBackground=false;
  const beds=[{url:'waltz.mp3',volume:.3},{url:'winter.mp3',volume:.28}];
  function fade(node,value) {
    if(!node||!ctx)return;
    const gain=node.gain,now=ctx.currentTime;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(value,now,.055);
  }
  function balance(){
    fade(bus,fxVolume);
    for(const bed of beds){
      const on=active&&!inBackground&&enabled&&bed.volume>0;
      if(on&&ctx&&!bed.started){
        bed.started=true;
        const start=buffer=>{
          const src=ctx.createBufferSource();
          src.buffer=buffer;src.loop=true;
          bed.gain=ctx.createGain();bed.gain.gain.value=0;
          src.connect(bed.gain).connect(output);src.start();bed.source=src;
          balance();
        };
        if(location.protocol==='file:'&&!bed.url.startsWith('data:')){
          const media=bed.media=new Audio(bed.url);
          media.loop=true;media.volume=bed.volume;
        }else fetch(bed.url).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()})
          .then(buf=>ctx.decodeAudioData(buf)).then(start).catch(()=>{bed.started=false});
      }
      if(bed.media){
        bed.media.volume=bed.volume;
        if(!on)bed.media.pause();
        else if(bed.media.paused)bed.media.play().catch(()=>{});
      }
      fade(bed.gain,on?bed.volume:0);
    }
  }
  function mix(on, music, forest, fx, suspended){
    inBackground=suspended;
    fxVolume=fx;
    beds[0].volume=music;
    beds[1].volume=forest;
    if(!on||suspended){
      if(enabled)mute();
      balance();return;
    }
    enabled=true;
    if(ready())active=true;
    balance();
  }
  function snowdust(t, hz, duration, level){
    const len=Math.floor(ctx.sampleRate*duration),grain=ctx.createBuffer(1,len,ctx.sampleRate);
    const data=grain.getChannelData(0);
    for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/len,2)*Math.min(1,i/300);
    const src=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),amp=ctx.createGain();
    src.buffer=grain;bp.type='bandpass';bp.frequency.value=hz;bp.Q.value=.76;
    bp.frequency.exponentialRampToValueAtTime(hz*.38,t+duration);amp.gain.value=level;
    src.connect(bp).connect(amp).connect(bus);src.start(t);
  }
  function chirp(t,a,b,d){
    const src=ctx.createOscillator(),gain=ctx.createGain();
    src.frequency.setValueAtTime(a,t);src.frequency.exponentialRampToValueAtTime(b,t+d);
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.052,t+.016);
    gain.gain.exponentialRampToValueAtTime(.0001,t+d);
    src.connect(gain).connect(bus);src.start(t);src.stop(t+d+.02);
  }

  function play(name, k = 0) {
    if (!ready()) return;
    const t = ctx.currentTime + 0.009;
    const n = Math.max(0, k | 0);
    const run = (pitches, step, start = 0) => pitches.forEach((p, i) =>
      note(t + start + step * i, p, 0.115, 1.05));
    switch (name) {
      case 'turn':
        snowdust(t,2800,.11,.08); note(t,[67,69,71,74][n%4],.069,.32);
        break;
      case 'dranik':
        snowdust(t,3200,.24,.055);
        run([62,69,74+n%2*2],.067);
        if(n>1)bells(t+.19);break;
      case 'pryanik':
        [71,74,78,83].forEach((p,i)=>note(t+i*.064,p,.08,.77));
        bells(t+.132);break;
      case 'fir':
        snowdust(t,4400,.57,.17);snowdust(t+.12,2300,.33,.13);bells(t+.19);
        break;
      case 'wish':
        [74,78,81,86,90,93].forEach((p,i)=>note(t+i*.09,p-(n%2?5:0),.061,.96));break;
      case 'hero':{
        const root=[185,147,556,466,622,233,311,208][n%8];
        chirp(t,root,root*1.52,.17);chirp(t+.124,root*1.33,root*(n%2?1.95:.86),.25);
        break;
      }
      case 'scene':
        snowdust(t,2800,.39,.09);run([74,81,86],.082);break;
      case 'hint':
        note(t,81,.08,.61);note(t+.16,85,.09,.59);break;
      case 'menu':
        chirp(t,380,550,.095);break;
      case 'queue':
        note(t,67,.059,.61);note(t+.13,74,.069,.76);break;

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

  window.Chimes = Object.freeze({ set, play, mute, mix });
})();
