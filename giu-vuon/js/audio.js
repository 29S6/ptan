(function () {
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master = null, musicBus = null, sfxBus = null, noiseBuf = null;
  var musicOn = true, sfxOn = true, current = null, pending = null;
  var timer = null, nextTime = 0, step = 0, lastSfx = {};

  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function midi(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function makeNoise() {
    if (!noiseBuf) {
      var n = Math.floor(ctx.sampleRate * 0.3);
      noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    return noiseBuf;
  }
  function tone(type, f0, f1, t, dur, vol, bus) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(1, f0), t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus || sfxBus);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function noiseHit(t, dur, vol, type, freq, bus) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = makeNoise();
    f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(Math.max(0.0002, vol), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus || sfxBus);
    s.start(t); s.stop(t + dur + 0.02);
  }
  function note(m, t, dur, type, vol, ring) {
    tone(type, midi(m), midi(m), t, dur * ring, vol, musicBus);
  }
  function kick(t) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g); g.connect(musicBus);
    o.start(t); o.stop(t + 0.18);
  }
  function snare(t) {
    noiseHit(t, 0.12, 0.16, 'highpass', 1500, musicBus);
    tone('triangle', 190, 120, t, 0.07, 0.08, musicBus);
  }
  function hat(t) { noiseHit(t, 0.04, 0.05, 'highpass', 7000, musicBus); }

  var PENT = [60, 62, 65, 67, 69, 72, 74, 77, 79, 81],
      PENT_LOW = [36, 38, 41, 43, 45, 48, 50, 53, 55, 57],
      MIN = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79],
      MIN_LOW = [45, 48, 50, 52, 55, 57, 60, 62, 64, 67],
      BOSS = [60, 61, 65, 67, 70, 72, 73, 77, 79, 82],
      BOSS_LOW = [36, 37, 41, 43, 46, 48, 49, 53, 55, 58];

  var TRACKS = {
    menu: {
      bpm: 78, scale: PENT, bassScale: PENT_LOW, perc: "k..h..h.k..h..h.",
      lead: [
        "5...4...3...2...", "3.......0.......", "..2.3...4...5...", "4.......3.......",
        "5...6...5...4...", "3...2...0.......", "..2.4...3.2.0...", "0...............",
        "5.6.7...8...7...", "6...5...4.......", "5.4.3...2...3...", "4.......2.......",
        "5...7...8...9...", "8...7...5.......", "..4.3...2.0.....", "0..............."],
      bass: [
        "0.......0.......", "2.......2.......", "3.......3.......", "0.......0.......",
        "2.......2.......", "3.......3.......", "2.......3.......", "0.......0.......",
        "2.......2.......", "0.......0.......", "3.......2.......", "0.......0.......",
        "2.......2.......", "3.......3.......", "2.......0.......", "0.......0......."]
    },
    day: {
      bpm: 126, scale: PENT, bassScale: PENT_LOW, perc: "k.h.s.h.k.h.s.hh",
      lead: [
        "5.5.4.3.5.......", "4.3.2.3.4.......", "5.5.6.5.4.3.....", "2.......0.......",
        "7.7.6.5.7.......", "6.5.4.5.6.......", "7.8.7.6.5.4.....", "3...2...0.......",
        "5.4.5.7.5.......", "4.3.4.6.4.......", "3.2.3.5.3.......", "2...4...5.......",
        "7...8...9...8...", "7...5...4...5...", "3.4.5.4.3.2.....", "0.......0......."],
      bass: [
        "0.0.0.0.2.2.2.2.", "0.0.0.0.3.3.3.3.", "2.2.2.2.0.0.0.0.", "3.3.3.3.0.0.0.0.",
        "0.0.0.0.2.2.2.2.", "0.0.0.0.3.3.3.3.", "2.2.2.2.3.3.3.3.", "0.0.0.0.0.0.0.0.",
        "0.0.0.0.2.2.2.2.", "0.0.0.0.3.3.3.3.", "2.2.2.2.0.0.0.0.", "3.3.3.3.0.0.0.0.",
        "0.0.2.2.3.3.2.2.", "0.0.0.0.3.3.3.3.", "2.2.3.3.0.0.0.0.", "0.0.0.0.0.0.0.0."]
    },
    night: {
      bpm: 66, scale: MIN, bassScale: MIN_LOW, perc: "k.....h.....k..h",
      lead: [
        "..5.5...4.......", "3...2...0.......", "..4.5...6...5...", "3.......0.......",
        "6...5...4...5...", "6...7...8.......", "..7.6...5...4...", "3...2...0.......",
        "5...6...7...8...", "7...6...5.......", "4...5...6...7...", "8...7...6...5...",
        "4...3...2...0...", "2...4...5.......", "3...2...0.......", "0..............."],
      bass: [
        "0.......0.......", "0.......2.......", "3.......2.......", "0.......0.......",
        "0.......0.......", "2.......2.......", "3.......3.......", "0.......0.......",
        "4.......4.......", "3.......3.......", "2.......2.......", "0.......0.......",
        "2.......3.......", "2.......2.......", "3.......0.......", "0.......0......."]
    },
    boss: {
      bpm: 152, scale: BOSS, bassScale: BOSS_LOW, perc: "k.hks.h.k.hks.hh",
      lead: [
        "0.0.5.0.3.0.5.0.", "0.0.6.0.4.0.6.0.", "7.7.6.5.3.3.1.1.", "0...3...1...0...",
        "5.5.7.5.8.5.7.5.", "4.4.6.4.7.4.6.4.", "3.3.5.3.7.6.5.4.", "0...1...0.......",
        "8.8.7.5.7.7.5.3.", "6.6.5.4.5.5.3.2.", "0.1.0.3.0.1.0.3.", "4...3...1...0...",
        "5.7.8.7.5.7.8.9.", "8.7.6.5.4.3.2.1.", "0.0.3.0.1.1.3.3.", "0...1...0......."],
      bass: [
        "0.0.0.1.0.0.3.1.", "0.0.0.1.0.0.3.4.", "0.0.0.1.0.0.3.1.", "0.0.3.1.0.0.3.4.",
        "0.0.0.1.0.0.3.1.", "4.4.4.3.4.4.1.3.", "0.0.0.1.0.0.3.1.", "0.0.3.1.0.0.3.4.",
        "0.0.0.1.0.0.3.1.", "0.0.0.1.0.0.3.4.", "0.0.0.1.0.0.3.1.", "0.0.3.1.0.0.3.4.",
        "4.4.4.3.4.4.1.3.", "4.4.4.3.4.4.1.3.", "0.0.3.1.0.0.3.4.", "0.0.3.1.0.0.3.4."]
    }
  };

  function startMusic(name) {
    if (timer !== null) clearInterval(timer);
    current = name; pending = null; step = 0;
    nextTime = ctx.currentTime + 0.08;
    var tr = TRACKS[name];
    timer = setInterval(function () { tick(tr); }, 25);
    tick(tr);
  }
  function tick(tr) {
    try {
      var dur = 60 / tr.bpm / 4;
      if (nextTime < ctx.currentTime - 0.5) nextTime = ctx.currentTime + 0.02;
      while (nextTime < ctx.currentTime + 0.15) {
        var i = step % (tr.lead.length * 16);
        var bar = (i / 16) | 0, s = i % 16;
        var c = tr.lead[bar].charAt(s);
        if (c >= '0' && c <= '9') note(tr.scale[+c], nextTime, dur, 'square', 0.1, 1.7);
        c = tr.bass[bar].charAt(s);
        if (c >= '0' && c <= '9') note(tr.bassScale[+c], nextTime, dur, 'triangle', 0.2, 2.2);
        c = tr.perc.charAt(s);
        if (c === 'k') kick(nextTime);
        else if (c === 's') snare(nextTime);
        else if (c === 'h') hat(nextTime);
        nextTime += dur;
        step++;
      }
    } catch (e) {}
  }
  function playMusic(name) {
    if (!has(TRACKS, name) || current === name) return;
    current = name;
    if (!ctx) { pending = name; return; }
    startMusic(name);
  }
  function stopMusic() {
    current = null; pending = null;
    if (timer !== null) { clearInterval(timer); timer = null; }
  }
  function setMusic(on) {
    musicOn = !!on;
    if (!musicBus) return;
    var t = ctx.currentTime;
    musicBus.gain.cancelScheduledValues(t);
    musicBus.gain.setTargetAtTime(musicOn ? 0.55 : 0.0001, t, 0.05);
  }
  function setSfx(on) {
    sfxOn = !!on;
    if (!sfxBus) return;
    var t = ctx.currentTime;
    sfxBus.gain.cancelScheduledValues(t);
    sfxBus.gain.setTargetAtTime(sfxOn ? 0.9 : 0.0001, t, 0.03);
  }
  function init() {
    try {
      if (!AC) return;
      if (!ctx) {
        ctx = new AC();
        var out = ctx.createGain();
        out.gain.value = 0.8;
        out.connect(ctx.destination);
        master = ctx.createDynamicsCompressor ? ctx.createDynamicsCompressor() : ctx.createGain();
        if (master.threshold) { master.threshold.value = -16; master.ratio.value = 5; }
        master.connect(out);
        musicBus = ctx.createGain();
        musicBus.gain.value = musicOn ? 0.55 : 0.0001;
        musicBus.connect(master);
        sfxBus = ctx.createGain();
        sfxBus.gain.value = sfxOn ? 0.9 : 0.0001;
        sfxBus.connect(master);
      }
      if (ctx.state === 'suspended' && ctx.resume) {
        var r = ctx.resume();
        if (r && r.catch) r.catch(function () {});
      }
      if (pending) { var p = pending; pending = null; startMusic(p); }
    } catch (e) {}
  }

  var SFX = {
    plant: function (t) { tone('triangle', 200, 420, t, 0.1, 0.3); tone('square', 420, 620, t + 0.05, 0.08, 0.07); },
    shoot: function (t) { tone('square', 1200, 320, t, 0.07, 0.12); tone('square', 1800, 700, t + 0.01, 0.05, 0.05); },
    hit: function (t) { tone('square', 180, 70, t, 0.09, 0.18); noiseHit(t, 0.08, 0.2, 'highpass', 900); },
    chomp: function (t) { tone('square', 220, 120, t, 0.06, 0.2); tone('square', 190, 90, t + 0.08, 0.07, 0.18); },
    dew: function (t) { var f = [1046.5, 1318.5, 1568]; for (var i = 0; i < 3; i++) tone('triangle', f[i], f[i], t + i * 0.055, 0.07, 0.12); },
    explode: function (t) { noiseHit(t, 0.5, 0.45, 'lowpass', 1600); tone('sine', 130, 35, t, 0.45, 0.4); },
    freeze: function (t) { tone('triangle', 2400, 700, t, 0.35, 0.12); noiseHit(t, 0.3, 0.08, 'highpass', 5000); },
    dig: function (t) { noiseHit(t, 0.06, 0.22, 'lowpass', 350); tone('triangle', 130, 70, t, 0.08, 0.15); },
    click: function (t) { tone('square', 760, 760, t, 0.03, 0.07); },
    deny: function (t) { tone('square', 170, 130, t, 0.08, 0.14); tone('square', 150, 110, t + 0.1, 0.1, 0.14); },
    wave: function (t) { tone('square', 250, 1400, t, 0.45, 0.09); noiseHit(t, 0.45, 0.1, 'bandpass', 800); },
    bark: function (t) { tone('square', 340, 180, t, 0.07, 0.16); noiseHit(t, 0.05, 0.12, 'bandpass', 900); tone('square', 320, 160, t + 0.1, 0.08, 0.14); },
    win: function (t) { var f = [523, 659, 784, 1046]; for (var i = 0; i < 4; i++) tone('square', f[i], f[i], t + i * 0.12, 0.18, 0.14); tone('triangle', 261, 261, t, 0.6, 0.16); },
    lose: function (t) { var f = [440, 392, 330, 262]; for (var i = 0; i < 4; i++) tone('triangle', f[i], f[i], t + i * 0.18, 0.24, 0.14); }
  };
  function sfx(name) {
    if (!ctx || !sfxOn || !has(SFX, name)) return;
    var t = ctx.currentTime;
    if (t - (lastSfx[name] || -1) < 0.04) return;
    lastSfx[name] = t;
    try { SFX[name](t + 0.004); } catch (e) {}
  }

  window.GameAudio = {
    init: init,
    playMusic: playMusic,
    stopMusic: stopMusic,
    sfx: sfx,
    setMusic: setMusic,
    setSfx: setSfx
  };
})();
