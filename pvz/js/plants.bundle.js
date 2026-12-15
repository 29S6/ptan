(() => {
  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oBalloon.js
  var oBalloon = InheritO(CPlants, {
    EName: "oBalloon",
    CName: "Balloonatic",
    width: 65,
    height: 73,
    beAttackedPointR: 45,
    SunNum: "+150",
    coolTime: "Wave",
    HP: 1,
    AlmanacGif: 1,
    PicArr: ["images/Card/Plants/BalloonGoober.png", "images/Zombies/Balloon/0.png", "images/Zombies/Balloon/popped.png"],
    Tooltip: "Drops sun when popped",
    Produce: '<font color="#28325A">Balloonatics have a chance to spawn every wave. Popping them produces 150 sun</font>.</font><br><p>Toughness: <font color="CC241D">low</font></p> ">:3" says the Balloonatic. ">:3" says the Balloonatic, again.',
    Birth(_1, _2, row, _4) {
      let balloonId = Math.floor(1 + Math.random() * 1e3);
      let endMode = "endOfAnimation";
      function getAnimatedPosition(element) {
        const computedStyle = getComputedStyle(element);
        const left = parseFloat(computedStyle.left);
        const top = parseFloat(computedStyle.top);
        return { left, top };
      }
      if (!oBalloon.StyleSheet) {
        let dynamicStyle = document.createElement("style");
        document.head.appendChild(dynamicStyle);
        oBalloon.StyleSheet = dynamicStyle.sheet;
      }
      function getRandomY() {
        if (row) {
          return GetY(row - 2) + 45;
        }
        return GetY(-1 + Math.floor(Math.random() * oS.R)) + 45;
      }
      let randomY = getRandomY();
      const toTicks = (ms) => Math.round(ms / oSym.TimeStep);
      oBalloon.StyleSheet.insertRule(`@keyframes moveLeft${balloonId} { from { left: 910px; } to { left: -75px; } }`, oBalloon.StyleSheet.cssRules.length);
      oBalloon.StyleSheet.insertRule(
        `@keyframes bobbing${balloonId} { 0%, 100% { top: ${randomY}px; } 50% { top: ${randomY + 10}px; } }`,
        oBalloon.StyleSheet.cssRules.length
      );
      let image = document.createElement("div");
      image.style = `
            background-image: url(images/Zombies/Balloon/balloonidle.png);
            position: absolute;
            display: block;
            left: 875px;
            top: ${randomY}px;
            z-index: 99;
            width: 154px;
            height: 181px;
            scale: 0.6038961039;
            cursor: url(images/interface/Pointer.cur),pointer;
            animation:
                spritesheetIdle 1s steps(30) infinite,
                moveLeft${balloonId} 13s linear,
                bobbing${balloonId} 2s ease-in-out infinite;
        `;
      EDPZ.appendChild(image);
      image.getAnimations().forEach((a) => a.playbackRate = oSym.NowStep);
      image.onclick = function() {
        image.onclick = null;
        image.style = `
                background-image: url(images/Zombies/Balloon/popped.png);
                position: absolute;
                display: block;
                left: ${getAnimatedPosition(image).left}px;
                top: ${randomY}px;
                z-index: 99;
                width: 154px;
                height: 181px;
                scale: 0.6038961039;
                pointer-events: none;
                animation: spritesheetPop 1s 1 normal forwards steps(21);
            `;
        image.getAnimations().forEach((a) => a.playbackRate = oSym.NowStep);
        image.addEventListener("animationend", () => {
          if (endMode === "endOfAnimation") {
            image.style = `
                        background-image: url(images/Zombies/Balloon/popped.png);
                        background-position-x: -3080px;
                        position: absolute;
                        display: block;
                        left: ${getAnimatedPosition(image).left}px;
                        top: ${randomY}px;
                        z-index: 99;
                        width: 154px;
                        height: 181px;
                        scale: 0.6038961039;
                        pointer-events: none;
                    `;
            endMode = "remove";
          } else {
            image.parentNode.removeChild(image);
          }
        });
        oSym.addTask(toTicks(300), () => {
          PlaySound2("balloon_pop");
          oSym.addTask(toTicks(150), () => {
            if ($("dSunNum").style.visibility === "") {
              AppearSun(getAnimatedPosition(image).left + 40, randomY + 60, 125, false);
            }
          });
          oSym.addTask(toTicks(2500), () => {
            SetStyle(image, {
              transition: "opacity 0.2s ease",
              opacity: 0
            });
            oSym.addTask(toTicks(400), () => {
              image.parentNode.removeChild(image);
            });
          });
        });
      };
      PlaySound2("ballooninflate");
    },
    InitTrigger() {
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oChomper.js
  var oChomper = InheritO(CPlants, {
    EName: "oChomper",
    CName: "Chomper",
    width: 130,
    height: 114,
    beAttackedPointR: 70,
    SunNum: 150,
    BookHandPosition: "56% 54%",
    AudioArr: ["bigchomp"],
    PicArr: [
      "images/Card/Plants/Chomper.png",
      "images/Plants/Chomper/0.gif",
      "images/Plants/Chomper/Chomper-HD.webp",
      "images/Plants/Chomper/ChomperAttack.gif",
      "images/Plants/Chomper/ChomperDigest.gif"
    ],
    Tooltip: "Devours a zombie whole, but is vulnerable while chewing",
    Produce: `<font color="#28325A">Chompers can devour a zombie whole, but they are vulnerable while chewing.</font><p>Damage: <font color="#CC241D">massive</font><br>Range: <font color="#CC241D">very short</font><br>Special: <font color="#CC241D">long delay between chomps</font></p>Chomper almost got a gig doing stunts for The Little Shop of Horrors but it fell through when his agent demanded too much on the front end. Chomper's not resentful, though. He says it's just part of the business.`,
    GetDX() {
      return -40;
    },
    getShadow(a) {
      return "top:" + (a.height - 22) + "px";
    },
    getTriggerRange(a, b, c) {
      return [[this.pixelLeft, c + 80, 0]];
    },
    TriggerCheck(a) {
      this.AttackCheck2(a) && (this.canTrigger = 0, this.NormalAttack(this.id, a.id));
    },
    AttackCheck2(a) {
      return a.Altitude === 1 && a.beAttacked;
    },
    NormalAttack(a, b) {
      $(a).childNodes[1].src = "images/Plants/Chomper/ChomperAttack.gif" + $Random + Math.random();
      oSym.addTask(
        70,
        (c, d2) => {
          PlaySound2("bigchomp");
          $P[c] && oSym.addTask(
            18,
            (e, f) => {
              var g = $P[e];
              var h;
              g && ((h = $Z[f]) && h.beAttacked && h.PZ ? $(e).childNodes[1].src = h.getRaven(e, h) ? (oSym.addTask(
                4200,
                (i) => {
                  var j2 = $P[i];
                  j2 && (j2.canTrigger = 1, $(i).childNodes[1].src = "images/Plants/Chomper/Chomper-HD.webp");
                },
                [e]
              ), "images/Plants/Chomper/ChomperDigest.gif") : (g.canTrigger = 1, "images/Plants/Chomper/Chomper-HD.webp") : oSym.addTask(
                18,
                (i) => {
                  var j2 = $P[i];
                  j2 && (j2.canTrigger = 1, $(i).childNodes[1].src = "images/Plants/Chomper/Chomper-HD.webp");
                },
                [e]
              ));
            },
            [c, d2]
          );
        },
        [a, b]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oBigChomper.js
  var oBigChomper = InheritO(oChomper, {
    EName: "oBigChomper",
    CName: "Super Chomper",
    coolTime: 15,
    BookHandPosition: "56% 54%",
    PicArr: [
      "images/Card/Plants/BigChomper.png",
      "images/Plants/BigChomper/0.gif",
      "images/Plants/BigChomper/Chomper.gif",
      "images/Plants/BigChomper/ChomperAttack.gif",
      "images/Plants/BigChomper/ChomperDigest.gif"
    ],
    Tooltip: "Can devour multiple zombie whole at once, but is vulnerable while rapidly chewing",
    Produce: `Super Chomper can devour a zombie in one gulp, and chews at</font><br>50% of the time of a normal Chomper.<p>Harm:<font color="#CC241D">Massive</font><br>Scope:<font color="#CC241D">Very close</font><br>Features:<font color="#CC241D">Short chewing time</font></p>Super Chomper used to be a regular on the TV show \u201CSuper</font><br>Big Eater,\u201D but was later kicked off the program because</font><br>his presence directly affected the audience's appetite and the show's</font><br>ratings. With no other choice, he had to make a living by devouring zombies.`,
    /*
    CanGrow: function(b, a, d) {
    var c = b[1];
    return c && c.EName == "oChomper"
    },
    */
    NormalAttack(a, b) {
      $(a).childNodes[1].src = "images/Plants/BigChomper/ChomperAttack.gif" + $Random + Math.random();
      oSym.addTask(
        70,
        (c, d2) => {
          PlaySound2("bigchomp");
          $P[c] && oSym.addTask(
            9,
            (e, f) => {
              var g = $P[e];
              var h;
              g && ((h = $Z[f]) && h.beAttacked && h.PZ ? $(e).childNodes[1].src = h.getRaven(e, h) ? (oSym.addTask(
                2100,
                (i) => {
                  var j2 = $P[i];
                  j2 && (j2.canTrigger = 1, $(i).childNodes[1].src = "images/Plants/BigChomper/Chomper.gif");
                },
                [e]
              ), "images/Plants/BigChomper/ChomperDigest.gif") : (g.canTrigger = 1, "images/Plants/BigChomper/Chomper.gif") : oSym.addTask(
                9,
                (i) => {
                  var j2 = $P[i];
                  j2 && (j2.canTrigger = 1, $(i).childNodes[1].src = "images/Plants/BigChomper/Chomper.gif");
                },
                [e]
              ));
            },
            [c, d2]
          );
        },
        [a, b]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oNutBowling.js
  var oNutBowling = InheritO(CPlants, {
    EName: "oNutBowling",
    CName: "Wall-nut",
    width: 71,
    height: 71,
    beAttackedPointL: 10,
    beAttackedPointR: 61,
    SunNum: 0,
    HP: 4e3,
    coolTime: 0,
    canEat: 0,
    Tooltip: "",
    PicArr: ["images/Card/Plants/WallNut.png", "images/Plants/WallNut/0.webp", "images/Plants/WallNut/WallNut.webp"],
    AudioArr: ["bowling", "bowlingimpact", "bowlingimpact2"],
    Produce: "",
    CanAttack: 1,
    InitTrigger() {
    },
    getHurt() {
    },
    CanGrow(d2, e, f) {
      return true;
    },
    NormalAttack: null,
    PrivateBirth(c) {
      var d2 = $(c.id);
      PlaySound2("bowling");
      EditEle(d2.childNodes[1], {
        style: `animation: wallnutSpin ${0.75 * ($User.Visitor.TimeStep / 10)}s linear infinite`
      });
      const moveNut = function(z, y, q, r, p, x, e, g, b) {
        var a = z.R;
        var l = z.C;
        var A;
        var u;
        var s;
        var v = 0;
        var w;
        var i;
        var t = false;
        if (z.CanAttack && (A = oZ.getZ0(r, a)) && A.getCrushed(z)) {
          u = A.id;
          PlaySound2(["bowlingimpact", "bowlingimpact2"][Math.floor(Math.random() * 2)]);
          switch (A.Ornaments) {
            case 0:
              A.NormalDie();
              break;
            case 1:
              A.getHit0(A, Math.min(A.OrnHP, 900), 0);
              break;
            default:
              z.side ? A.Normaldie() : A.CheckOrnHP(A, u, A.OrnHP, 400, A.PicArr, 0, 0, 0);
          }
          z.CanAttack = 0;
          switch (a) {
            case oS.R:
              e = -1;
              break;
            case 1:
              e = 1;
              break;
            default:
              switch (e) {
                case 1:
                  e = -1;
                  break;
                case -1:
                  e = 1;
                  break;
                default:
                  e = Math.random() > 0.5 ? 1 : -1;
              }
          }
          oSym.addTask(1, moveNut, [z, y, z.AttackedLX + 20, z.AttackedRX + 20, z.pixelLeft + 20, x, e, g, b]);
        } else {
          switch (e) {
            case 1:
              z.pixelBottom + 2 > b && (e = -1);
              break;
            case -1:
              z.pixelBottom - 2 < g && (e = 1);
              break;
          }
          q > y ? z.Die() : (i = GetC(z.pixelRight += 2), z.AttackedLX = q += 2, z.AttackedRX = r += 2, w = GetR(z.pixelBottom += e * 2), SetStyle(x, {
            left: (z.pixelLeft = p += 2) + "px",
            top: (z.pixelTop += e * 2) + "px"
          }), w !== a && (z.R = w, t = true, !z.CanAttack && (z.CanAttack = 1)), i !== l && (z.C = i, t = true), t && (oGd.del({
            R: a,
            C: l,
            PKind: 1
          }), oGd.add(z, w + "_" + i + "_1")), oSym.addTask(1, moveNut, [z, y, z.AttackedLX, z.AttackedRX, z.pixelLeft, x, e, g, b]));
        }
      };
      moveNut(c, oS.W, c.AttackedLX, c.AttackedRX, c.pixelLeft, d2, 0, GetY1Y2(1)[0], 600);
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oBoomNutBowling.js
  var oBoomNutBowling = InheritO(oNutBowling, {
    EName: "oBoomNutBowling",
    CName: "Explode-o-nut",
    PicArr: [
      "images/Card/Plants/BoomWallNut.png",
      "images/Plants/WallNut/1.gif",
      "images/Plants/WallNut/BoomWallNut.webp",
      "images/Plants/CherryBomb/Boom.gif"
    ],
    AudioArr: ["cherrybomb", "bowling"],
    PrivateBirth(a) {
      PlaySound2("bowling");
      EditEle($(a.id).childNodes[1], {
        style: `animation: wallnutSpin ${0.75 * ($User.Visitor.TimeStep / 10)}s linear infinite`
      });
      const moveNut = function(s, q, b, c, m) {
        var v = s.R;
        var p = s.C;
        var t;
        var l;
        if ((t = oZ.getZ0(c, v)) && t.getCrushed(s)) {
          var j2 = v > 2 ? v - 1 : 1;
          var g = v < oS.R ? v + 1 : oS.R;
          var u = s.pixelLeft - 80;
          var r = s.pixelLeft + 160;
          var e;
          var k;
          EditEle($(a.id).childNodes[1], {
            style: ""
          });
          PlaySound2("cherrybomb");
          do {
            k = (e = oZ.getArZ(u, r, j2)).length;
            while (k--) {
              e[k].ExplosionDie();
            }
          } while (j2++ < g);
          s.Die(1);
          EditEle(
            m.childNodes[1],
            {
              src: "images/Plants/CherryBomb/Boom.gif"
            },
            {
              width: "213px",
              height: "160px",
              left: "-50px",
              top: "-30px"
            }
          );
          oSym.addTask(65, ClearChild, [m]);
        } else {
          b > q ? s.Die() : (l = GetC(s.pixelRight += 2), s.AttackedLX = b += 2, s.AttackedRX = c += 2, SetStyle(m, {
            left: (s.pixelLeft += 2) + "px"
          }), l !== p && (s.C = l, oGd.del({
            R: v,
            C: p,
            PKind: 1
          }), oGd.add(s, v + "_" + l + "_1")), oSym.addTask(1, moveNut, [s, q, s.AttackedLX, s.AttackedRX, m]));
        }
      };
      moveNut(a, oS.W, a.AttackedLX, a.AttackedRX, $(a.id));
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oBrains.js
  var oBrains = InheritO(CPlants, {
    EName: "oBrains",
    CName: "Brains",
    width: 32,
    height: 31,
    beAttackedPointL: 0,
    beAttackedPointR: 32,
    SunNum: 0,
    HP: 1,
    PicArr: ["images/interface/brain.png"],
    Tooltip: "Delicious brain",
    NormalGif: 0,
    InitTrigger() {
    },
    PrivateBirth(a) {
      a.PrivateDie = oS.BrainsNum ? (a.DieStep = Math.floor(150 / oS.BrainsNum), function(d2) {
        var c;
        var b;
        AppearSun(Math.floor(GetX(d2.C) - 40 + Math.random() * 41), GetY(d2.R), 50, 0);
        (b = --oS.BrainsNum) ? (c = b * d2.DieStep, $("imgFlagHead").style.left = c - 11 + "px", $("imgFlagMeterFull").style.clip = "rect(0,157px,21px," + c + "px)") : ($("imgFlagHead").style.left = "-1px", $("imgFlagMeterFull").style.clip = "rect(0,157px,21px,0)", oP.FlagToEnd());
      }) : function(b) {
        GameOver();
      };
    },
    GetDX() {
      return -40;
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oFlowerPot.js
  var oFlowerPot2 = InheritO(CPlants, {
    EName: "oFlowerPot",
    CName: "Flower Pot",
    width: 72,
    height: 68,
    beAttackedPointR: 52,
    SunNum: 25,
    BookHandBack: "Roof",
    //	HP: 1e3,
    BookHandPosition: "49% 67%",
    PicArr: ["images/Card/Plants/FlowerPot.png", "images/Plants/FlowerPot/0.gif", "images/Plants/FlowerPot/FlowerPot.gif"],
    PKind: 0,
    Stature: -1,
    GetDY(b, c, a) {
      return 6;
    },
    CanGrow(e, d2, f) {
      var c = d2 + "_" + f;
      var b = oGd.$LF[d2];
      var a = f < 1 || f > 9;
      return b % 2 ? b < 3 ? !(a || e[1] || e[2] || e[0] || oGd.$Crater[c] || oGd.$Tombstones[c]) : !(a || e[0] || oGd.$Crater[c]) : 0;
    },
    Tooltip: "Lets you plant on the roof",
    Produce: `<font color="#28325A">Flower Pots let you plant on the roof.</font><p>Special: <font color="#CC241D">allows you to plant on the roof</font></p>"I'm a pot for planting. Yet I'm also a plant. HAS YOUR MIND EXPLODED YET?"`,
    InitTrigger() {
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oCFlowerPot.js
  var oCFlowerPot = InheritO(oFlowerPot2, {
    EName: "oCFlowerPot",
    PicArr: ["images/Card/Plants/CFlowerPot.png", "images/Plants/FlowerPot/C/0.gif", "images/Plants/FlowerPot/C/CFlowerPot.gif"],
    Produce: "Allows plants to be planted on tiled terrain.</font></p>Celadon flower pot, no introduction needed"
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oCactus.js
  var oCactus = InheritO(CPlants, {
    EName: "oCactus",
    CName: "Cactus",
    width: 122,
    height: 157,
    SunNum: 125,
    beAttackedPointL: 10,
    beAttackedPointR: 80,
    Status: 0,
    BookHandPosition: "51% -89%",
    AudioArr: ["plantgrow"],
    PicArr: /* @__PURE__ */ (function() {
      return [
        "images/Card/Plants/Cactus.png",
        "images/Plants/Cactus/0.gif",
        "images/Plants/Cactus/Cactus.gif",
        "images/Plants/Cactus/Cactus2.gif",
        "images/Plants/Cactus/Attack.gif",
        "images/Plants/Cactus/Attack2.gif",
        "images/Plants/Cactus/Elongation.gif",
        "images/Plants/Cactus/Shorten.gif",
        "images/Plants/Cactus/Projectile32.png"
      ];
    })(),
    Tooltip: "Shoots spikes that can pop balloons",
    Produce: `<font color="#28325A">Cactuses shoot spikes that can hit both ground and air targets.</font><p>Damage: <font color="#CC241D">normal</font><br>Range: <font color="#CC241D">ground and air</font><p>She's prickly, sure, but Cactus's spikes belie a spongy heart filled with love and goodwill. She just wants to hug and be hugged. Most folks can't hang with that, but Cactus doesn't mind. She's been seeing an armadillo for a while and it really seems to be working out.`,
    getShadow(a) {
      return "left:3px;top:132px";
    },
    PrivateBirth(a) {
      a.ES = a.Elongation;
    },
    TriggerCheck(b, a) {
      this.ES() && (this.canTrigger = 0, this.CheckLoop(b.id, a));
    },
    CheckLoop(b, c) {
      var a = this.id;
      this.NormalAttack(b);
      this.ES();
      this.Status === 0 && oSym.addTask(
        140,
        (e, f, h) => {
          var g;
          (g = $P[e]) && g.ES() && g.AttackCheck1(f, h);
        },
        [a, b, c]
      );
    },
    CheckLoop2(b, c) {
      var a = this.id;
      this.NormalAttack(b);
      this.ES();
      this.Status && oSym.addTask(
        150,
        (e, f, h) => {
          var g;
          (g = $P[e]) && g.ES() && g.AttackCheck12(f, h);
        },
        [a, b, c]
      );
    },
    AttackCheck1(g, f) {
      var b = this;
      var c = b.oTrigger;
      var a = $Z[g];
      var h;
      var e;
      var k;
      var j2;
      if (a && a.PZ && (h = c[a.R])) {
        k = a.ZX;
        e = h.length;
        while (e--) {
          j2 = h[e];
          if (j2[0] <= k && j2[1] >= k && a.Altitude > 0) {
            b.CheckLoop(g, j2[2]);
            return;
          }
        }
      }
      b.canTrigger = 1;
    },
    AttackCheck12(a, c) {
      var b = this;
      b.CheckLoop(a, c);
    },
    Elongation() {
      var a = this;
      var b = a.id;
      if (!oGd.$Balloon[a.R] > 0) {
        return true;
      }
      PlaySound2("plantgrow");
      a.canTrigger = 0;
      a.Status = 1;
      $(b).childNodes[1].src = "images/Plants/Cactus/Elongation.gif";
      oSym.addTask(
        1,
        (e) => {
          var d2 = $P[e];
          var c;
          if (d2) {
            d2.NormalGif = 3;
            $(e).childNodes[1].src = "images/Plants/Cactus/Cactus2.gif";
            c = d2.CheckLoop;
            d2.CheckLoop = d2.CheckLoop2;
            d2.CheckLoop2 = c;
            c = d2.NormalAttack;
            d2.NormalAttack = d2.NormalAttack2;
            d2.NormalAttack2 = c;
            d2.ES = d2.Shorten;
            d2.canTrigger = 1;
          }
        },
        [b]
      );
      return false;
    },
    Shorten() {
      var a = this;
      var b = a.id;
      if (oGd.$Balloon[a.R] > 0) {
        return true;
      }
      a.canTrigger = 0;
      a.Status = 0;
      $(b).childNodes[1].src = "images/Plants/Cactus/Shorten.gif";
      oSym.addTask(
        1,
        (e) => {
          var d2 = $P[e];
          var c;
          if (d2) {
            d2.NormalGif = 2;
            $(e).childNodes[1].src = "images/Plants/Cactus/Cactus.gif";
            c = d2.CheckLoop;
            d2.CheckLoop = d2.CheckLoop2;
            d2.CheckLoop2 = c;
            c = d2.NormalAttack;
            d2.NormalAttack = d2.NormalAttack2;
            d2.NormalAttack2 = c;
            d2.ES = d2.Elongation;
            d2.canTrigger = 1;
          }
        },
        [b]
      );
      return false;
    },
    NormalAttack() {
      var b = this;
      var c = "CB" + Math.random();
      var a = b.id;
      $(a).childNodes[1].src = "images/Plants/Cactus/Attack.gif";
      oSym.addTask(
        40,
        (e) => {
          var d2 = $(e);
          d2 && (d2.childNodes[1].src = "images/Plants/Cactus/Cactus.gif");
        },
        [a]
      );
      NewImg(c, b.PicArr[8], "left:" + (b.AttackedRX + 25) + "px;top:" + (b.pixelTop + 103) + "px;visibility:hidden;z-index:" + (b.zIndex + 2), EDPZ);
      oSym.addTask(
        30,
        (e) => {
          var d2 = $(e);
          d2 && SetVisible(d2);
        },
        [c]
      );
      const movePea = function(g, i, d2, k, h, l) {
        var j2;
        var f = GetC(k);
        var e = oZ["getZ" + d2](k, h);
        e && e.Altitude === 1 ? (e.getPea(e, 30, d2), ClearChild(i)) : (k += j2 = !d2 ? 5 : -5) < oS.W && k > 100 ? (i.style.left = (l += j2) + "px", oSym.addTask(1, movePea, [g, i, d2, k, h, l])) : ClearChild(i);
      };
      oSym.addTask(1, movePea, [c, $(c), 0, b.AttackedLX, b.R, b.AttackedLX - 40]);
    },
    NormalAttack2() {
      var b = this;
      var c = "CB" + Math.random();
      var a = b.id;
      $(a).childNodes[1].src = "images/Plants/Cactus/Attack2.gif";
      oSym.addTask(
        50,
        (e) => {
          var d2 = $(e);
          d2 && (d2.childNodes[1].src = "images/Plants/Cactus/Cactus2.gif");
        },
        [a]
      );
      NewImg(c, b.PicArr[8], "left:" + (b.AttackedRX + 125) + "px;top:" + (b.pixelTop + 33) + "px;visibility:hidden;z-index:" + (b.zIndex + 2), EDPZ);
      oSym.addTask(
        20,
        (e) => {
          var d2 = $(e);
          d2 && SetVisible(d2);
        },
        [c]
      );
      const movePea2 = function(g, i, d2, k, h, l) {
        var j2;
        var f = GetC(k);
        var e = oZ["getZ" + d2](k, h);
        e && e.Altitude === 3 ? (e.getHit0(e, 20, d2), e.Drop(), ClearChild(i)) : (k += j2 = !d2 ? 5 : -5) < oS.W && k > 100 ? (i.style.left = (l += j2) + "px", oSym.addTask(1, movePea2, [g, i, d2, k, h, l])) : ClearChild(i);
      };
      oSym.addTask(1, movePea2, [c, $(c), 0, b.AttackedLX, b.R, b.AttackedLX - 40]);
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oPeashooter.js
  var oPeashooter2 = InheritO(CPlants, {
    EName: "oPeashooter",
    CName: "Peashooter",
    width: 71,
    height: 71,
    beAttackedPointR: 51,
    SunNum: 100,
    BKind: 0,
    AudioArr: ["splat1", "splat2", "splat3", "plastichit", "shieldhit", "shieldhit2"],
    PicArr: [
      "images/Card/Plants/Peashooter.png",
      "images/Plants/Peashooter/0.gif",
      "images/Plants/Peashooter/Peashooter-HD.webp",
      "images/Plants/PB00.gif",
      "images/Plants/PeaBulletHit.gif"
    ],
    Tooltip: "Shoots peas at the enemy",
    Produce: '<font color="#28325A">Peashooters are your first line of defense. They shoot peas at attacking zombies.</font><p>Damage: <font color="#CC241D">normal</font></p>How can a single plant grow and shoot so many peas so quickly? Peashooter says, "Hard work, commitment, and a healthy, well-balanced breakfast of sunlight and high-fiber carbon dioxide make it all possible." ',
    PrivateBirth(a) {
      a.BulletEle = NewImg(0, a.PicArr[3], "left:" + (a.AttackedLX - 40) + "px;top:" + (a.pixelTop + 3) + "px;visibility:hidden;z-index:" + (a.zIndex + 2));
    },
    PrivateDie(a) {
      a.BulletEle = null;
    },
    NormalAttack() {
      const sprite = $(this.id)?.childNodes[1];
      if (sprite && sprite.src?.endsWith("/Peashooter-HD.webp")) {
        const idle = sprite.src;
        const shot = idle.replace("-HD.webp", "-shot.webp");
        sprite.src = shot;
        oSym.addTask(100, () => {
          if (sprite.isConnected && sprite.src === shot) sprite.src = idle;
        }, []);
      }
      var a = this;
      var b = "PB" + Math.random();
      EditEle(
        a.BulletEle.cloneNode(false),
        {
          id: b
        },
        0,
        EDPZ
      );
      oSym.addTask(
        15,
        (d2) => {
          var c = $(d2);
          c && SetVisible(c);
        },
        [b]
      );
      oSym.addTask(
        1,
        function movePea(f, j2, h, c, n, i, m, k, o, g) {
          var l;
          var e = GetC(n);
          var d2 = oZ["getZ" + c](n, i);
          m === 0 && g[i + "_" + e] && k !== e && (PlaySound2("firepea"), m = 1, h = 40, k = e, j2.src = "images/Plants/PB" + m + c + ".png");
          d2 && d2.Altitude === 1 ? (d2[{
            "-1": "getSnowPea",
            0: "getPea",
            1: "getFirePea"
          }[m]](d2, h, c), SetStyle(j2, {
            left: o + 28 + "px"
          }).src = ["images/Plants/PeaBulletHit.gif", "images/Plants/FireBulletHit.webp"][m], oSym.addTask(10, ClearChild, [j2])) : (n += l = !c ? 5 : -5) < oS.W && n > 100 ? (j2.style.left = (o += l) + "px", oSym.addTask(1, movePea, [f, j2, h, c, n, i, m, k, o, g])) : ClearChild(j2);
        },
        [b, $(b), 20, 0, a.AttackedLX, a.R, 0, 0, a.AttackedLX - 40, oGd.$Torch]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oCattail.js
  var oCattail = InheritO(oPeashooter2, {
    EName: "oCattail",
    CName: "Cattail",
    width: 190,
    height: 90,
    beAttackedPointR: 100,
    SunNum: 225,
    coolTime: 50,
    AttackGif: 5,
    Attack: 20,
    BookHandBack: "Pool",
    getTriggerRange(a, b, c) {
      return [[0, oS.W, 0]];
    },
    getTriggerR(a) {
      return [1, oS.R];
    },
    InitTrigger(c, b, f, a, h, g) {
      var j2 = {};
      var i = c.getTriggerR(f);
      var e = i[0];
      var d2 = i[1];
      do {
        oT.add(e, j2[e] = c.getTriggerRange(e, h, g), b);
      } while (e++ !== d2);
      c.oTrigger = j2;
    },
    getShadow(a) {
      return "display:none";
    },
    BookHandPosition: "50% 105%",
    AudioArr: ["CabbageAttack1", "CabbageAttack2"],
    PicArr: (function() {
      var a = "images/Plants/Cattail/";
      return [
        "images/Card/Plants/Catttail.png",
        a + "0.gif",
        a + "cat.gif",
        "images/Plants/Cactus/Projectile" + ($User.Browser.IE6 ? 8 : 32) + ".png",
        "images/interface/blank.png",
        a + "Attack.gif"
      ];
    })(),
    Tooltip: 'Attacks any lane and shoots down balloon zombies <p> <font color="red">(requires lily pad)</font>',
    // another cool comment
    Produce: `<font color="#28325A">Cattails can attack any lane and shoot down balloon zombies too.</font><p>Must be planted on lily pads</p>"Woof!" says Cattail. "Woof woof woof! Does this confuse you? Do you expect me to say 'Meow' like a cat just because the word 'cat' is in my name and I also look like a cat? That's not how things work around here. I refuse to be pigeonholed."`,
    TriggerCheck(b, a) {
      this.AttackCheck2(b) && (this.canTrigger = 0, this.CheckLoop(b.id, a));
    },
    CanGrow(b, a, d2) {
      var c = b[0];
      if (!b[1] && c && c.EName === "oLilyPad") {
        return 1;
      }
      return 0;
    },
    AttackCheck2(c) {
      var b = c.Altitude;
      return b === 1;
    },
    AttackCheckZ() {
      var self = this;
      var z;
      var otarget;
      var llen;
      var lastx;
      var Target = -1;
      for (z in $Z) {
        otarget = $Z[z];
        if (otarget.Altitude <= 0 | otarget.PZ === 0) {
          continue;
        }
        if (Target === -1 && otarget.Altitude > 0) {
          Target = otarget;
          continue;
        }
        llen = self.Plength1(self, otarget);
        if (otarget.Altitude === Target.Altitude && otarget.Altitude > 2 && llen < self.Plength1(self, Target)) {
          Target = otarget;
        } else {
          if (Target.Altitude > 2) {
            continue;
          }
          if (otarget.Altitude > 2) {
            Target = otarget;
          }
          if (llen < self.Plength1(self, Target)) {
            Target = otarget;
          }
        }
      }
      return Target;
    },
    Plength1(pid, zid) {
      var chang = Math.abs(zid.R - pid.R) * 100;
      var kuan = Math.abs(zid.X - GetX(pid.C));
      return Math.sqrt(chang * chang + kuan * kuan) + Math.abs(zid.R - pid.R) * 3;
    },
    PrivateBirth(a) {
      a.BulletEle = NewImg(0, a.PicArr[3], "left:" + (a.pixelLeft + 50) + "px;top:" + (a.pixelTop + 10) + "px;visibility:hidden;z-index:" + (a.zIndex + 2));
      var p;
      var oBalloon2;
      var self = a;
      for (p in $P) {
        oBalloon2 = $P[p];
        if (oBalloon2.R === self.R && self.C === oBalloon2.C && oBalloon2.EName === "oLilyPad") {
          oBalloon2.Die();
          break;
        }
      }
    },
    one(p1, p2, t) {
      return p1 * (1 - t) + p2 * t;
    },
    CheckLoop(zid, direction) {
      var self = this;
      var pid = self.id;
      if ($P[pid]) {
        self.NormalAttack(zid, 0);
        oSym.addTask(50 + 90 + 90, (_) => {
          $P[pid] && self.AttackCheck1(zid, direction);
        });
        oSym.addTask(90, (_) => {
          $P[pid] && self.NormalAttack(zid, 1);
        });
      }
    },
    HitZombie(zombieTarget, self) {
      if (zombieTarget.Altitude === 3) {
        zombieTarget.getPea(zombieTarget, 20);
        zombieTarget.Drop();
      } else {
        zombieTarget.getPea(zombieTarget, 0);
        zombieTarget.getHit2(zombieTarget, 20);
      }
    },
    AttackAnim(ele, self) {
      ele.childNodes[1].src = self.PicArr[self.AttackGif] + "?" + this.id;
    },
    getAngle(x, y, lastX, lastY) {
      return 180 / Math.PI * Math.atan2(y - lastY, x - lastX);
    },
    catlen(x, y, last) {
      var ac = Math.abs(x - last[0]);
      var bc = Math.abs(y - last[1]);
      var ab = Math.sqrt(ac * ac, bc * bc) * 0.6;
      return ab;
    },
    NormalAttack(zid, fu) {
      var self = this;
      var ele = $(self.id);
      var zombieTarget = self.AttackCheckZ();
      if (zombieTarget === -1) {
        return;
      }
      if (!$Z[zombieTarget.id]) {
        return;
      }
      if (!$P[self.id]) {
        return;
      }
      var bullet = EditEle(
        self.BulletEle.cloneNode(false),
        {
          id: "CB" + Math.random()
        },
        0,
        EDPZ
      );
      self.AttackAnim(ele, self);
      if (fu) {
        oSym.addTask(120, (_) => $P[self.id] && (ele.childNodes[1].src = self.PicArr[self.NormalGif] + "?" + this.id));
      }
      oSym.addTask(85, (_) => {
        if (!$P[self.id]) {
          return;
        }
        if (!$Z[zombieTarget.id]) {
          ele.childNodes[1].src = self.PicArr[self.NormalGif] + "?" + this.id;
          return;
        }
        SetVisible(bullet);
        var x = self.pixelLeft + 80;
        var y = self.pixelTop + 10;
        var x1 = x;
        var y1 = y;
        var zomRelativePos = zombieTarget.HeadPosition[zombieTarget.isAttacking] ? zombieTarget.HeadPosition[zombieTarget.isAttacking] : zombieTarget.HeadPosition[0];
        var s = Number.parseInt(zombieTarget.Ele.style.left) + zomRelativePos.x - 10 - x - !zombieTarget.isAttacking * zombieTarget.Speed * zombieTarget.DeltaDirectionSpeed[zombieTarget.FangXiang] * 10 * 1;
        var y3 = Number.parseInt(zombieTarget.Ele.style.top) + zomRelativePos.y + 20;
        var time = 1;
        var f = 0;
        var gravity = 0.2;
        var vy = -10;
        var vx = -(gravity * s) / (2 * vy);
        var x2 = x + 40;
        var y2 = y - 10;
        var last = [x, y];
        var defAngle = self.getAngle(x + vx, y + vy + gravity, last[0], last[1]);
        var x3 = x + s;
        var t = 0;
        var ws = 100;
        var fum = 0;
        (function drawFrame() {
          if (fum === 0) {
            x = self.one(self.one(x1, x2, t / ws), self.one(x2, x3, t / ws), t / ws);
            y = self.one(self.one(y1, y2, t / ws), self.one(y2, y3, t / ws), t / ws);
            var ab = self.catlen(x, y, last);
            while (t < ws / 2 && ab < 1.5) {
              t++;
              x = self.one(self.one(x1, x2, t / ws), self.one(x2, x3, t / ws), t / ws);
              y = self.one(self.one(y1, y2, t / ws), self.one(y2, y3, t / ws), t / ws);
              ab = self.catlen(x, y, last);
            }
            bullet.style.left = x + "px";
            bullet.style.top = y + "px";
            bullet.style.transform = `rotate(${self.getAngle(x, y, last[0], last[1])}deg)`;
            t++;
            if (t >= ws + 1) {
              bullet && (bullet.src = self.PicArr[4], bullet.style.transform = `rotate(0deg)`, oSym.addTask(120, ClearChild, [bullet]));
              $Z[zombieTarget.id] && self.HitZombie(zombieTarget, self);
              return;
            }
            if (!$Z[zombieTarget.id]) {
              ele.childNodes[1].src = self.PicArr[self.NormalGif] + "?" + this.id;
              bullet && (bullet.src = self.PicArr[4], bullet.style.transform = `rotate(0deg)`, oSym.addTask(120, ClearChild, [bullet]));
              return;
            } else {
              oSym.addTask(ab * 0.4, drawFrame);
            }
          } else {
            (function drawFrame2() {
              if (fum === 1) {
                x = self.one(self.one(x1, x2, t / ws), self.one(x2, x3, t / ws), t / ws);
                y = self.one(self.one(y1, y2, t / ws), self.one(y2, y3, t / ws), t / ws);
                var ab2 = self.catlen(x, y, last);
                while (t < ws / 2 && ab2 < 1.5) {
                  t++;
                  x = self.one(self.one(x1, x2, t / ws), self.one(x2, x3, t / ws), t / ws);
                  y = self.one(self.one(y1, y2, t / ws), self.one(y2, y3, t / ws), t / ws);
                  ab2 = self.catlen(x, y, last);
                }
                bullet.style.left = x + "px";
                bullet.style.top = y + "px";
                bullet.style.transform = `rotate(${self.getAngle(x, y, last[0], last[1])}deg)`;
                t++;
                if (t >= ws + 1) {
                  bullet && (bullet.src = self.PicArr[4], bullet.style.transform = `rotate(0deg)`, oSym.addTask(120, ClearChild, [bullet]));
                  $Z[zombieTarget.id] && self.HitZombie(zombieTarget, self);
                  return;
                }
                if (!$Z[zombieTarget.id]) {
                  fum = 1;
                  ele.childNodes[1].src = self.PicArr[self.NormalGif] + "?" + this.id;
                  oSym.addTask(1, drawFrame2);
                } else {
                  oSym.addTask(ab2 * 0.4, drawFrame2);
                }
              } else {
                bullet.style.left = (x -= 3) + "px";
                bullet.style.top = (y -= 3) + "px";
                bullet.style.transform = `rotate(${self.getAngle(x, y, last[0], last[1])}deg)`;
                if (x <= 0 || y <= 0) {
                  bullet && (bullet.src = self.PicArr[4], bullet.style.transform = `rotate(0deg)`, oSym.addTask(120, ClearChild, [bullet]));
                  return;
                }
                oSym.addTask(1, drawFrame2);
              }
              last = [x, y];
            })();
          }
          last = [x, y];
        })();
      });
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oCherryBomb.js
  var oCherryBomb = InheritO(CPlants, {
    EName: "oCherryBomb",
    CName: "Cherry Bomb",
    width: 112,
    height: 81,
    beAttackedPointR: 92,
    SunNum: 150,
    coolTime: 20,
    AlmanacGif: 1,
    PicArr: [
      "images/Card/Plants/CherryBomb.png",
      "images/Plants/CherryBomb/0.gif",
      "images/Plants/CherryBomb/CherryBomb-HD.webp",
      "images/Plants/CherryBomb/Boom.gif" + $Random
    ],
    AudioArr: ["cherrybomb"],
    Tooltip: "Blows up all zombies in an area",
    Produce: `<font color="#28325A">Cherry Bombs can blow up all zombies in an area. They have a short fuse so plant them near zombies.</font><p>Harm: <font color="#CC241D">massive</font><br>Range: <font color="#CC241D">all zombies in a medium area</font><br>Usage: <font color="#CC241D">single use, instant</font></p>"I wanna explode," says Cherry #1. "No, let's detonate instead!" says his brother, Cherry #2. After intense consultation they agree to explodonate.`,
    InitTrigger() {
    },
    getHurt() {
    },
    PrivateBirth(a) {
      oSym.addTask(
        40,
        (b) => {
          var c = $P[b];
          if (c) {
            PlaySound2("cherrybomb");
            var f = $(b);
            var j2 = c.R;
            var g = j2 > 2 ? j2 - 1 : 1;
            var e = j2 < oS.R ? j2 + 1 : oS.R;
            var l = c.pixelLeft - 80;
            var k = c.pixelLeft + 160;
            var d2;
            var h;
            do {
              h = (d2 = oZ.getArZ(l, k, g)).length;
              while (h--) {
                d2[h].getExplosion();
              }
            } while (g++ < e);
            c.Die(1);
            EditEle(
              f.childNodes[1],
              {
                src: c.PicArr[3] + Math.random()
              },
              {
                width: "213px",
                height: "196px",
                left: "-50px",
                top: "-37px"
              }
            );
            oSym.addTask(120, ClearChild, [f]);
          }
        },
        [a.id]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oLawnCleaner.js
  var oLawnCleaner = InheritO(CPlants, {
    EName: "oLawnCleaner",
    CName: "Lawn mower",
    width: 71,
    height: 57,
    beAttackedPointL: 0,
    beAttackedPointR: 71,
    SunNum: 0,
    PicArr: ["images/interface/LawnCleaner.png", "images/interface/LawnCleaner1.png"],
    AudioArr: ["lawnmower"],
    NormalGif: 0,
    canEat: 0,
    Stature: 1,
    getShadow(a) {
      return "left:" + (a.width * 0.5 - 38) + "px;top:" + (a.height - 22) + "px";
    },
    getTriggerRange(a, b, c) {
      return [[b, c, 0]];
    },
    TriggerCheck(b, a) {
      b.beAttacked && b.Altitude > 0 && (this.canTrigger = 0, this.NormalAttack(this));
    },
    BoomDie() {
    },
    Tooltip: "Most common lawn mower",
    NormalAttack(a) {
      PlaySound2(a.AudioArr[0]);
      const moveClean = function(b, c, k, j2, e, g) {
        var d2 = oZ.getArZ(k, j2, e);
        var f = d2.length;
        var h;
        $(a.id).childNodes[1].src = "images/interface/LawnCleaner1.png";
        while (f--) {
          (h = d2[f]).getCrushed(b) && h.CrushDie();
        }
        k > c ? b.Die() : (b.pixelRight += 10, b.AttackedLX = k += 10, b.AttackedRX = j2 += 10, g.style.left = (b.pixelLeft += 10) + "px", oSym.addTask(1, moveClean, [b, c, k, j2, e, g]), [this]);
      };
      moveClean(a, oS.W, a.AttackedLX, a.AttackedRX, a.R, $(a.id));
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oCleaner1.js
  var oCleaner1 = InheritO(oLawnCleaner, {
    EName: "oCleaner",
    CName: "Cleaner",
    width: 80,
    height: 80,
    beAttackedPointL: 0,
    beAttackedPointR: 57,
    SunNum: 0,
    PicArr: ["images/interface/BZ.png", "images/Plants/Jalapeno/JalapenoAttack.gif"],
    Tooltip: "Firecrackers",
    AudioArr: ["jalapeno"]
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oCleaner.js
  var oCleaner = InheritO(oCleaner1, {
    EName: "oCleaner",
    NormalAttack(a) {
      oSym.addTask(
        40,
        (j2) => {
          var h = $P[j2];
          if (h) {
            PlaySound2("jalapeno");
            var b = $(j2);
            var f = h.R;
            var c = oZ.getArZ(100, oS.W, f);
            var e = c.length;
            var g = oGd.$Ice[f];
            var d2 = oGd.$Crater;
            while (e--) {
              c[e].getExplosion();
            }
            h.Die(1);
            EditEle(
              b.childNodes[1],
              {
                src: "images/Plants/Jalapeno/JalapenoAttack.gif"
              },
              {
                width: "755px",
                height: "131px",
                left: 120 - h.pixelLeft + "px",
                top: "-42px"
              }
            );
            oSym.addTask(135, ClearChild, [b]);
            ClearChild($("dIceCar" + f));
            if (g) {
              for (e = g[1]; e < 11; e++) {
                delete d2[f + "_" + e];
              }
            }
          }
        },
        [a.id]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oCoffeeBean.js
  var oCoffeeBean = InheritO(CPlants, {
    EName: "oCoffeeBean",
    CName: "Coffee Bean",
    width: 39,
    height: 97,
    beAttackedPointL: 10,
    beAttackedPointR: 29,
    SunNum: 75,
    PKind: 3,
    canEat: 0,
    BookHandPosition: "50% 95%",
    PicArr: [
      "images/Card/Plants/CoffeeBean.png",
      "images/Plants/CoffeeBean/0.gif",
      "images/Plants/CoffeeBean/CoffeeBean.gif",
      "images/Plants/CoffeeBean/CoffeeBeanEat.gif" + $Random
    ],
    AudioArr: ["coffee", "wakeup"],
    Tooltip: "Plant it on a mushroom to wake it up",
    Produce: `<font color="#28325A">Use Coffee Beans to wake up sleeping mushrooms.</font><p>Usage: <font color="#CC241D">single use, instant</font><br>Special: <font color="#CC241D">can be planted over another plant, wakes up mushrooms</font><p>"Hey, guys, hey!" says Coffee Bean. "Hey! What's up? Who's that? Hey! Didja see that thing? What thing? Whoa! Lions!" Yep, Coffee Bean sure does get excited.`,
    InitTrigger() {
    },
    GetDBottom() {
      return 49;
    },
    GetDY() {
      return -30;
    },
    CanGrow(a, b) {
      return (b = a[1]) && b.Sleep && !a[3];
    },
    BirthStyle(c, d2, b, a) {
      b.childNodes[1].src = this.PicArr[3] + Math.random();
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
    },
    PrivateBirth(a) {
      SetHidden($(a.id).firstChild);
      PlaySound2("coffee");
      oSym.addTask(
        240,
        (c) => {
          PlaySound2("wakeup");
          var d2 = oGd.$[c];
          var b;
          d2 && (b = d2.WakeUP, !b ? ($(d2.id).childNodes[1].src = d2.PicArr[d2.NormalGif], d2.canTrigger = 1, d2.Sleep = 0) : b(d2));
          a.Die();
        },
        [a.R + "_" + a.C + "_1"]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oFumeShroom.js
  var oFumeShroom = InheritO(CPlants, {
    EName: "oFumeShroom",
    CName: "Fume-shroom",
    width: 100,
    height: 88,
    beAttackedPointR: 80,
    SunNum: 75,
    BookHandBack: "Night",
    SleepGif: 3,
    night: true,
    BookHandPosition: "53% 60%",
    PicArr: [
      "images/Card/Plants/FumeShroom.png",
      "images/Plants/FumeShroom/0.gif",
      "images/Plants/FumeShroom/FumeShroom.gif",
      "images/Plants/FumeShroom/FumeShroomSleep.gif",
      "images/Plants/FumeShroom/FumeShroomAttack.gif",
      "images/Plants/FumeShroom/FumeShroomBullet.gif"
    ],
    AudioArr: ["fume"],
    Tooltip: "Shoots fumes that can pass through screen doors",
    Produce: `<font color="#28325A">Fume-shrooms shoot fumes that can pass through screen doors.</font><p>Damage: <font color="#CC241D">normal, penetrates screen doors</font><br>Range: <font color="#CC241D">all zombies in the fume cloud	</font><br><font color="#8832aa">Sleeps during the day</font></p>"I was in a dead-end job producing yeast spores for a bakery," says Fume-shroom. "Then Puff-shroom, bless 'im, told me about this great opportunity blasting zombies. Now I really feel like I'm making a difference."`,
    GetDY(b, c, a) {
      return a[0] ? -18 : -10;
    },
    GetDX() {
      return -45;
    },
    BirthStyle(c, d2, b, a) {
      oS.DKind && (c.canTrigger = 0, c.Sleep = 1, b.childNodes[1].src = c.PicArr[c.SleepGif]);
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
    },
    PrivateBirth(b) {
      var a = b.id;
      NewEle(
        a + "_Bullet",
        "div",
        "position:absolute;visibility:hidden;width:343px;height:62px;left:" + b.AttackedRX + "px;top:" + (b.pixelTop + 5) + "px;background:url(images/Plants/FumeShroom/FumeShroomBullet.gif);z-index:" + (b.zIndex + 1),
        0,
        EDPZ
      );
    },
    PrivateDie(a) {
      ClearChild($(a.id + "_Bullet"));
    },
    getTriggerRange(a, b, c) {
      return [[b, Math.min(c + 330, oS.W), 0]];
    },
    NormalAttack() {
      PlaySound2("fume");
      var f = this;
      var d2 = oZ.getArZ(f.AttackedLX, Math.min(f.AttackedRX + 330, oS.W), f.R);
      var e = d2.length;
      var g;
      var c = f.id;
      var b = $(c);
      var a = c + "_Bullet";
      while (e--) {
        (g = d2[e]).Altitude < 2 && g.getHit1(g, 20);
      }
      b.childNodes[1].src = "images/Plants/FumeShroom/FumeShroomAttack.gif";
      SetVisible($(a));
      ImgSpriter(
        a,
        c,
        [
          ["0 0", 9, 1],
          ["0 -62px", 9, 2],
          ["0 -124px", 9, 3],
          ["0 -186px", 9, 4],
          ["0 -248px", 9, 5],
          ["0 -310px", 9, 6],
          ["0 -372px", 9, 7],
          ["0 -434px", 9, -1]
        ],
        0,
        (i, j2) => {
          var h = $(j2);
          $P[j2] && (h.childNodes[1].src = "images/Plants/FumeShroom/FumeShroom.gif", SetHidden($(i)));
        }
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oDoomShroom.js
  var oDoomShroom = InheritO(oFumeShroom, {
    EName: "oDoomShroom",
    CName: "Doom-shroom",
    width: 102,
    height: 91,
    beAttackedPointR: 80,
    coolTime: 50,
    SunNum: 125,
    AlmanacGif: 1,
    AudioArr: ["doomshroom"],
    BookHandPosition: "48% 58%",
    PicArr: [
      "images/Card/Plants/DoomShroom.png",
      "images/Plants/DoomShroom/0.gif",
      "images/Plants/DoomShroom/DoomShroom.gif",
      "images/Plants/DoomShroom/Sleep.gif",
      "images/Plants/DoomShroom/BeginBoom.gif",
      "images/Plants/DoomShroom/crater10.png",
      "images/Plants/DoomShroom/crater11.png",
      "images/Plants/DoomShroom/crater20.png",
      "images/Plants/DoomShroom/crater21.png",
      "images/Plants/DoomShroom/crater30.png",
      "images/Plants/DoomShroom/crater31.png",
      "images/Plants/DoomShroom/Boom.png"
    ],
    Tooltip: "Destroys a large area, leaving a crater in its wake",
    Produce: `<font color="#28325A">Doom-shrooms destroy everything in a large area and leave a crater that can't be planted on.</font><p>Damage: <font color="#CC241D">massive</font><br>Range: <font color="#CC241D">all zombies in a huge area</font><br>Usage: <font color="#CC241D">single use, instant</font><br>Special: <font color="#CC241D">leaves a crater</font><br><font color="#8832aa">Sleeps during the day</font></p>"You're lucky I'm on your side," says Doom-shroom. "I could destroy everything you hold dear. It wouldn't be hard."`,
    InitTrigger() {
    },
    BirthStyle(c, d2, b, a) {
      oS.DKind ? (c.Sleep = 1, b.childNodes[1].src = c.PicArr[c.SleepGif]) : (c.Sleep = 0, c.getHurt = function() {
      }, b.childNodes[1].src = "images/Plants/DoomShroom/BeginBoom.gif", c.NormalAttack(d2));
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
    },
    WakeUP(a) {
      var b = a.id;
      a.Sleep = 0;
      a.getHurt = function() {
      };
      $(b).childNodes[1].src = "images/Plants/DoomShroom/BeginBoom.gif";
      a.NormalAttack(b);
    },
    NormalAttack(a) {
      oSym.addTask(
        50,
        (c) => {
          PlaySound2("doomshroom");
          var d2 = $P[c];
          var q = c + "_Boom";
          if (d2) {
            var g = $(c);
            var l = d2.R;
            var h = l > 3 ? l - 2 : 1;
            var f = Math.min(oS.R, l + 2);
            var n = d2.pixelLeft - 240;
            var m = d2.pixelRight + 240;
            var e;
            var k;
            var b = GetC(d2.AttackedLX);
            var o;
            var r = l + "_" + b;
            var j2 = oGd.$;
            do {
              k = (e = oZ.getArZ(n, m, h)).length;
              while (k--) {
                e[k].getExplosion();
              }
            } while (h++ < f);
            d2.Die();
            (o = j2[r + "_0"]) && o.Die();
            (o = j2[r + "_2"]) && o.Die();
            oGd.$Crater[r] = 2;
            NewEle(
              q,
              "div",
              "position:absolute;overflow:hidden;z-index:" + (d2.zIndex + 2) + ";width:283px;height:324px;left:" + (d2.pixelLeft - 80) + "px;top:" + (d2.pixelTop - 220) + "px;background:url(images/Plants/DoomShroom/Boom.png) no-repeat",
              0,
              EDPZ
            );
            oSym.addTask(
              20,
              (i) => {
                ClearChild(i);
              },
              [
                NewEle(
                  q,
                  "div",
                  "position:absolute;z-index:20;width:900px;height:600px;left:0;top:0;background:#FFF;*filter:alpha(opacity=50);opacity:.5",
                  0,
                  EDPZ
                )
              ]
            );
            ImgSpriter(
              q,
              c,
              [
                ["0 0", 10, 1],
                ["-283px 0", 10, 2],
                ["-566px 0", 10, 3],
                ["-849px 0", 10, 4],
                ["-1132px 0", 10, 5],
                ["-1415px 0", 10, 6],
                ["-1698px 0", 10, 7],
                ["-1981px 0", 10, 8],
                ["-2264px 0", 10, 9],
                ["-2547px 0", 10, -1]
              ],
              0,
              (i, p) => {
                ClearChild($(i));
                d2.setCrater(c + "_crater", l, b, d2.pixelLeft + 3, d2.pixelTop + 50);
              }
            );
          }
        },
        [a]
      );
    },
    setCrater(f, b, d2, e, c) {
      var a;
      switch (oGd.$LF[b]) {
        case 1:
          a = NewEle(
            f,
            "div",
            "position:absolute;z-index:" + (3 * b - 1) + ";overflow:hidden;background:url(images/Plants/DoomShroom/crater1" + oS.DKind + ".png) no-repeat;width:90px;height:61px;left:" + (e || GetX(d2) - 45) + "px;top:" + (c || GetY(b) - 30) + "px",
            0,
            EDPZ
          );
          break;
        case 2:
          a = NewEle(
            f,
            "div",
            "position:absolute;z-index:" + (3 * b - 1) + ";overflow:hidden;background:url(images/Plants/DoomShroom/crater2" + oS.DKind + ".png) no-repeat;width:85px;height:53px;left:" + (e || GetX(d2) - 42) + "px;top:" + (c || GetY(b) - 26) + "px",
            0,
            EDPZ
          );
          break;
        case 3:
          a = NewEle(
            f,
            "div",
            "position:absolute;z-index:" + (3 * b - 1) + ";overflow:hidden;background:url(images/Plants/DoomShroom/crater31.png) no-repeat;width:75px;height:77px;left:" + (e || GetX(d2) - 37) + "px;top:" + (c || GetY(b) - 19) + "px",
            0,
            EDPZ
          );
          break;
        default:
      }
      oSym.addTask(
        9e3,
        (g) => {
          var h = b + "_" + d2;
          g.style.backgroundPosition = "100% 0";
          oGd.$Crater[h] = 1;
          oSym.addTask(
            9e3,
            (i, j2) => {
              ClearChild(i);
              delete oGd.$Crater[j2];
            },
            [g, h]
          );
        },
        [a]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oFlowerVase.js
  var oFlowerVase = InheritO(CPlants, {
    EName: "oFlowerVase",
    CName: "Vase",
    // ID 中文名
    SunNum: 0,
    coolTime: 0,
    // 阳光 冷却时间
    canEat: 0,
    Stature: -1,
    // 是否可以被吃 身高
    HP: 10,
    width: 89,
    height: 95,
    beAttackedPointR: 53,
    // 血量 宽度 高度 判定点
    PotSize: 0,
    XRay: 0,
    CardTime: 1500,
    // 花瓶种类 是否透视 卡片冷却时间
    Ele: null,
    ImgEle: null,
    EleBG: null,
    EleCard: null,
    EleClick: null,
    // 透视状态下背景Ele 透视状态下图片Ele
    VaseValue: null,
    // 花瓶本身数据，格式: { "Type": "Plants | Zombie | SunNum", "Value": oSunFlower | oZombie | 300, }
    AutoSetXRay: true,
    AutoJoker: true,
    AutoSummonBase: true,
    BasePlant: null,
    // 是否自动改变XRay 小丑是否自爆 是否自动生成底座（如在河里生成睡莲）底座植物
    AudioArr: ["VaseBreaking0", "VaseBreaking1", "VaseBreaking2", "VaseBreaking3"],
    PicArr: ["images/interface/Scary_Pot.png", "images/interface/Scary_Pot.png", "images/interface/Scary_Pot.png", "images/interface/Scary_Pot.png"],
    Tooltip: "Break me!",
    Produce: "Beat me, hate me, you can never break me!",
    SetStyle(Kind) {
      var self = this;
      var { XRay } = self;
      var PLeft = Kind * 80;
      var PRight = PLeft + 80;
      self.PotSize = Kind;
      SetStyle(self.ImgEle, {
        // 花盆本体的图片
        clip: "rect(101px, " + PRight + "px, 202px, " + PLeft + "px)",
        top: "-101px",
        left: -80 * Kind + "px"
      });
      SetStyle(self.EleBG, {
        // 花盆透视时的图层
        clip: "rect(0px, " + PRight + "px, 101px, " + PLeft + "px)",
        top: "0px",
        left: -80 * Kind + "px"
      });
      self.SetXRay(XRay);
    },
    SetXRay(TurnOn) {
      var self = this;
      var XRay = !!TurnOn;
      self.XRay = XRay;
      SetAlpha(self.EleBG, XRay * 100, XRay * 1);
      SetAlpha(self.EleCard, XRay * 100, XRay * 1);
    },
    InitImage(Kind, XRay) {
      var self = this;
      var ID = self.id;
      var { Ele } = self;
      var { ImgEle } = self;
      var { EleBG } = self;
      var { EleCard } = self;
      if (!Ele) {
        self.Ele = Ele = $(ID);
      }
      if (!ImgEle) {
        self.ImgEle = ImgEle = Ele.childNodes[1];
      }
      if (!EleBG) {
        self.EleBG = EleBG = self.ImgEle.cloneNode(false), Ele.appendChild(EleBG);
      }
      if (!EleCard) {
        self.EleCard = EleCard = NewEle("", "img", "", {}, Ele);
      }
      if (!XRay) {
        XRay = self.XRay;
      }
      if (!Kind) {
        Kind = self.PotSize;
      }
      var selfValue = self.VaseValue || {};
      var VType = selfValue.Type || "Plants";
      var VValue = selfValue.Value || (VType === "SunNum" ? 50 : VType === "Plants" ? oPeashooter : oZombie);
      switch (VType) {
        case "Plants":
          EleCard.style = "clip:rect(auto,auto,40px,auto);width:70px;height:80px;top:25px;left:5.5px;";
          EleCard.src = VValue.prototype.PicArr[VValue.prototype.CardGif];
          break;
        case "Zombie":
          if ($User.Client.Mobile) {
            EleCard.style = "clip:rect(auto,auto,40px,auto);width:70px;height:80px;top:25px;left:5.5px;";
            EleCard.src = VValue.prototype.PicArr[VValue.prototype.CardGif];
          } else {
            var PT = VValue.prototype;
            var ZWidth = PT.beAttackedPointR - PT.beAttackedPointL;
            var ZHeight = PT.height - PT.GetDTop;
            var MaxW = 60;
            var MaxH = 75;
            var K = MaxW / MaxH;
            var EK;
            var ELeft = 0;
            var ETop = 0;
            var LPoint = PT.beAttackedPointL;
            if (ZWidth > ZHeight) {
              EK = ZWidth / MaxW, ZHeight /= EK, ZWidth = MaxW;
            } else if (ZHeight > ZWidth) {
              EK = ZHeight / MaxH, ZWidth /= EK, ZHeight = MaxH;
            }
            ELeft = 20 / 2 + -LPoint / EK + (MaxW - ZWidth) / 2, ETop = 15 / 2 + (MaxH - ZHeight) / 2;
            EleCard.style = "top:" + ETop + "px;left:" + ELeft + "px;width:" + PT.width / EK + "px;height:" + PT.height / EK + "px;";
            EleCard.src = VValue.prototype.PicArr[VValue.prototype.StaticGif];
          }
          break;
        case "SunNum":
          EleCard.style = "left:10px;top:12.5px;width:64px;height:64px;";
          EleCard.src = "images/interface/Sun.gif";
          break;
      }
      self.SetStyle(Kind), self.SetXRay(XRay);
    },
    BirthStyle(self, Id, Ele, Style) {
      var Dom = Ele.childNodes[1];
      Dom.src = self.PicArr[self.NormalGif], Dom.style.height = "202px";
      self.Ele = Ele, EditEle(Ele, { id: Id }, Style, EDPZ);
      self.InitImage(self.PotSize, self.XRay), self.FreshXRay(true);
    },
    PrivateBirth(self) {
      var Id = self.id;
      var { Ele } = self;
      var ClickEle = self.EleClick = NewEle(
        "dCheck_" + Id,
        "div",
        "left:" + Ele.style.left + ";top:" + Ele.style.top + ";position:absolute;width:80px;height:101px;background:#FFF;filter:alpha(opacity=0);opacity:0;z-index:150;cursor:url(images/interface/Pointer.cur),pointer",
        {
          onclick() {
            self.Die();
          },
          onmouseover() {
            Ele.style.filter = "brightness(150%)";
            self.EleCard.style.filter = "brightness(70%)";
          },
          onmouseout() {
            Ele.style.filter = "brightness(100%)";
            self.EleCard.style.filter = "brightness(100%)";
          }
        },
        EDAll
      );
      self.ControlBase("Summon", "Auto");
      self.VaseValue = self.VaseValue || { Type: "SunNum", Value: 50 };
    },
    getHurt(a, b, c) {
      b !== 2 && this.Die();
    },
    // 受伤判定，目前是冰车不会破坏罐子，以后如果有巨人这里是需要修改的
    BoomDie() {
      this.Die(null, false);
    },
    // 爆炸后，直接生成，不播放音效
    PrivateDie() {
    },
    InitTrigger() {
    },
    // 特殊死亡
    Die(ImgSave, OnAudio) {
      var self = this;
      var ID = self.id;
      self.oTrigger && oT.delP(self), self.HP = 0;
      delete $P[ID], delete oGd.$[self.R + "_" + self.C + "_" + self.PKind];
      $P.length -= 1;
      !ImgSave && ClearChild(self.Ele);
      if (OnAudio !== false) {
        PlaySound2(self.AudioArr[Math.floor(Math.random() * self.AudioArr.length)]);
      }
      self.ControlBase("Delete", "Auto");
      ClearChild(self.EleClick), self.PlaceItem();
    },
    PlaceItem() {
      var self = this;
      var ID = self.id;
      var Val = self.VaseValue;
      var { Type } = Val;
      var { Value } = Val;
      switch (Type) {
        case "Plants":
          AppearCard(GetX(self.C) - self.width / 2, GetY(self.R) - 30, Value, 0, self.CardTime);
          break;
        case "Zombie":
          Value = new Value(), ++oP.NumZombies;
          asyncInnerHTML(
            Value.CustomBirth(self.R, self.C, 0, "auto"),
            (n, m) => {
              EDPZ.appendChild(n), m.Birth();
              if (m.EName === "oJackinTheBoxZombie" && self.AutoJoker) {
                m.OpenBox(m.id);
              }
            },
            Value
          );
          break;
        case "SunNum":
          if (Value > 500) {
            AppearSun(GetX(self.C) - self.width / 2, GetY(self.R) - 30, Value - 500, 0), Value = 500;
          }
          while (Value > 25) {
            AppearSun(GetX(self.C) - self.width / 2, GetY(self.R) - 30, 25, 0), Value -= 25;
          }
          AppearSun(GetX(self.C) - self.width / 2, GetY(self.R) - 30, Value, 0), Value = 0;
          break;
      }
    },
    ControlBase(Type, Ticket) {
      var BaseList = [oFlowerPot, oLilyPad];
      var LastBase = null;
      var self = this;
      if (self.BasePlant && $P[self.BasePlant.id]) {
        self.BasePlant.canEat = true;
      }
      if (Ticket === "Auto" && !self.AutoSummonBase) {
        return;
      }
      switch (Type) {
        case "Summon":
          self.ControlBase("Delete", "Auto");
          if (self.CanGrow([], self.R, self.C)) {
            break;
          }
          for (var Index in BaseList) {
            if (BaseList[Index].prototype.CanGrow([], self.R, self.C)) {
              LastBase = BaseList[Index];
            }
          }
          if (LastBase) {
            CustomSpecial(LastBase, self.R, self.C);
            self.BasePlant = LastBase = oGd.$[self.R + "_" + self.C + "_0"];
            LastBase.canEat = false;
          }
          break;
        case "Delete":
          if (!self.BasePlant || !$P[self.BasePlant.id]) {
            break;
          }
          self.BasePlant.Die();
          break;
      }
    },
    FreshXRay(OnlySelf) {
      var self = this;
      var Ground = oGd.$;
      var R = self.R - 1;
      var C = self.C - 1;
      var Arr = [0, 1, 2];
      var Str;
      var Pla = oGd.$Plantern;
      if (OnlySelf) {
        if (self.AutoSetXRay === false) {
          return;
        }
        self.SetXRay(false);
        for (var RQ in Arr) {
          for (var CQ in Arr) {
            if (Pla[1 * RQ + R + "_" + (1 * CQ + C)]) {
              self.SetXRay(true);
            }
          }
        }
      } else {
        for (var Q in Ground) {
          if (Ground[Q] && Ground[Q].EName === "oFlowerVase") {
            Ground[Q].FreshXRay(true);
          }
        }
      }
    },
    /*
        函数介绍: 直接在 (R, C) 位置根据你的信息生成一个罐子，此属性会创建一个新的罐子
        使用说明: 
            SetR: 行, SetC: 列
            VaseColor: 罐子颜色 0普通 1绿色 2僵尸
            VaseValue: 花瓶内容信息，格式 { "Type": "Plants | Zombie | SunNum", "Value": oSunFlower | oZombie | 300, }	
            SpecialFunc: 生成前调用的函数（可选）	
        执行成功后会返回该花瓶的信息。
    */
    SpecialBirth(SetR, SetC, VaseColor, VaseValue, SpecialFunc) {
      var Obj = new oFlowerVase();
      Obj.PotSize = VaseColor, Obj.VaseValue = VaseValue;
      if (SpecialFunc) {
        SpecialFunc(Obj);
      }
      Obj.Birth(GetX(SetC), GetY(SetR), SetR, SetC, [], null);
      return Obj;
    },
    /*
        函数介绍: 判断场上是否满足普通砸罐子关卡通关条件
        通关条件: 场地上没有罐子、且场地上没有僵尸
    */
    GetLevelStatus() {
      for (var O in $P) {
        if ($P[O].EName === "oFlowerVase") {
          return false;
        }
      }
      for (var O in $Z) {
        if ($Z[O].PZ !== 0) {
          return false;
        }
      }
      return true;
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oGarlic.js
  var oGarlic = InheritO(CPlants, {
    EName: "oGarlic",
    CName: "Garlic",
    width: 60,
    height: 59,
    beAttackedPointR: 40,
    SunNum: 50,
    HP: 400,
    BookHandPosition: "49% 67%",
    PicArr: [
      "images/Card/Plants/Garlic.png",
      "images/Plants/Garlic/0.gif",
      "images/Plants/Garlic/Garlic.gif",
      "images/Plants/Garlic/Garlic_body2.gif",
      "images/Plants/Garlic/Garlic_body3.gif"
    ],
    Tooltip: "Diverts zombies into other lanes",
    Produce: `<font color="#28325A">Garlic diverts zombies into other lanes.</font><p>Usage: <font color="#CC241D">on contact</font><br>Special: <font color="#CC241D">diverts zombies into other lanes</font><p>Lane-diversion isn't just Garlic's profession. It's his passion. He carries an advanced Doctorate in Redirection from the Brussels University. He'll talk all day about lane vectors and repulse arrays. He even pushes things into alternate avenues at home. Somehow his wife puts up with it.`,
    CanGrow(c, b, f) {
      var a = b + "_" + f;
      var d2 = c[1];
      var e = oS.ArP;
      return e ? oGd.$LF[b] === 1 ? f > 0 && f < e.ArC[1] && !(oGd.$Crater[a] || oGd.$Tombstones[a] || d2) : c[0] && !d2 : d2 && d2.EName === "oGarlic" ? 1 : oGd.$LF[b] === 1 ? !(f < 1 || f > 9 || oGd.$Crater[a] || oGd.$Tombstones[a] || d2) : c[0] && !d2;
    },
    InitTrigger() {
    },
    HurtStatus: 0,
    getHurt(e, b, a) {
      let yuckrng = Math.floor(Math.random() * 2) + 1;
      if (yuckrng === 1) {
        PlaySound2("yuck");
      } else if (yuckrng === 2) {
        PlaySound2("yuck2");
      }
      var c = this;
      var d2 = $(c.id).childNodes[1];
      !(b % 3) ? (c.HP -= 20) < 1 ? c.Die() : (e.ChangeR({
        R: c.R
      }), c.HP < 134 ? c.HurtStatus < 2 && (c.HurtStatus = 2, d2.src = "images/Plants/Garlic/Garlic_body3.gif") : c.HP < 267 && c.HurtStatus < 1 && (c.HurtStatus = 1, d2.src = "images/Plants/Garlic/Garlic_body2.gif")) : c.Die(1);
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oGatlingPea.js
  var oGatlingPea = InheritO(oPeashooter2, {
    EName: "oGatlingPea",
    CName: "Gatling Pea",
    width: 88,
    height: 84,
    beAttackedPointR: 68,
    SunNum: 250,
    BookHandPosition: "51% 57%",
    PicArr: [
      "images/Card/Plants/GatlingPea.png",
      "images/Plants/GatlingPea/0.gif",
      "images/Plants/GatlingPea/GatlingPea.gif",
      "images/Plants/PB00.gif",
      "images/Plants/PeaBulletHit.gif"
    ],
    AudioArr: ["splat1", "splat2", "splat3", "plastichit", "shieldhit", "shieldhit2"],
    Tooltip: 'shoots four peas at a time <p> <font color="red">(requires repeater)</font>',
    Produce: `<font color="#28325A">Gatling Peas shoot four peas at a time.</font><p>Damage: <font color="#CC241D">normal (for each pea)</font><br>Firing Speed: <font color="#CC241D">4x</font><br>Must be planted on repeaters<p>Gatling Pea's parents were concerned when he announced his intention to join the military. "But honey, it's so dangerous!" they said in unison. Gatling Pea refused to budge. "Life is dangerous," he replied, eyes glinting with steely conviction.`,
    PrivateBirth(c) {
      var b = c.AttackedLX;
      var a = b - 40;
      c.BulletClass = NewO({
        X: b,
        R: c.R,
        D: 0,
        Attack: 20,
        Kind: c.BKind,
        ChangeC: 0,
        pixelLeft: a,
        F: oGd.MB1
      });
      c.BulletEle = NewImg(0, c.PicArr[3], "left:" + a + "px;top:" + (c.pixelTop + 8) + "px;visibility:hidden;z-index:" + (c.zIndex + 2));
    },
    CanGrow(b, a, d2) {
      var c = b[1];
      return c && c.EName === "oRepeater";
    },
    NormalAttack1: oPeashooter2.prototype.NormalAttack,
    NormalAttack(a) {
      this.NormalAttack1();
      const repeatAttack = function(d2, b) {
        var c = $P[d2];
        c && c.NormalAttack1();
        --b && oSym.addTask(15, repeatAttack, [d2, b]);
      };
      oSym.addTask(15, repeatAttack, [this.id, 3]);
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oGloomShroom.js
  var oGloomShroom = InheritO(oFumeShroom, {
    EName: "oGloomShroom",
    CName: "Gloom-shroom",
    width: 112,
    height: 81,
    beAttackedPointR: 92,
    SunNum: 150,
    BookHandPosition: "47% 60%",
    PicArr: [
      "images/Card/Plants/GloomShroom.png",
      "images/Plants/GloomShroom/0.gif",
      "images/Plants/GloomShroom/GloomShroom.gif",
      "images/Plants/GloomShroom/GloomShroomSleep.gif",
      "images/Plants/GloomShroom/GloomShroomAttack.gif",
      "images/Plants/GloomShroom/GloomShroomBullet.gif"
    ],
    AudioArr: ["kernelpult", "kernelpult2"],
    Tooltip: 'Releases heavy fumes in an area around itself  <p> <font color="red">(requires fume-shroom)</font>',
    Produce: `<font color="#28325A">Gloom-shrooms release heavy fumes in an area around themselves.</font><p>Must be planted on fume-shrooms<p>"I've always enjoyed releasing heavy fumes," says Gloom Shroom. "I know a lot of people aren't cool with that. They say it's rude or that it smells bad. All I can say is, would you rather have your brain eaten by zombies?"`,
    CanGrow(b, a, d2) {
      var c = b[1];
      return c && c.EName === "oFumeShroom";
    },
    BirthStyle(c, d2, b, a) {
      oGd.$[c.R + "_" + c.C + "_1"] && oGd.$[c.R + "_" + c.C + "_1"].Sleep && (c.canTrigger = 0, c.Sleep = 1, b.childNodes[1].src = c.PicArr[3]);
      EditEle(b, { id: d2 }, a, EDPZ);
    },
    GetDX() {
      return -58;
    },
    PrivateBirth(b) {
      var a = b.id;
      NewEle(
        a + "_Bullet",
        "div",
        "position:absolute;visibility:hidden;width:210px;height:200px;left:" + (b.pixelLeft - 60) + "px;top:" + (b.pixelTop - 65) + "px;background:url(images/Plants/GloomShroom/GloomShroomBullet.gif);z-index:" + (b.zIndex + 1),
        0,
        EDPZ
      );
    },
    PrivateDie(a) {
      ClearChild($(a.id + "_Bullet"));
    },
    getTriggerRange(c, d2, e) {
      var f = GetX(this.C);
      var b = this.MinX = f - 120;
      var a = this.MaxX = f + 120;
      return [[b, a, 0]];
    },
    getTriggerR(c) {
      var b = this.MinR = c > 2 ? c - 1 : 1;
      var a = this.MaxR = c < oS.R ? Number(c) + 1 : c;
      return [b, a];
    },
    NormalAttack() {
      var k = this;
      var g;
      var f = k.MaxR;
      var c = k.MinX;
      var b = k.MaxX;
      var e;
      var h;
      var a;
      var j2 = k.id;
      var d2 = $(j2);
      var l = j2 + "_Bullet";
      for (g = k.MinR; g <= f; g++) {
        e = oZ.getArZ(c, b, g);
        for (h = e.length; h--; (a = e[h]).Altitude < 2 && a.getHit1(a, 80)) {
        }
      }
      oSym.addTask(
        100,
        function soundLoop(i) {
          PlaySound2(["kernelpult", "kernelpult2"][Math.floor(Math.random() * 2)]);
          --i && oSym.addTask(100, soundLoop, [i]);
        },
        [4]
      );
      d2.childNodes[1].src = "images/Plants/GloomShroom/GloomShroomAttack.gif";
      SetVisible($(l));
      ImgSpriter(
        l,
        j2,
        [
          ["0 0", 9, 1],
          ["0 -200px", 9, 2],
          ["0 -400px", 9, 3],
          ["0 -600px", 9, 4],
          ["0 -800px", 9, 5],
          ["0 -1000px", 9, 6],
          ["0 -1200px", 9, 7],
          ["0 -1400px", 9, 8],
          ["0 -1600px", 9, 9],
          ["0 -1800px", 9, 10],
          ["0 -2000px", 9, 11],
          ["0 -2200px", 9, -1]
        ],
        0,
        (m, n) => {
          var i = $(n);
          $P[n] && (i.childNodes[1].src = "images/Plants/GloomShroom/GloomShroom.gif");
          SetHidden($(m));
        }
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oGoldenPrize.js
  var oGoldenPrize = InheritO(CPlants, {
    EName: "oGoldenPrize",
    CName: "Golden Trophy",
    PicArr: ["images/interface/0.gif", "images/interface/0.gif"],
    Tooltip: "You win!"
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oGraveBuster.js
  var oGraveBuster = InheritO(CPlants, {
    EName: "oGraveBuster",
    CName: "Grave Buster",
    width: 99,
    height: 106,
    beAttackedPointR: 70,
    SunNum: 75,
    BookHandBack: "Night",
    canEat: 0,
    BookHandPosition: "48% 97%",
    PicArr: ["images/Card/Plants/GraveBuster.png", "images/Plants/GraveBuster/0.gif", "images/Plants/GraveBuster/GraveBuster.gif" + $Random + Math.random()],
    AudioArr: ["gravebusterchomp"],
    CanGrow(b, a, d2) {
      var c = oS.ArP;
      return c ? d2 > 0 && d2 < c.ArC[1] && a + "_" + d2 in oGd.$Tombstones && !b[1] : a + "_" + d2 in oGd.$Tombstones && !b[1];
    },
    getShadow(a) {
      return "left:" + (a.width * 0.5 - 48) + "px;top:" + a.height + "px";
    },
    BirthStyle(c, d2, b, a) {
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
    },
    GetDY(b, c, a) {
      return -30;
    },
    InitTrigger() {
    },
    Tooltip: "Plant it on a grave to remove the grave",
    Produce: `<font color="#28325A">Plant Grave Busters on graves to remove the graves.</font><p>Usage: <font color="#CC241D">single use, must be planted on graves</font><br>Special: <font color="#CC241D">removes graves</font></p>Despite Grave Buster's fearsome appearance, he wants everyone to know that he loves kittens and spends his off hours volunteering at a local zombie rehabilitation center. "It's just the right thing to do," he says.`,
    PrivateBirth(a) {
      PlaySound2("gravebusterchomp");
      oSym.addTask(
        420,
        (b) => {
          var e = $P[b];
          var c;
          var d2;
          var f;
          e && (d2 = e.R, f = e.C, delete oGd.$Tombstones[c = d2 + "_" + f], e.Die(), ClearChild($("dTombstones" + c)), oS.StaticCard && AppearSun(Math.floor(GetX(f) + Math.random() * 41), GetY(d2), 25, 0));
        },
        [a.id]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oPuffShroom.js
  var oPuffShroom = InheritO(oFumeShroom, {
    EName: "oPuffShroom",
    CName: "Puff-shroom",
    width: 40,
    height: 66,
    beAttackedPointL: 15,
    beAttackedPointR: 25,
    SunNum: 0,
    Stature: -1,
    BookHandPosition: "49% 60%",
    PicArr: [
      "images/Card/Plants/PuffShroom.png",
      "images/Plants/PuffShroom/0.gif",
      "images/Plants/PuffShroom/PuffShroom-HD.webp",
      "images/Plants/PuffShroom/PuffShroomSleep.gif",
      "images/Plants/ShroomBullet.gif",
      "images/Plants/ShroomBulletHit.gif"
    ],
    AudioArr: ["puff"],
    Tooltip: "Shoots short-ranged spores at the enemy",
    Produce: `<font color="#28325A">Puff-shrooms are cheap, but can only fire a short distance.</font><p>Damage: <font color="#CC241D">normal</font><br>Range: <font color="#CC241D">short</font><br><font color="#8832aa">Sleeps during the day</font></p>"I only recently became aware of the existence of zombies," says Puff-shroom. "Like many fungi, I'd just assumed they were fairy tales or movie monsters. This whole experience has been a huge eye-opener for me."`,
    GetDX: CPlants.prototype.GetDX,
    getTriggerRange(a, b, c) {
      return [[b, Math.min(c + 250, oS.W), 0]];
    },
    PrivateBirth(a) {
      a.BulletEle = NewImg(
        0,
        "images/Plants/ShroomBullet.gif",
        "left:" + (a.AttackedLX - 46) + "px;top:" + (a.pixelTop + 40) + "px;visibility:hidden;z-index:" + (a.zIndex + 2)
      );
    },
    PrivateDie(a) {
      a.BulletEle = null;
    },
    NormalAttack() {
      PlaySound2("puff");
      var b = this;
      var c = "PSB" + Math.random();
      var a = b.AttackedLX;
      EditEle(
        b.BulletEle.cloneNode(false),
        {
          id: c
        },
        0,
        EDPZ
      );
      oSym.addTask(
        15,
        (e) => {
          var d2 = $(e);
          d2 && SetVisible(d2);
        },
        [c]
      );
      const moveBullet = function(j2, d2, e, f, g) {
        var i = GetC(e);
        var h = oZ.getZ0(e, f);
        h && h.Altitude === 1 ? (h.getPea(h, 20, 0), SetStyle(d2, {
          left: g + 38 + "px"
        }).src = "images/Plants/ShroomBulletHit.gif", oSym.addTask(10, ClearChild, [d2])) : (e += 5) < oS.W ? (d2.style.left = (g += 5) + "px", oSym.addTask(1, moveBullet, [j2, d2, e, f, g])) : ClearChild(d2);
      };
      oSym.addTask(1, moveBullet, [c, $(c), a, b.R, a - 46]);
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oGun.js
  var oGun = InheritO(oPuffShroom, {
    EName: "oGun",
    CName: "Soak-shroom",
    Sleep: 0,
    width: 100,
    height: 100,
    beAttackedPointL: 15,
    beAttackedPointR: 25,
    BookHandBack: "Undersea",
    SunNum: 25,
    BookHandPosition: "49% 72%",
    PicArr: [
      "images/Card/Plants/gun.png",
      "images/Plants/gun/0.gif",
      "images/Plants/gun/SeaShroom.gif",
      "images/Plants/gun/SeaShroomSleep.gif",
      "images/Plants/gun/ShroomBullet.gif",
      "images/Plants/gun/ShroomBulletHit.gif"
    ],
    CanGrow(e, d2, f) {
      var c = d2 + "_" + f;
      var b = oGd.$LF[d2];
      var a = f < 1 || f > 9;
      return b % 2 ? b < 3 ? !(a || e[1] || e[2] || e[0] || oGd.$Crater[c] || oGd.$Tombstones[c]) : !(a || e[0] || oGd.$Crater[c]) : 0;
    },
    Tooltip: "Light aquatic attacker",
    Produce: `<font color="#28325A">Soak-shrooms are pretty cheap, but have a short range.</font><p>Damage: <font color="#CC241D">low</font><br>Range: <font color="#CC241D">short</font></p>Inhale, exhale; this anemone's unlocked zen breathing from ancient scrolls, training nonstop to blast its watergun past three tiles. Still a long shot, but its focus? Undeniable.`,
    PrivateBirth(a) {
      a.BulletEle = NewImg(
        0,
        "images/Plants/gun/ShroomBullet.gif",
        "left:" + (a.AttackedLX - 46) + "px;top:" + (a.pixelTop + 40) + "px;visibility:hidden;z-index:" + (a.zIndex + 2)
      );
    },
    BirthStyle(c, d2, b, a) {
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
    },
    PrivateDie(a) {
      a.BulletEle = null;
    },
    NormalAttack() {
      PlaySound2("puff");
      var k = this;
      var b = this;
      var c = "PSB" + Math.random();
      var a = b.AttackedLX;
      j = k.id, d = $(j), EditEle(
        b.BulletEle.cloneNode(false),
        {
          id: c
        },
        0,
        EDPZ
      );
      oSym.addTask(
        15,
        (e) => {
          var d2 = $(e);
          d2 && SetVisible(d2);
        },
        [c]
      );
      const moveBullet = function(j2, d2, e, f, g) {
        var i = GetC(e);
        var h = oZ.getZ0(e, f);
        h && h.Altitude === 1 ? (h.getPea(h, 20, 0), SetStyle(d2, {
          left: g + 38 + "px"
        }).src = "images/Plants/gun/ShroomBulletHit.gif", oSym.addTask(10, ClearChild, [d2])) : (e += 5) < oS.W ? (d2.style.left = (g += 5) + "px", oSym.addTask(1, moveBullet, [j2, d2, e, f, g])) : ClearChild(d2);
      };
      oSym.addTask(1, moveBullet, [c, $(c), a, b.R, a - 46]);
      d.childNodes[1].src = "images/Plants/gun/SeaShroomShoot.gif";
      ImgSpriter(
        k.id,
        j,
        [
          ["0 0", 9, 1],
          ["0 -200px", 9, 2],
          ["0 -400px", 9, 3],
          ["0 -600px", 9, 4],
          ["0 -800px", 9, 5],
          ["0 -1000px", 9, 6],
          ["0 -1200px", 9, 7],
          ["0 -1400px", 9, 8],
          ["0 -1600px", 9, 9],
          ["0 -1800px", 9, 10],
          ["0 -2000px", 9, 11],
          ["0 -2200px", 9, -1]
        ],
        0,
        (m, n) => {
          var i = $(n);
          $P[n] && (i.childNodes[1].src = "images/Plants/gun/SeaShroom.gif");
        }
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oHugeNutBowling.js
  var oHugeNutBowling = InheritO(oNutBowling, {
    EName: "oHugeNutBowling",
    CName: "Giant Wall-nut",
    width: 142,
    height: 142,
    beAttackedPointL: 5,
    beAttackedPointR: 137,
    HP: 8e3,
    Stature: 1,
    PicArr: ["images/Card/Plants/HugeWallNut.png", "images/Plants/WallNut/2.webp", "images/Plants/WallNut/2.webp"],
    PrivateBirth(a) {
      PlaySound2("bowling");
      EditEle($(a.id).childNodes[1], {
        style: `animation: hugeWallnutSpin ${1.25 * ($User.Visitor.TimeStep / 10)}s linear infinite`
      });
      (function moveItem1(b, c, n, m, e, g) {
        var d2 = oZ.getArZ(n, m, e);
        var f = d2.length;
        var k;
        var j2;
        var l = b.R;
        var h = b.C;
        while (f--) {
          (k = d2[f]).getCrushed(b) && k.CrushDie();
        }
        n > c ? b.Die() : (j2 = GetC(b.pixelRight += 2), b.AttackedLX = n += 2, b.AttackedRX = m += 2, g.style.left = (b.pixelLeft += 2) + "px", j2 !== h && (b.C = j2, oGd.del({
          R: l,
          C: h,
          PKind: 1
        }), oGd.add(b, l + "_" + j2 + "_1")), oSym.addTask(1, moveItem1, [b, c, n, m, e, g]));
      })(a, oS.W, a.AttackedLX, a.AttackedRX, a.R, $(a.id));
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oHypnoShroom.js
  var oHypnoShroom = InheritO(oFumeShroom, {
    EName: "oHypnoShroom",
    CName: "Hypno-shroom",
    width: 71,
    height: 78,
    beAttackedPointL: 10,
    beAttackedPointR: 61,
    SunNum: 75,
    coolTime: 30,
    HP: 0,
    BookHandPosition: "48% 61%",
    PicArr: [
      "images/Card/Plants/HypnoShroom.png",
      "images/Plants/HypnoShroom/0.gif",
      "images/Plants/HypnoShroom/HypnoShroom.gif",
      "images/Plants/HypnoShroom/HypnoShroomSleep.gif"
    ],
    Tooltip: "Makes a zombie fight for you",
    Produce: `<font color="#28325A">When eaten, Hypno-shrooms will make a zombie turn around and fight for you.</font><p>Usage: <font color="#CC241D">single use, on contact</font><br>Special: <font color="#CC241D">makes a zombie fight for you</font><br><font color="#8832aa">Sleeps during the day</font></p>"Zombies are our friends," asserts Hypno-shroom. "They're badly misunderstood creatures who play a valuable role in our ecology. We can and should do more to bring them round to our way of thinking."`,
    InitTrigger() {
    },
    getHurt(d2, b, a) {
      var c = this;
      switch (b) {
        case 3:
          (c.HP -= a) < 1 && c.Die();
          break;
        case 0:
          !c.Sleep && d2.bedevil(d2);
          d2.EleBody.style.filter += " hue-rotate(180deg) saturate(2)";
          PlaySound2("mindcontrolled");
          c.Die();
          break;
        default:
          c.Die(1);
      }
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oILilyPad.js
  var oILilyPad = InheritO(oFlowerPot2, {
    BookHandBack: "Pool",
    Stature: -2,
    EName: "oILilyPad",
    CName: "LilyPad",
    width: 79,
    height: 58,
    beAttackedPointR: 59,
    HP: 1e3,
    PicArr: ["images/Card/Plants/LilyPad.png", "images/Plants/LilyPad/0.gif", "images/Plants/LilyPad/LilyPad.gif"],
    getShadow(a) {
      return "left:-8px;top:25px";
    },
    CanGrow(c, b, d2) {
      var a = b + "_" + d2;
      return !(d2 < 1 || d2 > 9 || oGd.$LF[b] - 2 || c[0] || c[1] || oGd.$Crater[a] || oGd.$Tombstones[a]);
    },
    Tooltip: "Lilypads allow you to grow non-aquatic plants on them\u3002",
    Produce: 'Lilypads allow you to grow non-aquatic plants on top of them\u3002<p>Features:<font color="#CC241D">Non-aquatic plants can be planted on it<br>Must be planted on water</font></p>Lilypad never complains, it never wants to know what happened</font><br> Plant a plant on it and it wont say anything.</font><br>\uFF0CDoes it have any surprising ideas or terrible secrets?\uFF1F</font><br>Lotus Ye buries all these inside of her heart\u3002'
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oIPotatoMine.js
  var oIPotatoMine = InheritO(CPlants, {
    EName: "oIPotatoMine",
    CName: "Potato Mine",
    width: 75,
    height: 55,
    beAttackedPointR: 55,
    SunNum: 25,
    coolTime: 1,
    Stature: -1,
    HP: 13,
    CanGrow(c, b, e) {
      var a = b + "_" + e;
      var d2 = oS.ArP;
      return d2 ? oGd.$LF[b] === 1 ? e > 0 && e < d2.ArC[1] && !(oGd.$Crater[a] || oGd.$Tombstones[a] || c[1]) : c[0] && !c[1] : oGd.$LF[b] === 1 ? !(e < 1 || e > 9 || oGd.$Crater[a] || oGd.$Tombstones[a] || c[1]) : c[0] && !c[1];
    },
    PicArr: [
      "images/Card/Plants/PotatoMine.png",
      "images/Plants/PotatoMine/0.gif",
      "images/Plants/PotatoMine/PotatoMine-HD.webp",
      "images/Plants/PotatoMine/PotatoMineNotReady.gif",
      "images/Plants/PotatoMine/PotatoMine_mashed.gif",
      "images/Plants/PotatoMine/ExplosionSpudow.gif"
    ],
    Tooltip: "Explodes on contact, but takes time to arm itself",
    Produce: 'Potato mines are powerful, but they take time</font><br>to arm yourself. You should plant them in the way of zombies</font><br>, which explode when they are touched.<p>Harm:<font color="CC241D">huge</font><br>Scope:<font color="#CC241D">All zombies in a small area</font><br>Instructions:<font color="#CC241D">It takes some preparation time to use alone.</font></p>Some people say Potato Ray is lazy because he always puts everything</font><br>Save for last. Tudou Lei didnt have time to talk to them, he was busy with exams</font><br>Consider his investment strategy.',
    Status: 0,
    AudioArr: ["potato_mine"],
    canTrigger: 0,
    BirthStyle(d2, e, c, b, a) {
      c.childNodes[1].src = !a ? "images/Plants/PotatoMine/PotatoMine-HD.webp" : d2.Status = 1;
      d2.canTrigger = 1;
      d2.getHurt = d2.getHurt2;
      EditEle(
        c,
        {
          id: e
        },
        b,
        EDPZ
      );
    },
    getHurt2(d2, b, a) {
      var c = this;
      b > 2 ? (c.HP -= a) < 1 && c.Die() : c.NormalAttack(c.pixelLeft, c.pixelRight, c.R);
    },
    PrivateBirth(b, a) {
      !a && oSym.addTask(
        1500,
        (d2) => {
          var c = $P[d2];
          c && ($(d2).childNodes[1].src = "images/Plants/PotatoMine/PotatoMine-HD.webp", c.Status = 1, c.canTrigger = 1, c.getHurt = c.getHurt2);
        },
        [b.id]
      );
    },
    getTriggerRange(a, b, c) {
      return [[b, c, 0]];
    },
    TriggerCheck(e, c) {
      var a = this.R;
      var b = this.C;
      e.beAttacked && e.Altitude < 2 && !oGd.$[a + "_" + b + "_2"] && this.NormalAttack(this.pixelLeft, this.pixelRight, this.R);
    },
    NormalAttack(j2, h, e) {
      var g = this;
      var b = g.id;
      var d2 = $(b);
      var c = oZ.getArZ(j2, h, e);
      var f = c.length;
      var a;
      while (f--) {
        (a = c[f]).Altitude < 2 && a.getThump();
      }
      g.Die(1);
      PlaySound2("potato_mine");
      EditEle(
        d2.childNodes[1],
        {
          src: "images/Plants/PotatoMine/PotatoMine_mashed.gif"
        },
        {
          width: "132px",
          height: "93px",
          left: "-40px",
          top: "-20px"
        }
      );
      if (d2.childNodes[1].classList.contains("cardboard")) {
        NewImg(0, "images/Plants/PotatoMine/ExplosionSpudow.gif", "left:-90px;top:-40px", d2).classList.add("cardboard");
      } else {
        NewImg(0, "images/Plants/PotatoMine/ExplosionSpudow.gif", "left:-90px;top:-40px", d2);
      }
      oSym.addTask(
        200,
        (i) => {
          ClearChild(i.lastChild);
          oSym.addTask(100, ClearChild, [i]);
        },
        [d2]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oIceFumeShroom.js
  var oIceFumeShroom = InheritO(oFumeShroom, {
    EName: "oIceFumeShroom",
    CName: "Icy Fume-shroom",
    SunNum: 200,
    PicArr: [
      "images/Card/Plants/IcyFumeShroom.png",
      "images/Plants/IcyFumeShroom/0.gif",
      "images/Plants/IcyFumeShroom/FumeShroom.gif",
      "images/Plants/IcyFumeShroom/FumeShroomSleep.gif",
      "images/Plants/IcyFumeShroom/FumeShroomAttack.gif",
      "images/Plants/IcyFumeShroom/FumeShroomBullet.gif"
    ],
    Tooltip: "Shoots icy fumes that can pass through screen doors",
    Produce: `Fume-shroom's fumes can penetrate Screen Doors.<p>Harm:<font color="#CC241D">Normal, can penetrate Screen Doors</font><br>Scope:<font color="#CC241D">All zombies within the fumes<br>Sleeps during the day</font></p>\u201CI used to have a dead-end job producing yeast spores</font><br>for a bakery,\u201D said Fume-shroom. \u201CThen Puff-shroom, God</font><br>bless him, told me about this opportunity to blast zombies.</font><br>Now I really feel like I'm a completely different fungus.\u201D`,
    PrivateBirth(b) {
      var a = b.id;
      NewEle(
        a + "_Bullet",
        "div",
        "position:absolute;visibility:hidden;width:343px;height:62px;left:" + b.AttackedRX + "px;top:" + (b.pixelTop + 5) + "px;background:url(images/Plants/IcyFumeShroom/FumeShroomBullet.gif);z-index:" + (b.zIndex + 1),
        0,
        EDPZ
      );
    },
    NormalAttack() {
      PlaySound2("fume");
      var f = this;
      var d2 = oZ.getArZ(f.AttackedLX, Math.min(f.AttackedRX + 330, oS.W), f.R);
      var e = d2.length;
      var g;
      var c = f.id;
      var b = $(c);
      var a = c + "_Bullet";
      while (e--) {
        (g = d2[e]).Altitude < 2 && g.getSnowPea(g, 20);
      }
      b.childNodes[1].src = "images/Plants/IcyFumeShroom/FumeShroomAttack.gif";
      SetVisible($(a));
      ImgSpriter(
        a,
        c,
        [
          ["0 0", 9, 1],
          ["0 -62px", 9, 2],
          ["0 -124px", 9, 3],
          ["0 -186px", 9, 4],
          ["0 -248px", 9, 5],
          ["0 -310px", 9, 6],
          ["0 -372px", 9, 7],
          ["0 -434px", 9, -1]
        ],
        0,
        (i, j2) => {
          var h = $(j2);
          $P[j2] && (h.childNodes[1].src = "images/Plants/IcyFumeShroom/FumeShroom.gif", SetHidden($(i)));
        }
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oIceShroom.js
  var oIceShroom = InheritO(oFumeShroom, {
    EName: "oIceShroom",
    CName: "Ice-shroom",
    width: 83,
    height: 75,
    beAttackedPointR: 63,
    SunNum: 75,
    coolTime: 50,
    BookHandPosition: "48% 60%",
    PicArr: [
      "images/Card/Plants/IceShroom.png",
      "images/Plants/IceShroom/0.gif",
      "images/Plants/IceShroom/IceShroom.gif",
      "images/Plants/IceShroom/IceShroomSleep.gif",
      "images/Plants/IceShroom/Snow.gif",
      "images/Plants/IceShroom/icetrap.gif"
    ],
    AudioArr: ["frozen", "wakeup"],
    Tooltip: "Temporarily immobilizes all zombies on the screen",
    Produce: `<font color="#28325A">Ice-shrooms temporarily immobilize all zombies on the screen.</font><p>Damage: <font color="#CC241D">very light, immobilizes zombies</font><br>Range: <font color="#CC241D">all zombies on the screen</font><br>Usage: <font color="#CC241D">single use, instant</font><br><font color="#8832aa">Sleeps during the day</font></p>Ice-shroom frowns, not because he's unhappy or because he disapproves, but because of a childhood injury that left his facial nerves paralyzed.`,
    GetDX: CPlants.prototype.GetDX,
    GetDY: CPlants.prototype.GetDY,
    InitTrigger() {
    },
    PrivateDie(a) {
    },
    PrivateBirth(a) {
      !oS.DKind ? (a.NormalAttack(a.id), a.getHurt = function(d2, c, b) {
      }) : a.getHurt = CPlants.prototype.getHurt;
    },
    WakeUP(a) {
      var b = a.id;
      a.Sleep = 0;
      $(b).childNodes[1].src = "images/Plants/IceShroom/IceShroom.gif";
      a.NormalAttack(b);
    },
    NormalAttack(a) {
      oSym.addTask(
        100,
        (c) => {
          var f = $P[c];
          if (f) {
            PlaySound2("frozen");
            var e;
            var d2;
            var b = "Snow_" + Math.random();
            for (d2 in $Z) {
              (e = $Z[d2]).ZX < 901 && e.getFreeze(e, d2);
            }
            oSym.addTask(
              40,
              (g) => {
                ClearChild(g);
              },
              [
                NewEle(
                  b,
                  "div",
                  "position:absolute;left:0;top:0;width:900px;height:600px;z-index:10;filter:alpha(opacity=50);opacity:.5;background:#9CF url(images/Plants/IceShroom/Snow.gif) no-repeat scroll " + (f.pixelLeft - 197) + "px " + (f.pixelTop - 80) + "px",
                  0,
                  EDPZ
                )
              ]
            );
            f.Die();
          }
        },
        [a]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oJalapeno.js
  var oJalapeno = InheritO(oCherryBomb, {
    EName: "oJalapeno",
    CName: "Jalapeno",
    width: 68,
    height: 89,
    SunNum: 125,
    beAttackedPointR: 48,
    BookHandPosition: "50% 64%",
    PicArr: [
      "images/Card/Plants/Jalapeno.png",
      "images/Plants/Jalapeno/0.gif",
      "images/Plants/Jalapeno/Jalapeno.gif",
      "images/Plants/Jalapeno/JalapenoAttack.gif"
    ],
    AudioArr: ["jalapeno"],
    Tooltip: "Destroys an entire lane of zombies",
    Produce: `<font color="#28325A">Jalapenos destroy an entire lane of zombies.</font><p>Damage: <font color="#CC241D">massive</font><br>Range: <font color="#CC241D">all zombies in a lane</font><br>Usage: <font color="#CC241D">single use, instant</font></p>"NNNNNGGGGGG!!!!!!!!" Jalapeno says. He's not going to explode, not this time. But soon. Oh, so soon. It's close. He knows it, he can feel it, his whole life's been leading up to this moment.`,
    PrivateBirth(a) {
      oSym.addTask(
        40,
        (j2) => {
          var h = $P[j2];
          if (h) {
            PlaySound2("jalapeno");
            var b = $(j2);
            var f = h.R;
            var c = oZ.getArZ(100, oS.W, f);
            var e = c.length;
            var g = oGd.$Ice[f];
            var d2 = oGd.$Crater;
            while (e--) {
              c[e].getExplosion();
            }
            h.Die(1);
            EditEle(
              b.childNodes[1],
              {
                src: "images/Plants/Jalapeno/JalapenoAttack.gif"
              },
              {
                width: "755px",
                height: "131px",
                left: 120 - h.pixelLeft + "px",
                top: "-42px"
              }
            );
            oSym.addTask(135, ClearChild, [b]);
            ClearChild($("dIceCar" + f));
            if (g) {
              for (e = g[1]; e < 11; e++) {
                delete d2[f + "_" + e];
              }
            }
          }
        },
        [a.id]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oLaserBean.js
  var oLaserBean = InheritO(CPlants, {
    EName: "oLaserBean",
    CName: "Laser Bean",
    width: 80,
    height: 80,
    beAttackedPointR: 80,
    SunNum: 75,
    SunNum: 250,
    coolTime: 30,
    HP: 4e3,
    BookHandPosition: "-18.5% 65%",
    PicArr: [
      "images/Card/Plants/LaserBean.png",
      "images/Plants/LaserPea/0.gif",
      "images/Plants/LaserPea/LaserPea.gif",
      "images/Plants/LaserPea/LaserPeaSleep.gif",
      "images/Plants/LaserPea/LaserPeaAttack.gif",
      "images/Plants/LaserPea/LaserPeaBullet.gif"
    ],
    AudioArr: ["LaserBean"],
    Tooltip: "Fires a high-powered laser at an entire row of zombies",
    Produce: '<font color="#28325A">Laser Beans fire down a lane, hitting all zombies ahead of it.</font><p>Damage: <font color="#CC241D">normal, penetrates an entire lane</font><br>Range: <font color="#CC241D">all zombies in a lane</font><p>After a laser eye surgery had gone horribly right, Laser Bean gained a sense of purpose and a new-found affinity for competitive staring contests.',
    CheckLoop(b, c) {
      var a = this.id;
      this.NormalAttack(b);
      oSym.addTask(
        292,
        (e, f, h) => {
          var g;
          (g = $P[e]) && g.AttackCheck1(f, h);
        },
        [a, b, c]
      );
    },
    getShadow(a) {
      return "left:" + (a.width * 0.5 - 20) + "px;top:" + (a.height - 22) + "px";
    },
    GetDY(b, c, a) {
      return a[0] ? -18 : -10;
    },
    GetDX() {
      return -68;
    },
    PrivateBirth(b) {
      var a = b.id;
      NewEle(
        a + "_Bullet",
        "div",
        "position:absolute;visibility:hidden;width:343px;height:62px;left:" + b.AttackedRX + "px;top:" + (b.pixelTop + 5) + "px;background:url(images/Plants/LaserPea/LaserPeaBullet.gif);z-index:" + (b.zIndex + 1),
        0,
        EDPZ
      );
    },
    PrivateDie(a) {
      ClearChild($(a.id + "_Bullet"));
    },
    getTriggerRange(a, b, c) {
      return [[b, Math.min(c + 686, oS.W), 0]];
    },
    NormalAttack() {
      PlaySound2("LaserBean");
      var f = this;
      var d2 = oZ.getArZ(f.AttackedLX, Math.min(f.AttackedRX + 686, oS.W), f.R);
      var e = d2.length;
      var g;
      var c = f.id;
      var b = $(c);
      var a = c + "_Bullet";
      while (e--) {
        (g = d2[e]).Altitude < 2 && g.getHit1(g, 850);
      }
      b.childNodes[1].src = "images/Plants/LaserPea/LaserPeaAttack.gif";
      SetVisible($(a));
      ImgSpriter(
        a,
        c,
        [
          ["0 0", 4, 1],
          ["0 -62px", 4, 2],
          ["0 -124px", 5, 3],
          ["0 -186px", 5, 4],
          ["0 -248px", 5, 5],
          ["0 -310px", 6, 6],
          ["0 -372px", 6, 7],
          ["0 -434px", 7, -1]
        ],
        0,
        (i, j2) => {
          var h = $(j2);
          $P[j2] && (h.childNodes[1].src = "images/Plants/LaserPea/LaserPea.gif", SetHidden($(i)));
        }
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oLilyPad.js
  var oLilyPad2 = InheritO(oFlowerPot2, {
    BookHandBack: "Pool",
    Stature: -1,
    EName: "oLilyPad",
    CName: "LilyPad",
    width: 79,
    height: 58,
    beAttackedPointR: 59,
    //     HP: 1e3,
    BookHandPosition: "50% 82.5%",
    PicArr: ["images/Card/Plants/LilyPad.png", "images/Plants/LilyPad/0.gif", "images/Plants/LilyPad/LilyPad.gif"],
    getShadow(a) {
      return "display: none;";
    },
    CanGrow(c, b, d2) {
      var a = b + "_" + d2;
      return !(d2 < 1 || d2 > 9 || oGd.$LF[b] - 2 || c[0] || c[1] || oGd.$Crater[a] || oGd.$Tombstones[a]);
    },
    Tooltip: "Lilypads allow you to grow non-aquatic plants on them\u3002",
    Produce: `<font color="#28325A">Lily pads let you plant non-aquatic plants on top of them.</font><p>Special: <font color="#CC241D">non-aquatic plants can be planted on top of it</font><br><font color="#0ca1db">Must be planted in water</font></p>Lily Pad never complains. Lily Pad never wants to know what's going on. Put a plant on top of Lily Pad, he won't say a thing. Does he have startling opinions or shocking secrets? Nobody knows. Lily Pad keeps it all inside.`
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oLilyPad1.js
  var oLilyPad1 = InheritO(oLilyPad2, {
    EName: "oLilyPad1"
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oWallNut.js
  var oWallNut = InheritO(CPlants, {
    EName: "oWallNut",
    CName: "Wall-Nut",
    width: 65,
    height: 73,
    beAttackedPointR: 45,
    SunNum: 50,
    coolTime: 15.5,
    HP: 4e3,
    PicArr: [
      "images/Card/Plants/WallNut.png",
      "images/Plants/WallNut/0.webp",
      "images/Plants/WallNut/WallNut.webp",
      "images/Plants/WallNut/Wallnut_cracked1.webp",
      "images/Plants/WallNut/Wallnut_cracked2.webp"
    ],
    Tooltip: "Blocks off zombies and protects your other plants",
    Produce: `<font color="#28325A">Wall-nuts have hard shells which you can use to protect your other plants.</font><p>Toughness: <font color="CC241D">high</font></p>"People wonder how I feel about getting constantly chewed on by zombies," says Wall-nut. "What they don't realize is that with my limited senses all I can feel is a kind of tingling, like a relaxing back rub."`,
    CanGrow(c, b, f) {
      var a = b + "_" + f;
      var d2 = c[1];
      var e = oS.ArP;
      return e ? oGd.$LF[b] === 1 ? f > 0 && f < e.ArC[1] && !(oGd.$Crater[a] || oGd.$Tombstones[a] || d2) : c[0] && !d2 : d2 && d2.EName === "oWallNut" ? 1 : oGd.$LF[b] === 1 ? !(f < 1 || f > 9 || oGd.$Crater[a] || oGd.$Tombstones[a] || d2) : c[0] && !d2;
    },
    InitTrigger() {
    },
    HurtStatus: 0,
    getHurt(e, b, a) {
      var c = this;
      var d2 = $(c.id).childNodes[1];
      !(b % 3) ? (c.HP -= a) < 1 ? c.Die() : c.HP < 1334 ? c.HurtStatus < 2 && (c.HurtStatus = 2, d2.src = "images/Plants/WallNut/Wallnut_cracked2.webp") : c.HP < 2667 && c.HurtStatus < 1 && (c.HurtStatus = 1, d2.src = "images/Plants/WallNut/Wallnut_cracked1.webp") : c.Die(1);
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oLing.js
  var oLing = InheritO(oWallNut, {
    EName: "oLing",
    CName: "Water-nut",
    width: 90,
    height: 72,
    beAttackedPointL: 15,
    beAttackedPointR: 80,
    BookHandBack: "Pool",
    HP: 1e4,
    getShadow(a) {
      return "display:none";
    },
    PicArr: ["images/Card/Plants/Ling.png", "images/Plants/Ling/0.gif", "images/Plants/Ling/Ling.gif"],
    Tooltip: "Nanhu Ling is the first obstacle in the water",
    Produce: 'Nanhu Ling is the first obstacle in the water<p>Toughness:<font color="CC241D">high</font></p>Look, how big is a cashew nut?</font><br>He said, but he didnt care. In Nanhulings head, every day only</font><br>think about one thing"If Qianlong didnt open the golden mouth, I wouldnt be able to use it</font><br>Horn to stab zombies? !"',
    CanGrow(c, b, d2) {
      var a = b + "_" + d2;
      return !(d2 < 1 || d2 > 9 || oGd.$LF[b] - 2 || c[0] || c[1] || oGd.$Crater[a] || oGd.$Tombstones[a]);
    },
    getHurt(e, b, a) {
      var c = this;
      var d2 = $(c.id).childNodes[1];
      !(b % 3) ? (c.HP -= a) < 1 ? c.Die() : c.HP < 1334 ? c.HurtStatus < 2 && (c.HurtStatus = 2, d2.src = "images/Plants/Ling/Ling.gif") : c.HP < 2667 && c.HurtStatus < 1 && (c.HurtStatus = 1, d2.src = "images/Plants/Ling/Ling.gif") : c.Die(1);
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oLotusRoot.js
  var oLotusRoot = InheritO(oPeashooter2, {
    EName: "oLotusRoot",
    CName: "Lotus Root",
    width: 130,
    height: 114,
    beAttackedPointR: 70,
    SunNum: 250,
    BookHandBack: "Pool",
    coolTime: 25,
    getShadow(a) {
      return "display:none";
    },
    BookHandPosition: "58% 75%",
    PicArr: [
      "images/Card/Plants/LotusRoot.png",
      "images/Plants/LotusRoot/0.gif",
      "images/Plants/LotusRoot/Peashooter.gif",
      "images/Plants/LotusRoot/Missile.png",
      "images/Plants/LotusRoot/BulletHit.png"
    ],
    Tooltip: "Fire high-powered rocket launchers, inflicting heavy damage",
    Produce: 'The lotus root rocket launcher can launch high-fire rocket launchers, targeting warships and</font><br>The submarine inflicted heavy damage.<p>Harm:<font color="#CC241D">Very high</font></p>What else can the lotus root rocket launcher do besides firing shells. Ok,</font><br>For this question, you should ask the intensive phobia patient</font><br>\u3002\u201D',
    CanGrow(c, b, d2) {
      var a = b + "_" + d2;
      return !(d2 < 1 || d2 > 9 || oGd.$LF[b] - 2 || c[0] || c[1] || oGd.$Crater[a] || oGd.$Tombstones[a]);
    },
    PrivateBirth(a) {
      a.BulletEle = NewImg(0, a.PicArr[3], "left:" + (a.AttackedLX - 40) + "px;top:" + (a.pixelTop + 3) + "px;visibility:hidden;z-index:" + (a.zIndex + 2));
    },
    PrivateDie(a) {
      a.BulletEle = null;
    },
    NormalAttack() {
      var a = this;
      var b = "PB" + Math.random();
      EditEle(
        a.BulletEle.cloneNode(false),
        {
          id: b
        },
        0,
        EDPZ
      );
      oSym.addTask(
        15,
        (o) => {
          $(a.id).childNodes[1].src = "images/Plants/LotusRoot/Peashooter.gif";
        },
        [this]
      );
      oSym.addTask(
        15,
        (d2) => {
          var c = $(d2);
          c && SetVisible(c);
        },
        [b]
      );
      oSym.addTask(
        1,
        function moveItem1(f, j2, h, c, n, i, m, k, o, g) {
          var l;
          var e = GetC(n);
          var d2 = oZ["getZ" + c](n, i);
          m === 0 && g[i + "_" + e] && k !== e && (PlaySound2("firepea"), m = 1, h = 40, k = e, j2.src = "images/Plants/LotusRoot/Missile.png");
          d2 && d2.Altitude === 1 ? (d2[{
            "-1": "getSnowPea",
            0: "getPea",
            1: "getFirePea"
          }[m]](d2, h, c), SetStyle(j2, {
            left: o + 28 + "px"
          }).src = "images/Plants/LotusRoot/BulletHit.png", oSym.addTask(10, ClearChild, [j2])) : (n += l = !c ? 5 : -5) < oS.W && n > 100 ? (j2.style.left = (o += l) + "px", oSym.addTask(1, moveItem1, [f, j2, h, c, n, i, m, k, o, g])) : ClearChild(j2);
        },
        [b, $(b), 500, 0, a.AttackedLX, a.R, 0, 0, a.AttackedLX - 40, oGd.$Torch]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oMagnetShroom.js
  var oMagnetShroom = InheritO(CPlants, {
    EName: "oMagnetShroom",
    CName: "MagnetShroom",
    width: 102,
    beAttackedPointR: 98,
    height: 90,
    target: -1,
    SunNum: 100,
    BookHandBack: "Night",
    SleepGif: 3,
    cd: 15,
    cotcd: 1e3,
    night: true,
    Tooltip: "Removes metal helmets",
    Produce: "Removes nearby metal equipment.",
    InitTrigger() {
    },
    PicArr: ["images/Card/Plants/MagnetShroom.png", "images/Plants/Ms/Ms.gif", "images/Plants/Ms/Ms.gif", "images/Plants/Ms/sleep.gif"],
    getTriggerRange: (R, LX, RX) => [[0, oS.W, 0]],
    AudioArr: ["blover"],
    BirthStyle(c, d2, b, a) {
      oS.DKind && (c.canTrigger = 0, c.Sleep = 1, b.childNodes[1].src = c.PicArr[c.SleepGif]);
      const attackLoop = function(self) {
        self.NormalAttack();
        oSym.addTask(1, attackLoop, [self]);
      };
      oSym.addTask(1, attackLoop, [c]);
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
    },
    Die(a) {
      var b = this;
      var c = b.id;
      b.cd = 0;
      ClearChild(b.imgnn);
      b.target = "die";
      b.oTrigger && oT.delP(b);
      b.HP = 0;
      delete $P[c];
      delete oGd.$[b.R + "_" + b.C + "_" + b.PKind];
      $P.length -= 1;
      !a && ClearChild($(c));
      b.PrivateDie(b);
    },
    getTriggerR: (selfR) => [selfR - 2 < 1 ? 1 : selfR - 2, selfR + 2 > oS.R ? oS.R : selfR + 2],
    PrivateBirth() {
    },
    Plength(pid, zid) {
      if (zid.Ifgc !== 0 || zid.OrnHP === 0) {
        return 0;
      }
      if (zid.EName !== "oScreenDoorZombie" && zid.EName !== "oDuckyTubeZombie4" && zid.EName !== "oSmallFootballZombie" && zid.EName !== "oFootballZombie" && zid.EName !== "oDuckyTubeZombie3" && zid.EName !== "oJackinTheBoxZombie" && zid.EName !== "oBucketheadZombie" && zid.EName !== "oDiggerZombie" && zid.EName !== "oIScreenDoorZombie" && zid.EName !== "oIDuckyTubeZombie4" && zid.EName !== "oISmallFootballZombie" && zid.EName !== "oIFootballZombie" && zid.EName !== "oIDuckyTubeZombie3" && zid.EName !== "oIJackinTheBoxZombie" && zid.EName !== "oIBucketheadZombie" && zid.EName !== "oIDiggerZombie") {
        return 0;
      }
      if (Math.abs(zid.R - pid.R) > 2) {
        return 0;
      }
      if (Math.abs(zid.X - pid.pixelLeft) > 200) {
        return 0;
      }
      return 1;
    },
    Plength1(pid, zid) {
      var chang = Math.abs(zid.R - pid.R) * 100;
      var kuan = Math.abs(zid.X - GetX(pid.C));
      return Math.sqrt(chang * chang + kuan * kuan);
    },
    AttackCheckZ() {
      var self = this;
      var z;
      var otarget;
      var llen;
      var lastx;
      var Target = -1;
      for (z in $Z) {
        otarget = $Z[z];
        if (!self.Plength(self, otarget) || otarget.PZ === 0) {
          continue;
        }
        if (Target === -1) {
          Target = $Z[z];
          continue;
        }
        llen = self.Plength1(self, otarget);
        if (llen < self.Plength1(self, Target)) {
          Target = otarget;
        }
      }
      self.target = Target;
      if (self.target === -1) {
        return 0;
      }
      return 1;
    },
    Yesgif() {
      try {
        if (this.cd && $(this.id).childNodes[1].src !== "images/Plants/Ms/Ms.gif") {
          $(this.id).childNodes[1].src = "images/Plants/Ms/Ms.gif";
        }
      } catch (arr) {
      }
    },
    attackzombiest(zid) {
      if (zid.CName === "Digger Zombie") {
        zid.Stone_of_Sinan_Up();
      } else {
        zid.OrnHP = 0;
        zid.getHit0(zid, 0, 0);
      }
    },
    NormalAttack() {
      if (this.AttackCheckZ() && this.cd) {
        var self = this;
        var { id } = self;
        var zid = self.target;
        if (zid.Ifgc === 1) {
          return;
        }
        zid.Ifgc = 1;
        $(id).childNodes[1].src = "images/Plants/Ms/attack.gif?" + Date.now() + Math.random();
        oSym.addTask(
          80,
          (zid2, self2) => {
            self2.attackzombiest(zid2);
          },
          [zid, self]
        );
        self.cd = 0;
        oSym.addTask(
          self.cotcd,
          (id2) => {
            self.target = -1;
            self.cd = 1;
            self.Yesgif();
          },
          [id]
        );
      }
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oMagneticmuShroom.js
  var oMagneticmuShroom = InheritO(CPlants, {
    EName: "oMagneticmuShroom",
    CName: "Magnet-shroom",
    width: 176,
    height: 148,
    beAttackedPointR: 50,
    SunNum: 50,
    BookHandBack: "Night",
    AudioArr: ["Magneticmu"],
    PicArr: [
      "images/Card/Plants/MagneticmuShroom.png",
      "images/Plants/MagneticmuShroom/0.gif",
      "images/Plants/MagneticmuShroom/Shrubbery.gif",
      "images/Plants/MagneticmuShroom/ShrubberyBoom.gif" + $Random
    ],
    Tooltip: "Removes helmets and other metal objects from zombies\u3002",
    Produce: "Removes nearby metal equipment.",
    InitTrigger() {
    },
    getHurt() {
    },
    PrivateBirth(a) {
      oSym.addTask(
        10,
        (j2) => {
          var h = $P[j2];
          if (h) {
            PlaySound2("Magneticmu");
            var b = $(j2);
            var f = h.R;
            var c = oZ.getArZ(100, oS.W, f);
            var e = c.length;
            var g = oGd.$Ice[f];
            var d2 = oGd.$Crater;
            while (e--) {
              if (c[e].EName === "oBucketheadZombie" || c[e].EName === "oFootballZombie" || c[e].EName === "oHeiFootballZombie" || c[e].EName === "oCFootballZombie" || c[e].EName === "oScreenDoorZombie" || c[e].EName === "oDuckyTubeZombie3" || c[e].EName === "oDuckyTubeZombie4" || c[e].EName === "oSmallFootballZombie" || c[e].EName === "oCBucketheadZombie" || c[e].EName === "oTrashZombie" || c[e].EName === "oCFootballZombie" || c[e].EName === "oConeheadZombie" || c[e].EName === "oCConeheadZombie" || c[e].EName === "oJY" || c[e].EName === "oBalloonZombie" || c[e].EName === "oNewspaperZombie" || c[e].EName === "oCNewspaperZombie" || c[e].EName === "oDuckyTubeZombie2") {
                c[e].OrnHP = 0;
                c[e].getHit0(c[e], 0, 0);
              }
            }
            h.Die(1);
            EditEle(
              b.childNodes[1],
              {
                src: "images/Plants/MagneticmuShroom/ShrubberyBoom.gif"
              },
              {
                width: "176px",
                height: "148px",
                left: "-1px",
                top: "-1px"
              }
            );
            oSym.addTask(220, ClearChild, [b]);
          }
        },
        [a.id]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oOG.js
  var oOG = InheritO(CPlants, {
    EName: "oOG",
    CName: "Oxygen",
    width: 72,
    height: 68,
    beAttackedPointR: 52,
    SunNum: 0,
    canEat: 0,
    BookHandBack: "Undersea",
    PicArr: ["images/Card/Plants/Oxygen.png", "images/Plants/Oxygen/0.gif", "images/Plants/Oxygen/Oxygen1.gif"],
    PKind: 0,
    Stature: -1,
    GetDY(b, c, a) {
      return -15;
    },
    getShadow(a) {
      return "display:none";
      return "left:" + (a.width * 0.5 - 20) + "px;top:" + (a.height - 22) + "px";
    },
    CanGrow(e, d2, f) {
      var c = d2 + "_" + f;
      var b = oGd.$LF[d2];
      var a = f < 1 || f > 9;
      return b % 2 ? b < 3 ? !(a || e[1] || e[2] || e[0] || oGd.$Crater[c] || oGd.$Tombstones[c]) : !(a || e[0] || oGd.$Crater[c]) : 0;
    },
    Tooltip: "",
    Produce: "",
    InitTrigger() {
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oOxygen.js
  var oOxygen = InheritO(CPlants, {
    EName: "oOxygen",
    CName: "Oxygen",
    width: 115,
    height: 102,
    beAttackedPointR: 53,
    SunNum: 25,
    HP: 300,
    BookHandBack: "Undersea",
    coolTime: 7.5,
    PicArr: ["images/Card/Plants/Oxygen.png", "images/Plants/Oxygen/0.gif", "images/Plants/Oxygen/Oxygen.gif"],
    Tooltip: "Oxygen provides algae to plants on the ground",
    Produce: `<font color="#28325A">Oxygen Algae can provide oxygen bubbles to plants on land</font><p>Range: <font color="#CC241D">all tiles in a medium area</font><br></p>"Puff...puff..." puffs Oxygen Algae, it wasn't that he was willing to keep spitting bubbles, only to blame him for drinking too much soda last night. However, there are rumors that all he knows is spitting bubbles.`,
    CanGrow(e, d2, f) {
      var c = d2 + "_" + f;
      var b = oGd.$LF[d2];
      var a = f < 1 || f > 9;
      return b % 2 ? b < 3 ? !(a || e[1] || e[2] || e[0] || oGd.$Crater[c] || oGd.$Tombstones[c]) : !(a || e[0] || oGd.$Crater[c]) : 0;
    },
    NormalAttack() {
    },
    PrivateBirth(a) {
      var { R } = a;
      var { C } = a;
      var R1;
      var C1;
      var MaxR = oS.R;
      var MaxC = oS.C;
      var LF = oGd.$LF;
      var LFR;
      var _$ = oGd.$;
      var rc;
      for (R1 = R - 1; R1 <= R + 1; R1++) {
        if (R1 > 0 && R1 <= MaxR) {
          LFR = LF[R];
          for (C1 = C - 1; C1 <= C + 1; C1++) {
            if (C1 > 0 && C1 <= MaxC && (LFR === 1 || LFR === 3)) {
              rc = R1 + "_" + C1 + "_";
              !(_$[rc + 0] || _$[rc + 1] || _$[rc + 2]) && CustomSpecial(oOG, R1, C1);
            }
          }
        }
      }
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oPlantern.js
  var oPlantern = InheritO(CPlants, {
    EName: "oPlantern",
    CName: "Plantern",
    width: 250,
    height: 242,
    beAttackedPointL: 105,
    beAttackedPointR: 145,
    canEat: 1,
    BookHandBack: "Night",
    SunNum: 25,
    BookHandPosition: "50% 20%",
    PicArr: ["images/Card/Plants/Plantern.png", "images/Plants/Plantern/0.gif", "images/Plants/Plantern/Plantern.gif"],
    Tooltip: "Lights up an area, letting you see through fog",
    Produce: `<font color="#28325A">Planterns light up an area, letting you see through fog.</font><p>Range: <font color="#CC241D">one lane</font><br>Special: <font color="#CC241D">lets you see through fog</font><p>Plantern defies science. He just does. Other plants eat light and excrete oxygen; Plantern eats darkness and excretes light. Plantern's cagey about how he does it. "I'm not gonna say 'sorcery,' I wouldn't use the term 'dark forces,' I just... I think I've said enough."`,
    PrivateBirth(c) {
      var a = c.R;
      var b = c.C;
      oGd.$Plantern[a + "_" + b] = c.id;
      NewImg("", "images/Plants/Plantern/light.gif", "filter:alpha(opacity=30);opacity:.3;left:0;top:0;z-index:" + c.zIndex, $(c.id));
      oS.HaveFog && oGd.GatherFog(a, b, 2, 3, 0), oFlowerVase.prototype.FreshXRay();
    },
    InitTrigger() {
    },
    PrivateDie(c) {
      var a = c.R;
      var b = c.C;
      delete oGd.$Plantern[a + "_" + b];
      oS.HaveFog && oGd.GatherFog(a, b, 2, 3, 1), oFlowerVase.prototype.FreshXRay();
    },
    GetDY(b, c, a) {
      return a[0] ? 70 : 74;
    },
    getShadow(a) {
      return "left:" + (a.width * 0.5 - 43) + "px;top:" + (a.height - 100) + "px";
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oPoolCleaner.js
  var oPoolCleaner = InheritO(oLawnCleaner, {
    EName: "oPoolCleaner",
    CName: "Pool Cleaner",
    width: 47,
    height: 64,
    beAttackedPointL: 0,
    beAttackedPointR: 47,
    SunNum: 0,
    PicArr: ["images/interface/PoolCleaner.png", "images/interface/PoolCleaner1.png"],
    Tooltip: "Pond Sweeper",
    AudioArr: ["pool_cleaner"],
    NormalAttack(a) {
      PlaySound2(a.AudioArr[0]);
      const moveClean = function(b, c, k, j2, e, g) {
        var d2 = oZ.getArZ(k, j2, e);
        var f = d2.length;
        var h;
        $(a.id).childNodes[1].src = "images/interface/PoolCleaner1.png";
        while (f--) {
          (h = d2[f]).getCrushed(b) && h.CrushDie();
        }
        k > c ? b.Die() : (b.pixelRight += 10, b.AttackedLX = k += 10, b.AttackedRX = j2 += 10, g.style.left = (b.pixelLeft += 10) + "px", oSym.addTask(1, moveClean, [b, c, k, j2, e, g]), [this]);
      };
      moveClean(a, oS.W, a.AttackedLX, a.AttackedRX, a.R, $(a.id));
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oPotatoMine.js
  var oPotatoMine = InheritO(CPlants, {
    EName: "oPotatoMine",
    CName: "Potato Mine",
    width: 75,
    height: 55,
    beAttackedPointR: 55,
    SunNum: 25,
    coolTime: 30,
    Stature: -1,
    HP: 1e3,
    CanGrow(c, b, e) {
      var a = b + "_" + e;
      var d2 = oS.ArP;
      return d2 ? oGd.$LF[b] === 1 ? e > 0 && e < d2.ArC[1] && !(oGd.$Crater[a] || oGd.$Tombstones[a] || c[1]) : c[0] && !c[1] : oGd.$LF[b] === 1 ? !(e < 1 || e > 9 || oGd.$Crater[a] || oGd.$Tombstones[a] || c[1]) : c[0] && !c[1];
    },
    BookHandPosition: "50% 70%",
    PicArr: [
      "images/Card/Plants/PotatoMine.png",
      "images/Plants/PotatoMine/0.gif",
      "images/Plants/PotatoMine/PotatoMine-HD.webp",
      "images/Plants/PotatoMine/PotatoMineNotReady.gif",
      "images/Plants/PotatoMine/PotatoMine_mashed.gif",
      "images/Plants/PotatoMine/ExplosionSpudow.gif"
    ],
    Tooltip: "Explodes on contact, but takes time to arm itself",
    Produce: `<font color="#28325A">Potato Mines pack a powerful punch, but they need a while to arm themselves. You should plant them ahead of zombies. They will explode on contact.</font><p>Damage: <font color="CC241D">massive</font><br>Range: <font color="#CC241D">all zombies in a small area</font><br>Usage: <font color="#CC241D">single use, delayed activation</font></p>Some folks say Potato Mine is lazy, that he leaves everything to the last minute. Potato Mine says nothing. He's too busy thinking about his investment strategy.`,
    Status: 0,
    AudioArr: ["potato_mine"],
    canTrigger: 0,
    BirthStyle(d2, e, c, b, a) {
      c.childNodes[1].src = !a ? "images/Plants/PotatoMine/PotatoMineNotReady.gif" : (~(function() {
        d2.Status = 1;
        d2.canTrigger = 1;
        d2.getHurt = d2.getHurt2;
      })(), "images/Plants/PotatoMine/PotatoMine-HD.webp");
      EditEle(
        c,
        {
          id: e
        },
        b,
        EDPZ
      );
    },
    getHurt2(d2, b, a) {
      var c = this;
      b > 2 ? (c.HP -= a) < 1 && c.Die() : c.NormalAttack(c.pixelLeft, c.pixelRight, c.R);
    },
    PrivateBirth(b, a) {
      !a && oSym.addTask(
        1500,
        (d2) => {
          var c = $P[d2];
          c && ($(d2).childNodes[1].src = "images/Plants/PotatoMine/PotatoMine-HD.webp", c.Status = 1, c.canTrigger = 1, c.getHurt = c.getHurt2);
        },
        [b.id]
      );
    },
    getTriggerRange(a, b, c) {
      return [[b, c, 0]];
    },
    TriggerCheck(e, c) {
      var a = this.R;
      var b = this.C;
      e.beAttacked && e.Altitude < 2 && !oGd.$[a + "_" + b + "_2"] && this.NormalAttack(this.pixelLeft, this.pixelRight, this.R);
    },
    NormalAttack(j2, h, e) {
      var g = this;
      var b = g.id;
      var d2 = $(b);
      var c = oZ.getArZ(j2, h, e);
      var f = c.length;
      var a;
      while (f--) {
        (a = c[f]).Altitude < 2 && a.getThump();
      }
      g.Die(1);
      PlaySound2("potato_mine");
      EditEle(
        d2.childNodes[1],
        {
          src: "images/Plants/PotatoMine/PotatoMine_mashed.gif"
        },
        {
          width: "132px",
          height: "93px",
          left: "-40px",
          top: "-20px"
        }
      );
      if (d2.childNodes[1].classList.contains("cardboard")) {
        NewImg(0, "images/Plants/PotatoMine/ExplosionSpudow.gif", "left:-90px;top:-40px", d2).classList.add("cardboard");
      } else {
        NewImg(0, "images/Plants/PotatoMine/ExplosionSpudow.gif", "left:-90px;top:-40px", d2);
      }
      oSym.addTask(
        200,
        (i) => {
          ClearChild(i.lastChild);
          oSym.addTask(100, ClearChild, [i]);
        },
        [d2]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oPumpkinHead.js
  var oPumpkinHead = InheritO(CPlants, {
    EName: "oPumpkinHead",
    CName: "Pumpkin",
    width: 97,
    height: 67,
    beAttackedPointL: 15,
    beAttackedPointR: 82,
    SunNum: 125,
    PKind: 2,
    HP: 4e3,
    coolTime: 30,
    zIndex: 1,
    BookHandPosition: "50% 76%",
    PicArr: [
      "images/Card/Plants/PumpkinHead.png",
      "images/Plants/PumpkinHead/0.gif",
      "images/Plants/PumpkinHead/PumpkinHead.gif",
      "images/Plants/PumpkinHead/PumpkinHead1.gif",
      "images/Plants/PumpkinHead/PumpkinHead2.gif",
      "images/Plants/PumpkinHead/Pumpkin_damage1.gif",
      "images/Plants/PumpkinHead/Pumpkin_damage2.gif",
      "images/Plants/PumpkinHead/Pumpkin_back.gif",
      "images/Plants/PumpkinHead/PumpkinHead1_static.webp"
    ],
    Tooltip: "Protects plants that are within its shell",
    Produce: `<font color="#28325A">Pumpkins protect plants that are within their shells.</font><p>Toughness: <font color="#CC241D">high</font><br>Special: <font color="#CC241D">can be planted over another plant</font></p>Pumpkin hasn't heard from his cousin Renfield lately. Apparently Renfield's a big star, some kind of... what was it... sports hero? Peggle Master? Pumpkin doesn't really get it. He just does his job.`,
    CanGrow(c, b, d2) {
      var a = b + "_" + d2;
      return c[2] ? 1 : oGd.$LF[b] === 1 ? !(d2 < 1 || d2 > 9 || oGd.$Crater[a] || oGd.$Tombstones[a]) : c[0];
    },
    GetDY(b, c, a) {
      return a[0] ? -12 : -5;
    },
    HurtStatus: 0,
    getHurt(e, c, b) {
      var d2 = this;
      var f = d2.id;
      var a = $(f);
      switch (true) {
        case (c && c < 3):
          d2.Die(1);
          break;
        case (d2.HP -= b) < 1:
          d2.Die();
          break;
        case d2.HP < 1334:
          d2.HurtStatus < 2 && (d2.HurtStatus = 2, a.childNodes[1].src = "images/Plants/PumpkinHead/Pumpkin_damage2.gif");
          break;
        case d2.HP < 2667:
          d2.HurtStatus < 1 && (d2.HurtStatus = 1, a.childNodes[1].src = "images/Plants/PumpkinHead/Pumpkin_damage1.gif", $(f + "_2").src = "images/Plants/PumpkinHead/Pumpkin_back.gif");
      }
    },
    InitTrigger() {
    },
    BirthStyle(c, d2, b, a) {
      b.childNodes[1].src = "images/Plants/PumpkinHead/PumpkinHead1.gif";
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
      NewImg(d2 + "_2", "images/Plants/PumpkinHead/PumpkinHead2.gif", "left:" + c.pixelLeft + "px;top:" + c.pixelTop + "px;z-index:" + (c.zIndex - 2), EDPZ);
    },
    PrivateDie(a) {
      ClearChild($(a.id + "_2"));
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oRepeater.js
  var oRepeater = InheritO(oPeashooter2, {
    EName: "oRepeater",
    CName: "Repeater",
    width: 73,
    height: 71,
    beAttackedPointR: 53,
    SunNum: 200,
    PicArr: [
      "images/Card/Plants/Repeater.png",
      "images/Plants/Repeater/0.gif",
      "images/Plants/Repeater/Repeater.gif",
      "images/Plants/PB00.gif",
      "images/Plants/PeaBulletHit.gif"
    ],
    AudioArr: ["splat1", "splat2", "splat3", "plastichit", "shieldhit", "shieldhit2"],
    Tooltip: "Fires two peas at a time",
    Produce: `<font color="#28325A">Repeaters fire two peas at a time.</font><p>Damage: <font color="#CC241D">normal (for each pea)</font><br>Firing speed: <font color="#CC241D">2x</font></p>Repeater is fierce. He's from the streets. He doesn't take attitude from anybody, plant or zombie, and he shoots peas to keep people at a distance. Secretly, though, Repeater yearns for love.`,
    NormalAttack1: oPeashooter2.prototype.NormalAttack,
    NormalAttack(a) {
      this.NormalAttack1();
      oSym.addTask(
        15,
        (c) => {
          var b = $P[c];
          b && b.NormalAttack1();
        },
        [this.id]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oRepeater2.js
  var oRepeater2 = InheritO(oRepeater, {
    EName: "oRepeater2",
    CName: "Reverse Repeater",
    PicArr: [
      "images/Card/Plants/Repeater2.png",
      "images/Plants/Repeater2/0.gif",
      "images/Plants/Repeater2/Repeater2.gif",
      "images/Plants/PB00.gif",
      "images/Plants/PeaBulletHit.gif"
    ],
    NormalAttack1() {
      var a = this;
      var b = "PB" + Math.random();
      EditEle(
        a.BulletEle.cloneNode(false),
        {
          id: b
        },
        0,
        EDPZ
      );
      oSym.addTask(
        15,
        (d2) => {
          var c = $(d2);
          c && SetVisible(c);
        },
        [b]
      );
      oSym.addTask(
        1,
        function moveItem1(f, j2, h, c, n, i, m, k, o, g) {
          var l;
          var e = GetC(n);
          var d2 = oZ["getZ" + c](n, i);
          m === 0 && g[i + "_" + e] && k !== e && (PlaySound2("firepea"), m = 1, h = 40, k = e, j2.src = "images/Plants/PB" + m + c + ".png");
          d2 && d2.Altitude === 1 ? (d2[{
            "-1": "getSnowPea",
            0: "getPea",
            1: "getFirePea"
          }[m]](d2, h, c), SetStyle(j2, {
            left: o + 28 + "px",
            width: "52px",
            height: "46px"
          }).src = "images/Plants/PeaBulletHit.gif", oSym.addTask(10, ClearChild, [j2])) : (n += l = !c ? 5 : -5) < oS.W && n > 100 ? (j2.style.left = (o += l) + "px", oSym.addTask(1, moveItem1, [f, j2, h, c, n, i, m, k, o, g])) : ClearChild(j2);
        },
        [b, $(b), 20, 1, a.AttackedLX + 30, a.R, 0, 0, a.AttackedRX, oGd.$Torch]
      );
    },
    getTriggerRange(a, b, c) {
      return [[100, b + 25, 1]];
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oScaredyShroom.js
  var oScaredyShroom = InheritO(oFumeShroom, {
    EName: "oScaredyShroom",
    CName: "Scaredy-shroom",
    width: 57,
    height: 81,
    beAttackedPointR: 37,
    SunNum: 25,
    Cry: 0,
    ArZ: [],
    Attacking: 0,
    BookHandPosition: "46% 47%",
    PicArr: [
      "images/Card/Plants/ScaredyShroom.png",
      "images/Plants/ScaredyShroom/0.gif",
      "images/Plants/ScaredyShroom/ScaredyShroom.gif",
      "images/Plants/ScaredyShroom/ScaredyShroomSleep.gif",
      "images/Plants/ScaredyShroom/ScaredyShroomCry.gif",
      "images/Plants/ShroomBullet.gif",
      "images/Plants/ShroomBulletHit.gif"
    ],
    Tooltip: "Long-ranged shooter that hides when enemies get near it",
    Produce: `<font color="#28325A">Scaredy-shrooms are long-ranged shooters that hide when enemies get near them.</font><p>Damage: <font color="#CC241D">normal, penetrates screen doors</font><br>Special: <font color="#CC241D">stops shooting when enemy is close</font><br><font color="#8832aa">Sleeps during the day</font></p>"Who's there?" whispers Scaredy-shroom, voice barely audible. "Go away. I don'<|t want to see anybody. Unless it's the man from the circus."`,
    GetDX: CPlants.prototype.GetDX,
    getTriggerRange: CPlants.prototype.getTriggerRange,
    getTriggerR(c) {
      var b = this.MinR = c > 2 ? c - 1 : 1;
      var a = this.MaxR = c < oS.R ? Number(c) + 1 : c;
      return [b, a];
    },
    TriggerCheck(e, c) {
      var b = this;
      var a = b.id;
      e.PZ && Math.abs(e.ZX - b.MX) < 121 && e.beAttacked ? (b.ArZ.push(e.id), !b.Cry && (b.Cry = 1, $(a).childNodes[1].src = "images/Plants/ScaredyShroom/ScaredyShroomCry.gif", b.CryCheck(a))) : e.R === b.R && !b.Cry && !b.Attacking && e.Altitude > 0 && e.Altitude < 3 && b.NormalAttack();
    },
    PrivateBirth(c) {
      var b = c.AttackedLX;
      var a = b - 46;
      c.BulletClass = NewO({
        X: b,
        R: c.R,
        pixelLeft: a,
        F: oGd.MB2
      });
      c.BulletEle = NewImg(
        0,
        "images/Plants/ShroomBullet.gif",
        "left:" + a + "px;top:" + (c.pixelTop + 35) + "px;visibility:hidden;z-index:" + (c.zIndex + 2)
      );
      c.MX = b + 9;
    },
    PrivateDie(a) {
      a.BulletEle = null;
    },
    NormalAttack() {
      var c = this;
      var a = c.id;
      var d2 = "SSB" + Math.random();
      var b = c.AttackedLX;
      EditEle(
        c.BulletEle.cloneNode(false),
        {
          id: d2
        },
        0,
        EDPZ
      );
      oSym.addTask(
        1,
        function moveShroom(k, e, f, g, h) {
          var j2 = GetC(f);
          var i = oZ.getZ0(f, g);
          i && i.Altitude === 1 ? (i.getPea(i, 20, 0), SetStyle(e, {
            left: h + 38 + "px"
          }).src = "images/Plants/ShroomBulletHit.gif", oSym.addTask(10, ClearChild, [e])) : (f += 5) < oS.W ? (e.style.left = (h += 5) + "px", oSym.addTask(1, moveShroom, [k, e, f, g, h])) : ClearChild(e);
        },
        [d2, $(d2), b, c.R, b - 46]
      );
      c.Attacking = 1;
      oSym.addTask(
        10,
        (g, e) => {
          var f = $(g);
          f && SetVisible(f);
          oSym.addTask(
            130,
            (h) => {
              var i = $P[h];
              i && (i.Attacking = 0);
            },
            [e]
          );
        },
        [d2, a]
      );
    },
    CryCheck(a) {
      oSym.addTask(
        140,
        (b) => {
          var d2 = $P[b];
          var c;
          var f;
          var e;
          if (d2) {
            c = (f = d2.ArZ).length;
            while (c--) {
              (!(e = $Z[f[c]]) || !e.PZ || Math.abs(e.ZX - d2.MX) > 120) && f.splice(c, 1);
            }
            f.length ? d2.CryCheck(b) : (d2.Cry = 0, $(b).childNodes[1].src = "images/Plants/ScaredyShroom/ScaredyShroom.gif");
          }
        },
        [a]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeaAnemone.js
  var oSeaAnemone = InheritO(oGloomShroom, {
    EName: "oSeaAnemone",
    CName: "Electric Anemone",
    width: 83,
    height: 119,
    beAttackedPointR: 63,
    SunNum: 300,
    coolTime: 15,
    BookHandBack: "Undersea",
    AudioArr: ["SeaAnemone"],
    BookHandPosition: "48.5% 60%",
    PicArr: [
      "images/Card/Plants/SeaAnemone.png",
      "images/Plants/SeaAnemone/0.gif",
      "images/Plants/SeaAnemone/GloomShroom.gif",
      "images/Plants/SeaAnemone/GloomShroomSleep.gif",
      "images/Plants/SeaAnemone/GloomShroomAttack.gif",
      "images/Plants/SeaAnemone/GloomShroomBullet.gif"
    ],
    AudioArr: ["kernelpult", "kernelpult2"],
    Tooltip: "Hurts zombies around it",
    Produce: '<font color="#28325A">Electric sea sunflower can deal tremendous damage to zombies around it.</font></p> The confident electric sea sunflower is not afraid of any difficulties, and its punk-style haircut is something it takes great pride in. It says this was the one it got from Master Wang at the village entrance last time.',
    BirthStyle(c, d2, b, a) {
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
    },
    CanGrow(e, d2, f) {
      var c = d2 + "_" + f;
      var b = oGd.$LF[d2];
      var a = f < 1 || f > 9;
      return b % 2 ? b < 3 ? !(a || e[1] || e[2] || e[0] || oGd.$Crater[c] || oGd.$Tombstones[c]) : !(a || e[0] || oGd.$Crater[c]) : 0;
    },
    PrivateBirth(b) {
      var a = b.id;
      NewEle(
        a + "_Bullet",
        "div",
        "position:absolute;visibility:hidden;width:210px;height:200px;left:" + (b.pixelLeft - 60) + "px;top:" + (b.pixelTop - 65) + "px;background:url(images/Plants/SeaAnemone/GloomShroomBullet.gif);z-index:" + (b.zIndex + 1),
        0,
        EDPZ
      );
    },
    NormalAttack() {
      PlaySound2("SeaAnemone");
      var k = this;
      var g;
      var f = k.MaxR;
      var c = k.MinX;
      var b = k.MaxX;
      var e;
      var h;
      var a;
      var j2 = k.id;
      var d2 = $(j2);
      var l = j2 + "_Bullet";
      for (g = k.MinR; g <= f; g++) {
        e = oZ.getArZ(c, b, g);
        for (h = e.length; h--; (a = e[h]).Altitude < 2 && a.getHit1(a, 130)) {
        }
      }
      const soundLoop = function(i) {
        PlaySound2(["kernelpult", "kernelpult2"][Math.floor(Math.random() * 2)]);
        --i && oSym.addTask(100, soundLoop, [i]);
      };
      oSym.addTask(100, soundLoop, [4]);
      d2.childNodes[1].src = "images/Plants/SeaAnemone/GloomShroomAttack.gif";
      SetVisible($(l));
      ImgSpriter(
        l,
        j2,
        [
          ["0 0", 9, 1],
          ["0 -200px", 9, 2],
          ["0 -400px", 9, 3],
          ["0 -600px", 9, 4],
          ["0 -800px", 9, 5],
          ["0 -1000px", 9, 6],
          ["0 -1200px", 9, 7],
          ["0 -1400px", 9, 8],
          ["0 -1600px", 9, 9],
          ["0 -1800px", 9, 10],
          ["0 -2000px", 9, 11],
          ["0 -2200px", 9, -1]
        ],
        0,
        (m, n) => {
          var i = $(n);
          $P[n] && (i.childNodes[1].src = "images/Plants/SeaAnemone/GloomShroom.gif");
          SetHidden($(m));
        }
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeaShroom.js
  var oSeaShroom = InheritO(oPuffShroom, {
    EName: "oSeaShroom",
    CName: "Sea-shroom",
    width: 48,
    height: 99,
    beAttackedPointL: 10,
    beAttackedPointR: 40,
    coolTime: 30,
    BookHandBack: "NightPool",
    Sleep: 0,
    getShadow(a) {
      return "display:none";
    },
    BookHandPosition: "49% 90%",
    PicArr: [
      "images/Card/Plants/SeaShroom.png",
      "images/Plants/SeaShroom/0.gif",
      "images/Plants/SeaShroom/SeaShroom.gif",
      "images/Plants/SeaShroom/SeaShroomSleep.gif",
      "images/Plants/ShroomBullet.gif",
      "images/Plants/ShroomBulletHit.gif"
    ],
    CanGrow(c, b, d2) {
      var a = b + "_" + d2;
      return !(d2 < 1 || d2 > 9 || oGd.$LF[b] - 2 || c[0] || c[1] || oGd.$Crater[a] || oGd.$Tombstones[a]);
    },
    BirthStyle(c, d2, b, a) {
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
    },
    Tooltip: "Aquatic plant that shoots short-ranged spores",
    Produce: `<font color="#28325A">Sea-shrooms are aquatic plants that shoot short ranged spores.</font><p>Damage: <font color="#CC241D">normal</font><br>Range: <font color="#CC241D">short</font><br><font color="#0ca1db">Must be planted in water</font><br><font color="#8832aa">Sleeps during the day</font></p>Sea-shroom has never seen the sea. It's in his name, he's heard loads about it, but he's just never found the time. One day, though, it'll go down.`
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedBlover.js
  var oSeedBlover = InheritO(CPlants, {
    EName: "oSeedBlover",
    CName: "Blover",
    width: 146,
    beAttackedPointR: 98,
    height: 110,
    SunNum: 0,
    PicArr: ["images/Card/Plants/Blover.png", "images/Plants/Blover/0.gif", "images/Plants/Blover/Blover.gif"],
    Tooltip: "Blows away all balloon zombies and fog",
    Produce: "Clears fog and blows away balloons.",
    AudioArr: ["blover"],
    InitTrigger() {
    },
    PrivateBirth(o) {
      oSym.addTask(
        50,
        (id) => {
          PlaySound2("blover"), $(id).childNodes[1].src = "images/Plants/Blover/BloverBlow.gif", $P[id].Dispel();
        },
        [o.id]
      );
    },
    Dispel() {
      var { id } = this;
      var z;
      var oBalloon2;
      for (z in $Z) {
        oBalloon2 = $Z[z], oBalloon2.EName === "oBalloonZombie" && oBalloon2.getDispelled();
      }
      if (oS.HaveFog) {
        oGd.MoveFogRight();
        oSym.addTask(2400 + 150, oGd.MoveFogLeft, []);
      }
      oSym.addTask(
        150,
        (id2) => {
          var p = $P[id2];
          p && p.Die();
        },
        [id]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedCactus.js
  var oSeedCactus = InheritO(CPlants, {
    EName: "oSeedCactus",
    CName: "Cactus",
    width: 122,
    height: 157,
    SunNum: 0,
    beAttackedPointL: 10,
    beAttackedPointR: 80,
    AudioArr: ["plantgrow"],
    Status: 0,
    PicArr: /* @__PURE__ */ (function() {
      return [
        "images/Card/Plants/Cactus.png",
        "images/Plants/Cactus/0.gif",
        "images/Plants/Cactus/Cactus.gif",
        "images/Plants/Cactus/Cactus2.gif",
        "images/Plants/Cactus/Attack.gif",
        "images/Plants/Cactus/Attack2.gif",
        "images/Plants/Cactus/Elongation.gif",
        "images/Plants/Cactus/Shorten.gif",
        "images/Plants/Cactus/Projectile32.png"
      ];
    })(),
    Tooltip: "Shoots spikes that can pop balloons",
    Produce: "Fires spikes at ground and airborne targets.",
    getShadow(a) {
      return "left:3px;top:132px";
    },
    PrivateBirth(a) {
      a.ES = a.Elongation;
    },
    TriggerCheck(b, a) {
      this.ES() && (this.canTrigger = 0, this.CheckLoop(b.id, a));
    },
    CheckLoop(b, c) {
      var a = this.id;
      this.NormalAttack(b);
      this.ES();
      this.Status === 0 && oSym.addTask(
        140,
        (e, f, h) => {
          var g;
          (g = $P[e]) && g.ES() && g.AttackCheck1(f, h);
        },
        [a, b, c]
      );
    },
    CheckLoop2(b, c) {
      var a = this.id;
      this.NormalAttack(b);
      this.ES();
      this.Status && oSym.addTask(
        150,
        (e, f, h) => {
          var g;
          (g = $P[e]) && g.ES() && g.AttackCheck12(f, h);
        },
        [a, b, c]
      );
    },
    AttackCheck1(g, f) {
      var b = this;
      var c = b.oTrigger;
      var a = $Z[g];
      var h;
      var e;
      var k;
      var j2;
      if (a && a.PZ && (h = c[a.R])) {
        k = a.ZX;
        e = h.length;
        while (e--) {
          j2 = h[e];
          if (j2[0] <= k && j2[1] >= k && a.Altitude > 0) {
            b.CheckLoop(g, j2[2]);
            return;
          }
        }
      }
      b.canTrigger = 1;
    },
    AttackCheck12(a, c) {
      var b = this;
      b.CheckLoop(a, c);
    },
    Elongation() {
      var a = this;
      var b = a.id;
      if (!oGd.$Balloon[a.R] > 0) {
        return true;
      }
      PlaySound2("plantgrow");
      a.canTrigger = 0;
      a.Status = 1;
      $(b).childNodes[1].src = "images/Plants/Cactus/Elongation.gif";
      oSym.addTask(
        1,
        (e) => {
          var d2 = $P[e];
          var c;
          if (d2) {
            d2.NormalGif = 3;
            $(e).childNodes[1].src = "images/Plants/Cactus/Cactus2.gif";
            c = d2.CheckLoop;
            d2.CheckLoop = d2.CheckLoop2;
            d2.CheckLoop2 = c;
            c = d2.NormalAttack;
            d2.NormalAttack = d2.NormalAttack2;
            d2.NormalAttack2 = c;
            d2.ES = d2.Shorten;
            d2.canTrigger = 1;
          }
        },
        [b]
      );
      return false;
    },
    Shorten() {
      var a = this;
      var b = a.id;
      if (oGd.$Balloon[a.R] > 0) {
        return true;
      }
      a.canTrigger = 0;
      a.Status = 0;
      $(b).childNodes[1].src = "images/Plants/Cactus/Shorten.gif";
      oSym.addTask(
        1,
        (e) => {
          var d2 = $P[e];
          var c;
          if (d2) {
            d2.NormalGif = 2;
            $(e).childNodes[1].src = "images/Plants/Cactus/Cactus.gif";
            c = d2.CheckLoop;
            d2.CheckLoop = d2.CheckLoop2;
            d2.CheckLoop2 = c;
            c = d2.NormalAttack;
            d2.NormalAttack = d2.NormalAttack2;
            d2.NormalAttack2 = c;
            d2.ES = d2.Elongation;
            d2.canTrigger = 1;
          }
        },
        [b]
      );
      return false;
    },
    NormalAttack() {
      var b = this;
      var c = "CB" + Math.random();
      var a = b.id;
      $(a).childNodes[1].src = "images/Plants/Cactus/Attack.gif";
      oSym.addTask(
        40,
        (e) => {
          var d2 = $(e);
          d2 && (d2.childNodes[1].src = "images/Plants/Cactus/Cactus.gif");
        },
        [a]
      );
      NewImg(c, b.PicArr[8], "left:" + (b.AttackedRX + 25) + "px;top:" + (b.pixelTop + 103) + "px;visibility:hidden;z-index:" + (b.zIndex + 2), EDPZ);
      oSym.addTask(
        30,
        (e) => {
          var d2 = $(e);
          d2 && SetVisible(d2);
        },
        [c]
      );
      const movePea = function(g, i, d2, k, h, l) {
        var j2;
        var f = GetC(k);
        var e = oZ["getZ" + d2](k, h);
        e && e.Altitude === 1 ? (e.getPea(e, 30, d2), ClearChild(i)) : (k += j2 = !d2 ? 5 : -5) < oS.W && k > 100 ? (i.style.left = (l += j2) + "px", oSym.addTask(1, movePea, [g, i, d2, k, h, l])) : ClearChild(i);
      };
      oSym.addTask(1, movePea, [c, $(c), 0, b.AttackedLX, b.R, b.AttackedLX - 40]);
    },
    NormalAttack2() {
      var b = this;
      var c = "CB" + Math.random();
      var a = b.id;
      $(a).childNodes[1].src = "images/Plants/Cactus/Attack2.gif";
      oSym.addTask(
        50,
        (e) => {
          var d2 = $(e);
          d2 && (d2.childNodes[1].src = "images/Plants/Cactus/Cactus2.gif");
        },
        [a]
      );
      NewImg(c, b.PicArr[8], "left:" + (b.AttackedRX + 125) + "px;top:" + (b.pixelTop + 33) + "px;visibility:hidden;z-index:" + (b.zIndex + 2), EDPZ);
      oSym.addTask(
        20,
        (e) => {
          var d2 = $(e);
          d2 && SetVisible(d2);
        },
        [c]
      );
      const movePea2 = function(g, i, d2, k, h, l) {
        var j2;
        var f = GetC(k);
        var e = oZ["getZ" + d2](k, h);
        e && e.Altitude === 3 ? (e.getHit0(e, 20, d2), e.Drop(), ClearChild(i)) : (k += j2 = !d2 ? 5 : -5) < oS.W && k > 100 ? (i.style.left = (l += j2) + "px", oSym.addTask(1, movePea2, [g, i, d2, k, h, l])) : ClearChild(i);
      };
      oSym.addTask(1, movePea2, [c, $(c), 0, b.AttackedLX, b.R, b.AttackedLX - 40]);
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedCherryBomb.js
  var oSeedCherryBomb = InheritO(CPlants, {
    EName: "oSeedCherryBomb",
    CName: "Cherry Bomb",
    width: 112,
    height: 81,
    beAttackedPointR: 92,
    SunNum: 0,
    coolTime: 20,
    PicArr: [
      "images/Card/Plants/CherryBomb.png",
      "images/Plants/CherryBomb/0.gif",
      "images/Plants/CherryBomb/CherryBomb-HD.webp",
      "images/Plants/CherryBomb/Boom.gif" + $Random
    ],
    AudioArr: ["cherrybomb"],
    Tooltip: "Blows up all zombies in an area",
    Produce: "Blasts nearby zombies.",
    InitTrigger() {
    },
    getHurt() {
    },
    PrivateBirth(a) {
      oSym.addTask(
        40,
        (b) => {
          var c = $P[b];
          if (c) {
            PlaySound2("cherrybomb");
            var f = $(b);
            var j2 = c.R;
            var g = j2 > 2 ? j2 - 1 : 1;
            var e = j2 < oS.R ? j2 + 1 : oS.R;
            var l = c.pixelLeft - 80;
            var k = c.pixelLeft + 160;
            var d2;
            var h;
            do {
              h = (d2 = oZ.getArZ(l, k, g)).length;
              while (h--) {
                d2[h].getExplosion();
              }
            } while (g++ < e);
            c.Die(1);
            EditEle(
              f.childNodes[1],
              {
                src: c.PicArr[3] + Math.random()
              },
              {
                width: "213px",
                height: "196px",
                left: "-50px",
                top: "-37px"
              }
            );
            oSym.addTask(120, ClearChild, [f]);
          }
        },
        [a.id]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedChomper.js
  var oSeedChomper = InheritO(CPlants, {
    EName: "oSeedChomper",
    CName: "Chomper",
    width: 130,
    height: 114,
    beAttackedPointR: 70,
    SunNum: 0,
    AudioArr: ["bigchomp"],
    PicArr: [
      "images/Card/Plants/Chomper.png",
      "images/Plants/Chomper/0.gif",
      "images/Plants/Chomper/Chomper-HD.webp",
      "images/Plants/Chomper/ChomperAttack.gif",
      "images/Plants/Chomper/ChomperDigest.gif"
    ],
    Tooltip: "Devours a zombie whole, but is vulnerable while chewing",
    Produce: 'Big-mouthed flowers can swallow a whole zombie in one bite, but they are very fragile when digesting zombies.<p>Harm:<font color="#CC241D">huge</font><br>Scope:<font color="#CC241D">very close</font><br>Features:<font color="#CC241D">Digestion takes a long time</font></p>Big Mouth Flower can almost go to "Little Shop of Horrors"\u201D\uFF0Cto perform its absolute best</font><br>Skilled, but his agent squeezed him too much money.</font><br>Because he didnt go. Despite this, Dazuihua has no complaints, only</font><br>Said it was just part of the deal.',
    GetDX() {
      return -40;
    },
    getShadow(a) {
      return "top:" + (a.height - 22) + "px";
    },
    getTriggerRange(a, b, c) {
      return [[this.pixelLeft, c + 80, 0]];
    },
    TriggerCheck(a) {
      this.AttackCheck2(a) && (this.canTrigger = 0, this.NormalAttack(this.id, a.id));
    },
    AttackCheck2(a) {
      return a.Altitude === 1 && a.beAttacked;
    },
    NormalAttack(a, b) {
      $(a).childNodes[1].src = "images/Plants/Chomper/ChomperAttack.gif" + $Random + Math.random();
      oSym.addTask(
        70,
        (c, d2) => {
          PlaySound2("bigchomp");
          $P[c] && oSym.addTask(
            18,
            (e, f) => {
              var g = $P[e];
              var h;
              g && ((h = $Z[f]) && h.beAttacked && h.PZ ? $(e).childNodes[1].src = h.getRaven(e, h) ? (oSym.addTask(
                4200,
                (i) => {
                  var j2 = $P[i];
                  j2 && (j2.canTrigger = 1, $(i).childNodes[1].src = "images/Plants/Chomper/Chomper-HD.webp");
                },
                [e]
              ), "images/Plants/Chomper/ChomperDigest.gif") : (g.canTrigger = 1, "images/Plants/Chomper/Chomper-HD.webp") : oSym.addTask(
                18,
                (i) => {
                  var j2 = $P[i];
                  j2 && (j2.canTrigger = 1, $(i).childNodes[1].src = "images/Plants/Chomper/Chomper-HD.webp");
                },
                [e]
              ));
            },
            [c, d2]
          );
        },
        [a, b]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedDoomShroom.js
  var oSeedDoomShroom = InheritO(oFumeShroom, {
    EName: "oSeedDoomShroom",
    CName: "Doom-shroom",
    width: 102,
    height: 91,
    beAttackedPointR: 80,
    coolTime: 50,
    SunNum: 0,
    AudioArr: ["doomshroom"],
    PicArr: [
      "images/Card/Plants/DoomShroom.png",
      "images/Plants/DoomShroom/0.gif",
      "images/Plants/DoomShroom/DoomShroom.gif",
      "images/Plants/DoomShroom/Sleep.gif",
      "images/Plants/DoomShroom/BeginBoom.gif",
      "images/Plants/DoomShroom/crater10.png",
      "images/Plants/DoomShroom/crater11.png",
      "images/Plants/DoomShroom/crater20.png",
      "images/Plants/DoomShroom/crater21.png",
      "images/Plants/DoomShroom/crater30.png",
      "images/Plants/DoomShroom/crater31.png",
      "images/Plants/DoomShroom/Boom.png"
    ],
    Tooltip: "Destroys a large area, leaving a crater in its wake",
    Produce: "Blasts a large area and leaves a crater.",
    InitTrigger() {
    },
    BirthStyle(c, d2, b, a) {
      oS.DKind ? (c.Sleep = 1, b.childNodes[1].src = c.PicArr[c.SleepGif]) : (c.Sleep = 0, c.getHurt = function() {
      }, b.childNodes[1].src = "images/Plants/DoomShroom/BeginBoom.gif", c.NormalAttack(d2));
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
    },
    WakeUP(a) {
      var b = a.id;
      a.Sleep = 0;
      a.getHurt = function() {
      };
      $(b).childNodes[1].src = "images/Plants/DoomShroom/BeginBoom.gif";
      a.NormalAttack(b);
    },
    NormalAttack(a) {
      oSym.addTask(
        50,
        (c) => {
          PlaySound2("doomshroom");
          var d2 = $P[c];
          var q = c + "_Boom";
          if (d2) {
            var g = $(c);
            var l = d2.R;
            var h = l > 3 ? l - 2 : 1;
            var f = Math.min(oS.R, l + 2);
            var n = d2.pixelLeft - 240;
            var m = d2.pixelRight + 240;
            var e;
            var k;
            var b = GetC(d2.AttackedLX);
            var o;
            var r = l + "_" + b;
            var j2 = oGd.$;
            do {
              k = (e = oZ.getArZ(n, m, h)).length;
              while (k--) {
                e[k].getExplosion();
              }
            } while (h++ < f);
            d2.Die();
            (o = j2[r + "_0"]) && o.Die();
            (o = j2[r + "_2"]) && o.Die();
            oGd.$Crater[r] = 2;
            NewEle(
              q,
              "div",
              "position:absolute;overflow:hidden;z-index:" + (d2.zIndex + 2) + ";width:283px;height:324px;left:" + (d2.pixelLeft - 80) + "px;top:" + (d2.pixelTop - 220) + "px;background:url(images/Plants/DoomShroom/Boom.png) no-repeat",
              0,
              EDPZ
            );
            oSym.addTask(
              20,
              (i) => {
                ClearChild(i);
              },
              [
                NewEle(
                  q,
                  "div",
                  "position:absolute;z-index:20;width:900px;height:600px;left:0;top:0;background:#FFF;*filter:alpha(opacity=50);opacity:.5",
                  0,
                  EDPZ
                )
              ]
            );
            ImgSpriter(
              q,
              c,
              [
                ["0 0", 10, 1],
                ["-283px 0", 10, 2],
                ["-566px 0", 10, 3],
                ["-849px 0", 10, 4],
                ["-1132px 0", 10, 5],
                ["-1415px 0", 10, 6],
                ["-1698px 0", 10, 7],
                ["-1981px 0", 10, 8],
                ["-2264px 0", 10, 9],
                ["-2547px 0", 10, -1]
              ],
              0,
              (i, p) => {
                ClearChild($(i));
                d2.setCrater(c + "_crater", l, b, d2.pixelLeft + 3, d2.pixelTop + 50);
              }
            );
          }
        },
        [a]
      );
    },
    setCrater(f, b, d2, e, c) {
      var a;
      switch (oGd.$LF[b]) {
        case 1:
          a = NewEle(
            f,
            "div",
            "position:absolute;z-index:" + (3 * b - 1) + ";overflow:hidden;background:url(images/Plants/DoomShroom/crater1" + oS.DKind + ".png) no-repeat;width:90px;height:61px;left:" + (e || GetX(d2) - 45) + "px;top:" + (c || GetY(b) - 30) + "px",
            0,
            EDPZ
          );
          break;
        case 2:
          a = NewEle(
            f,
            "div",
            "position:absolute;z-index:" + (3 * b - 1) + ";overflow:hidden;background:url(images/Plants/DoomShroom/crater2" + oS.DKind + ".png) no-repeat;width:85px;height:53px;left:" + (e || GetX(d2) - 42) + "px;top:" + (c || GetY(b) - 26) + "px",
            0,
            EDPZ
          );
          break;
        case 3:
          a = NewEle(
            f,
            "div",
            "position:absolute;z-index:" + (3 * b - 1) + ";overflow:hidden;background:url(images/Plants/DoomShroom/crater31.png) no-repeat;width:75px;height:77px;left:" + (e || GetX(d2) - 37) + "px;top:" + (c || GetY(b) - 19) + "px",
            0,
            EDPZ
          );
          break;
        default:
      }
      oSym.addTask(
        9e3,
        (g) => {
          var h = b + "_" + d2;
          g.style.backgroundPosition = "100% 0";
          oGd.$Crater[h] = 1;
          oSym.addTask(
            9e3,
            (i, j2) => {
              ClearChild(i);
              delete oGd.$Crater[j2];
            },
            [g, h]
          );
        },
        [a]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedFumeShroom.js
  var oSeedFumeShroom = InheritO(CPlants, {
    EName: "oSeedFumeShroom",
    CName: "Fume-shroom",
    width: 100,
    height: 88,
    beAttackedPointR: 80,
    SunNum: 0,
    BookHandBack: "Night",
    SleepGif: 3,
    night: true,
    PicArr: [
      "images/Card/Plants/FumeShroom.png",
      "images/Plants/FumeShroom/0.gif",
      "images/Plants/FumeShroom/FumeShroom.gif",
      "images/Plants/FumeShroom/FumeShroomSleep.gif",
      "images/Plants/FumeShroom/FumeShroomAttack.gif",
      "images/Plants/FumeShroom/FumeShroomBullet.gif"
    ],
    AudioArr: ["fume"],
    Tooltip: "Shoots fumes that can pass through screen doors",
    Produce: `Fume-shroom's fumes can penetrate Screen Doors.<p>Harm:<font color="#CC241D">Normal, can penetrate Screen Doors</font><br>Scope:<font color="#CC241D">All zombies within the fumes<br>Sleeps during the day</font></p>\u201CI used to have a dead-end job producing yeast spores</font><br>for a bakery,\u201D said Fume-shroom. \u201CThen Puff-shroom, God</font><br>bless him, told me about this opportunity to blast zombies.</font><br>Now I really feel like I'm a completely different fungus.\u201D`,
    GetDY(b, c, a) {
      return a[0] ? -18 : -10;
    },
    GetDX() {
      return -45;
    },
    BirthStyle(c, d2, b, a) {
      oS.DKind && (c.canTrigger = 0, c.Sleep = 1, b.childNodes[1].src = c.PicArr[c.SleepGif]);
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
    },
    PrivateBirth(b) {
      var a = b.id;
      NewEle(
        a + "_Bullet",
        "div",
        "position:absolute;visibility:hidden;width:343px;height:62px;left:" + b.AttackedRX + "px;top:" + (b.pixelTop + 5) + "px;background:url(images/Plants/FumeShroom/FumeShroomBullet.gif);z-index:" + (b.zIndex + 1),
        0,
        EDPZ
      );
    },
    PrivateDie(a) {
      ClearChild($(a.id + "_Bullet"));
    },
    getTriggerRange(a, b, c) {
      return [[b, Math.min(c + 330, oS.W), 0]];
    },
    NormalAttack() {
      PlaySound2("fume");
      var f = this;
      var d2 = oZ.getArZ(f.AttackedLX, Math.min(f.AttackedRX + 330, oS.W), f.R);
      var e = d2.length;
      var g;
      var c = f.id;
      var b = $(c);
      var a = c + "_Bullet";
      while (e--) {
        (g = d2[e]).Altitude < 2 && g.getHit1(g, 20);
      }
      b.childNodes[1].src = "images/Plants/FumeShroom/FumeShroomAttack.gif";
      SetVisible($(a));
      ImgSpriter(
        a,
        c,
        [
          ["0 0", 9, 1],
          ["0 -62px", 9, 2],
          ["0 -124px", 9, 3],
          ["0 -186px", 9, 4],
          ["0 -248px", 9, 5],
          ["0 -310px", 9, 6],
          ["0 -372px", 9, 7],
          ["0 -434px", 9, -1]
        ],
        0,
        (i, j2) => {
          var h = $(j2);
          $P[j2] && (h.childNodes[1].src = "images/Plants/FumeShroom/FumeShroom.gif", SetHidden($(i)));
        }
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedGarlic.js
  var oSeedGarlic = InheritO(CPlants, {
    EName: "oSeedGarlic",
    CName: "Garlic",
    width: 60,
    height: 59,
    beAttackedPointR: 40,
    SunNum: 0,
    HP: 400,
    PicArr: [
      "images/Card/Plants/Garlic.png",
      "images/Plants/Garlic/0.gif",
      "images/Plants/Garlic/Garlic.gif",
      "images/Plants/Garlic/Garlic_body2.gif",
      "images/Plants/Garlic/Garlic_body3.gif"
    ],
    Tooltip: "Diverts zombies into other lanes",
    Produce: "Diverts zombies into another lane.",
    CanGrow(c, b, f) {
      var a = b + "_" + f;
      var d2 = c[1];
      var e = oS.ArP;
      return e ? oGd.$LF[b] === 1 ? f > 0 && f < e.ArC[1] && !(oGd.$Crater[a] || oGd.$Tombstones[a] || d2) : c[0] && !d2 : d2 && d2.EName === "oGarlic" ? 1 : oGd.$LF[b] === 1 ? !(f < 1 || f > 9 || oGd.$Crater[a] || oGd.$Tombstones[a] || d2) : c[0] && !d2;
    },
    InitTrigger() {
    },
    HurtStatus: 0,
    getHurt(e, b, a) {
      let yuckrng = Math.floor(Math.random() * 2) + 1;
      if (yuckrng === 1) {
        PlaySound2("yuck");
      } else if (yuckrng === 2) {
        PlaySound2("yuck2");
      }
      var c = this;
      var d2 = $(c.id).childNodes[1];
      !(b % 3) ? (c.HP -= 20) < 1 ? c.Die() : (e.ChangeR({
        R: c.R
      }), c.HP < 134 ? c.HurtStatus < 2 && (c.HurtStatus = 2, d2.src = "images/Plants/Garlic/Garlic_body3.gif") : c.HP < 267 && c.HurtStatus < 1 && (c.HurtStatus = 1, d2.src = "images/Plants/Garlic/Garlic_body2.gif")) : c.Die(1);
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedGloomShroom.js
  var oSeedGloomShroom = InheritO(oSeedFumeShroom, {
    EName: "oSeedGloomShroom",
    CName: "Gloom-shroom",
    width: 112,
    height: 81,
    beAttackedPointR: 92,
    SunNum: 0,
    PicArr: [
      "images/Card/Plants/GloomShroom.png",
      "images/Plants/GloomShroom/0.gif",
      "images/Plants/GloomShroom/GloomShroom.gif",
      "images/Plants/GloomShroom/GloomShroomSleep.gif",
      "images/Plants/GloomShroom/GloomShroomAttack.gif",
      "images/Plants/GloomShroom/GloomShroomBullet.gif"
    ],
    AudioArr: ["kernelpult", "kernelpult2"],
    Tooltip: 'Releases heavy fumes in an area around itself  <p> <font color="red">(requires fume-shroom)</font>',
    Produce: "Attacks all around itself.",
    CanGrow(b, a, d2) {
      var c = b[1];
      return c && c.EName === "oSeedFumeShroom";
    },
    BirthStyle(c, d2, b, a) {
      oGd.$[c.R + "_" + c.C + "_1"] && oGd.$[c.R + "_" + c.C + "_1"].Sleep && (c.canTrigger = 0, c.Sleep = 1, b.childNodes[1].src = c.PicArr[3]);
      EditEle(b, { id: d2 }, a, EDPZ);
    },
    GetDX() {
      return -58;
    },
    PrivateBirth(b) {
      var a = b.id;
      NewEle(
        a + "_Bullet",
        "div",
        "position:absolute;visibility:hidden;width:210px;height:200px;left:" + (b.pixelLeft - 60) + "px;top:" + (b.pixelTop - 65) + "px;background:url(images/Plants/GloomShroom/GloomShroomBullet.gif);z-index:" + (b.zIndex + 1),
        0,
        EDPZ
      );
    },
    PrivateDie(a) {
      ClearChild($(a.id + "_Bullet"));
    },
    getTriggerRange(c, d2, e) {
      var f = GetX(this.C);
      var b = this.MinX = f - 120;
      var a = this.MaxX = f + 120;
      return [[b, a, 0]];
    },
    getTriggerR(c) {
      var b = this.MinR = c > 2 ? c - 1 : 1;
      var a = this.MaxR = c < oS.R ? Number(c) + 1 : c;
      return [b, a];
    },
    NormalAttack() {
      var k = this;
      var g;
      var f = k.MaxR;
      var c = k.MinX;
      var b = k.MaxX;
      var e;
      var h;
      var a;
      var j2 = k.id;
      var d2 = $(j2);
      var l = j2 + "_Bullet";
      for (g = k.MinR; g <= f; g++) {
        e = oZ.getArZ(c, b, g);
        for (h = e.length; h--; (a = e[h]).Altitude < 2 && a.getHit1(a, 80)) {
        }
      }
      oSym.addTask(
        100,
        function soundLoop(i) {
          PlaySound2(["kernelpult", "kernelpult2"][Math.floor(Math.random() * 2)]);
          --i && oSym.addTask(100, soundLoop, [i]);
        },
        [4]
      );
      d2.childNodes[1].src = "images/Plants/GloomShroom/GloomShroomAttack.gif";
      SetVisible($(l));
      ImgSpriter(
        l,
        j2,
        [
          ["0 0", 9, 1],
          ["0 -200px", 9, 2],
          ["0 -400px", 9, 3],
          ["0 -600px", 9, 4],
          ["0 -800px", 9, 5],
          ["0 -1000px", 9, 6],
          ["0 -1200px", 9, 7],
          ["0 -1400px", 9, 8],
          ["0 -1600px", 9, 9],
          ["0 -1800px", 9, 10],
          ["0 -2000px", 9, 11],
          ["0 -2200px", 9, -1]
        ],
        0,
        (m, n) => {
          var i = $(n);
          $P[n] && (i.childNodes[1].src = "images/Plants/GloomShroom/GloomShroom.gif");
          SetHidden($(m));
        }
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedHypnoShroom.js
  var oSeedHypnoShroom = InheritO(oFumeShroom, {
    EName: "oSeedHypnoShroom",
    CName: "Hypno-shroom",
    width: 71,
    height: 78,
    beAttackedPointL: 10,
    beAttackedPointR: 61,
    SunNum: 0,
    coolTime: 30,
    HP: 0,
    PicArr: [
      "images/Card/Plants/HypnoShroom.png",
      "images/Plants/HypnoShroom/0.gif",
      "images/Plants/HypnoShroom/HypnoShroom.gif",
      "images/Plants/HypnoShroom/HypnoShroomSleep.gif"
    ],
    Tooltip: "Makes a zombie fight for you",
    Produce: "Turns its eater against other zombies.",
    InitTrigger() {
    },
    getHurt(d2, b, a) {
      var c = this;
      switch (b) {
        case 3:
          (c.HP -= a) < 1 && c.Die();
          break;
        case 0:
          !c.Sleep && d2.bedevil(d2);
          d2.EleBody.style.filter += " hue-rotate(180deg) saturate(2)";
          PlaySound2("mindcontrolled");
          c.Die();
          break;
        default:
          c.Die(1);
      }
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedIceShroom.js
  var oSeedIceShroom = InheritO(oSeedFumeShroom, {
    EName: "oSeedIceShroom",
    CName: "Ice-shroom",
    width: 83,
    height: 75,
    beAttackedPointR: 63,
    SunNum: 0,
    coolTime: 50,
    PicArr: [
      "images/Card/Plants/IceShroom.png",
      "images/Plants/IceShroom/0.gif",
      "images/Plants/IceShroom/IceShroom.gif",
      "images/Plants/IceShroom/IceShroomSleep.gif",
      "images/Plants/IceShroom/Snow.gif",
      "images/Plants/IceShroom/icetrap.gif"
    ],
    AudioArr: ["frozen", "wakeup"],
    Tooltip: "Temporarily immobilizes all zombies on the screen",
    Produce: "Freezes all zombies briefly.",
    GetDX: CPlants.prototype.GetDX,
    GetDY: CPlants.prototype.GetDY,
    InitTrigger() {
    },
    PrivateDie(a) {
    },
    PrivateBirth(a) {
      !oS.DKind ? (a.NormalAttack(a.id), a.getHurt = function(d2, c, b) {
      }) : a.getHurt = CPlants.prototype.getHurt;
    },
    WakeUP(a) {
      var b = a.id;
      a.Sleep = 0;
      $(b).childNodes[1].src = "images/Plants/IceShroom/IceShroom.gif";
      a.NormalAttack(b);
    },
    NormalAttack(a) {
      oSym.addTask(
        100,
        (c) => {
          var f = $P[c];
          if (f) {
            PlaySound2("frozen");
            var e;
            var d2;
            var b = "Snow_" + Math.random();
            for (d2 in $Z) {
              (e = $Z[d2]).ZX < 901 && e.getFreeze(e, d2);
            }
            oSym.addTask(
              40,
              (g) => {
                ClearChild(g);
              },
              [
                NewEle(
                  b,
                  "div",
                  "position:absolute;left:0;top:0;width:900px;height:600px;z-index:10;filter:alpha(opacity=50);opacity:.5;background:#9CF url(images/Plants/IceShroom/Snow.gif) no-repeat scroll " + (f.pixelLeft - 197) + "px " + (f.pixelTop - 80) + "px",
                  0,
                  EDPZ
                )
              ]
            );
            f.Die();
          }
        },
        [a]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedJalapeno.js
  var oSeedJalapeno = InheritO(oCherryBomb, {
    EName: "oSeedJalapeno",
    CName: "Jalapeno",
    width: 68,
    height: 89,
    SunNum: 0,
    beAttackedPointR: 48,
    PicArr: [
      "images/Card/Plants/Jalapeno.png",
      "images/Plants/Jalapeno/0.gif",
      "images/Plants/Jalapeno/Jalapeno.gif",
      "images/Plants/Jalapeno/JalapenoAttack.gif"
    ],
    AudioArr: ["jalapeno"],
    Tooltip: "Destroys an entire lane of zombies",
    Produce: "Burns an entire lane.",
    PrivateBirth(a) {
      oSym.addTask(
        40,
        (j2) => {
          var h = $P[j2];
          if (h) {
            PlaySound2("jalapeno");
            var b = $(j2);
            var f = h.R;
            var c = oZ.getArZ(100, oS.W, f);
            var e = c.length;
            var g = oGd.$Ice[f];
            var d2 = oGd.$Crater;
            while (e--) {
              c[e].getExplosion();
            }
            h.Die(1);
            EditEle(
              b.childNodes[1],
              {
                src: "images/Plants/Jalapeno/JalapenoAttack.gif"
              },
              {
                width: "755px",
                height: "131px",
                left: 120 - h.pixelLeft + "px",
                top: "-42px"
              }
            );
            oSym.addTask(135, ClearChild, [b]);
            ClearChild($("dIceCar" + f));
            if (g) {
              for (e = g[1]; e < 11; e++) {
                delete d2[f + "_" + e];
              }
            }
          }
        },
        [a.id]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedLilyPad.js
  var oSeedLilyPad = InheritO(oFlowerPot2, {
    BookHandBack: "Pool",
    Stature: -1,
    EName: "oSeedLilyPad",
    CName: "LilyPad",
    width: 79,
    height: 58,
    beAttackedPointR: 59,
    //     HP: 1e3,
    PicArr: ["images/Card/Plants/LilyPad.png", "images/Plants/LilyPad/0.gif", "images/Plants/LilyPad/LilyPad.gif"],
    getShadow(a) {
      return "left:-8px;top:25px";
    },
    CanGrow(c, b, d2) {
      var a = b + "_" + d2;
      return !(d2 < 1 || d2 > 9 || oGd.$LF[b] - 2 || c[0] || c[1] || oGd.$Crater[a] || oGd.$Tombstones[a]);
    },
    Tooltip: "Lilypads allow you to grow non-aquatic plants on them\u3002",
    Produce: 'Lilypads allow you to grow non-aquatic plants on top of them\u3002<p>Features:<font color="#CC241D">Non-aquatic plants can be planted on it<br>Must be planted on water</font></p>Lilypad never complains, it never wants to know what happened</font><br> Plant a plant on it and it wont say anything.</font><br>\uFF0CDoes it have any surprising ideas or terrible secrets?\uFF1F</font><br>Lotus Ye buries all these inside of her heart\u3002'
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedPeashooter.js
  var oSeedPeashooter = InheritO(CPlants, {
    EName: "oSeedPeashooter",
    CName: "Peashooter",
    width: 71,
    height: 71,
    beAttackedPointR: 51,
    SunNum: 0,
    BKind: 0,
    AudioArr: ["splat1", "splat2", "splat3", "plastichit", "shieldhit", "shieldhit2"],
    PicArr: [
      "images/Card/Plants/Peashooter.png",
      "images/Plants/Peashooter/0.gif",
      "images/Plants/Peashooter/Peashooter-HD.webp",
      "images/Plants/PB00.gif",
      "images/Plants/PeaBulletHit.gif"
    ],
    Tooltip: "Shoots peas at the enemy",
    Produce: 'Pea shooters are your first line of defense. They shoot peas at attacking zombies.<p>Damage: <font color="#CC241D">normal</font></p>How can a single plant grow and shoot so many peas so quickly? Peashooter says, "Hard work, commitment, and a healthy, well-balanced breakfast of sunlight and high-fiber carbon dioxide make it all possible." ',
    PrivateBirth(a) {
      a.BulletEle = NewImg(0, a.PicArr[3], "left:" + (a.AttackedLX - 40) + "px;top:" + (a.pixelTop + 3) + "px;visibility:hidden;z-index:" + (a.zIndex + 2));
    },
    PrivateDie(a) {
      a.BulletEle = null;
    },
    NormalAttack() {
      var a = this;
      var b = "PB" + Math.random();
      EditEle(
        a.BulletEle.cloneNode(false),
        {
          id: b
        },
        0,
        EDPZ
      );
      oSym.addTask(
        15,
        (d2) => {
          var c = $(d2);
          c && SetVisible(c);
        },
        [b]
      );
      oSym.addTask(
        1,
        function movePea(f, j2, h, c, n, i, m, k, o, g) {
          var l;
          var e = GetC(n);
          var d2 = oZ["getZ" + c](n, i);
          m === 0 && g[i + "_" + e] && k !== e && (PlaySound2("firepea"), m = 1, h = 40, k = e, j2.src = "images/Plants/PB" + m + c + ".png");
          d2 && d2.Altitude === 1 ? (d2[{
            "-1": "getSnowPea",
            0: "getPea",
            1: "getFirePea"
          }[m]](d2, h, c), SetStyle(j2, {
            left: o + 28 + "px"
          }).src = ["images/Plants/PeaBulletHit.gif", "images/Plants/FireBulletHit.webp"][m], oSym.addTask(10, ClearChild, [j2])) : (n += l = !c ? 5 : -5) < oS.W && n > 100 ? (j2.style.left = (o += l) + "px", oSym.addTask(1, movePea, [f, j2, h, c, n, i, m, k, o, g])) : ClearChild(j2);
        },
        [b, $(b), 20, 0, a.AttackedLX, a.R, 0, 0, a.AttackedLX - 40, oGd.$Torch]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedPlantern.js
  var oSeedPlantern = InheritO(CPlants, {
    EName: "oSeedPlantern",
    CName: "Plantern",
    width: 250,
    height: 237,
    beAttackedPointL: 105,
    beAttackedPointR: 145,
    coolTime: 30,
    BookHandBack: "Night",
    SunNum: 0,
    PicArr: ["images/Card/Plants/Plantern.png", "images/Plants/Plantern/0.gif", "images/Plants/Plantern/Plantern.gif", "images/Plants/Plantern/light.gif"],
    Tooltip: "Lights up nearby fog",
    Produce: "Lights up nearby fog.",
    PrivateBirth(c) {
      var a = c.R;
      var b = c.C;
      oGd.$Plantern[a + "_" + b] = c.id;
      NewImg("", "images/Plants/Plantern/light.gif", "filter:alpha(opacity=30);opacity:.3;left:0;top:0;z-index:" + c.zIndex, $(c.id));
      oS.HaveFog && oGd.GatherFog(a, b, 2, 3, 0), oFlowerVase.prototype.FreshXRay();
    },
    InitTrigger() {
    },
    PrivateDie(c) {
      var a = c.R;
      var b = c.C;
      delete oGd.$Plantern[a + "_" + b];
      oS.HaveFog && oGd.GatherFog(a, b, 2, 3, 1), oFlowerVase.prototype.FreshXRay();
    },
    GetDY(b, c, a) {
      return a[0] ? 70 : 74;
    },
    getShadow(a) {
      return "left:" + (a.width * 0.5 - 43) + "px;top:" + (a.height - 100) + "px";
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedPotatoMine.js
  var oSeedPotatoMine = InheritO(CPlants, {
    EName: "oSeedPotatoMine",
    CName: "Potato Mine",
    width: 75,
    height: 55,
    beAttackedPointR: 55,
    SunNum: 0,
    coolTime: 30,
    Stature: -1,
    HP: 1e3,
    CanGrow(c, b, e) {
      var a = b + "_" + e;
      var d2 = oS.ArP;
      return d2 ? oGd.$LF[b] === 1 ? e > 0 && e < d2.ArC[1] && !(oGd.$Crater[a] || oGd.$Tombstones[a] || c[1]) : c[0] && !c[1] : oGd.$LF[b] === 1 ? !(e < 1 || e > 9 || oGd.$Crater[a] || oGd.$Tombstones[a] || c[1]) : c[0] && !c[1];
    },
    PicArr: [
      "images/Card/Plants/PotatoMine.png",
      "images/Plants/PotatoMine/0.gif",
      "images/Plants/PotatoMine/PotatoMine-HD.webp",
      "images/Plants/PotatoMine/PotatoMineNotReady.gif",
      "images/Plants/PotatoMine/PotatoMine_mashed.gif",
      "images/Plants/PotatoMine/ExplosionSpudow.gif"
    ],
    Tooltip: "Explodes on contact, but takes time to arm itself",
    Produce: 'Potato mines are powerful, but they take time</font><br>to arm yourself. You should plant them in the way of zombies</font><br>, which explode when they are touched.<p>Harm:<font color="CC241D">huge</font><br>Scope:<font color="#CC241D">All zombies in a small area</font><br>Instructions:<font color="#CC241D">It takes some preparation time to use alone.</font></p>Some people say Potato Ray is lazy because he always puts everything</font><br>Save for last. Tudou Lei didnt have time to talk to them, he was busy with exams</font><br>Consider his investment strategy.',
    Status: 0,
    AudioArr: ["potato_mine"],
    canTrigger: 0,
    BirthStyle(d2, e, c, b, a) {
      c.childNodes[1].src = !a ? "images/Plants/PotatoMine/PotatoMineNotReady.gif" : (~(function() {
        d2.Status = 1;
        d2.canTrigger = 1;
        d2.getHurt = d2.getHurt2;
      })(), "images/Plants/PotatoMine/PotatoMine-HD.webp");
      EditEle(
        c,
        {
          id: e
        },
        b,
        EDPZ
      );
    },
    getHurt2(d2, b, a) {
      var c = this;
      b > 2 ? (c.HP -= a) < 1 && c.Die() : c.NormalAttack(c.pixelLeft, c.pixelRight, c.R);
    },
    PrivateBirth(b, a) {
      !a && oSym.addTask(
        1500,
        (d2) => {
          var c = $P[d2];
          c && ($(d2).childNodes[1].src = "images/Plants/PotatoMine/PotatoMine-HD.webp", c.Status = 1, c.canTrigger = 1, c.getHurt = c.getHurt2);
        },
        [b.id]
      );
    },
    getTriggerRange(a, b, c) {
      return [[b, c, 0]];
    },
    TriggerCheck(e, c) {
      var a = this.R;
      var b = this.C;
      e.beAttacked && e.Altitude < 2 && !oGd.$[a + "_" + b + "_2"] && this.NormalAttack(this.pixelLeft, this.pixelRight, this.R);
    },
    NormalAttack(j2, h, e) {
      var g = this;
      var b = g.id;
      var d2 = $(b);
      var c = oZ.getArZ(j2, h, e);
      var f = c.length;
      var a;
      while (f--) {
        (a = c[f]).Altitude < 2 && a.getThump();
      }
      g.Die(1);
      PlaySound2("potato_mine");
      EditEle(
        d2.childNodes[1],
        {
          src: "images/Plants/PotatoMine/PotatoMine_mashed.gif"
        },
        {
          width: "132px",
          height: "93px",
          left: "-40px",
          top: "-20px"
        }
      );
      NewImg(0, "images/Plants/PotatoMine/ExplosionSpudow.gif", "left:-90px;top:-40px", d2);
      oSym.addTask(
        200,
        (i) => {
          ClearChild(i.lastChild);
          oSym.addTask(100, ClearChild, [i]);
        },
        [d2]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedPuffShroom.js
  var oSeedPuffShroom = InheritO(oFumeShroom, {
    EName: "oSeedPuffShroom",
    CName: "Puff-shroom",
    width: 40,
    height: 66,
    beAttackedPointL: 15,
    beAttackedPointR: 25,
    SunNum: 0,
    Stature: -1,
    PicArr: [
      "images/Card/Plants/PuffShroom.png",
      "images/Plants/PuffShroom/0.gif",
      "images/Plants/PuffShroom/PuffShroom-HD.webp",
      "images/Plants/PuffShroom/PuffShroomSleep.gif",
      "images/Plants/ShroomBullet.gif",
      "images/Plants/ShroomBulletHit.gif"
    ],
    AudioArr: ["puff"],
    Tooltip: "Shoots short-ranged spores at the enemy",
    Produce: "Free short-range shooter.",
    GetDX: CPlants.prototype.GetDX,
    getTriggerRange(a, b, c) {
      return [[b, Math.min(c + 250, oS.W), 0]];
    },
    PrivateBirth(a) {
      a.BulletEle = NewImg(
        0,
        "images/Plants/ShroomBullet.gif",
        "left:" + (a.AttackedLX - 46) + "px;top:" + (a.pixelTop + 40) + "px;visibility:hidden;z-index:" + (a.zIndex + 2)
      );
    },
    PrivateDie(a) {
      a.BulletEle = null;
    },
    NormalAttack() {
      PlaySound2("puff");
      var b = this;
      var c = "PSB" + Math.random();
      var a = b.AttackedLX;
      EditEle(
        b.BulletEle.cloneNode(false),
        {
          id: c
        },
        0,
        EDPZ
      );
      oSym.addTask(
        15,
        (e) => {
          var d2 = $(e);
          d2 && SetVisible(d2);
        },
        [c]
      );
      const moveBullet = function(j2, d2, e, f, g) {
        var i = GetC(e);
        var h = oZ.getZ0(e, f);
        h && h.Altitude === 1 ? (h.getPea(h, 20, 0), SetStyle(d2, {
          left: g + 38 + "px"
        }).src = "images/Plants/ShroomBulletHit.gif", oSym.addTask(10, ClearChild, [d2])) : (e += 5) < oS.W ? (d2.style.left = (g += 5) + "px", oSym.addTask(1, moveBullet, [j2, d2, e, f, g])) : ClearChild(d2);
      };
      oSym.addTask(1, moveBullet, [c, $(c), a, b.R, a - 46]);
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedPumpkinHead.js
  var oSeedPumpkinHead = InheritO(CPlants, {
    EName: "oSeedPumpkinHead",
    CName: "Pumpkin",
    width: 97,
    height: 67,
    beAttackedPointL: 15,
    beAttackedPointR: 82,
    SunNum: 0,
    PKind: 2,
    HP: 4e3,
    coolTime: 30,
    zIndex: 1,
    PicArr: [
      "images/Card/Plants/PumpkinHead.png",
      "images/Plants/PumpkinHead/0.gif",
      "images/Plants/PumpkinHead/PumpkinHead.gif",
      "images/Plants/PumpkinHead/PumpkinHead1.gif",
      "images/Plants/PumpkinHead/PumpkinHead2.gif",
      "images/Plants/PumpkinHead/Pumpkin_damage1.gif",
      "images/Plants/PumpkinHead/Pumpkin_damage2.gif",
      "images/Plants/PumpkinHead/Pumpkin_back.gif"
    ],
    Tooltip: "Protects plants that are within its shell",
    Produce: "Protects a plant inside its shell.",
    CanGrow(c, b, d2) {
      var a = b + "_" + d2;
      return c[2] ? 1 : oGd.$LF[b] === 1 ? !(d2 < 1 || d2 > 9 || oGd.$Crater[a] || oGd.$Tombstones[a]) : c[0];
    },
    GetDY(b, c, a) {
      return a[0] ? -12 : -5;
    },
    HurtStatus: 0,
    getHurt(e, c, b) {
      var d2 = this;
      var f = d2.id;
      var a = $(f);
      switch (true) {
        case (c && c < 3):
          d2.Die(1);
          break;
        case (d2.HP -= b) < 1:
          d2.Die();
          break;
        case d2.HP < 1334:
          d2.HurtStatus < 2 && (d2.HurtStatus = 2, a.childNodes[1].src = "images/Plants/PumpkinHead/Pumpkin_damage2.gif");
          break;
        case d2.HP < 2667:
          d2.HurtStatus < 1 && (d2.HurtStatus = 1, a.childNodes[1].src = "images/Plants/PumpkinHead/Pumpkin_damage1.gif", $(f + "_2").src = "images/Plants/PumpkinHead/Pumpkin_back.gif");
      }
    },
    InitTrigger() {
    },
    BirthStyle(c, d2, b, a) {
      b.childNodes[1].src = "images/Plants/PumpkinHead/PumpkinHead1.gif";
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
      NewImg(d2 + "_2", "images/Plants/PumpkinHead/PumpkinHead2.gif", "left:" + c.pixelLeft + "px;top:" + c.pixelTop + "px;z-index:" + (c.zIndex - 2), EDPZ);
    },
    PrivateDie(a) {
      ClearChild($(a.id + "_2"));
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedRepeater.js
  var oSeedRepeater = InheritO(oPeashooter2, {
    EName: "oSeedRepeater",
    CName: "Repeater",
    width: 73,
    height: 71,
    beAttackedPointR: 53,
    SunNum: 0,
    PicArr: [
      "images/Card/Plants/Repeater.png",
      "images/Plants/Repeater/0.gif",
      "images/Plants/Repeater/Repeater.gif",
      "images/Plants/PB00.gif",
      "images/Plants/PeaBulletHit.gif"
    ],
    AudioArr: ["splat1", "splat2", "splat3", "plastichit", "shieldhit", "shieldhit2"],
    Tooltip: "Fires two peas at a time",
    Produce: 'Dual shooters can shoot two peas at once<p>Harm:<font color="#CC241D">Medium (per piece)</font><br>Launch speed:<font color="#CC241D">double</font></p>The dual shooter is fierce, and he grew up on the street. Hes not in now</font><br>Regardless of anyones opinion, whether its a plant or a zombie, he fights</font><br>Out of peas, is to keep others away from him. Actually, double</font><br>The launcher has been secretly longing for love.',
    NormalAttack1: oPeashooter2.prototype.NormalAttack,
    NormalAttack(a) {
      this.NormalAttack1();
      oSym.addTask(
        15,
        (c) => {
          var b = $P[c];
          b && b.NormalAttack1();
        },
        [this.id]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedRepeater2.js
  var oSeedRepeater2 = InheritO(oRepeater, {
    EName: "oSeedRepeater2",
    CName: "Reverse Repeater",
    SunNum: 0,
    PicArr: [
      "images/Card/Plants/Repeater2.png",
      "images/Plants/Repeater2/0.gif",
      "images/Plants/Repeater2/Repeater2.gif",
      "images/Plants/PB00.gif",
      "images/Plants/PeaBulletHit.gif"
    ],
    NormalAttack1() {
      var a = this;
      var b = "PB" + Math.random();
      EditEle(
        a.BulletEle.cloneNode(false),
        {
          id: b
        },
        0,
        EDPZ
      );
      oSym.addTask(
        15,
        (d2) => {
          var c = $(d2);
          c && SetVisible(c);
        },
        [b]
      );
      oSym.addTask(
        1,
        function moveItem1(f, j2, h, c, n, i, m, k, o, g) {
          var l;
          var e = GetC(n);
          var d2 = oZ["getZ" + c](n, i);
          m === 0 && g[i + "_" + e] && k !== e && (PlaySound2("firepea"), m = 1, h = 40, k = e, j2.src = "images/Plants/PB" + m + c + ".png");
          d2 && d2.Altitude === 1 ? (d2[{
            "-1": "getSnowPea",
            0: "getPea",
            1: "getFirePea"
          }[m]](d2, h, c), SetStyle(j2, {
            left: o + 28 + "px",
            width: "52px",
            height: "46px"
          }).src = "images/Plants/PeaBulletHit.gif", oSym.addTask(10, ClearChild, [j2])) : (n += l = !c ? 5 : -5) < oS.W && n > 100 ? (j2.style.left = (o += l) + "px", oSym.addTask(1, moveItem1, [f, j2, h, c, n, i, m, k, o, g])) : ClearChild(j2);
        },
        [b, $(b), 20, 1, a.AttackedLX + 30, a.R, 0, 0, a.AttackedRX, oGd.$Torch]
      );
    },
    getTriggerRange(a, b, c) {
      return [[100, b + 25, 1]];
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedScaredyShroom.js
  var oSeedScaredyShroom = InheritO(oFumeShroom, {
    EName: "oSeedScaredyShroom",
    CName: "Scaredy-shroom",
    width: 57,
    height: 81,
    beAttackedPointR: 37,
    SunNum: 0,
    Cry: 0,
    ArZ: [],
    Attacking: 0,
    PicArr: [
      "images/Card/Plants/ScaredyShroom.png",
      "images/Plants/ScaredyShroom/0.gif",
      "images/Plants/ScaredyShroom/ScaredyShroom.gif",
      "images/Plants/ScaredyShroom/ScaredyShroomSleep.gif",
      "images/Plants/ScaredyShroom/ScaredyShroomCry.gif",
      "images/Plants/ShroomBullet.gif",
      "images/Plants/ShroomBulletHit.gif"
    ],
    Tooltip: "Long-ranged shooter that hides when enemies get near it",
    Produce: "Hides when enemies approach.",
    GetDX: CPlants.prototype.GetDX,
    getTriggerRange: CPlants.prototype.getTriggerRange,
    getTriggerR(c) {
      var b = this.MinR = c > 2 ? c - 1 : 1;
      var a = this.MaxR = c < oS.R ? Number(c) + 1 : c;
      return [b, a];
    },
    TriggerCheck(e, c) {
      var b = this;
      var a = b.id;
      e.PZ && Math.abs(e.ZX - b.MX) < 121 && e.beAttacked ? (b.ArZ.push(e.id), !b.Cry && (b.Cry = 1, $(a).childNodes[1].src = "images/Plants/ScaredyShroom/ScaredyShroomCry.gif", b.CryCheck(a))) : e.R === b.R && !b.Cry && !b.Attacking && e.Altitude > 0 && e.Altitude < 3 && b.NormalAttack();
    },
    PrivateBirth(c) {
      var b = c.AttackedLX;
      var a = b - 46;
      c.BulletClass = NewO({
        X: b,
        R: c.R,
        pixelLeft: a,
        F: oGd.MB2
      });
      c.BulletEle = NewImg(
        0,
        "images/Plants/ShroomBullet.gif",
        "left:" + a + "px;top:" + (c.pixelTop + 35) + "px;visibility:hidden;z-index:" + (c.zIndex + 2)
      );
      c.MX = b + 9;
    },
    PrivateDie(a) {
      a.BulletEle = null;
    },
    NormalAttack() {
      var c = this;
      var a = c.id;
      var d2 = "SSB" + Math.random();
      var b = c.AttackedLX;
      EditEle(
        c.BulletEle.cloneNode(false),
        {
          id: d2
        },
        0,
        EDPZ
      );
      oSym.addTask(
        1,
        function moveShroom(k, e, f, g, h) {
          var j2 = GetC(f);
          var i = oZ.getZ0(f, g);
          i && i.Altitude === 1 ? (i.getPea(i, 20, 0), SetStyle(e, {
            left: h + 38 + "px"
          }).src = "images/Plants/ShroomBulletHit.gif", oSym.addTask(10, ClearChild, [e])) : (f += 5) < oS.W ? (e.style.left = (h += 5) + "px", oSym.addTask(1, moveShroom, [k, e, f, g, h])) : ClearChild(e);
        },
        [d2, $(d2), b, c.R, b - 46]
      );
      c.Attacking = 1;
      oSym.addTask(
        10,
        (g, e) => {
          var f = $(g);
          f && SetVisible(f);
          oSym.addTask(
            130,
            (h) => {
              var i = $P[h];
              i && (i.Attacking = 0);
            },
            [e]
          );
        },
        [d2, a]
      );
    },
    CryCheck(a) {
      oSym.addTask(
        140,
        (b) => {
          var d2 = $P[b];
          var c;
          var f;
          var e;
          if (d2) {
            c = (f = d2.ArZ).length;
            while (c--) {
              (!(e = $Z[f[c]]) || !e.PZ || Math.abs(e.ZX - d2.MX) > 120) && f.splice(c, 1);
            }
            f.length ? d2.CryCheck(b) : (d2.Cry = 0, $(b).childNodes[1].src = "images/Plants/ScaredyShroom/ScaredyShroom.gif");
          }
        },
        [a]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedSeaShroom.js
  var oSeedSeaShroom = InheritO(oPuffShroom, {
    EName: "oSeedSeaShroom",
    CName: "Sea-shroom",
    width: 48,
    height: 99,
    beAttackedPointL: 10,
    beAttackedPointR: 40,
    coolTime: 30,
    BookHandBack: "Pool",
    Sleep: 0,
    getShadow(a) {
      return "display:none";
    },
    PicArr: [
      "images/Card/Plants/SeaShroom.png",
      "images/Plants/SeaShroom/0.gif",
      "images/Plants/SeaShroom/SeaShroom.gif",
      "images/Plants/SeaShroom/SeaShroomSleep.gif",
      "images/Plants/ShroomBullet.gif",
      "images/Plants/ShroomBulletHit.gif"
    ],
    CanGrow(c, b, d2) {
      var a = b + "_" + d2;
      return !(d2 < 1 || d2 > 9 || oGd.$LF[b] - 2 || c[0] || c[1] || oGd.$Crater[a] || oGd.$Tombstones[a]);
    },
    BirthStyle(c, d2, b, a) {
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
    },
    Tooltip: "Aquatic plant that shoots short-ranged spores",
    Produce: "Short-range aquatic shooter."
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedSnowPea.js
  var oSeedSnowPea = InheritO(oPeashooter2, {
    EName: "oSeedSnowPea",
    CName: "SnowPea",
    SunNum: 0,
    BKind: -1,
    PicArr: [
      "images/Card/Plants/SnowPea.png",
      "images/Plants/SnowPea/0.gif",
      "images/Plants/SnowPea/SnowPea-HD.webp",
      "images/Plants/PB-10.gif",
      "images/Plants/PeaBulletHit1.gif"
    ],
    AudioArr: ["frozen", "splat1", "splat2", "splat3", "shieldhit", "shieldhit2", "plastichit"],
    Tooltip: "Shoots frozen peas that damage and slow the enemy",
    Produce: 'The Frost Archer fires Frozen Peas to attack enemies and has</font><br>Slow down effect.<p>Harm:<font color="#CC241D">Medium, with a slowing effect</font></p>People often tell the ice shooter how cold he is, or</font><br>Admonish him to be calm. They told him to keep your composure. cold</font><br>The ice shooter just rolled his eyes. In fact, he heard it all.',
    NormalAttack() {
      var a = this;
      var b = "PB" + Math.random();
      EditEle(
        a.BulletEle.cloneNode(false),
        {
          id: b
        },
        0,
        EDPZ
      );
      oSym.addTask(
        15,
        (d2) => {
          var c = $(d2);
          c && SetVisible(c);
        },
        [b]
      );
      oSym.addTask(
        1,
        function moveItem1(f, j2, h, c, n, i, m, k, o, g) {
          var l;
          var e = GetC(n);
          var d2 = oZ["getZ" + c](n, i);
          m < 1 && g[i + "_" + e] && k !== e && (PlaySound2("firepea"), ++m && (h = 40), k = e, j2.src = "images/Plants/PB" + m + c + ".png");
          d2 && d2.Altitude === 1 ? (d2[{
            "-1": "getSnowPea",
            0: "getPea",
            1: "getFirePea"
          }[m]](d2, h, c), SetStyle(j2, {
            left: o + 28 + "px"
          }).src = "images/Plants/PeaBulletHit1.gif", oSym.addTask(10, ClearChild, [j2])) : (n += l = !c ? 5 : -5) < oS.W && n > 100 ? (j2.style.left = (o += l) + "px", oSym.addTask(1, moveItem1, [f, j2, h, c, n, i, m, k, o, g])) : ClearChild(j2);
        },
        [b, $(b), 30, 0, a.AttackedLX, a.R, -1, 0, a.AttackedLX - 40, oGd.$Torch]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedSpikeweed.js
  var oSeedSpikeweed = InheritO(CPlants, {
    EName: "oSeedSpikeweed",
    CName: "Spikeweed",
    width: 85,
    height: 35,
    beAttackedPointL: 10,
    beAttackedPointR: 75,
    SunNum: 0,
    Stature: -1,
    canEat: 0,
    PicArr: ["images/Card/Plants/Spikeweed.png", "images/Plants/Spikeweed/0.png", "images/Plants/Spikeweed/Spikeweed.webp"],
    Attack: 20,
    ArZ: {},
    Tooltip: "Pops tires and hurts zombies that step on it",
    Produce: "Damages passing enemies and punctures tires.",
    CanGrow(c, b, e) {
      var a = b + "_" + e;
      var d2 = oS.ArP;
      return d2 ? e > 0 && e < d2.ArC[1] && oGd.$LF[b] === 1 && !(c[1] || c[0]) : !(e < 1 || e > 9 || oGd.$LF[b] - 1 || c[1] || c[0] || oGd.$Crater[a] || oGd.$Tombstones[a]);
    },
    getHurt(d2, b, a) {
      var c = this;
      switch (b) {
        case 2:
          d2.flatTire();
          c.Die();
          break;
        case 1:
          d2.getHit2(d2, 20, 0);
          c.Die();
          break;
        default:
          (c.HP -= a) < 1 && c.Die();
      }
    },
    NormalAttack(b, a) {
      var c = $Z[b];
      c.getHit2(c, this.Attack, 0);
    },
    GetDY(b, c, a) {
      return -2;
    },
    getTriggerRange(a, b, c) {
      return [[this.pixelLeft - 80, this.pixelRight + 80, 0]];
    },
    TriggerCheck(i, h) {
      var c = i.id;
      var g = this.ArZ;
      var a;
      var b;
      var e;
      var f;
      i.PZ && !g[c] && (a = i.AttackedLX, b = i.AttackedRX, e = this.AttackedLX, f = this.AttackedRX, a <= f && a >= e || b <= f && b >= e || a <= e && b >= f) && this.AttackCheck2(i) && (g[c] = 1, this.NormalAttack(c), oSym.addTask(
        100,
        (d2, j2) => {
          var k = $P[d2];
          k && delete k.ArZ[j2];
        },
        [this.id, c]
      ));
    },
    AttackCheck2(a) {
      return a.Altitude === 1 && a.beAttacked;
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedSquash.js
  var oSeedSquash = InheritO(CPlants, {
    EName: "oSeedSquash",
    CName: "Squash",
    width: 100,
    height: 226,
    beAttackedPointR: 67,
    SunNum: 0,
    PicArr: [
      "images/Card/Plants/Squash.png",
      "images/Plants/Squash/0.gif",
      "images/Plants/Squash/Squash-HD.webp",
      "images/Plants/Squash/SquashAttack.gif",
      "images/Plants/Squash/SquashL.png",
      "images/Plants/Squash/SquashR.png"
    ],
    AudioArr: ["squash_hmm", "gargantuar_thump"],
    Tooltip: "Squashes zombies",
    Produce: "Crushes a nearby enemy.",
    GetDY(b, c, a) {
      return a[0] ? -21 : -10;
    },
    getHurt(d2, b, a) {
      var c = this;
      b !== 3 ? c.NormalAttack(c, d2.id, d2.ZX + d2.Speed * 4 * (!d2.WalkDirection ? -1 : 1) - 50) : (c.HP -= a) < 1 && c.Die();
    },
    getTriggerRange(a, b, c) {
      return [[b - 50, c + 80, 0]];
    },
    TriggerCheck(h, g, e) {
      var c = h.ZX;
      var b = this.id;
      var a = $(b).childNodes[1];
      var f = h.isAttacking;
      h.beAttacked && h.Altitude > -1 && h.Altitude < 2 && (f || !f && c - this.AttackedRX < 71) && (PlaySound2("squash_hmm"), oT.$[this.R].splice(e, 1), a.src = c > this.AttackedRX ? "images/Plants/Squash/SquashR.png" : "images/Plants/Squash/SquashL.png", oSym.addTask(
        100,
        (d2, j2, i) => {
          var k = $P[d2];
          k && k.NormalAttack(k, h.id, i);
        },
        [b, h.id, h.ZX + h.Speed * 4 * (!h.WalkDirection ? -1 : 1) - 50]
      ));
    },
    NormalAttack(d2, c, b) {
      var a = $(d2.id);
      var e = $Z[c];
      e && (b = e.ZX + e.Speed * 4 * (!e.WalkDirection ? -1 : 1) - 50);
      a.childNodes[1].src = "images/Plants/Squash/SquashAttack.gif" + $Random + Math.random();
      SetStyle(a, {
        left: b + "px"
      });
      d2.Die(1);
      oSym.addTask(
        45,
        (f, l, j2) => {
          PlaySound2("gargantuar_thump");
          var g = oZ.getArZ(l, l + 100, j2);
          var h = g.length;
          var k;
          while (h--) {
            (k = g[h]).Altitude > -1 && k.PZ && k.Altitude < 3 && k.getThump();
          }
          oSym.addTask(185, ClearChild, [f]);
        },
        [a, b, d2.R]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedStarfruit.js
  var oSeedStarfruit = InheritO(CPlants, {
    EName: "oSeedStarfruit",
    CName: "Starfruit",
    width: 77,
    height: 70,
    beAttackedPointR: 57,
    SunNum: 0,
    GetDY(b, c, a) {
      return a[0] ? -17 : -10;
    },
    PicArr: ["images/Card/Plants/Starfruit.png", "images/Plants/Starfruit/0.gif", "images/Plants/Starfruit/Starfruit.gif", "images/Plants/Starfruit/Star.gif"],
    Tooltip: "Shoots stars in 5 directions",
    Produce: 'Starfruit can fire small starfruits in five directions.<p>Harm:<font color="#CC241D">medium</font><br>Scope:<font color="#CC241D">five directions</font></p>Starfruit: "Hey man, I went to the dentist one day and he said</font><br>I have four cavities. When I count, I only have one tooth! one</font><br>Carambola: "Hey man, theres a tooth with four cavities? Why is that?" I went to the dentist and he said',
    getTriggerRange(e, g, f) {
      var a = this.R;
      var b = GetY(a);
      var c = oS.W;
      var j2 = this.ArFlyTime;
      var h = this.ArHitX;
      var i;
      var d2 = 0.5 * (g + f);
      !j2 && (j2 = this.ArFlyTime = {}, h = this.ArHitX = {});
      switch (true) {
        case e < a:
          j2[e] = [(i = b - GetY(e)) / 5, i / 3];
          h[e] = [d2, d2 + i / 3 * 4];
          return [[100, c, 0]];
        case e === a:
          return [[100, g + 25, 4]];
        default:
          j2[e] = [(i = GetY(e) - b) / 5, i / 3];
          h[e] = [d2, d2 + i / 3 * 4];
          return [[100, c, 0]];
      }
    },
    AttackCheck2(l) {
      var j2 = l.R;
      if (j2 === this.R) {
        return l.Altitude > 0;
      }
      var q = 0;
      var t = l.AttackedLX;
      var b = l.AttackedRX;
      var e;
      var g;
      var d2 = this.ArFlyTime;
      var c = this.ArHitX;
      var s = d2[j2];
      var r = c[j2];
      var f = l.WalkDirection ? -1 : 1;
      var k = false;
      var m;
      var p;
      var n;
      var h;
      var a = l.Speed;
      while (q < s.length) {
        h = a * s[q] * f * 0.1;
        e = Math.floor(t - h);
        g = Math.floor(b - h);
        p = r[0];
        n = r[1];
        if (e + 20 < p && g - 20 > p || e < n && g > n) {
          k = true;
          break;
        }
        ++q;
      }
      return k && l.Altitude > 0;
    },
    getTriggerR(a) {
      return [1, oS.R];
    },
    PrivateBirth(d2) {
      var c = d2.pixelLeft + 38;
      var b = c - 15;
      var a = d2.pixelTop + 20;
      d2.BulletEle = NewImg(0, "images/Plants/Starfruit/Star.gif", "left:" + b + "px;top:" + a + "px;z-index:" + (d2.zIndex + 2));
    },
    PrivateDie(a) {
      a.BulletEle = null;
    },
    getHurt(d2, b, a) {
      var c = this;
      b !== 3 && c.NormalAttack();
      (c.HP -= a) < 1 && c.Die();
    },
    NormalAttack() {
      var g = this;
      var f = g.pixelLeft + 38;
      var d2 = f - 15;
      var b = g.pixelTop + 20;
      var c = g.R;
      var e = f + 15;
      var a = function(j2, i, h) {
        return j2 && j2.Altitude === 1 ? (j2.getPea(j2, 20, i), ClearChild(h), false) : true;
      };
      (function(h) {
        oSym.addTask(
          15,
          (j2) => {
            var i = $(j2);
            i && SetVisible(i);
          },
          [h]
        );
        oSym.addTask(
          1,
          function moveItem1(m, k, l, i, j2) {
            j2(oZ.getZ1(m, k), 4, i) && ((m -= 5) < 100 ? ClearChild(i) : (i.style.left = (l -= 5) + "px", oSym.addTask(1, moveItem1, [m, k, l, i, j2])));
          },
          [
            f,
            c,
            d2,
            EditEle(
              g.BulletEle.cloneNode(false),
              {
                id: h
              },
              0,
              EDPZ
            ),
            a
          ]
        );
      })("StarB" + Math.random());
      (function(h) {
        oSym.addTask(
          15,
          (j2) => {
            var i = $(j2);
            i && SetVisible(i);
          },
          [h]
        );
        oSym.addTask(
          1,
          function moveItem2(m, n, l, k, i, j2) {
            j2(oZ.getRangeLeftZ(m, n, l), 6, i) && ((k -= 5) < -15 ? ClearChild(i) : (i.style.top = k + "px", oSym.addTask(1, moveItem2, [m, n, GetR(k + 15), k, i, j2])));
          },
          [
            d2,
            e,
            c,
            b,
            EditEle(
              g.BulletEle.cloneNode(false),
              {
                id: h
              },
              0,
              EDPZ
            ),
            a
          ]
        );
      })("StarB" + Math.random());
      (function(h) {
        oSym.addTask(
          15,
          (j2) => {
            var i = $(j2);
            i && SetVisible(i);
          },
          [h]
        );
        oSym.addTask(
          1,
          function moveItem3(m, n, l, k, i, j2) {
            j2(oZ.getRangeLeftZ(m, n, l), 2, i) && ((k += 5) > 600 ? ClearChild(i) : (i.style.top = k + "px", oSym.addTask(1, moveItem3, [m, n, GetR(k + 15), k, i, j2])));
          },
          [
            d2,
            e,
            c,
            b,
            EditEle(
              g.BulletEle.cloneNode(false),
              {
                id: h
              },
              0,
              EDPZ
            ),
            a
          ]
        );
      })("StarB" + Math.random());
      (function(h) {
        oSym.addTask(
          15,
          (j2) => {
            var i = $(j2);
            i && SetVisible(i);
          },
          [h]
        );
        oSym.addTask(
          1,
          function moveItem4(n, l, m, k, i, j2) {
            j2(oZ.getZ0(n, l), 7, i) && ((n += 4) > 900 || (k -= 3) < -15 ? ClearChild(i) : (SetStyle(i, {
              left: (m += 4) + "px",
              top: k + "px"
            }), oSym.addTask(1, moveItem4, [n, GetR(k + 15), m, k, i, j2])));
          },
          [
            f,
            c,
            d2,
            b,
            EditEle(
              g.BulletEle.cloneNode(false),
              {
                id: h
              },
              0,
              EDPZ
            ),
            a
          ]
        );
      })("StarB" + Math.random());
      (function(h) {
        oSym.addTask(
          15,
          (j2) => {
            var i = $(j2);
            i && SetVisible(i);
          },
          [h]
        );
        oSym.addTask(
          1,
          function moveItem5(n, l, m, k, i, j2) {
            j2(oZ.getZ0(n, l), 1, i) && ((n += 4) > 900 || (k += 3) > 600 ? ClearChild(i) : (SetStyle(i, {
              left: (m += 4) + "px",
              top: k + "px"
            }), oSym.addTask(1, moveItem5, [n, GetR(k + 15), m, k, i, j2])));
          },
          [
            f,
            c,
            d2,
            b,
            EditEle(
              g.BulletEle.cloneNode(false),
              {
                id: h
              },
              0,
              EDPZ
            ),
            a
          ]
        );
      })("StarB" + Math.random());
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedTallNut.js
  var oSeedTallNut = InheritO(oWallNut, {
    EName: "oSeedTallNut",
    CName: "Tall-nut",
    width: 83,
    height: 119,
    beAttackedPointR: 63,
    SunNum: 0,
    HP: 8e3,
    coolTime: 24.5,
    PicArr: [
      "images/Card/Plants/TallNut.png",
      "images/Plants/TallNut/0.gif",
      "images/Plants/TallNut/TallNut.gif",
      "images/Plants/TallNut/TallnutCracked1.gif",
      "images/Plants/TallNut/TallnutCracked2.gif"
    ],
    Tooltip: "Heavy-duty wall that can't be vaulted over",
    Produce: "Blocks jumping enemies.",
    CanGrow(c, b, f) {
      var a = b + "_" + f;
      var d2 = c[1];
      var e = oS.ArP;
      return e ? oGd.$LF[b] === 1 ? f > 0 && f < e.ArC[1] && !(oGd.$Crater[a] || oGd.$Tombstones[a] || d2) : c[0] && !d2 : d2 && d2.EName === "oTallNut" ? 1 : oGd.$LF[b] === 1 ? !(f < 1 || f > 9 || oGd.$Crater[a] || oGd.$Tombstones[a] || d2) : c[0] && !d2;
    },
    Stature: 1,
    getHurt(e, b, a) {
      var c = this;
      var d2 = $(c.id).childNodes[1];
      !(b % 3) ? (c.HP -= a) < 1 ? c.Die() : c.HP < 2667 ? c.HurtStatus < 2 && (c.HurtStatus = 2, d2.src = "images/Plants/TallNut/TallnutCracked2.gif") : c.HP < 5333 && c.HurtStatus < 1 && (c.HurtStatus = 1, d2.src = "images/Plants/TallNut/TallnutCracked1.gif") : c.Die(1);
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedTangleKelp.js
  var oSeedTangleKelp = InheritO(CPlants, {
    EName: "oSeedTangleKelp",
    CName: "Tangle Kelp",
    width: 90,
    height: 72,
    beAttackedPointL: 15,
    beAttackedPointR: 80,
    coolTime: 30,
    SunNum: 0,
    BookHandBack: "Pool",
    GetDY(b, c, a) {
      return 5;
    },
    NormalGif: 1,
    AudioArr: ["TangleKlep"],
    PicArr: [
      "images/Card/Plants/TangleKlep.png",
      "images/Plants/TangleKlep/0.gif",
      "images/Plants/TangleKlep/Float.gif",
      "images/Plants/TangleKlep/Grab.png",
      "images/interface/splash.png"
    ],
    Tooltip: "Aquatic plant that pulls a zombie underwater",
    Produce: "Pulls a zombie underwater.",
    CanGrow(c, b, d2) {
      var a = b + "_" + d2;
      return !(oGd.$LF[b] !== 2 || d2 < 1 || d2 > 9 || oGd.$Crater[a] || c[0] || c[1] || oGd.$Tombstones[a]);
    },
    getShadow(a) {
      return "display:none";
    },
    getTriggerRange(a, b, c) {
      return [[b, c, 0]];
    },
    BirthStyle(c, d2, b, a) {
      b.childNodes[1].src = "images/Plants/TangleKlep/Float.gif";
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
    },
    getHurt(d2, b, a) {
      var c = this;
      b === 3 ? (c.HP -= a) < 1 && c.Die() : (c.canTrigger = 0, c.NormalAttack(c, d2));
    },
    TriggerCheck(b, a) {
      b.AttackedLX < GetX(9) && b.beAttacked && (this.canTrigger = 0, this.NormalAttack(this, b));
    },
    NormalAttack(a, b) {
      a.getHurt = function() {
      };
      b.getHurt = function() {
      };
      b.beAttacked = 0;
      b.isAttacking = 1;
      NewImg(0, "images/Plants/TangleKlep/Grab.png", "left:" + b.beAttackedPointL + "px;top:" + (b.height - 67) + "px", b.Ele);
      oSym.addTask(
        50,
        (g, h) => {
          PlaySound2("TangleKlep");
          var e = g.id;
          var f = h.id;
          var d2 = e + "_splash";
          var c = f + "_splash";
          NewEle(
            d2,
            "div",
            "position:absolute;background:url(images/interface/splash.png);left:" + (g.pixelLeft - 4) + "px;top:" + (g.pixelTop - 16) + "px;width:97px;height:88px;over-flow:hidden",
            0,
            EDPZ
          );
          NewEle(
            c,
            "div",
            "position:absolute;background:url(images/interface/splash.png);left:" + (h.AttackedLX - 10) + "px;top:" + (h.pixelTop + h.height - 88) + "px;width:97px;height:88px;over-flow:hidden",
            0,
            EDPZ
          );
          ImgSpriter(
            d2,
            e,
            [
              ["0 0", 9, 1],
              ["-97px 0", 9, 2],
              ["-194px 0", 9, 3],
              ["-291px 0", 9, 4],
              ["-388px 0", 9, 5],
              ["-485px 0", 9, 6],
              ["-582px 0", 9, 7],
              ["-679px 0", 9, -1]
            ],
            0,
            (i, j2) => {
              ClearChild($(i));
            }
          );
          ImgSpriter(
            c,
            f,
            [
              ["0 0", 9, 1],
              ["-97px 0", 9, 2],
              ["-194px 0", 9, 3],
              ["-291px 0", 9, 4],
              ["-388px 0", 9, 5],
              ["-485px 0", 9, 6],
              ["-582px 0", 9, 7],
              ["-679px 0", 9, -1]
            ],
            0,
            (i, j2) => {
              ClearChild($(i));
            }
          );
          h.DisappearDie();
          g.Die();
        },
        [a, b]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedThreepeater.js
  var oSeedThreepeater = InheritO(oPeashooter2, {
    EName: "oSeedThreepeater",
    CName: "Threepeater",
    width: 73,
    height: 80,
    beAttackedPointR: 53,
    SunNum: 0,
    PicArr: [
      "images/Card/Plants/Threepeater.png",
      "images/Plants/Threepeater/0.gif",
      "images/Plants/Threepeater/Threepeater.gif",
      "images/Plants/PB00.gif",
      "images/Plants/PeaBulletHit.gif",
      "images/Plants/FireBulletHit.webp"
    ],
    AudioArr: ["splat1", "splat2", "splat3", "plastichit", "shieldhit", "shieldhit2"],
    Tooltip: "Shoots peas in three lanes",
    Produce: 'A three-line shooter can shoot peas on three lines at the same time.<p>Harm:<font color="#CC241D">Ordinary (each)</font><br>Scope:<font color="#CC241D">three lines</font></p>The three-line shooter enjoys reading, playing chess and sitting in the park. he</font><br>Also enjoys performing, especially modern jazz. "Im looking for</font><br>The other half of my life," he said. The third-line shooters favorite number</font><br>The word is 5.',
    getTriggerR(a) {
      return [a > 2 ? a - 1 : 1, a < oS.R ? Number(a) + 1 : a];
    },
    PrivateBirth(f) {
      var e = f.AttackedLX;
      var d2 = e - 40;
      var a;
      var c = f.oTrigger;
      var b;
      f.BulletClass = [];
      f.BulletEle = [];
      for (b in c) {
        f.BulletClass.push(
          NewO({
            X: e,
            R: b,
            D: 0,
            Attack: 20,
            Kind: 0,
            ChangeC: 0,
            pixelLeft: d2,
            F: oGd.MB1
          })
        );
        f.BulletEle.push(NewImg(0, "images/Plants/PB00.gif", "left:" + d2 + "px;top:" + (GetY(b) - 50) + "px;visibility:hidden;z-index:" + (3 * b + 2)));
      }
    },
    PrivateDie(a) {
      a.BulletEle.length = 0;
    },
    NormalAttack() {
      var a;
      var c = this;
      var d2;
      var b = 0;
      for (a in c.oTrigger) {
        EditEle(
          c.BulletEle[b++].cloneNode(false),
          {
            id: d2 = "PB" + Math.random()
          },
          0,
          EDPZ
        );
        oSym.addTask(
          15,
          (f) => {
            var e = $(f);
            e && SetVisible(e);
          },
          [d2]
        );
        oSym.addTask(
          1,
          function moveItem1(h, l, j2, e, p, k, o, m, q, i) {
            var n;
            var g = GetC(p);
            var f = oZ["getZ" + e](p, k);
            o === 0 && i[k + "_" + g] && m !== g && (PlaySound2("firepea"), o = 1, j2 = 40, m = g, l.src = "images/Plants/PB" + o + e + ".png");
            f && f.Altitude === 1 ? (f[{
              "-1": "getSnowPea",
              0: "getPea",
              1: "getFirePea"
            }[o]](f, j2, e), SetStyle(l, {
              left: q + 28 + "px"
            }).src = ["images/Plants/PeaBulletHit.gif", "images/Plants/FireBulletHit.webp"][o], oSym.addTask(10, ClearChild, [l])) : (p += n = !e ? 5 : -5) < oS.W && p > 100 ? (l.style.left = (q += n) + "px", oSym.addTask(1, moveItem1, [h, l, j2, e, p, k, o, m, q, i])) : ClearChild(l);
          },
          [d2, $(d2), 20, 0, c.AttackedLX, a, 0, 0, c.AttackedLX - 40, oGd.$Torch]
        );
      }
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedTorchwood.js
  var oSeedTorchwood = InheritO(CPlants, {
    EName: "oSeedTorchwood",
    CName: "Torchwood",
    width: 73,
    height: 83,
    beAttackedPointR: 53,
    SunNum: 0,
    PicArr: [
      "images/Card/Plants/Torchwood.png",
      "images/Plants/Torchwood/0.gif",
      "images/Plants/Torchwood/Torchwood.gif",
      "images/Plants/PB00.png",
      "images/Plants/PB01.png",
      "images/Plants/PB10.webp",
      "images/Plants/PB11.webp",
      "images/Plants/Torchwood/SputteringFire.gif"
    ],
    AudioArr: ["firepea", "ignite", "ignite2"],
    Tooltip: "Peas that pass through it turn into fireballs",
    Produce: 'Torch Stump can turn peas that pass through him into fireballs, causing</font><br>Double damage.<p>Features:<font color="#CC241D">Causes fireballs that pass through him to deal double damage. fireball also</font><br>against nearby zombies</font><br>Deals splash damage</font></p>Everyone loves and respects torch stumps. they like his</font><br>Honest and steadfast friendship, and the ability to increase pea damage.</font><br>But he also has his own secret: he cant read!',
    PrivateBirth(c) {
      var a = c.R;
      var b = c.C;
      oGd.$Torch[a + "_" + b] = c.id;
      oS.HaveFog && oGd.GatherFog(a, b, 1, 1, 0);
    },
    InitTrigger() {
    },
    PrivateDie(c) {
      var a = c.R;
      var b = c.C;
      delete oGd.$Torch[a + "_" + b];
      oS.HaveFog && oGd.GatherFog(a, b, 1, 1, 1);
    },
    NormalAttack() {
      var a = this;
      var b = "PB" + Math.random();
      EditEle(
        a.BulletEle.cloneNode(false),
        {
          id: b
        },
        0,
        EDPZ
      );
      oSym.addTask(
        15,
        (d2) => {
          var c = $(d2);
          c && SetVisible(c);
        },
        [b]
      );
      oSym.addTask(
        1,
        function moveItem1(f, j2, h, c, n, i, m, k, o, g) {
          var l;
          var e = GetC(n);
          var d2 = oZ["getZ" + c](n, i);
          m === 0 && g[i + "_" + e] && k !== e && (PlaySound2("firepea"), m = 1, h = 40, k = e, j2.src = "images/Plants/PB" + m + c + ".png");
          d2 && d2.Altitude === 1 ? (d2[{
            "-1": "getSnowPea",
            0: "getPea",
            1: "getFirePea"
          }[m]](d2, h, c), SetStyle(j2, {
            left: o + 28 + "px"
          }).src = "images/Plants/FireBulletHit.webp", oSym.addTask(75, ClearChild, [j2])) : (n += l = !c ? 5 : -5) < oS.W && n > 100 ? (j2.style.left = (o += l) + "px", oSym.addTask(1, moveItem1, [f, j2, h, c, n, i, m, k, o, g])) : ClearChild(j2);
        },
        [b, $(b), 20, 0, a.AttackedLX, a.R, 0, 0, a.AttackedLX - 40, oGd.$Torch]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSeedWallNut.js
  var oSeedWallNut = InheritO(CPlants, {
    EName: "oSeedWallNut",
    CName: "Wall-Nut",
    width: 65,
    height: 73,
    beAttackedPointR: 45,
    SunNum: 0,
    coolTime: 15.5,
    HP: 4e3,
    PicArr: [
      "images/Card/Plants/WallNut.png",
      "images/Plants/WallNut/0.webp",
      "images/Plants/WallNut/WallNut.webp",
      "images/Plants/WallNut/Wallnut_cracked1.webp",
      "images/Plants/WallNut/Wallnut_cracked2.webp"
    ],
    Tooltip: "Blocks off zombies and protects your other plants",
    Produce: 'Nut Walls are tough enough for you to use to protect other plants</font><br>shell.<p>Toughness:<font color="CC241D">high</font></p>Wall of Nuts: People want to know what its like to be constantly gnawed by zombies</font><br>how? They dont know that my limited senses can only let me</font><br>Feel a tingling, like, relaxing back massage. "',
    CanGrow(c, b, f) {
      var a = b + "_" + f;
      var d2 = c[1];
      var e = oS.ArP;
      return e ? oGd.$LF[b] === 1 ? f > 0 && f < e.ArC[1] && !(oGd.$Crater[a] || oGd.$Tombstones[a] || d2) : c[0] && !d2 : d2 && d2.EName === "oWallNut" ? 1 : oGd.$LF[b] === 1 ? !(f < 1 || f > 9 || oGd.$Crater[a] || oGd.$Tombstones[a] || d2) : c[0] && !d2;
    },
    InitTrigger() {
    },
    HurtStatus: 0,
    getHurt(e, b, a) {
      var c = this;
      var d2 = $(c.id).childNodes[1];
      !(b % 3) ? (c.HP -= a) < 1 ? c.Die() : c.HP < 1334 ? c.HurtStatus < 2 && (c.HurtStatus = 2, d2.src = "images/Plants/WallNut/Wallnut_cracked2.webp") : c.HP < 2667 && c.HurtStatus < 1 && (c.HurtStatus = 1, d2.src = "images/Plants/WallNut/Wallnut_cracked1.webp") : c.Die(1);
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oShovel.js
  var oShovel = InheritO(CPlants, {
    EName: "oShovel",
    CName: "Shovel",
    width: 130,
    height: 114,
    beAttackedPointR: 70,
    PicArr: ["images/interface/Shovel/ShovelCard.png", "images/interface/Shovel/0.gif"],
    Tooltip: "Shovel up plants you don't want!"
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSnowPea.js
  var oSnowPea = InheritO(oPeashooter2, {
    EName: "oSnowPea",
    CName: "SnowPea",
    SunNum: 175,
    BKind: -1,
    PicArr: [
      "images/Card/Plants/SnowPea.png",
      "images/Plants/SnowPea/0.gif",
      "images/Plants/SnowPea/SnowPea-HD.webp",
      "images/Plants/PB-10.gif",
      "images/Plants/PeaBulletHit1.gif"
    ],
    AudioArr: ["frozen", "splat1", "splat2", "splat3", "shieldhit", "shieldhit2", "plastichit"],
    Tooltip: "Shoots frozen peas that damage and slow the enemy",
    Produce: `<font color="#28325A">Snow Peas shoot frozen peas that damage and slow the enemy.</font><p>Damage: <font color="#CC241D">normal, slows zombies</font></p>Folks often tell Snow Pea how "cool" he is, or exhort him to "chill out." They tell him to "stay frosty." Snow Pea just rolls his eyes. He's heard 'em al`,
    NormalAttack() {
      const sprite = $(this.id)?.childNodes[1];
      if (sprite && sprite.src?.endsWith("/SnowPea-HD.webp")) {
        const idle = sprite.src;
        const shot = idle.replace("-HD.webp", "-shot.webp");
        sprite.src = shot;
        oSym.addTask(100, () => {
          if (sprite.isConnected && sprite.src === shot) sprite.src = idle;
        }, []);
      }
      var a = this;
      var b = "PB" + Math.random();
      EditEle(
        a.BulletEle.cloneNode(false),
        {
          id: b
        },
        0,
        EDPZ
      );
      oSym.addTask(
        15,
        (d2) => {
          var c = $(d2);
          c && SetVisible(c);
        },
        [b]
      );
      oSym.addTask(
        1,
        function movePea(f, j2, h, c, n, i, m, k, o, g) {
          var l;
          var e = GetC(n);
          var d2 = oZ["getZ" + c](n, i);
          m < 1 && g[i + "_" + e] && k !== e && (PlaySound2("firepea"), ++m && (h = 40), k = e, j2.src = "images/Plants/PB" + m + c + ".png");
          d2 && d2.Altitude === 1 ? (d2[{
            "-1": "getSnowPea",
            0: "getPea",
            1: "getFirePea"
          }[m]](d2, h, c), SetStyle(j2, {
            left: o + 28 + "px"
          }).src = "images/Plants/PeaBulletHit1.gif", oSym.addTask(10, ClearChild, [j2])) : (n += l = !c ? 5 : -5) < oS.W && n > 100 ? (j2.style.left = (o += l) + "px", oSym.addTask(1, movePea, [f, j2, h, c, n, i, m, k, o, g])) : ClearChild(j2);
        },
        [b, $(b), 30, 0, a.AttackedLX, a.R, -1, 0, a.AttackedLX - 40, oGd.$Torch]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSnowRepeater.js
  var oSnowRepeater = InheritO(oSnowPea, {
    EName: "oSnowRepeater",
    CName: "Snow Repeater",
    SunNum: 250,
    PicArr: [
      "images/Card/Plants/SnowRepeater.png",
      "images/Plants/SnowRepeater/0.gif",
      "images/Plants/SnowRepeater/SnowPea.gif",
      "images/Plants/PB-10.gif",
      "images/Plants/PeaBulletHit1.gif"
    ],
    Tooltip: "Fires two frozen peas that damage and slow the enemy at a time",
    Produce: '<font color="#28325A">Snow Repeaters shoot 2 frozen peas that damage and slow the enemy.</font><p>Damage: <font color="#CC241D">normal, slows zombies</font><br>Firing Speed: <font color="#CC241D">2x</font></p>A Repeater that channels its inner Snow Pea. Fires two rapid, chilling peas that slow zombies to a crawl, because sometimes frostbite is better in bursts!',
    NormalAttack1: oSnowPea.prototype.NormalAttack,
    NormalAttack(a) {
      this.NormalAttack1();
      oSym.addTask(
        15,
        (c) => {
          var b = $P[c];
          b && b.NormalAttack1();
        },
        [this.id]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSpikeweed.js
  var oSpikeweed = InheritO(CPlants, {
    EName: "oSpikeweed",
    CName: "Spikeweed",
    width: 85,
    height: 48,
    beAttackedPointL: 10,
    beAttackedPointR: 75,
    SunNum: 100,
    Stature: -1,
    canEat: 0,
    BookHandPosition: "50% 78%",
    PicArr: [
      "images/Card/Plants/Spikeweed.png",
      "images/Plants/Spikeweed/0.png",
      "images/Plants/Spikeweed/Spikeweed.webp",
      "images/Plants/Spikeweed/SpikeweedAttack.webp"
    ],
    Attack: 20,
    ArZ: {},
    Tooltip: "Pops tires and hurts zombies that step on it",
    Produce: `<font color="#28325A">Spikeweeds pop tires and hurt any zombies that step on them.</font><p>Damage: <font color="#CC241D">normal</font><br>Range: <font color="#CC241D">all zombies that walk over it</font><br>Special: <font color="#CC241D">can't be eaten by zombies</font></p>Hockey is Spikeweed's obsession. He's got box seat season tickets. He keeps close track of his favorite players. And he consistently cleans up in the office hockey pool. Just one problem: he's terrified of pucks.`,
    CanGrow(c, b, e) {
      var a = b + "_" + e;
      var d2 = oS.ArP;
      return d2 ? e > 0 && e < d2.ArC[1] && oGd.$LF[b] === 1 && !(c[1] || c[0]) : !(e < 1 || e > 9 || oGd.$LF[b] - 1 || c[1] || c[0] || oGd.$Crater[a] || oGd.$Tombstones[a]);
    },
    getHurt(d2, b, a) {
      var c = this;
      switch (b) {
        case 2:
          d2.flatTire();
          c.Die();
          break;
        case 1:
          d2.getHit2(d2, 20, 0);
          c.Die();
          break;
        default:
          (c.HP -= a) < 1 && c.Die();
      }
    },
    NormalAttack(b, a) {
      var c = $Z[b];
      c.getHit2(c, this.Attack, 0);
      var id = this.id;
      var ele = $(id);
      ele.childNodes[1].src = this.PicArr[3];
      this.AttackState = (this.AttackState || 0) + 1;
      oSym.addTask(
        60,
        (plantId) => {
          var p = $P[plantId];
          if (p) {
            p.AttackState--;
            if (p.AttackState <= 0) {
              p.AttackState = 0;
              $(plantId).childNodes[1].src = p.PicArr[2];
            }
          }
        },
        [id]
      );
    },
    GetDY(b, c, a) {
      return -2;
    },
    getTriggerRange(a, b, c) {
      return [[this.pixelLeft - 80, this.pixelRight + 80, 0]];
    },
    TriggerCheck(i, h) {
      var c = i.id;
      var g = this.ArZ;
      var a;
      var b;
      var e;
      var f;
      i.PZ && !g[c] && (a = i.AttackedLX, b = i.AttackedRX, e = this.AttackedLX, f = this.AttackedRX, a <= f && a >= e || b <= f && b >= e || a <= e && b >= f) && this.AttackCheck2(i) && (g[c] = 1, this.NormalAttack(c), oSym.addTask(
        100,
        (d2, j2) => {
          var k = $P[d2];
          k && delete k.ArZ[j2];
        },
        [this.id, c]
      ));
    },
    AttackCheck2(a) {
      return a.Altitude === 1 && a.beAttacked;
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSpikerock.js
  var oSpikerock = InheritO(oSpikeweed, {
    EName: "oSpikerock",
    CName: "Spikerock",
    width: 84,
    height: 43,
    beAttackedPointL: 10,
    beAttackedPointR: 74,
    SunNum: 125,
    BookHandPosition: "49% 80%",
    PicArr: [
      "images/Card/Plants/Spikerock.png",
      "images/Plants/Spikerock/0.gif",
      "images/Plants/Spikerock/Spikerock.gif",
      "images/Plants/Spikerock/2.gif",
      "images/Plants/Spikerock/3.gif"
    ],
    Attack: 40,
    Tooltip: 'Pops multiple tires and damages zombies that walk over it  <p> <font color="red">(requires spikeweed)</font>',
    Produce: '<font color="#28325A">Spikerocks pop multiple tires and damage zombies that walk over it.</font><p>Must be planted on spikeweeds<p>Spikerock just got back from a trip to Europe. He had a great time, met some wonderful people, really broadened his horizons. He never knew they made museums so big, or put so many paintings in them. That was a big surprise for him.',
    CanGrow(b, a, d2) {
      var c = b[1];
      return c && c.EName === "oSpikeweed";
    },
    GetDY(b, c, a) {
      return 0;
    },
    getHurt(f, c, b) {
      var e = this;
      var d2;
      var a = $(e.id).childNodes[1];
      switch (c) {
        case 2:
          f.flatTire();
          break;
        case 1:
          f.getHit2(f, 40, 0);
      }
      switch (true) {
        case (d2 = e.HP -= b) < 1:
          e.Die();
          break;
        case d2 < 101:
          a.src = "images/Plants/Spikerock/3.gif";
          break;
        case d2 < 201:
          a.src = "images/Plants/Spikerock/2.gif";
      }
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSplitPea.js
  var oSplitPea = InheritO(oPeashooter2, {
    EName: "oSplitPea",
    CName: "Split Pea",
    width: 92,
    height: 72,
    beAttackedPointR: 72,
    SunNum: 125,
    BookHandPosition: "46% 62%",
    PicArr: [
      "images/Card/Plants/SplitPea.png",
      "images/Plants/SplitPea/0.gif",
      "images/Plants/SplitPea/SplitPea.gif",
      "images/Plants/PB00.gif",
      "images/Plants/PB01.gif",
      "images/Plants/PeaBulletHit.gif"
    ],
    AudioArr: ["splat1", "splat2", "splat3", "plastichit", "shieldhit", "shieldhit2"],
    Tooltip: "Shoots peas forward and backwards",
    Produce: `<font color="#28325A">Split Peas shoot peas forward and backwards.</font><p>Damage: <font color="#CC241D">normal</font><br>Range: <font color="#CC241D">forward and backwards</font><br>Firing speed: <font color="#CC241D">1x forward, 2x backwards</font></p>"Yeah, I'm a Gemini," says Split Pea. "I know, big surprise. But having two heads --or really, one head with a large head-like growth on the back-- pays off big in my line of work."`,
    GetDX() {
      return -55;
    },
    getShadow(a) {
      return "left:5px;top:" + (a.height - 22) + "px";
    },
    getTriggerRange(a, b, c) {
      return [
        [100, b + 25, 1],
        [b + 26, oS.W, 0]
      ];
    },
    PrivateBirth(c) {
      var b = c.PicArr;
      var a = "px;top:" + (c.pixelTop + 3) + "px;visibility:hidden;z-index:" + (c.zIndex + 2);
      c.BulletEle = [NewImg(0, b[3], "left:" + (c.AttackedLX - 40) + a), NewImg(0, b[4], "left:" + (c.AttackedRX - 16) + a)], c.aTri = [0, 0];
    },
    PrivateDie(a) {
      a.BulletEle.length = 0;
    },
    TriggerCheck(b, a) {
      if (this.aTri[a]) {
        return;
      }
      if (this.AttackCheck2(b)) {
        ++this.aTri[a];
        this.aTri[0] && this.aTri[1] && (this.canTrigger = 0);
        this.CheckLoop(b.id, a);
      }
    },
    AttackCheck1(b, f) {
      var e = this;
      var c = $Z[b];
      var a;
      if (c && c.PZ && c.R === e.R) {
        a = c.ZX > e.AttackedLX + 25 ? 0 : 1;
        f === a ? e.AttackCheck2(c) ? e.CheckLoop(b, f) : --e.aTri[f] : (++e.aTri[a], --e.aTri[f]);
      } else {
        --e.aTri[f];
      }
      e.canTrigger = e.aTri[0] && e.aTri[1] ? 0 : 1;
    },
    CheckLoop(a, b) {
      this.NormalAttack(b);
      oSym.addTask(
        140,
        (c, e, g) => {
          var f;
          (f = $P[c]) && f.AttackCheck1(e, g);
        },
        [this.id, a, b]
      );
    },
    NormalAttack(c) {
      var d2 = this;
      var e;
      var a = c ? (oSym.addTask(
        15,
        (f) => {
          $P[f] && b(1);
        },
        [d2.id]
      ), d2.AttackedRX - 16) : d2.AttackedLX - 40;
      var b = function() {
        EditEle(
          d2.BulletEle[c].cloneNode(false),
          {
            id: e = "PB" + Math.random()
          },
          0,
          EDPZ
        );
        oSym.addTask(
          15,
          (g) => {
            var f = $(g);
            f && SetVisible(f);
          },
          [e]
        );
        const moveBullet = function(i, m, k, f, q, l, p, n, r, j2) {
          var o;
          var h = GetC(q);
          var g = oZ["getZ" + f](q, l);
          p === 0 && j2[l + "_" + h] && n !== h && (PlaySound2("firepea"), p = 1, k = 40, n = h, m.src = "images/Plants/PB" + p + f + ".png");
          g && g.Altitude === 1 ? (g[{
            "-1": "getSnowPea",
            0: "getPea",
            1: "getFirePea"
          }[p]](g, k, f), SetStyle(m, {
            left: r + 28 + "px"
          }).src = ["images/Plants/PeaBulletHit.gif", "images/Plants/FireBulletHit.webp"][m], oSym.addTask(10, ClearChild, [m])) : (q += o = !f ? 5 : -5) < oS.W && q > 100 ? (m.style.left = (r += o) + "px", oSym.addTask(1, moveBullet, [i, m, k, f, q, l, p, n, r, j2])) : ClearChild(m);
        };
        oSym.addTask(1, moveBullet, [e, $(e), 20, c, d2.AttackedLX, d2.R, 0, 0, a, oGd.$Torch]);
      };
      b();
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSquash.js
  var oSquash = InheritO(CPlants, {
    EName: "oSquash",
    CName: "Squash",
    width: 100,
    height: 226,
    beAttackedPointR: 67,
    SunNum: 50,
    BookHandPosition: "50% 180%",
    PicArr: [
      "images/Card/Plants/Squash.png",
      "images/Plants/Squash/0.gif",
      "images/Plants/Squash/Squash-HD.webp",
      "images/Plants/Squash/SquashAttack.gif",
      "images/Plants/Squash/SquashL.png",
      "images/Plants/Squash/SquashR.png"
    ],
    AudioArr: ["squash_hmm", "gargantuar_thump"],
    Tooltip: "Squashes zombies",
    Produce: `<font color="#28325A">Squashes will smash the first zombie that gets close to it.</font><p>Damage: <font color="#CC241D">massive</font><br>Range: <font color="#CC241D">short range, hits all zombies that it lands on</font><br>Usage: <font color="#CC241D">single use</font></p>"I'm ready!" yells Squash. "Let's do it! Put me in! There's nobody better! I'm your guy! C'mon! Whaddya waiting for? I need this!"`,
    GetDY(b, c, a) {
      return a[0] ? -21 : -10;
    },
    getHurt(d2, b, a) {
      var c = this;
      b !== 3 ? c.NormalAttack(c, d2.id, d2.ZX + d2.Speed * 4 * (!d2.WalkDirection ? -1 : 1) - 50) : (c.HP -= a) < 1 && c.Die();
    },
    getTriggerRange(a, b, c) {
      return [[b - 50, c + 80, 0]];
    },
    TriggerCheck(h, g, e) {
      var c = h.ZX;
      var b = this.id;
      var a = $(b).childNodes[1];
      var f = h.isAttacking;
      h.beAttacked && h.Altitude > -1 && h.Altitude < 2 && (f || !f && c - this.AttackedRX < 71) && (PlaySound2("squash_hmm"), oT.$[this.R].splice(e, 1), a.src = c > this.AttackedRX ? "images/Plants/Squash/SquashR.png" : "images/Plants/Squash/SquashL.png", oSym.addTask(
        100,
        (d2, j2, i) => {
          var k = $P[d2];
          k && k.NormalAttack(k, h.id, i);
        },
        [b, h.id, h.ZX + h.Speed * 4 * (!h.WalkDirection ? -1 : 1) - 50]
      ));
    },
    NormalAttack(d2, c, b) {
      var a = $(d2.id);
      var e = $Z[c];
      e && (b = e.ZX + e.Speed * 4 * (!e.WalkDirection ? -1 : 1) - 50);
      a.childNodes[1].src = "images/Plants/Squash/SquashAttack.gif" + $Random + Math.random();
      SetStyle(a, {
        left: b + "px"
      });
      d2.Die(1);
      oSym.addTask(
        45,
        (f, l, j2) => {
          PlaySound2("gargantuar_thump");
          var g = oZ.getArZ(l, l + 100, j2);
          var h = g.length;
          var k;
          while (h--) {
            (k = g[h]).Altitude > -1 && k.PZ && k.Altitude < 3 && k.getThump();
          }
          oSym.addTask(185, ClearChild, [f]);
        },
        [a, b, d2.R]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oStarfruit.js
  var oStarfruit = InheritO(CPlants, {
    EName: "oStarfruit",
    CName: "Starfruit",
    width: 77,
    height: 70,
    beAttackedPointR: 57,
    SunNum: 125,
    GetDY(b, c, a) {
      return a[0] ? -17 : -10;
    },
    BookHandPosition: "47.5% 69%",
    PicArr: ["images/Card/Plants/Starfruit.png", "images/Plants/Starfruit/0.gif", "images/Plants/Starfruit/Starfruit.gif", "images/Plants/Starfruit/Star.gif"],
    Tooltip: "Shoots stars in 5 directions",
    Produce: `<font color="#28325A">Starfruits shoot stars in 5 directions.</font><p>Damage: <font color="#CC241D">normal</font><br>Range: <font color="#CC241D">5 directions</font><p>"Aw, man," says Starfruit. "I went to the dentist the other day and he said I have four cavities. I've got --count it-- ONE tooth! Four cavities in one tooth? How does this happen?"`,
    getTriggerRange(e, g, f) {
      var a = this.R;
      var b = GetY(a);
      var c = oS.W;
      var j2 = this.ArFlyTime;
      var h = this.ArHitX;
      var i;
      var d2 = 0.5 * (g + f);
      !j2 && (j2 = this.ArFlyTime = {}, h = this.ArHitX = {});
      switch (true) {
        case e < a:
          j2[e] = [(i = b - GetY(e)) / 5, i / 3];
          h[e] = [d2, d2 + i / 3 * 4];
          return [[100, c, 0]];
        case e === a:
          return [[100, g + 25, 4]];
        default:
          j2[e] = [(i = GetY(e) - b) / 5, i / 3];
          h[e] = [d2, d2 + i / 3 * 4];
          return [[100, c, 0]];
      }
    },
    AttackCheck2(l) {
      var j2 = l.R;
      if (j2 === this.R) {
        return l.Altitude > 0;
      }
      var q = 0;
      var t = l.AttackedLX;
      var b = l.AttackedRX;
      var e;
      var g;
      var d2 = this.ArFlyTime;
      var c = this.ArHitX;
      var s = d2[j2];
      var r = c[j2];
      var f = l.WalkDirection ? -1 : 1;
      var k = false;
      var m;
      var p;
      var n;
      var h;
      var a = l.Speed;
      while (q < s.length) {
        h = a * s[q] * f * 0.1;
        e = Math.floor(t - h);
        g = Math.floor(b - h);
        p = r[0];
        n = r[1];
        if (e + 20 < p && g - 20 > p || e < n && g > n) {
          k = true;
          break;
        }
        ++q;
      }
      return k && l.Altitude > 0;
    },
    getTriggerR(a) {
      return [1, oS.R];
    },
    PrivateBirth(d2) {
      var c = d2.pixelLeft + 38;
      var b = c - 15;
      var a = d2.pixelTop + 20;
      d2.BulletEle = NewImg(0, "images/Plants/Starfruit/Star.gif", "left:" + b + "px;top:" + a + "px;z-index:" + (d2.zIndex + 2));
    },
    PrivateDie(a) {
      a.BulletEle = null;
    },
    getHurt(d2, b, a) {
      var c = this;
      b !== 3 && c.NormalAttack();
      (c.HP -= a) < 1 && c.Die();
    },
    NormalAttack() {
      var g = this;
      var f = g.pixelLeft + 38;
      var d2 = f - 15;
      var b = g.pixelTop + 20;
      var c = g.R;
      var e = f + 15;
      var a = function(j2, i, h) {
        return j2 && j2.Altitude === 1 ? (j2.getPea(j2, 20, i), ClearChild(h), false) : true;
      };
      (function(h) {
        oSym.addTask(
          15,
          (j2) => {
            var i = $(j2);
            i && SetVisible(i);
          },
          [h]
        );
        oSym.addTask(
          1,
          function moveItem1(m, k, l, i, j2) {
            j2(oZ.getZ1(m, k), 4, i) && ((m -= 5) < 100 ? ClearChild(i) : (i.style.left = (l -= 5) + "px", oSym.addTask(1, moveItem1, [m, k, l, i, j2])));
          },
          [
            f,
            c,
            d2,
            EditEle(
              g.BulletEle.cloneNode(false),
              {
                id: h
              },
              0,
              EDPZ
            ),
            a
          ]
        );
      })("StarB" + Math.random());
      (function(h) {
        oSym.addTask(
          15,
          (j2) => {
            var i = $(j2);
            i && SetVisible(i);
          },
          [h]
        );
        oSym.addTask(
          1,
          function moveItem2(m, n, l, k, i, j2) {
            j2(oZ.getRangeLeftZ(m, n, l), 6, i) && ((k -= 5) < -15 ? ClearChild(i) : (i.style.top = k + "px", oSym.addTask(1, moveItem2, [m, n, GetR(k + 15), k, i, j2])));
          },
          [
            d2,
            e,
            c,
            b,
            EditEle(
              g.BulletEle.cloneNode(false),
              {
                id: h
              },
              0,
              EDPZ
            ),
            a
          ]
        );
      })("StarB" + Math.random());
      (function(h) {
        oSym.addTask(
          15,
          (j2) => {
            var i = $(j2);
            i && SetVisible(i);
          },
          [h]
        );
        oSym.addTask(
          1,
          function moveItem3(m, n, l, k, i, j2) {
            j2(oZ.getRangeLeftZ(m, n, l), 2, i) && ((k += 5) > 600 ? ClearChild(i) : (i.style.top = k + "px", oSym.addTask(1, moveItem3, [m, n, GetR(k + 15), k, i, j2])));
          },
          [
            d2,
            e,
            c,
            b,
            EditEle(
              g.BulletEle.cloneNode(false),
              {
                id: h
              },
              0,
              EDPZ
            ),
            a
          ]
        );
      })("StarB" + Math.random());
      (function(h) {
        oSym.addTask(
          15,
          (j2) => {
            var i = $(j2);
            i && SetVisible(i);
          },
          [h]
        );
        oSym.addTask(
          1,
          function moveItem4(n, l, m, k, i, j2) {
            j2(oZ.getZ0(n, l), 7, i) && ((n += 4) > 900 || (k -= 3) < -15 ? ClearChild(i) : (SetStyle(i, {
              left: (m += 4) + "px",
              top: k + "px"
            }), oSym.addTask(1, moveItem4, [n, GetR(k + 15), m, k, i, j2])));
          },
          [
            f,
            c,
            d2,
            b,
            EditEle(
              g.BulletEle.cloneNode(false),
              {
                id: h
              },
              0,
              EDPZ
            ),
            a
          ]
        );
      })("StarB" + Math.random());
      (function(h) {
        oSym.addTask(
          15,
          (j2) => {
            var i = $(j2);
            i && SetVisible(i);
          },
          [h]
        );
        oSym.addTask(
          1,
          function moveItem5(n, l, m, k, i, j2) {
            j2(oZ.getZ0(n, l), 1, i) && ((n += 4) > 900 || (k += 3) > 600 ? ClearChild(i) : (SetStyle(i, {
              left: (m += 4) + "px",
              top: k + "px"
            }), oSym.addTask(1, moveItem5, [n, GetR(k + 15), m, k, i, j2])));
          },
          [
            f,
            c,
            d2,
            b,
            EditEle(
              g.BulletEle.cloneNode(false),
              {
                id: h
              },
              0,
              EDPZ
            ),
            a
          ]
        );
      })("StarB" + Math.random());
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSunFlower.js
  var oSunFlower = InheritO(CPlants, {
    EName: "oSunFlower",
    CName: "SunFlower",
    width: 73,
    height: 74,
    beAttackedPointR: 53,
    SunNum: 50,
    PicArr: [
      "images/Card/Plants/SunFlower.png",
      "images/Plants/SunFlower/0.gif",
      "images/Plants/SunFlower/SunFlower1-HD.webp",
      "images/Plants/SunFlower/SunFlower.gif"
    ],
    Tooltip: "Gives you additional sun",
    Produce: `<font color="#28325A">Sunflowers are essential for you to produce extra sun. Try planting as many as you can!</font><p>Sun production: <font color="#CC241D">normal</font></p>Sunflower can't resist bouncing to the beat. Which beat is that? Why, the life-giving jazzy rhythm of the Earth itself, thumping at a frequency only Sunflower can hear.`,
    /* Unused BirthStyle function
    BirthStyle: function (c, e, b, a) {
    	var d = b.childNodes[1];
    	d.src = "images/Plants/SunFlower/SunFlower.gif";
    	d.style.clip = "rect(0,auto,74px,0)";
    	d.style.height = "148px";
    	EditEle(
    		b,
    		{
    			id: e,
    		},
    		a,
    		EDPZ
    	);
    },
    */
    ChangePosition(c, a) {
      var b = c.childNodes[1];
      if (a) {
        SetStyle(b, {
          transition: "filter 0.4s ease",
          filter: "saturate(1.2) brightness(1.1) contrast(1.1)"
        });
      } else {
        SetStyle(b, {
          transition: "filter 0.2s ease",
          filter: "saturate(1) brightness(1) contrast(1)"
        });
      }
    },
    PrivateBirth(a) {
      if (oS.ProduceSun) {
        oSym.addTask(
          500,
          function produceSun(plantId, x, y) {
            if (!$P[plantId]) {
              return;
            }
            a.ChangePosition($(plantId), 1);
            oSym.addTask(
              100,
              (id, posX, posY, callback) => {
                if (!$P[id]) {
                  return;
                }
                const randomX = Math.floor(posX + Math.random() * 41);
                AppearSun(randomX, posY, 25, 0);
                oSym.addTask(
                  50,
                  (plantId2) => {
                    if ($P[plantId2]) {
                      a.ChangePosition($(plantId2), 0);
                    }
                  },
                  [id]
                );
                oSym.addTask(2400, callback, [id, posX, posY]);
              },
              [plantId, x, y, produceSun]
            );
          },
          [a.id, GetX(a.C) - 40, GetY(a.R)]
        );
      } else {
        a.getHurt = function(zombie, damageType, damage) {
          switch (damageType) {
            case 0:
              this.HP -= damage;
              if (!(this.HP % 100)) {
                const plantX = GetX(this.C);
                const plantY = GetY(this.R);
                const randomX = Math.floor(plantX - 40 + Math.random() * 41);
                AppearSun(randomX, plantY, 25, 0);
                oSym.addTask(
                  50,
                  (col, row) => {
                    const x = Math.floor(GetX(col) - 40 + Math.random() * 41);
                    AppearSun(x, GetY(row), 25, 0);
                  },
                  [this.C, this.R]
                );
                if (this.HP < 1) {
                  this.Die();
                } else {
                  oSym.addTask(
                    50,
                    (col, row) => {
                      const x = Math.floor(GetX(col) - 40 + Math.random() * 41);
                      AppearSun(x, GetY(row), 25, 0);
                    },
                    [this.C, this.R]
                  );
                }
              }
              break;
            case 3:
              this.HP -= damage;
              if (this.HP < 1) {
                this.Die();
              }
              break;
            default:
              this.Die(1);
          }
        };
      }
    },
    InitTrigger() {
    }
    // Empty function - sunflowers don't need triggers
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oSunShroom.js
  var oSunShroom = InheritO(oFumeShroom, {
    EName: "oSunShroom",
    CName: "Sun-shroom",
    width: 59,
    height: 61,
    beAttackedPointL: 15,
    beAttackedPointR: 44,
    SunNum: 25,
    Stature: -1,
    Status: 0,
    AlmanacGif: 4,
    BookHandPosition: "49% 58%",
    PicArr: [
      "images/Card/Plants/SunShroom.png",
      "images/Plants/SunShroom/0.gif",
      "images/Plants/SunShroom/SunShroom2.gif",
      "images/Plants/SunShroom/SunShroomSleep.gif",
      "images/Plants/SunShroom/SunShroom.gif"
    ],
    Tooltip: "Gives small sun at first and normal sun later",
    Produce: `<font color="#28325A">Sun-shrooms give small sun at first and normal sun later.</font><p>Sun production: <font color="#CC241D">low</font><br><font color="#8832aa">Sleeps during the day</font></p>Sun-shroom hates sun. He hates it so much that when it builds up in his system, he spits it out as fast as he can. He just won't abide it. To him, sun is crass.`,
    GetDX: CPlants.prototype.GetDX,
    GetDY: CPlants.prototype.GetDY,
    InitTrigger() {
    },
    PrivateDie(a) {
    },
    PrivateBirth() {
    },
    BirthStyle(c, d2, b, a) {
      oS.DKind ? (c.canTrigger = 0, c.Sleep = 1, b.childNodes[1].src = "images/Plants/SunShroom/SunShroomSleep.gif") : (oSym.addTask(
        600,
        (h, g, f) => {
          var e = $P[h];
          e && e.ProduceSun(e, g, f);
        },
        [d2, GetX(c.C) - 40, GetY(c.R)]
      ), oSym.addTask(
        12e3,
        (f) => {
          var e = $P[f];
          e && (e.Sleep = 0, $(f).childNodes[1].src = "images/Plants/SunShroom/SunShroom.gif", e.Status = 1);
        },
        [d2]
      ));
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
    },
    ProduceSun(a, c, b) {
      AppearSun(Math.floor(c + Math.random() * 41), b, !a.Status ? 15 : 25, 0), oSym.addTask(
        2400,
        (g, f, e) => {
          var d2 = $P[g];
          d2 && d2.ProduceSun(d2, f, e);
        },
        [a.id, c, b]
      );
    },
    WakeUP(a) {
      var b = a.id;
      a.ProduceSun(a, GetX(a.C) - 40, GetY(a.R));
      $(b).childNodes[1].src = "images/Plants/SunShroom/SunShroom2.gif";
      a.Sleep = 0;
      oSym.addTask(
        12e3,
        (d2) => {
          var c = $P[d2];
          c && ($(d2).childNodes[1].src = "images/Plants/SunShroom/SunShroom.gif", c.Status = 1);
        },
        [b]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oTTS.js
  var oTTS = InheritO(CPlants, {
    EName: "oTTS",
    CName: "Thorn Seaweed",
    width: 75,
    height: 226,
    beAttackedPointR: 55,
    beAttackedPointR: 80,
    SunNum: 50,
    BookHandBack: "Undersea",
    GetDY(b, c, a) {
      return 5;
    },
    NormalGif: 1,
    BookHandPosition: "50% 150%",
    AudioArr: ["TTS"],
    PicArr: [
      "images/Card/Plants/TTS.png",
      "images/Plants/TTS/0.gif",
      "images/Plants/TTS/Float.gif",
      "images/Plants/TTS/Grab.png",
      "images/Plants/TTS/splash.png"
    ],
    Tooltip: "Grabs zombies in front of it",
    Produce: '<font color="#28325A">Thorn Seaweeds grab anything in front of them.</font><p>Damage: <font color="#CC241D">huge</font><br>Range: <font color="#CC241D">very short</font></p>Thorn Seaweed is Tangle Kelp\u2019s overenthusiastic cousin. While Tangle Kelp claims to be "great at relationships," Thorn Seaweed\u2019s idea of bonding involves spines, panic, and a barnacle who still owes him 10 sun. Gardeners appreciate his dedication, though submarines and confused starfish do not.',
    CanGrow(e, d2, f) {
      var c = d2 + "_" + f;
      var b = oGd.$LF[d2];
      var a = f < 1 || f > 9;
      return b % 2 ? b < 3 ? !(a || e[1] || e[2] || e[0] || oGd.$Crater[c] || oGd.$Tombstones[c]) : !(a || e[0] || oGd.$Crater[c]) : 0;
    },
    getTriggerRange(a, b, c) {
      return [[b, c, 0]];
    },
    BirthStyle(c, d2, b, a) {
      b.childNodes[1].src = "images/Plants/TTS/Float.gif";
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
    },
    getHurt(d2, b, a) {
      var c = this;
      b === 3 ? (c.HP -= a) < 1 && c.Die() : (c.canTrigger = 0, c.NormalAttack(c, d2));
    },
    TriggerCheck(b, a) {
      b.AttackedLX < GetX(9) && b.beAttacked && (this.canTrigger = 0, this.NormalAttack(this, b));
    },
    NormalAttack(a, b) {
      PlaySound2("TTS");
      a.getHurt = function() {
      };
      b.getHurt = function() {
      };
      b.beAttacked = 0;
      b.isAttacking = 1;
      NewImg(0, "images/Plants/TTS/Grab.png", "left:" + b.beAttackedPointL + "px;top:" + (b.height - 67) + "px", b.Ele);
      oSym.addTask(
        50,
        (g, h) => {
          var e = g.id;
          var f = h.id;
          var d2 = e + "_splash";
          var c = f + "_splash";
          NewEle(
            c,
            "div",
            "position:absolute;background:url(images/Plants/TTS/splash.png);left:" + (h.AttackedLX - 10) + "px;top:" + (h.pixelTop + h.height - 88) + "px;width:97px;height:88px;over-flow:hidden",
            0,
            EDPZ
          );
          ImgSpriter(
            d2,
            e,
            [
              ["0 0", 9, 1],
              ["-97px 0", 9, 2],
              ["-194px 0", 9, 3],
              ["-291px 0", 9, 4],
              ["-388px 0", 9, 5],
              ["-485px 0", 9, 6],
              ["-582px 0", 9, 7],
              ["-679px 0", 9, -1]
            ],
            0,
            (i, j2) => {
              ClearChild($(i));
            }
          );
          ImgSpriter(
            c,
            f,
            [
              ["0 0", 9, 1],
              ["-97px 0", 9, 2],
              ["-194px 0", 9, 3],
              ["-291px 0", 9, 4],
              ["-388px 0", 9, 5],
              ["-485px 0", 9, 6],
              ["-582px 0", 9, 7],
              ["-679px 0", 9, -1]
            ],
            0,
            (i, j2) => {
              ClearChild($(i));
            }
          );
          h.DisappearDie();
          g.Die();
        },
        [a, b]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oTallNut.js
  var oTallNut = InheritO(oWallNut, {
    EName: "oTallNut",
    CName: "Tall-nut",
    width: 83,
    height: 119,
    beAttackedPointR: 63,
    SunNum: 125,
    HP: 8e3,
    coolTime: 24.5,
    Stature: 1,
    BookHandPosition: "50% 75%",
    PicArr: [
      "images/Card/Plants/TallNut.png",
      "images/Plants/TallNut/0.gif",
      "images/Plants/TallNut/TallNut.gif",
      "images/Plants/TallNut/TallnutCracked1.gif",
      "images/Plants/TallNut/TallnutCracked2.gif"
    ],
    Tooltip: "Heavy-duty wall that can't be vaulted over",
    Produce: `<font color="#28325A">Tall-nuts are heavy-duty wall plants that can't be vaulted over.</font><p>Toughness: <font color="#CC241D">very high</font><br>Special: <font color="#CC241D">can't be vaulted or jumped over</font><p>People wonder if there's a rivalry between Wall-nut and Tall-nut. Tall-nut laughs a rich, baritone laugh. "How could there be anything between us? We are brothers. If you knew what Wall-nut has done for me..." Tall-nut's voice trails off and he smiles knowingly.`,
    CanGrow(c, b, f) {
      var a = b + "_" + f;
      var d2 = c[1];
      var e = oS.ArP;
      return e ? oGd.$LF[b] === 1 ? f > 0 && f < e.ArC[1] && !(oGd.$Crater[a] || oGd.$Tombstones[a] || d2) : c[0] && !d2 : d2 && d2.EName === "oTallNut" ? 1 : oGd.$LF[b] === 1 ? !(f < 1 || f > 9 || oGd.$Crater[a] || oGd.$Tombstones[a] || d2) : c[0] && !d2;
    },
    getHurt(e, b, a) {
      var c = this;
      var d2 = $(c.id).childNodes[1];
      !(b % 3) ? (c.HP -= a) < 1 ? c.Die() : c.HP < 2667 ? c.HurtStatus < 2 && (c.HurtStatus = 2, d2.src = "images/Plants/TallNut/TallnutCracked2.gif") : c.HP < 5333 && c.HurtStatus < 1 && (c.HurtStatus = 1, d2.src = "images/Plants/TallNut/TallnutCracked1.gif") : c.Die(1);
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oTangleKlep.js
  var oTangleKlep = InheritO(CPlants, {
    EName: "oTangleKlep",
    CName: "Tangle Kelp",
    width: 90,
    height: 72,
    beAttackedPointL: 15,
    beAttackedPointR: 80,
    coolTime: 30,
    SunNum: 25,
    BookHandBack: "Pool",
    BookHandPosition: "50% 85%",
    GetDY(b, c, a) {
      return 5;
    },
    NormalGif: 1,
    AudioArr: ["TangleKlep"],
    PicArr: [
      "images/Card/Plants/TangleKlep.png",
      "images/Plants/TangleKlep/0.gif",
      "images/Plants/TangleKlep/Float.gif",
      "images/Plants/TangleKlep/Grab.png",
      "images/interface/splash.png"
    ],
    Tooltip: "Aquatic plant that pulls a zombie underwater",
    Produce: `<font color="#28325A">Tangle Kelp are aquatic plants that pull the first zombie that nears them underwater.</font><p>Damage: <font color="#CC241D">massive</font><br>Usage: <font color="#CC241D">single use, on contact</font><br><font color="#0ca1db">Must be planted in water</font></p>"I'm totally invisible," Tangle Kelp thinks to himself. "I'll hide here just below the surface and nobody will see me." His friends tell him they can see him perfectly well, but he'll never change.`,
    CanGrow(c, b, d2) {
      var a = b + "_" + d2;
      return !(oGd.$LF[b] !== 2 || d2 < 1 || d2 > 9 || oGd.$Crater[a] || c[0] || c[1] || oGd.$Tombstones[a]);
    },
    getShadow(a) {
      return "display:none";
    },
    getTriggerRange(a, b, c) {
      return [[b, c, 0]];
    },
    BirthStyle(c, d2, b, a) {
      b.childNodes[1].src = "images/Plants/TangleKlep/Float.gif";
      EditEle(
        b,
        {
          id: d2
        },
        a,
        EDPZ
      );
    },
    getHurt(d2, b, a) {
      var c = this;
      b === 3 ? (c.HP -= a) < 1 && c.Die() : (c.canTrigger = 0, c.NormalAttack(c, d2));
    },
    TriggerCheck(b, a) {
      b.AttackedLX < GetX(9) && b.beAttacked && (this.canTrigger = 0, this.NormalAttack(this, b));
    },
    NormalAttack(a, b) {
      a.getHurt = function() {
      };
      b.getHurt = function() {
      };
      b.beAttacked = 0;
      b.isAttacking = 1;
      NewImg(0, "images/Plants/TangleKlep/Grab.png", "left:" + b.beAttackedPointL + "px;top:" + (b.height - 67) + "px", b.Ele);
      oSym.addTask(
        50,
        (g, h) => {
          PlaySound2("TangleKlep");
          var e = g.id;
          var f = h.id;
          var d2 = e + "_splash";
          var c = f + "_splash";
          NewEle(
            d2,
            "div",
            "position:absolute;background:url(images/interface/splash.png);left:" + (g.pixelLeft - 4) + "px;top:" + (g.pixelTop - 16) + "px;width:97px;height:88px;over-flow:hidden",
            0,
            EDPZ
          );
          NewEle(
            c,
            "div",
            "position:absolute;background:url(images/interface/splash.png);left:" + (h.AttackedLX - 10) + "px;top:" + (h.pixelTop + h.height - 88) + "px;width:97px;height:88px;over-flow:hidden",
            0,
            EDPZ
          );
          ImgSpriter(
            d2,
            e,
            [
              ["0 0", 9, 1],
              ["-97px 0", 9, 2],
              ["-194px 0", 9, 3],
              ["-291px 0", 9, 4],
              ["-388px 0", 9, 5],
              ["-485px 0", 9, 6],
              ["-582px 0", 9, 7],
              ["-679px 0", 9, -1]
            ],
            0,
            (i, j2) => {
              ClearChild($(i));
            }
          );
          ImgSpriter(
            c,
            f,
            [
              ["0 0", 9, 1],
              ["-97px 0", 9, 2],
              ["-194px 0", 9, 3],
              ["-291px 0", 9, 4],
              ["-388px 0", 9, 5],
              ["-485px 0", 9, 6],
              ["-582px 0", 9, 7],
              ["-679px 0", 9, -1]
            ],
            0,
            (i, j2) => {
              ClearChild($(i));
            }
          );
          h.DisappearDie();
          g.Die();
        },
        [a, b]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oTenManNut.js
  var oTenManNut = InheritO(CPlants, {
    EName: "oTenManNut",
    CName: "Vine-nut",
    width: 155,
    height: 130,
    beAttackedPointL: 63,
    beAttackedPointR: 75,
    SunNum: 150,
    HP: 11e3,
    Stature: 1,
    canEat: 1,
    BookHandPosition: "52% 114%",
    PicArr: ["images/Card/Plants/TenManNut.png", "images/Plants/TenManNut/0.gif", "images/Plants/TenManNut/Spikeweed.gif"],
    Attack: 40,
    ArZ: {},
    Tooltip: "Damages zombies that eat it",
    Stature: 1,
    Produce: `<font color="#28325A">Vine-nuts are heavy-duty wall plants that can't be vaulted over and also damage zombies.</font><p>Damage: <font color="#CC241D">normal</font><br>Toughness: <font color="#CC241D">very high</font><p>Vine-Nut started as a plain Tall-Nut but became entangled in some wild jungle vines. Now, when zombies bite, thorny vines lash out, slowing them down. It's not just a nut, it's a vengeful nut!`,
    getHurt(f, c, b) {
      var e = this;
      var d2;
      var a = $(e.id).childNodes[1];
      switch (c) {
        case 2:
          f.flatTire();
          break;
        case 1:
          f.getHit2(f, 40, 0);
      }
      switch (true) {
        case (d2 = e.HP -= b) < 1:
          e.Die();
          break;
        case d2 < 101:
          a.src = "images/Plants/TenManNut/Spikeweed.gif";
          break;
        case d2 < 201:
          a.src = "images/Plants/TenManNut/Spikeweed.gif";
      }
    },
    NormalAttack(b, a) {
      var c = $Z[b];
      c.getHit2(c, this.Attack, 0);
    },
    getTriggerRange(a, b, c) {
      return [[this.pixelLeft - 80, this.pixelRight + 80, 0]];
    },
    TriggerCheck(i, h) {
      var c = i.id;
      var g = this.ArZ;
      var a;
      var b;
      var e;
      var f;
      i.PZ && !g[c] && (a = i.AttackedLX, b = i.AttackedRX, e = this.AttackedLX, f = this.AttackedRX, a <= f && a >= e || b <= f && b >= e || a <= e && b >= f) && this.AttackCheck2(i) && (g[c] = 1, this.NormalAttack(c), oSym.addTask(
        100,
        (d2, j2) => {
          var k = $P[d2];
          k && delete k.ArZ[j2];
        },
        [this.id, c]
      ));
    },
    AttackCheck2(a) {
      return a.Altitude === 1 && a.beAttacked;
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oThreepeater.js
  var oThreepeater = InheritO(oPeashooter2, {
    EName: "oThreepeater",
    CName: "Threepeater",
    width: 73,
    height: 80,
    beAttackedPointR: 53,
    SunNum: 325,
    BookHandPosition: "50% 60%",
    PicArr: [
      "images/Card/Plants/Threepeater.png",
      "images/Plants/Threepeater/0.gif",
      "images/Plants/Threepeater/Threepeater.gif",
      "images/Plants/PB00.gif",
      "images/Plants/PeaBulletHit.gif",
      "images/Plants/FireBulletHit.webp"
    ],
    AudioArr: ["splat1", "splat2", "splat3", "plastichit", "shieldhit", "shieldhit2"],
    Tooltip: "Shoots peas in three lanes",
    Produce: `<font color="#28325A">Threepeaters shoot peas in three lanes.</font><p>Damage: <font color="#CC241D">normal (for each pea)</font><br>Range: <font color="#CC241D">three lanes</font></p>Threepeater likes reading, backgammon and long periods of immobility in the park. Threepeater enjoys going to shows, particularly modern jazz. "I'm just looking for that special someone," he says. Threepeater's favorite number is 5.`,
    getTriggerR(a) {
      return [a > 2 ? a - 1 : 1, a < oS.R ? Number(a) + 1 : a];
    },
    PrivateBirth(f) {
      var e = f.AttackedLX;
      var d2 = e - 40;
      var a;
      var c = f.oTrigger;
      var b;
      f.BulletClass = [];
      f.BulletEle = [];
      for (b in c) {
        let bullet = NewO({
          X: e,
          R: b,
          D: 0,
          Attack: 20,
          Kind: 0,
          ChangeC: 0,
          pixelLeft: d2,
          F: oGd.MB1
        });
        f.BulletClass.push(bullet);
        if (oS.CardKind !== 1) {
          f.BulletEle.push(
            NewImg(0, "images/Plants/PB00.gif", "left:" + d2 + "px;top:" + (GetY(f.R) - 65) + "px;visibility:hidden;z-index:" + (3 * b + 2))
          );
        } else {
          f.BulletEle.push(NewImg(0, "images/Plants/PB00.gif", "left:" + d2 + "px;top:" + (GetY(b) - 50) + "px;visibility:hidden;z-index:" + (3 * b + 2)));
        }
      }
      if (oS.CardKind !== 1) {
        let downBullet = f.BulletEle.at(-1);
        let upBullet = f.BulletEle[f.BulletEle.length - 3];
        try {
          downBullet.style.animation = "threepeaterDown 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards";
          upBullet.style.animation = "threepeaterUp 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards";
        } catch (e2) {
          console.warn("Failed to animate threepeater bullets, retrying in 500ms\n" + e2);
          setTimeout(() => {
            try {
              downBullet.style.animation = "threepeaterDown 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards";
              upBullet.style.animation = "threepeaterUp 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards";
            } catch (e3) {
              console.warn("Failed to animate threepeater bullets\n", e3);
            }
          }, 500);
        }
      } else {
        console.warn("Not animating threepeater bullets - I, Zombie levels are not supported");
      }
    },
    PrivateDie(a) {
      a.BulletEle.length = 0;
    },
    NormalAttack() {
      var a;
      var c = this;
      var d2;
      var b = 0;
      for (a in c.oTrigger) {
        EditEle(
          c.BulletEle[b++].cloneNode(false),
          {
            id: d2 = "PB" + Math.random()
          },
          0,
          EDPZ
        );
        oSym.addTask(
          15,
          (f) => {
            var e = $(f);
            e && SetVisible(e);
          },
          [d2]
        );
        oSym.addTask(
          1,
          function moveItem1(h, l, j2, e, p, k, o, m, q, i) {
            var n;
            var g = GetC(p);
            var f = oZ["getZ" + e](p, k);
            o === 0 && i[k + "_" + g] && m !== g && (PlaySound2("firepea"), o = 1, j2 = 40, m = g, l.src = "images/Plants/PB" + o + e + ".png");
            f && f.Altitude === 1 ? (f[{
              "-1": "getSnowPea",
              0: "getPea",
              1: "getFirePea"
            }[o]](f, j2, e), SetStyle(l, {
              left: q + 28 + "px"
            }).src = ["images/Plants/PeaBulletHit.gif", "images/Plants/FireBulletHit.webp"][o], oSym.addTask(10, ClearChild, [l])) : (p += n = !e ? 5 : -5) < oS.W && p > 100 ? (l.style.left = (q += n) + "px", oSym.addTask(1, moveItem1, [h, l, j2, e, p, k, o, m, q, i])) : ClearChild(l);
          },
          [d2, $(d2), 20, 0, c.AttackedLX, a, 0, 0, c.AttackedLX - 40, oGd.$Torch]
        );
      }
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oTorchwood.js
  var oTorchwood = InheritO(CPlants, {
    EName: "oTorchwood",
    CName: "Torchwood",
    width: 73,
    height: 83,
    beAttackedPointR: 53,
    SunNum: 175,
    BookHandPosition: "49% 60%",
    PicArr: [
      "images/Card/Plants/Torchwood.png",
      "images/Plants/Torchwood/0.gif",
      "images/Plants/Torchwood/Torchwood.gif",
      "images/Plants/PB00.png",
      "images/Plants/PB01.png",
      "images/Plants/PB10.webp",
      "images/Plants/PB11.webp",
      "images/Plants/Torchwood/SputteringFire.gif"
    ],
    AudioArr: ["firepea", "ignite", "ignite2"],
    Tooltip: "Peas that pass through it turn into fireballs",
    Produce: `<font color="#28325A">Torchwoods turn peas that pass through them into fireballs that deal twice as much damage.</font><p>Special: <font color="#CC241D">doubles the damage of peas that pass through it.  Fireballs deal damage to nearby zombies on impact</font><p>Everybody likes and respects Torchwood. They like him for his integrity, for his steadfast friendship, for his ability to greatly maximize pea damage. But Torchwood has a secret: he can't read.`,
    PrivateBirth(c) {
      var a = c.R;
      var b = c.C;
      oGd.$Torch[a + "_" + b] = c.id;
      oS.HaveFog && oGd.GatherFog(a, b, 1, 1, 0);
    },
    InitTrigger() {
    },
    PrivateDie(c) {
      var a = c.R;
      var b = c.C;
      delete oGd.$Torch[a + "_" + b];
      oS.HaveFog && oGd.GatherFog(a, b, 1, 1, 1);
    },
    NormalAttack() {
      var a = this;
      var b = "PB" + Math.random();
      EditEle(
        a.BulletEle.cloneNode(false),
        {
          id: b
        },
        0,
        EDPZ
      );
      oSym.addTask(
        15,
        (d2) => {
          var c = $(d2);
          c && SetVisible(c);
        },
        [b]
      );
      oSym.addTask(
        1,
        function moveItem1(f, j2, h, c, n, i, m, k, o, g) {
          var l;
          var e = GetC(n);
          var d2 = oZ["getZ" + c](n, i);
          m === 0 && g[i + "_" + e] && k !== e && (PlaySound2("firepea"), m = 1, h = 40, k = e, j2.src = "images/Plants/PB" + m + c + ".png");
          d2 && d2.Altitude === 1 ? (d2[{
            "-1": "getSnowPea",
            0: "getPea",
            1: "getFirePea"
          }[m]](d2, h, c), SetStyle(j2, {
            left: o + 28 + "px"
          }).src = "images/Plants/FireBulletHit.webp", oSym.addTask(75, ClearChild, [j2])) : (n += l = !c ? 5 : -5) < oS.W && n > 100 ? (j2.style.left = (o += l) + "px", oSym.addTask(1, moveItem1, [f, j2, h, c, n, i, m, k, o, g])) : ClearChild(j2);
        },
        [b, $(b), 20, 0, a.AttackedLX, a.R, 0, 0, a.AttackedLX - 40, oGd.$Torch]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oTwinSunflower.js
  var oTwinSunflower = InheritO(oSunFlower, {
    EName: "oTwinSunflower",
    CName: "Twin Sunflower",
    width: 83,
    height: 84,
    beAttackedPointR: 63,
    SunNum: 150,
    BookHandPosition: "49% 60%",
    PicArr: [
      "images/Card/Plants/TwinSunflower.png",
      "images/Plants/TwinSunflower/0.gif",
      "images/Plants/TwinSunflower/TwinSunflower1.gif",
      "images/Plants/TwinSunflower/TwinSunflower.gif"
    ],
    Tooltip: 'Gives twice as much sun as a sunflower  <p> <font color="red">(requires sunflower)</font>',
    Produce: '<font color="#28325A">Twin Sunflowers give twice as much sun as a normal sunflower.</font><p>Sun production: <font color="#CC241D">double</font><br>Must be planted on sunflowers<p>It was a crazed night of forbidden science that brought Twin Sunflower into existence. Thunder crashed overhead, strange lights flickered, even the very roaring wind seemed to hiss its angry denial. But to no avail. Twin Sunflower was alive, ALIVE!',
    CanGrow(b, a, d2) {
      var c = b[1];
      return c && c.EName === "oSunFlower";
    },
    /*
    BirthStyle: function (c, e, b, a) {
        var d = b.childNodes[1];
        d.src = "images/Plants/TwinSunflower/TwinSunflower.gif";
        d.style.clip = "rect(0,auto,84px,0)";
        d.style.height = "168px";
        EditEle(
            b,
            {
                id: e,
            },
            a,
            EDPZ
        );
    },
    */
    // same thing here
    ChangePosition(c, a) {
      var b = c.childNodes[1];
      a ? SetStyle(b, {
        clip: "rect(84px,auto,auto,auto)",
        top: "-84px"
      }) : SetStyle(b, {
        clip: "rect(auto,auto,84px,auto)",
        top: 0
      });
    },
    PrivateBirth(a) {
      var b = GetX(a.C);
      const produceLoop = function(f, d2, c, e, recurse) {
        $P[f] && (a.ChangePosition($(f), 0), oSym.addTask(
          100,
          (k, h, g, j2, i) => {
            AppearSun(Math.floor(h + Math.random() * 21), j2, 25, 0), AppearSun(Math.floor(g + Math.random() * 21), j2, 25, 0), oSym.addTask(
              100,
              (l) => {
                $P[l] && a.ChangePosition($(l), 0);
              },
              [k]
            ), oSym.addTask(2400, i, [k, h, g, j2, i]);
          },
          [f, d2, c, e, recurse]
        ));
      };
      oSym.addTask(500, produceLoop, [a.id, b - 40, b - 20, GetY(a.R), produceLoop]);
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oBlover.js
  var oBlover = InheritO(CPlants, {
    EName: "oBlover",
    CName: "Blover",
    width: 132,
    beAttackedPointR: 98,
    height: 110,
    SunNum: 100,
    PicArr: ["images/Card/Plants/Blover.png", "images/Plants/Blover/0.gif", "images/Plants/Blover/Blover.gif"],
    Tooltip: "Blows away all balloon zombies and fog",
    Produce: "Clears fog and blows away balloons.",
    AudioArr: ["blover"],
    InitTrigger() {
    },
    PrivateBirth(o) {
      oSym.addTask(
        50,
        (id) => {
          PlaySound2("blover"), $(id).childNodes[1].src = "images/Plants/Blover/BloverBlow.gif", $P[id].Dispel();
        },
        [o.id]
      );
    },
    Dispel() {
      var { id } = this;
      var z;
      var oBalloon2;
      for (z in $Z) {
        oBalloon2 = $Z[z], oBalloon2.EName === "oBalloonZombie" && oBalloon2.getDispelled();
      }
      if (oS.HaveFog) {
        oGd.MoveFogRight();
        oSym.addTask(2400 + 150, oGd.MoveFogLeft, []);
      }
      oSym.addTask(
        150,
        (id2) => {
          var p = $P[id2];
          p && p.Die();
        },
        [id]
      );
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/oFlamesMushroom.js
  var oFlamesMushroom = InheritO(CPlants, {
    EName: "oFlamesMushroom",
    CName: "Fire-shroom",
    width: 102,
    height: 91,
    beAttackedPointR: 80,
    SunNum: 200,
    HP: 4e3,
    BookHandBack: "Night",
    coolTime: 30,
    PicArr: [
      "images/Card/Plants/FlamesMushroom.png",
      "images/Plants/FlamesMushroom/0.gif",
      "images/Plants/FlamesMushroom/FlamesMushroom.gif",
      "images/Plants/FlamesMushroom/FlamesMushroom1.gif",
      "images/Plants/FlamesMushroom/FlamesMushroom2.gif"
    ],
    Tooltip: "Blaze-shroom can summon multiple Doom-shrooms and blow all the zombies away.",
    Produce: 'Blaze-shroom can summon multiple Doom-shrooms and rock the entire zombie crowd.<p>Toughness:<font color="CC241D">High</font><p><font color="#000000">Skill:<font color="#1F470B">Summons 8 Doom-shrooms within its own 3x3 area</font></p>Blaze-shroom always felt troubled by its flames, because they</font><br>kept hurting its friends. So for the sake of its friends, Blaze-</font><br>shroom found its true home in the garden.',
    getHurt(e, b, a) {
      var c = this;
      var d2 = $(c.id).childNodes[1];
      !(b % 3) ? (c.HP -= a) < 1 ? c.Die() : c.HP < 2667 ? c.HurtStatus < 2 && (c.HurtStatus = 2, d2.src = "images/Plants/FlamesMushroom/FlamesMushroom2.gif") : c.HP < 5333 && c.HurtStatus < 1 && (c.HurtStatus = 1, d2.src = "images/Plants/FlamesMushroom/FlamesMushroom1.gif") : c.Die(1);
    },
    NormalAttack() {
    },
    PrivateBirth(a) {
      var { R } = a;
      var { C } = a;
      var R1;
      var C1;
      var MaxR = oS.R;
      var MaxC = oS.C;
      var LF = oGd.$LF;
      var LFR;
      var _$ = oGd.$;
      var rc;
      for (R1 = R - 1; R1 <= R + 1; R1++) {
        if (R1 > 0 && R1 <= MaxR) {
          LFR = LF[R];
          for (C1 = C - 1; C1 <= C + 1; C1++) {
            if (C1 > 0 && C1 <= MaxC && (LFR === 1 || LFR === 3)) {
              rc = R1 + "_" + C1 + "_";
              !(_$[rc + 0] || _$[rc + 1] || _$[rc + 2]) && CustomSpecial(oDoomShroom, R1, C1);
            }
          }
        }
      }
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/ostar.js
  var ostar = InheritO(CPlants, {
    EName: "ostar",
    CName: "Sea Starfruit",
    width: 71,
    height: 71,
    beAttackedPointL: 10,
    beAttackedPointR: 61,
    SunNum: 75,
    HP: 4e3,
    canEat: 0,
    BookHandBack: "Undersea",
    Tooltip: "Sea Starfruit rolls and destroys any obstacles in its way",
    Produce: '<font color="#28325A">Sea Starfruits roll and ricochet on any obstacles in their way.</font><p>Damage: <font color="#CC241D">medium</font><br>Range: <font color="#CC241D">all zombies that it hits</font><br>Special: <font color="#CC241D">ricochets when it hits an obstacle</font></p>Sea Starfruit always has a charming smile. No one knows the secret of him not feeling dizzy despite always spinning in circles. Some say the reason being him looking at one fixed point cross-eyed.',
    AlmanacGif: 1,
    BookHandPosition: "50% 85%",
    PicArr: ["images/Card/Plants/star.png", "images/Plants/star/0.gif", "images/Plants/star/starRoll.gif"],
    AudioArr: ["bowling", "bowlingimpact", "bowlingimpact2"],
    CanAttack: 1,
    InitTrigger() {
    },
    getHurt() {
    },
    CanGrow(e, d2, f) {
      var c = d2 + "_" + f;
      var b = oGd.$LF[d2];
      var a = f < 1 || f > 9;
      return b % 2 ? b < 3 ? !(a || e[1] || e[2] || e[0] || oGd.$Crater[c] || oGd.$Tombstones[c]) : !(a || e[0] || oGd.$Crater[c]) : 0;
    },
    NormalAttack: null,
    PrivateBirth(c) {
      var d2 = $(c.id);
      PlaySound2("seastar_roll");
      const moveRoll = function(z, y, q, r, p, x, e, g, b) {
        var a = z.R;
        var l = z.C;
        var A;
        var u;
        var s;
        var v = 0;
        var w;
        var i;
        var t = false;
        if (z.CanAttack && (A = oZ.getZ0(r, a)) && A.getCrushed(z)) {
          u = A.id;
          switch (A.Ornaments) {
            case 0:
              A.NormalDie();
              break;
            case 1:
              A.getHit0(A, Math.min(A.OrnHP, 900), 0);
              break;
            default:
              z.side ? A.Normaldie() : A.CheckOrnHP(A, u, A.OrnHP, 400, A.PicArr, 0, 0, 0);
          }
          z.CanAttack = 0;
          switch (a) {
            case oS.R:
              e = -1;
              break;
            case 1:
              e = 1;
              break;
            default:
              switch (e) {
                case 1:
                  e = -1;
                  break;
                case -1:
                  e = 1;
                  break;
                default:
                  e = Math.random() > 0.5 ? 1 : -1;
              }
          }
          oSym.addTask(1, moveRoll, [z, y, z.AttackedLX + 20, z.AttackedRX + 20, z.pixelLeft + 20, x, e, g, b]);
        } else {
          switch (e) {
            case 1:
              z.pixelBottom + 2 > b && (e = -1);
              break;
            case -1:
              z.pixelBottom - 2 < g && (e = 1);
              break;
          }
          q > y ? z.Die() : (i = GetC(z.pixelRight += 2), z.AttackedLX = q += 2, z.AttackedRX = r += 2, w = GetR(z.pixelBottom += e * 2), SetStyle(x, {
            left: (z.pixelLeft = p += 2) + "px",
            top: (z.pixelTop += e * 2) + "px"
          }), w !== a && (z.R = w, t = true, !z.CanAttack && (z.CanAttack = 1)), i !== l && (z.C = i, t = true), t && (oGd.del({
            R: a,
            C: l,
            PKind: 1
          }), oGd.add(z, w + "_" + i + "_1")), oSym.addTask(1, moveRoll, [z, y, z.AttackedLX, z.AttackedRX, z.pixelLeft, x, e, g, b]));
        }
      };
      moveRoll(c, oS.W, c.AttackedLX, c.AttackedRX, c.pixelLeft, d2, 0, GetY1Y2(1)[0], 600);
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/plants/ostar1.js
  var ostar1 = InheritO(oNutBowling, {
    EName: "ostar1",
    CName: "Sea Starfruitt",
    width: 71,
    height: 71,
    beAttackedPointL: 10,
    beAttackedPointR: 61,
    SunNum: 75,
    coolTime: 50,
    HP: 0,
    canEat: 0,
    BookHandBack: "Undersea",
    Stature: 1,
    PicArr: ["images/Card/Plants/star.png", "images/Plants/star/0.gif", "images/Plants/star/starRoll.gif"],
    Tooltip: "",
    Produce: "",
    PrivateBirth(a) {
      PlaySound2("bowling");
      const moveNut = function(b, c, n, m, e, g) {
        var d2 = oZ.getArZ(n, m, e);
        var f = d2.length;
        var k;
        var j2;
        var l = b.R;
        var h = b.C;
        while (f--) {
          (k = d2[f]).getCrushed(b) && k.CrushDie();
        }
        n > c ? b.Die() : (j2 = GetC(b.pixelRight += 2), b.AttackedLX = n += 2, b.AttackedRX = m += 2, g.style.left = (b.pixelLeft += 2) + "px", j2 !== h && (b.C = j2, oGd.del({
          R: l,
          C: h,
          PKind: 1
        }), oGd.add(b, l + "_" + j2 + "_1")), oSym.addTask(1, moveNut, [b, c, n, m, e, g]));
      };
      moveNut(a, oS.W, a.AttackedLX, a.AttackedRX, a.R, $(a.id));
    }
  });

  // ../../../Desktop/DongAI/pvz project/pvz-html/js/CPlants.js
  var plants = {
    CPlants,
    oBalloon,
    oBigChomper,
    oBlover,
    oBoomNutBowling,
    oBrains,
    oCFlowerPot,
    oCactus,
    oCattail,
    oCherryBomb,
    oChomper,
    oCleaner,
    oCleaner1,
    oCoffeeBean,
    oDoomShroom,
    oFlamesMushroom,
    oFlowerPot: oFlowerPot2,
    oFlowerVase,
    oFumeShroom,
    oGarlic,
    oGatlingPea,
    oGloomShroom,
    oGoldenPrize,
    oGraveBuster,
    oGun,
    oHugeNutBowling,
    oHypnoShroom,
    oILilyPad,
    oIPotatoMine,
    oIceFumeShroom,
    oIceShroom,
    oJalapeno,
    oLaserBean,
    oLawnCleaner,
    oLilyPad: oLilyPad2,
    oLilyPad1,
    oLing,
    oLotusRoot,
    oMagnetShroom,
    oMagneticmuShroom,
    oNutBowling,
    oOG,
    oOxygen,
    oPeashooter: oPeashooter2,
    oPlantern,
    oPoolCleaner,
    oPotatoMine,
    oPuffShroom,
    oPumpkinHead,
    oRepeater,
    oRepeater2,
    oScaredyShroom,
    oSeaAnemone,
    oSeaShroom,
    oSeedBlover,
    oSeedCactus,
    oSeedCherryBomb,
    oSeedChomper,
    oSeedDoomShroom,
    oSeedFumeShroom,
    oSeedGarlic,
    oSeedGloomShroom,
    oSeedHypnoShroom,
    oSeedIceShroom,
    oSeedJalapeno,
    oSeedLilyPad,
    oSeedPeashooter,
    oSeedPlantern,
    oSeedPotatoMine,
    oSeedPuffShroom,
    oSeedPumpkinHead,
    oSeedRepeater,
    oSeedRepeater2,
    oSeedScaredyShroom,
    oSeedSeaShroom,
    oSeedSnowPea,
    oSeedSpikeweed,
    oSeedSquash,
    oSeedStarfruit,
    oSeedTallNut,
    oSeedTangleKelp,
    oSeedThreepeater,
    oSeedTorchwood,
    oSeedWallNut,
    oShovel,
    oSnowPea,
    oSnowRepeater,
    oSpikerock,
    oSpikeweed,
    oSplitPea,
    oSquash,
    oStarfruit,
    oSunFlower,
    oSunShroom,
    oTTS,
    oTallNut,
    oTangleKlep,
    oTenManNut,
    oThreepeater,
    oTorchwood,
    oTwinSunflower,
    oWallNut,
    ostar,
    ostar1
  };
  Object.keys(plants).forEach((plantName) => {
    window[plantName] = plants[plantName];
  });
})();
