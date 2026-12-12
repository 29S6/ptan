/* Vẽ, hoạt ảnh, menu và điều khiển. */
(function () {
  var E = window.Engine, G = E.G, A = window.Art, AU = window.GameAudio, LV = window.LEVELS;
  var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
  var ui = document.getElementById('ui'), stage = document.getElementById('stage');
  var SC = 2;                       // 1 điểm ảnh của hình = 2 điểm canvas, chuyển động mịn nửa điểm ảnh
  function maxDeck() { return 7 + (save.done >= 16 ? 1 : 0) + (save.done >= 32 ? 1 : 0); }   // mở thêm ô thẻ khi qua màn 16 và 32
  var chapter = 0;

  var save = { done: 0, music: true, sfx: true, stars: {}, best: 0 };
  try { Object.assign(save, JSON.parse(localStorage.getItem(window.Account.key) || '{}')); } catch (e) {}
  function persist() { try { localStorage.setItem(window.Account.key, JSON.stringify(save)); } catch (e) {} window.Account.push(); }
  function audio() { if (!AU) return; AU.init(); AU.setMusic(save.music); AU.setSfx(save.sfx); }
  function sfx(n) { if (AU) AU.sfx(n); }
  function music(n) { if (AU) AU.playMusic(n); }

  var isMobile = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
    /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) <= 1024);
  var needRotate = false;
  document.body.classList.add(isMobile ? 'is-mobile' : 'is-pc');

  var game = null, levelIdx = 0, deck = [], sel = null, hover = null, paused = false, speed = 1;
  var parts = [], shake = 0, banner = null, clock = 0;

  /* ---------- vẽ cơ bản ---------- */
  /* đặt ảnh theo điểm chân (giữa đáy), có co giãn và xoay */
  function blit(img, x, y, sx, sy, rot, flash, frame) {
    // Mặc định lấy khung đầu cho thẻ cây và bảng báo đợt.
    var fw = img.fw || img.width, left = img.frames ? (frame || 0) * fw : 0;
    ctx.save();
    ctx.translate(Math.round(x * SC) / SC, Math.round(y * SC) / SC);
    var q = img.hs || 1;   // hình vector có độ phân giải gấp q lần
    if (rot) { ctx.translate(0, -img.height / q / 2); ctx.rotate(rot); ctx.translate(0, img.height / q / 2); }
    ctx.scale((sx || 1) / q, (sy || 1) / q);
    if (img.frames || q > 2.5) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; }
    if (flash && CAN_FILTER) ctx.filter = 'brightness(2.4)';
    ctx.drawImage(img, left, 0, fw, img.height, -fw / 2, -img.height, fw, img.height);
    /* Safari/iOS không có ctx.filter: phủ bản trắng của ảnh lên thay thế */
    if (flash && !CAN_FILTER) { ctx.globalAlpha = 0.65; ctx.drawImage(whiteOf(img), left, 0, fw, img.height, -fw / 2, -img.height, fw, img.height); }
    ctx.restore();
  }
  var CAN_FILTER = 'filter' in ctx, whiteCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function whiteOf(img) {
    var w = whiteCache && whiteCache.get(img);
    if (w) return w;
    w = document.createElement('canvas'); w.width = img.width; w.height = img.height;
    var g = w.getContext('2d');
    g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(0, 0, w.width, w.height);
    if (whiteCache) whiteCache.set(img, w);
    return w;
  }
  function shadow(x, y, w) {
    ctx.fillStyle = 'rgba(20,30,20,.28)';
    ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.25, 0, 0, 7); ctx.fill();
  }
  function text(s, x, y, size, color, align) {
    ctx.font = '900 ' + size + 'px "Segoe UI", Tahoma, Arial, sans-serif';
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
    rain:  { sky: '#4a5a70', g1: '#488a3a', g2: '#3c7a30', soil: '#6a4a30', tint: 'rgba(20,40,70,.24)' },
    swamp: { sky: '#5a7a58', g1: '#4a8a4a', g2: '#3a7442', soil: '#5a5a38', tint: 'rgba(30,90,50,.22)' },
    pool:  { sky: '#6ec8ff', g1: '#5ecc38', g2: '#4aaa28', soil: '#c89060', tint: null },
    snow:  { sky: '#c8e0f0', g1: '#eaf2f6', g2: '#d6e4ec', soil: '#a8b0b8', tint: 'rgba(170,205,255,.14)' }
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
          theme === 'swamp' ? 'rgb(' + (70 + sf * 20 | 0) + ',' + (104 + sf * 20 | 0) + ',' + (84 + sf * 16 | 0) + ')' :
          theme === 'snow' ? 'rgb(' + (190 + sf * 20 | 0) + ',' + (216 + sf * 14 | 0) + ',' + (240 + sf * 8 | 0) + ')' :
          'rgb(' + (110 - sf * 20 | 0) + ',' + (200 + sf * 10 | 0) + ',' + (255 | 0) + ')');
      }
      var hill = theme === 'snow' ? ['#f2f8fb', '#d4e2ec', '#b4c8d6'] : theme === 'swamp' ? ['#3a6a4c', '#2c5a40', '#204a34'] : ['#4a9848', '#387838', '#286028'];
      for (var i = 0; i < 20; i++) p.ell(i * 26 + r() * 14, 46, 20, 10 + r() * 10, hill);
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
    } else if (theme !== 'rain' && theme !== 'swamp') {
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
    if (u.id === 'well') shadow(x, y, 17);
    else if (u.id !== 'lotus') shadow(x, y, 12);
    /* cây bị gặm: càng ít máu càng héo, rũ, úa vàng, rụng lá */
    var wl = !ghost && u.max < 9000 ? Math.max(0, Math.min(1, 1 - u.hp / u.max)) : 0;
    wl = wl > 0.34 ? (wl - 0.34) / 0.66 : 0;
    ctx.save();
    if (wl > 0) {
      ctx.translate(x, y); ctx.rotate(wl * 0.15 + Math.sin(clock * 2 + (u.seed || 0)) * 0.012 * wl); ctx.scale(1, 1 - wl * 0.14); ctx.translate(-x, -y);
      if (CAN_FILTER) ctx.filter = 'saturate(' + (1 - wl * 0.6) + ') brightness(' + (1 - wl * 0.28) + ') sepia(' + (wl * 0.5) + ')';
    }
    if (game && game.water.length && game.isWater(u.row) && u.id !== 'lily' && u.id !== 'kelp' && u.id !== 'cattail') {
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(x, y + 5, 15 + Math.sin(clock * 3 + x) * 1.2, 4, 0, 0, 7); ctx.stroke();
    }
    var hd = A.hd[u.id];
    if (hd) {
      if (u.id === 'bamboo' && !ghost && u.hp <= u.max * 0.66) hd = A.hd[u.hp > u.max * 0.33 ? 'bamboo_2' : 'bamboo_3'] || hd;
      var making = (u.id === 'lamp' || u.id === 'twin') && !ghost && u.act < 1.2 ? 1 + Math.sin(t * 14) * 0.05 : 1;
      if (hd.frames) {
        // Ghi thời điểm bắt đầu để chạy đủ bốn khung dù xung bắn rất ngắn.
        var frame = ghost ? 0 : Math.floor(t * 3) % 4;
        if (!ghost) {
          if (u.shoot > (u._ls || 0) && (u.id !== 'trap' || u.chew > 0)) u.actionAt = u.t;

          var elapsed = u.t - u.actionAt;
          if (elapsed < 0.6) frame = 4 + Math.floor(elapsed / 0.15);
          else if (u.chew > 0) frame = 6 + Math.floor(u.t * 5) % 2;
        }
        /* cây chống chịu: bị gặm thì rơi từng mảng */
        var bite = null;
        if (!ghost && (u.id === 'bamboo' || u.id === 'thorn' || u.id === 'mangrove')) {
          var bs = u.hp < u.max * 0.33 ? 2 : u.hp < u.max * 0.66 ? 1 : 0;
          if (bs > (u.broke | 0) && game && !paused) shed(chunk(hd, CUT_TREE[bs - 1]), x + (bs === 1 ? -8 : 8), y - 22, bs === 1 ? -1 : 1);
          u.broke = bs;
          if (bs && u.id !== 'bamboo') bite = damaged(hd, frame, CUT_TREE, bs);   // tre đã có hình hỏng riêng
        }
        blit(bite || hd, x, y + 4, (0.5 + pop / 2) * over, pop * over, 0, fl, bite ? 0 : frame);
      } else {
        var shot = u.id === 'trap' && u.chew > 0 ? A.hd.trap_shut : null;
        blit(shot || hd, x - rec * 3, y + 4, sx * making, sy * making, Math.sin(t * 1.6) * 0.035 - rec * 0.07, fl);
      }
    } else switch (u.id) {
      case 'lamp': case 'twin': {
        blit(u.id === 'twin' ? A.twinBase : A.lampBase, x, y + 2, sx, sy);
        var bob = Math.sin(t * 2.4) * 1.6, glow = u.act < 1.2 || rec > 0;
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255,210,70,' + (glow ? 0.2 : 0.07 + Math.sin(t * 4) * 0.02) + ')';
        ctx.beginPath(); ctx.arc(x, y - 23 + bob, 18, 0, 7); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        /* hướng dương: đầu hoa đung đưa, sắp ra nắng thì sáng bừng và tỏa tia */
        var pulse = glow ? 1 + Math.sin(t * 14) * 0.05 + (u.act < 0.6 ? 0.08 : 0) : 1;
        if (glow && !ghost && u.id === 'lamp') {
          ctx.strokeStyle = 'rgba(255,230,90,.55)'; ctx.lineWidth = 1;
          for (var ri = 0; ri < 10; ri++) {
            var ra = t * 1.5 + ri * 0.628, r0 = 15, r1 = 19 + Math.sin(t * 9 + ri) * 2;
            ctx.beginPath(); ctx.moveTo(x + Math.cos(ra) * r0, y - 23 + bob + Math.sin(ra) * r0); ctx.lineTo(x + Math.cos(ra) * r1, y - 23 + bob + Math.sin(ra) * r1); ctx.stroke();
          }
        }
        blit(u.id === 'twin' ? (glow ? A.twinGlow : A.twin) : (glow ? A.lampGlow : A.lamp), x, y - 8 + bob, sx * pulse, sy * pulse, Math.sin(t * 1.3) * 0.1 + (glow ? 0 : Math.sin(t * 0.6) * 0.06), fl);
        for (var i = 0; i < 3; i++) {
          var a = t * 2 + i * 2.1;
          ctx.fillStyle = '#ffe870'; ctx.fillRect(x + Math.cos(a) * 15, y - 20 + Math.sin(a * 1.3) * 10, 1.5, 1.5);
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
      case 'scare': {
        ctx.strokeStyle = 'rgba(255,220,90,.16)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(x, y - 15, 18 + Math.sin(t * 2) * 1.5, 0, 7); ctx.stroke();
        blit(A.scare, x, y + 2, sx, sy, Math.sin(t * 1.5) * 0.04, fl);
        break;
      }
      case 'thorn': {
        var bent = 1 - 0.08 * (1 - u.hp / (u.max || 1));
        blit(A.thorn, x, y + 2, sx * bent, sy, Math.sin(t * 1.3) * 0.02, fl);
        break;
      }
      case 'clock': {
        blit(A.clock, x, y + 2, sx, sy, Math.sin(t * 1.7) * 0.05, fl);
        if (!ghost) for (var ci = 0; ci < 3; ci++) {
          var ca = t * 0.9 + ci * 2.1;
          ctx.fillStyle = 'rgba(255,170,220,.55)';
          ctx.fillRect(x + Math.cos(ca) * 14, y - 14 + Math.sin(ca) * 8, 1.5, 1.5);
        }
        break;
      }
      case 'well': {
        blit(A.well, x, y + 3, sx, sy, 0, fl);
        if (!ghost) {
          ctx.fillStyle = 'rgba(160,240,255,' + (0.3 + Math.sin(t * 3) * 0.15) + ')';
          ctx.fillRect(x - 6, y - 13, 12, 1);
        }
        break;
      }
      case 'repeat': case 'triple': blit(A[u.id], x - rec * 4, y + 2, sx, sy, Math.sin(t * 1.8) * 0.04 - rec * 0.1, fl); break;
      case 'lily': blit(A.lily, x, y + 7 + Math.sin(t * 1.6) * 0.6, pop, pop, 0, fl); break;
      case 'kelp': blit(A.kelp, x, y + 4, sx, sy * (1 + Math.sin(t * 3) * 0.03), Math.sin(t * 2.2) * 0.08, fl); break;
      case 'cattail': blit(A.cattail, x - rec * 2, y + 4, sx, sy, Math.sin(t * 1.5) * 0.03 - rec * 0.08, fl); break;
      case 'mangrove': blit(A.mangrove, x, y + 4, sx, sy, 0, fl); break;
      case 'reed': blit(A.reed, x - rec * 3, y + 4, sx, sy, Math.sin(t * 1.6) * 0.03 - rec * 0.1, fl); break;
      case 'cactus': {
        var cp = 1 + rec * 0.18;
        blit(A.cactus, x, y + 2, sx * cp, sy * (1 + rec * 0.08), Math.sin(t * 1.5) * 0.02, fl);
        break;
      }
      case 'whip': {
        blit(A.whip, x - rec * 3, y + 2, sx, sy, Math.sin(t * 1.6) * 0.04 + rec * 0.35, fl);
        if (rec > 0.3 && !ghost) {
          ctx.strokeStyle = 'rgba(255,255,255,' + rec * 0.8 + ')'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(x + 6, y - 14, 22, -0.9, 0.5); ctx.stroke();
        }
        break;
      }
      case 'mine': {
        var armed = !ghost && u.t >= 10;
        blit(armed ? A.potatoArmed : A.potato, x, y + (armed ? 0 : 3) - (armed ? Math.abs(Math.sin(t * 6)) * 1.5 : 0), sx, sy, 0, fl);
        blit(A.mound, x, y + 5, 0.8, 0.8);
        if (armed && Math.sin(t * 10) > 0) { ctx.fillStyle = 'rgba(255,60,40,.35)'; ctx.beginPath(); ctx.arc(x, y - 16, 6, 0, 7); ctx.fill(); }
        break;
      }
      case 'trap': {
        if (u.chew > 0) {
          var cw = Math.sin(clock * 9) * 0.05;
          blit(A.trapShut, x, y + 3, sx * (1 + cw), sy * (1 - cw), Math.sin(clock * 5) * 0.03, fl);
        } else {
          blit(rec > 0 ? A.trapShut : A.trap, x, y + 3, sx, sy * (1 + Math.sin(t * 2.4) * 0.04), Math.sin(t * 1.5) * 0.05, fl);
        }
        break;
      }
      case 'pepper': blit(A.pepper, x - rec * 4, y + 2, sx, sy, Math.sin(t * 1.8) * 0.04 - rec * 0.1, fl); break;
      case 'lemon': blit(A.lemon, x - rec * 4, y + 2, sx + rec * 0.1, sy - rec * 0.1, Math.sin(t * 1.6) * 0.04 - rec * 0.12, fl); break;
      case 'aloe': {
        blit(A.aloe, x, y + 2, sx + rec * 0.08, sy + rec * 0.05, Math.sin(t * 1.4) * 0.03, fl);
        if (!ghost) {
          var ap = (t * 0.8) % 1;
          ctx.fillStyle = 'rgba(160,255,190,' + (0.5 - ap * 0.5) + ')';
          ctx.fillRect(x - 3 + Math.sin(t * 3) * 6, y - 18 - ap * 14, 2, 2);
        }
        break;
      }
      case 'vine': {
        var vs = rec * 0.25;
        blit(A.vine, x, y + 2, sx + vs, sy + vs, Math.sin(t * 2.2) * 0.05, fl);
        break;
      }
      case 'coconut': {
        var w = ghost ? 1 : 1 + u.t * u.t * 0.45;
        blit(A.coconut, x + (ghost ? 0 : Math.sin(u.t * 60) * u.t * 1.5), y + 2, w * pop, w * pop, 0, !ghost && Math.sin(u.t * u.t * 40) > 0.4);
        break;
      }
    }
    ctx.restore();
    u._ls = u.shoot || 0;
    if (u.healed > 0) {
      ctx.fillStyle = 'rgba(140,255,170,' + Math.min(0.3, u.healed) + ')';
      ctx.beginPath(); ctx.ellipse(x, y - 14, 14, 18, 0, 0, 7); ctx.fill();
      if (!ghost && !paused && Math.random() < 0.12) burst(x + (Math.random() - 0.5) * 18, y - 8, 1, ['#a0ffc0', '#fff'], 8, -30, 0.7, 2);
    }
    if (!ghost && game && !paused) {
      if (u.shoot > (u._ls || 0) + 0.004) muzzle(u);
      var ir = Math.random();
      if (u.id === 'bamboo' && ir < 0.004) burst(x + (Math.random() - 0.5) * 10, y - 34, 1, ['#78c848', '#a8e068'], 10, 30, 1.2, 2);
      else if (u.id === 'scare' && ir < 0.01) burst(x + (Math.random() - 0.5) * 12, y - 12, 1, ['#e8d070', '#c8a850'], 10, 40, 0.8, 1.5);
      else if (u.id === 'well' && ir < 0.012) parts.push({ ring: true, x: x, y: y - 10, t: 0.6, max: 0.6, r0: 3, r1: 12, lw: 1.5 });
      else if (u.id === 'lotus' && ir < 0.01) burst(x, y - 8, 1, ['#cfeeff', '#fff'], 8, -20, 0.9, 1.5);
      else if (u.id === 'trap' && u.chew > 0 && ir < 0.05) burst(x, y - 14, 1, ['#ffd0d8', '#e88898'], 12, -10, 0.4, 1.5);
      if (wl > 0 && Math.random() < 0.03 * wl + 0.004) burst(x + (Math.random() - 0.5) * 12, y - 14 - Math.random() * 12, 1, ['#8a7a3a', '#a08a40', '#6a5a2a'], 12, 45, 0.9, 2);
      if (wl > 0.55 && Math.random() < 0.05) burst(x + (Math.random() - 0.5) * 8, y - 16, 1, ['#5a5058', '#7a7280'], 8, -22, 0.8, 2.4);
      if (u.flash > 0 && Math.random() < 0.35) burst(x + (Math.random() - 0.5) * 10, y - 10, 2, ['#c8a068', '#8a6038'], 40, 150, 0.3, 1.5);
    }
  }

  var legLost = 0;   // số lần quái đã rụng chân, các vòng vẽ chân bỏ bớt chân tương ứng
  /* hiệu ứng riêng mỗi cây ngay khoảnh khắc ra đòn */
  function muzzle(u) {
    var x = u.x, y = u.y;
    switch (u.id) {
      case 'lamp': case 'well': burst(x, y - 28, 8, ['#fff6a0', '#ffd23a', '#fff'], 45, -30, 0.6, 2); break;
      case 'corn': burst(x + 12, y - 18, 4, ['#fff6a0', '#ffd23a'], 40, 0, 0.2, 1.5); break;
      case 'pepper': burst(x + 14, y - 17, 6, ['#444', '#888', '#ffb060'], 40, -20, 0.35, 2); break;
      case 'lemon': burst(x + 14, y - 17, 7, ['#b8ff48', '#fff', '#6ac020'], 55, 90, 0.35, 1.8); break;
      case 'lotus': parts.push({ ring: true, x: x + 8, y: y - 14, t: 0.3, max: 0.3, r0: 2, r1: 12, lw: 1.5 }); break;
      case 'mia': burst(x + 12, y - 17, 4, ['#fff', '#ffe0a0'], 50, 20, 0.25, 1.5); break;
      case 'nam': burst(x, y - 26, 10, ['#f0d0ff', '#b868e8', '#fff'], 40, -20, 0.5, 2.5); break;
      case 'banana': burst(x + 6, y - 20, 5, ['#78c848', '#a8e068'], 35, 60, 0.4, 2); break;
      case 'cactus': burst(x, y - 22, 12, ['#fffde0', '#e8ffd0'], 70, 80, 0.4, 1.5); break;
      case 'durian': burst(x, y - 8, 5, ['#c8e060', '#fff'], 40, 80, 0.3, 1.5); break;
      case 'vine': burst(x, y - 10, 8, ['#3a9030', '#78c848'], 40, 40, 0.5, 2); break;
      case 'trap': burst(x + 8, y - 14, 10, ['#ffd0d8', '#d83a48'], 60, 80, 0.4, 2); break;
    }
  }
  function legs(x, y, t, n, gap, rate) {
    var drop = Math.min(n - 1, Math.ceil(n / 4) * legLost);
    for (var i = drop; i < n; i++) {
      var ph = t * rate + i * Math.PI;
      blit(A.leg, x + (i - (n - 1) / 2) * gap + Math.cos(ph) * 2, y + 2 - Math.max(0, Math.sin(ph)) * 2.5);
    }
  }

  /* ---------- quái sắp chết: rụng cánh, rụng chân, khói, nghiêng ngả ---------- */
  function shed(img, x, y, dir) {
    parts.push({ img: img, x: x, y: y, vx: dir * (15 + Math.random() * 25), vy: -50 - Math.random() * 30, g: 280,
      rot: 0, vr: (Math.random() - 0.5) * 12, t: 1.4, s: 0 });
  }
  function pieceFor(type, stage) {
    switch (type) {
      case 'crow': case 'crowking': return A.wing;
      case 'wasp': case 'waspking': return A.gnatWing;
      case 'mouse': case 'potmouse': case 'ratking': return stage === 1 ? A.foot : A.tail;
      case 'medic': return A.foot;
      case 'hopper': return A.hopLeg;
      case 'snail': case 'snailking': case 'mole': case 'moleking': case 'leech': return null;
      default: return A.leg;
    }
  }
  /* sắp chết: cắt một mảng ngay trên hình (cánh, đuôi, chân, đốt cây) cho rơi ra, thân khuyết đúng chỗ đó.
     [x, y, bán kính] tính theo tỉ lệ khung hình. Quái quay mặt sang trái nên lưng và đuôi ở bên phải. */
  var CUT_FLY = [[0.80, 0.30, 0.25], [0.56, 0.16, 0.23]], CUT_WALK = [[0.90, 0.68, 0.20], [0.50, 0.95, 0.22]], CUT_TREE = [[0.22, 0.20, 0.22], [0.82, 0.42, 0.24]];
  var cutCache = {};
  function hole(g, w, h, c) {
    var r = c[2] * Math.min(w, h);
    g.beginPath();
    for (var i = 0; i < 11; i++) { var a = i / 11 * 6.2832, k = r * (i % 2 ? 0.72 : 1.12); g.lineTo(c[0] * w + Math.cos(a) * k, c[1] * h + Math.sin(a) * k); }
    g.closePath();
  }
  function damaged(img, frame, cuts, n) {
    var key = img.src + '|' + frame + '|' + n, cv = cutCache[key];
    if (cv) return cv;
    var w = img.fw || img.width, h = img.height;
    cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.hs = img.hs; cv.frames = 1; cv.fw = w;
    var g = cv.getContext('2d');
    g.drawImage(img, frame * w, 0, w, h, 0, 0, w, h);
    g.globalCompositeOperation = 'destination-out';
    for (var i = 0; i < n && i < cuts.length; i++) { hole(g, w, h, cuts[i]); g.fill(); }
    return (cutCache[key] = cv);
  }
  function chunk(img, c) {
    var w = img.fw || img.width, h = img.height, q = img.hs || 1, r = c[2] * Math.min(w, h) * 1.15;
    var cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(2 * r / q);
    var g = cv.getContext('2d');
    g.scale(1 / q, 1 / q); g.translate(r - c[0] * w, r - c[1] * h);
    hole(g, w, h, c); g.clip(); g.drawImage(img, 0, 0, w, h, 0, 0, w, h);
    return cv;
  }
  function damageFx(p, stage, d) {
    if (p.under || stage === 0 && !p.shed) return;
    if (stage > (p.shed | 0)) {
      p.shed = stage;
      var img = A.hd[p.type] ? (A.hd[p.type].frames ? chunk(A.hd[p.type], (d.fly ? CUT_FLY : CUT_WALK)[stage - 1]) : null) : pieceFor(p.type, stage), fy = p.y - (d.fly ? 20 : 8), n = d.boss ? 2 : 1;
      for (var i = 0; i < n; i++) {
        if (img) shed(img, p.x + i * 6, fy, i ? 1 : -1);
      }
      burst(p.x, fy, d.fly ? 10 : 8, d.fly ? ['#3a3048', '#5a5068', '#ffe0a0'] : ['#c89060', '#8a5a34', '#e8d8c0'], 40, 150, 0.5, 2);
      if (d.shell || p.type === 'snail') burst(p.x, fy, 8, ['#e8b068', '#b06838'], 45, 180, 0.5, 2.5);
    }
    if (stage >= 1 && Math.random() < 0.03 * stage)
      burst(p.x + (Math.random() - 0.5) * 12, p.y - 12, 1, d.fly ? ['#3a3048', '#5a5068'] : ['#c89060', '#8a5a34'], 14, 140, 0.55, 1.8);
    if (stage >= 2 && Math.random() < 0.07)
      burst(p.x + (Math.random() - 0.5) * 10, p.y - 14, 1, ['#6a6270', '#8a8290', '#aaa4b0'], 8, -28, 0.8, 2.6);
  }
  function drawPest(p) {
    var d = E.PESTS[p.type] || {}, ratio = p.max ? p.hp / p.max : 1, stage = ratio < 0.25 ? 2 : ratio < 0.5 ? 1 : 0;
    if (game && p.id !== undefined && !paused) damageFx(p, stage, d);
    var lean = 0, sag = 0;
    if (stage > 0 && !d.boss) { lean = stage === 2 ? 0.1 + Math.sin(clock * 9 + p.id) * 0.02 : 0.04; if (d.fly && !p.grounded) sag = stage * 3; }
    ctx.save();
    if (lean || sag) { ctx.translate(0, sag); ctx.translate(p.x, p.y); ctx.rotate(lean); ctx.translate(-p.x, -p.y); }
    if (stage > 0 && CAN_FILTER) ctx.filter = stage === 2 ? 'brightness(.72) saturate(.55)' : 'brightness(.88) saturate(.8)';
    if (p.root > 0) {
      ctx.strokeStyle = '#2f8a28'; ctx.lineWidth = 1.5;
      for (var vi = 0; vi < 3; vi++) {
        ctx.beginPath(); ctx.moveTo(p.x - 9 + vi * 9, p.y + 3);
        ctx.quadraticCurveTo(p.x - 12 + vi * 9 + Math.sin(clock * 6 + vi) * 2, p.y - 10, p.x - 6 + vi * 9, p.y - 20); ctx.stroke();
      }
    }
    if (p.acid > 0) { ctx.fillStyle = 'rgba(160,255,60,.2)'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 12, 15, 17, 0, 0, 7); ctx.fill(); }
    if (p.healed > 0) {
      ctx.fillStyle = 'rgba(120,255,150,.22)'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 12, 16, 18, 0, 0, 7); ctx.fill();
      if (!paused && Math.random() < 0.1) burst(p.x + (Math.random() - 0.5) * 20, p.y - 22, 1, ['#80ff98', '#fff'], 8, -30, 0.6, 2);
    }
    legLost = p.shed | 0;
    drawPestBody(p);
    legLost = 0;
    ctx.restore();
  }
  function drawPestHd(p, img) {
    var d = E.PESTS[p.type], e = p.eating, t = p.t, lunge = e ? Math.abs(Math.sin(t * 9)) : 0;
    var fk = !d.fly ? 0 : p.grounded ? 1 - Math.pow(Math.min(1, (p.fallT || 0) / 0.4), 2) : 1;
    var h = img.height / img.hs, w = (img.fw || img.width) / img.hs;
    shadow(p.x, p.y, w * 0.32);
    if (p.under) { blit(A.mound, p.x, p.y + 3 + Math.sin(t * 14), d.boss ? 1.7 : 1, d.boss ? 1.5 : 1); return; }
    var step = img.frames || e || fk ? 0 : Math.abs(Math.sin(t * 7)), jump = p.jump > 0 ? Math.sin((1 - p.jump / 0.6) * Math.PI) * 30 : 0;
    var y = p.y + 3 - step * 2 - jump - fk * (18 + Math.sin(t * 4) * 3);
    if (img.frames) {
      if (!e) p.biteAt = null;
      else if (p.biteAt == null) p.biteAt = t;
      var frame = e ? 4 + Math.floor((t - p.biteAt) * 8) % 4 : Math.floor(t * 6) % 4;
      var cut = p.shed ? damaged(img, frame, d.fly ? CUT_FLY : CUT_WALK, p.shed) : null;
      blit(cut || img, p.x, y, 1, 1, 0, p.flash > 0, cut ? 0 : frame);
    } else blit(img, p.x - lunge * 4, y, 1 + step * 0.03, 1 - step * 0.04 + (fk ? Math.sin(t * 13) * 0.04 : 0), -lunge * 0.16 + Math.sin(t * 7) * (e ? 0 : 0.035), p.flash > 0);
    if (d.boss) bossBar(p, d.name.toUpperCase());
  }
  function drawPestBody(p) {
    if (A.hd[p.type]) { drawPestHd(p, A.hd[p.type]); return; }
    var x = p.x, y = p.y + (p.type === 'ratking' ? 3 : 0), t = p.t, e = p.eating, lost = p.shed | 0;
    var fl = p.flash > 0;
    var lunge = e ? Math.abs(Math.sin(t * 9)) : 0;
    if (p.enraged) {
      ctx.fillStyle = 'rgba(255,40,40,.16)';
      ctx.beginPath(); ctx.ellipse(x, y - 12, 18, 20, 0, 0, 7); ctx.fill();
    }
    if (p.pollen && p.slow <= 0) {
      ctx.fillStyle = 'rgba(255,150,220,.6)';
      ctx.fillRect(x - 9, y - 26 - (clock * 10 % 6), 1.5, 1.5);
      ctx.fillRect(x + 7, y - 18 - (clock * 7 % 6), 1.5, 1.5);
    }
    if (p.slow > 0) { ctx.fillStyle = 'rgba(130,220,255,.45)'; ctx.beginPath(); ctx.ellipse(x, y, 16, 4, 0, 0, 7); ctx.fill(); }
    switch (p.type) {
      case 'mouse': case 'potmouse': {
        shadow(x, y, 11);
        var step = e ? 0 : Math.abs(Math.sin(t * 8)), ox = x - lunge * 3;
        if (lost < 2) blit(A.tail, x + 15, y - 6 + Math.sin(t * 6) * 1.5, 1, 1, Math.sin(t * 5) * 0.2);
        if (lost < 1) blit(A.foot, ox - 4 + (e ? 0 : Math.cos(t * 8) * 4), y + 2 - (e ? 0 : Math.max(0, Math.sin(t * 8)) * 3));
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
        if (lost < 1) blit(A.hopLeg, x + 6, yy + 1, 1, 1, -air * 0.7 + hop * 0.04);
        blit(A.hopper, x - lunge * 3, yy - 1, 1, 1, air ? 0.35 - p.jump : -lunge * 0.2, fl);
        if (lost < 2) blit(A.hopLeg, x + 10, yy + 3, 1, 1, -air * 0.9 + hop * 0.05);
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
        var fk = p.grounded ? 1 - Math.pow(Math.min(1, (p.fallT || 0) / 0.4), 2) : 1;
        var fy = y - 16 * fk + (Math.sin(t * 3) * 3 + lunge * 8) * fk - (fk === 0 && !e ? Math.abs(Math.sin(t * 6)) * 1.5 : 0), flap = Math.sin(t * 13);
        if (lost < 1) blit(A.wing, x + 6, fy - 8, 0.8, flap * 0.9, 0.2);
        blit(A.crowBody, x - lunge * 3, fy, 1, 1, -lunge * 0.3, fl);
        if (lost < 2) blit(A.wing, x + 9, fy - 5 - flap * 4, 1, flap > 0 ? 0.3 + flap * 0.7 : flap, 0, fl);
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
        var wk = p.grounded ? 1 - Math.pow(Math.min(1, (p.fallT || 0) / 0.4), 2) : 1;
        var wy = y - 20 * wk + (Math.sin(t * 6) * 4 + lunge * 10) * wk - (wk === 0 && !e ? Math.abs(Math.sin(t * 8)) * 1.5 : 0), wf = Math.sin(clock * 55);
        if (lost < 1) blit(A.gnatWing, x + 3, wy - 14, 0.9, wf, -0.4);
        blit(A.wasp, x - lunge * 4, wy, 1, 1, Math.sin(t * 6) * 0.08 - lunge * 0.3, fl);
        if (lost < 2) blit(A.gnatWing, x + 8, wy - 13 - wf * 2, 1, wf, 0.3);
        break;
      }
      case 'crowking': {
        shadow(x, y, 22);
        var ky = y - 10 + Math.sin(t * 2) * 4 + lunge * 8, kf = Math.sin(t * 7);
        if (lost < 1) blit(A.wing, x + 8, ky - 30, 2, kf * 1.8, 0.2);
        blit(A.crowking, x - lunge * 5, ky, 1, 1, -lunge * 0.2, fl);
        if (lost < 2) blit(A.wing, x + 16, ky - 14 - kf * 8, 2.2, kf > 0 ? 0.6 + kf * 1.4 : kf * 2, 0, fl);
        bossBar(p, 'QUẠ CHÚA');
        break;
      }
      case 'crabking': {
        shadow(x, y, 24);
        legs(x + 5, y, e ? 0 : t, 6, 9, 7);
        blit(A.crab, x - lunge * 5, y - 3 - (e ? 0 : Math.abs(Math.sin(t * 9))), 1.55, 1.55, Math.sin(t * 9) * 0.04 - lunge * 0.08, fl);
        blit(A.crown, x + 2, y - 30, 1.25, 1.25, Math.sin(t * 2) * 0.06);
        bossBar(p, 'CUA CHÚA');
        break;
      }
      case 'moleking': {
        if (p.under) {
          blit(A.mound, x, y + 3 + Math.sin(t * 14), 1.7, 1.5);
          if (Math.random() < 0.3) burst(x + 12, y - 4, 1, ['#c89060'], 40, 160, 0.4, 2.5);
        } else {
          shadow(x, y, 18);
          blit(A.mole, x - lunge * 4, y + 1 - (e ? 0 : Math.abs(Math.sin(t * 7)) * 2), 1.5, 1.5, Math.sin(t * 7) * 0.08 - lunge * 0.2, fl);
          blit(A.crown, x + 1, y - 33, 1.25, 1.25, Math.sin(t * 2.4) * 0.06);
          bossBar(p, 'CHUỘT CHŨI CHÚA');
        }
        break;
      }
      case 'waspking': {
        shadow(x, y, 10);
        var wy2 = y - 26 + Math.sin(t * 5) * 4 + lunge * 10, wf2 = Math.sin(clock * 60);
        if (lost < 1) blit(A.gnatWing, x + 4, wy2 - 18, 1.2, wf2, -0.4);
        blit(A.wasp, x - lunge * 4, wy2, 1.45, 1.45, Math.sin(t * 6) * 0.08 - lunge * 0.3, fl);
        if (lost < 2) blit(A.gnatWing, x + 10, wy2 - 16 - wf2 * 2, 1.3, wf2, 0.3);
        blit(A.crown, x + 1, wy2 - 30, 1.25, 1.25, Math.sin(t * 2.2) * 0.06);
        bossBar(p, 'ONG CHÚA');
        break;
      }
      case 'bombug': {
        shadow(x, y, 12);
        legs(x + 2, y, e ? 0 : t, 3, 7, 12);
        blit(A.bombug, x - lunge * 3, y - 2 - (e ? 0 : Math.abs(Math.sin(t * 10)) * 1.5), 1, 1, -lunge * 0.15, fl);
        if (!paused && Math.random() < 0.35) burst(x + 5, y - 27, 1, ['#fff060', '#ff9020'], 25, -40, 0.3, 1.5);
        break;
      }
      case 'medic': {
        shadow(x, y, 11);
        var mstep = e ? 0 : Math.abs(Math.sin(t * 8)), mox = x - lunge * 3;
        if (lost < 1) blit(A.foot, mox - 4 + (e ? 0 : Math.cos(t * 8) * 4), y + 2 - (e ? 0 : Math.max(0, Math.sin(t * 8)) * 3));
        if (lost < 2) blit(A.foot, mox + 7 - (e ? 0 : Math.cos(t * 8) * 4), y + 2 - (e ? 0 : Math.max(0, -Math.sin(t * 8)) * 3));
        blit(A.medic, mox, y - 1 - mstep * 2, 1 + mstep * 0.03, 1 - mstep * 0.04, -lunge * 0.22 + (e ? 0 : Math.sin(t * 8) * 0.05), fl);
        if (!paused && Math.random() < 0.04) burst(x + (Math.random() - 0.5) * 30, y - 28, 1, ['#80ff98', '#fff'], 8, -30, 0.7, 2);
        break;
      }
      case 'leech': {
        shadow(x, y, 14);
        var lw = Math.sin(t * 5) * 0.09;
        blit(A.leech, x - lunge * 3, y + 1, 1 + lw, 1 - lw, Math.sin(t * 5) * 0.03, fl);
        if (!paused && Math.random() < 0.05) burst(x - 2, y - 8, 1, ['#70e0ff'], 15, -30, 0.5, 1.5);
        break;
      }
      case 'beetleking': {
        shadow(x, y, 28);
        legs(x + 4, y, e ? 0 : t, 6, 9, 6);
        blit(A.beetle, x - lunge * 5, y - 3 - (e ? 0 : Math.abs(Math.sin(t * 7))), 1.6, 1.6, -lunge * 0.08, fl);
        blit(A.crown, x + 2, y - 48, 1.25, 1.25, Math.sin(t * 2) * 0.06);
        bossBar(p, 'BỌ HUNG CHÚA');
        break;
      }
      case 'snailking': {
        shadow(x, y, 28);
        var sk = e ? lunge * 0.06 : Math.sin(t * 2.5) * 0.05;
        blit(A.snailBody, x - 4 - lunge * 3, y + 3, 1.9 + sk, 1.9 - sk, 0, fl);
        blit(A.shell[p.hp < p.max / 2 ? 1 : 0], x + 12 - sk * 18, y - 4, 1.9, 1.9, Math.sin(t * 2.5 - 1) * 0.04, fl);
        blit(A.crown, x - 9, y - 30, 1.25, 1.25, Math.sin(t * 2) * 0.06);
        bossBar(p, 'ỐC CHÚA');
        break;
      }
      case 'ratking': {
        shadow(x, y, 26);
        var s = Math.abs(Math.sin(t * 3));
        if (lost < 2) blit(A.tail, x + 33, y - 8 + Math.sin(t * 3) * 3, 2, 2, Math.sin(t * 2) * 0.2);
        if (lost < 1) blit(A.foot, x - 10 + (e ? 0 : Math.cos(t * 3) * 6), y + 3, 1.8, 1.8);
        blit(A.foot, x + 14 - (e ? 0 : Math.cos(t * 3) * 6), y + 3, 1.8, 1.8);
        blit(A.king, x - lunge * 6, y - 2 - (e ? 0 : s * 3), 1 + s * 0.02, 1 - s * 0.03, -lunge * 0.15, fl);
        bossBar(p, 'VUA CHUỘT');
        break;
      }
    }
    if (p.slow > 0) { ctx.fillStyle = '#dff6ff'; ctx.fillRect(x - 8, y - 22 - (clock * 12 % 8), 2, 2); ctx.fillRect(x + 7, y - 12 - (clock * 9 % 8), 1.5, 1.5); }
  }

  var bossN = 0;   // số trùm đã vẽ thanh máu trong khung hình này, xếp chồng lên trên
  function bossBar(p, name) {
    var oy = -(bossN++) * 9;
    ctx.save(); ctx.filter = 'none'; ctx.setTransform(SC, 0, 0, SC, 0, 0);
    ctx.fillStyle = '#2a1a24'; ctx.fillRect(140, 263 + oy, 202, 6);
    ctx.fillStyle = '#e83848'; ctx.fillRect(141, 264 + oy, 200 * Math.max(0, p.hp / p.max), 4);
    ctx.font = '900 8px "Segoe UI", Tahoma, Arial, sans-serif';
    var size = 8;
    while (size > 5 && ctx.measureText(name).width > 62) size--;
    text(name, 112, 265 + oy, size, '#ffd23a');
    ctx.restore();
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
      else if (e.t === 'thud') { burst(e.x, e.y, 10, ['#c89060', '#8a5a34', '#e8d8c0'], 45, 150, 0.4, 2); shake = Math.max(shake, 0.08); }
      else if (e.t === 'kelp') { burst(e.x, e.y, 14, ['#8fdcff', '#fff', '#2ab48c'], 55, 90, 0.5, 2.5); parts.push({ ring: true, x: e.x, y: e.y, t: 0.4, max: 0.4, r0: 4, r1: 20, lw: 2 }); }
      else if (e.t === 'whip') burst(e.x, e.y, 6, ['#fff', '#c8f060'], 60, 0, 0.25, 1.5);
      else if (e.t === 'gulp') burst(e.x, e.y, 10, ['#ffd0d8', '#d83a48'], 50, 100, 0.4, 2);
      else if (e.t === 'uproot' || e.t === 'collapse') parts.push({ anim: e.t, id: e.id, x: e.x, y: e.y, t: 0.6, max: 0.6 });
      else if (e.t === 'splashAcid') burst(e.x, e.y, 9, ['#b8ff48', '#6ac020', '#fff'], 50, 90, 0.4, 2);
      else if (e.t === 'vine') burst(e.x, e.y + 2, 12, ['#3a9030', '#78c848', '#2a7028'], 45, -60, 0.6, 2);
      else if (e.t === 'splashIce') burst(e.x, e.y, 7, ['#fff', '#8fdcff'], 45, 90, 0.4, 1.5);
      else if (e.t === 'boom') {
        burst(e.x, e.y, 70, ['#fff', '#ffe860', '#ff9a30', '#e8503a', '#8a5a34'], 150, 120, 0.8, 4);
        parts.push({ ring: true, x: e.x, y: e.y, t: 0.45, max: 0.45 }); shake = 0.45;
      } else if (e.t === 'pop') {
        burst(e.x, e.y, 26, ['#fff', '#ffe860', '#ff9a30', '#e8503a'], 100, 110, 0.55, 3);
        parts.push({ ring: true, x: e.x, y: e.y, t: 0.3, max: 0.3 }); shake = Math.max(shake, 0.15);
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
      if (q.ring || q.anim) return;
      q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt;
      if (q.img) q.rot += q.vr * dt;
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
      ctx.fillStyle = '#5a3210'; ctx.beginPath(); ctx.arc(26, 18, 12, 0, 7); ctx.fill();
      blit(A.dew, 26, 29, 0.85, 0.85, clock * 0.9);
      var leeched = game.pests.some(function (q) { return E.PESTS[q.type].drain && !q.dead && q.x < G.W - 6; });
      text(String(Math.floor(game.dew)), 26, 35, 11, leeched ? '#ff9a8a' : '#fff8d0');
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
      var img = iconImg(id), iq = img.hs || 1, k = Math.min(1, 26 / (img.height / iq), (r.w - 4) / ((img.fw || img.width) / iq));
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

  /* hồ nước và ô bùn */
  function terrain() {
    game.water.forEach(function (row) {
      var x0 = G.X0, y0 = G.Y0 + row * G.CH, w = G.CW * G.COLS, h = G.CH, i;
      var gr = ctx.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, '#5ec0f0'); gr.addColorStop(1, '#2a78c0');
      ctx.fillStyle = gr; ctx.fillRect(x0, y0, w, h);
      ctx.fillStyle = 'rgba(14,40,100,.3)'; ctx.fillRect(x0, y0, w, 3); ctx.fillRect(x0, y0 + h - 2, w, 2);
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1;
      for (i = 0; i < 18; i++) {
        var wx = x0 + (i * 53 + clock * (5 + (i % 3) * 2)) % w, wy = y0 + 6 + (i * 17) % (h - 12);
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 6 + i % 3 * 2, wy); ctx.stroke();
      }
      for (i = 0; i < 6; i++) {
        var sp = (clock * 0.7 + i * 0.37) % 1, sxp = x0 + (i * 71 + 20) % w, syp = y0 + 8 + (i * 13) % (h - 14);
        ctx.fillStyle = 'rgba(255,255,255,' + Math.sin(sp * 3.14) * 0.6 + ')'; ctx.fillRect(sxp, syp, 2, 1);
      }
    });
    game.mud.forEach(function (m) {
      var cx = E.cellX(m[0]), cy = G.Y0 + m[1] * G.CH + G.CH / 2 + 2;
      ctx.fillStyle = 'rgba(58,36,18,.9)'; ctx.beginPath(); ctx.ellipse(cx, cy, G.CW * 0.47, G.CH * 0.4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#6e4c2a'; ctx.beginPath(); ctx.ellipse(cx, cy - 1, G.CW * 0.42, G.CH * 0.34, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(160,116,70,.55)'; ctx.beginPath(); ctx.ellipse(cx - 4, cy - 4, 9, 3, 0, 0, 7); ctx.fill();
      for (var k = 0; k < 3; k++) {
        var ph = (clock * 0.5 + k * 0.34 + m[0] * 0.13 + m[1] * 0.07) % 1;
        ctx.strokeStyle = 'rgba(210,170,120,' + (1 - ph) * 0.8 + ')'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx + (k - 1) * 9, cy + (k % 2) * 3 - 1, 1 + ph * 3, 0, 7); ctx.stroke();
      }
    });
  }

  /* xem trước đợt quái sắp tới */
  function wavePreview() {
    var w = game.waves[game.wave]; if (!w) return;
    var x0 = 344, y0 = 31, w0 = 132, h0 = 14;
    ctx.fillStyle = 'rgba(26,10,0,.82)'; ctx.fillRect(x0, y0, w0, h0);
    ctx.strokeStyle = w.big ? '#e83040' : '#5a3118'; ctx.lineWidth = 1; ctx.strokeRect(x0 + 0.5, y0 + 0.5, w0 - 1, h0 - 1);
    text(Math.max(0, Math.ceil(game.nextAt - game.time)) + 's', x0 + w0 - 9, y0 + 7.5, 7, w.big ? '#ff6a5a' : '#ffd23a');
    var x = x0 + 3;
    w.pests.slice().sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5).forEach(function (g) {
      var img = A.hd[g[0]] || A[PART[g[0]]]; if (!img) return;
      var q = img.hs || 1, k = Math.min(1, 11 / (img.height / q), 13 / ((img.fw || img.width) / q));
      blit(img, x + 6, y0 + 13, k, k); text('x' + g[1], x + 16, y0 + 8.5, 6, '#fff'); x += 22;
    });
  }

  /* nền vẽ sẵn: canh cho bãi cỏ khớp lưới 5 x 9, thêm lối đi của chó và ô bàn cờ mờ */
  var PATH = { night: '#6a5a58', swamp: '#6e6a44', snow: '#c4ccd8', rain: '#8a7458', dusk: '#c88850' };
  /* dải trời và ruộng ở trên, sân cỏ ở dưới, nhà đứng bên trái */
  var house = new Image(); house.src = 'assets/house.png';
  function drawBackdrop(img, theme) {
    var W = img.naturalWidth, H = img.naturalHeight, cut = H * 145 / 941;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, W, cut, 0, 0, G.W, G.Y0);
    var field = theme === 'pool' && A.hd.bg_day ? A.hd.bg_day : img;   // hồ sen: hàng đất dùng cỏ, nước vẽ riêng theo hàng
    ctx.drawImage(field, 0, field.naturalHeight * 145 / 941, field.naturalWidth, field.naturalHeight * 796 / 941, 0, G.Y0, G.W, G.H - G.Y0);
    ctx.fillStyle = PATH[theme] || '#d8a868'; ctx.fillRect(34, G.Y0, G.X0 - 36, G.H - G.Y0);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(G.X0 - 3, G.Y0, 1, G.H - G.Y0); ctx.fillRect(34, G.Y0, 1, G.H - G.Y0);
    if (house.complete && house.naturalHeight) {
      var hh = G.H - G.Y0 + 14, hw = house.naturalWidth * hh / house.naturalHeight;
      ctx.drawImage(house, 40 - hw, G.H - hh, hw, hh);
    }
    ctx.imageSmoothingEnabled = false;
    for (var r = 0; r < G.ROWS; r++) for (var c = 0; c < G.COLS; c++) {
      ctx.fillStyle = (r + c) % 2 ? 'rgba(255,255,220,.11)' : 'rgba(0,40,0,.11)';
      ctx.fillRect(G.X0 + c * G.CW, G.Y0 + r * G.CH, G.CW, G.CH);
    }
  }
  function render() {
    ctx.setTransform(SC, 0, 0, SC, 0, 0);
    ctx.imageSmoothingEnabled = false;
    bossN = 0;
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake * 9, (Math.random() - 0.5) * shake * 9);
    var theme = game ? game.level.theme : 'day';
    var bg = A.hd['bg_' + theme];
    if (bg) drawBackdrop(bg, theme);
    else ctx.drawImage(background(theme), 0, 0);
    if (!game) { demo(); return; }

    var cell = hover && sel && cellAt(hover);
    if (cell) {
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      ctx.fillRect(G.X0 + cell.c * G.CW, G.Y0, G.CW, G.CH * G.ROWS);
      ctx.fillRect(G.X0, G.Y0 + cell.r * G.CH, G.CW * G.COLS, G.CH);
    }
    terrain();
    if (!bg) scenery(theme);
    for (var row = 0; row < G.ROWS; row++) {
      game.rocks.forEach(function (q) { if (q[1] === row) { shadow(E.cellX(q[0]), E.cellY(row), 15); blit(A.rock, E.cellX(q[0]), E.cellY(row) + 4); } });
      var dog = game.dogs[row];
      if (dog.state !== 'gone') {
        var run = dog.state === 'run', ph = clock * (run ? 22 : 0);
        shadow(dog.x, E.cellY(row), 11);
        if (A.dog.frames) {
          var dogFrame = run ? 4 + Math.floor(game.time * 12) % 4 : Math.floor(game.time * 3 + row) % 4;
          blit(A.dog, dog.x, E.cellY(row), 1, 1, 0, false, dogFrame);
        } else {
          if (run) legs(dog.x - 2, E.cellY(row), ph, 2, 14, 1);
        blit(A.dog, dog.x, E.cellY(row) - (run ? Math.abs(Math.sin(ph)) * 4 : 0),
          1, run ? 1 : 1 + Math.sin(clock * 2 + row) * 0.03, run ? Math.sin(ph) * 0.12 : 0);
        }
        if (run && Math.random() < 0.5) burst(dog.x - 12, E.cellY(row), 1, ['#c89060'], 30, 60, 0.3, 2);
      }
      game.units.forEach(function (u) { if (u.row === row && u.id === 'lily') drawUnit(u); });
      game.units.forEach(function (u) { if (u.row === row && u.id === 'durian') drawUnit(u); });
      game.units.forEach(function (u) { if (u.row === row && u.id !== 'durian' && u.id !== 'lily') drawUnit(u); });
      game.pests.filter(function (p) { return p.row === row; }).sort(function (a, b) { return b.x - a.x; }).forEach(drawPest);
    }
    game.shots.forEach(function (b) {
      if (b.kind === 'mia') blit(A.spear, b.x, b.y + 3);
      else if (b.kind === 'spore') blit(A.spore, b.x, b.y + 6, 1.1, 1.1, clock * 8);
      else if (b.kind === 'banana') blit(A.boomer, b.x, b.y + 7, 1.2, 1.2, clock * 16);
      else if (b.kind === 'needle') {
        ctx.fillStyle = 'rgba(180,255,150,.35)'; ctx.fillRect(b.x - 9, b.y, 6, 1);
        ctx.fillStyle = '#fffde0'; ctx.fillRect(b.x - 3, b.y - 0.5, 6, 1.5);
      } else if (b.kind === 'pepper') {
        ctx.fillStyle = 'rgba(255,150,60,.4)'; ctx.fillRect(b.x - 14, b.y - 1, 12, 2);
        ctx.fillStyle = '#2a2a38'; ctx.fillRect(b.x - 2, b.y - 2, 4, 4);
        ctx.fillStyle = '#ff7a30'; ctx.fillRect(b.x - 1, b.y - 1, 2, 2);
      } else if (b.kind === 'acid') {
        ctx.fillStyle = 'rgba(150,255,60,.35)'; ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, 7); ctx.fill();
        ctx.fillStyle = '#2a5a10'; ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, 7); ctx.fill();
        ctx.fillStyle = '#b8ff48'; ctx.beginPath(); ctx.arc(b.x - 0.5, b.y - 0.5, 2, 0, 7); ctx.fill();
      }
      else {
        ctx.fillStyle = b.kind === 'corn' ? 'rgba(255,220,80,.35)' : 'rgba(140,220,255,.4)';
        ctx.fillRect(b.x - 10, b.y - 1, 8, 2);
        blit(b.kind === 'corn' ? A.kernel : A.ice, b.x, b.y + 4, 1, 1, b.kind === 'corn' ? clock * 10 : 0);
      }
    });

    var k = SKINS[theme];
    if (k.tint && !bg) { ctx.fillStyle = k.tint; ctx.fillRect(-5, 0, G.W + 10, G.H + 5); }
    if (game.level.mod && game.level.mod.bloodmoon) {
      ctx.fillStyle = 'rgba(140,0,24,.10)'; ctx.fillRect(-5, 0, G.W + 10, G.H + 5);
    }
    lights(theme);
    weather(theme);
    if (game.level.mod && game.level.mod.fog) fog();
    ctx.drawImage(vignette, 0, 0);

    game.dews.forEach(function (d) {
      var x = d.x, y = d.y, a = 1, ds = d.big ? 1.35 : 1;
      if (d.got) { var q = Math.min(1, d.got / 0.45), e = q * q; x += (26 - x) * e; y += (24 - y) * e; a = 1 - q * 0.6; }
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(255,220,90,.3)'; ctx.beginPath(); ctx.arc(x, y - 6, (11 + Math.sin(clock * 5 + d.x) * 1.5) * ds, 0, 7); ctx.fill();
      blit(A.dew, x, y + 10, ds * 1.35 * (1 + Math.sin(clock * 6) * 0.05), ds * 1.35 * (1 - Math.sin(clock * 6) * 0.05), clock * 0.9 + d.x);
      ctx.globalAlpha = 1;
    });
    parts.forEach(function (q) {
      if (q.ring) {
        var f = 1 - q.t / q.max;
        ctx.strokeStyle = 'rgba(255,250,200,' + (1 - f) + ')'; ctx.lineWidth = (q.lw || 6) * (1 - f) + 1;
        ctx.beginPath(); ctx.arc(q.x, q.y, (q.r0 || 10) + f * (q.r1 || 70), 0, 7); ctx.stroke();
      } else if (q.anim) {
        /* nhổ cây: bật gốc lên, rễ lủng lẳng, mờ dần. cây gục: đổ nghiêng, xám đi */
        var f2 = 1 - q.t / q.max, upr = q.anim === 'uproot';
        var off = upr ? -Math.sin(Math.min(1, f2 * 1.5) * 1.5708) * 30 : 0;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - Math.max(0, f2 - 0.45) / 0.55);
        if (upr) {
          ctx.fillStyle = 'rgba(60,35,20,.65)'; ctx.beginPath(); ctx.ellipse(q.x, q.y + 1, 11, 3.5, 0, 0, 7); ctx.fill();
          ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 1;
          for (var ro = 0; ro < 4; ro++) {
            ctx.beginPath(); ctx.moveTo(q.x - 6 + ro * 4, q.y + off + 2);
            ctx.lineTo(q.x - 8 + ro * 5 + Math.sin(f2 * 30 + ro) * 1.5, q.y + off + 8 + (ro % 2) * 3); ctx.stroke();
          }
          ctx.translate(q.x, q.y + off); ctx.rotate(Math.sin(f2 * 38) * 0.18 * (1 - f2)); ctx.translate(-q.x, -(q.y + off));
        } else {
          ctx.translate(q.x, q.y); ctx.rotate(Math.min(1, f2 * 1.6) * 1.35); ctx.scale(1, 1 - f2 * 0.5); ctx.translate(-q.x, -q.y);
          if (CAN_FILTER) ctx.filter = 'grayscale(.9) brightness(.7)';
        }
        drawUnit({ id: q.id, x: q.x, y: q.y + off, hp: 1, max: 1, act: 5, t: 0, seed: 0, flash: 0, shoot: 0 }, true);
        ctx.restore();
      } else if (q.img) {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot);
        ctx.globalAlpha = Math.min(1, q.t / 0.4);
        ctx.drawImage(q.img, -q.img.width / 2, -q.img.height / 2);
        ctx.restore();
      } else { ctx.fillStyle = q.c; ctx.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); }
    });

    if (cell && sel !== 'shovel' && game.fits(sel, cell.c, cell.r)) {
      ctx.globalAlpha = 0.55;
      drawUnit({ id: sel, x: E.cellX(cell.c), y: E.cellY(cell.r), hp: 1, max: 1, act: 5 }, true);
      ctx.globalAlpha = 1;
    }
    hud(); wavePreview();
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
    game.units.forEach(function (u) {
      if (u.id === 'lamp') glow(u.x, u.y - 16, 40 + Math.sin(clock * 3 + u.seed) * 2, 'rgba(255,190,70,.34)');
      else if (u.id === 'well') glow(u.x, u.y - 12, 26, 'rgba(80,200,255,.22)');
      else if (u.id === 'clock') glow(u.x, u.y - 14, 18, 'rgba(255,140,210,.18)');
    });
    game.shots.forEach(function (b) { if (b.kind === 'lotus' || b.kind === 'spore') glow(b.x, b.y, 14, 'rgba(120,180,255,.5)'); });
    glow(14, 106, 34, 'rgba(255,200,90,.35)');
    ctx.globalCompositeOperation = 'source-over';
  }
  var fogCv = document.createElement('canvas'); fogCv.width = G.W; fogCv.height = G.H;
  function fog() {
    var f = fogCv.getContext('2d');
    f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, G.W, G.H);
    var x0 = G.X0 + G.CW * 5;
    if (!fogLg) {
      fogLg = f.createLinearGradient(x0 - 30, 0, x0 + 40, 0);
      fogLg.addColorStop(0, 'rgba(190,200,215,0)'); fogLg.addColorStop(1, 'rgba(190,200,215,.82)');
    }
    f.fillStyle = fogLg; f.fillRect(x0 - 30, G.Y0 - 6, G.W, G.H);
    for (var i = 0; i < 16; i++) {
      var x = x0 + 20 + (i * 67 + clock * 6) % 180, y = G.Y0 + 10 + (i * 53) % 200;
      f.fillStyle = 'rgba(225,232,245,.22)'; f.beginPath(); f.ellipse(x, y, 26, 11, 0, 0, 7); f.fill();
    }
    f.globalCompositeOperation = 'destination-out';
    game.units.forEach(function (u) {
      if (u.id !== 'lamp') return;
      f.drawImage(fogHole, Math.round(u.x - 90), Math.round(u.y - 104));
    });
    ctx.drawImage(fogCv, 0, 0);
  }
  /* lỗ sáng quanh đèn vẽ sẵn một lần, khỏi tạo gradient mỗi khung hình */
  var fogLg = null, fogHole = document.createElement('canvas');
  fogHole.width = fogHole.height = 180;
  (function () {
    var h = fogHole.getContext('2d'), g = h.createRadialGradient(90, 90, 20, 90, 90, 90);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    h.fillStyle = g; h.fillRect(0, 0, 180, 180);
  })();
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
    } else if (theme === 'swamp') {
      /* sương độc trôi và đom đóm xanh */
      for (var m = 0; m < 7; m++) {
        var mx = (m * 97 + clock * (4 + m % 3)) % 600 - 60, my = G.Y0 + 10 + (m * 41) % 190 + Math.sin(clock * 0.6 + m) * 6;
        ctx.fillStyle = 'rgba(150,200,150,.10)'; ctx.beginPath(); ctx.ellipse(mx, my, 44, 9, 0, 0, 7); ctx.fill();
      }
      for (var sw = 0; sw < 16; sw++) {
        var gx = (sw * 71 + Math.sin(clock * 0.5 + sw) * 30 + 480) % 480, gy = 60 + (sw * 43) % 190 + Math.sin(clock * 0.9 + sw * 2) * 12;
        var ga = 0.5 + Math.sin(clock * 3 + sw * 1.7) * 0.5;
        ctx.fillStyle = 'rgba(150,255,140,' + ga * 0.3 + ')'; ctx.beginPath(); ctx.arc(gx, gy, 3, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(210,255,170,' + ga + ')'; ctx.fillRect(gx - 0.5, gy - 0.5, 1.5, 1.5);
      }
    } else if (theme === 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      drops.forEach(function (d, i) {
        if (i % 2) return;
        var fy = (d.y + clock * d.v * 0.22) % 280, fx2 = ((d.x + Math.sin(clock * 0.8 + d.y) * 8) % 520 + 520) % 520;
        ctx.fillRect(fx2, fy, i % 3 ? 1.5 : 2, i % 3 ? 1.5 : 2);
      });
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
  /* [loại, cột, hàng, kiểu đạn]: cây đứng bên phải cụm nút, quái kéo vào từ mép phải */
  var demoUnits = [['lamp', 3, 1], ['corn', 4, 1, 'kernel'], ['nam', 3, 2, 'spore'], ['lotus', 4, 2, 'ice'], ['bamboo', 5, 2],
    ['twin', 3, 3], ['repeat', 4, 3, 'kernel'], ['trap', 5, 3], ['mia', 3, 4, 'spear'], ['banana', 4, 4, 'boomer'], ['cactus', 5, 1, 'kernel']]
    .map(function (d, i) { return { id: d[0], x: E.cellX(d[1]), y: E.cellY(d[2]), shot: d[3], seed: i * 0.7, t: 0, hp: 1, max: 1, act: 5, flash: 0, shoot: 0, chew: 0 }; });
  function demo() {
    demoUnits.forEach(function (u, i) {
      var sun = u.id === 'lamp' || u.id === 'twin', period = sun ? 4.5 : 2.2, ph = (clock + i * 0.45) % period;
      u.t = clock + u.seed;
      u.shoot = ph < 0.3 ? 0.3 - ph : 0;                     // mỗi chu kỳ ra đòn một lần
      u.act = sun && ph > period - 1.2 ? 0.5 : 5;            // hướng dương sáng lên trước khi nhả nắng
      u.chew = u.id === 'trap' && ph < 1.4 ? 1 : 0;
      drawUnit(u);
      if (u.shot && ph < 1.1) {
        var img = A[u.shot], x = u.x + 14 + ph * 150, y = u.y - 14;
        if (u.shot === 'boomer') blit(img, u.x + 14 + Math.sin(ph / 1.1 * Math.PI) * 120, y + 7, 1.2, 1.2, clock * 16);
        else if (u.shot === 'spore') blit(img, u.x + ph * 120, u.y - 20 - Math.sin(ph / 1.1 * Math.PI) * 36, 1.1, 1.1, clock * 8);
        else if (u.shot === 'spear') blit(img, x, y + 3);
        else blit(img, x, y + 4);
      }
      if (sun && ph < 1.6) blit(A.dew, u.x + ph * 8, u.y - 30 - Math.sin(Math.min(1, ph) * Math.PI) * 14 + ph * 14, 0.8, 0.8, clock);
    });
    ['mouse', 'potmouse', 'snail', 'hopper', 'crow', 'crab', 'beetle'].forEach(function (type, i) {
      var x = 500 - ((clock * (9 + (i % 5) * 2) + i * 71) % 165);
      drawPest({ type: type, x: x, y: E.cellY(i % 5), t: clock + i, hp: 999, max: 999, slow: 0, flash: 0, jump: 0 });
    });
    weather('day');
  }
  /* ---------- menu (DOM) ---------- */
  function show(html, cls) {
    ui.className = cls || ''; ui.innerHTML = html;
    Array.prototype.forEach.call(ui.querySelectorAll('canvas[data-art]'), function (c) {
      var img = A[c.dataset.art]; if (Array.isArray(img)) img = img[0];
      if (c.dataset.art === 'wasp' && !A.hd.wasp) { c.width = 28; c.height = 26; var g0 = c.getContext('2d'); g0.drawImage(A.gnatWing, 9, 0); g0.drawImage(img, 0, 6); return; }
      var g = c.getContext('2d');
      if (c.dataset.art === 'snailBody' && !A.hd.snail) { c.width = 36; c.height = 28; g.drawImage(img, 0, 10); g.drawImage(A.shell[0], 10, 0); return; }
      if (c.dataset.art === 'crowBody' && !A.hd.crow) { c.width = 32; c.height = 24; g.drawImage(img, 0, 4); g.drawImage(A.wing, 11, 0); return; }
      c.width = img.fw || img.width; c.height = img.height;
      g.drawImage(img, 0, 0, c.width, c.height, 0, 0, c.width, c.height);
    });
  }
  function hide() { ui.className = 'off'; ui.innerHTML = ''; }
  function btn(act, label, extra) { return '<button data-act="' + act + '" ' + (extra || '') + '>' + label + '</button>'; }
  var PART = { lamp: 'lamp', corn: 'corn', bamboo: 'bamboo', lotus: 'lotus', banana: 'banana', durian: 'durian', coconut: 'coconut',
    mia: 'mia', nam: 'nam', ot: 'ot', scare: 'scare', thorn: 'thorn', clock: 'clock', well: 'well',
    aloe: 'aloe', pepper: 'pepper', vine: 'vine', lemon: 'lemon', cactus: 'cactus', whip: 'whip', mine: 'potato', trap: 'trap', twin: 'twin', repeat: 'repeat', triple: 'triple', lily: 'lily', kelp: 'kelp', cattail: 'cattail', mangrove: 'mangrove', reed: 'reed',
    crab: 'crab', mole: 'mole', wasp: 'wasp', crowking: 'crowking', crabking: 'crabking', moleking: 'moleking', waspking: 'waspking',
    bombug: 'bombug', medic: 'medic', leech: 'leech', beetleking: 'beetleking', snailking: 'snailking',
    mouse: 'mouse', potmouse: 'mouse', snail: 'snailBody', hopper: 'hopper', beetle: 'beetle', crow: 'crowBody', ratking: 'king' };
  function pic(id) { return '<canvas data-art="' + (A.hd[id] && id !== 'bamboo' ? id : PART[id]) + '"></canvas>'; }

  /* thanh trạng thái tài khoản ở góc phải menu chính */
  function paintWho() {
    var el = document.getElementById('who'); if (!el) return;
    var p = window.Account.profile(), st = window.Account.status, img = el.querySelector('img');
    el.querySelector('b').textContent = p.name;
    el.querySelector('small').textContent = { ok: '● Đã đồng bộ', wait: '● Đang đồng bộ…', offline: '● Chưa đồng bộ', none: '● Chỉ lưu trên máy' }[st];
    el.className = st;
    if (p.avatar) { img.onerror = function () { img.style.display = 'none'; }; img.src = p.avatar; } else img.style.display = 'none';
  }

  var paths = {
    lock:'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3',
    crown:'M4 17 2 6l6 5 4-8 4 8 6-5-2 11zM5 21h14',
    star:'M12 2l3 6.5 7 1-5 5 1 7-6-3.4-6 3.4 1-7-5-5 7-1z',
    day:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
    dusk:'M2 16h20M6 16a6 6 0 0 1 12 0M12 3v3M4 7l2 2m14-2-2 2M6 20h12',
    night:'M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12z',
    rain:'M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11 1 3.5 3.5 0 0 1 0 7zM8 17l-1 3m6-3-1 3m6-3-1 3',
    pool:'M2 8q3-4 7 0t7 0 6 0M2 15q3-4 7 0t7 0 6 0',
    swamp:'M4 21 20 5M7 18Q0 3 21 3q0 20-14 15z',
    snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3',
    rocks:'M2 19 6 8l8-4 7 10-2 5zM6 8l7 4 1-8m-1 8 6 7',
    belt:'M3 14h18v6H3zM8 14V5h8v9M7 17h1m8 0h1',
    fog:'M3 7h14M7 12h14M3 17h14',
    noSky:'M3 21 21 3M18 12a6 6 0 1 1-6-6'
  };
  function icon(key) {
    var alias = { water:'pool', mud:'swamp', bloodmoon:'night' }, path = paths[alias[key] || key];
    return path ? '<svg aria-hidden="true" class="ico ' + key + '" viewBox="0 0 24 24"><path d="' + path + '"/></svg>' : '';
  }

  var pages = { plants:0, enemies:0, guide:0 };
  function pager(key, count) {
    var n = pages[key];
    function arrow(step, label) {
      return btn('page', label, 'data-list="' + key + '" data-step="' + step + '"' +
        (n + step < 0 || n + step >= count ? ' disabled' : ''));
    }
    return count > 1 ? '<span class="pager">' + arrow(-1, '‹') + (n + 1) + '/' + count + arrow(1, '›') + '</span>' : '';
  }

  var screens = {
    title: function () {
      game = null; music('menu');
      show('<img class="biglogo" src="assets/menu-logo.png" alt="Giữ Vườn: Đêm Chuột Nổi Dậy"><div class="col">' +
        btn('levels', 'Chơi') + btn('book', 'Bách khoa vườn') + btn('help', 'Cách chơi') + btn('settings', 'Cài đặt') + '</div><div id="who"><img alt=""><b></b><small></small></div>', 'clear title');
      paintWho();
    },
    levels: function () {
      game = null; music('menu');
      var total = 0; for (var k in save.stars) total += save.stars[k];
      var tabs = window.CHAPTERS.map(function (name, c) {
        return btn('chapter', (c * 8 > save.done ? icon('lock') : '') + '<span>' + name + '</span>', 'class="chap' + (c === chapter ? ' on' : '') + '" data-c="' + c + '"');
      }).join('');
      /* mỗi màn là một tấm cảnh thu nhỏ của chính bãi chơi đó */
      var cards = LV.slice(chapter * 8, chapter * 8 + 8).map(function (l, j) {
        var i = chapter * 8 + j, locked = i > save.done, st = save.stars[i] || 0;
        var badge = i % 8 === 7 ? icon('crown') : Object.keys(l.mod || {}).map(function (m) { return icon(m); }).join('');
        var stars = [1, 2, 3].map(function (n) { return '<i class="' + (i < save.done && n <= (st || 1) ? 'earned' : '') + '">' + icon('star') + '</i>'; }).join('');
        var top = 'mouse';
        l.waves.forEach(function (w) { w.pests.forEach(function (g) { if (E.PESTS[g[0]].hp > E.PESTS[top].hp) top = g[0]; }); });
        return btn('pick', pic(top) + '<b>' + (locked ? icon('lock') : i + 1) + '</b><strong>' + badge + '</strong><em>' + stars + '</em><span>' + (locked ? 'Màn ' + (i + 1) : l.name) + '</span>',
          'class="scene' + (i === save.done ? ' next' : '') + '" style="background-image:url(assets/bg_' + l.theme + '.png)" data-i="' + i + '"' + (locked ? ' disabled' : ''));
      }).join('');
      show('<div class="map2"><div class="head">' + btn('title', '← Về') + '<h3>Chọn màn</h3><div class="total">' + icon('star') + ' ' + total + '/' + LV.length * 3 + '</div></div>' +
        '<div class="chaps">' + tabs + '</div><div class="scenes">' + cards + '</div>' +
        btn('endless', save.done >= 8 ? '∞ Vô tận (kỷ lục ' + save.best + ')' : icon('lock') + ' Vô tận (qua màn 8)', save.done >= 8 ? 'class="go"' : 'disabled') + '</div>', 'panel');
    },
    deck: function () {
      var l = levelAt(levelIdx), seen = {};
      if (l.endless) Object.keys(E.PESTS).forEach(function (id) { seen[id] = 1; });
      else l.waves.forEach(function (w) { w.pests.forEach(function (g) { seen[g[0]] = 1; }); });
      var mode = { belt: 'Băng chuyền: cây miễn phí chạy tới ngẫu nhiên.', fog: 'Sương mù che nửa vườn, hướng dương soi sáng.', rocks: 'Đá chắn một số ô.', noSky: 'Không có nắng rơi, vốn đầu trận rất nhiều.', bloodmoon: 'Trăng máu: quái dưới 50% máu nổi điên, chạy nhanh hơn.', water: 'Hồ nước: hàng có nước chỉ trồng trực tiếp Lá Súng, Tảo Quấn, Cỏ Nến. Cây thường phải đặt lên Lá Súng, Lá Súng bị gặm hết thì cây trên nó chìm.', mud: 'Đầm bùn: ô bùn làm quái chậm lại. Đước Gai và Sậy Phóng Lao chỉ trồng được trên ô bùn.' };
      var belt = l.mod && l.mod.belt, plants = belt ? [] : l.units.filter(function (id, k, a) { return a.indexOf(id) === k; });
      var modes = Object.keys(l.mod || {}).map(function (m) { return '<p class="mode">' + icon(m) + mode[m] + '</p>'; }).join('');
      var old = ui.querySelector('.shelf'), keep = old ? old.scrollTop : 0;
      /* hàng ô trên cùng: cây đã chọn, bấm để bỏ ra; ô trống đánh số */
      var slots = '';
      for (var s = 0; s < maxDeck(); s++) {
        var id = deck[s];
        slots += id ? btn('toggle', pic(id) + '<i>' + E.UNITS[id].cost + '</i>', 'class="slot full" data-id="' + id + '" title="Bỏ ' + E.UNITS[id].name + '"')
          : '<div class="slot">' + (s + 1) + '</div>';
      }
      var shelf = plants.map(function (id) {
        var u = E.UNITS[id], on = deck.indexOf(id) >= 0;
        return btn('toggle', pic(id) + '<span>' + u.name + '</span><i>' + u.cost + ' nắng</i>', 'class="pick' + (on ? ' on' : '') + '" data-id="' + id + '" title="' + u.info + '"');
      }).join('');
      var foes = Object.keys(seen).map(function (id) { return '<div class="enemy" title="' + E.PESTS[id].name + ': ' + E.PESTS[id].info + '">' + pic(id) + '</div>'; }).join('');
      show('<div class="deck2"><h3>' + (l.endless ? '' : 'Màn ' + (levelIdx + 1) + ': ') + l.name + '</h3><p class="tip">' + l.intro + '</p>' + modes +
        (belt ? '<p>Màn này không cần chọn cây</p>' : '<div class="slots">' + slots + '</div><div class="shelf">' + shelf + '</div>') +
        '<div class="bottom">' + btn('levels', '← Về') + '<div class="foeline"><b>Sẽ kéo tới</b>' + foes + '</div>' +
        btn('start', 'Ra vườn!', deck.length || belt ? 'class="go"' : 'disabled') + '</div></div>', 'panel');
      var now = ui.querySelector('.shelf'); if (now) now.scrollTop = keep;
    },
    book: function () {
      function card(id, d, extra) { return '<div class="entry">' + pic(id) + '<div><b>' + d.name + '</b><small>' + extra + '</small><p>' + d.info + '</p></div></div>'; }
      var units = Object.keys(E.UNITS), pests = Object.keys(E.PESTS);
      var split = Math.ceil(units.length / 6), plants = pages.guide < split;
      var start = (pages.guide - (plants ? 0 : split)) * 6;
      show('<h3>Bách khoa vườn</h3><h4>' + (plants ? 'Cây giữ vườn' : 'Lũ phá hoại') + '</h4><div class="book">' +
        (plants ? units : pests).slice(start, start + 6).map(function (id) {
          return plants ? card(id, E.UNITS[id], E.UNITS[id].cost + ' nắng') : card(id, E.PESTS[id], 'Máu ' + E.PESTS[id].hp);
        }).join('') + '</div><div class="row">' + btn('title', '← Về') +
        pager('guide', split + Math.ceil(pests.length / 6)) + '</div>', 'panel');
    },
    help: function () {
      show('<h3>Cách chơi</h3><ul>' +
        '<li>Lũ phá hoại đi từ phải sang trái. Đừng để chúng vào nhà.</li>' +
        '<li>' + (isMobile ? 'Chạm' : 'Bấm') + ' các <b>mặt trời nhỏ</b> rơi xuống để nhặt nắng (để lâu cũng tự vào).</li>' +
        '<li>' + (isMobile ? 'Chạm thẻ cây rồi chạm ô đất để trồng.' : 'Bấm thẻ cây (hoặc phím 1–7) rồi bấm ô đất để trồng.') + '</li>' +
        '<li>' + (isMobile ? 'Chạm biểu tượng <b>Cuốc</b> để nhổ cây. Chạm lại thẻ/cuốc để hủy chọn.' : 'Cuốc (phím X) để nhổ cây. Chuột phải để bỏ chọn.') + '</li>' +
        '<li>Mỗi hàng có một chú <b>Chó Vàng</b> cứu nguy đúng một lần.</li>' +
        (isMobile ? '<li>Dùng nút <b>1×/2×</b> để tua nhanh và nút <b>II</b> để tạm dừng.</li>' : '<li>Phím Cách: tạm dừng. Phím F: tua nhanh.</li>') +
        '</ul>' + btn(game ? 'back' : 'title', '← Về'), 'panel');
    },
    settings: function () {
      function line(label, act, value, cls) { return '<div class="line"><span>' + label + '</span>' + btn(act, value, 'class="' + (cls || '') + '"') + '</div>'; }
      function onOff(label, act, on) { return line(label, act, on ? 'BẬT' : 'TẮT', on ? '' : 'off'); }
      show('<h3>Cài đặt</h3><div class="set">' +
        '<h4>Âm thanh</h4>' + onOff('Nhạc nền', 'music', save.music) + onOff('Tiếng động', 'sfx', save.sfx) +
        '<h4>Hiển thị & Trò chơi</h4>' + onOff('Toàn màn hình', 'fullscreen', isFullscreen()) +
        line('Tiến trình', 'reset', 'Xóa', 'red') +
        '</div><div class="row">' + btn(game ? 'back' : 'title', '← Quay lại') + btn('home', 'Về trang chính', 'class="wood"') + '</div>', 'panel');
    },
    pause: function () {
      paused = true;
      show('<h3>Tạm dừng</h3><div class="col">' + btn('resume', 'Chơi tiếp') + btn('restart', 'Làm lại') +
        btn('settings', 'Cài đặt') + btn('levels', 'Chọn màn') + '</div>', 'panel dim');
    },
    win: function () {
      var last = levelIdx === LV.length - 1, st = save.stars[levelIdx] || 1;
      var fresh = !last ? LV[levelIdx + 1].units.filter(function (u) { return LV[levelIdx].units.indexOf(u) < 0 && LV[levelIdx + 1].units.length > LV[levelIdx].units.length; }) : [];
      fresh = fresh.filter(function (id, k, a) { return a.indexOf(id) === k; });
      var reward = fresh.length ? '<div class="reward"><b>Cây mới: ' + fresh.map(function (id) { return E.UNITS[id].name; }).join(' + ') + '</b>' +
        '<div class="row">' + fresh.map(pic).join('') + '</div><p>' + fresh.map(function (id) { return E.UNITS[id].info; }).join(' ') + '</p></div>' : '';
      show('<h3 class="win">' + (last ? 'Vườn đã bình yên!' : 'Giữ được vườn!') + '</h3><div class="stars">' +
        [1, 2, 3].map(function (n) { return '<span class="' + (n <= lastStars ? 'on' : '') + '" style="animation-delay:' + n * 0.25 + 's">★</span>'; }).join('') +
        '</div><p>3 sao: không phải gọi chó. 2 sao: gọi tối đa 2 chó.</p>' + reward +
        '<div class="row">' + btn('levels', 'Chọn màn') + btn('restart', 'Chơi lại') + (last ? '' : btn('next', 'Màn tiếp', 'class="go"')) + '</div>', 'panel dim');
    },
    lose: function () {
      var endless = game && game.level.endless;
      show('<h3 class="lose">' + (endless ? 'Trụ được ' + game.wave + ' đợt!' : 'Có con vào nhà mất rồi!') + '</h3>' +
        (endless ? '<p>Kỷ lục: ' + save.best + ' đợt</p>' : '') +
        '<div class="row">' + btn('levels', 'Chọn màn') + btn('restart', 'Thử lại', 'class="go"') + '</div>', 'panel dim');
    }
  };
  var lastStars = 0;
  function levelAt(i) { return i < 0 ? window.ENDLESS : LV[i]; }

  function pickLevel(i) {
    pages.plants = pages.enemies = 0; levelIdx = i; game = null;
    if (i >= 0) chapter = Math.floor(i / 8);
    var u = levelAt(i).units.filter(function (id, k, a) { return a.indexOf(id) === k; });
    var prev = i > 0 ? levelAt(i - 1) : null;
    var fresh = prev ? u.filter(function (id) { return prev.units.indexOf(id) < 0; }) : [];
    /* gợi ý: tối đa 3 cây mới trước, rồi tới cây thiết yếu, còn lại theo thứ tự ưu tiên */
    var rank = ['banana', 'nam', 'ot', 'mia', 'clock', 'bamboo', 'scare', 'thorn', 'durian', 'well', 'aloe', 'pepper', 'vine', 'lemon', 'cactus', 'whip', 'mine', 'trap', 'twin', 'triple', 'repeat', 'cattail'];
    var must = ['lamp', 'corn', 'lotus', 'coconut'];
    var pick = [], lv0 = levelAt(i), special = [];
    if (lv0.mod && lv0.mod.water) special.push('lily', 'kelp');
    if (lv0.mod && lv0.mod.mud) special.push('mangrove', 'reed');
    special.concat(fresh.slice(0, 3), must, u.slice().sort(function (a, b) { return rank.indexOf(a) - rank.indexOf(b); }))
      .forEach(function (id) { if (u.indexOf(id) >= 0 && pick.indexOf(id) < 0) pick.push(id); });
    deck = pick.slice(0, maxDeck());
    screens.deck();
  }
  function start() {
    var l = levelAt(levelIdx);
    var order = l.units.filter(function (id, k, a) { return a.indexOf(id) === k && deck.indexOf(id) >= 0; });
    var level = l;
    if (l.endless) { level = Object.assign({}, l, { waves: l.waves.slice() }); }
    var hp = levelIdx < 0 ? 1.1 : 1 + Math.floor(levelIdx / 8) * 0.015 + (levelIdx % 8) * 0.004;
    game = E.create(level, order, null, { hp: hp });
    CARD.w = game.level.mod && game.level.mod.belt || game.deck.length <= 7 ? 34 : Math.floor(250 / game.deck.length) - 2;
    sel = null; paused = false; speed = 1; parts = []; banner = null; shake = 0;
    hide();
    var t = game.level.theme;
    music(levelIdx >= 0 && levelIdx % 8 === 7 ? 'boss' : t === 'night' || t === 'rain' || t === 'swamp' ? 'night' : 'day');
  }

  ui.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    audio(); sfx('click');
    var a = b.dataset.act;
    if (a === 'page') {
      pages[b.dataset.list] += +b.dataset.step;
      if (b.dataset.list === 'guide') screens.book(); else screens.deck();
    } else if (a === 'pick') pickLevel(+b.dataset.i);
    else if (a === 'toggle') {
      var id = b.dataset.id, i = deck.indexOf(id);
      if (i >= 0) deck.splice(i, 1); else if (deck.length < maxDeck()) deck.push(id); else sfx('deny');
      screens.deck();
    } else if (a === 'start' || a === 'restart') start();
    else if (a === 'next') pickLevel(levelIdx + 1);
    else if (a === 'resume') { paused = false; hide(); }
    else if (a === 'back') screens.pause();
    else if (a === 'home') { if (!game || confirm('Thoát trận đang chơi và về trang chính?')) location.href = '../index.html'; }
    else if (a === 'chapter') { chapter = +b.dataset.c; screens.levels(); }
    else if (a === 'endless') pickLevel(-1);
    else if (a === 'music' || a === 'sfx') { save[a] = !save[a]; persist(); audio(); screens.settings(); }
    else if (a === 'fullscreen') { toggleFullscreen().then(function () { screens.settings(); }); }
    else if (a === 'reset') { if (confirm('Xóa toàn bộ tiến trình?')) { save.done = 0; save.stars = {}; save.best = 0; save.reset = Date.now(); chapter = 0; persist(); screens.settings(); } }
    else screens[a]();
    if (!game) music('menu');
  });

  /* ---------- toàn màn hình & xoay ngang mobile ---------- */
  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
  }
  function lockLandscape() {
    if (screen.orientation && screen.orientation.lock) {
      return screen.orientation.lock('landscape').catch(function () {});
    }
    return Promise.resolve();
  }
  function enterFullscreen() {
    if (isFullscreen()) return lockLandscape();
    var el = document.documentElement;
    var req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
    if (!req) return lockLandscape();
    try {
      var p = req.call(el);
      if (p && p.then) return p.then(lockLandscape).catch(function () {});
    } catch (e) {}
    return lockLandscape();
  }
  function exitFullscreen() {
    var ex = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
    if (!ex || !isFullscreen()) return Promise.resolve();
    try {
      var p = ex.call(document);
      if (p && p.then) return p.catch(function () {});
    } catch (e) {}
    return Promise.resolve();
  }
  function toggleFullscreen() {
    return isFullscreen() ? exitFullscreen() : enterFullscreen();
  }
  if (isMobile) {
    enterFullscreen();
    var onFirstMobileGesture = function () {
      enterFullscreen();
      if (isFullscreen()) {
        document.removeEventListener('pointerdown', onFirstMobileGesture, true);
        document.removeEventListener('touchstart', onFirstMobileGesture, true);
      }
    };
    document.addEventListener('pointerdown', onFirstMobileGesture, true);
    document.addEventListener('touchstart', onFirstMobileGesture, true);
  }

  /* ---------- điều khiển trong trận ---------- */
  function pos(ev) {
    var r = cv.getBoundingClientRect();
    if (needRotate) {
      return {
        x: (ev.clientY - r.top) / r.height * G.W,
        y: (r.right - ev.clientX) / r.width * G.H
      };
    }
    return { x: (ev.clientX - r.left) / r.width * G.W, y: (ev.clientY - r.top) / r.height * G.H };
  }
  function inRect(m, r) { return m.x >= r.x && m.x < r.x + r.w && m.y >= r.y && m.y < r.y + r.h; }
  function choose(id) {
    if (sel === id) { sel = null; return; }
    if (id !== 'shovel' && !(game.level.mod && game.level.mod.belt) && (game.dew < E.UNITS[id].cost || game.cd[id] > 0)) { sfx('deny'); return; }
    sel = id; sfx('click');
  }
  cv.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') hover = pos(e); });
  cv.addEventListener('pointerleave', function () { hover = null; });
  cv.addEventListener('pointerup', function (e) { if (e.pointerType === 'touch') hover = null; });
  cv.addEventListener('pointercancel', function () { hover = null; });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); sel = null; });
  cv.addEventListener('pointerdown', function (e) {
    if (!game || paused || (e.pointerType === 'mouse' && e.button !== 0)) return;
    audio();
    var m = pos(e);
    if (e.pointerType !== 'touch') hover = m;
    var dewRad = e.pointerType === 'touch' ? 22 : 15;
    for (var i = game.dews.length - 1; i >= 0; i--) {
      var d = game.dews[i];
      if (!d.got && Math.hypot(m.x - d.x, m.y - (d.y - 7)) < dewRad) { game.collect(d); return; }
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
    if (e.key === ' ' && e.target && e.target.closest && e.target.closest('button')) return;  // để nút đang focus tự xử lý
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
    var vw = window.visualViewport ? window.visualViewport.width : innerWidth;
    var vh = window.visualViewport ? window.visualViewport.height : innerHeight;
    needRotate = isMobile && vw < vh;
    var aw = needRotate ? vh : vw;
    var ah = needRotate ? vw : vh;
    var k = Math.min(aw / G.W, ah / G.H);
    stage.style.width = (G.W * k) + 'px';
    stage.style.height = (G.H * k) + 'px';
    stage.style.fontSize = (k * 7) + 'px';
    stage.style.transform = needRotate ? 'rotate(90deg)' : '';
  }
  addEventListener('resize', resize);
  addEventListener('orientationchange', resize);
  document.addEventListener('fullscreenchange', resize);
  document.addEventListener('webkitfullscreenchange', resize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
  resize();
  window.Account.onchange = paintWho;
  try { window.Account.start(save); } catch (e) { console.warn('account:', e && e.message); }

  /* ---------- vòng lặp ---------- */
  var last = performance.now(), acc = 0, endT = 0, STEP = 1 / 60;
  function advance(dt) {
    clock += dt;
    if (game && !paused) {
      if (game.status === 'play') {
        acc += dt * speed;
        while (acc >= STEP) { game.update(STEP); acc -= STEP; }
        endT = 0;
        /* kỷ lục Vô tận lưu ngay khi qua đợt mới, thoát giữa chừng cũng không mất */
        if (game.level.endless && game.wave > save.best) { save.best = game.wave; persist(); }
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
  chapter = Math.min(window.CHAPTERS.length - 1, Math.floor(save.done / 8));
  screens.title();
  requestAnimationFrame(frame);
})();


