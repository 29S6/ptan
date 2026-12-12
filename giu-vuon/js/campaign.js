/* Nối thêm màn 9–40 và chế độ vô tận vào window.LEVELS (sinh theo công thức, lần nào cũng giống nhau). */
(function (root) {
  var LV = root.LEVELS;
  var THREAT = { mouse: 1, potmouse: 2.6, snail: 4, hopper: 1.8, beetle: 6, crow: 1.8, crab: 3.5, mole: 2.5, wasp: 1.8, bombug: 3, medic: 2.6, leech: 3.2 };
  var BASE = ['lamp', 'corn', 'bamboo', 'durian', 'lotus', 'banana', 'coconut'];
  var CHAPTERS = [
    { name: 'Vườn Nhà' },
    { name: 'Ao Làng', units: ['mia', 'nam', 'scare', 'mine', 'repeat'], pest: 'crab', power: 1.0, boss: 'crabking',
      pool: ['mouse', 'potmouse', 'hopper', 'snail', 'crow', 'crab'], themes: ['day', 'day', 'dusk', 'dusk', 'rain', 'day', 'dusk', 'night'] },
    { name: 'Đồi Sương', units: ['mia', 'nam', 'thorn', 'scare', 'aloe', 'mine', 'whip', 'repeat', 'twin'], pest: 'mole', power: 1.12, boss: 'moleking',
      pool: ['mouse', 'potmouse', 'hopper', 'snail', 'crow', 'crab', 'mole', 'beetle'], themes: ['dusk', 'day', 'dusk', 'night', 'night', 'dusk', 'rain', 'night'] },
    { name: 'Đồng Cạn', units: ['mia', 'nam', 'ot', 'clock', 'scare', 'thorn', 'aloe', 'pepper', 'mine', 'whip', 'cactus', 'repeat', 'twin', 'triple'], pest: 'wasp', power: 1.24, boss: 'waspking',
      pool: ['potmouse', 'hopper', 'snail', 'crab', 'mole', 'beetle', 'wasp', 'mouse'], themes: ['day', 'day', 'day', 'dusk', 'dusk', 'day', 'dusk', 'night'] },
    { name: 'Trăng Máu', units: ['mia', 'nam', 'ot', 'scare', 'thorn', 'clock', 'well', 'aloe', 'pepper', 'vine', 'mine', 'whip', 'cactus', 'trap', 'repeat', 'twin', 'triple'], power: 1.32, boss: 'crowking',
      pool: ['mouse', 'potmouse', 'snail', 'hopper', 'beetle', 'crow', 'crab', 'mole', 'wasp'], themes: ['night', 'rain', 'night', 'night', 'night', 'rain', 'night', 'night'] },
    { name: 'Đầm Lầy', units: ['mia', 'nam', 'ot', 'scare', 'thorn', 'clock', 'well', 'aloe', 'pepper', 'vine', 'lemon', 'mine', 'whip', 'cactus', 'trap', 'repeat', 'twin', 'triple', 'mangrove', 'reed'], pest: 'bombug', mud: true, power: 1.4, boss: 'beetleking',
      pool: ['potmouse', 'hopper', 'snail', 'crab', 'mole', 'beetle', 'wasp', 'leech', 'bombug'],
      themes: ['swamp', 'swamp', 'dusk', 'swamp', 'night', 'swamp', 'rain', 'swamp'],
      names: [['Bờ Đầm Sương', 'Đỉa hút nắng: diệt sớm kẻo cạn vốn.'], ['Lau Sậy Xào Xạc', 'Bọ Nổ chết là nổ, hạ chúng từ xa.'],
        ['Chiều Bên Bùn', 'Đá chắn một số ô. Nấm Pháo bắn từ xa rất hợp với bọ nổ.'], ['Bè Gỗ Mục', 'Băng chuyền: cây chạy tới ngẫu nhiên, dùng ngay kẻo kẹt.'],
        ['Đêm Đom Đóm Độc', 'Sương mù che nửa đầm.'], ['Mưa Bùn Dồn Dập', 'Vốn đầu rất nhiều, nhưng không có nắng rơi.'],
        ['Đợt Sóng Bọ', 'Đàn bọ ập tới liên hồi.'], ['Hang Bọ Hung Chúa', 'Trùm giáp dày: dùng nấm, sầu riêng và đồ nổ.']] },
    { name: 'Núi Tuyết', units: ['mia', 'nam', 'ot', 'scare', 'thorn', 'clock', 'well', 'aloe', 'pepper', 'vine', 'lemon', 'mine', 'whip', 'cactus', 'trap', 'repeat', 'twin', 'triple'], pest: 'medic', power: 1.5, boss: 'snailking',
      pool: ['potmouse', 'snail', 'crab', 'mole', 'beetle', 'wasp', 'leech', 'bombug', 'medic', 'crow'],
      themes: ['snow', 'snow', 'dusk', 'snow', 'night', 'snow', 'snow', 'snow'],
      names: [['Triền Dốc Trắng', 'Chuột Y Sĩ hồi máu cho cả đàn, diệt nó trước.'], ['Gió Lạnh Đầu Đông', 'Y sĩ đứng sau lưng đàn, dùng Chuối hoặc Dừa.'],
        ['Hoàng Hôn Băng Giá', 'Đá chắn một số ô. Đỉa và bọ nổ đi cùng nhau.'], ['Bãi Đá Tuyết', 'Băng chuyền: dùng cây ngay khi nó chạy tới.'],
        ['Đêm Trắng', 'Sương mù và băng giá.'], ['Bão Tuyết Vốn Dày', 'Không có nắng rơi, vốn đầu rất nhiều.'],
        ['Tuyết Lở Quái Vật', 'Đợt dồn dập, giữ chắc từng hàng.'], ['Đỉnh Núi Ốc Chúa', 'Trùm hút nắng và gọi y sĩ hồi máu.']] },
    { name: 'Hồ Sen', units: ['mia', 'nam', 'ot', 'scare', 'thorn', 'clock', 'well', 'aloe', 'pepper', 'vine', 'lemon', 'mine', 'whip', 'cactus', 'trap', 'repeat', 'twin', 'triple', 'lily', 'kelp', 'cattail'], pest: 'leech', water: true, power: 1.55, boss: 'crabking',
      pool: ['potmouse', 'snail', 'crab', 'mole', 'beetle', 'wasp', 'leech', 'bombug', 'medic', 'crow'],
      themes: ['pool', 'pool', 'dusk', 'pool', 'night', 'pool', 'rain', 'pool'],
      names: [['Mặt Hồ Buổi Sớm', 'Hàng giữa là nước: chỉ Lá Súng, Tảo Quấn, Cỏ Nến trồng được trực tiếp, cây thường phải đặt lên Lá Súng.'],
        ['Lá Sen Trải Thảm', 'Trồng Lá Súng trước, rồi đặt Hướng Dương lên trên để lấy nắng.'],
        ['Chiều Bên Bờ Hồ', 'Đá chắn một số ô, hai hàng nước ở giữa.'], ['Bè Sen Trôi', 'Băng chuyền có cả Lá Súng, dùng ngay khi nó chạy tới.'],
        ['Đêm Hồ Sương', 'Sương mù phủ mặt nước, Cỏ Nến bắn xa rất hợp.'], ['Nắng Gắt Giữa Hồ', 'Không có nắng rơi, vốn đầu rất nhiều, ba hàng nước.'],
        ['Mưa Rào Mặt Nước', 'Đợt dồn dập trên ba hàng nước.'], ['Đáy Hồ Cua Chúa', 'Cua Chúa bò qua mặt hồ, Tảo Quấn kéo chìm được nó.']] }
  ];
  var KINDS = ['', '', 'rocks', 'belt', 'fog', 'rush', 'assault', 'boss'];

  function rand(seed) { var s = seed % 2147483646 + 1; return function () { return (s = (s * 16807) % 2147483647) / 2147483647; }; }

  /* một đợt quái có tổng độ nguy hiểm xấp xỉ budget */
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

  for (var c = 1; c < CHAPTERS.length; c++) {
    var ch = CHAPTERS[c];
    for (var i = 0; i < 8; i++) {
      var n = c * 8 + i, r = rand(n * 7919 + 13), kind = KINDS[i];
      var units = BASE.concat(ch.units), mod = {}, waves = [];
      var total = 8 + Math.floor(i / 2) + (kind === 'assault' ? 1 : 0), at = kind === 'belt' ? 16 : 24;
      var pool = ch.pool.slice(0, i < 2 ? Math.max(4, ch.pool.length - 3 + i) : ch.pool.length);
      if (ch.pest && pool.indexOf(ch.pest) < 0) pool.push(ch.pest);
      for (var w = 0; w < total; w++) {
        var big = w === total - 1 || w === Math.floor(total / 2);
        var budget = (1 + w * 0.62) * ch.power * (big ? 1.5 : 1) * (kind === 'assault' ? 0.76 : kind === 'rush' ? 0.85 : 1) * (kind === 'boss' ? (c >= 4 ? 0.52 : 0.7) : 1);
        var list = wave(w < 2 ? ['mouse', 'mouse', 'potmouse'] : pool, budget, w === 2 ? ch.pest : null, r);
        if (kind === 'boss' && w === total - 1) list.push([ch.boss || (c % 2 ? 'ratking' : 'crowking'), 1]);
        if (c === 4 && kind === 'boss' && w === total - 5) list.push(['ratking', 1]);
        waves.push({ at: at, big: big, pests: list });
        at += w < 2 ? 22 : 18;
      }
      if (ch.water) mod.water = i < 2 ? [2] : i < 5 ? [2, 3] : [1, 2, 3];
      if (kind === 'rocks') {
        mod.rocks = [];
        while (mod.rocks.length < 5 + c) {
          var col = 2 + Math.floor(r() * 7), row = Math.floor(r() * 5);
          if (!(mod.water && mod.water.indexOf(row) >= 0) && !mod.rocks.some(function (q) { return q[0] === col && q[1] === row; })) mod.rocks.push([col, row]);
        }
      }
      if (ch.mud) {
        mod.mud = [];
        while (mod.mud.length < 9 + (i % 4)) {
          var mc = 1 + Math.floor(r() * 8), mr = Math.floor(r() * 5);
          if (!mod.mud.some(function (q) { return q[0] === mc && q[1] === mr; }) && !(mod.rocks && mod.rocks.some(function (q) { return q[0] === mc && q[1] === mr; }))) mod.mud.push([mc, mr]);
        }
      }
      if (kind === 'belt') {
        mod.belt = true;
        units = ['corn', 'corn', 'bamboo', 'durian', 'lotus', 'lotus', 'banana', 'coconut'].concat(ch.water ? ['lily', 'lily', 'lily'] : [], ch.units);
      }
      if (kind === 'fog') mod.fog = true;
      if (kind === 'rush') mod.noSky = true;
      if (c === 4) mod.bloodmoon = true;
      var text = (ch.names && ch.names[i]) || (root.LEVEL_TEXT || [])[n - 8] || [ch.name + ' ' + (i + 1), 'Giữ chắc từng hàng.'];
      LV.push({ name: text[0], intro: text[1], theme: ch.themes[i], mod: mod, units: units, waves: waves,
        startDew: kind === 'rush' ? 1150 : 200 + c * 25 });
    }
  }

  var ALL = BASE.concat(['mia', 'nam', 'ot', 'scare', 'thorn', 'clock', 'well', 'aloe', 'pepper', 'vine', 'lemon', 'mine', 'whip', 'cactus', 'trap', 'repeat', 'twin', 'triple']), EPOOL = Object.keys(THREAT);
  var BOSSES = ['ratking', 'crowking', 'crabking', 'moleking', 'waspking', 'beetleking', 'snailking'];
  function endlessWave(i, r) {
    var big = i % 6 === 5;
    var pool = EPOOL.slice(0, Math.min(EPOOL.length, 2 + Math.floor(i / 2)));
    var list = wave(pool, (1 + i * 0.6) * (big ? 1.5 : 1), null, r);
    if (i % 12 === 11) list.push([BOSSES[Math.floor(i / 12) % BOSSES.length], 1]);
    return { at: 24 + i * 19, big: big, pests: list };
  }
  root.ENDLESS = { name: 'Đêm Vô Tận', theme: 'dusk', intro: 'Trụ được càng nhiều đợt càng tốt.', units: ALL,
    startDew: 300, endless: endlessWave, waves: [endlessWave(0, Math.random)] };
  root.CHAPTERS = CHAPTERS.map(function (c) { return c.name; });
})(typeof window !== 'undefined' ? window : globalThis);
