/* Vẽ, hoạt ảnh, menu và điều khiển. */
(function () {
  var E = window.Engine, G = E.G, A = window.Art, AU = window.GameAudio, LV = window.LEVELS;
  var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
  var ui = document.getElementById('ui'), stage = document.getElementById('stage');
  var SC = 2;                       // 1 điểm ảnh của hình = 2 điểm canvas, chuyển động mịn nửa điểm ảnh
  var MAXDECK = 7;
  var DIFF = { easy: { name: 'Dễ', hp: 0.75 }, normal: { name: 'Thường', hp: 1 }, hard: { name: 'Khó', hp: 1.3 } };
  var chapter = 0;

  var save = { done: 0, music: true, sfx: true, stars: {}, diff: 'normal', best: 0 };
  try { Object.assign(save, JSON.parse(localStorage.getItem(window.Account.key) || '{}')); } catch (e) {}
  function persist() { try { localStorage.setItem(window.Account.key, JSON.stringify(save)); } catch (e) {} window.Account.push(); }
  function audio() { if (!AU) return; AU.init(); AU.setMusic(save.music); AU.setSfx(save.sfx); }
  function sfx(n) { if (AU) AU.sfx(n); }
  function music(n) { if (AU) AU.playMusic(n); }

  var game = null, levelIdx = 0, deck = [], sel = null, hover = null, paused = false, speed = 1;
  var parts = [], shake = 0, banner = null, clock = 0;

  /* ---------- vẽ cơ bản ---------- */
  /* đặt ảnh theo điểm chân (giữa đáy), có co giãn và xoay */
  function blit(img, x, y, sx, sy, rot, flash) {
    ctx.save();
    ctx.translate(Math.round(x * SC) / SC, Math.round(y * SC) / SC);
    if (rot) { ctx.translate(0, -img.height / 2); ctx.rotate(rot); ctx.translate(0, img.height / 2); }
    ctx.scale(sx || 1, sy || 1);
    if (flash) ctx.filter = 'brightness(2.4)';
    ctx.drawImage(img, -img.width / 2, -img.height);
    ctx.restore();
  }
  function shadow(x, y, w) {
    ctx.fillStyle = 'rgba(20,30,20,.28)';
    ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.25, 0, 0, 7); ctx.fill();
  }
  function text(s, x, y, size, color, align) {
    ctx.font = '900 ' + size + 'px Consolas, "Segoe UI", monospace';
    ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = 2.5; ctx.strokeStyle = '#2a1a24';
    ctx.strokeText(s, x, y); ctx.fillStyle = color || '#fff'; ctx.fillText(s, x, y);
  }
  function box(x, y, w, h, fill, light, dark) {
    ctx.fillStyle = '#2a1a24'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = light; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    ctx.fillStyle = dark; ctx.fillRect(x + 2, y + 2, w - 3, h - 3);
    ctx.fillStyle = fill; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  }
  /* đường bo góc dùng chung cho HUD và mây */
  function rr(x, y, w, h, rad) {
    rad = Math.max(0, Math.min(rad, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad); ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad); ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  /* ---------- nền từng loại thời tiết (vẽ sẵn một lần) ---------- */
  var bgCache = {};
  var SKINS = {
    day:   { sky: '#6ec8ff', g1: '#5ecc38', g2: '#4aaa28', soil: '#c89060', tint: null },
    dusk:  { sky: '#ff9850', g1: '#6aaa38', g2: '#58962c', soil: '#b07848', tint: 'rgba(255,100,30,.14)' },
    night: { sky: '#0c1838', g1: '#3a7a3a', g2: '#2e6a30', soil: '#6a4a38', tint: 'rgba(10,20,80,.32)' },
    rain:  { sky: '#4a5a70', g1: '#488a3a', g2: '#3c7a30', soil: '#6a4a30', tint: 'rgba(20,40,70,.24)' }
  };
  function background(theme) {
    if (bgCache[theme]) return bgCache[theme];
    var k = SKINS[theme], seed = 7;
    function r() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var c = A.make(G.W, G.H, function (p) {
      for (var sy = 0; sy < 46; sy++) {
        var sf = sy / 46;
        p.rect(0, sy, G.W, 1, theme === 'night' ? 'rgb(' + (12 + sf * 20 | 0) + ',' + (24 + sf * 30 | 0) + ',' + (56 + sf * 30 | 0) + ')' :
          theme === 'dusk' ? 'rgb(' + (255 - sf * 40 | 0) + ',' + (152 - sf * 60 | 0) + ',' + (80 + sf * 20 | 0) + ')' :
          theme === 'rain' ? 'rgb(' + (74 + sf * 10 | 0) + ',' + (90 + sf * 10 | 0) + ',' + (112 + sf * 10 | 0) + ')' :
          'rgb(' + (110 - sf * 20 | 0) + ',' + (200 + sf * 10 | 0) + ',' + (255 | 0) + ')');
      }
      for (var i = 0; i < 20; i++) p.ell(i * 26 + r() * 14, 46, 20, 10 + r() * 10, ['#4a9848', '#387838', '#286028']);
      p.rect(0, 44, G.W, G.H - 44, k.soil);
      for (var row = 0; row < G.ROWS; row++) for (var col = 0; col < G.COLS; col++) {
        var x = G.X0 + col * G.CW, y = G.Y0 + row * G.CH;
        p.rect(x, y, G.CW, G.CH, (row + col) % 2 ? k.g1 : k.g2);
        p.rect(x, y, G.CW, 1, (row + col) % 2 ? 'rgba(255,255,220,.12)' : 'rgba(0,0,0,.06)');
        p.rect(x, y + G.CH - 1, G.CW, 1, (row + col) % 2 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,220,.08)');
      }
      for (i = 0; i < 500; i++) {
        var gx = G.X0 + r() * (G.CW * G.COLS - 3), gy = G.Y0 + r() * (G.CH * G.ROWS - 4);
        p.px(gx | 0, gy | 0, 'rgba(200,255,150,.35)');
      }
      for (i = 0; i < 30; i++) {
        var fx = G.X0 + r() * 370, fy = G.Y0 + r() * 212;
        p.px(fx | 0, fy | 0, ['#fff', '#ffd0e8', '#ffe040'][i % 3]); p.px((fx | 0) + 1, fy | 0, '#ffa020');
      }
      var right = G.X0 + G.CW * G.COLS;
      p.rect(right, G.Y0 - 4, G.W - right, G.H - G.Y0 + 4, k.soil);
      for (i = 0; i < 120; i++) {
        var dx = right + r() * 38 | 0, dy = G.Y0 + r() * 215 | 0;
        p.rect(dx, dy, 2, 1, 'rgba(60,30,20,.4)');
        if (i % 8 === 0) { p.rect(dx, dy - 2, 1, 4, 'rgba(80,120,40,.35)'); p.px(dx, dy - 3, 'rgba(120,180,60,.5)'); }
      }
      p.rect(0, 70, 32, 200, '#d8b070');
      for (i = 72; i < 270; i += 6) { p.rect(0, i, 32, 1, '#c09858'); p.rect(0, i + 1, 32, 1, '#a88048'); }
      p.rect(2, 150, 22, 48, '#5a3820'); p.rect(4, 152, 18, 44, '#7a4a2c');
      p.rect(4, 152, 18, 2, '#9a6a40'); p.rect(19, 172, 2, 3, '#ffd838');
      p.rect(5, 96, 22, 22, '#5a3820'); p.rect(7, 98, 18, 18, theme === 'night' || theme === 'rain' ? '#ffd860' : '#a0d8e8');
      p.rect(15, 98, 2, 18, '#5a3820'); p.rect(7, 106, 18, 2, '#5a3820');
      if (theme === 'night' || theme === 'rain') {
        p.rect(8, 99, 6, 6, '#fff4a0'); p.rect(17, 99, 6, 6, '#fff4a0');
        p.rect(8, 109, 6, 6, '#ffe880'); p.rect(17, 109, 6, 6, '#ffe880');
      }
      for (i = 0; i < 42; i++) { var h = 32 - i; p.rect(0, 74 - i, Math.max(0, h + 14), 1, i % 3 === 0 ? '#d84830' : i % 3 === 1 ? '#c03828' : '#a82820'); }
      for (var y = G.Y0 - 2; y < G.H; y += 10) {
        p.rect(33, y, 5, 8, '#8a6038'); p.rect(33, y, 2, 8, '#c8a068'); p.rect(36, y, 2, 8, '#6a4028');
        p.rect(33, y + 8, 5, 2, '#5a3018');
      }
    }, true);
    var g = c.getContext('2d');
    if (theme === 'night') {
      g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(440, 16, 9, 0, 7); g.fill();
      for (var i = 0; i < 60; i++) g.fillRect(r() * G.W | 0, r() * 30 | 0, 1, 1);
    } else if (theme !== 'rain') {
      g.fillStyle = theme === 'dusk' ? '#ffe0a0' : '#fff4a0'; g.beginPath(); g.arc(440, theme === 'dusk' ? 28 : 15, 10, 0, 7); g.fill();
    }
    return (bgCache[theme] = c);
  }

  /* ---------- nhân vật ---------- */
  function drawUnit(u, ghost) {
    var t = (ghost ? clock : u.t) + (u.seed || 0), x = u.x, y = u.y;
    var pop = ghost ? 1 : Math.min(1, u.t / 0.25);
    var over = pop < 1 ? 1 + Math.sin(pop * Math.PI) * 0.3 : 1;
    var br = Math.sin(t * 3.2) * 0.04;
    var rec = u.shoot > 0 ? Math.sin(Math.min(1, u.shoot / 0.25) * Math.PI) : 0;
    var sx = (1 - br + rec * 0.12) * (0.5 + pop / 2) * over, sy = (1 + br - rec * 0.14) * pop * over;
    var fl = u.flash > 0 && Math.sin(clock * 30) > 0.3;
    if (u.id !== 'lotus') shadow(x, y, 12);
    switch (u.id) {
      case 'lamp': {
        blit(A.lampBase, x, y + 2, sx, sy);
        var bob = Math.sin(t * 2.4) * 1.6, glow = u.act < 1.2 || rec > 0;
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255,210,70,' + (glow ? 0.2 : 0.07 + Math.sin(t * 4) * 0.02) + ')';
        ctx.beginPath(); ctx.arc(x, y - 20 + bob, 18, 0, 7); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        blit(glow ? A.lampGlow : A.lamp, x, y - 8 + bob, sx, sy, Math.sin(t * 1.7) * 0.07, fl);
        for (var i = 0; i < 3; i++) {
          var a = t * 2 + i * 2.1;
          ctx.fillStyle = '#f8ff9a'; ctx.fillRect(x + Math.cos(a) * 15, y - 20 + Math.sin(a * 1.3) * 10, 1.5, 1.5);
        }
        break;
      }
      case 'corn': blit(A.corn, x - rec * 4, y + 2, sx, sy, Math.sin(t * 1.8) * 0.04 - rec * 0.12, fl); break;
      case 'bamboo': {
        var st = u.hp > u.max * 0.66 ? 0 : u.hp > u.max * 0.33 ? 1 : 2;
        blit(A.bamboo[ghost ? 0 : st], x, y + 2, sx, sy, Math.sin(t * 1.3) * 0.02, fl); break;
      }
      case 'lotus':
        blit(A.lotusBase, x, y + 4, pop, pop);
        blit(A.lotus, x - rec * 3, y - 2 + Math.sin(t * 2) * 1.2, sx, sy, Math.sin(t * 1.4) * 0.05, fl); break;
      case 'banana':
        if (u.out) blit(A.banana, x, y + 2, sx * 0.94, sy * 0.9, -0.08, fl);
        else blit(A.banana, x, y + 2, sx, sy, Math.sin(t * 2.2) * 0.07 + rec * 0.4, fl);
        break;
      case 'mia': blit(A.mia, x - rec * 4, y + 2, sx, sy, Math.sin(t * 1.6) * 0.05 + rec * 0.18, fl); break;
      case 'nam': blit(A.nam, x, y + 2, sx + rec * 0.15, sy - rec * 0.18, Math.sin(t * 2) * 0.03, fl); break;
      case 'ot': {
        var h = ghost ? 1 : 1 + u.t * u.t * 0.5;
        blit(A.ot, x + (ghost ? 0 : Math.sin(u.t * 70) * 2), y + 2, h * pop, h * pop, 0, !ghost && Math.sin(u.t * u.t * 45) > 0.3);
        break;
      }
      case 'durian': blit(A.durian, x, y + 3, sx + rec * 0.08, sy + rec * 0.5, 0, false); break;
      case 'coconut': {
        var w = ghost ? 1 : 1 + u.t * u.t * 0.45;
        blit(A.coconut, x + (ghost ? 0 : Math.sin(u.t * 60) * u.t * 1.5), y + 2, w * pop, w * pop, 0, !ghost && Math.sin(u.t * u.t * 40) > 0.4);
        break;
      }
    }
  }

  function legs(x, y, t, n, gap, rate) {
    for (var i = 0; i < n; i++) {
      var ph = t * rate + i * Math.PI;
      blit(A.leg, x + (i - (n - 1) / 2) * gap + Math.cos(ph) * 2, y + 2 - Math.max(0, Math.sin(ph)) * 2.5);
    }
  }

  function drawPest(p) {
    var x = p.x, y = p.y + (p.type === 'ratking' ? 3 : 0), t = p.t, e = p.eating;
    var fl = p.flash > 0;
    var lunge = e ? Math.abs(Math.sin(t * 9)) : 0;
    if (p.slow > 0) { ctx.fillStyle = 'rgba(130,220,255,.45)'; ctx.beginPath(); ctx.ellipse(x, y, 16, 4, 0, 0, 7); ctx.fill(); }
    switch (p.type) {
      case 'mouse': case 'potmouse': {
        shadow(x, y, 11);
        var step = e ? 0 : Math.abs(Math.sin(t * 8)), ox = x - lunge * 3;
        blit(A.tail, x + 15, y - 6 + Math.sin(t * 6) * 1.5, 1, 1, Math.sin(t * 5) * 0.2);
        blit(A.foot, ox - 4 + (e ? 0 : Math.cos(t * 8) * 4), y + 2 - (e ? 0 : Math.max(0, Math.sin(t * 8)) * 3));
        blit(A.foot, ox + 7 - (e ? 0 : Math.cos(t * 8) * 4), y + 2 - (e ? 0 : Math.max(0, -Math.sin(t * 8)) * 3));
        var tilt = -lunge * 0.22 + (e ? 0 : Math.sin(t * 8) * 0.05);
        blit(A.mouse, ox, y - 1 - step * 2, 1 + step * 0.03, 1 - step * 0.04, tilt, fl);
        if (p.type === 'potmouse' && p.hp > 200) blit(A.pot, ox - 5 + lunge, y - 17 - step * 2, 1, 1, tilt + Math.sin(t * 8 + 1) * 0.08, fl);
        break;
      }
      case 'snail': {
        shadow(x, y, 14);
        var st = e ? lunge * 0.08 : Math.sin(t * 3.5) * 0.09;
        blit(A.snailBody, x - 2 - lunge * 2, y + 2, 1 + st, 1 - st, 0, fl);
        blit(A.shell[p.hp < p.max / 2 ? 1 : 0], x + 7 - st * 12, y - 3, 1, 1, Math.sin(t * 3.5 - 1) * 0.06, fl);
        break;
      }
      case 'hopper': {
        var air = p.jump > 0 ? Math.sin((1 - p.jump / 0.6) * Math.PI) : 0;
        var hop = p.jump > 0 || e ? 0 : Math.abs(Math.sin(t * 7)) * 5;
        shadow(x, y, 12 - air * 5);
        var yy = y - hop - air * 32;
        blit(A.hopLeg, x + 6, yy + 1, 1, 1, -air * 0.7 + hop * 0.04);
        blit(A.hopper, x - lunge * 3, yy - 1, 1, 1, air ? 0.35 - p.jump : -lunge * 0.2, fl);
        blit(A.hopLeg, x + 10, yy + 3, 1, 1, -air * 0.9 + hop * 0.05);
        break;
      }
      case 'beetle': {
        shadow(x, y, 17);
        legs(x + 2, y, e ? 0 : t, 4, 8, 8);
        blit(A.beetle, x - lunge * 4, y - 2 - (e ? 0 : Math.abs(Math.sin(t * 8))), 1, 1, -lunge * 0.12, fl);
        break;
      }
      case 'crow': {
        shadow(x, y, 8);
        var fy = y - 16 + Math.sin(t * 3) * 3 + lunge * 8, flap = Math.sin(t * 13);
        blit(A.wing, x + 6, fy - 8, 0.8, flap * 0.9, 0.2);
        blit(A.crowBody, x - lunge * 3, fy, 1, 1, -lunge * 0.3, fl);
        blit(A.wing, x + 9, fy - 5 - flap * 4, 1, flap > 0 ? 0.3 + flap * 0.7 : flap, 0, fl);
        break;
      }
      case 'crab': {
        shadow(x, y, 15);
        legs(x + 3, y, e ? 0 : t, 4, 7, 10);
        blit(A.crab, x - lunge * 4, y - 2 - (e ? 0 : Math.abs(Math.sin(t * 9))), 1, 1, Math.sin(t * 9) * 0.05 - lunge * 0.1, fl);
        break;
      }
      case 'mole': {
        if (p.under) {
          blit(A.mound, x, y + 3 + Math.sin(t * 14), 1 + Math.sin(t * 14) * 0.06, 1);
          if (Math.random() < 0.25) burst(x + 12, y - 4, 1, ['#c89060'], 30, 140, 0.35, 2);
        } else {
          shadow(x, y, 12);
          blit(A.mole, x - lunge * 3, y + 1 - (e ? 0 : Math.abs(Math.sin(t * 7)) * 2), 1, 1, Math.sin(t * 7) * 0.08 - lunge * 0.2, fl);
        }
        break;
      }
      case 'wasp': {
        shadow(x, y, 7);
        var wy = y - 20 + Math.sin(t * 6) * 4 + lunge * 10, wf = Math.sin(clock * 55);
        blit(A.gnatWing, x + 3, wy - 14, 0.9, wf, -0.4);
        blit(A.wasp, x - lunge * 4, wy, 1, 1, Math.sin(t * 6) * 0.08 - lunge * 0.3, fl);
        blit(A.gnatWing, x + 8, wy - 13 - wf * 2, 1, wf, 0.3);
        break;
      }
      case 'crowking': {
        shadow(x, y, 22);
        var ky = y - 10 + Math.sin(t * 2) * 4 + lunge * 8, kf = Math.sin(t * 7);
        blit(A.wing, x + 8, ky - 30, 2, kf * 1.8, 0.2);
        blit(A.crowking, x - lunge * 5, ky, 1, 1, -lunge * 0.2, fl);
        blit(A.wing, x + 16, ky - 14 - kf * 8, 2.2, kf > 0 ? 0.6 + kf * 1.4 : kf * 2, 0, fl);
        bossBar(p, 'QUẠ CHÚA');
        break;
      }
      case 'ratking': {
        shadow(x, y, 26);
        var s = Math.abs(Math.sin(t * 3));
        blit(A.tail, x + 33, y - 8 + Math.sin(t * 3) * 3, 2, 2, Math.sin(t * 2) * 0.2);
        blit(A.foot, x - 10 + (e ? 0 : Math.cos(t * 3) * 6), y + 3, 1.8, 1.8);
        blit(A.foot, x + 14 - (e ? 0 : Math.cos(t * 3) * 6), y + 3, 1.8, 1.8);
        blit(A.king, x - lunge * 6, y - 2 - (e ? 0 : s * 3), 1 + s * 0.02, 1 - s * 0.03, -lunge * 0.15, fl);
        bossBar(p, 'VUA CHUỘT');
        break;
      }
    }
    if (p.slow > 0) { ctx.fillStyle = '#dff6ff'; ctx.fillRect(x - 8, y - 22 - (clock * 12 % 8), 2, 2); ctx.fillRect(x + 7, y - 12 - (clock * 9 % 8), 1.5, 1.5); }
  }

  function bossBar(p, name) {
    ctx.fillStyle = '#2a1a24'; ctx.fillRect(140, 263, 202, 6);
    ctx.fillStyle = '#e83848'; ctx.fillRect(141, 264, 200 * Math.max(0, p.hp / p.max), 4);
    text(name, 112, 265, 8, '#ffd23a');
  }

  /* ---------- hạt hiệu ứng ---------- */
  function burst(x, y, n, colors, spd, grav, life, size) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, v = spd * (0.35 + Math.random() * 0.65);
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spd * 0.3, g: grav,
        c: colors[i % colors.length], t: life * (0.6 + Math.random() * 0.4), s: size });
    }
  }
  function events() {
    if (!game) return;
    game.ev.forEach(function (e) {
      if (e.t === 'sfx') sfx(e.n);
      else if (e.t === 'poof') burst(e.x, e.y, 14, ['#fff', '#d8d0e0', '#a898b8'], 45, -10, 0.55, 3);
      else if (e.t === 'soil') burst(e.x, e.y, 10, ['#c89060', '#8a5a34'], 50, 200, 0.4, 2);
      else if (e.t === 'leaf') burst(e.x, e.y, 14, ['#9be35a', '#56b13e'], 55, 160, 0.6, 2.5);
      else if (e.t === 'splash') burst(e.x, e.y, 6, ['#fff6a8', '#ffcc30'], 50, 150, 0.3, 1.5);
      else if (e.t === 'splashIce') burst(e.x, e.y, 7, ['#fff', '#8fdcff'], 45, 90, 0.4, 1.5);
      else if (e.t === 'boom') {
        burst(e.x, e.y, 70, ['#fff', '#ffe860', '#ff9a30', '#e8503a', '#8a5a34'], 150, 120, 0.8, 4);
        parts.push({ ring: true, x: e.x, y: e.y, t: 0.45, max: 0.45 }); shake = 0.45;
      } else if (e.t === 'spores') burst(e.x, e.y, 18, ['#f0d0ff', '#b868e8', '#fff'], 70, 60, 0.5, 2.5);
      else if (e.t === 'fire') {
        for (var fx0 = G.X0 + 10; fx0 < G.W; fx0 += 18) burst(fx0, e.y, 9, ['#fff6a0', '#ffb030', '#e83828'], 45, -90, 0.8, 4);
        shake = 0.3;
      } else if (e.t === 'big') banner = { s: game.wave >= game.waves.length ? 'ĐỢT CUỐI CÙNG!' : 'CẢ ĐÀN KÉO TỚI!', t: 2.6 };
    });
    game.ev.length = 0;
  }
  function updateParts(dt) {
    parts.forEach(function (q) {
      q.t -= dt;
      if (q.ring) return;
      q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt;
    });
    parts = parts.filter(function (q) { return q.t > 0; });
    if (shake > 0) shake -= dt;
    if (banner && (banner.t -= dt) <= 0) banner = null;
  }

  /* ---------- thanh trên ---------- */
  var CARD = { x: 54, y: 2, w: 34, h: 40 };
  function cardRect(i) { return { x: CARD.x + i * (CARD.w + 2), y: CARD.y, w: CARD.w, h: CARD.h }; }
  var BTN = {
    shovel: { x: 304, y: 6, w: 32, h: 32 },
    speed: { x: 416, y: 6, w: 28, h: 20 },
    pause: { x: 448, y: 6, w: 28, h: 20 }
  };
  function iconImg(id) { var i = A[id]; return Array.isArray(i) ? i[0] : i; }
  function cards() { return game.level.mod && game.level.mod.belt ? game.belt : game.deck; }

  function hud() {
    var belt = game.level.mod && game.level.mod.belt;
    var barW = CARD.x + cards().length * (CARD.w + 2) + 4;
    ctx.fillStyle = '#3a1a0a'; ctx.fillRect(0, 0, barW + 2, 44);
    var grd = ctx.createLinearGradient(0, 0, 0, 43);
    grd.addColorStop(0, '#8a5a30'); grd.addColorStop(0.3, '#6a3a18'); grd.addColorStop(1, '#4a2208');
    ctx.fillStyle = grd; ctx.fillRect(1, 1, barW, 42);
    ctx.fillStyle = 'rgba(255,200,120,.12)'; ctx.fillRect(1, 1, barW, 2);
    ctx.fillStyle = '#2a1008'; ctx.fillRect(1, 42, barW, 1);
    ctx.fillStyle = '#3a1a0a'; ctx.fillRect(0, 0, 50, 44);
    var sg = ctx.createLinearGradient(1, 1, 1, 42);
    sg.addColorStop(0, '#6a4020'); sg.addColorStop(0.4, '#4a2a10'); sg.addColorStop(1, '#3a1808');
    ctx.fillStyle = sg; ctx.fillRect(1, 1, 48, 42);
    if (belt) { text('BĂNG', 26, 15, 9, '#ffe860'); text('CHUYỀN', 26, 28, 9, '#ffe860'); }
    else {
      ctx.fillStyle = '#1a5a88'; ctx.beginPath(); ctx.arc(26, 20, 11, 0, 7); ctx.fill();
      ctx.fillStyle = '#2898d8'; ctx.beginPath(); ctx.arc(26, 20, 9, 0, 7); ctx.fill();
      ctx.fillStyle = '#70e0ff'; ctx.beginPath(); ctx.arc(24, 18, 3, 0, 7); ctx.fill();
      blit(A.dew, 26, 24, 0.7, 0.7);
      text(String(game.dew), 26, 35, 11, '#e8ffff');
    }
    if (belt) {
      box(CARD.x - 2, 1, 7 * 36 + 2, 42, '#3a2a30', '#6a5860', '#20141a');
      for (var t = 0; t < 7 * 36 - 4; t += 8) { ctx.fillStyle = '#6a5860'; ctx.fillRect(CARD.x + (t + clock * 14) % (7 * 36 - 4), 40, 3, 2); }
    }
    cards().forEach(function (id, i) {
      var r = cardRect(i), d = E.UNITS[id], cd = !belt && game.cd[id] > 0 ? game.cd[id] / d.cd : 0, can = belt || (game.dew >= d.cost && !cd);
      var on = sel === id && (!belt || cards().indexOf(id) === i);
      ctx.fillStyle = '#2a1a0a'; ctx.fillRect(r.x - 1, r.y - 1, r.w + 2, r.h + 2);
      var cg = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
      cg.addColorStop(0, on ? '#fff8d0' : '#f0e0c0');
      cg.addColorStop(0.6, on ? '#f0d890' : '#d8c098');
      cg.addColorStop(1, on ? '#e0c070' : '#c0a070');
      ctx.fillStyle = cg; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = 'rgba(255,255,240,.2)'; ctx.fillRect(r.x, r.y, r.w, 2);
      var img = iconImg(id), k = Math.min(1, 26 / img.height, 30 / img.width);
      blit(img, r.x + r.w / 2, r.y + 29, k, k);
      if (!belt) text(String(d.cost), r.x + r.w / 2, r.y + 35, 8, game.dew >= d.cost ? '#fff' : '#ff6050');
      text(String(i + 1), r.x + 6, r.y + 7, 6, '#ffd838');
      if (!can) { ctx.fillStyle = 'rgba(20,10,20,.5)'; ctx.fillRect(r.x, r.y, r.w, r.h); }
      if (cd) { ctx.fillStyle = 'rgba(20,10,20,.5)'; ctx.fillRect(r.x, r.y, r.w, r.h * cd); }
      if (on) { ctx.strokeStyle = '#ffe860'; ctx.lineWidth = 1.5; ctx.strokeRect(r.x - 1, r.y - 1, r.w + 2, r.h + 2); }
    });
    var s = BTN.shovel;
    ctx.fillStyle = '#2a1a0a'; ctx.fillRect(s.x - 1, s.y - 1, s.w + 2, s.h + 2);
    ctx.fillStyle = sel === 'shovel' ? '#fff2a8' : '#c8a060';
    ctx.fillRect(s.x, s.y, s.w, s.h);
    if (sel !== 'shovel') blit(A.shovel, s.x + 16, s.y + 26);
    [BTN.speed, BTN.pause].forEach(function (b) {
      ctx.fillStyle = '#2a1a0a'; ctx.fillRect(b.x - 1, b.y - 1, b.w + 2, b.h + 2);
      ctx.fillStyle = '#8a5a30'; ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = 'rgba(255,200,120,.15)'; ctx.fillRect(b.x, b.y, b.w, 1);
    });
    text(speed + '×', BTN.speed.x + 14, BTN.speed.y + 11, 10);
    text('II', BTN.pause.x + 14, BTN.pause.y + 11, 10);
    var px = 344, pw = 70;
    if (game.level.endless) {
      text('VÔ TẬN', px + pw / 2, 11, 9, '#ffd23a'); text('Đợt ' + game.wave, px + pw / 2, 26, 12, '#fff');
      return;
    }
    var n = game.level.waves.length;
    text('Màn ' + (levelIdx + 1), px + pw / 2, 11, 8, '#ffd838');
    ctx.fillStyle = '#2a1a0a'; ctx.fillRect(px, 19, pw, 10);
    ctx.fillStyle = '#4a2a1a'; ctx.fillRect(px + 1, 20, pw - 2, 8);
    ctx.fillStyle = '#78c838'; ctx.fillRect(px + 2, 21, (pw - 4) * game.wave / n, 6);
    ctx.fillStyle = 'rgba(255,255,200,.2)'; ctx.fillRect(px + 2, 21, (pw - 4) * game.wave / n, 2);
    game.level.waves.forEach(function (w, i) {
      if (!w.big) return;
      var fx = px + pw * (i + 1) / n - 2;
      ctx.fillStyle = '#2a1a24'; ctx.fillRect(fx, 15, 2, 14);
      ctx.fillStyle = i < game.wave ? '#ffe860' : '#e83040'; ctx.fillRect(fx + 2, 15, 5, 5);
    });
  }

  /* ---------- khung hình ---------- */
  function cellAt(m) {
    var c = Math.floor((m.x - G.X0) / G.CW), r = Math.floor((m.y - G.Y0) / G.CH);
    return c >= 0 && c < G.COLS && r >= 0 && r < G.ROWS ? { c: c, r: r } : null;
  }

  function render() {
    ctx.setTransform(SC, 0, 0, SC, 0, 0);
    ctx.imageSmoothingEnabled = false;
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake * 9, (Math.random() - 0.5) * shake * 9);
    var theme = game ? game.level.theme : 'day';
    ctx.drawImage(background(theme), 0, 0);
    if (!game) { demo(); return; }

    var cell = hover && sel && cellAt(hover);
    if (cell) {
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      ctx.fillRect(G.X0 + cell.c * G.CW, G.Y0, G.CW, G.CH * G.ROWS);
      ctx.fillRect(G.X0, G.Y0 + cell.r * G.CH, G.CW * G.COLS, G.CH);
    }
    scenery(theme);
    for (var row = 0; row < G.ROWS; row++) {
      game.rocks.forEach(function (q) { if (q[1] === row) { shadow(E.cellX(q[0]), E.cellY(row), 15); blit(A.rock, E.cellX(q[0]), E.cellY(row) + 4); } });
      var dog = game.dogs[row];
      if (dog.state !== 'gone') {
        var run = dog.state === 'run', ph = clock * (run ? 22 : 0);
        shadow(dog.x, E.cellY(row), 11);
        if (run) legs(dog.x - 2, E.cellY(row), ph, 2, 14, 1);
        blit(A.dog, dog.x, E.cellY(row) - (run ? Math.abs(Math.sin(ph)) * 4 : 0),
          1, run ? 1 : 1 + Math.sin(clock * 2 + row) * 0.03, run ? Math.sin(ph) * 0.12 : 0);
        if (run && Math.random() < 0.5) burst(dog.x - 12, E.cellY(row), 1, ['#c89060'], 30, 60, 0.3, 2);
      }
      game.units.forEach(function (u) { if (u.row === row && u.id === 'durian') drawUnit(u); });
      game.units.forEach(function (u) { if (u.row === row && u.id !== 'durian') drawUnit(u); });
      game.pests.filter(function (p) { return p.row === row; }).sort(function (a, b) { return b.x - a.x; }).forEach(drawPest);
    }
    game.shots.forEach(function (b) {
      if (b.kind === 'mia') blit(A.spear, b.x, b.y + 3);
      else if (b.kind === 'spore') blit(A.spore, b.x, b.y + 6, 1.1, 1.1, clock * 8);
      else if (b.kind === 'banana') blit(A.boomer, b.x, b.y + 7, 1.2, 1.2, clock * 16);
      else {
        ctx.fillStyle = b.kind === 'corn' ? 'rgba(255,220,80,.35)' : 'rgba(140,220,255,.4)';
        ctx.fillRect(b.x - 10, b.y - 1, 8, 2);
        blit(b.kind === 'corn' ? A.kernel : A.ice, b.x, b.y + 4, 1, 1, b.kind === 'corn' ? clock * 10 : 0);
      }
    });

    var k = SKINS[theme];
    if (k.tint) { ctx.fillStyle = k.tint; ctx.fillRect(-5, 0, G.W + 10, G.H + 5); }
    lights(theme);
    weather(theme);
    if (game.level.mod && game.level.mod.fog) fog();
    ctx.drawImage(vignette, 0, 0);

    game.dews.forEach(function (d) {
      var x = d.x, y = d.y, a = 1;
      if (d.got) { var q = Math.min(1, d.got / 0.45), e = q * q; x += (26 - x) * e; y += (24 - y) * e; a = 1 - q * 0.6; }
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(150,240,255,.28)'; ctx.beginPath(); ctx.arc(x, y - 6, 11 + Math.sin(clock * 5 + d.x) * 1.5, 0, 7); ctx.fill();
      blit(A.dew, x, y + 2, 1 + Math.sin(clock * 6) * 0.05, 1 - Math.sin(clock * 6) * 0.05);
      ctx.globalAlpha = 1;
    });
    parts.forEach(function (q) {
      if (q.ring) {
        var f = 1 - q.t / q.max;
        ctx.strokeStyle = 'rgba(255,250,200,' + (1 - f) + ')'; ctx.lineWidth = 6 * (1 - f) + 1;
        ctx.beginPath(); ctx.arc(q.x, q.y, 10 + f * 70, 0, 7); ctx.stroke();
      } else { ctx.fillStyle = q.c; ctx.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); }
    });

    if (cell && sel !== 'shovel' && !game.unitAt(cell.c, cell.r) && !game.rockAt(cell.c, cell.r)) {
      ctx.globalAlpha = 0.55;
      drawUnit({ id: sel, x: E.cellX(cell.c), y: E.cellY(cell.r), hp: 1, max: 1, act: 5 }, true);
      ctx.globalAlpha = 1;
    }
    hud();
    if (sel === 'shovel' && hover) blit(A.shovel, hover.x + 6, hover.y + 8, 1, 1, Math.sin(clock * 8) * 0.15);
    if (banner) {
      var z = 1 + Math.max(0, banner.t - 2.3) * 2;
      ctx.save(); ctx.translate(G.W / 2, 140); ctx.scale(z, z);
      text(banner.s, 0, 0, 22, Math.sin(clock * 10) > 0 ? '#ff5040' : '#ffd23a'); ctx.restore();
    }
    var first = game.waves[0].at;
    if (game.time < 6) text(game.level.name, G.W / 2, 60, 14, '#fff');
    else if (game.wave === 0 && game.time > first - 4) text('Chúng sắp tới...', G.W / 2, 60, 12, '#ffd23a');
  }

  /* mây trôi, khói bếp, cỏ và hoa lay theo gió */
  function scenery(theme) {
    var i, x;
    if (theme !== 'rain') {
      ctx.globalAlpha = theme === 'night' ? 0.2 : theme === 'dusk' ? 0.7 : 0.9;
      ctx.fillStyle = theme === 'night' ? '#8890b8' : theme === 'dusk' ? '#ffe0c0' : '#fff';
      for (i = 0; i < 5; i++) {
        x = (i * 128 + clock * (2 + i * 0.5)) % 580 - 50;
        var cy = 6 + (i % 3) * 10, cw = 30 + (i % 2) * 16;
        ctx.beginPath();
        ctx.arc(x + cw / 2, cy + 6, 8, 0, 7); ctx.arc(x + cw / 3, cy + 3, 7, 0, 7);
        ctx.arc(x + cw * 2 / 3, cy + 4, 6, 0, 7); ctx.arc(x + 5, cy + 7, 5, 0, 7); ctx.arc(x + cw - 5, cy + 7, 5, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    for (i = 0; i < 6; i++) {
      var f = (clock * 0.3 + i / 6) % 1;
      ctx.fillStyle = 'rgba(230,230,235,' + (1 - f) * 0.4 + ')';
      ctx.fillRect(16 + f * 12 + Math.sin(clock + i) * 2, 50 - f * 30, 3 + f * 5, 3 + f * 4);
    }
    for (i = 0; i < 50; i++) {
      x = G.X0 + (i * 83.7) % (G.CW * G.COLS - 6);
      var y = G.Y0 + 6 + (i * 47.3) % (G.CH * G.ROWS - 8), sw = Math.sin(clock * 2.2 + x * 0.05) * 1.5;
      ctx.fillStyle = '#2a7828'; ctx.fillRect(x, y - 2, 1, 3); ctx.fillRect(x - 2 + sw * 0.5, y - 3, 1, 3); ctx.fillRect(x + 2 + sw * 0.5, y - 3, 1, 3);
      ctx.fillStyle = '#90d848'; ctx.fillRect(x + sw, y - 5, 1, 3);
      if (i % 4 === 0) { ctx.fillStyle = i % 8 ? '#ff90c0' : '#fff080'; ctx.fillRect(x - 1 + sw, y - 7, 3, 3); ctx.fillStyle = '#ff8020'; ctx.fillRect(x + sw, y - 6, 1, 1); }
    }
    if (theme === 'day') {
      for (i = 0; i < 3; i++) {
        var bx = (clock * (8 + i * 4) + i * 170) % 450, by = 60 + i * 70 + Math.sin(clock * 1.5 + i) * 20;
        var w = Math.abs(Math.sin(clock * 10 + i * 2)) * 3 + 1;
        ctx.fillStyle = '#ffe0a0'; ctx.fillRect(bx - w, by, w, 2); ctx.fillRect(bx + 1, by, w, 2);
        ctx.fillStyle = '#ffa050'; ctx.fillRect(bx - 1, by - w, 2, w); ctx.fillRect(bx - 1, by + 2, 2, w);
      }
    }
  }
  function glow(x, y, r, color) {
    var g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  /* quầng sáng ban đêm của đèn và đạn */
  function lights(theme) {
    if (theme === 'day') return;
    ctx.globalCompositeOperation = 'lighter';
    game.units.forEach(function (u) { if (u.id === 'lamp') glow(u.x, u.y - 16, 40 + Math.sin(clock * 3 + u.seed) * 2, 'rgba(255,190,70,.34)'); });
    game.shots.forEach(function (b) { if (b.kind === 'lotus' || b.kind === 'spore') glow(b.x, b.y, 14, 'rgba(120,180,255,.5)'); });
    glow(14, 106, 34, 'rgba(255,200,90,.35)');
    ctx.globalCompositeOperation = 'source-over';
  }
  var fogCv = document.createElement('canvas'); fogCv.width = G.W; fogCv.height = G.H;
  function fog() {
    var f = fogCv.getContext('2d');
    f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, G.W, G.H);
    var x0 = G.X0 + G.CW * 5;
    var lg = f.createLinearGradient(x0 - 30, 0, x0 + 40, 0);
    lg.addColorStop(0, 'rgba(190,200,215,0)'); lg.addColorStop(1, 'rgba(190,200,215,.82)');
    f.fillStyle = lg; f.fillRect(x0 - 30, G.Y0 - 6, G.W, G.H);
    for (var i = 0; i < 16; i++) {
      var x = x0 + 20 + (i * 67 + clock * 6) % 180, y = G.Y0 + 10 + (i * 53) % 200;
      f.fillStyle = 'rgba(225,232,245,.22)'; f.beginPath(); f.ellipse(x, y, 26, 11, 0, 0, 7); f.fill();
    }
    f.globalCompositeOperation = 'destination-out';
    game.units.forEach(function (u) {
      if (u.id !== 'lamp') return;
      var g = f.createRadialGradient(u.x, u.y - 14, 20, u.x, u.y - 14, 90);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      f.fillStyle = g; f.fillRect(u.x - 90, u.y - 104, 180, 180);
    });
    ctx.drawImage(fogCv, 0, 0);
  }
  var vignette = document.createElement('canvas'); vignette.width = G.W; vignette.height = G.H;
  (function () {
    var v = vignette.getContext('2d'), g = v.createRadialGradient(G.W / 2, G.H / 2, 150, G.W / 2, G.H / 2, 300);
    g.addColorStop(0, 'rgba(20,10,30,0)'); g.addColorStop(1, 'rgba(20,10,30,.38)');
    v.fillStyle = g; v.fillRect(0, 0, G.W, G.H);
  })();

  var drops = [];
  for (var di = 0; di < 90; di++) drops.push({ x: Math.random() * 520, y: Math.random() * 270, v: 220 + Math.random() * 90 });
  function weather(theme) {
    if (theme === 'rain') {
      ctx.strokeStyle = 'rgba(180,210,255,.5)'; ctx.lineWidth = 1;
      drops.forEach(function (d) {
        var y = (d.y + clock * d.v) % 280, x = ((d.x - clock * d.v * 0.18) % 520 + 520) % 520;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 10); ctx.stroke();
      });
      if (Math.random() < 0.015) {
        ctx.fillStyle = 'rgba(220,240,255,.06)'; ctx.fillRect(0, 0, G.W, G.H);
      }
    } else if (theme === 'night') {
      for (var i = 0; i < 20; i++) {
        var sx = (i * 61.3) % 460 + 20, sy = 2 + (i * 37.7) % 38;
        var sa = 0.4 + Math.sin(clock * 2 + i * 1.3) * 0.4;
        ctx.fillStyle = 'rgba(255,255,220,' + sa + ')'; ctx.fillRect(sx, sy, 1.5, 1.5);
        if (i % 4 === 0) { ctx.fillStyle = 'rgba(255,255,180,' + sa * 0.3 + ')'; ctx.fillRect(sx - 1, sy - 1, 3.5, 3.5); }
      }
      for (i = 0; i < 18; i++) {
        var fx = (i * 73 + Math.sin(clock * 0.5 + i) * 30 + 480) % 480, fy = 55 + (i * 47) % 200 + Math.sin(clock * 0.9 + i * 2) * 12;
        var fa = 0.5 + Math.sin(clock * 3 + i * 1.7) * 0.5;
        ctx.fillStyle = 'rgba(220,255,100,' + fa * 0.3 + ')'; ctx.beginPath(); ctx.arc(fx, fy, 3, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,180,' + fa + ')'; ctx.fillRect(fx - 0.5, fy - 0.5, 1.5, 1.5);
      }
    } else if (theme === 'dusk') {
      for (var k = 0; k < 10; k++) {
        var dx = (k * 73 + Math.sin(clock * 0.5 + k) * 30 + 480) % 480, dy = 60 + (k * 47) % 190 + Math.sin(clock * 0.9 + k * 2) * 12;
        var da = 0.5 + Math.sin(clock * 3 + k * 1.7) * 0.5;
        ctx.fillStyle = 'rgba(240,255,130,' + da * 0.3 + ')'; ctx.fillRect(dx - 2, dy - 2, 5, 5);
        ctx.fillStyle = 'rgba(255,255,190,' + da + ')'; ctx.fillRect(dx, dy, 1.5, 1.5);
      }
    } else {
      for (var j = 0; j < 3; j++) {
        var bx = (clock * (8 + j * 5) + j * 180) % 540 - 30, by = 80 + j * 80 + Math.sin(clock * 2 + j) * 18;
        var bw = Math.abs(Math.sin(clock * 10 + j * 3)) * 3 + 1;
        ctx.fillStyle = j === 0 ? '#ffe0a0' : j === 1 ? '#fff' : '#ffc0e0';
        ctx.fillRect(bx - bw, by, bw, 2); ctx.fillRect(bx + 1, by, bw, 2);
        ctx.fillRect(bx - 1, by - bw, 2, bw); ctx.fillRect(bx - 1, by + 2, 2, bw);
      }
    }
  }

  /* cảnh nền sau các menu */
  var demoUnits = [['lamp', 1, 1], ['corn', 2, 2], ['bamboo', 4, 3], ['lotus', 1, 3], ['banana', 2, 0], ['durian', 3, 4], ['lamp', 0, 4]];
  function demo() {
    demoUnits.forEach(function (d, i) {
      drawUnit({ id: d[0], x: E.cellX(d[1]), y: E.cellY(d[2]), seed: i, t: clock + 1, hp: 1, max: 1, act: 5, flash: 0, shoot: 0 });
    });
    ['mouse', 'potmouse', 'snail', 'hopper', 'crow'].forEach(function (type, i) {
      var x = 500 - ((clock * (9 + i * 2) + i * 97) % 250);
      drawPest({ type: type, x: x, y: E.cellY(i), t: clock + i, hp: 999, max: 999, slow: 0, flash: 0, jump: 0 });
    });
    weather('day');
  }

  /* ---------- menu (DOM) ---------- */
  function show(html, cls) {
    ui.className = cls || ''; ui.innerHTML = html;
    Array.prototype.forEach.call(ui.querySelectorAll('canvas[data-art]'), function (c) {
      var img = A[c.dataset.art]; if (Array.isArray(img)) img = img[0];
      if (c.dataset.art === 'wasp') { c.width = 28; c.height = 26; var g0 = c.getContext('2d'); g0.drawImage(A.gnatWing, 9, 0); g0.drawImage(img, 0, 6); return; }
      var g = c.getContext('2d');
      if (c.dataset.art === 'snailBody') { c.width = 36; c.height = 28; g.drawImage(img, 0, 10); g.drawImage(A.shell[0], 10, 0); return; }
      if (c.dataset.art === 'crowBody') { c.width = 32; c.height = 24; g.drawImage(img, 0, 4); g.drawImage(A.wing, 11, 0); return; }
      c.width = img.width; c.height = img.height; g.drawImage(img, 0, 0);
    });
  }
  function hide() { ui.className = 'off'; ui.innerHTML = ''; }
  function btn(act, label, extra) { return '<button data-act="' + act + '" ' + (extra || '') + '>' + label + '</button>'; }
  var PART = { lamp: 'lamp', corn: 'corn', bamboo: 'bamboo', lotus: 'lotus', banana: 'banana', durian: 'durian', coconut: 'coconut',
    mia: 'mia', nam: 'nam', ot: 'ot', crab: 'crab', mole: 'mole', wasp: 'wasp', crowking: 'crowking', mouse: 'mouse', potmouse: 'mouse', snail: 'snailBody', hopper: 'hopper', beetle: 'beetle', crow: 'crowBody', ratking: 'king' };
  function pic(id) { return '<canvas data-art="' + PART[id] + '"></canvas>'; }

  /* thanh trạng thái tài khoản ở góc phải menu chính */
  function paintWho() {
    var el = document.getElementById('who'); if (!el) return;
    var p = window.Account.profile(), st = window.Account.status, img = el.querySelector('img');
    el.querySelector('b').textContent = p.name;
    el.querySelector('small').textContent = { ok: '● Đã đồng bộ', wait: '● Đang đồng bộ…', offline: '● Chưa đồng bộ', none: '● Chỉ lưu trên máy' }[st];
    el.className = st;
    if (p.avatar) { img.onerror = function () { img.style.display = 'none'; }; img.src = p.avatar; } else img.style.display = 'none';
  }

  var screens = {
    title: function () {
      game = null; music('menu');
      show('<div class="logo"><img src="logo.svg" alt="Logo Giữ Vườn"><h1>GIỮ VƯỜN</h1><h2>Đêm Chuột Nổi Dậy</h2></div><div class="col">' +
        btn('levels', '▶ Chơi') + btn('book', '📖 Bách khoa vườn') + btn('help', '❔ Cách chơi') + btn('settings', '⚙ Cài đặt') + '</div><div id="who"><img alt=""><b></b><small></small></div>', 'clear');
      paintWho();
    },
    levels: function () {
      game = null; music('menu');
      var icons = { day: '☀', dusk: '🌇', night: '🌙', rain: '🌧' };
      var kinds = { rocks: '🪨', belt: '📦', fog: '🌫', noSky: '💰' };
      var total = 0; for (var k in save.stars) total += save.stars[k];
      show('<h3>Chọn màn <small>★ ' + total + '/' + LV.length * 3 + '</small></h3><div class="row tabs">' +
        window.CHAPTERS.map(function (name, c) {
          return btn('chapter', (c * 8 > save.done ? '🔒 ' : '') + name, 'class="tab' + (c === chapter ? ' on' : '') + '" data-c="' + c + '"');
        }).join('') + '</div><div class="grid">' + LV.slice(chapter * 8, chapter * 8 + 8).map(function (l, j) {
          var i = chapter * 8 + j, locked = i > save.done, st = save.stars[i] || 0;
          var badge = i % 8 === 7 ? '👑' : Object.keys(l.mod || {}).map(function (m) { return kinds[m] || ''; }).join('');
          return btn('pick', '<b>' + (locked ? '🔒' : icons[l.theme]) + ' ' + (i + 1) + ' ' + badge + '</b><span>' + l.name + '</span><em>' + (i < save.done ? '★★★'.slice(0, st || 1) : '') + '</em>',
            'class="lv ' + l.theme + '" data-i="' + i + '"' + (locked ? ' disabled' : ''));
        }).join('') + '</div><div class="row">' + btn('title', '← Về') +
        btn('diff', 'Độ khó: ' + DIFF[save.diff].name) +
        btn('endless', save.done >= 8 ? '∞ Vô tận (kỷ lục ' + save.best + ')' : '🔒 Vô tận (qua màn 8)', save.done >= 8 ? 'class="go"' : 'disabled') + '</div>', 'panel');
    },
    deck: function () {
      var l = levelAt(levelIdx), seen = {};
      if (l.endless) Object.keys(E.PESTS).forEach(function (id) { seen[id] = 1; });
      else l.waves.forEach(function (w) { w.pests.forEach(function (g) { seen[g[0]] = 1; }); });
      var mode = { belt: 'Băng chuyền: cây miễn phí chạy tới ngẫu nhiên.', fog: 'Sương mù che nửa vườn, đèn đom đóm soi sáng.', rocks: 'Đá chắn một số ô.', noSky: 'Không có sương rơi, vốn đầu trận rất nhiều.' };
      var modes = Object.keys(l.mod || {}).map(function (m) { return '<p class="mode">' + mode[m] + '</p>'; }).join('');
      show('<h3>' + (l.endless ? '' : 'Màn ' + (levelIdx + 1) + ': ') + l.name + '</h3><p class="tip">💡 ' + l.intro + '</p>' + modes +
        (l.mod && l.mod.belt ? '<p>Màn này không cần chọn cây</p><div class="row">' : '<p>Chọn tối đa ' + MAXDECK + ' cây (' + deck.length + '/' + Math.min(MAXDECK, l.units.length) + ')</p><div class="row">') +
        (l.mod && l.mod.belt ? [] : l.units).map(function (id) {
          var u = E.UNITS[id];
          return btn('toggle', pic(id) + '<span>' + u.name + '</span><i>' + u.cost + ' sương</i>',
            'class="card' + (deck.indexOf(id) >= 0 ? ' on' : '') + '" data-id="' + id + '" title="' + u.info + '"');
        }).join('') + '</div><p>Sẽ kéo tới:</p><div class="row foes">' +
        Object.keys(seen).map(function (id) { return '<div title="' + E.PESTS[id].info + '">' + pic(id) + '<span>' + E.PESTS[id].name + '</span></div>'; }).join('') +
        '</div><div class="row">' + btn('levels', '← Về') + btn('start', 'Ra vườn! ▶', deck.length || (l.mod && l.mod.belt) ? 'class="go"' : 'disabled') + '</div>', 'panel');
    },
    book: function () {
      function card(id, d, extra) { return '<div class="entry">' + pic(id) + '<div><b>' + d.name + '</b><small>' + extra + '</small><p>' + d.info + '</p></div></div>'; }
      show('<h3>Bách khoa vườn</h3><div class="scroll"><h4>Cây giữ vườn</h4><div class="book">' +
        Object.keys(E.UNITS).map(function (id) { return card(id, E.UNITS[id], E.UNITS[id].cost + ' sương'); }).join('') +
        '</div><h4>Lũ phá hoại</h4><div class="book">' +
        Object.keys(E.PESTS).map(function (id) { return card(id, E.PESTS[id], 'Máu ' + E.PESTS[id].hp); }).join('') +
        '</div></div>' + btn('title', '← Về'), 'panel');
    },
    help: function () {
      show('<h3>Cách chơi</h3><ul>' +
        '<li>Lũ phá hoại đi từ phải sang trái. Đừng để chúng vào nhà.</li>' +
        '<li>Bấm giọt <b>sương</b> để hứng (để lâu cũng tự vào).</li>' +
        '<li>Bấm thẻ cây (hoặc phím 1–6) rồi bấm ô đất để trồng.</li>' +
        '<li>Cuốc (phím X) để nhổ cây. Chuột phải để bỏ chọn.</li>' +
        '<li>Mỗi hàng có một chú <b>Chó Vàng</b> cứu nguy đúng một lần.</li>' +
        '<li>Phím Cách: tạm dừng. Phím F: tua nhanh.</li></ul>' + btn('title', '← Về'), 'panel');
    },
    settings: function () {
      function line(label, act, value, cls) { return '<div class="line"><span>' + label + '</span>' + btn(act, value, 'class="' + (cls || '') + '"') + '</div>'; }
      function onOff(label, act, on) { return line(label, act, on ? 'BẬT' : 'TẮT', on ? '' : 'off'); }
      show('<h3>⚙ Cài đặt</h3><div class="set">' +
        '<h4>Âm thanh</h4>' + onOff('🎵 Nhạc nền', 'music', save.music) + onOff('🔔 Tiếng động', 'sfx', save.sfx) +
        '<h4>Trò chơi</h4>' + line('💪 Độ khó', 'diff2', DIFF[save.diff].name, 'wood') + line('🗑 Tiến trình', 'reset', 'Xóa', 'red') +
        '</div><div class="row">' + btn(game ? 'back' : 'title', '← Quay lại') + btn('home', '🏠 Về trang chính', 'class="wood"') + '</div>', 'panel');
    },
    pause: function () {
      paused = true;
      show('<h3>Tạm dừng</h3><div class="col">' + btn('resume', '▶ Chơi tiếp') + btn('restart', '↻ Làm lại') +
        btn('settings', '⚙ Cài đặt') + btn('levels', '☰ Chọn màn') + '</div>', 'panel dim');
    },
    win: function () {
      var last = levelIdx === LV.length - 1, st = save.stars[levelIdx] || 1;
      var fresh = !last ? LV[levelIdx + 1].units.filter(function (u) { return LV[levelIdx].units.indexOf(u) < 0 && LV[levelIdx + 1].units.length > LV[levelIdx].units.length; })[0] : null;
      show('<h3 class="win">' + (last ? '🏆 Vườn đã bình yên!' : 'Giữ được vườn!') + '</h3><div class="stars">' +
        [1, 2, 3].map(function (n) { return '<span class="' + (n <= lastStars ? 'on' : '') + '" style="animation-delay:' + n * 0.25 + 's">★</span>'; }).join('') +
        '</div><p>3 sao: không phải gọi chó. 2 sao: gọi tối đa 2 chó.</p>' +
        (fresh ? '<div class="reward">' + pic(fresh) + '<b>Cây mới: ' + E.UNITS[fresh].name + '</b><p>' + E.UNITS[fresh].info + '</p></div>' : '') +
        '<div class="row">' + btn('levels', '☰ Chọn màn') + btn('restart', '↻ Chơi lại') + (last ? '' : btn('next', 'Màn tiếp ▶', 'class="go"')) + '</div>', 'panel dim');
    },
    lose: function () {
      var endless = game && game.level.endless;
      show('<h3 class="lose">' + (endless ? 'Trụ được ' + game.wave + ' đợt!' : 'Chuột vào nhà mất rồi!') + '</h3>' +
        (endless ? '<p>Kỷ lục: ' + save.best + ' đợt</p>' : '') +
        '<div class="row">' + btn('levels', '☰ Chọn màn') + btn('restart', '↻ Thử lại', 'class="go"') + '</div>', 'panel dim');
    }
  };
  var lastStars = 0;
  function levelAt(i) { return i < 0 ? window.ENDLESS : LV[i]; }

  function pickLevel(i) {
    levelIdx = i; game = null;
    if (i >= 0) chapter = Math.floor(i / 8);
    var u = levelAt(i).units.filter(function (id, k, a) { return a.indexOf(id) === k; });
    /* gợi ý sẵn: ưu tiên cây thiết yếu rồi tới cây mới */
    var rank = ['lamp', 'corn', 'lotus', 'bamboo', 'coconut', 'nam', 'banana', 'ot', 'mia', 'durian'];
    deck = u.slice().sort(function (a, b) { return rank.indexOf(a) - rank.indexOf(b); }).slice(0, MAXDECK);
    screens.deck();
  }
  function start() {
    var l = levelAt(levelIdx);
    var order = l.units.filter(function (id, k, a) { return a.indexOf(id) === k && deck.indexOf(id) >= 0; });
    var level = l;
    if (l.endless) { level = Object.assign({}, l, { waves: l.waves.slice() }); }
    game = E.create(level, order, null, { hp: DIFF[save.diff].hp });
    sel = null; paused = false; speed = 1; parts = []; banner = null; shake = 0;
    hide();
    var t = game.level.theme;
    music(levelIdx >= 0 && levelIdx % 8 === 7 ? 'boss' : t === 'night' || t === 'rain' ? 'night' : 'day');
  }

  ui.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    audio(); sfx('click');
    var a = b.dataset.act;
    if (a === 'pick') pickLevel(+b.dataset.i);
    else if (a === 'toggle') {
      var id = b.dataset.id, i = deck.indexOf(id);
      if (i >= 0) deck.splice(i, 1); else if (deck.length < MAXDECK) deck.push(id); else sfx('deny');
      screens.deck();
    } else if (a === 'start' || a === 'restart') start();
    else if (a === 'next') pickLevel(levelIdx + 1);
    else if (a === 'resume') { paused = false; hide(); }
    else if (a === 'back') screens.pause();
    else if (a === 'home') { if (!game || confirm('Thoát trận đang chơi và về trang chính?')) location.href = '../index.html'; }
    else if (a === 'chapter') { chapter = +b.dataset.c; screens.levels(); }
    else if (a === 'endless') pickLevel(-1);
    else if (a === 'diff' || a === 'diff2') { save.diff = { easy: 'normal', normal: 'hard', hard: 'easy' }[save.diff]; persist(); screens[a === 'diff' ? 'levels' : 'settings'](); }
    else if (a === 'music' || a === 'sfx') { save[a] = !save[a]; persist(); audio(); screens.settings(); }
    else if (a === 'reset') { if (confirm('Xóa toàn bộ tiến trình?')) { save.done = 0; save.stars = {}; save.best = 0; save.reset = Date.now(); chapter = 0; persist(); } }
    else screens[a]();
    if (!game) music('menu');
  });

  /* ---------- điều khiển trong trận ---------- */
  function pos(ev) {
    var r = cv.getBoundingClientRect();
    return { x: (ev.clientX - r.left) / r.width * G.W, y: (ev.clientY - r.top) / r.height * G.H };
  }
  function inRect(m, r) { return m.x >= r.x && m.x < r.x + r.w && m.y >= r.y && m.y < r.y + r.h; }
  function choose(id) {
    if (sel === id) { sel = null; return; }
    if (id !== 'shovel' && !(game.level.mod && game.level.mod.belt) && (game.dew < E.UNITS[id].cost || game.cd[id] > 0)) { sfx('deny'); return; }
    sel = id; sfx('click');
  }
  cv.addEventListener('pointermove', function (e) { hover = pos(e); });
  cv.addEventListener('pointerleave', function () { hover = null; });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); sel = null; });
  cv.addEventListener('pointerdown', function (e) {
    if (!game || paused || e.button !== 0) return;
    audio();
    var m = hover = pos(e);
    for (var i = game.dews.length - 1; i >= 0; i--) {
      var d = game.dews[i];
      if (!d.got && Math.hypot(m.x - d.x, m.y - (d.y - 7)) < 15) { game.collect(d); return; }
    }
    for (i = 0; i < cards().length; i++) if (inRect(m, cardRect(i))) { choose(cards()[i]); return; }
    if (inRect(m, BTN.shovel)) { choose('shovel'); return; }
    if (inRect(m, BTN.speed)) { speed = speed === 1 ? 2 : 1; return; }
    if (inRect(m, BTN.pause)) { screens.pause(); return; }
    var c = cellAt(m);
    if (!c || !sel) return;
    if (sel === 'shovel') { if (game.remove(c.c, c.r)) sel = null; }
    else if (game.place(sel, c.c, c.r)) sel = null;
    else sfx('deny');
  });
  addEventListener('keydown', function (e) {
    if (!game || game.status !== 'play') return;
    if (e.key === ' ' || e.key === 'Escape') {
      e.preventDefault();
      if (paused) { paused = false; hide(); } else screens.pause();
      return;
    }
    if (paused) return;
    var n = +e.key;
    if (n >= 1 && n <= cards().length) choose(cards()[n - 1]);
    else if (e.key === 'x' || e.key === 'X') choose('shovel');
    else if (e.key === 'f' || e.key === 'F') speed = speed === 1 ? 2 : 1;
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && game && game.status === 'play' && !paused) screens.pause();
  });

  function resize() {
    var k = Math.min(innerWidth / G.W, innerHeight / G.H);
    stage.style.width = G.W * k + 'px'; stage.style.height = G.H * k + 'px';
    stage.style.fontSize = (k * 7) + 'px';
  }
  addEventListener('resize', resize); resize();
  window.Account.onchange = paintWho;
  window.Account.start(save);

  /* ---------- vòng lặp ---------- */
  var last = performance.now(), acc = 0, endT = 0, STEP = 1 / 60;
  function advance(dt) {
    clock += dt;
    if (game && !paused) {
      if (game.status === 'play') {
        acc += dt * speed;
        while (acc >= STEP) { game.update(STEP); acc -= STEP; }
        endT = 0;
      } else if (game.status !== 'shown') {
        endT += dt;
        if (endT > 1.2) {
          var res = game.status; game.status = 'shown'; sel = null;
          if (game.level.endless) { save.best = Math.max(save.best, game.wave); persist(); }
          else if (res === 'win') {
            var used = game.dogs.filter(function (d) { return d.state !== 'ready'; }).length;
            lastStars = used === 0 ? 3 : used <= 2 ? 2 : 1;
            save.stars[levelIdx] = Math.max(save.stars[levelIdx] || 0, lastStars);
            save.done = Math.max(save.done, levelIdx + 1); persist();
          }
          screens[res]();
        }
      }
      events();
      updateParts(dt * speed);
    }
  }
  function frame(now) {
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    advance(dt); render();
    requestAnimationFrame(frame);
  }
  window.__gv = { get game() { return game; }, start: function (i) { pickLevel(i); start(); }, advance: function (sec) { for (var i = 0; i < sec * 30; i++) advance(1 / 30); render(); } };
  chapter = Math.min(4, Math.floor(save.done / 8));
  screens.title();
  requestAnimationFrame(frame);
})();
