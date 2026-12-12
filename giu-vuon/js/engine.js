/* Luật chơi: không đụng DOM, chạy được trong trình duyệt lẫn node. */
(function (root) {
  var G = { X0: 62, Y0: 50, CW: 42, CH: 43, COLS: 9, ROWS: 5, W: 480, H: 270 };

  var UNITS = {
    lamp:    { name: 'Đèn Đom Đóm', cost: 50,  cd: 5,  hp: 300,  info: 'Đom đóm gom sương: cứ 9 giây cho 25 sương.' },
    corn:    { name: 'Bắp Liên Thanh', cost: 100, cd: 5,  hp: 300,  info: 'Bắn hạt bắp dọc hàng. Không với tới quạ.' },
    bamboo:  { name: 'Rào Tre', cost: 50,  cd: 18, hp: 3600, info: 'Khóm tre rất dai, giữ chân địch. Quạ bay qua được.' },
    lotus:   { name: 'Sen Sương', cost: 175, cd: 7,  hp: 300,  info: 'Bắn giọt sương lạnh làm chậm. Bắn được quạ.' },
    banana:  { name: 'Chuối Quăng', cost: 150, cd: 7,  hp: 300,  info: 'Quăng nải chuối bay đi rồi quay về, xuyên mọi địch.' },
    durian:  { name: 'Sầu Riêng Gai', cost: 125, cd: 7,  hp: 300,  info: 'Nằm sát đất, châm địch đi qua. Không bị gặm.' },
    coconut: { name: 'Dừa Nổ', cost: 150, cd: 25, hp: 9999, info: 'Nổ một phát, quét sạch vùng 3×3.' },
    mia:     { name: 'Mía Phóng', cost: 200, cd: 7,  hp: 300,  info: 'Phóng hai đốt mía liền tay. Không với tới quạ.' },
    nam:     { name: 'Nấm Pháo', cost: 175, cd: 8,  hp: 300,  info: 'Câu bom bào tử qua đầu vật cản, nổ lan. Vỏ cua không đỡ được.' },
    ot:      { name: 'Ớt Lửa', cost: 125, cd: 28, hp: 9999, info: 'Bùng lửa thiêu cả hàng.' }
  };

  var PESTS = {
    mouse:    { name: 'Chuột Đồng', hp: 200,  speed: 9,   bite: 45,  info: 'Lính quèn, đi thành đàn.' },
    potmouse: { name: 'Chuột Đội Nồi', hp: 600, speed: 9, bite: 45,  info: 'Cái nồi đỡ được nhiều đòn.' },
    snail:    { name: 'Ốc Bươu', hp: 1100, speed: 5.5, bite: 50,  info: 'Chậm mà vỏ dày.' },
    hopper:   { name: 'Cào Cào', hp: 340,  speed: 17,  bite: 45,  info: 'Nhanh, nhảy qua cây đầu tiên gặp phải.' },
    beetle:   { name: 'Bọ Hung', hp: 1600, speed: 6,   bite: 90,  info: 'Xe tăng ủi vườn, gặm rất khỏe.' },
    crow:     { name: 'Quạ Đen', hp: 260,  speed: 10,  bite: 40,  info: 'Bay trên cao: chỉ Sen, Chuối và Dừa trúng được.', fly: true },
    ratking:  { name: 'Vua Chuột Cống', hp: 6000, speed: 3.4, bite: 180, info: 'Trùm. Vừa đi vừa gọi đàn em.', boss: 'mouse' },
    crab:     { name: 'Cua Đồng', hp: 700, speed: 7.5, bite: 60, info: 'Mai cứng: đạn bắn thẳng chỉ ăn 1/3. Dùng Nấm, Sầu Riêng hoặc đồ nổ.', shell: true },
    mole:     { name: 'Chuột Chũi', hp: 420, speed: 9, bite: 55, info: 'Đào ngầm tới sát nhà rồi mới trồi lên.' },
    wasp:     { name: 'Ong Bắp Cày', hp: 220, speed: 19, bite: 40, info: 'Bay rất nhanh. Cần Sen hoặc Chuối.', fly: true },
    crowking: { name: 'Quạ Chúa', hp: 5000, speed: 4, bite: 140, info: 'Trùm bay. Gọi quạ con. Cần thật nhiều Sen và Chuối.', fly: true, boss: 'crow' }
  };

  var SKY = { day: 7, dusk: 8, night: 12, rain: 16 };

  function cellX(c) { return G.X0 + c * G.CW + G.CW / 2; }
  function cellY(r) { return G.Y0 + r * G.CH + G.CH - 6; }

  function create(level, deck, rng, opts) {
    rng = rng || Math.random;
    var mod = level.mod || {}, hpMul = (opts && opts.hp) || 1, waves = level.waves.slice();
    var s = {
      level: level, deck: deck.slice(), dew: level.startDew, time: 0, status: 'play',
      units: [], pests: [], shots: [], dews: [], ev: [], queue: [], cd: {},
      dogs: [], wave: 0, nextAt: waves[0].at, skyT: 4, uid: 0, waves: waves, belt: [], beltT: 0.5, rocks: mod.rocks || []
    };
    for (var r = 0; r < G.ROWS; r++) s.dogs.push({ row: r, x: 46, state: 'ready' });

    function sfx(n) { s.ev.push({ t: 'sfx', n: n }); }
    function fx(kind, x, y) { s.ev.push({ t: kind, x: x, y: y }); }

    s.rockAt = function (col, row) { return s.rocks.some(function (r) { return r[0] === col && r[1] === row; }); };
    s.unitAt = function (col, row) {
      for (var i = 0; i < s.units.length; i++) if (s.units[i].col === col && s.units[i].row === row) return s.units[i];
      return null;
    };
    s.canPlace = function (id, col, row) {
      return s.status === 'play' && col >= 0 && col < G.COLS && row >= 0 && row < G.ROWS &&
        (mod.belt ? s.belt.indexOf(id) >= 0 : s.dew >= UNITS[id].cost && !(s.cd[id] > 0)) && !s.unitAt(col, row) && !s.rockAt(col, row);
    };
    s.place = function (id, col, row) {
      if (!s.canPlace(id, col, row)) return false;
      var d = UNITS[id];
      if (mod.belt) s.belt.splice(s.belt.indexOf(id), 1); else { s.dew -= d.cost; s.cd[id] = d.cd; }
      s.units.push({ id: id, col: col, row: row, x: cellX(col), y: cellY(row), hp: d.hp, max: d.hp,
        t: 0, act: id === 'lamp' ? 5 : 0.6, flash: 0, shoot: 0, out: false, seed: rng() * 10 });
      sfx('plant'); fx('soil', cellX(col), cellY(row));
      return true;
    };
    s.remove = function (col, row) {
      var u = s.unitAt(col, row);
      if (!u) return false;
      s.units.splice(s.units.indexOf(u), 1); sfx('dig'); fx('soil', u.x, u.y);
      return true;
    };
    s.collect = function (d) {
      if (d.got) return;
      d.got = 0.001; s.dew += 25; sfx('dew');
    };

    function addPest(type, row, x) {
      var d = PESTS[type];
      var p = { id: ++s.uid, type: type, row: row, x: x, y: cellY(row), hp: d.hp * hpMul, max: d.hp * hpMul, under: type === 'mole',
        t: rng() * 10, slow: 0, flash: 0, eating: false, jumped: false, jump: 0, call: 9 };
      s.pests.push(p);
      return p;
    }
    s.addPest = addPest;

    function pickRow() {
      var load = [], r;
      for (r = 0; r < G.ROWS; r++) load.push(rng() * 700);
      s.pests.forEach(function (p) { load[p.row] += p.hp; });
      s.queue.forEach(function (q) { load[q.row] += PESTS[q.type].hp; });
      return load.indexOf(Math.min.apply(null, load));
    }

    function launchWave() {
      var w = waves[s.wave], list = [];
      w.pests.forEach(function (g) { for (var i = 0; i < g[1]; i++) list.push(g[0]); });
      for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = list[i]; list[i] = list[j]; list[j] = t; }
      var spread = Math.min(12, list.length * 1.3);
      list.forEach(function (type, k) {
        s.queue.push({ type: type, row: pickRow(), at: s.time + k * spread / list.length + rng() });
      });
      if (w.big) { fx('big', 0, 0); sfx('wave'); }
      s.wave++;
      if (level.endless) waves.push(level.endless(waves.length, rng));
      if (s.wave < waves.length) s.nextAt = s.time + (waves[s.wave].at - w.at);
    }

    function hurt(p, dmg, direct) {
      if (p.under) return;
      if (direct && PESTS[p.type].shell) dmg /= 3;
      p.hp -= dmg; p.flash = 0.1;
      if (p.hp <= 0 && !p.dead) { p.dead = true; fx('poof', p.x, p.y - 10); sfx('hit'); }
    }
    function front(row, fromX, flyOk) {
      for (var i = 0; i < s.pests.length; i++) {
        var p = s.pests[i];
        if (p.row === row && !p.dead && !p.under && p.x > fromX - 8 && p.x < G.W - 8 && (flyOk || !PESTS[p.type].fly)) return true;
      }
      return false;
    }

    function updateUnit(u, dt) {
      u.t += dt; u.act -= dt;
      if (u.flash > 0) u.flash -= dt;
      if (u.shoot > 0) u.shoot -= dt;
      if (u.id === 'lamp') {
        if (u.act <= 0) {
          u.act = 9; u.shoot = 0.5;
          s.dews.push({ x: u.x + (rng() * 16 - 8), y: u.y - 30, ty: u.y - 6, vy: -45, age: 0 });
        }
      } else if (u.id === 'corn' || u.id === 'lotus') {
        if (u.act <= 0 && front(u.row, u.x, u.id === 'lotus')) {
          u.act = u.id === 'corn' ? 1.35 : 1.6; u.shoot = 0.25; sfx('shoot');
          s.shots.push({ kind: u.id, row: u.row, x: u.x + 10, y: u.y - 17, vx: 150 });
        }
      } else if (u.id === 'mia') {
        if (u.act <= 0 && front(u.row, u.x, false)) {
          u.act = 1.45; u.shoot = 0.3; sfx('shoot');
          [0, -13].forEach(function (o) { s.shots.push({ kind: 'mia', row: u.row, x: u.x + 10 + o, y: u.y - 17, vx: 180 }); });
        }
      } else if (u.id === 'nam') {
        if (u.act <= 0 && front(u.row, u.x, false)) {
          var tg = null;
          s.pests.forEach(function (p) { if (p.row === u.row && !p.dead && !p.under && !PESTS[p.type].fly && p.x > u.x - 8 && p.x < G.W - 8 && (!tg || p.x < tg.x)) tg = p; });
          if (tg) {
            var lead = tg.eating ? 0 : PESTS[tg.type].speed * 0.8;
            u.act = 2.6; u.shoot = 0.3; sfx('shoot');
            s.shots.push({ kind: 'spore', row: u.row, x: u.x, y: u.y - 22, x0: u.x, y0: u.y - 22, tx: tg.x - lead, age: 0 });
          }
        }
      } else if (u.id === 'ot') {
        if (u.t >= 0.8) {
          u.hp = 0;
          s.pests.forEach(function (p) { if (p.row === u.row) hurt(p, 1500); });
          fx('fire', u.x, u.y - 8); sfx('explode');
        }
      } else if (u.id === 'banana') {
        if (u.act <= 0 && !u.out && front(u.row, u.x, true)) {
          u.out = true; u.shoot = 0.3; sfx('shoot');
          s.shots.push({ kind: 'banana', row: u.row, x: u.x + 8, y: u.y - 17, vx: 120, owner: u, hit: {}, back: false });
        }
      } else if (u.id === 'durian') {
        if (u.act <= 0) {
          var any = false;
          s.pests.forEach(function (p) {
            if (p.row === u.row && !PESTS[p.type].fly && Math.abs(p.x - u.x) < 22 && !p.dead) { hurt(p, 20); any = true; }
          });
          if (any) { u.act = 0.7; u.shoot = 0.25; }
        }
      } else if (u.id === 'coconut') {
        if (u.t >= 0.9) {
          u.hp = 0;
          s.pests.forEach(function (p) {
            if (Math.abs(p.row - u.row) <= 1 && Math.abs(p.x - u.x) < G.CW * 1.6) hurt(p, 1800);
          });
          fx('boom', u.x, u.y - 12); sfx('explode');
        }
      }
    }

    function updateShot(b, dt) {
      var i, p;
      if (b.kind === 'spore') {
        b.age += dt;
        var f = Math.min(1, b.age / 0.8);
        b.x = b.x0 + (b.tx - b.x0) * f; b.y = b.y0 + 14 * f - Math.sin(f * Math.PI) * 42;
        if (f >= 1) {
          b.done = true; fx('spores', b.x, b.y); sfx('hit');
          s.pests.forEach(function (q) { if (q.row === b.row && !q.dead && !PESTS[q.type].fly && Math.abs(q.x - b.x) < 30) hurt(q, 45); });
        }
        return;
      }
      if (b.kind === 'banana') {
        b.x += b.vx * dt;
        if (!b.back && b.x > G.W - 14) { b.back = true; b.vx = -120; b.hit = {}; }
        for (i = 0; i < s.pests.length; i++) {
          p = s.pests[i];
          if (p.row === b.row && !p.dead && !b.hit[p.id] && Math.abs(p.x - b.x) < 9) { b.hit[p.id] = 1; hurt(p, 20, true); }
        }
        if (b.back && b.x <= b.owner.x) { b.done = true; b.owner.out = false; b.owner.act = 0.8; }
        return;
      }
      b.x += b.vx * dt;
      for (i = 0; i < s.pests.length; i++) {
        p = s.pests[i];
        if (p.row !== b.row || p.dead || p.under || (b.kind !== 'lotus' && PESTS[p.type].fly)) continue;
        if (Math.abs(p.x - b.x) < 9) {
          hurt(p, 20, true);
          if (b.kind === 'lotus') { if (!(p.slow > 0)) sfx('freeze'); p.slow = 4; }
          fx(b.kind === 'lotus' ? 'splashIce' : 'splash', b.x, b.y);
          b.done = true; return;
        }
      }
      if (b.x > G.W + 10) b.done = true;
    }

    function blocker(p) {
      var best = null, fly = PESTS[p.type].fly;
      for (var i = 0; i < s.units.length; i++) {
        var u = s.units[i], dx = p.x - u.x;
        if (u.row !== p.row || u.id === 'durian' || u.id === 'coconut' || u.id === 'ot' || (fly && u.id === 'bamboo')) continue;
        if (dx > -6 && dx < (PESTS[p.type].boss ? 28 : 19) && (!best || u.x > best.x)) best = u;
      }
      return best;
    }

    function updatePest(p, dt) {
      var d = PESTS[p.type], k = p.slow > 0 ? 0.5 : 1;
      p.t += dt * k;
      if (p.slow > 0) p.slow -= dt;
      if (p.flash > 0) p.flash -= dt;
      if (p.under) {
        p.x -= 24 * k * dt;
        if (p.x <= cellX(1) + 6) { p.under = false; fx('soil', p.x, p.y); sfx('dig'); }
        return;
      }
      if (d.boss && p.x < G.W - 20) {
        p.call -= dt * k;
        if (p.call <= 0) {
          p.call = 13; sfx('wave');
          [-1, 1].forEach(function (o) {
            var r = p.row + o;
            if (r >= 0 && r < G.ROWS) { addPest(d.boss, r, p.x + 6); fx('poof', p.x + 6, cellY(r) - 8); }
          });
        }
      }
      if (p.jump > 0) {
        p.jump -= dt;
        p.x -= (G.CW * 0.95 / 0.6) * dt;
        return;
      }
      var u = blocker(p);
      if (u && p.type === 'hopper' && !p.jumped) { p.jumped = true; p.jump = 0.6; return; }
      p.eating = !!u;
      if (u) {
        u.hp -= d.bite * k * dt; u.flash = 0.08;
        if (rng() < dt * 3) sfx('chomp');
      } else {
        var v = d.speed * (p.type === 'hopper' && p.jumped ? 0.55 : 1);
        p.x -= v * k * dt;
      }
      var dog = s.dogs[p.row];
      if (p.x < G.X0 - 2) {
        if (dog.state === 'ready') { dog.state = 'run'; sfx('bark'); }
        else if (dog.state === 'gone' && p.x < 34) { s.status = 'lose'; sfx('lose'); }
      }
    }

    function updateDog(dog, dt) {
      if (dog.state !== 'run') return;
      dog.x += 190 * dt;
      s.pests.forEach(function (p) {
        if (p.row !== dog.row || p.dead || p.under || p.x > dog.x + 8 || p.dogged) return;
        p.dogged = true;
        if (PESTS[p.type].boss) { p.x = Math.min(G.W - 40, p.x + 130); hurt(p, 1200); }
        else hurt(p, 1e9);
      });
      if (dog.x > G.W + 30) dog.state = 'gone';
    }

    s.update = function (dt) {
      if (s.status !== 'play') return;
      s.time += dt;
      for (var k in s.cd) if (s.cd[k] > 0) s.cd[k] -= dt;

      if (mod.belt) {
        s.beltT -= dt;
        if (s.beltT <= 0 && s.belt.length < 7) {
          s.beltT = 3.6;
          s.belt.push(level.units[Math.floor(rng() * level.units.length)]); 
        }
      }
      var sky = mod.belt || mod.noSky ? 0 : SKY[level.theme];
      if (sky) {
        s.skyT -= dt;
        if (s.skyT <= 0) {
          s.skyT = sky;
          var x = G.X0 + 20 + rng() * (G.CW * G.COLS - 40);
          s.dews.push({ x: x, y: 30, ty: G.Y0 + 30 + rng() * (G.CH * G.ROWS - 40), vy: 28, age: 0, sky: true });
        }
      }
      s.dews.forEach(function (d) {
        if (d.got) { d.got += dt; return; }
        d.age += dt;
        if (!d.sky) d.vy += 140 * dt;
        d.y = Math.min(d.ty, d.y + d.vy * dt);
        if (d.age > 9) s.collect(d);
      });
      s.dews = s.dews.filter(function (d) { return !(d.got > 0.45); });

      if (s.wave < waves.length) {
        if (s.wave > 0 && !s.pests.length && !s.queue.length && s.nextAt - s.time > 4) s.nextAt = s.time + 4;
        if (s.time >= s.nextAt) launchWave();
      }
      for (var i = s.queue.length - 1; i >= 0; i--) {
        var q = s.queue[i];
        if (s.time >= q.at) { addPest(q.type, q.row, G.W + 4 + rng() * 6); s.queue.splice(i, 1); }
      }

      s.units.forEach(function (u) { updateUnit(u, dt); });
      s.shots.forEach(function (b) { updateShot(b, dt); });
      s.pests.forEach(function (p) { if (!p.dead) updatePest(p, dt); });
      s.dogs.forEach(function (d) { updateDog(d, dt); });

      s.units.forEach(function (u) { if (u.hp <= 0 && u.id !== 'coconut' && u.id !== 'ot') fx('leaf', u.x, u.y - 10); });
      s.units = s.units.filter(function (u) { return u.hp > 0; });
      s.shots = s.shots.filter(function (b) { return !b.done && !(b.owner && b.owner.hp <= 0); });
      s.pests = s.pests.filter(function (p) { return !p.dead; });

      if (s.status === 'play' && s.wave >= waves.length && !s.queue.length && !s.pests.length) {
        s.status = 'win'; sfx('win');
      }
    };
    return s;
  }

  var api = { G: G, UNITS: UNITS, PESTS: PESTS, create: create, cellX: cellX, cellY: cellY };
  if (typeof module !== 'undefined') module.exports = api;
  root.Engine = api;
})(typeof window !== 'undefined' ? window : globalThis);
