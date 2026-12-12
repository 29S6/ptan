/* Toàn bộ hình pixel được vẽ bằng code (không dùng file ảnh). */
(function () {
  var OUT = '#2a1a24';

  function make(w, h, draw, noOutline) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d');
    var p = {
      px: function (x, y, col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); },
      rect: function (x, y, rw, rh, col) { g.fillStyle = col; g.fillRect(x, y, rw, rh); },
      /* elip tô 3 sắc độ: sáng góc trên trái, tối góc dưới phải */
      ell: function (cx, cy, rx, ry, col) {
        var pal = typeof col === 'string' ? [col, col, col] : col;
        for (var y = Math.floor(cy - ry); y <= cy + ry; y++)
          for (var x = Math.floor(cx - rx); x <= cx + rx; x++) {
            var nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
            if (nx * nx + ny * ny > 1) continue;
            var l = nx * 0.6 + ny * 0.8;
            p.px(x, y, l < -0.45 ? pal[0] : l > 0.45 ? pal[2] : pal[1]);
          }
      },
      line: function (x0, y0, x1, y1, col, th) {
        var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
        for (var i = 0; i <= n; i++)
          p.rect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), th || 1, th || 1, col);
      },
      eye: function (x, y) {
        p.rect(x - 1, y - 1, 4, 5, '#fff');
        p.px(x - 1, y + 3, '#e0e0e8'); p.px(x + 2, y + 3, '#e0e0e8');
        p.rect(x, y + 1, 2, 2, OUT);
        p.px(x + 1, y - 1, '#fff');
      }
    };
    draw(p);
    if (!noOutline) {
      var img = g.getImageData(0, 0, w, h), a = img.data, add = [];
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
        var i = (y * w + x) * 4;
        if (a[i + 3]) continue;
        if ((x > 0 && a[i - 1]) || (x < w - 1 && a[i + 7]) || (y > 0 && a[i - w * 4 + 3]) || (y < h - 1 && a[i + w * 4 + 3])) add.push(x, y);
      }
      for (var k = 0; k < add.length; k += 2) p.px(add[k], add[k + 1], OUT);
    }
    return c;
  }

  /* nét thon dần từ gốc ra ngọn: dùng cho cánh hoa và tia nắng */
  function taper(p, cx, cy, a, r0, r1, w0, w1, col) {
    for (var r = r0; r <= r1; r += 0.5) {
      var w = Math.max(1, Math.round(w0 + (w1 - w0) * (r - r0) / (r1 - r0)));
      p.rect(Math.round(cx + Math.cos(a) * r - w / 2), Math.round(cy + Math.sin(a) * r - w / 2), w, w, col);
    }
  }
  var LEAF = ['#a8f060', '#56b13e', '#2a7030'];
  var LEAF_D = ['#78c048', '#3a8a2a', '#1e5c20'];
  var A = {};

  /* ---------- Cây phòng thủ ---------- */
  A.lampBase = make(26, 14, function (p) {
    p.line(12, 1, 12, 11, '#3a7a30', 3);
    p.line(13, 2, 13, 10, '#5aaa48');
    p.ell(7, 10, 6, 3, LEAF); p.ell(19, 10, 6, 3, LEAF);
    p.px(5, 9, '#c8f080'); p.px(21, 9, '#c8f080');
    p.line(7, 9, 9, 8, LEAF_D[1]); p.line(19, 9, 17, 8, LEAF_D[1]);
  });
  function lampHead(glow) {
    /* hoa hướng dương: vòng cánh vàng quanh nhụy nâu có mặt cười */
    /* hướng dương kiểu Plants vs Zombies: 16 cánh vàng nhọn, nhụy nâu to, mặt cười hiền */
    return make(30, 30, function (p) {
      var cx = 15, cy = 15, body = glow ? '#ffee50' : '#ffc61e', edge = glow ? '#ffc830' : '#e88a10', lite = glow ? '#fffbb0' : '#ffe860';
      var i, a, r;
      for (i = 0; i < 16; i++) {          /* hàng cánh sau, tối hơn */
        a = (i + 0.5) / 16 * 6.2832;
        taper(p, cx, cy, a, 7, 13.9, 4.4, 1.2, edge);
      }
      for (i = 0; i < 16; i++) {          /* hàng cánh trước, sáng, nhọn */
        a = i / 16 * 6.2832;
        taper(p, cx, cy, a, 7, 13.2, 4, 1.1, body);
        taper(p, cx, cy, a - 0.05, 8, 11.5, 1.2, 1, lite);
      }
      p.ell(cx, cy, 8, 8, ['#a8682c', '#7a4418', '#4a2810']);
      for (i = 0; i < 14; i++) { a = i * 2.4; r = 3 + (i % 4) * 1.3; p.px(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r + 3), '#5a3014'); }
      p.rect(10, 11, 3, 4, OUT); p.rect(17, 11, 3, 4, OUT);
      p.px(10, 11, '#fff'); p.px(17, 11, '#fff'); p.px(11, 12, '#6a4020'); p.px(18, 12, '#6a4020');
      p.px(10, 17, OUT); p.px(11, 18, OUT); p.rect(12, 19, 6, 1, OUT); p.px(18, 18, OUT); p.px(19, 17, OUT);
      p.px(9, 16, '#ff9a70'); p.px(20, 16, '#ff9a70');
      if (glow) { p.px(3, 3, '#fff'); p.px(27, 4, '#fff'); p.px(26, 26, '#fff'); p.px(4, 25, '#fff'); }
    });
  }
  A.lamp = lampHead(false); A.lampGlow = lampHead(true);

  /* Đậu Bắn kiểu Plants vs Zombies: đầu đậu xanh, nòng bắn bên phải, hai lá hai bên */
  function pea(twin) {
    return make(32, 36, function (p) {
      var c = twin ? ['#98e868', '#3a9a30', '#1a5a1c'] : ['#b8f880', '#5cc040', '#2a7a28'];
      p.ell(7, 29, 6, 2.6, LEAF); p.ell(21, 31, 6, 2.6, LEAF);
      p.line(13, 35, 13, 22, '#3a9030', 3); p.line(14, 34, 14, 23, '#5aaa48');
      p.px(3, 28, '#c8f080'); p.px(24, 30, '#c8f080');
      p.ell(14, 15, 10, 10, c);
      p.px(8, 8, '#e8ffc8'); p.px(9, 7, '#e8ffc8'); p.px(7, 9, '#d8f8b0');
      if (twin) {
        p.rect(22, 6, 8, 7, '#3a9a30'); p.rect(22, 6, 8, 2, '#8ee060'); p.rect(28, 5, 3, 9, '#1a5a1c'); p.rect(29, 7, 2, 4, '#0e2a0c');
        p.rect(22, 14, 8, 7, '#3a9a30'); p.rect(22, 14, 8, 2, '#8ee060'); p.rect(28, 13, 3, 9, '#1a5a1c'); p.rect(29, 15, 2, 4, '#0e2a0c');
        p.line(5, 7, 11, 9, '#1a3a10', 2); p.line(12, 9, 17, 7, '#1a3a10', 2);
      } else {
        p.rect(22, 11, 7, 9, '#4cb038'); p.rect(22, 11, 7, 2, '#9ae870'); p.rect(27, 10, 4, 11, '#2a7a28'); p.rect(29, 13, 2, 5, '#143a10');
      }
      p.eye(7, 10); p.eye(13, 10);
      p.line(12, 6, 10, 2, '#3a9030', 2); p.ell(9, 2, 3, 1.5, LEAF);
    });
  }
  A.corn = pea(false); A.repeat = pea(true);
  A.triple = make(48, 44, function (p) {
    var c = ['#b8f880', '#5cc040', '#2a7a28'];
    p.ell(10, 40, 8, 3, LEAF); p.ell(38, 40, 8, 3, LEAF);
    p.line(24, 43, 24, 30, '#3a9030', 3); p.line(24, 32, 10, 26, '#3a9030', 2); p.line(24, 32, 38, 26, '#3a9030', 2); p.line(24, 30, 24, 20, '#3a9030', 2);
    [[10, 22, 0], [38, 22, 0], [24, 12, 1]].forEach(function (h) {
      p.ell(h[0], h[1], 8, 8, c); p.px(h[0] - 4, h[1] - 4, '#e8ffc8'); p.px(h[0] - 3, h[1] - 5, '#e8ffc8');
      p.rect(h[0] + 6, h[1] - 3, 7, 7, '#4cb038'); p.rect(h[0] + 6, h[1] - 3, 7, 2, '#9ae870'); p.rect(h[0] + 11, h[1] - 4, 3, 9, '#2a7a28'); p.rect(h[0] + 12, h[1] - 1, 2, 3, '#143a10');
      p.rect(h[0] - 5, h[1] - 2, 3, 4, '#fff'); p.rect(h[0] - 1, h[1] - 2, 3, 4, '#fff');
      p.rect(h[0] - 4, h[1], 2, 2, OUT); p.rect(h[0], h[1], 2, 2, OUT);
    });
  });
  /* bắp gốc */
  A.corn = make(28, 34, function (p) {
    p.ell(14, 14, 7, 13, ['#fff48a', '#ffd23a', '#d89018']);
    for (var y = 4; y < 25; y += 3) for (var x = 9; x < 19; x += 3) {
      p.px(x + (y % 2), y, '#d89018');
      p.px(x + (y % 2) + 1, y, '#e8a820');
    }
    p.px(9, 4, '#fff8c0'); p.px(10, 5, '#fff8c0'); p.px(11, 6, '#fff8c0');
    p.line(8, 3, 11, 1, '#c08040'); p.line(15, 1, 19, 2, '#c08040');
    p.px(9, 2, '#d8a060'); p.px(17, 1, '#d8a060');
    p.eye(10, 9); p.eye(17, 9);
    p.ell(15, 18, 4, 3, ['#c83828', '#8a1818', '#5a0c0c']);
    p.rect(13, 17, 5, 1, '#ffa0a0');
    p.ell(7, 24, 5, 9, LEAF); p.ell(21, 27, 5, 6, LEAF); p.ell(14, 30, 8, 3, LEAF);
    p.line(7, 20, 7, 28, LEAF_D[1]); p.line(21, 23, 21, 29, LEAF_D[1]);
    p.px(5, 22, '#c8f080'); p.px(23, 25, '#c8f080');
  });  /* bắp hai nòng và ba đầu: ghép từ bắp gốc */
  function cobs(w, spots) {
    var c = document.createElement('canvas'); c.width = w; c.height = 34;
    var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    spots.forEach(function (s) { g.drawImage(A.corn, s[0], s[1]); });
    return c;
  }
  A.repeat = cobs(40, [[12, 0], [0, 0]]);
  A.triple = cobs(54, [[13, 0], [26, 3], [0, 3]]);

  function bamboo(damage) {
    return make(32, 38, function (p) {
      [[3, 8], [11, 2], [19, 6]].forEach(function (s, i) {
        var x = s[0], top = s[1] + (damage > 1 && i === 1 ? 10 : 0);
        p.rect(x, top, 8, 36 - top, '#8fc247');
        p.rect(x, top, 2, 36 - top, '#c9ea72'); p.rect(x + 6, top, 2, 36 - top, '#5c8c30');
        p.rect(x + 2, top, 1, 36 - top, '#a0d458');
        for (var y = top + 7; y < 34; y += 9) {
          p.rect(x, y, 8, 2, '#3f6820');
          p.rect(x + 1, y, 6, 1, '#4a7828');
        }
        p.ell(x + 4, top, 4, 2, ['#f0e0a0', '#d4b868', '#a88840']);
        p.px(x + 2, top - 1, '#e8d890');
        if (i === 0) { p.line(x + 8, top + 4, x + 11, top + 2, LEAF_D[0]); p.px(x + 11, top + 1, '#c8f080'); }
        if (i === 2) { p.line(x, top + 5, x - 3, top + 3, LEAF_D[0]); p.px(x - 3, top + 2, '#c8f080'); }
      });
      p.ell(27, 12, 4, 2, LEAF); p.ell(3, 22, 3, 2, LEAF);
      p.eye(11, 15); p.eye(18, 15);
      if (damage) {
        p.line(12, 25, 16, 29, OUT); p.line(16, 29, 14, 33, OUT);
        p.rect(13, 22, 6, 2, OUT); p.px(14, 22, '#5c8c30');
        p.line(10, 13, 13, 15, OUT); p.line(21, 13, 19, 15, OUT);
      } else {
        p.rect(13, 22, 6, 3, OUT);
        p.rect(14, 22, 4, 1, '#5c8c30');
        p.px(14, 23, '#8fc247'); p.px(17, 23, '#8fc247');
      }
      if (damage > 1) { p.line(5, 14, 9, 20, OUT); p.line(22, 10, 24, 18, OUT); p.px(6, 16, '#a0d458'); }
    });
  }
  A.bamboo = [bamboo(0), bamboo(1), bamboo(2)];

  A.lotusBase = make(30, 12, function (p) {
    p.ell(15, 7, 14, 4.5, ['#80da9e', '#3aaa68', '#1e6848']);
    p.line(15, 6, 27, 5, '#1e6848');
    p.line(8, 6, 15, 7, '#1e6848');
    p.px(5, 7, '#a0f0b8'); p.px(22, 6, '#a0f0b8');
  });
  A.lotus = make(30, 26, function (p) {
    var pink = ['#ffd8ec', '#ff90c8', '#d04888'], pale = ['#fff4f8', '#ffc0dd', '#e870a8'];
    p.ell(5, 14, 5, 7, pink); p.ell(25, 14, 5, 7, pink); p.ell(15, 7, 5, 7, pink);
    p.ell(9, 11, 5, 7, pale); p.ell(21, 11, 5, 7, pale);
    p.ell(15, 17, 9, 8, pink);
    p.px(3, 10, '#fff'); p.px(23, 10, '#fff');
    p.px(13, 3, '#fff4f8'); p.px(14, 4, '#fff4f8');
    p.eye(11, 13); p.eye(18, 13);
    p.rect(13, 20, 5, 2, OUT);
    p.rect(14, 20, 3, 1, '#ff90c8');
    p.ell(15, 8, 2.5, 2.5, ['#e8fbff', '#8fdcff', '#3a98d8']);
    p.px(14, 6, '#fff');
  });

  A.banana = make(28, 30, function (p) {
    p.ell(14, 27, 9, 3, LEAF);
    p.line(10, 26, 14, 27, LEAF_D[1]);
    p.ell(13, 16, 8, 12, ['#fff8b0', '#ffe04a', '#d0a020']);
    p.line(8, 9, 8, 24, '#d8b028'); p.line(18, 9, 19, 22, '#c08818');
    p.px(9, 6, '#fff8d0'); p.px(10, 7, '#fff8d0'); p.px(11, 8, '#fff8d0');
    p.rect(11, 2, 4, 4, '#7a5a2a'); p.rect(12, 2, 2, 2, '#9a7a40');
    p.eye(10, 11); p.eye(16, 11);
    p.rect(11, 18, 8, 3, OUT);
    p.rect(12, 18, 6, 1, '#fff');
    p.px(13, 19, '#d0a020'); p.px(16, 19, '#d0a020');
    p.rect(8, 7, 13, 3, '#e84838'); p.rect(9, 7, 11, 1, '#ff5848');
    p.rect(9, 9, 11, 1, '#c82828');
    p.line(7, 9, 3, 13, '#e84838', 2); p.px(4, 11, '#ff5848');
  });
  A.boomer = make(14, 14, function (p) {
    p.ell(7, 7, 6, 6, ['#fff8b0', '#ffe04a', '#d0a020']);
    for (var y = 0; y < 14; y++) for (var x = 0; x < 14; x++)
      if ((x - 10) * (x - 10) + (y - 4) * (y - 4) < 26) p.px(x, y, 'rgba(0,0,0,0)');
  }, true);
  (function () {
    var g = A.boomer.getContext('2d'); g.clearRect(0, 0, 14, 14);
    g.fillStyle = OUT; [[1, 2, 5, 7], [2, 7, 7, 5], [6, 9, 7, 4]].forEach(function (r) { g.fillRect(r[0], r[1], r[2], r[3]); });
    g.fillStyle = '#ffe04a'; [[2, 3, 3, 6], [3, 8, 5, 3], [7, 10, 5, 2]].forEach(function (r) { g.fillRect(r[0], r[1], r[2], r[3]); });
    g.fillStyle = '#fff8b0'; g.fillRect(2, 3, 1, 5); g.fillRect(3, 4, 1, 2);
    g.fillStyle = '#7a5a2a'; g.fillRect(2, 2, 2, 1); g.fillRect(12, 10, 1, 2);
  })();

  A.durian = make(36, 18, function (p) {
    for (var i = 0; i < 9; i++) {
      var x = 3 + i * 3.7, y = 10 - Math.sin((i / 8) * Math.PI) * 7;
      p.line(x, y + 3, x, y - 1, '#d8e860'); p.line(x + 1, y + 3, x + 1, y + 1, '#8a9a2a');
      p.px(x, y - 2, '#e8f080');
    }
    p.ell(18, 12, 16, 6, ['#dce860', '#a0b838', '#607020']);
    for (var k = 5; k < 32; k += 4) { p.px(k, 10 + (k % 3), '#e8f080'); p.px(k + 1, 14, '#4a5818'); }
    p.px(8, 9, '#eaf880'); p.px(14, 8, '#eaf880');
    p.eye(20, 9); p.eye(27, 9);
    p.line(19, 7, 23, 9, OUT); p.line(30, 7, 27, 9, OUT);
    p.rect(22, 14, 7, 2, OUT); p.rect(23, 14, 5, 1, '#a0b838');
  });

  A.coconut = make(28, 30, function (p) {
    p.ell(14, 17, 12, 11, ['#c89060', '#8a5a34', '#503018']);
    for (var i = 0; i < 30; i++) p.px(5 + (i * 7) % 19, 9 + (i * 5) % 17, (i % 3) ? '#503018' : '#6a4028');
    p.px(6, 9, '#d8a870'); p.px(7, 10, '#d8a870'); p.px(8, 11, '#d8a870'); p.px(9, 9, '#d8a870');
    p.line(14, 7, 17, 3, '#d8c090', 2); p.px(15, 5, '#e8d8b0');
    p.px(18, 2, '#ff5a2a'); p.px(19, 1, '#ff6040'); p.px(17, 1, '#ffe840'); p.px(18, 0, '#ffb030');
    p.px(20, 2, '#ff4020'); p.px(16, 0, '#ffd030');
    p.eye(9, 13); p.eye(17, 13);
    p.line(8, 11, 12, 13, OUT, 2); p.line(21, 11, 18, 13, OUT, 2);
    p.rect(10, 21, 10, 3, OUT);
    p.rect(11, 21, 2, 2, '#fff'); p.rect(14, 21, 2, 2, '#fff'); p.rect(17, 21, 2, 2, '#fff');
    p.px(13, 22, '#d04040'); p.px(16, 22, '#d04040');
  });

  /* ---------- Địch (quay mặt sang trái) ---------- */
  function mouse(body, pale, pink) {
    return make(30, 24, function (p) {
      p.ell(18, 14, 10, 8, body);
      p.ell(19, 17, 6, 4, pale);
      p.ell(10, 11, 7, 7, body);
      p.px(5, 6, body[0]); p.px(6, 5, body[0]);
      p.ell(14, 4, 4, 4, body); p.ell(14, 4, 2, 2, pink);
      p.px(13, 2, '#ffc0d0');
      p.ell(4, 13, 3, 2.5, body); p.px(1, 13, '#ff7088'); p.px(2, 12, '#ff7088');
      p.px(3, 11, '#ffa0b0');
      p.eye(6, 7);
      p.line(4, 5, 9, 7, OUT);
      p.rect(3, 16, 3, 3, '#fff'); p.px(4, 16, '#e8e0e4');
      p.px(3, 18, '#e8e0e4');
      p.line(5, 14, 0, 16, '#d8ccd0'); p.line(5, 15, 0, 14, '#c8bcc0');
      p.line(5, 13, 1, 11, '#d8ccd0');
      p.rect(14, 10, 8, 2, body[2]);
      p.px(15, 11, body[1]); p.px(19, 11, body[1]);
    });
  }
  var GREY = ['#c8d0b8', '#8a9870', '#5a6848'];
  A.mouse = mouse(GREY, ['#e0e8d0', '#c8d0b8', '#a0b088'], '#c0a0a8');
  A.tail = make(16, 12, function (p) {
    p.line(1, 8, 6, 9, '#ffa0b8', 2); p.line(6, 9, 11, 6, '#ff90a8', 2); p.line(11, 6, 13, 2, '#ff80a0');
    p.px(1, 7, '#ffc0d0');
  });
  A.foot = make(8, 6, function (p) {
    p.ell(4, 3, 3, 2, ['#ffc8d4', '#ffa0b8', '#d86888']);
    p.px(2, 2, '#ffd8e0');
  });
  A.pot = make(20, 14, function (p) {
    p.ell(10, 8, 8, 6, ['#d8e0e8', '#90a0b0', '#506878']);
    p.rect(1, 9, 18, 3, '#607888');
    p.rect(2, 9, 16, 1, '#e8f0f8');
    p.px(4, 6, '#e8f0f8'); p.px(5, 5, '#d0dce8');
    p.rect(8, 1, 4, 2, '#3a4850');
    p.rect(9, 1, 2, 1, '#50606c');
  });

  A.snailBody = make(30, 18, function (p) {
    var c = ['#d0d8a0', '#a8b868', '#708838'];
    p.ell(17, 13, 12, 3.5, c); p.ell(8, 10, 5, 6, c);
    p.px(4, 6, '#e0e8b0'); p.px(5, 5, '#d8e0a0');
    p.line(6, 5, 3, 1, '#a8b868', 2); p.line(10, 5, 11, 1, '#a8b868', 2);
    p.px(3, 0, '#c8d880'); p.px(11, 0, '#c8d880');
    p.eye(2, 1); p.eye(10, 1);
    p.rect(4, 13, 5, 2, OUT);
    p.rect(5, 13, 3, 1, '#708838');
    p.px(24, 14, '#c8d880'); p.px(20, 15, '#c8d880');
  });
  function shell(cracked) {
    return make(26, 24, function (p) {
      var c = ['#e8b068', '#b06838', '#6c3822'];
      p.ell(13, 12, 11, 11, c);
      p.ell(14, 13, 7, 7, ['#d08850', '#8a4c2a', '#e8b068']);
      p.ell(14, 13, 3.5, 3.5, c); p.px(14, 13, '#4a2418');
      p.px(6, 6, '#f0c880'); p.px(7, 5, '#f0c880'); p.px(8, 7, '#e8b868');
      p.line(4, 15, 8, 20, '#6c3822');
      if (cracked) {
        p.line(5, 5, 11, 11, OUT); p.line(11, 11, 8, 17, OUT);
        p.line(17, 3, 15, 8, OUT); p.line(15, 8, 18, 14, OUT);
        p.px(9, 9, '#d08850');
      }
    });
  }
  A.shell = [shell(false), shell(true)];

  A.hopper = make(32, 22, function (p) {
    var c = ['#b8e048', '#68a820', '#387010'];
    p.ell(19, 12, 11, 5, c); p.ell(8, 10, 6, 6, c);
    p.px(13, 7, '#d0f070'); p.px(14, 8, '#c8e860');
    p.line(17, 9, 30, 8, '#d0f070', 2); p.line(20, 14, 27, 14, '#387010');
    p.ell(6, 7, 3.5, 3.5, ['#ff3030', '#d02020', '#a01010']);
    p.rect(5, 6, 2, 2, '#fff'); p.px(5, 6, '#ff5040');
    p.line(8, 4, 13, 0, '#387010'); p.px(13, 0, '#68a820');
    p.line(5, 4, 2, 0, '#387010'); p.px(2, 0, '#68a820');
    p.rect(3, 13, 5, 2, OUT);
    p.rect(4, 13, 3, 1, '#387010');
  });
  A.hopLeg = make(16, 16, function (p) {
    p.line(2, 10, 11, 2, '#80c830', 3);
    p.line(3, 9, 10, 3, '#a0e048');
    p.line(12, 2, 14, 13, '#48881e', 2);
  });
  A.leg = make(6, 8, function (p) {
    p.line(2, 0, 2, 5, '#3a2430', 2); p.rect(0, 5, 4, 2, '#3a2430');
    p.px(1, 1, '#4a3440');
  });

  A.beetle = make(40, 28, function (p) {
    var c = ['#7080e0', '#3040a0', '#1c2060'];
    p.ell(23, 14, 15, 11, c);
    p.line(23, 4, 26, 24, '#141840');
    p.ell(20, 9, 4, 2, '#90a0e0');
    p.px(17, 7, '#a0b0e0'); p.px(18, 6, '#8898d0');
    p.ell(9, 17, 7, 7, ['#505878', '#303848', '#181c28']);
    p.line(7, 12, 3, 5, '#f0d890', 3); p.line(3, 5, 7, 3, '#f0d890', 2);
    p.px(4, 4, '#fff8c0'); p.px(5, 5, '#e8d080');
    p.ell(6, 15, 2.5, 2.5, ['#ff3030', '#d02020', '#a01010']);
    p.px(5, 14, '#fff'); p.px(6, 14, '#ff5040');
    p.line(3, 13, 9, 14, OUT, 2);
    p.rect(4, 20, 5, 2, OUT); p.rect(5, 20, 3, 1, '#303848');
    p.px(28, 8, '#90a0e8'); p.px(30, 10, '#5868c0');
  });

  A.crowBody = make(30, 20, function (p) {
    var c = ['#606080', '#303048', '#181828'];
    p.ell(18, 11, 8, 6, c); p.ell(10, 8, 6, 6, c);
    p.px(6, 4, '#707090'); p.px(7, 3, '#606080');
    p.line(24, 11, 29, 7, '#303048', 3); p.line(24, 13, 29, 13, '#303048', 2);
    p.px(27, 8, '#484868');
    p.line(4, 9, 0, 11, '#ffa020', 2); p.rect(3, 8, 4, 2, '#ffa020');
    p.px(1, 10, '#ffc040'); p.px(4, 8, '#ffd060');
    p.ell(9, 5, 2.5, 2.5, ['#fff', '#fff', '#e0e0e0']);
    p.rect(8, 5, 2, 2, '#d02030'); p.px(10, 4, '#fff');
    p.line(7, 3, 12, 5, OUT, 2);
    p.line(17, 17, 16, 19, '#ffa020'); p.line(21, 17, 22, 19, '#ffa020');
  });
  A.wing = make(20, 14, function (p) {
    p.ell(8, 9, 8, 4, ['#9090b8', '#505070', '#302e48']);
    p.line(10, 8, 18, 4, '#505070', 2); p.line(12, 11, 19, 9, '#3c3a54', 2);
    p.px(4, 7, '#a8a8c8'); p.px(5, 6, '#9090b8');
  });

  A.king = make(56, 50, function (p) {
    var c = ['#a0987a', '#706048', '#403028'];
    p.ell(33, 30, 20, 17, c);
    p.ell(20, 22, 14, 13, c);
    p.px(10, 14, '#b0a890'); p.px(12, 12, '#b0a890'); p.px(14, 11, '#b0a890');
    p.ell(29, 9, 7, 7, c); p.ell(29, 9, 4, 4, ['#e08088', '#d06878', '#b05058']);
    p.px(26, 6, '#e0a0a8');
    p.ell(8, 26, 7, 5, c); p.ell(2, 25, 2, 2, ['#e07088', '#d05870', '#b04050']);
    p.ell(22, 39, 13, 8, ['#c82838', '#981828', '#680c18']);
    p.rect(10, 37, 25, 2, '#ffd838');
    p.rect(12, 6, 15, 7, '#ffd838'); p.rect(12, 2, 3, 4, '#ffd838'); p.rect(18, 1, 3, 5, '#ffd838'); p.rect(24, 2, 3, 4, '#ffd838');
    p.rect(13, 8, 13, 1, '#fff8b0'); p.rect(18, 9, 3, 2, '#e83050');
    p.px(14, 3, '#ff5060'); p.px(20, 2, '#40c8ff'); p.px(26, 3, '#50e868');
    p.rect(10, 17, 6, 5, '#fff');
    p.rect(11, 18, 2, 2, '#ff3030'); p.rect(14, 18, 2, 2, '#ff3030');
    p.px(12, 17, '#fff'); p.px(13, 17, '#fff');
    p.line(8, 15, 18, 19, OUT, 2);
    p.rect(8, 30, 4, 5, '#fff'); p.rect(14, 31, 4, 5, '#fff');
    p.px(9, 30, '#e8e0e0'); p.px(15, 31, '#e8e0e0');
    p.px(11, 34, '#e0d8d0'); p.px(17, 35, '#e0d8d0');
    p.line(9, 28, 0, 31, '#e8e0d8'); p.line(9, 27, 1, 22, '#e8e0d8');
    p.line(10, 29, 2, 32, '#d0c8c0');
    p.line(32, 22, 40, 20, c[2], 3); p.line(40, 20, 44, 24, c[2], 2);
  });

  A.dog = make(30, 22, function (p) {
    var c = ['#ffe098', '#eca850', '#b87030'];
    p.ell(12, 13, 10, 6, c); p.ell(22, 9, 7, 6, c);
    p.px(16, 5, '#fff0c0'); p.px(17, 4, '#ffe0a0');
    p.ell(27, 11, 3, 2.5, ['#fff4d8', '#ffe8b0', '#eca850']);
    p.rect(28, 9, 2, 2, OUT); p.px(28, 10, '#ffd080');
    p.line(18, 2, 19, 6, '#b87030', 3); p.px(18, 3, '#d09040');
    p.eye(23, 6); p.px(24, 6, '#fff');
    p.line(3, 9, 1, 3, '#eca850', 2); p.px(2, 4, '#d09040');
    p.rect(17, 14, 8, 2, '#e03848'); p.rect(18, 14, 6, 1, '#ff4858');
    p.px(22, 15, '#c82838');
  });

  A.kernel = make(8, 8, function (p) {
    p.ell(4, 4, 3, 2.5, ['#fff8b0', '#ffd030', '#d08818']);
    p.px(3, 3, '#fff8d0');
  });
  A.ice = make(10, 10, function (p) {
    p.ell(5, 5, 3.5, 3.5, ['#fff', '#90e0ff', '#3888d8']);
    p.px(3, 3, '#fff'); p.px(4, 4, '#d0f0ff');
  });
  A.dew = make(26, 26, function (p) {
    /* mặt trời kiểu Plants vs Zombies: đĩa vàng cam, 12 tia nhọn xung quanh */
    var cx = 13, cy = 13, i, a;
    for (i = 0; i < 16; i++) {
      a = i / 16 * 6.2832 + 0.1;
      if (i % 2) taper(p, cx, cy, a, 7, 11.2, 3, 1, '#f0a010');
      else taper(p, cx, cy, a, 7, 12.8, 3.6, 1, '#ffc820');
    }
    p.ell(cx, cy, 8, 8, '#d87008');
    p.ell(cx, cy, 7.2, 7.2, ['#fffbb8', '#ffd626', '#ee8c10']);
    p.ell(cx, cy, 5, 5, ['#fff9a0', '#ffe040', '#ffc020']);    p.px(9, 8, '#fff'); p.px(10, 7, '#fff'); p.px(8, 9, '#fff8d0'); p.px(11, 7, '#fffbd0');
  });
  A.shovel = make(20, 20, function (p) {
    p.line(4, 3, 12, 11, '#b88048', 2); p.line(5, 3, 11, 9, '#d0a068');
    p.line(2, 4, 5, 1, '#8a5a34', 2); p.px(3, 2, '#a87848');
    p.ell(13, 13, 5, 5, ['#ecf0f8', '#a8b8c8', '#607888']);
    p.px(10, 10, '#f8f8ff'); p.px(11, 9, '#e0e8f0');
  });

  /* ---------- cây và quái mới ---------- */
  A.mia = make(30, 36, function (p) {
    [[6, 7, -1], [13, 3, 0], [20, 9, 1]].forEach(function (s) {
      p.rect(s[0], s[1], 6, 33 - s[1], '#b05080');
      p.rect(s[0], s[1], 2, 33 - s[1], '#e888b0'); p.rect(s[0] + 4, s[1], 2, 33 - s[1], '#782850');
      p.rect(s[0] + 2, s[1], 1, 33 - s[1], '#c86898');
      for (var y = s[1] + 6; y < 30; y += 7) {
        p.rect(s[0], y, 6, 1, '#f0d890');
        p.px(s[0] + 1, y, '#f8e8b0');
      }
      p.line(s[0] + 3, s[1], s[0] + 3 + s[2] * 5, 0, '#56b13e', 2);
      p.px(s[0] + 3 + s[2] * 5, 0, '#80d860');
    });
    p.ell(15, 32, 12, 3, LEAF);
    p.line(10, 31, 15, 32, LEAF_D[1]);
    p.eye(13, 13); p.eye(20, 13);
    p.line(12, 11, 15, 13, OUT); p.line(23, 11, 21, 13, OUT);
    p.rect(14, 20, 7, 3, OUT);
    p.rect(15, 20, 5, 1, '#e888b0');
    p.px(16, 21, '#b05080'); p.px(18, 21, '#b05080');
  });
  A.spear = make(16, 6, function (p) {
    p.rect(1, 2, 12, 3, '#b05080'); p.rect(1, 2, 12, 1, '#e888b0');
    p.rect(1, 4, 12, 1, '#782850');
    p.rect(5, 2, 1, 3, '#f0d890'); p.line(12, 2, 14, 3, '#f8f0c0');
    p.px(14, 2, '#fff8d0');
  });
  A.nam = make(32, 32, function (p) {
    p.ell(16, 23, 8, 8, ['#fff8e8', '#f0d8b8', '#c8a078']);
    p.px(10, 18, '#fff'); p.px(11, 17, '#f8f0e0');
    p.ell(16, 11, 14, 9, ['#e8a8ff', '#b060e0', '#6c2c98']);
    [[9, 8, 3], [19, 5, 2.5], [25, 13, 2], [14, 14, 2]].forEach(function (d) {
      p.ell(d[0], d[1], d[2], d[2] * 0.8, '#fff4ff');
    });
    p.px(5, 6, '#f0c0ff'); p.px(6, 4, '#e8b0ff');
    p.eye(11, 20); p.eye(18, 20);
    p.rect(13, 26, 6, 2, OUT);
    p.rect(14, 26, 4, 1, '#f0d8b8');
    p.px(14, 27, '#c8a078');
  });
  A.spore = make(12, 12, function (p) {
    p.ell(6, 6, 4, 4, ['#f0d8ff', '#b868e8', '#6c2c98']);
    p.px(4, 4, '#fff'); p.px(5, 3, '#e8d0ff');
  });
  A.ot = make(24, 34, function (p) {
    p.ell(12, 14, 8, 10, ['#ff9078', '#e83828', '#981820']);
    p.px(7, 7, '#ffa890'); p.px(8, 6, '#ff9880');
    p.ell(13, 23, 5, 7, ['#ff7050', '#d82820', '#881018']);
    p.line(13, 29, 17, 32, '#981820', 2);
    p.ell(12, 5, 6, 2.5, LEAF); p.line(12, 4, 15, 0, '#3f8a38', 2);
    p.px(14, 1, '#68c048');
    p.line(10, 4, 8, 2, '#3a7a30');
    p.eye(8, 11); p.eye(15, 11);
    p.line(7, 9, 11, 11, OUT, 2); p.line(18, 9, 15, 11, OUT, 2);
    p.rect(8, 18, 9, 4, OUT);
    p.rect(9, 18, 7, 1, '#fff');
    p.rect(10, 19, 2, 2, '#fff'); p.rect(14, 19, 2, 2, '#fff');
    p.px(12, 20, '#d82820'); p.px(13, 20, '#d82820');
  });
  A.scare = make(28, 38, function (p) {
    p.line(14, 14, 14, 36, '#8a5a34', 3); p.line(15, 14, 15, 36, '#b07848');
    p.line(4, 19, 24, 19, '#8a5a34', 2); p.line(5, 19, 23, 19, '#b07848');
    p.ell(14, 8, 10, 4, ['#ffe8a0', '#e8c050', '#b08020']);
    p.rect(12, 3, 4, 2, '#d8a830'); p.px(13, 2, '#fff0b0');
    p.ell(14, 15, 7, 7, ['#f0d8a8', '#d8b878', '#a88848']);
    p.eye(10, 14); p.eye(17, 14);
    p.rect(12, 19, 4, 1, OUT); p.px(12, 20, '#a88848'); p.px(15, 20, '#a88848');
    p.rect(8, 22, 13, 10, '#c83828'); p.rect(8, 22, 13, 2, '#e85848'); p.rect(8, 30, 13, 2, '#881820');
    p.line(8, 23, 4, 28, '#c83828', 3); p.line(21, 23, 24, 27, '#c83828', 3);
    p.rect(11, 25, 3, 3, '#f0d890'); p.px(11, 26, '#a88848');
    p.line(9, 33, 6, 36, '#e8c050'); p.line(19, 33, 22, 36, '#e8c050');
    p.px(5, 23, '#ff9090'); p.px(23, 23, '#ff9090');
  });
  A.thorn = make(32, 38, function (p) {
    [[4, 10], [12, 3], [20, 8]].forEach(function (s) {
      p.rect(s[0], s[1], 7, 35 - s[1], '#6a7a38');
      p.rect(s[0], s[1], 2, 35 - s[1], '#98a858');
      p.rect(s[0] + 5, s[1], 2, 35 - s[1], '#44521c');
      for (var y = s[1] + 6; y < 32; y += 8) p.rect(s[0], y, 7, 2, '#3c4a18');
      for (var ty = s[1] + 5; ty < 32; ty += 9) {
        p.line(s[0] + 1, ty, s[0] - 4, ty - 3, '#d8b050', 1);
        p.line(s[0] + 6, ty + 3, s[0] + 11, ty, '#d8b050', 1);
      }
    });
    p.ell(16, 34, 11, 3, LEAF_D);
    p.eye(11, 15); p.eye(21, 15);
    p.rect(13, 23, 8, 3, OUT); p.rect(14, 23, 6, 1, '#44521c');
    p.px(15, 24, '#98a858'); p.px(18, 24, '#98a858');
  });
  A.clock = make(28, 32, function (p) {
    p.line(14, 10, 14, 29, '#3a8a38', 3); p.line(15, 10, 15, 29, '#5aaa48');
    p.ell(8, 28, 6, 3, LEAF); p.ell(20, 27, 6, 3, LEAF);
    var pink = ['#ffd8ec', '#ff70b8', '#b83078'];
    [[9, 9], [19, 6], [20, 15], [9, 17]].forEach(function (f) {
      p.ell(f[0], f[1], 4, 4, pink);
      p.px(f[0], f[1], '#fff4f8');
      p.px(f[0] - 1, f[1], '#ffe0f0');
    });
    p.ell(14, 14, 5, 5, ['#fff4f8', '#ffc0dd', '#e870a8']);
    p.eye(11, 13); p.eye(16, 13);
    p.rect(12, 18, 5, 2, OUT); p.px(13, 18, '#b83078'); p.px(15, 18, '#b83078');
  });
  A.well = make(32, 32, function (p) {
    p.rect(3, 4, 26, 4, '#8a5a34'); p.rect(4, 4, 24, 1, '#b07848');
    p.line(6, 8, 16, 0, '#6a3a18', 2); p.line(26, 8, 16, 0, '#6a3a18', 2);
    p.rect(15, 0, 2, 3, '#c8a068');
    p.rect(5, 8, 3, 14, '#8a5a34'); p.rect(24, 8, 3, 14, '#8a5a34');
    p.ell(16, 25, 13, 6, ['#70e0ff', '#2898d8', '#1a5a88']);
    p.ell(16, 24, 10, 3, ['#a8f0ff', '#50c8f0', '#1a5a88']);
    for (var i = 0; i < 10; i++) {
      p.rect(3 + i * 3, 26 + (i % 2), 4, 4, i % 3 ? '#a8a0a0' : '#d0c8c0');
      p.px(4 + i * 3, 27, '#fff');
    }
    p.rect(13, 10, 6, 5, '#b07848'); p.rect(14, 10, 4, 1, '#d0a068');
    p.line(14, 9, 18, 9, '#8a5a34');
    p.px(15, 12, '#50c8f0'); p.px(17, 12, '#50c8f0');
  });
  A.crown = make(18, 12, function (p) {
    p.rect(2, 5, 14, 5, '#ffd838'); p.rect(2, 5, 14, 1, '#fff4a0'); p.rect(2, 9, 14, 1, '#b88018');
    p.rect(2, 2, 3, 4, '#ffd838'); p.rect(7, 0, 4, 6, '#ffd838'); p.rect(13, 2, 3, 4, '#ffd838');
    p.px(3, 2, '#ff5060'); p.px(8, 0, '#40d0ff'); p.px(14, 2, '#50e868');
    p.px(5, 7, '#fff4a0'); p.px(9, 7, '#fff4a0'); p.px(12, 7, '#fff4a0');
  });
  A.crab = make(36, 24, function (p) {
    var c = ['#e89060', '#c05028', '#882018'];
    p.ell(20, 14, 12, 8, c);
    p.ell(20, 9, 8, 2, '#e8b890');
    p.px(14, 8, '#f0c0a0'); p.px(15, 7, '#e8b890');
    p.ell(5, 12, 5, 5, c);
    p.line(1, 11, 5, 12, OUT, 2); p.px(2, 10, '#c86840');
    p.line(8, 15, 12, 16, '#c05028', 3);
    p.ell(32, 9, 3.5, 3.5, c);
    p.line(30, 8, 32, 9, OUT, 2); p.px(33, 8, '#c86840');
    p.line(13, 6, 13, 2, '#c05028', 2); p.line(19, 6, 19, 2, '#c05028', 2);
    p.px(13, 1, '#e88058'); p.px(19, 1, '#e88058');
    p.eye(12, 1); p.eye(18, 1);
    p.rect(13, 16, 8, 3, OUT);
    p.rect(14, 16, 6, 1, '#fff');
    p.px(15, 17, '#882018'); p.px(18, 17, '#882018');
  });
  A.mole = make(30, 26, function (p) {
    var c = ['#b09070', '#806048', '#503828'];
    p.ell(17, 15, 11, 10, c); p.ell(10, 12, 7, 7, c);
    p.px(6, 7, '#c0a888'); p.px(7, 6, '#b89878');
    p.ell(4, 14, 3.5, 3, ['#ffc8d4', '#ffa0b8', '#d86888']);
    p.ell(15, 4, 7, 4, ['#ffe878', '#f0b828', '#b88018']);
    p.rect(8, 6, 14, 2, '#b88018'); p.px(9, 6, '#d8a830');
    p.rect(9, 2, 3, 3, '#e8ffff'); p.px(10, 2, '#fff');
    p.rect(8, 10, 2, 2, OUT); p.px(9, 10, '#503828');
    p.rect(6, 18, 2, 3, '#fff'); p.px(7, 18, '#e8e0e0');
    p.ell(8, 22, 4, 3, '#ffb8c8'); p.line(5, 22, 2, 24, '#fff');
    p.px(4, 22, '#ffd0d8');
  });
  A.mound = make(34, 14, function (p) {
    p.ell(17, 10, 15, 6, ['#d8a878', '#a87846', '#704828']);
    p.ell(9, 6, 3, 3, '#a87846'); p.ell(24, 5, 4, 3, '#c89060');
    p.ell(17, 4, 3, 2, '#704828');
    p.px(7, 5, '#e0b888'); p.px(22, 4, '#d8b080');
    p.px(12, 8, '#8a6038'); p.px(20, 9, '#8a6038');
  });
  A.wasp = make(28, 20, function (p) {
    var c = ['#e8d040', '#d0a010', '#987808'];
    p.ell(18, 12, 8, 6, c);
    p.rect(15, 7, 2, 11, '#282028'); p.rect(20, 7, 2, 11, '#282028');
    p.px(16, 7, '#383038'); p.px(21, 7, '#383038');
    p.ell(8, 9, 6, 6, c);
    p.px(4, 5, '#f0e070'); p.px(5, 4, '#e8d858');
    p.ell(6, 7, 3, 3, ['#fff', '#fff', '#e0e0e0']);
    p.rect(5, 7, 2, 2, '#d02030'); p.px(7, 6, '#fff');
    p.line(3, 4, 8, 5, OUT, 2);
    p.rect(3, 12, 4, 2, OUT); p.rect(4, 12, 2, 1, '#987808');
    p.line(25, 13, 27, 16, OUT, 2); p.px(27, 15, '#282028');
    p.line(8, 3, 5, 0, '#282028'); p.px(5, 0, '#383038');
  });
  A.gnatWing = make(14, 10, function (p) {
    p.ell(7, 5, 6, 3.5, ['#ffffff', '#d8f0ff', '#a0c8e8']);
    p.px(4, 3, '#fff'); p.px(5, 4, '#e8f8ff');
  });
  A.crowking = make(52, 42, function (p) {
    var c = ['#704880', '#382040', '#1c0c28'];
    p.ell(30, 25, 16, 13, c); p.ell(16, 18, 11, 11, c);
    p.px(10, 11, '#806078'); p.px(12, 10, '#704880');
    p.line(42, 24, 50, 14, '#382040', 4); p.line(42, 28, 51, 26, '#382040', 4);
    p.px(48, 16, '#584060');
    p.line(7, 20, 0, 25, '#ffa020', 4); p.rect(4, 18, 6, 3, '#ffa020');
    p.px(1, 24, '#ffc040'); p.px(5, 18, '#ffd050');
    p.ell(14, 14, 4, 4, ['#fff', '#fff', '#e0e0e0']);
    p.rect(13, 14, 2, 2, '#ff2020'); p.px(16, 12, '#fff');
    p.line(8, 8, 19, 13, OUT, 2);
    p.rect(12, 6, 13, 5, '#ffd838'); p.rect(12, 2, 3, 4, '#ffd838'); p.rect(17, 0, 3, 6, '#ffd838'); p.rect(22, 2, 3, 4, '#ffd838');
    p.px(14, 3, '#ff5060'); p.px(18, 1, '#40d0ff'); p.px(24, 3, '#50e868');
    p.rect(17, 7, 3, 2, '#48d8ff'); p.px(18, 7, '#80e8ff');
    p.ell(24, 31, 8, 5, ['#c82838', '#981828', '#680c18']);
    p.rect(14, 28, 10, 4, OUT);
    p.rect(15, 28, 8, 1, '#fff');
    p.px(17, 29, '#382040'); p.px(20, 29, '#382040');
    p.line(27, 37, 25, 41, '#ffa020', 2); p.line(34, 37, 36, 41, '#ffa020', 2);
  });
  A.rock = make(36, 28, function (p) {
    p.ell(19, 18, 15, 9, ['#d0d0e0', '#9898b0', '#606080']);
    p.ell(12, 14, 8, 8, ['#dcdce8', '#a8a8c0', '#707090']);
    p.line(20, 12, 24, 19, '#606080');
    p.px(8, 10, '#e8e8f0'); p.px(9, 9, '#dcdce8'); p.px(10, 11, '#d0d0e0');
    p.ell(27, 22, 5, 3, LEAF);
    p.px(25, 21, '#c8f080');
    p.px(10, 10, '#fff'); p.px(15, 15, '#808898');
    p.px(22, 16, '#b0b0c8');
  });

  /* biểu tượng trùm cho màn chọn và bách khoa: art gốc + vương miện */
  function crowned(img, y) {
    var c = document.createElement('canvas');
    c.width = img.width; c.height = img.height + y;
    var g = c.getContext('2d');
    g.drawImage(img, 0, y);
    g.drawImage(A.crown, Math.round(img.width / 2 - 9), 0);
    return c;
  }
  A.crabking = crowned(A.crab, 10);
  A.moleking = crowned(A.mole, 10);
  A.waspking = crowned(A.wasp, 10);

  /* ---------- cây mới ---------- */
  A.aloe = make(28, 30, function (p) {
    var c = ['#a0e878', '#48a838', '#206a20'];
    p.ell(14, 26, 9, 3.5, ['#a87848', '#7a5030', '#4a2c18']);
    p.line(14, 25, 3, 11, '#3a9030', 4); p.line(14, 25, 25, 11, '#3a9030', 4);
    p.line(14, 25, 8, 4, '#48a838', 4); p.line(14, 25, 20, 4, '#48a838', 4);
    p.line(14, 25, 14, 1, '#5cc048', 5);
    p.line(13, 23, 13, 4, '#a0e878'); p.line(8, 22, 5, 12, '#a0e878'); p.line(20, 22, 23, 12, '#a0e878');
    p.px(3, 10, '#e8ffd0'); p.px(25, 10, '#e8ffd0'); p.px(8, 3, '#e8ffd0'); p.px(20, 3, '#e8ffd0');
    p.px(14, 0, '#c8f8ff'); p.px(14, 1, '#90e8ff');
    p.ell(14, 17, 3, 3, ['#c8ffd8', '#80e0a0', '#40a060']);
    p.eye(10, 16); p.eye(15, 16);
  });
  A.pepper = make(32, 32, function (p) {
    p.ell(12, 27, 6, 4, LEAF); p.rect(11, 18, 3, 9, '#3a9030'); p.px(11, 19, '#78c848');
    p.line(14, 24, 6, 20, '#48a838', 3);
    p.ell(13, 12, 9, 9, ['#8a8a9c', '#4a4a5c', '#22222e']);
    p.px(8, 7, '#c8c8d8'); p.px(9, 6, '#b0b0c0');
    for (var i = 0; i < 6; i++) p.px(7 + (i * 5) % 12, 8 + (i * 7) % 9, '#2a2a38');
    p.rect(20, 9, 10, 6, '#3a9030'); p.rect(20, 9, 10, 1, '#78c848'); p.rect(28, 8, 3, 8, '#206a20');
    p.rect(30, 10, 1, 4, OUT);
    p.eye(8, 9); p.eye(13, 9);
    p.rect(8, 16, 6, 1, OUT);
  });
  A.vine = make(30, 26, function (p) {
    p.ell(15, 23, 10, 3, ['#7a5a38', '#5a3c22', '#3a2412']);
    p.line(15, 23, 5, 14, '#3a9030', 3); p.line(5, 14, 8, 6, '#3a9030', 3); p.line(8, 6, 4, 2, '#48a838', 2);
    p.line(15, 23, 25, 14, '#3a9030', 3); p.line(25, 14, 22, 6, '#3a9030', 3); p.line(22, 6, 26, 2, '#48a838', 2);
    p.line(15, 23, 15, 10, '#48a838', 4); p.line(15, 10, 11, 5, '#5cc048', 2);
    p.px(4, 13, '#a0e878'); p.px(25, 13, '#a0e878');
    p.px(2, 12, '#2a7028'); p.px(27, 12, '#2a7028'); p.px(9, 16, '#2a7028'); p.px(21, 16, '#2a7028');
    p.ell(15, 7, 4, 4, ['#ff9ab0', '#e83a60', '#a01838']);
    p.px(14, 6, '#ffd0dc'); p.px(15, 7, '#ffe060');
    p.eye(12, 16); p.eye(17, 16);
  });
  A.lemon = make(30, 34, function (p) {
    p.ell(13, 29, 6, 4, LEAF); p.rect(12, 21, 3, 8, '#3a9030');
    p.line(14, 26, 22, 22, '#48a838', 3);
    p.ell(13, 13, 10, 9, ['#fffaa0', '#f4d424', '#b89010']);
    p.px(7, 8, '#ffffd0'); p.px(8, 7, '#fffbb8');
    p.ell(24, 14, 4, 3, ['#d8ff60', '#90d020', '#508a10']);
    p.rect(26, 13, 3, 3, '#508a10'); p.px(29, 14, '#c8ff40');
    p.px(28, 11, '#9aff40'); p.px(29, 16, '#9aff40');
    p.eye(7, 10); p.eye(12, 10);
    p.rect(8, 17, 5, 1, '#8a6a08');
    p.line(8, 3, 12, 1, '#48a838', 3); p.px(12, 1, '#78c848');
  });

  /* ---------- cây mới đợt 2 ---------- */
  A.cactus = make(30, 36, function (p) {
    var c = ['#a8f080', '#48a838', '#1e6a22'];
    p.ell(15, 25, 10, 5, ['#a87848', '#7a5030', '#4a2c18']);
    p.ell(15, 19, 7, 14, c);
    p.rect(4, 16, 4, 3, '#48a838'); p.rect(4, 9, 4, 9, '#48a838'); p.rect(4, 9, 1, 9, '#a8f080'); p.rect(7, 9, 1, 9, '#1e6a22');
    p.rect(22, 14, 4, 3, '#48a838'); p.rect(22, 7, 4, 9, '#48a838'); p.rect(22, 7, 1, 9, '#a8f080'); p.rect(25, 7, 1, 9, '#1e6a22');
    p.line(15, 8, 15, 28, '#2e8a2e');
    var sp = [[11, 12], [19, 14], [12, 22], [18, 24], [5, 10], [24, 8], [15, 6], [11, 29], [19, 29]];
    sp.forEach(function (s) { p.px(s[0], s[1], '#fffde0'); p.px(s[0] + 1, s[1] - 1, '#fffde0'); });
    p.ell(15, 5, 3.5, 2.5, ['#ffd0e0', '#ee7fac', '#b03a70']); p.px(15, 5, '#ffe060');
    p.eye(10, 15); p.eye(16, 15);
    p.rect(12, 21, 5, 1, OUT);
  });
  A.whip = make(36, 34, function (p) {
    var c = ['#e8f8a0', '#98c840', '#4a8a20'];
    p.ell(14, 24, 8, 9, c); p.ell(12, 13, 5, 6, c);
    p.line(8, 22, 18, 26, '#6aa030'); p.line(7, 27, 19, 30, '#6aa030');
    p.rect(11, 3, 3, 4, '#3a7a20'); p.rect(12, 1, 2, 2, '#5aa030');
    p.px(10, 10, '#f8ffd0'); p.px(11, 9, '#f0ffc0');
    p.line(20, 22, 27, 17, '#4aaa38', 3); p.line(27, 17, 33, 9, '#4aaa38', 2); p.line(33, 9, 34, 6, '#c8f060', 2);
    p.px(33, 5, '#fff'); p.px(34, 5, '#fff');
    p.eye(9, 20); p.eye(14, 20);
    p.rect(10, 26, 5, 1, OUT); p.px(9, 25, OUT); p.px(15, 25, OUT);
  });
  function potato(armed) {
    return make(24, 20, function (p) {
      p.ell(12, 12, 10, 7, ['#f0d0a0', '#c89860', '#7a5028']);
      p.px(7, 8, '#fff0d0'); p.px(8, 7, '#ffe8c0');
      p.px(17, 14, '#6a4220'); p.px(5, 14, '#6a4220'); p.px(14, 16, '#6a4220');
      p.eye(7, 8); p.eye(13, 8);
      p.line(12, 6, 12, 2, '#3a9030', 2); p.ell(8, 3, 3, 1.5, LEAF); p.ell(16, 3, 3, 1.5, LEAF);
      if (armed) { p.px(12, 0, '#ff3030'); p.px(11, 1, '#ff7060'); p.px(13, 1, '#ff7060'); }
    });
  }
  A.potato = potato(false); A.potatoArmed = potato(true); A.mine = A.potato;
  function trapHead(shut) {
    return make(34, 40, function (p) {
      var red = ['#ff8a8a', '#d83a48', '#7a1428'];
      p.ell(11, 36, 7, 3, LEAF); p.ell(24, 36, 7, 3, LEAF);
      p.line(17, 39, 17, 23, '#3a9030', 4); p.line(16, 39, 16, 24, '#5aaa48');
      if (shut) {
        p.ell(17, 17, 12, 11, red);
        p.ell(17, 19, 7, 6, ['#ffd0d8', '#e88898', '#a04058']);
        p.line(6, 18, 28, 18, '#2a0a10', 2);
        for (var i = 0; i < 6; i++) { p.px(8 + i * 4, 17, '#fff'); p.px(9 + i * 4, 19, '#fff'); }
        p.eye(11, 7); p.eye(19, 7);
      } else {
        p.ell(17, 10, 12, 8, red);
        p.ell(17, 25, 11, 5, red);
        p.ell(17, 18, 9, 4, ['#4a0a18', '#2a0a10', '#1a0408']);
        for (var j = 0; j < 5; j++) { p.px(9 + j * 4, 14, '#fff'); p.px(9 + j * 4, 15, '#fff'); p.px(10 + j * 4, 22, '#fff'); p.px(10 + j * 4, 21, '#fff'); }
        p.eye(11, 4); p.eye(19, 4);
      }
    });
  }
  A.trap = trapHead(false); A.trapShut = trapHead(true);

  /* ---------- cây hai đầu, cây nước, cây bùn ---------- */
  function scaled(img, w, h, ox, oy, g, flip) { g.drawImage(img, 0, 0, img.width, img.height, ox, oy, w, h); }
  function twinHeads(src) {
    var c = document.createElement('canvas'); c.width = 42; c.height = 26;
    var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    scaled(src, 24, 24, 0, 2, g); scaled(src, 24, 24, 18, 2, g);
    return c;
  }
  A.twin = twinHeads(A.lamp); A.twinGlow = twinHeads(A.lampGlow);
  A.twinBase = (function () {
    var c = document.createElement('canvas'); c.width = 42; c.height = 14;
    var g = c.getContext('2d'); g.drawImage(A.lampBase, 0, 0); g.drawImage(A.lampBase, 16, 0);
    return c;
  })();
  A.lily = make(38, 16, function (p) {
    p.ell(19, 9, 17, 6, ['#8aee68', '#3aa83a', '#1e6a28']);
    p.line(19, 9, 34, 9, '#2a7ab8', 2);
    p.px(8, 6, '#c8ffb0'); p.px(9, 5, '#c8ffb0'); p.px(24, 12, '#1a5a22'); p.px(14, 12, '#1a5a22');
    p.ell(10, 5, 3.5, 2.5, ['#ffe0ec', '#ee7fac', '#b03a70']); p.px(10, 4, '#ffe060');
  });
  A.kelp = make(26, 38, function (p) {
    var d = '#1a8a68', l = '#4ad0a0';
    p.line(13, 37, 7, 28, d, 4); p.line(7, 28, 15, 19, d, 4); p.line(15, 19, 8, 10, d, 4);
    p.line(14, 37, 19, 27, d, 3); p.line(19, 27, 11, 18, d, 3);
    p.line(12, 37, 6, 28, l); p.line(8, 28, 14, 19, l);
    p.ell(10, 8, 7, 7, ['#6ae8b8', '#2aa880', '#0e5a44']);
    p.eye(5, 5); p.eye(10, 5);
    p.rect(7, 12, 5, 1, OUT);
  });
  A.cattail = make(30, 44, function (p) {
    p.ell(15, 42, 9, 2.5, ['#3a7a3a', '#285a28', '#1a4018']);
    p.line(14, 42, 14, 18, '#5aa038', 3); p.line(15, 42, 15, 18, '#8ad060');
    p.line(14, 36, 4, 24, '#5aa038', 2); p.line(15, 34, 25, 20, '#5aa038', 2);
    p.rect(10, 5, 9, 14, '#8a5428'); p.rect(10, 5, 2, 14, '#b88050'); p.rect(17, 5, 2, 14, '#5a3416');
    p.rect(13, 0, 3, 6, '#e8d8a0'); p.px(14, 0, '#fff4c8');
    p.rect(10, 8, 3, 3, '#fff'); p.rect(16, 8, 3, 3, '#fff'); p.px(11, 9, OUT); p.px(17, 9, OUT); p.px(11, 10, OUT); p.px(17, 10, OUT);
    p.rect(12, 14, 5, 1, OUT);
    p.px(9, 4, '#8a5428'); p.px(19, 4, '#8a5428'); p.px(8, 3, '#8a5428'); p.px(20, 3, '#8a5428');
  });
  A.mangrove = make(40, 38, function (p) {
    var root = '#7a5030', rl = '#a87848';
    p.line(20, 20, 4, 36, root, 4); p.line(20, 20, 12, 37, root, 4); p.line(20, 20, 29, 37, root, 4); p.line(20, 20, 36, 36, root, 4);
    p.line(19, 20, 5, 35, rl); p.line(19, 20, 13, 36, rl);
    p.ell(20, 15, 9, 10, ['#a87848', '#7a5030', '#4a2c18']);
    p.ell(20, 6, 14, 6, LEAF); p.ell(10, 8, 6, 3, LEAF); p.ell(31, 8, 6, 3, LEAF);
    p.px(14, 5, '#c8f080'); p.px(26, 4, '#c8f080');
    p.px(6, 24, '#d8d0b0'); p.px(34, 24, '#d8d0b0'); p.px(10, 32, '#d8d0b0'); p.px(31, 32, '#d8d0b0');
    p.eye(14, 12); p.eye(20, 12);
    p.rect(16, 19, 5, 1, OUT);
  });
  A.reed = make(26, 44, function (p) {
    p.ell(13, 42, 8, 2.5, ['#8a6a38', '#6a4a22', '#3a2410']);
    p.line(13, 41, 13, 10, '#5aa038', 3); p.line(14, 41, 14, 10, '#8ad060');
    for (var y = 14; y < 40; y += 7) p.rect(11, y, 5, 1, '#2a6a22');
    p.line(13, 30, 4, 22, '#5aa038', 2); p.line(14, 28, 23, 20, '#5aa038', 2);
    p.ell(13, 24, 6, 6, ['#a8f070', '#58b838', '#2a7a28']);
    p.eye(7, 21); p.eye(12, 21); p.rect(10, 28, 4, 1, OUT);
    p.line(13, 10, 13, 2, '#d8d0b8', 2); p.px(13, 0, '#fff'); p.px(12, 1, '#e8e8f0'); p.px(14, 1, '#e8e8f0'); p.rect(11, 9, 5, 2, '#8a6a38');
  });

  /* ---------- quái mới ---------- */
  A.bombug = make(28, 24, function (p) {
    var c = ['#ff9060', '#d83a20', '#7a1410'];
    p.ell(16, 14, 11, 8, c); p.ell(7, 12, 5, 5, ['#ffb080', '#e05030', '#901c14']);
    p.px(12, 8, '#ffc8a0'); p.px(13, 7, '#ffb888');
    p.rect(12, 11, 3, 3, '#ffe060'); p.rect(19, 13, 3, 3, '#ffe060'); p.rect(15, 16, 2, 2, '#ffe060');
    p.eye(3, 8); p.line(5, 6, 2, 2, '#7a1410', 1); p.line(9, 6, 10, 2, '#7a1410', 1);
    p.rect(14, 3, 3, 2, '#8a8a90'); p.line(16, 3, 19, 0, '#6a4a30');
    p.px(19, 0, '#fff060'); p.px(20, 0, '#ff9020'); p.px(19, 1, '#ff5020');
    p.rect(2, 16, 4, 2, OUT); p.rect(3, 16, 2, 1, '#7a1410');
  });
  A.leech = make(34, 16, function (p) {
    var c = ['#a878d8', '#6a3a98', '#3a1c60'];
    p.ell(26, 10, 6, 4, c); p.ell(19, 9, 6, 5, c); p.ell(12, 8, 6, 5, c); p.ell(6, 7, 5, 5, c);
    p.line(16, 5, 18, 5, '#c8a8f0'); p.line(22, 6, 24, 6, '#c8a8f0'); p.line(9, 3, 11, 3, '#c8a8f0');
    p.eye(2, 3); p.rect(1, 9, 4, 2, OUT); p.rect(2, 9, 2, 1, '#ff6080');
    p.px(14, 11, '#4a2878'); p.px(21, 12, '#4a2878');
  });
  (function () {
    var hat = make(12, 9, function (p) {
      p.rect(1, 2, 10, 6, '#fff'); p.rect(1, 2, 10, 1, '#fff'); p.rect(1, 7, 10, 1, '#c8d0d8');
      p.rect(5, 3, 2, 4, '#e83040'); p.rect(4, 4, 4, 2, '#e83040');
    });
    var c = document.createElement('canvas'); c.width = 30; c.height = 34;
    var g = c.getContext('2d');
    g.drawImage(A.mouse, 0, 8); g.drawImage(hat, 3, 0);
    g.fillStyle = OUT; g.fillRect(15, 21, 8, 8);
    g.fillStyle = '#fff'; g.fillRect(16, 22, 6, 6);
    g.fillStyle = '#e83040'; g.fillRect(18, 22, 2, 6); g.fillRect(16, 24, 6, 2);
    A.medic = c;
  })();
  /* trùm mới: dùng lại hình cũ + vương miện */
  A.beetleking = crowned(A.beetle, 10);
  A.snailking = (function () {
    var c = document.createElement('canvas'); c.width = 36; c.height = 38;
    var g = c.getContext('2d');
    g.drawImage(A.snailBody, 0, 20); g.drawImage(A.shell[0], 10, 10); g.drawImage(A.crown, 0, 0);
    return c;
  })();

  A.make = make;
  window.Art = A;
})();
