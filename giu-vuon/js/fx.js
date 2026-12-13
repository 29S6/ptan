/* Đạn theo từng loại cây và hiệu ứng nổ, vẽ từ assets/fx/*.png. Chỉ là hình, không đụng tới sát thương. */
(function () {
  var IMG = {}, list = [], owner = null, clock = 0;
  ['corn', 'lotus', 'pepper', 'acid', 'needle', 'mia', 'reed', 'spike', 'spore', 'puff', 'banana', 'shell', 'flash', 'fireball', 'smoke', 'flame'].forEach(function (n) {
    var im = new Image(); im.src = 'assets/fx/' + n + '.png'; IMG[n] = im;
  });
  /* rộng của viên đạn trong game (pixel, tính cả đuôi) */
  var W = { corn: 19, lotus: 22, pepper: 21, acid: 21, needle: 21, mia: 30, reed: 29, spike: 26, spore: 22, puff: 18, banana: 23 };

  /* vẽ tâm tại (x,y), rộng w, giữ tỉ lệ ảnh */
  function put(g, n, x, y, w, rot, alpha, sx, sy, bottom) {
    var im = IMG[n]; if (!im.complete || !im.width || w <= 0) return;
    var h = w * im.height / im.width;
    g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.globalAlpha *= alpha === undefined ? 1 : Math.max(0, Math.min(1, alpha));
    g.translate(x, y); if (rot) g.rotate(rot); if (sx) g.scale(sx, sy);
    g.drawImage(im, -w / 2, bottom ? -h : -h / 2, w, h);
    g.restore();
  }

  /* đạn: mỗi loại cây một hình; trả false nếu không có hình riêng */
  function shot(g, b, t) {
    var k = b.kind; if (!W[k]) return false;
    var rot = 0, x = b.x, y = b.y;
    if (k === 'banana') rot = t * 14;
    else if (k === 'spore') rot = Math.sin(t * 8) * 0.35;
    else if (k === 'spike') rot = b.ang || 0;
    else if (k === 'corn') rot = Math.sin(t * 30 + x * 0.2) * 0.12;
    var sx = 1, sy = 1;
    if (k === 'acid' || k === 'lotus') { sx = 1 + Math.sin(t * 22 + x * 0.1) * 0.08; sy = 2 - sx; }   // giọt nước rung
    if (k === 'puff') { sx = sy = 1 + Math.sin(t * 14 + x * 0.1) * 0.12; }
    put(g, k, x, y, W[k], rot, 1, sx, sy);
    return true;
  }

  function add(o) { o.age = -(o.wait || 0); list.push(o); }
  /* nổ: chớp sáng, cầu lửa, khói, mảnh văng */
  function boom(x, y, size, husk) {
    add({ n: 'flash', x: x, y: y, life: 0.16, w0: size * 0.45, w1: size * 1.15, spin: 1.5 });
    /* cầu lửa trong ảnh có sẵn mảnh dừa nên chỉ dừa mới dùng; nổ khác là chùm lưỡi lửa toé ra */
    if (husk) add({ n: 'fireball', x: x, y: y - 4, wait: 0.06, life: 0.55, w0: size * 0.5, w1: size * 1.05, pop: true });
    else for (var j = 0; j < 9; j++) {
      var an = j / 9 * 6.2832, sp = size * (0.55 + (j % 3) * 0.15);
      add({ n: 'flame', x: x, y: y - 6, wait: 0.04, life: 0.48, w0: size * 0.28, w1: size * 0.5, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * 0.6, rot: an });
    }
    for (var i = 0; i < 5; i++) add({ n: 'smoke', x: x + (i - 2) * size * 0.17, y: y - 4 - (i % 2) * 9, wait: 0.3 + i * 0.04, life: 1.1, w0: size * 0.28, w1: size * 0.55, vy: -16 - i * 2 });
    for (i = 0; husk && i < 9; i++) {
      var a = -Math.PI * (0.08 + 0.84 * Math.random()), v = 70 + Math.random() * 90;
      add({ n: 'shell', x: x, y: y - 6, wait: 0.05, life: 0.9, w0: 11, w1: 9, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 280, spin: (Math.random() - 0.5) * 16 });
    }
  }
  /* ớt: một hàng lửa lan từ gốc ra hai phía */
  function fire(x, ground, from, to) {
    for (var fx = from + 12; fx < to; fx += 21) {
      var wait = Math.abs(fx - x) / 900;
      add({ n: 'flame', x: fx, y: ground + 3, wait: wait, life: 0.95, w0: 30, w1: 34, flame: true, seed: fx });
      add({ n: 'smoke', x: fx, y: ground - 24, wait: wait + 0.6, life: 0.8, w0: 14, w1: 30, vy: -22 });
    }
    boom(x, ground - 14, 70, false);
  }

  function tick(game, dt) {
    if (game !== owner) { owner = game; list = []; }
    clock += dt;
    list.forEach(function (o) {
      o.age += dt;
      if (o.age <= 0) return;
      o.x += (o.vx || 0) * dt; o.y += (o.vy || 0) * dt; if (o.g) o.vy += o.g * dt;
    });
    list = list.filter(function (o) { return o.age < o.life; });
  }
  function draw(g) {
    list.forEach(function (o) {
      if (o.age <= 0) return;
      var q = o.age / o.life, grow = o.pop ? 1 - Math.pow(1 - Math.min(1, q * 2.2), 3) : q;
      var w = o.w0 + (o.w1 - o.w0) * grow, alpha = q > 0.6 ? 1 - (q - 0.6) / 0.4 : 1;
      if (o.flame) {
        /* lưỡi lửa dựng đứng: ảnh gốc nằm ngang nên xoay -90 độ */
        var up = Math.min(1, o.age / 0.12) * (q > 0.7 ? 1 - (q - 0.7) / 0.3 : 1), flick = 1 + Math.sin(clock * 34 + o.seed) * 0.16;
        put(g, 'flame', o.x, o.y - 22 * up, 48 * up * flick, -Math.PI / 2 + Math.sin(clock * 21 + o.seed) * 0.12, alpha, 1, 0.82);
        return;
      }
      put(g, o.n, o.x, o.y, w, (o.rot || 0) + (o.spin || 0) * o.age, alpha);
    });
  }
  window.FX = { shot: shot, boom: boom, fire: fire, tick: tick, draw: draw };
})();
