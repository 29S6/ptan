/* Hoạt hình cho toàn bộ cây và quái.
   - Bắp, vạn thọ, rào tre, zombie nón lá / nồi đất: khớp rối từ assets/rig/*.png
   - Cây khác, quái bay, quái nước, trùm: 3 tư thế từ assets/art/*.png (assets/art.js)
   - Zombie đi bộ còn lại: khớp rối dùng chung + đồ mang theo
   Không đổi luật chơi: máu, sát thương, tốc độ do engine.js quyết định. */
(function () {
  var A = window.Art, META = window.ART2 || {}, IMG = {}, ART = {}, left = 4;
  /* mỗi bộ phận: [tấm, x, y, rộng, cao, khớpX, khớpY] theo tấm gốc 1254x1254 */
  var D = {
    zHead: ['zombie', 0, 0, 418, 418, 215, 310], zBite: ['zombie', 418, 836, 418, 418, 622, 1121],
    zHat: ['zombie', 418, 0, 418, 418, 630, 270], zHat2: ['zombie', 836, 836, 418, 418, 1040, 1110],
    zTorso: ['zombie', 836, 0, 418, 418, 1040, 345], zUpper: ['zombie', 0, 510, 418, 214, 213, 492],
    zFore: ['zombie', 418, 418, 418, 418, 626, 483], zThigh: ['zombie', 836, 418, 418, 330, 1037, 482],
    zShin: ['zombie', 0, 836, 418, 418, 240, 915],
    corn0: ['corn', 0, 0, 418, 700, 225, 642], corn1: ['corn', 418, 0, 418, 700, 630, 642], corn2: ['corn', 836, 0, 418, 700, 1040, 642],
    cArm: ['corn', 40, 780, 380, 300, 115, 970], cBack: ['corn', 500, 820, 300, 220, 585, 985], kernel: ['corn', 960, 890, 130, 110, 1025, 945],
    lamp0: ['lamp', 0, 100, 418, 540, 255, 608], lamp1: ['lamp', 418, 100, 418, 540, 665, 608], lamp2: ['lamp', 836, 100, 418, 540, 1075, 608],
    halo: ['lamp', 30, 730, 450, 370, 252, 985], lArms: ['lamp', 530, 830, 320, 220, 580, 930], orb: ['lamp', 950, 830, 210, 220, 1055, 938],
    bam0: ['bamboo', 40, 120, 400, 470, 230, 570], bam1: ['bamboo', 450, 120, 400, 470, 640, 570], bam2: ['bamboo', 840, 120, 390, 470, 1030, 570],
    pot0: ['bamboo', 60, 770, 360, 280, 230, 975], pot1: ['bamboo', 450, 770, 360, 280, 620, 975], pot2: ['bamboo', 850, 770, 360, 280, 1010, 975]
  };
  var ZS = 0.056, CS = 0.074, LS = 0.075, BS = 0.096;

  /* chiều cao trong game (pixel) */
  var PH = { banana: 42, lotus: 41, durian: 27, mia: 43, nam: 38, scare: 43, thorn: 44, clock: 40, coconut: 36, well: 44, aloe: 41, pepper: 42,
    vine: 42, lemon: 36, cactus: 44, whip: 44, mine: 26, ot: 42, trap: 44, twin: 40, repeat: 44, triple: 46, lily: 24, kelp: 38, cattail: 46,
    namsang: 32, domdom: 42, quynh: 44, trinhnu: 40, namtrang: 40, denlong: 40, mangrove: 46, reed: 44 };
  /* quái vẽ nguyên con: cao, độ nâng khỏi đất */
  var WH = { crow: [44, 4], wasp: [36, 8], denbay: [44, 4], thung: [36, -2], lan: [33, -4], catre: [40, -2],
    ratking: [56, 0], crowking: [50, 6], waspking: [50, 6], beetleking: [55, 0], snailking: [55, 0], crabking: [55, 0], moleking: [55, 0] };
  /* zombie đi bộ dùng khớp rối + đồ */
  var GEAR = { mouse: 1, potmouse: 1, snail: 1, hopper: 1, beetle: 1, crab: 1, mole: 1, bombug: 1, medic: 1, leech: 1 };
  var RIG3 = { corn: 1, lamp: 1, bamboo: 1 };

  function part(g, k, x, y, ang, s, dark) {
    if (k.charAt(0) === '@') { gear(g, k.slice(1), x, y, s, ang); return; }
    var d = D[k], im = IMG[d[0]], r = im.width / 1254;
    g.save(); g.translate(x, y); if (ang) g.rotate(ang); if (s !== 1) g.scale(s, s);
    if (dark && 'filter' in g) g.filter = 'brightness(0.68)';
    g.drawImage(im, d[1] * r, d[2] * r, d[3] * r, d[4] * r, d[1] - d[5], d[2] - d[6], d[3], d[4]);
    g.restore();
  }
  /* đồ mang theo: vẽ tâm tại (x,y), cao h (đơn vị tấm gốc) */
  function gear(g, name, x, y, h, ang) {
    var im = ART[name] && ART[name][0]; if (!im) return;
    var m = META[name][0], w = h * m.w / m.h;
    g.save(); g.translate(x, y); if (ang) g.rotate(ang); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
  }
  function joint(p, a, dx, dy) { return { x: p.x + dx * Math.cos(a) - dy * Math.sin(a), y: p.y + dx * Math.sin(a) + dy * Math.cos(a) }; }
  function smooth(g) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; }

  /* ---------- 3 cây khớp rối ---------- */
  function cornRig(g, t, act, shoot, hurt) {
    var wind = act > 0 && act < 0.4 ? 1 - act / 0.4 : 0, fire = shoot > 0 ? shoot / 0.25 : 0;
    var face = hurt ? 'corn2' : wind > 0.2 ? 'corn1' : 'corn0';
    var lean = Math.sin(t * 2.2) * 0.04 - wind * 0.17 + fire * 0.22;
    var sh = joint({ x: 0, y: 0 }, lean, 15, -145), back = joint({ x: 0, y: 0 }, lean, -75, -205);
    var armA = -wind * 0.06 + fire * 0.14, pull = wind * 95 - fire * 35;
    var pouch = { x: back.x + 100 - pull, y: back.y - 10 };
    var t1 = joint(sh, armA, 157, -142), t2 = joint(sh, armA, 235, -142);
    part(g, face, 0, 0, lean, 1);
    g.strokeStyle = '#b8342a'; g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath(); g.moveTo(t1.x, t1.y); g.lineTo(pouch.x + Math.sin(t * 60) * fire * 14, pouch.y); g.lineTo(t2.x, t2.y); g.stroke();
    part(g, 'cBack', pouch.x - 100, pouch.y + 10, 0, 1);
    if (wind > 0) part(g, 'kernel', pouch.x + 8, pouch.y, 0, 1);
    part(g, 'cArm', sh.x, sh.y, armA, 1);
  }
  function lampRig(g, t, act, shoot, hurt) {
    var making = act > 0 && act < 1.2 ? 1 - act / 1.2 : 0, done = shoot > 0 ? shoot / 0.5 : 0;
    var sway = Math.sin(t * 2) * 0.045, head = joint({ x: 0, y: 0 }, sway, -18, -350), glow = Math.max(making, done);
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = 'rgba(255,190,60,' + (0.07 + glow * 0.22) + ')';
    g.beginPath(); g.arc(head.x, head.y - 30, 250 + Math.sin(t * 5) * 12, 0, 7); g.fill();
    g.globalCompositeOperation = 'source-over';
    part(g, 'halo', head.x, head.y, sway * 1.6 + Math.sin(t * 2 - 1) * 0.03, 1 + glow * 0.07);
    part(g, hurt ? 'lamp2' : glow > 0.15 ? 'lamp1' : 'lamp0', 0, 0, sway, 1);
    var arm = joint({ x: 0, y: 0 }, sway, 0, -225), a = -glow * 0.3 + Math.sin(t * 2 + 1) * 0.03;
    part(g, 'lArms', arm.x, arm.y, a, 1);
    if (making > 0) { var p = joint(arm, a, 215, -75); var d = 220 * (0.35 + making * 0.75); g.drawImage(IMG.sun, p.x - d / 2, p.y - d / 2, d, d); }
  }
  function bambooRig(g, t, stage, hit) {
    g.save();
    g.rotate(Math.sin(t * 1.3) * 0.012 + (hit ? Math.sin(t * 45) * 0.04 : 0));
    g.scale(1, 1 + Math.sin(t * 2.6) * 0.012);
    part(g, 'bam' + stage, 0, 0, 0, 1);
    g.restore();
  }

  /* ---------- ảnh 3 tư thế: đặt theo chân (giữa đáy) ---------- */
  function sprite(g, id, f, k, x, y, sx, sy, rot) {
    var im = ART[id] && ART[id][f], m = META[id] && META[id][f]; if (!im) return;
    g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(k * (sx || 1), k * (sy || 1));
    g.drawImage(im, -m.ax, -m.h);
    g.restore();
  }
  function posePlant(g, id, u, ghost, v) {
    var k = PH[id] / META[id][0].h, t = v.t, f = 0, sx = 1, sy = 1, rot = 0, dx = 0, dy = 0;
    var shoot = ghost ? 0 : u.shoot, act = ghost ? 5 : u.act, hp = ghost ? 1 : u.hp / u.max;
    var wind = act > 0 && act < 0.45 ? 1 - act / 0.45 : 0, fire = shoot > 0 ? Math.sin(Math.min(1, shoot / 0.3) * Math.PI) : 0;
    /* đứng chờ: thở và lắc theo gió */
    sy += Math.sin(t * 2.8) * 0.035; sx -= Math.sin(t * 2.8) * 0.022; rot = Math.sin(t * 1.6) * 0.035;
    /* lấy đà: chùng người, ngả ra sau; ra đòn: bật vươn tới trước */
    if (wind > 0) { var w = wind * wind * (3 - 2 * wind); rot -= w * 0.22; sy -= w * 0.15; sx += w * 0.13; dx -= w * 4; }
    if (wind > 0.3 || shoot > 0) f = 1;
    if (shoot > 0) { rot += fire * 0.22; dx += fire * 6; sx += fire * 0.17; sy -= fire * 0.1; }
    if (!ghost && f === 0 && (u.flash > 0 || hp < 0.4)) f = 2;
    if (!ghost && u.flash > 0) rot += Math.sin(t * 45) * 0.06;
    if (id === 'mine') { f = ghost || u.t >= 10 ? 1 : 0; rot = 0; if (!ghost && u.t >= 10 && u.t < 10.35) sy *= 0.6 + (u.t - 10) * 1.1; }
    if (id === 'trap') { if (!ghost && u.chew > 0) { f = 2; sy += Math.sin(t * 9) * 0.1; sx -= Math.sin(t * 9) * 0.08; } if (!ghost && shoot > 0) { f = 1; dx += fire * 14; sx += fire * 0.2; } }
    var fuse = { ot: 0.8, coconut: 0.9, quynh: 1.2 }[id], heat = 0;
    if (fuse) {
      /* cây nổ: phình dần, rung, nhấp nháy rực */
      var c = ghost ? 0 : Math.min(1, u.t / fuse); f = c > 0.3 ? 1 : 0; heat = c;
      sx = 1 + c * c * 0.55 + Math.sin(t * 40) * 0.05 * c; sy = 1 + c * c * 0.45 - Math.sin(t * 40) * 0.05 * c; dx = Math.sin(t * 70) * 3 * c; rot = Math.sin(t * 55) * 0.07 * c;
    }
    /* vừa trồng xuống: nảy lên */
    if (!ghost && u.t < 0.35 && !fuse) { var b = Math.sin(u.t / 0.35 * Math.PI * 2) * (1 - u.t / 0.35); sy *= 1 + b * 0.35; sx *= 1 - b * 0.25; }
    if (id === 'banana' && !ghost && u.out) f = 1;
    if (id === 'aloe' && shoot > 0) f = 1;
    if (id === 'durian') { rot = 0; sy += fire * 0.4; }
    if (id === 'lily' || id === 'kelp' || id === 'cattail') dy = Math.sin(t * 2) * 1.2;
    var base = id === 'lily' ? 6 : 3;
    sprite(g, id, f, k, v.x + dx, v.y + base + dy, v.sx * sx, v.sy * sy, rot);
    if (heat > 0.2 && Math.sin(u.t * (18 + heat * 40)) > 0) {
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = heat * 0.6;
      sprite(g, id, f, k, v.x + dx, v.y + base + dy, v.sx * sx, v.sy * sy, rot);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    if (id === 'kelp' || id === 'cattail') { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.beginPath(); g.ellipse(v.x, v.y + 4, 14 + Math.sin(t * 3), 3.5, 0, 0, 7); g.stroke(); }
  }

  function unit(g, u, ghost, fl, v) {
    g.save(); smooth(g);
    if (fl && 'filter' in g) g.filter = 'brightness(1.8)';
    if (RIG3[u.id]) {
      var hp = ghost ? 1 : u.hp / u.max, s = u.id === 'corn' ? CS : u.id === 'lamp' ? LS : BS;
      var act = ghost ? 5 : u.act, shoot = ghost ? 0 : u.shoot, hurt = !ghost && (u.id === 'bamboo' ? u.flash > 0 : u.flash > 0 || hp < 0.4);
      g.translate(v.x, v.y + 3); g.scale(v.sx * s, v.sy * s);
      if (u.id === 'corn') cornRig(g, v.t, act, shoot, hurt);
      else if (u.id === 'lamp') lampRig(g, v.t, act, shoot, hurt);
      else bambooRig(g, v.t, hp > 0.66 ? 0 : hp > 0.33 ? 1 : 2, hurt);
    } else posePlant(g, u.id, u, ghost, v);
    g.restore();
  }

  /* ---------- zombie khớp rối ---------- */
  var TH = 165, SH = 200, STILT = 190;
  function leg(a, b) { var knee = joint({ x: 0, y: 0 }, a, 0, TH); return { knee: knee, foot: joint(knee, b, 0, SH) }; }
  /* vẽ tại gốc = mặt đất */
  function body(g, z) {
    var t = z.t, walk = !z.eating, ph = t * (z.kind === 'hopper' ? 3 : 2.3), A0, B0, lean, headA, aF, fF, aB, fB, chomp = Math.sin(t * 9);
    var amp = z.kind === 'hopper' ? 0.5 : 0.42;
    function swing(o) { var s = Math.sin(ph + o), lift = Math.max(0, Math.cos(ph + o)); return [amp * s, amp * s - 0.08 - 0.75 * lift]; }
    if (walk) {
      A0 = swing(0); B0 = swing(Math.PI); lean = -0.08 - 0.04 * Math.sin(ph * 2); headA = 0.07 * Math.sin(ph - 0.7);
      aF = 1.15 + 0.12 * Math.sin(ph + 2.6); fF = aF + 0.28 + 0.1 * Math.sin(ph * 2); aB = 0.95 + 0.14 * Math.sin(ph); fB = aB + 0.35;
    } else {
      A0 = [0.34, 0.2]; B0 = [-0.3, -0.42]; lean = -0.2 - 0.09 * chomp; headA = -0.1 - 0.14 * chomp;
      aF = 1.35 + 0.22 * chomp; fF = aF + 0.35 - 0.2 * chomp; aB = 1.15 - 0.18 * chomp; fB = aB + 0.5;
    }
    var hip = { x: 0, y: 0 }, la = leg(A0[0], A0[1]), lb = leg(B0[0], B0[1]), stilt = z.kind === 'hopper' ? STILT : 0;
    var low = Math.max(la.foot.y, lb.foot.y), lift = -(low + 55 + stilt);
    var sh = joint(hip, lean, -5, -175), neck = joint(hip, lean, -70, -250), back = { x: sh.x + 40, y: sh.y };
    var hr = lean + headA, top = joint(neck, hr, 2, -162), head = !walk && chomp > 0 ? 'zBite' : 'zHead';
    function arm(at, a, f, dark) {
      var el = joint(at, a, 8, 205 * 0.72);
      part(g, 'zFore', el.x, el.y, f, 0.72, dark); part(g, 'zUpper', at.x, at.y, a, 0.72, dark);
    }
    function legs(l, ab, dark) {
      part(g, 'zShin', l.knee.x, l.knee.y, ab[1], 0.75, dark); part(g, 'zThigh', 0, 0, ab[0], 0.62, dark);
      if (stilt) gear(g, 'g_stilt', l.foot.x + 10, l.foot.y + stilt / 2 + 20, stilt + 110, 0);
    }
    g.save(); g.translate(0, lift);
    var onBack = { snail: ['g_shell', 330], bombug: ['g_firework', 340], medic: ['g_herb', 310] }[z.kind];
    if (!z.lostB) arm(back, aB, fB, true);
    legs(lb, B0, true); legs(la, A0, false);
    if (onBack) { var bp = joint(hip, lean, 110, -165); gear(g, onBack[0], bp.x, bp.y, onBack[1], lean); }
    part(g, 'zTorso', 0, 0, lean, 0.85);
    if (z.kind === 'crab') { var cp = joint(hip, lean, -10, -110); gear(g, 'g_crabarmor', cp.x, cp.y, 250, lean); }
    if (!z.noHead) {
      part(g, head, neck.x, neck.y, hr, 0.92);
      if (z.gear === 'hat') part(g, z.gearStage ? 'zHat2' : 'zHat', top.x, top.y, hr - 0.05, 0.86);
      if (z.gear === 'pot') { var p = joint(neck, hr, 0, -150); part(g, 'pot' + z.gearStage, p.x, p.y, hr, 0.95); }
      if (z.gear === 'crabhat') { var c = joint(neck, hr, 0, -205); gear(g, 'g_crabhat', c.x, c.y, 200, hr); }
    }
    if (!z.lostF) arm(sh, aF, fF, false);
    if (z.kind === 'leech') { var lp = joint(hip, lean, -150, -110); gear(g, 'g_leech', lp.x, lp.y, 250, Math.sin(t * 3) * 0.08); }
    if (z.shield) { var tp = joint(hip, lean, -175, -120); gear(g, 'g_tray', tp.x, tp.y, 430, lean * 0.5 + (walk ? 0 : chomp * 0.05)); }
    g.restore();
    return { armF: { x: sh.x, y: sh.y + lift }, armB: { x: back.x, y: back.y + lift }, head: { x: neck.x, y: neck.y + lift },
      gear: { x: top.x, y: top.y + lift }, shield: { x: -170, y: -120 + lift }, aF: aF, fF: fF, aB: aB, fB: fB, hr: hr };
  }

  /* máu -> bộ dạng. Nón/mũ chỉ để trang trí; nồi đất là giáp của zombie nồi. */
  function look(p) {
    var bodyMax = p.type === 'potmouse' ? p.max / 3 : p.max, ratio = Math.min(1, p.hp / bodyMax);
    var z = { kind: p.type, gear: null, gearStage: 0, lostF: ratio <= 0.5, lostB: ratio <= 0.25, shield: p.type === 'beetle' && ratio > 0.35 };
    if (p.type === 'potmouse') {
      var armor = (p.hp - bodyMax) / (p.max - bodyMax);
      if (armor > 0) { z.gear = 'pot'; z.gearStage = armor > 0.66 ? 0 : armor > 0.33 ? 1 : 2; }
    } else if (p.type === 'crab') { if (ratio > 0.5) z.gear = 'crabhat'; }
    else if (ratio > 0.65 && (p.type === 'mouse' || p.type === 'medic' || p.type === 'mole')) { z.gear = 'hat'; z.gearStage = ratio > 0.8 ? 0 : 1; }
    return z;
  }

  /* bóng cháy đen: vẽ quái ra khung tạm rồi tô than lên đúng hình */
  var soot = document.createElement('canvas'); soot.width = 640; soot.height = 560;
  function charred(g, x, y, draw) {
    var s = soot.getContext('2d');
    s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, 640, 560); s.globalCompositeOperation = 'source-over';
    s.setTransform(4, 0, 0, 4, 320, 520); smooth(s); draw(s);
    s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-atop';
    s.fillStyle = 'rgba(14,9,7,.92)'; s.fillRect(0, 0, 640, 560);
    g.drawImage(soot, x - 80, y - 130, 160, 140);
  }
  /* vẽ con quái tại gốc (0,0) = chân, dùng cho xác cháy */
  function standing(s, c) {
    if (GEAR[c.type]) { s.scale(ZS, ZS); body(s, { kind: c.type, t: c.t, eating: false, gear: null, lostF: false, lostB: false }); }
    else sprite(s, c.type, 2, WH[c.type][0] / META[c.type][0].h, 0, -WH[c.type][1], 1, 1, 0);
  }
  var owner = null, live = [], debris = [], corpses = [];
  function sync(game) { if (game !== owner) { owner = game; live = []; debris = []; corpses = []; } }
  function drop(p, at, list, vx, vy, spin) {
    debris.push({ row: p.row, floor: p.y + 1, x: p.x + at.x * ZS, y: p.y + 3 + at.y * ZS, list: list, vx: vx, vy: vy, a: 0, va: spin, hop: 1, age: 0 });
  }
  function dropArm(p, at, a, f, front) {
    var el = joint({ x: 0, y: 0 }, a, 8, 205 * 0.72);
    drop(p, at, [['zFore', el.x, el.y, f, 0.72], ['zUpper', 0, 0, a, 0.72]], front ? -8 : 14, -30, front ? -5 : 4);
  }
  function compare(p, now) {
    var was = p._rig, k = p._pose;
    if (was && k) {
      if (was.gear && !now.gear) drop(p, k.gear, [was.gear === 'crabhat' ? ['@g_crabhat', 0, 0, 0, 200] : [was.gear === 'pot' ? 'pot2' : 'zHat2', 0, 0, 0, 0.9]], 26, -70, 5);
      if (was.shield && !now.shield) drop(p, k.shield, [['@g_tray', 0, 0, 0, 430]], -14, -40, -4);
      if (!was.lostF && now.lostF) dropArm(p, k.armF, k.aF, k.fF, true);
      if (!was.lostB && now.lostB) dropArm(p, k.armB, k.aB, k.fB, false);
    }
    p._rig = now;
  }

  function whole(g, p, hide) {
    var h = WH[p.type], id = p.type, k = h[0] / META[id][0].h, t = p.t, fly = !!window.Engine.PESTS[id].fly && !p.grounded;
    var f = p.eating ? 1 : Math.floor(t * (fly ? 6 : 2.5)) % 2, rot = 0, dx = 0, sy = 1;
    var lift = p.grounded ? -2 * Math.min(1, (p.fallT || 0) / 0.4) : h[1];
    if (fly) lift += Math.sin(t * 3.5) * 3;
    if (p.eating) { var l = Math.abs(Math.sin(t * 9)); dx = -l * 4; rot = -l * 0.1; }
    else if (!fly) { rot = Math.sin(t * 3.4) * 0.035; sy = 1 + Math.abs(Math.sin(t * 3.4)) * 0.025; }
    if (p.hp < p.max * 0.25 || (p.flash > 0 && Math.sin(t * 40) > 0)) f = 2;
    var jump = p.jump > 0 ? Math.sin((1 - p.jump / 0.6) * Math.PI) * 24 : 0;
    var under = id === 'lan' && !p.eating;
    if (under) g.globalAlpha = 0.6;
    sprite(g, id, f, k, p.x + dx, p.y + 3 - lift - jump, 1, sy, rot);
    g.globalAlpha = 1;
  }
  function pest(g, p, clock, paused, game) {
    if (game) sync(game);
    var tracked = game && p.id !== undefined;
    g.save(); smooth(g);
    if (p.burn > 0 && !p.under) {
      /* trùm chịu nổi vụ nổ: đen thui một lúc rồi đỡ */
      var keep = p.flash; p.flash = 0;
      charred(g, p.x, p.y + 3, function (s) { standing(s, p); });
      p.flash = keep; g.restore(); if (tracked && live.indexOf(p) < 0) live.push(p); return;
    }
    if (p.under) { var m = META.g_mound[0]; sprite(g, 'g_mound', 0, 20 / m.h * (WH[p.type] ? 1.6 : 1), p.x, p.y + 5 + Math.sin(p.t * 14), 1, 1, 0); g.restore(); return; }
    g.fillStyle = 'rgba(20,30,20,.28)'; g.beginPath(); g.ellipse(p.x, p.y + 3, WH[p.type] ? 18 : 12, 3, 0, 0, 7); g.fill();
    if (p.flash > 0 && 'filter' in g) g.filter = 'brightness(1.9)';
    if (GEAR[p.type]) {
      var z = look(p);
      if (tracked && !paused) compare(p, z);
      z.t = p.t; z.eating = p.eating;
      var jump = p.jump > 0 ? Math.sin((1 - p.jump / 0.6) * Math.PI) * 24 : 0;
      g.translate(p.x, p.y + 3 - jump); g.scale(ZS, ZS);
      p._pose = body(g, z);
    } else whole(g, p);
    g.restore();
    if (tracked && live.indexOf(p) < 0) live.push(p);
  }
  /* gọi một lần mỗi khung hình: con nào vừa chết thì rụng đầu (khớp rối) hoặc đổ xác */
  function tick(game, dt) {
    sync(game);
    live = live.filter(function (p) {
      if (p.burn > 0 && !p.dead) p.burn -= dt;
      if (!p.dead) return game.pests.indexOf(p) >= 0;
      var c = { row: p.row, x: p.x, y: p.y, t: p.t, age: 0, type: p.type };
      if (p.burn > 0) { c.burnt = true; corpses.push(c); return false; }
      if (GEAR[p.type]) {
        var k = p._pose, z = look(p); if (!k) return false;
        z.lostF = z.lostB = true; z.gear = null; z.shield = false; compare(p, z);
        drop(p, k.head, [['zHead', 0, 0, k.hr, 0.92]], 14, -55, 5);
      }
      corpses.push(c);
      return false;
    });
    debris.forEach(function (d) {
      d.age += dt;
      if (d.hop >= 0) {
        d.vy += 230 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.a += d.va * dt;
        if (d.y > d.floor) { d.y = d.floor; if (d.hop > 0) { d.hop = 0; d.vy *= -0.3; d.vx *= 0.5; d.va *= 0.4; } else d.hop = -1; }
      }
    });
    corpses.forEach(function (c) { c.age += dt; });
    debris = debris.filter(function (d) { return d.age < 2.2; });
    corpses = corpses.filter(function (c) { return c.age < (c.burnt ? 2.4 : 1.9); });
  }
  /* đứng đen xì, bốc khói, rồi vụn thành đống tro */
  function ash(g, c) {
    var crumble = Math.max(0, Math.min(1, (c.age - 1) / 0.65)), fade = c.age > 2 ? Math.max(0, 2.4 - c.age) / 0.4 : 1;
    g.save(); smooth(g); g.globalAlpha = fade;
    if (crumble > 0) { g.fillStyle = '#241c18'; g.beginPath(); g.ellipse(c.x, c.y + 3, 13 * crumble, 4.5 * crumble, 0, Math.PI, 0); g.fill(); }
    if (crumble < 1) {
      var shake = c.age < 1 ? Math.sin(c.age * 50) * Math.max(0, 0.5 - c.age) * 3 : 0;
      g.globalAlpha = fade * (1 - crumble * 0.4);
      /* rã từ đỉnh đầu xuống: chỉ giữ phần dưới, mép răng cưa */
      var tall = (WH[c.type] ? WH[c.type][0] + WH[c.type][1] : 62) * (1 - crumble), edge = c.y + 3 - tall;
      if (crumble > 0) {
        g.beginPath(); g.moveTo(c.x - 80, c.y + 9);
        for (var k = 0; k <= 16; k++) g.lineTo(c.x - 80 + k * 10, edge + (k % 2) * 5);
        g.lineTo(c.x + 80, c.y + 9); g.closePath(); g.clip();
      }
      g.translate(c.x + shake, c.y + 3);
      charred(g, 0, 0, function (s) { standing(s, c); });
    }
    g.restore();
    g.save(); g.globalAlpha = fade;
    for (var i = 0; i < 7; i++) {
      var q = (c.age * 0.9 + i * 0.37) % 1, px = c.x + Math.sin(i * 2.3 + c.age * 3) * 9, py = c.y - 6 - q * 34 - (i % 3) * 5 * (1 - crumble);
      if (i < 4) { g.fillStyle = 'rgba(80,72,70,' + (0.45 * (1 - q)) + ')'; g.beginPath(); g.arc(px, py, 2 + q * 4, 0, 7); g.fill(); }
      else { g.fillStyle = q < 0.5 ? '#ffb030' : '#e8501e'; g.fillRect(px, py, 1.4, 1.4); }
    }
    g.restore();
  }
  function ground(g, row) {
    corpses.forEach(function (c) {
      if (c.row !== row) return;
      if (c.burnt) { ash(g, c); return; }
      var f = Math.max(0, Math.min(1, (c.age - 0.45) / 0.55));
      g.save(); smooth(g);
      g.globalAlpha = c.age > 1.4 ? Math.max(0, 1.9 - c.age) / 0.5 : 1;
      if (GEAR[c.type]) {
        g.translate(c.x, c.y + 3); g.scale(ZS, ZS); g.rotate(f * f * 1.5);
        body(g, { kind: c.type, t: c.t, eating: false, gear: null, lostF: true, lostB: true, noHead: true });
      } else sprite(g, c.type, 2, WH[c.type][0] / META[c.type][0].h, c.x, c.y + 3 - WH[c.type][1] * (1 - f), 1, 1 - f * 0.3, f * f * 1.2);
      g.restore();
    });
    debris.forEach(function (d) {
      if (d.row !== row) return;
      g.save(); smooth(g);
      g.globalAlpha = d.age > 1.7 ? Math.max(0, 2.2 - d.age) / 0.5 : 1;
      g.translate(d.x, d.y); g.rotate(d.a); g.scale(ZS, ZS);
      d.list.forEach(function (q) { part(g, q[0], q[1], q[2], q[3], q[4]); });
      g.restore();
    });
  }

  /* ---------- ảnh tĩnh cho thẻ cây, bách khoa, đạn, giọt nắng ---------- */
  function still(w, h, inGame, draw) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'); smooth(g); draw(g); c.hs = h / inGame; return c;
  }
  /* mặt cây cho thẻ: [tâmX, tâmY, cạnh] theo tỉ lệ ảnh chân dung (cạnh tính theo chiều cao) */
  var FACE = { lamp: [.45, .33, .6], corn: [.45, .34, .58], bamboo: [.49, .48, .74], lotus: [.5, .29, .56], banana: [.53, .31, .56], durian: [.69, .6, .76],
    coconut: [.5, .52, .84], mia: [.43, .33, .57], nam: [.5, .31, .64], ot: [.54, .34, .6], scare: [.5, .26, .55], thorn: [.5, .46, .74],
    clock: [.48, .28, .58], well: [.54, .52, .84], aloe: [.52, .3, .6], pepper: [.54, .32, .56], vine: [.42, .33, .56], lemon: [.52, .36, .68],
    cactus: [.5, .34, .68], whip: [.42, .3, .58], mine: [.5, .62, .76], trap: [.53, .4, .7], twin: [.5, .4, .9], repeat: [.5, .31, .6],
    triple: [.5, .46, .84], namsang: [.54, .32, .64], domdom: [.56, .33, .6], quynh: [.55, .3, .6], trinhnu: [.55, .47, .72], namtrang: [.56, .3, .6],
    denlong: [.52, .33, .62], lily: [.58, .6, .8], kelp: [.5, .36, .66], cattail: [.55, .3, .6], mangrove: [.5, .42, .76], reed: [.54, .36, .56] };
  function faceOf(id, src) {
    var f = FACE[id], side = f[2] * src.height;
    return still(150, 150, 30, function (g) { g.drawImage(src, f[0] * src.width - side / 2, f[1] * src.height - side / 2, side, side, 0, 0, 150, 150); });
  }
  /* thẻ "Sẽ kéo tới": cả con quái, bỏ viền trống cho hình to nhất có thể */
  function foeOf(src) {
    var w = src.width, h = src.height, x0 = 0, y0 = 0, x1 = w - 1, y1 = h - 1;
    try {
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var cg = c.getContext('2d'); cg.drawImage(src, 0, 0);
      var d = cg.getImageData(0, 0, w, h).data, l = w, t = h, r = -1, b = -1;
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) {
        if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y;
      }
      if (r >= 0) { x0 = l; y0 = t; x1 = r; y1 = b; }
    } catch (e) {}   // mở bằng file:// thì không đọc được điểm ảnh: giữ nguyên khung
    var sw = x1 - x0 + 1, sh = y1 - y0 + 1, k = 200 / Math.max(sw, sh);
    return still(200, 200, 30, function (g) { g.drawImage(src, x0, y0, sw, sh, (200 - sw * k) / 2, 200 - sh * k, sw * k, sh * k); });
  }
  function portraits() {
    var p = {
      corn: still(520, 620, 46, function (g) { g.translate(230, 605); cornRig(g, 0, 5, 0, false); }),
      lamp: still(540, 640, 48, function (g) { g.translate(270, 625); lampRig(g, 0, 5, 0, false); }),
      bamboo: still(400, 470, 45, function (g) { g.translate(190, 450); bambooRig(g, 0, 0, false); })
    };
    Object.keys(GEAR).forEach(function (id) {
      p[id] = still(700, 1050, 56, function (g) { g.translate(380, 1030); var z = look({ type: id, hp: 100, max: 100 }); if (id === 'potmouse') { z.gear = 'pot'; z.gearStage = 0; } z.t = 0; body(g, z); });
    });
    Object.keys(PH).concat(Object.keys(WH)).forEach(function (id) {
      var m = META[id]; if (!m) return;
      var f = id === 'mine' ? 1 : 0;
      p[id] = still(m[f].w, m[f].h, PH[id] || WH[id][0], function (g) { g.drawImage(ART[id][f], 0, 0); });
    });
    Object.keys(p).forEach(function (id) { A.hd[id] = A[id] = p[id]; });
    Object.keys(FACE).forEach(function (id) { if (p[id]) A.hd['face_' + id] = A['face_' + id] = faceOf(id, p[id]); });
    Object.keys(GEAR).concat(Object.keys(PH), Object.keys(WH)).forEach(function (id) { if (p[id] && window.Engine.PESTS[id]) A.hd['foe_' + id] = A['foe_' + id] = foeOf(p[id]); });
    A.bamboo = [p.bamboo, p.bamboo, p.bamboo];
    A.kernel = still(100, 80, 6, function (g) { part(g, 'kernel', 50, 40, 0, 1); });
    A.dew = still(256, 250, 24, function (g) { g.drawImage(IMG.sun, 0, 0); });
  }

  /* nạp ảnh */
  var pending = 0;
  function done() { if (--pending === 0) { left = 0; portraits(); window.dispatchEvent(new Event('rig-ready')); } }
  function load(src, set) { pending++; var im = new Image(); im.onload = function () { set(im); done(); }; im.onerror = function () { console.error('thiếu ảnh ' + src); done(); }; im.src = src; }
  load('assets/ui/sun.png', function (im) { IMG.sun = im; });
  ['zombie', 'corn', 'lamp', 'bamboo'].forEach(function (n) { load('assets/rig/' + n + '.png', function (im) { IMG[n] = im; }); });
  Object.keys(META).forEach(function (id) {
    ART[id] = [];
    META[id].forEach(function (m, f) { load('assets/art/' + id + '_' + f + '.png', function (im) { ART[id][f] = im; }); });
  });
  window.Rig = {
    has: function (id) { return left === 0 && !!(RIG3[id] || GEAR[id] || (PH[id] && META[id]) || (WH[id] && META[id])); },
    unit: unit, pest: pest, tick: tick, ground: ground
  };
})();
