/* Luật chơi: không đụng DOM, chạy được trong trình duyệt lẫn node. */
(function (root) {
  var G = { X0: 62, Y0: 50, CW: 42, CH: 43, COLS: 9, ROWS: 5, W: 480, H: 270 };

  var UNITS = {
    lamp:    { name: 'Vạn Thọ Đèn', cost: 50,  cd: 5,  hp: 300,  info: 'Hút ánh nắng: cứ 9 giây cho 25 nắng.' },
    corn:    { name: 'Bắp Liên Thanh', cost: 100, cd: 5,  hp: 300,  info: 'Bắn hạt bắp dọc hàng. Không với tới quái bay.' },
    bamboo:  { name: 'Rào Tre', cost: 50,  cd: 18, hp: 3600, info: 'Khóm tre rất dai, giữ chân địch. Quạ bay qua được.' },
    lotus:   { name: 'Sen Sương', cost: 175, cd: 7,  hp: 300,  info: 'Bắn giọt nước lạnh làm chậm. Bắn được quái bay.' },
    banana:  { name: 'Chuối Quăng', cost: 150, cd: 7,  hp: 300,  info: 'Quăng nải chuối bay đi rồi quay về, xuyên mọi địch.' },
    durian:  { name: 'Sầu Riêng Gai', cost: 125, cd: 7,  hp: 300,  info: 'Nằm sát đất, châm địch đi qua. Không bị gặm.' },
    coconut: { name: 'Dừa Nổ', cost: 150, cd: 25, hp: 9999, info: 'Nổ một phát, quét sạch vùng 3×3.' },
    mia:     { name: 'Mía Phóng', cost: 200, cd: 7,  hp: 300,  info: 'Phóng hai đốt mía liền tay. Không với tới quái bay.' },
    nam:     { name: 'Nấm Pháo', cost: 175, cd: 8,  hp: 300,  info: 'Câu bom bào tử nổ lan sang cả hàng bên. Vỏ cua không đỡ được.' },
    ot:      { name: 'Ớt Lửa', cost: 125, cd: 28, hp: 9999, info: 'Bùng lửa thiêu cả hàng sau 1 giây.' },
    scare:   { name: 'Bù Nhìn Rơm', cost: 100, cd: 12, hp: 300,  info: 'Tăng 30% sát thương cho cây tấn công trong 8 ô quanh nó.' },
    thorn:   { name: 'Tre Gai', cost: 75,  cd: 16, hp: 2200, info: 'Rào gai phản 35% sát thương mỗi khi bị gặm.' },
    clock:   { name: 'Hoa Mười Giờ', cost: 125, cd: 10, hp: 300,  info: 'Phấn hoa làm chậm 30% quái trong vùng 3×3 quanh nó.' },
    well:    { name: 'Giếng Nắng', cost: 125, cd: 12, hp: 300,  info: 'Hứng ánh nắng phản chiếu: 50 nắng mỗi 14 giây, không cần trời.' },
    aloe:    { name: 'Lô Hội', cost: 100, cd: 8, hp: 300, info: 'Tiết nhựa chữa lành cây xung quanh (vùng 3×3): mỗi giây hồi 3% máu, tối thiểu 12.' },
    pepper:  { name: 'Tiêu Xuyên', cost: 150, cd: 7, hp: 300, info: 'Bắn hạt tiêu xuyên qua mọi địch trên hàng. Không với tới quái bay.' },
    vine:    { name: 'Dây Leo Trói', cost: 75, cd: 10, hp: 300, info: 'Mỗi 9 giây trói chặt kẻ địch gần nhất trong 3 ô trước mặt 3 giây. Không trói được trùm và quái bay.' },
    lemon:   { name: 'Chanh Axit', cost: 175, cd: 8, hp: 300, info: 'Phun axit: địch bị ăn mòn 5 giây, chịu thêm 50% sát thương và đạn thẳng xuyên được mai cua.' },
    cactus:  { name: 'Xương Rồng', cost: 175, cd: 7, hp: 300, info: 'Bắn kim gai ra 3 hàng cùng lúc (hàng của nó và hai hàng kề bên). Không với tới quái bay.' },
    whip:    { name: 'Mướp Quật', cost: 125, cd: 8, hp: 400, info: 'Quật roi tầm gần (khoảng 2 ô), sát thương lớn và đẩy lùi kẻ địch. Không đẩy được trùm.' },
    mine:    { name: 'Khoai Mìn', cost: 25, cd: 20, hp: 300, info: 'Chôn dưới đất 10 giây rồi nổ khi có địch giẫm lên: sát thương lớn vùng nhỏ. Địch đi qua không gặm nó.' },
    trap:    { name: 'Hoa Ăn Thịt', cost: 150, cd: 14, hp: 300, info: 'Nuốt chửng một con (không phải trùm) ở sát trước mặt rồi nhai 15 giây.' },
    twin:    { name: 'Hướng Dương Đôi', cost: 150, cd: 7, hp: 300, info: 'Hai đầu hoa, mỗi lần cho gấp đôi nắng (50 mỗi 9 giây).' },
    repeat:  { name: 'Bắp Hai Nòng', cost: 200, cd: 6, hp: 300, info: 'Bắn liền hai hạt bắp mỗi lượt. Không với tới quái bay.' },
    triple:  { name: 'Bắp Ba Đầu', cost: 275, cd: 7, hp: 300, info: 'Ba đầu bắn ra 3 hàng cùng lúc (hàng của nó và hai hàng kề bên). Không với tới quái bay.' },
    namsang: { name: 'Nấm Sáng', cost: 25, cd: 4, hp: 300, info: 'Phun đốm sáng tầm ngắn (3 ô). Rẻ, hợp đánh đêm.' },
    domdom:  { name: 'Đèn Đom Đóm', cost: 25, cd: 5, hp: 300, info: 'Đom đóm gom nắng: cứ 11 giây cho 25 nắng, trồng được cả khi trời tối.' },
    quynh:   { name: 'Hoa Quỳnh', cost: 200, cd: 30, hp: 9999, info: 'Nở một lần dưới trăng: mọi quái trên sân mất 500 máu.' },
    trinhnu: { name: 'Trinh Nữ', cost: 75, cd: 14, hp: 300, info: 'Ru ngủ 8 giây con quái đầu tiên tới gần, rồi khép lá biến mất. Trùm không ngủ.' },
    namtrang:{ name: 'Nấm Trăng', cost: 100, cd: 10, hp: 300, info: 'Mỗi 8 giây dọa quái trước mặt (2 ô) lùi một ô. Trùm không sợ.' },
    denlong: { name: 'Đèn Lồng', cost: 50, cd: 8, hp: 300, info: 'Soi sáng, xua sương mù quanh nó.' },
    lily:    { name: 'Lá Súng', cost: 25, cd: 4, hp: 300, info: 'Chỉ trồng trên mặt nước. Cây thường muốn trồng trên nước phải đặt lên Lá Súng.', aqua: true },
    kelp:    { name: 'Tảo Quấn', cost: 125, cd: 18, hp: 300, info: 'Chỉ trồng trên nước. Kéo chìm một kẻ địch bước tới sát nó (trùm chỉ bị thương nặng), rồi biến mất.', aqua: true },
    cattail: { name: 'Cỏ Nến', cost: 225, cd: 9, hp: 300, info: 'Chỉ trồng trên nước. Bắn kim tự dẫn tới mọi hàng, trúng cả quái bay.', aqua: true },
    mangrove:{ name: 'Đước Gai', cost: 100, cd: 14, hp: 4500, info: 'Chỉ trồng trên ô bùn. Rễ chống rất dai, phản 35% sát thương mỗi khi bị gặm.', mud: true },
    reed:    { name: 'Sậy Phóng Lao', cost: 175, cd: 8, hp: 300, info: 'Chỉ trồng trên ô bùn. Phóng lao rất nhanh, sát thương lớn. Không với tới quái bay.', mud: true }
  };

  var PESTS = {
    mouse:    { name: 'Zombie Nón Lá', hp: 200,  speed: 9,   bite: 45,  info: 'Lính quèn, đi thành đàn.' },
    potmouse: { name: 'Zombie Nồi Đất', hp: 600, speed: 9, bite: 45,  info: 'Cái nồi đỡ được nhiều đòn.' },
    snail:    { name: 'Ốc Bươu', hp: 1100, speed: 5.5, bite: 50,  info: 'Chậm mà vỏ dày.' },
    hopper:   { name: 'Cào Cào', hp: 340,  speed: 17,  bite: 45,  info: 'Nhanh, nhảy qua cây đầu tiên gặp phải.' },
    beetle:   { name: 'Bọ Hung', hp: 1600, speed: 6,   bite: 90,  info: 'Xe tăng ủi vườn, gặm rất khỏe.' },
    crow:     { name: 'Quạ Đen', hp: 260,  speed: 10,  bite: 40,  info: 'Bay trên cao: chỉ Sen, Chuối, Dừa và Ớt trúng được. Bị thương nặng thì mất cánh, rơi xuống đất.', fly: true },
    ratking:  { name: 'Vua Chuột Cống', hp: 6000, speed: 3.4, bite: 180, info: 'Trùm. Vừa đi vừa gọi đàn em.', boss: 'mouse' },
    crab:     { name: 'Cua Đồng', hp: 700, speed: 7.5, bite: 60, info: 'Mai cứng: đạn bắn thẳng chỉ ăn 1/3. Dùng Nấm, Sầu Riêng hoặc đồ nổ.', shell: true },
    mole:     { name: 'Chuột Chũi', hp: 420, speed: 9, bite: 55, info: 'Đào ngầm tới sát nhà rồi mới trồi lên.' },
    wasp:     { name: 'Ong Bắp Cày', hp: 220, speed: 19, bite: 40, info: 'Bay rất nhanh. Cần Sen, Chuối, Dừa hoặc Ớt. Mất cánh thì rơi xuống đất.', fly: true },
    crowking: { name: 'Quạ Chúa', hp: 5000, speed: 4, bite: 140, info: 'Trùm bay. Gọi quái bay con. Cần thật nhiều Sen và Chuối.', fly: true, boss: 'crow', callEvery: 16 },
    crabking: { name: 'Cua Chúa', hp: 2600, speed: 3.6, bite: 120, info: 'Trùm. Mai cứng, gọi đàn cua. Đạn thẳng chỉ ăn 1/3.', shell: true, boss: 'crab' },
    moleking: { name: 'Chuột Chũi Chúa', hp: 4400, speed: 4.5, bite: 105, info: 'Trùm. Đào ngầm tới gần nhà rồi gọi đàn chuột chũi.', boss: 'mole', callEvery: 19, callCount: 1 },
    waspking: { name: 'Ong Chúa', hp: 4200, speed: 5, bite: 110, info: 'Trùm bay. Gọi đàn ong. Cần Sen, Chuối, Dừa hoặc Ớt.', fly: true, boss: 'wasp' },
    bombug:   { name: 'Bọ Nổ', hp: 380, speed: 11, bite: 50, info: 'Chết là nổ: cây trong vùng 3×3 quanh nó bị thương nặng. Hạ từ xa!' },
    medic:    { name: 'Chuột Y Sĩ', hp: 300, speed: 8, bite: 35, info: 'Hồi máu cho đồng bọn đứng gần. Nên diệt trước.', heal: true },
    leech:    { name: 'Đỉa Hút Nắng', hp: 520, speed: 6.5, bite: 30, info: 'Còn sống là còn hút nắng của mày: 0.8 nắng mỗi giây mỗi con.', drain: 0.8 },
    beetleking: { name: 'Bọ Hung Chúa', hp: 7000, speed: 3.2, bite: 200, info: 'Trùm giáp dày, gọi đàn Bọ Nổ. Đạn thẳng chỉ ăn 1/3. Dùng nấm, sầu riêng hoặc đồ nổ.', shell: true, boss: 'bombug', callEvery: 14 },
    snailking: { name: 'Ốc Chúa Hút Nắng', hp: 9000, speed: 2.4, bite: 150, info: 'Trùm chậm mà trâu. Hút nắng (2/giây) và gọi Chuột Y Sĩ hồi máu cho cả đàn.', boss: 'medic', callEvery: 17, drain: 2 }
  };

  PESTS.thung = { hp: 500, speed: 8, bite: 45, aqua: true };
  PESTS.lan = { hp: 260, speed: 10, bite: 40, aqua: true, dive: true };
  PESTS.catre = { hp: 420, speed: 14, bite: 55, aqua: true, leap: true };
  PESTS.denbay = { hp: 300, speed: 7, bite: 40, fly: true };
  var RENAME = {
    mouse: ['Zombie Nón Lá', 'Lính quèn, đi thành đàn.'], potmouse: ['Zombie Nồi Đất', 'Cái nồi đỡ được nhiều đòn.'],
    snail: ['Zombie Vác Vỏ Ốc', 'Chậm mà trâu.'], hopper: ['Zombie Cà Kheo', 'Nhanh, bước qua cây đầu tiên gặp phải.'],
    beetle: ['Zombie Nong Tre', 'Cầm nong tre che chắn, gặm rất khỏe.'], crow: ['Zombie Thả Diều', 'Bay trên cao. Bị thương nặng thì rơi xuống đất.'],
    ratking: ['Vua Bù Nhìn', 'Trùm. Vừa đi vừa gọi đàn em.'], crab: ['Zombie Mai Cua', 'Mai cứng: đạn bắn thẳng chỉ ăn 1/3. Dùng nấm, sầu riêng hoặc đồ nổ.'],
    mole: ['Zombie Đào Đất', 'Đào ngầm tới sát nhà rồi mới chui lên.'], wasp: ['Zombie Chuồn Chuồn', 'Bay rất nhanh.'],
    crowking: ['Trùm Diều Quạ', 'Trùm bay, gọi thêm zombie thả diều.'], crabking: ['Trùm Giáp Cua', 'Trùm mai cứng. Đạn thẳng chỉ ăn 1/3.'],
    moleking: ['Trùm Đào Đất', 'Trùm chui đất, gọi đàn đào đất.'], waspking: ['Ong Chúa', 'Trùm bay, gọi đàn chuồn chuồn.'],
    bombug: ['Zombie Vác Pháo', 'Chết là pháo nổ: cây quanh nó bị thương nặng. Hạ từ xa!'], medic: ['Zombie Y Sĩ', 'Hồi máu cho đồng bọn đứng gần. Nên diệt trước.'],
    leech: ['Zombie Bầu Đỉa', 'Còn sống là còn hút nắng.'], beetleking: ['Trùm Trống Đồng', 'Trùm giáp dày. Đạn thẳng chỉ ăn 1/3.'],
    snailking: ['Trùm Ốc Nắng', 'Trùm chậm mà trâu, hút nắng và gọi y sĩ.'],
    thung: ['Zombie Thuyền Thúng', 'Chèo thúng trên nước, khá bền.'], lan: ['Zombie Ống Sậy', 'Lặn dưới nước, đạn thẳng không trúng cho tới khi trồi lên gặm.'],
    catre: ['Zombie Cá Trê', 'Cưỡi cá trê, phóng qua cây đầu tiên.'], denbay: ['Zombie Đèn Trời', 'Bay chậm theo đèn trời.']
  };
  Object.keys(RENAME).forEach(function (k) { PESTS[k].name = RENAME[k][0]; PESTS[k].info = RENAME[k][1]; });

  var SKY = { day: 7, dusk: 8, night: 12, rain: 16, swamp: 11, snow: 9, pool: 7 };

  function cellX(c) { return G.X0 + c * G.CW + G.CW / 2; }
  function cellY(r) { return G.Y0 + r * G.CH + G.CH - 6; }

  function create(level, deck, rng, opts) {
    rng = rng || Math.random;
    var mod = level.mod || {}, hpMul = (opts && opts.hp) || 1, waves = level.waves.slice();
    var s = {
      level: level, deck: deck.slice(), dew: level.startDew, time: 0, status: 'play',
      units: [], pests: [], shots: [], dews: [], ev: [], queue: [], cd: {},
      dogs: [], wave: 0, nextAt: waves[0].at, skyT: 4, uid: 0, waves: waves, belt: [], beltT: 0.5, rocks: mod.rocks || [], water: mod.water || [], mud: mod.mud || [],
      hpMul: hpMul
    };
    for (var r = 0; r < G.ROWS; r++) s.dogs.push({ row: r, x: 46, state: 'ready' });

    function sfx(n) { s.ev.push({ t: 'sfx', n: n }); }
    function fx(kind, x, y) { s.ev.push({ t: kind, x: x, y: y }); }

    s.rockAt = function (col, row) { return s.rocks.some(function (r) { return r[0] === col && r[1] === row; }); };
    var AQUA = { lily: 1, kelp: 1, cattail: 1 }, MUDONLY = { mangrove: 1, reed: 1 };
    s.isWater = function (row) { return s.water.indexOf(row) >= 0; };
    s.isMud = function (col, row) { return s.mud.some(function (m) { return m[0] === col && m[1] === row; }); };
    s.padAt = function (col, row) {
      for (var i = 0; i < s.units.length; i++) if (s.units[i].col === col && s.units[i].row === row && s.units[i].id === 'lily') return s.units[i];
      return null;
    };
    /* ô đang có gì: ưu tiên cây trồng, không có thì mới tới Lá Súng bên dưới */
    s.unitAt = function (col, row) {
      var pad = null;
      for (var i = 0; i < s.units.length; i++) {
        var u = s.units[i];
        if (u.col !== col || u.row !== row) continue;
        if (u.id === 'lily') pad = u; else return u;
      }
      return pad;
    };
    /* luật địa hình: cây nước chỉ trên nước, cây thường trên nước phải có Lá Súng, cây bùn chỉ trên ô bùn */
    s.fits = function (id, col, row) {
      if (col < 0 || col >= G.COLS || row < 0 || row >= G.ROWS || s.rockAt(col, row)) return false;
      var top = null, pad = s.padAt(col, row), water = s.isWater(row);
      for (var i = 0; i < s.units.length; i++) if (s.units[i].col === col && s.units[i].row === row && s.units[i].id !== 'lily') top = s.units[i];
      if (MUDONLY[id] && !s.isMud(col, row)) return false;
      if (AQUA[id]) return water && !pad && !top;
      if (water) return !!pad && !top;
      return !top;
    };
    s.canPlace = function (id, col, row) {
      return s.status === 'play' &&
        (mod.belt ? s.belt.indexOf(id) >= 0 : s.dew >= UNITS[id].cost && !(s.cd[id] > 0)) && s.fits(id, col, row);
    };
    s.place = function (id, col, row) {
      if (!s.canPlace(id, col, row)) return false;
      var d = UNITS[id];
      if (mod.belt) s.belt.splice(s.belt.indexOf(id), 1); else { s.dew -= d.cost; s.cd[id] = d.cd; }
      s.units.push({ id: id, col: col, row: row, x: cellX(col), y: cellY(row), hp: d.hp, max: d.hp,
        t: 0, act: id === 'lamp' || id === 'twin' || id === 'domdom' ? 5 : id === 'well' ? 8 : id === 'namtrang' ? 2 : 0.6, flash: 0, shoot: 0, out: false, seed: rng() * 10, buff: 1, chew: 0 });
      sfx('plant_' + id); fx('soil', cellX(col), cellY(row));
      return true;
    };
    s.remove = function (col, row) {
      var u = s.unitAt(col, row);
      if (!u) return false;
      s.units.splice(s.units.indexOf(u), 1); sfx('dig'); fx('soil', u.x, u.y);
      s.ev.push({ t: 'uproot', x: u.x, y: u.y, id: u.id });
      return true;
    };
    s.collect = function (d) {
      if (d.got) return;
      d.got = 0.001; s.dew += d.value || 25; sfx('dew');
    };

    function addPest(type, row, x) {
      var d = PESTS[type];
      var hp = d.hp * s.hpMul;
      var p = { id: ++s.uid, type: type, row: row, x: x, y: cellY(row), hp: hp, max: hp, under: type === 'mole' || type === 'moleking',
        t: rng() * 10, slow: 0, flash: 0, eating: false, jumped: false, jump: 0, call: 9, pollen: false, enraged: false };
      s.pests.push(p);
      return p;
    }
    s.addPest = addPest;

    function pickRow(type) {
      var load = [], r, d = PESTS[type];
      for (r = 0; r < G.ROWS; r++) load.push(rng() * 700 + (s.water.length && !d.fly && s.isWater(r) !== !!d.aqua ? 1e9 : 0));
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
        s.queue.push({ type: type, row: pickRow(type), at: s.time + k * spread / list.length + rng() });
      });
      if (w.big) { fx('big', 0, 0); sfx('wave'); }
      s.wave++;
      if (level.endless) { s.hpMul = hpMul * (1 + s.wave * 0.045); waves.push(level.endless(waves.length, rng)); }
      if (s.wave < waves.length) s.nextAt = s.time + (waves[s.wave].at - w.at);
    }

    /* sát thương nổ: đánh dấu để hình vẽ cho quái cháy đen */
    function blast(p, dmg) { if (p.under || p.dead) return; p.burn = 0.9; hurt(p, dmg); }
    function hurt(p, dmg, direct) {
      if (p.under) return;
      if (p.acid > 0) dmg *= 1.5;
      if (direct && PESTS[p.type].shell && !(p.acid > 0)) dmg /= 3;
      p.hp -= dmg; p.flash = 0.1;
      if (p.hp <= 0 && !p.dead) {
        p.dead = true; sfx('die_' + p.type);
        if (p.type === 'bombug') {
          /* Bọ Nổ: chết là nổ, làm cây xung quanh bị thương */
          fx('pop', p.x, p.y - 10); sfx('explode');
          s.units.forEach(function (u) {
            if (Math.abs(u.row - p.row) <= 1 && Math.abs(u.x - p.x) < G.CW * 1.6 && u.hp < 9000) { u.hp -= 220; u.flash = 0.3; }
          });
        }
      }
    }
    /* quái bay mất cánh (dưới 25% máu) thì rơi xuống đất và coi như quái đi bộ */
    function isFly(p) { return !!PESTS[p.type].fly && !p.grounded; }
    function hidden(p) { return !!PESTS[p.type].dive && !p.eating; }
    function front(row, fromX, flyOk) {
      for (var i = 0; i < s.pests.length; i++) {
        var p = s.pests[i];
        if (p.row === row && !p.dead && !p.under && !hidden(p) && p.x > fromX - 8 && p.x < G.W - 8 && (flyOk || !isFly(p))) return true;
      }
      return false;
    }

    function nearScare(u) {
      for (var i = 0; i < s.units.length; i++) {
        var q = s.units[i];
        if (q.id === 'scare' && q !== u && Math.abs(q.row - u.row) <= 1 && Math.abs(q.col - u.col) <= 1) return true;
      }
      return false;
    }

    function updateUnit(u, dt) {
      u.t += dt; u.act -= dt;
      if (u.flash > 0) u.flash -= dt;
      if (u.shoot > 0) u.shoot -= dt;
      if (u.healed > 0) u.healed -= dt;
      u.buff = 1;
      if (u.id === 'repeat' || u.id === 'triple' || u.id === 'reed' || u.id === 'cattail' || u.id === 'cactus' || u.id === 'whip' || u.id === 'pepper' || u.id === 'lemon' || u.id === 'corn' || u.id === 'lotus' || u.id === 'mia' || u.id === 'nam' || u.id === 'banana' ||
          u.id === 'durian' || u.id === 'coconut' || u.id === 'ot') u.buff = nearScare(u) ? 1.3 : 1;
      var m = u.buff;
      if (u.id === 'namsang') {
        if (u.act <= 0) {
          var near = s.pests.some(function (p) { return p.row === u.row && !p.dead && !p.under && !hidden(p) && !isFly(p) && p.x > u.x - 8 && p.x < u.x + G.CW * 3.2; });
          if (near) { u.act = 1.4; u.shoot = 0.25; sfx('shoot_nam'); s.shots.push({ kind: 'puff', row: u.row, x: u.x + 8, y: u.y - 14, vx: 130, dmg: 18, max: u.x + G.CW * 3.3 }); }
        }
      } else if (u.id === 'domdom') {
        if (u.act <= 0) { u.act = 11; u.shoot = 0.5; s.dews.push({ x: u.x + (rng() * 16 - 8), y: u.y - 30, ty: u.y - 6, vy: -45, age: 0 }); sfx('make_lamp'); }
      } else if (u.id === 'quynh') {
        if (u.t >= 1.2) { u.hp = 0; s.pests.forEach(function (p) { if (p.x < G.W) blast(p, 500); }); fx('boom', u.x, u.y - 14); sfx('boom_coconut'); }
      } else if (u.id === 'trinhnu') {
        var sl = null;
        s.pests.forEach(function (p) { if (p.row === u.row && !p.dead && !p.under && !isFly(p) && !PESTS[p.type].boss && !(p.sleep > 0) && Math.abs(p.x - u.x) < G.CW * 0.95 && (!sl || p.x < sl.x)) sl = p; });
        if (sl) { sl.sleep = 8; sl.eating = false; u.hp = 0; fx('spores', sl.x, sl.y - 14); sfx('vine'); }
      } else if (u.id === 'namtrang') {
        if (u.act <= 0) {
          var sc = 0;
          s.pests.forEach(function (p) { if (p.row === u.row && !p.dead && !p.under && !PESTS[p.type].boss && p.x > u.x - 8 && p.x < u.x + G.CW * 2.2) { p.x = Math.min(G.W - 8, p.x + G.CW); sc++; } });
          if (sc) { u.act = 8; u.shoot = 0.5; fx('spores', u.x + 20, u.y - 14); sfx('freeze'); }
        }
      } else if (u.id === 'lamp' || u.id === 'twin') {
        if (u.act <= 0) {
          u.act = 9; u.shoot = 0.5;
          s.dews.push({ x: u.x + (rng() * 16 - 8), y: u.y - 30, ty: u.y - 6, vy: -45, age: 0 }); sfx('make_lamp');
          if (u.id === 'twin') s.dews.push({ x: u.x + (rng() * 16 - 8), y: u.y - 34, ty: u.y - 6, vy: -45, age: 0 });
        }
      } else if (u.id === 'well') {
        if (u.act <= 0) {
          u.act = 14; u.shoot = 0.5;
          s.dews.push({ x: u.x, y: u.y - 28, ty: u.y - 6, vy: 0, age: 0, value: 50, big: true }); sfx('make_well');
        }
      } else if (u.id === 'corn' || u.id === 'lotus') {
        if (u.act <= 0 && front(u.row, u.x, u.id === 'lotus')) {
          u.act = u.id === 'corn' ? 1.35 : 1.6; u.shoot = 0.25; sfx('shoot_' + u.id);
          s.shots.push({ kind: u.id, row: u.row, x: u.x + 10, y: u.y - 17, vx: 150, dmg: 20 * m });
        }
      } else if (u.id === 'pepper' || u.id === 'lemon') {
        if (u.act <= 0 && front(u.row, u.x, false)) {
          u.act = u.id === 'pepper' ? 1.7 : 1.8; u.shoot = 0.25; sfx('shoot_' + u.id);
          s.shots.push(u.id === 'pepper'
            ? { kind: 'pepper', row: u.row, x: u.x + 10, y: u.y - 17, vx: 170, dmg: 18 * m, hit: {} }
            : { kind: 'acid', row: u.row, x: u.x + 10, y: u.y - 17, vx: 140, dmg: 14 * m });
        }
      } else if (u.id === 'repeat') {
        if (u.act <= 0 && front(u.row, u.x, false)) {
          u.act = 1.35; u.shoot = 0.25; sfx('shoot_corn');
          [0, -12].forEach(function (o) { s.shots.push({ kind: 'corn', row: u.row, x: u.x + 10 + o, y: u.y - 17, vx: 150, dmg: 20 * m }); });
        }
      } else if (u.id === 'triple') {
        if (u.act <= 0) {
          var any3t = false;
          [-1, 0, 1].forEach(function (o) {
            var r3 = u.row + o;
            if (r3 < 0 || r3 >= G.ROWS || !front(r3, u.x, false)) return;
            any3t = true;
            s.shots.push({ kind: 'corn', row: r3, x: u.x + 10, y: cellY(r3) - 17, vx: 150, dmg: 20 * m });
          });
          if (any3t) { u.act = 1.5; u.shoot = 0.25; sfx('shoot_corn'); }
        }
      } else if (u.id === 'reed') {
        if (u.act <= 0 && front(u.row, u.x, false)) {
          u.act = 1.0; u.shoot = 0.25; sfx('shoot_reed');
          s.shots.push({ kind: 'reed', row: u.row, x: u.x + 8, y: u.y - 22, vx: 230, dmg: 34 * m });
        }
      } else if (u.id === 'cattail') {
        /* Cỏ Nến: kim tự dẫn, bắn mọi hàng, trúng cả quái bay */
        if (u.act <= 0) {
          var ctg = null;
          s.pests.forEach(function (p) { if (!p.dead && !p.under && p.x > u.x - 8 && p.x < G.W - 8 && (!ctg || p.x < ctg.x)) ctg = p; });
          if (ctg) { u.act = 0.9; u.shoot = 0.25; sfx('shoot_cattail'); s.shots.push({ kind: 'spike', row: u.row, x: u.x, y: u.y - 22, vx: 0, tid: ctg.id, dmg: 16 * m, sp: 190, ang: 0 }); }
        }
      } else if (u.id === 'kelp') {
        /* Tảo Quấn: kéo chìm kẻ địch bước tới sát nó */
        var kt = null;
        s.pests.forEach(function (p) { if (p.row === u.row && !p.dead && !p.under && !isFly(p) && Math.abs(p.x - u.x) < G.CW * 0.9 && (!kt || p.x < kt.x)) kt = p; });
        if (kt) {
          if (PESTS[kt.type].boss) hurt(kt, 1500); else { kt.dead = true; fx('poof', kt.x, kt.y - 10); }
          fx('kelp', kt.x, kt.y); sfx('kelp'); u.hp = 0;
        }
      } else if (u.id === 'cactus') {
        /* Xương Rồng: bắn kim ra 3 hàng, hàng nào có địch mới bắn hàng đó */
        if (u.act <= 0) {
          var any3 = false;
          [-1, 0, 1].forEach(function (o) {
            var r2 = u.row + o;
            if (r2 < 0 || r2 >= G.ROWS || !front(r2, u.x, true)) return;
            any3 = true;
            s.shots.push({ kind: 'needle', row: r2, x: u.x + 8, y: cellY(r2) - 17, vx: 160, dmg: 14 * m });
          });
          if (any3) { u.act = 1.9; u.shoot = 0.3; sfx('shoot_cactus'); }
        }
      } else if (u.id === 'whip') {
        /* Mướp Quật: quật roi tầm gần, đẩy lùi */
        if (u.act <= 0) {
          var hit = 0;
          s.pests.forEach(function (p) {
            if (p.row !== u.row || p.dead || p.under || isFly(p) || p.x < u.x - 4 || p.x > u.x + G.CW * 1.9) return;
            hurt(p, 60 * m, true); hit++;
            if (!PESTS[p.type].boss && !p.dead) p.x = Math.min(G.W - 8, p.x + 16);
          });
          if (hit) { u.act = 1.2; u.shoot = 0.35; sfx('shoot_whip'); fx('whip', u.x + 20, u.y - 12); }
        }
      } else if (u.id === 'mine') {
        /* Khoai Mìn: chôn 10 giây rồi nổ khi có địch giẫm lên */
        if (u.t >= 10) {
          var stepped = false;
          s.pests.forEach(function (p) { if (p.row === u.row && !p.dead && !p.under && !isFly(p) && Math.abs(p.x - u.x) < 16) stepped = true; });
          if (stepped) {
            u.hp = 0;
            s.pests.forEach(function (p) { if (Math.abs(p.row - u.row) <= 1 && Math.abs(p.x - u.x) < G.CW * 1.3) blast(p, 900 * m); });
            fx('pop', u.x, u.y - 8); sfx('explode');
          }
        }
      } else if (u.id === 'trap') {
        /* Hoa Ăn Thịt: nuốt chửng một con rồi nhai */
        if (u.chew > 0) { u.chew -= dt; if (u.chew <= 0) u.shoot = 0.3; }
        else {
          var prey = null;
          s.pests.forEach(function (p) {
            if (p.row === u.row && !p.dead && !p.under && !isFly(p) && !PESTS[p.type].boss && p.x > u.x - 4 && p.x < u.x + G.CW * 1.5 && (!prey || p.x < prey.x)) prey = p;
          });
          if (prey) { prey.dead = true; fx('poof', prey.x, prey.y - 10); fx('gulp', u.x, u.y - 12); sfx('gulp'); u.chew = 15; u.shoot = 0.5; }
        }
      } else if (u.id === 'aloe') {
        if (u.act <= 0) {
          u.act = 1; u.shoot = 0.3; var healedAny = false;
          s.units.forEach(function (q) {
            if (q === u || q.max >= 9000 || q.hp >= q.max || Math.abs(q.row - u.row) > 1 || Math.abs(q.col - u.col) > 1) return;
            q.hp = Math.min(q.max, q.hp + Math.max(12, q.max * 0.03)); q.healed = 0.6; healedAny = true;
          });
          if (healedAny) sfx('heal');
        }
      } else if (u.id === 'vine') {
        if (u.act <= 0) {
          var tgt = null;
          s.pests.forEach(function (p) {
            var pd = PESTS[p.type];
            if (p.row === u.row && !p.dead && !p.under && !isFly(p) && !pd.boss && !(p.root > 0) && p.x > u.x && p.x < u.x + G.CW * 3.2 && (!tgt || p.x < tgt.x)) tgt = p;
          });
          if (tgt) { tgt.root = 3; u.act = 9; u.shoot = 0.4; sfx('vine'); fx('vine', tgt.x, tgt.y); }
        }
      } else if (u.id === 'mia') {
        if (u.act <= 0 && front(u.row, u.x, false)) {
          u.act = 1.45; u.shoot = 0.3; sfx('shoot_' + u.id);
          [0, -13].forEach(function (o) { s.shots.push({ kind: 'mia', row: u.row, x: u.x + 10 + o, y: u.y - 17, vx: 180, dmg: 20 * m }); });
        }
      } else if (u.id === 'nam') {
        if (u.act <= 0 && front(u.row, u.x, false)) {
          var tg = null;
          s.pests.forEach(function (p) { if (p.row === u.row && !p.dead && !p.under && !isFly(p) && p.x > u.x - 8 && p.x < G.W - 8 && (!tg || p.x < tg.x)) tg = p; });
          if (tg) {
            var lead = tg.eating ? 0 : PESTS[tg.type].speed * 0.8;
            u.act = 2.6; u.shoot = 0.3; sfx('shoot_' + u.id);
            s.shots.push({ kind: 'spore', row: u.row, x: u.x, y: u.y - 22, x0: u.x, y0: u.y - 22, tx: tg.x - lead, age: 0, dmg: 45 * m });
          }
        }
      } else if (u.id === 'ot') {
        if (u.t >= 0.8) {
          u.hp = 0;
          s.pests.forEach(function (p) { if (p.row === u.row) blast(p, 1500 * m); });
          fx('fire', u.x, u.y - 8); sfx('fire_ot');
        }
      } else if (u.id === 'banana') {
        if (u.act <= 0 && !u.out && front(u.row, u.x, true)) {
          u.out = true; u.shoot = 0.3; sfx('shoot_' + u.id);
          s.shots.push({ kind: 'banana', row: u.row, x: u.x + 8, y: u.y - 17, vx: 120, owner: u, hit: {}, back: false, dmg: 20 * m });
        }
      } else if (u.id === 'durian') {
        if (u.act <= 0) {
          var any = false;
          s.pests.forEach(function (p) {
            if (p.row === u.row && !isFly(p) && Math.abs(p.x - u.x) < 22 && !p.dead) { hurt(p, 20 * m); any = true; }
          });
          if (any) { u.act = 0.7; u.shoot = 0.25; sfx('prick'); }
        }
      } else if (u.id === 'coconut') {
        if (u.t >= 0.9) {
          u.hp = 0;
          s.pests.forEach(function (p) {
            if (Math.abs(p.row - u.row) <= 1 && Math.abs(p.x - u.x) < G.CW * 1.6) blast(p, 1800 * m);
          });
          fx('boom', u.x, u.y - 12); sfx('boom_coconut');
        }
      }
    }

    function updateShot(b, dt) {
      var i, p;
      if (b.kind === 'spike') {
        var st = null;
        for (i = 0; i < s.pests.length; i++) if (s.pests[i].id === b.tid && !s.pests[i].dead) st = s.pests[i];
        if (!st) {
          var bd = 1e9;
          for (i = 0; i < s.pests.length; i++) {
            p = s.pests[i];
            if (p.dead || p.under) continue;
            var dd = Math.abs(p.x - b.x) + Math.abs(p.y - b.y);
            if (dd < bd) { bd = dd; st = p; }
          }
        }
        if (!st) { b.done = true; return; }
        b.tid = st.id;
        var sdx = st.x - b.x, sdy = (st.y - 12) - b.y, sd = Math.sqrt(sdx * sdx + sdy * sdy) || 1, sstep = b.sp * dt;
        b.ang = Math.atan2(sdy, sdx);
        if (sd <= sstep + 6) { hurt(st, b.dmg || 16, true); fx('splash', b.x, b.y); b.done = true; }
        else { b.x += sdx / sd * sstep; b.y += sdy / sd * sstep; }
        return;
      }
      if (b.kind === 'spore') {
        b.age += dt;
        var f = Math.min(1, b.age / 0.8);
        b.x = b.x0 + (b.tx - b.x0) * f; b.y = b.y0 + 14 * f - Math.sin(f * Math.PI) * 42;
        if (f >= 1) {
          b.done = true; fx('spores', b.x, b.y); sfx('hit');
          s.pests.forEach(function (q) {
            if (q.dead || isFly(q) || Math.abs(q.row - b.row) > 1 || Math.abs(q.x - b.x) >= 30) return;
            hurt(q, (b.dmg || 45) * (q.row === b.row ? 1 : 0.65));
          });
        }
        return;
      }
      if (b.kind === 'banana') {
        b.x += b.vx * dt;
        if (!b.back && b.x > G.W - 14) { b.back = true; b.vx = -120; b.hit = {}; }
        for (i = 0; i < s.pests.length; i++) {
          p = s.pests[i];
          if (p.row === b.row && !p.dead && !b.hit[p.id] && Math.abs(p.x - b.x) < 9) { b.hit[p.id] = 1; hurt(p, b.dmg || 20, true); }
        }
        if (b.back && b.x <= b.owner.x) { b.done = true; b.owner.out = false; b.owner.act = 0.8; }
        return;
      }
      if (b.kind === 'pepper') {
        b.x += b.vx * dt;
        for (i = 0; i < s.pests.length; i++) {
          p = s.pests[i];
          if (p.row === b.row && !p.dead && !p.under && !hidden(p) && !isFly(p) && !b.hit[p.id] && Math.abs(p.x - b.x) < 9) {
            b.hit[p.id] = 1; hurt(p, b.dmg || 18, true); fx('splash', b.x, b.y);
          }
        }
        if (b.x > G.W + 10) b.done = true;
        return;
      }
      b.x += b.vx * dt;
      if (b.max && b.x > b.max) b.done = true;
      for (i = 0; i < s.pests.length; i++) {
        p = s.pests[i];
        if (p.row !== b.row || p.dead || p.under || hidden(p) || (b.kind !== 'lotus' && b.kind !== 'needle' && isFly(p))) continue;
        if (Math.abs(p.x - b.x) < 9) {
          if (b.kind === 'acid') { p.acid = 5; fx('splashAcid', b.x, b.y); sfx('acid'); }
          hurt(p, b.dmg || 20, true);
          if (b.kind === 'lotus') { if (!(p.slow > 0)) sfx('freeze'); p.slow = 4; }
          fx(b.kind === 'lotus' ? 'splashIce' : 'splash', b.x, b.y);
          b.done = true; return;
        }
      }
      if (b.x > G.W + 10) b.done = true;
    }

    function blocker(p) {
      var best = null, fly = isFly(p);
      for (var i = 0; i < s.units.length; i++) {
        var u = s.units[i], dx = p.x - u.x;
        if (u.row !== p.row || u.id === 'durian' || u.id === 'mine' || u.id === 'kelp' || u.id === 'coconut' || u.id === 'ot' || u.id === 'quynh' || u.id === 'trinhnu' || (fly && u.id === 'bamboo')) continue;
        if (dx > -6 && dx < (PESTS[p.type].boss ? 28 : 19) && (!best || u.x > best.x || (u.x === best.x && best.id === 'lily'))) best = u;
      }
      return best;
    }

    function updatePest(p, dt) {
      var d = PESTS[p.type], k = p.slow > 0 ? 0.5 : 1;
      if (p.slow > 0) p.slow -= dt;
      if (p.flash > 0) p.flash -= dt;
      if (p.acid > 0) p.acid -= dt;
      if (p.sleep > 0) { p.sleep -= dt; p.eating = false; return; }
      if (p.root > 0) p.root -= dt;
      if (p.under) {
        p.t += dt * k;
        p.x -= 24 * k * dt;
        if (p.x <= cellX(d.boss ? 3 : 1) + 6) { p.under = false; fx('soil', p.x, p.y); sfx('dig'); }
        return;
      }
      var ratio = p.hp / p.max;
      if (d.fly && !d.boss && !p.grounded && ratio < 0.25) { p.grounded = true; p.fallT = 0; fx('thud', p.x, p.y); sfx('land'); }
      if (p.grounded && p.fallT < 0.5) p.fallT += dt;
      /* bị thương thì chậm lại: què rồi lết; quái bay rơi xuống chỉ còn đi bộ */
      var limp = d.boss ? (ratio < 0.25 ? 0.9 : 1) : ratio < 0.25 ? 0.5 : ratio < 0.5 ? 0.85 : 1;
      if (p.grounded) limp *= 0.6;
      if (s.mud.length && !isFly(p) && s.isMud(Math.floor((p.x - G.X0) / G.CW), p.row)) limp *= 0.65;
      var pollen = false;
      for (var fi = 0; fi < s.units.length; fi++) {
        var fu = s.units[fi];
        if (fu.id === 'clock' && Math.abs(fu.row - p.row) <= 1 && Math.abs(fu.x - p.x) < G.CW * 1.15) { pollen = true; break; }
      }
      p.pollen = pollen;
      if (pollen && p.slow <= 0) k = 0.7;
      var enraged = !!(mod.bloodmoon && !d.boss && p.hp > 0 && p.hp <= p.max / 2);
      p.enraged = enraged;
      if (enraged) k *= 1.15;
      p.t += dt * k;
      if (p.healed > 0) p.healed -= dt;
      if (p.snd > 0) p.snd -= dt;
      if (d.heal) {
        /* Chuột Y Sĩ: hồi máu cho đồng bọn trong vùng quanh nó */
        s.pests.forEach(function (q) {
          if (q === p || q.dead || q.under || q.hp >= q.max || Math.abs(q.row - p.row) > 1 || Math.abs(q.x - p.x) > 70) return;
          q.hp = Math.min(q.max, q.hp + Math.min(q.max * 0.04, 30) * dt); q.healed = 0.3;
          if (!(p.snd > 0)) { p.snd = 2.5; sfx('heal_medic'); }
        });
      }
      if (d.boss && p.x < G.W - 20) {
        p.call -= dt * k;
        if (p.call <= 0) {
          p.call = d.callEvery || 13; sfx('wave');
          [-1, 1].forEach(function (o) {
            if (d.callCount === 1 && o === 1) return;
            var r = d.callCount === 1 ? p.row : p.row + o;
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
      if (u && (p.type === 'hopper' || d.leap) && !p.jumped) { p.jumped = true; p.jump = 0.6; sfx('jump'); return; }
      p.eating = !!u;
      if (u) {
        u.hp -= d.bite * k * dt; u.flash = 0.08;
        if (u.id === 'thorn' || u.id === 'mangrove') { hurt(p, d.bite * 0.35 * k * dt); if (p.dead) return; }
        if (rng() < dt * 3) sfx('bite_' + p.type);
      } else {
        var v = d.speed * (p.type === 'hopper' && p.jumped ? 0.55 : 1);
        if (!(p.root > 0)) p.x -= v * k * limp * dt;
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
        if (s.time >= q.at) { addPest(q.type, q.row, G.W + 4 + rng() * 6); s.queue.splice(i, 1); if (PESTS[q.type].fly || PESTS[q.type].boss) sfx('spawn_' + q.type); }
      }

      if (!mod.belt) s.pests.forEach(function (p) {
        var dr = PESTS[p.type].drain;
        if (dr && !p.dead && p.x < G.W - 6) {
          s.dew = Math.max(0, s.dew - dr * dt);
          p.snd = (p.snd || 0) - dt;
          if (p.snd <= 0 && s.dew > 0) { p.snd = 3 + rng() * 2; sfx('drain'); }
        }
      });
      s.units.forEach(function (u) { updateUnit(u, dt); });
      s.shots.forEach(function (b) { updateShot(b, dt); });
      s.pests.forEach(function (p) { if (!p.dead) updatePest(p, dt); });
      s.dogs.forEach(function (d) { updateDog(d, dt); });

      /* cây thường trên nước mà Lá Súng đã mất thì chìm */
      if (s.water.length) s.units.forEach(function (u) { if (s.isWater(u.row) && !AQUA[u.id] && !s.padAt(u.col, u.row)) u.hp = 0; });
      s.units.forEach(function (u) {
        if (u.hp <= 0 && u.id !== 'coconut' && u.id !== 'ot' && u.id !== 'mine' && u.id !== 'kelp' && u.id !== 'quynh' && u.id !== 'trinhnu') { fx('leaf', u.x, u.y - 10); s.ev.push({ t: 'collapse', x: u.x, y: u.y, id: u.id }); sfx('wither'); }
      });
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
