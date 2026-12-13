/* 64 màn: 8 chương x 8 màn. Mỗi màn mở tối đa một cây mới, quái mới ra mắt trước khi trộn.
   Sinh theo công thức cố định, lần nào cũng giống nhau. */
(function (root) {
  var LV = root.LEVELS = root.LEVELS || [];
  LV.length = 0;
  var THREAT = { mouse: 1, potmouse: 2.6, hopper: 1.8, beetle: 6, bombug: 2.6, crab: 3.5, snail: 4, thung: 2.4, lan: 1.6, catre: 2.4,
    medic: 2.6, leech: 3.2, crow: 1.8, wasp: 1.8, denbay: 2, mole: 2.5 };
  var AQUA = { thung: 1, lan: 1, catre: 1 };
  var CHAPTERS = [
    { name: 'Vườn Nhà', boss: 'ratking', power: 0.8, themes: ['day', 'day', 'day', 'day', 'dusk', 'dusk', 'dusk', 'dusk'],
      units: ['corn', 'lamp', 'bamboo', 'durian', 'mine', 'banana', 'coconut'], pests: ['mouse', 'potmouse', 'hopper', 'beetle'] },
    { name: 'Đêm Đom Đóm', boss: 'ratking', power: 0.85, night: true, themes: ['night', 'night', 'night', 'night', 'night', 'night', 'night', 'night'],
      units: ['namsang', 'domdom', 'quynh', 'trinhnu', 'namtrang'], pests: ['bombug', 'crab', 'snail'] },
    { name: 'Ao Làng', boss: 'crabking', power: 1, water: true, themes: ['pool', 'pool', 'pool', 'pool', 'dusk', 'pool', 'rain', 'pool'],
      units: ['lily', 'kelp', 'cattail', 'lotus', 'mia'], pests: ['thung', 'lan', 'catre'] },
    { name: 'Ao Đêm', boss: 'snailking', power: 1.05, water: true, night: true, fog: true, themes: ['night', 'night', 'night', 'night', 'night', 'night', 'night', 'night'],
      units: ['denlong', 'well', 'clock', 'nam'], pests: ['medic', 'leech'] },
    { name: 'Đồi Gió', boss: 'crowking', boss2: 'waspking', power: 1.2, themes: ['day', 'day', 'dusk', 'day', 'dusk', 'rain', 'dusk', 'dusk'],
      units: ['cactus', 'pepper', 'vine', 'triple'], pests: ['crow', 'wasp', 'denbay'] },
    { name: 'Đầm Lầy', boss: 'moleking', power: 1.3, mud: true, themes: ['swamp', 'swamp', 'swamp', 'swamp', 'swamp', 'rain', 'swamp', 'swamp'],
      units: ['mangrove', 'reed', 'lemon', 'trap'], pests: ['mole'] },
    { name: 'Núi Tuyết', boss: 'beetleking', power: 1.4, themes: ['snow', 'snow', 'snow', 'snow', 'snow', 'snow', 'snow', 'snow'],
      units: ['ot', 'aloe', 'whip', 'thorn'], pests: [] },
    { name: 'Trăng Máu', boss: 'crabking', boss2: 'ratking', power: 1.45, night: true, blood: true, themes: ['night', 'night', 'night', 'night', 'night', 'night', 'night', 'night'],
      units: ['scare', 'repeat', 'twin'], pests: [] }
  ];
  var KINDS = ['', '', 'rocks', 'belt', 'fog', 'rush', 'assault', 'boss'];
  function rand(seed) { var s = seed % 2147483646 + 1; return function () { return (s = (s * 16807) % 2147483647) / 2147483647; }; }
  function wave(pool, budget, must, r) {
    var got = {}, left = budget;
    function add(t) { got[t] = (got[t] || 0) + 1; left -= THREAT[t]; }
    if (must) add(must);
    for (var guard = 0; left > 0.6 && guard < 60; guard++) {
      var t = pool[Math.floor(r() * pool.length)];
      add(THREAT[t] <= left + 1 ? t : 'mouse');
    }
    return Object.keys(got).map(function (k) { return [k, got[k]]; });
  }

  /* cây của sân đặc biệt: chỉ dùng được đúng loại màn. Trả về lý do khóa, hoặc null nếu chọn được */
  var NEEDS = { namsang: 'night', domdom: 'night', quynh: 'night', trinhnu: 'night', namtrang: 'night', denlong: 'night',
    lily: 'water', kelp: 'water', cattail: 'water', mangrove: 'mud', reed: 'mud' };
  var WHY = { night: 'Chỉ màn đêm', water: 'Chỉ màn có nước', mud: 'Chỉ màn đầm bùn' };
  function lockOf(theme, mod, id) {
    var n = NEEDS[id]; if (!n) return null;
    var ok = n === 'night' ? theme === 'night' : n === 'water' ? !!(mod && mod.water && mod.water.length) : !!(mod && mod.mud && mod.mud.length);
    return ok ? null : WHY[n];
  }
  root.plantLock = function (level, id) { return lockOf(level.theme, level.mod, id); };

  var known = [], seen = [];
  CHAPTERS.forEach(function (ch, c) {
    for (var i = 0; i < 8; i++) {
      var n = c * 8 + i, r = rand(n * 7919 + 13), kind = KINDS[i], mod = {}, waves = [];
      var newUnits = [];
      if (n === 0) newUnits = ['corn', 'lamp'];
      else if (c === 0) newUnits = ch.units[i + 1] ? [ch.units[i + 1]] : [];
      else if (ch.units[i]) newUnits = [ch.units[i]];
      known = known.concat(newUnits);
      /* quái mới: rải vào màn 1, 3, 5 của chương */
      var fresh = ch.pests[c === 0 ? i : Math.floor(i / 2)];
      var debut = fresh && (c === 0 || i % 2 === 0) && seen.indexOf(fresh) < 0 ? fresh : null;
      if (debut) seen.push(debut);

      var total = 5 + Math.min(6, Math.floor((c + i) / 2)) + (kind === 'assault' ? 1 : 0), at = kind === 'belt' ? 16 : 24;
      /* quái nhà chương này cộng vài loại cũ cho đỡ nhàm */
      var old = seen.filter(function (t) { return ch.pests.indexOf(t) < 0; }).slice(-5);
      var pool = seen.filter(function (t) { return ch.pests.indexOf(t) >= 0; }).concat(old, ['mouse', 'mouse']);
      var water = ch.water ? (ch.night ? [1, 2, 3] : i < 4 ? [2] : [1, 2, 3]) : null;
      if (!water) pool = pool.filter(function (t) { return !AQUA[t]; });
      for (var w = 0; w < total; w++) {
        var big = w === total - 1 || w === Math.floor(total / 2);
        var budget = (1 + w * 0.55) * ch.power * (big ? 1.5 : 1) * (0.75 + i * 0.04) *
          (kind === 'assault' ? 0.85 : kind === 'rush' ? 0.85 : kind === 'boss' ? 0.6 : 1);
        var list = wave(w < 2 ? ['mouse', 'mouse', 'mouse', 'potmouse'].slice(0, n < 2 ? 3 : 4) : pool, budget, w === 2 ? debut : null, r);
        if (kind === 'boss' && w === total - 1) list.push([ch.boss, 1]);
        if (kind === 'boss' && ch.boss2 && w === total - 3) list.push([ch.boss2, 1]);
        waves.push({ at: at, big: big, pests: list });
        at += w < 2 ? 22 : 19;
      }

      var units = known.slice();
      if (water) mod.water = water;
      if (ch.night) mod.noSky = true;
      if (kind === 'rocks') {
        mod.rocks = [];
        while (mod.rocks.length < 4 + Math.floor(c / 2)) {
          var col = 3 + Math.floor(r() * 6), row = Math.floor(r() * 5);
          if (!(water && water.indexOf(row) >= 0) && !mod.rocks.some(function (q) { return q[0] === col && q[1] === row; })) mod.rocks.push([col, row]);
        }
      }
      if (ch.mud) {
        mod.mud = [];
        while (mod.mud.length < 8 + (i % 4)) {
          var mc = 1 + Math.floor(r() * 8), mr = Math.floor(r() * 5);
          if (!mod.mud.concat(mod.rocks || []).some(function (q) { return q[0] === mc && q[1] === mr; })) mod.mud.push([mc, mr]);
        }
      }
      if (kind === 'belt' && n > 2) {
        mod.belt = true;
        var shooters = ['corn', 'corn', 'bamboo', 'durian', 'banana', 'coconut'];
        units = shooters.concat(water ? ['lily', 'lily', 'lily'] : [], known.filter(function (u) { return ['lamp', 'domdom', 'well', 'twin', 'denlong'].indexOf(u) < 0 && !lockOf(ch.themes[i], mod, u); }).slice(-6));
      }
      if (kind === 'fog' && (ch.fog || c > 1)) mod.fog = true;
      if (kind === 'rush') mod.noSky = true;
      if (ch.blood) mod.bloodmoon = true;

      var intro = [];
      if (n === 0) intro.push('Trồng Vạn Thọ lấy nắng, rồi đặt Bắp ở hàng có zombie.');
      if (ch.night && i === 0) intro.push('Ban đêm không có nắng rơi: trồng cây cho nắng trước.');
      if (ch.water && i === 0) intro.push('Hàng nước: trồng Lá Súng trước rồi mới đặt cây lên.');
      if (mod.belt) intro.push('Băng chuyền: dùng cây ngay khi nó chạy tới.');
      if (mod.fog) intro.push('Sương che nửa sân.');
      if (kind === 'rush') intro.push('Không có nắng rơi, vốn đầu rất nhiều.');
      if (kind === 'boss') intro.push('Trùm xuất hiện ở đợt cuối.');
      if (kind === 'rocks') intro.push('Đá chắn một số ô.');
      if (!intro.length) intro.push('Giữ chắc từng hàng.');
      LV.push({ name: ch.name + ' ' + (i + 1), intro: intro.join(' '), theme: ch.themes[i], mod: mod, units: units, waves: waves,
        startDew: kind === 'rush' ? 900 + c * 40 : (ch.night ? 175 : 150) + c * 15 });
    }
  });

  var ALL = known.slice(), EPOOL = Object.keys(THREAT).filter(function (t) { return !AQUA[t]; });
  var BOSSES = ['ratking', 'crowking', 'crabking', 'moleking', 'waspking', 'beetleking', 'snailking'];
  function endlessWave(i, r) {
    var big = i % 6 === 5;
    var list = wave(EPOOL.slice(0, Math.min(EPOOL.length, 2 + Math.floor(i / 2))), (1 + i * 0.6) * (big ? 1.5 : 1), null, r);
    if (i % 12 === 11) list.push([BOSSES[Math.floor(i / 12) % BOSSES.length], 1]);
    return { at: 24 + i * 19, big: big, pests: list };
  }
  root.ENDLESS = { name: 'Đêm Vô Tận', theme: 'dusk', intro: 'Trụ được càng nhiều đợt càng tốt.', units: ALL.filter(function (u) { return !lockOf('dusk', {}, u); }),
    startDew: 300, endless: endlessWave, waves: [endlessWave(0, Math.random)] };
  root.CHAPTERS = CHAPTERS.map(function (c) { return c.name; });
})(typeof window !== 'undefined' ? window : globalThis);
