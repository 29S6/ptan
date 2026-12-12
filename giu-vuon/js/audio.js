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
  /* ---------- âm thanh riêng từng cây và quái ---------- */
  function seq(type, fs, step, dur, vol) {
    return function (t) { for (var i = 0; i < fs.length; i++) tone(type, fs[i], fs[i], t + i * step, dur, vol); };
  }
  function buzz(base, n, vol) {
    return function (t) { for (var i = 0; i < n; i++) tone('sawtooth', base + (i % 2) * base * 0.2, base * 1.15, t + i * 0.05, 0.07, vol); };
  }
  function bossDie(f, kind) {
    return function (t) {
      noiseHit(t, 0.7, 0.4, 'lowpass', 1200);
      tone(kind || 'sawtooth', f, f * 0.25, t, 0.8, 0.3);
      tone('square', f * 1.5, f * 0.3, t + 0.15, 0.6, 0.12);
    };
  }
  /* trồng cây: mỗi cây một tiếng */
  SFX.plant_lamp = function (t) { tone('triangle', 660, 1320, t, 0.1, 0.2); tone('sine', 1760, 1760, t + 0.07, 0.09, 0.08); };
  SFX.plant_corn = SFX.plant;
  SFX.plant_bamboo = function (t) { noiseHit(t, 0.07, 0.25, 'bandpass', 500); tone('triangle', 320, 260, t, 0.1, 0.25); };
  SFX.plant_lotus = function (t) { tone('sine', 300, 700, t, 0.12, 0.25); tone('sine', 500, 950, t + 0.08, 0.12, 0.15); };
  SFX.plant_banana = function (t) { tone('triangle', 500, 1100, t, 0.15, 0.2); tone('triangle', 1100, 700, t + 0.12, 0.1, 0.12); };
  SFX.plant_durian = function (t) { noiseHit(t, 0.1, 0.3, 'highpass', 1800); tone('square', 140, 90, t, 0.1, 0.15); };
  SFX.plant_coconut = function (t) { tone('sine', 220, 110, t, 0.14, 0.35); tone('sine', 160, 90, t + 0.1, 0.12, 0.25); };
  SFX.plant_mia = function (t) { tone('triangle', 250, 500, t, 0.08, 0.25); noiseHit(t, 0.06, 0.12, 'highpass', 2500); };
  SFX.plant_nam = function (t) { tone('sine', 160, 240, t, 0.12, 0.3); tone('sine', 240, 320, t + 0.07, 0.1, 0.2); };
  SFX.plant_ot = function (t) { noiseHit(t, 0.12, 0.2, 'highpass', 3000); tone('sawtooth', 300, 600, t, 0.1, 0.1); };
  SFX.plant_scare = function (t) { noiseHit(t, 0.18, 0.22, 'bandpass', 2200); tone('triangle', 200, 260, t, 0.1, 0.15); };
  SFX.plant_thorn = function (t) { tone('square', 900, 500, t, 0.06, 0.2); noiseHit(t, 0.05, 0.18, 'highpass', 3500); };
  SFX.plant_clock = function (t) { tone('square', 1000, 1000, t, 0.04, 0.12); tone('square', 800, 800, t + 0.1, 0.04, 0.12); };
  SFX.plant_well = function (t) { noiseHit(t, 0.14, 0.25, 'lowpass', 900); tone('sine', 500, 200, t, 0.14, 0.25); };
  SFX.plant_aloe = function (t) { tone('sine', 250, 450, t, 0.14, 0.28); tone('sine', 450, 600, t + 0.1, 0.1, 0.15); };
  SFX.plant_pepper = function (t) { tone('square', 600, 900, t, 0.06, 0.15); noiseHit(t, 0.06, 0.15, 'highpass', 2800); };
  SFX.plant_vine = function (t) { noiseHit(t, 0.2, 0.2, 'bandpass', 1200); tone('triangle', 220, 380, t, 0.15, 0.18); };
  SFX.plant_lemon = function (t) { tone('triangle', 900, 1500, t, 0.1, 0.2); tone('square', 1500, 1800, t + 0.06, 0.06, 0.08); };
  /* bắn / ra đòn */
  SFX.shoot_corn = SFX.shoot;
  SFX.shoot_pepper = function (t) { tone('sawtooth', 1800, 500, t, 0.07, 0.12); noiseHit(t, 0.04, 0.1, 'highpass', 4000); };
  SFX.shoot_lemon = function (t) { noiseHit(t, 0.12, 0.14, 'bandpass', 2600); tone('sine', 900, 400, t, 0.1, 0.14); };
  SFX.shoot_lotus = function (t) { tone('sine', 500, 1000, t, 0.07, 0.18); tone('sine', 700, 1200, t + 0.06, 0.06, 0.1); };
  SFX.shoot_mia = function (t) { noiseHit(t, 0.12, 0.16, 'highpass', 2000); tone('triangle', 700, 300, t, 0.1, 0.1); };
  SFX.shoot_nam = function (t) { tone('sine', 130, 55, t, 0.2, 0.35); noiseHit(t, 0.1, 0.15, 'lowpass', 700); };
  SFX.shoot_banana = function (t) { tone('square', 500, 900, t, 0.08, 0.1); tone('square', 900, 500, t + 0.08, 0.08, 0.1); };
  SFX.make_lamp = function (t) { tone('sine', 1400, 1900, t, 0.08, 0.05); };
  SFX.make_well = function (t) { tone('sine', 700, 300, t, 0.12, 0.1); };
  SFX.heal = seq('triangle', [660, 880, 1100], 0.06, 0.1, 0.1);
  SFX.heal_medic = seq('sine', [880, 1175], 0.08, 0.12, 0.09);
  SFX.vine = function (t) { noiseHit(t, 0.25, 0.2, 'bandpass', 900); tone('sawtooth', 120, 260, t, 0.2, 0.08); };
  SFX.prick = function (t) { tone('square', 1100, 700, t, 0.05, 0.1); };
  SFX.acid = function (t) { noiseHit(t, 0.2, 0.14, 'highpass', 4000); tone('sawtooth', 500, 200, t, 0.18, 0.08); };
  SFX.fire_ot = function (t) { noiseHit(t, 0.6, 0.4, 'lowpass', 2600); tone('sawtooth', 400, 80, t, 0.5, 0.2); };
  SFX.boom_coconut = function (t) { noiseHit(t, 0.55, 0.45, 'lowpass', 1400); tone('sine', 160, 40, t, 0.5, 0.45); tone('triangle', 500, 150, t, 0.2, 0.2); };
  SFX.land = function (t) { tone('sine', 170, 60, t, 0.14, 0.3); noiseHit(t, 0.1, 0.2, 'lowpass', 600); };
  SFX.plant_cactus = function (t) { tone('square', 700, 400, t, 0.05, 0.15); noiseHit(t, 0.06, 0.15, 'highpass', 3500); tone('triangle', 200, 300, t + 0.04, 0.08, 0.2); };
  SFX.plant_whip = function (t) { tone('triangle', 300, 600, t, 0.1, 0.22); noiseHit(t, 0.08, 0.14, 'highpass', 2200); };
  SFX.plant_mine = function (t) { noiseHit(t, 0.1, 0.25, 'lowpass', 400); tone('sine', 120, 70, t, 0.12, 0.25); };
  SFX.plant_trap = function (t) { tone('sawtooth', 200, 140, t, 0.1, 0.15); tone('square', 600, 400, t + 0.05, 0.05, 0.12); };
  SFX.shoot_cactus = function (t) { for (var i = 0; i < 3; i++) tone('square', 1500 - i * 150, 600, t + i * 0.025, 0.05, 0.08); };
  SFX.shoot_whip = function (t) { noiseHit(t, 0.12, 0.25, 'highpass', 2500); tone('sawtooth', 900, 200, t, 0.1, 0.18); tone('square', 150, 80, t + 0.07, 0.1, 0.2); };
  SFX.gulp = function (t) { tone('sine', 300, 120, t, 0.18, 0.3); noiseHit(t, 0.08, 0.2, 'lowpass', 500); tone('square', 200, 90, t + 0.12, 0.1, 0.18); };
  SFX.wither = function (t) { tone('triangle', 320, 90, t, 0.35, 0.14); noiseHit(t, 0.2, 0.08, 'bandpass', 700); };
  SFX.plant_twin = SFX.plant_lamp;
  SFX.plant_repeat = SFX.plant_corn; SFX.plant_triple = SFX.plant_corn;
  SFX.plant_lily = function (t) { noiseHit(t, 0.12, 0.2, 'lowpass', 900); tone('sine', 420, 760, t, 0.12, 0.2); };
  SFX.plant_kelp = function (t) { noiseHit(t, 0.18, 0.2, 'lowpass', 600); tone('sine', 300, 150, t, 0.18, 0.25); };
  SFX.plant_cattail = function (t) { tone('triangle', 400, 700, t, 0.08, 0.2); noiseHit(t, 0.1, 0.12, 'bandpass', 1200); };
  SFX.plant_mangrove = function (t) { noiseHit(t, 0.1, 0.28, 'lowpass', 400); tone('triangle', 160, 100, t, 0.14, 0.25); };
  SFX.plant_reed = function (t) { tone('triangle', 500, 820, t, 0.08, 0.2); noiseHit(t, 0.06, 0.12, 'highpass', 2600); };
  SFX.shoot_cattail = function (t) { tone('sine', 1300, 600, t, 0.07, 0.12); tone('sine', 1700, 900, t + 0.02, 0.05, 0.07); };
  SFX.shoot_reed = function (t) { noiseHit(t, 0.1, 0.18, 'highpass', 2600); tone('sawtooth', 1000, 300, t, 0.09, 0.15); };
  SFX.kelp = function (t) { noiseHit(t, 0.3, 0.3, 'lowpass', 700); tone('sine', 400, 80, t, 0.3, 0.3); tone('sine', 200, 60, t + 0.12, 0.2, 0.2); };
  SFX.upgrade = function (t) { var f = [660, 880, 1100, 1320]; for (var i = 0; i < 4; i++) tone('triangle', f[i], f[i], t + i * 0.06, 0.12, 0.14); };
  SFX.jump = function (t) { tone('triangle', 300, 700, t, 0.12, 0.15); };
  SFX.drain = function (t) { tone('sine', 500, 150, t, 0.3, 0.14); noiseHit(t, 0.25, 0.08, 'lowpass', 500); };
  /* quái xuất hiện: chỉ quái bay và trùm */
  SFX.spawn_crow = function (t) { tone('sawtooth', 650, 380, t, 0.16, 0.16); tone('sawtooth', 620, 330, t + 0.2, 0.18, 0.16); };
  SFX.spawn_wasp = buzz(200, 6, 0.08);
  SFX.spawn_ratking = function (t) { tone('sawtooth', 110, 55, t, 0.7, 0.3); noiseHit(t, 0.6, 0.2, 'lowpass', 500); tone('square', 200, 90, t + 0.1, 0.5, 0.1); };
  SFX.spawn_crowking = function (t) { tone('sawtooth', 420, 220, t, 0.3, 0.22); tone('sawtooth', 400, 200, t + 0.3, 0.35, 0.22); noiseHit(t, 0.5, 0.1, 'bandpass', 900); };
  SFX.spawn_crabking = function (t) { for (var i = 0; i < 4; i++) { noiseHit(t + i * 0.12, 0.05, 0.25, 'highpass', 2500); tone('square', 300, 200, t + i * 0.12, 0.05, 0.12); } };
  SFX.spawn_moleking = function (t) { tone('sine', 70, 40, t, 0.8, 0.4); noiseHit(t, 0.7, 0.3, 'lowpass', 300); };
  SFX.spawn_waspking = buzz(130, 12, 0.14);
  SFX.spawn_beetleking = function (t) { tone('sawtooth', 90, 60, t, 0.6, 0.3); tone('square', 92, 62, t, 0.6, 0.1); };
  SFX.spawn_snailking = seq('sine', [220, 180, 240, 160], 0.12, 0.2, 0.25);
  /* quái cắn: mỗi loài một âm sắc */
  SFX.bite = SFX.chomp;
  SFX.bite_mouse = function (t) { tone('square', 1500, 900, t, 0.04, 0.12); tone('square', 1300, 800, t + 0.06, 0.04, 0.1); };
  SFX.bite_potmouse = function (t) { tone('square', 420, 300, t, 0.05, 0.14); noiseHit(t, 0.04, 0.12, 'bandpass', 1800); };
  SFX.bite_snail = function (t) { noiseHit(t, 0.1, 0.12, 'lowpass', 500); tone('sine', 260, 180, t, 0.1, 0.14); };
  SFX.bite_hopper = function (t) { tone('square', 2000, 1200, t, 0.025, 0.1); tone('square', 1700, 1000, t + 0.04, 0.025, 0.1); };
  SFX.bite_beetle = function (t) { tone('sawtooth', 110, 60, t, 0.12, 0.22); noiseHit(t, 0.08, 0.15, 'lowpass', 700); };
  SFX.bite_crow = function (t) { tone('triangle', 950, 500, t, 0.05, 0.16); tone('triangle', 900, 450, t + 0.08, 0.05, 0.14); };
  SFX.bite_crab = function (t) { noiseHit(t, 0.04, 0.2, 'highpass', 3000); tone('square', 1000, 300, t, 0.05, 0.15); };
  SFX.bite_mole = function (t) { noiseHit(t, 0.08, 0.16, 'bandpass', 900); tone('square', 180, 120, t, 0.06, 0.12); };
  SFX.bite_wasp = function (t) { tone('sawtooth', 1700, 1100, t, 0.06, 0.1); tone('sawtooth', 1800, 1100, t + 0.07, 0.05, 0.08); };
  SFX.bite_bombug = function (t) { noiseHit(t, 0.14, 0.12, 'highpass', 5000); tone('sawtooth', 600, 900, t, 0.1, 0.06); };
  SFX.bite_medic = function (t) { tone('square', 1100, 700, t, 0.04, 0.1); tone('triangle', 800, 600, t + 0.06, 0.05, 0.08); };
  SFX.bite_leech = function (t) { tone('sine', 320, 160, t, 0.12, 0.18); noiseHit(t, 0.1, 0.1, 'lowpass', 400); };
  SFX.bite_ratking = function (t) { tone('square', 110, 70, t, 0.12, 0.28); noiseHit(t, 0.1, 0.2, 'lowpass', 600); };
  SFX.bite_crowking = function (t) { tone('triangle', 500, 250, t, 0.1, 0.24); tone('triangle', 450, 220, t + 0.1, 0.1, 0.2); };
  SFX.bite_crabking = function (t) { noiseHit(t, 0.08, 0.3, 'highpass', 2000); tone('square', 500, 150, t, 0.1, 0.22); };
  SFX.bite_moleking = function (t) { noiseHit(t, 0.14, 0.25, 'bandpass', 500); tone('sine', 100, 60, t, 0.14, 0.3); };
  SFX.bite_waspking = function (t) { tone('sawtooth', 900, 500, t, 0.1, 0.16); tone('sawtooth', 950, 520, t + 0.09, 0.08, 0.14); };
  SFX.bite_beetleking = function (t) { tone('sawtooth', 80, 40, t, 0.16, 0.3); noiseHit(t, 0.12, 0.25, 'lowpass', 500); };
  SFX.bite_snailking = function (t) { tone('sine', 200, 90, t, 0.18, 0.26); noiseHit(t, 0.14, 0.14, 'lowpass', 400); };
  /* quái chết */
  SFX.die = SFX.hit;
  SFX.die_mouse = function (t) { tone('square', 1400, 250, t, 0.18, 0.16); };
  SFX.die_potmouse = function (t) { noiseHit(t, 0.1, 0.25, 'bandpass', 1500); tone('square', 1200, 200, t + 0.04, 0.18, 0.14); };
  SFX.die_snail = function (t) { tone('sine', 500, 120, t, 0.2, 0.2); noiseHit(t, 0.12, 0.15, 'lowpass', 600); };
  SFX.die_hopper = function (t) { tone('square', 2200, 300, t, 0.15, 0.12); };
  SFX.die_beetle = function (t) { noiseHit(t, 0.18, 0.3, 'lowpass', 1000); tone('sawtooth', 200, 50, t, 0.2, 0.2); };
  SFX.die_crow = function (t) { tone('sawtooth', 700, 150, t, 0.28, 0.16); };
  SFX.die_crab = function (t) { noiseHit(t, 0.15, 0.3, 'highpass', 2200); tone('square', 500, 100, t, 0.15, 0.16); };
  SFX.die_mole = function (t) { tone('sine', 400, 90, t, 0.22, 0.2); noiseHit(t, 0.1, 0.14, 'lowpass', 500); };
  SFX.die_wasp = function (t) { tone('sawtooth', 300, 60, t, 0.3, 0.14); };
  SFX.die_bombug = function (t) { tone('square', 900, 300, t, 0.08, 0.1); };
  SFX.die_medic = function (t) { tone('triangle', 900, 200, t, 0.25, 0.14); tone('sine', 1200, 400, t + 0.05, 0.2, 0.08); };
  SFX.die_leech = function (t) { noiseHit(t, 0.14, 0.2, 'lowpass', 700); tone('sine', 300, 80, t, 0.2, 0.2); };
  SFX.die_ratking = bossDie(110);
  SFX.die_crowking = bossDie(420);
  SFX.die_crabking = bossDie(300, 'square');
  SFX.die_moleking = bossDie(90, 'sine');
  SFX.die_waspking = bossDie(240);
  SFX.die_beetleking = bossDie(70);
  SFX.die_snailking = bossDie(180, 'sine');

  var GAP = { spawn: 0.15, heal: 0.4, drain: 0.5, make: 0.15 };
  function sfx(name) {
    if (!ctx || !sfxOn) return;
    var fn = SFX[name];
    if (!fn) { var k = name.indexOf('_'); fn = k > 0 ? SFX[name.slice(0, k)] : null; }   // không có tiếng riêng thì dùng tiếng chung
    if (!fn) return;
    var t = ctx.currentTime, kind = name.split('_')[0];
    if (t - (lastSfx[name] || -1) < (GAP[kind] || 0.04)) return;
    lastSfx[name] = t;
    try { fn(t + 0.004); } catch (e) {}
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
