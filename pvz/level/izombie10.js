oS.Init({
  PName: [oFumeShroom, oPumpkinHead, oHypnoShroom, oPotatoMine, oSunFlower, oThreepeater, oGatlingPea, oCactus, oILilyPad],
  ZName: [
    oIZombie,
    oIConeheadZombie,
    oIBucketheadZombie,
    oIDuckyTubeZombie1,
    oIDuckyTubeZombie2,
    oIDuckyTubeZombie3,
    oIScreenDoorZombie,
    oIPoleVaultingZombie,
    oIBalloonZombie
  ],
  PicArr: ["images/interface/background4.jpg", "images/interface/trophy.png", "images/interface/Stripe.png"],
  backgroundImage: "images/interface/background4.jpg",
  Coord: 2,
  DKind: 0,
  LF: [0, 1, 1, 2, 2, 1, 1],
  ShowScroll: false,
  ProduceSun: false,
  SunNum: 350,
  BrainsNum: 6,
  CardKind: 1,
  LevelName: "I, Zombie No Like Water",
  LvlEName: "izombie10",
  LoadMusic: "Cerebrawl",
  StartGameMusic: "Cerebrawl",
  ArP: {
    ArC: [1, 5],
    ArR: [1, 6],
    Auto: 1,
    P: {
      Arr: [7, 7, 7, 0, 0, 0, 0, 0, 2, 2, 2, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6],
      Arr1: [3, 3, 3, 3],
      Arr2: [1, 1, 1]
    }
  },
  RandomGrow(Point, Arr) {
    Point.sort(() => {
      return Math.random() - 0.5;
    });
    Arr.sort(() => {
      return Math.random() - 0.5;
    });
    while (Point.length && Arr.length) {
      let placed = CustomSpecial(oS.PName[Arr.at(-1)], Point.at(-1)[1], Point.at(-1)[0], 1);
      placed.plantImage.classList.add("cardboard");
      Point.length--, Arr.length--;
    }
  },
  RiddleAutoGrow() {
    var k = oS.ArP;
    var f = k.ArC;
    var j = k.ArR;
    var e = k.P;
    var d = oS.PName;
    var Arr = [];
    var SummonRange = function(Arr2, l, r) {
      for (; l <= r; ++l) {
        for (var j2 = f[0]; j2 <= f[1]; ++j2) {
          Arr2.push([j2, l]);
        }
      }
    };
    for (var i = f[0]; i <= f[1]; ++i) {
      let placedLilypads = CustomSpecial(oILilyPad, 3, i);
      let placedLilypads2 = CustomSpecial(oLilyPad, 4, i);
      placedLilypads.plantImage.classList.add("cardboard");
      placedLilypads2.plantImage.classList.add("cardboard");
    }
    SummonRange(Arr, 3, 4);
    oS.RandomGrow(Arr, e.Arr);
    SummonRange(Arr, 1, 2);
    SummonRange(Arr, 5, 6);
    oS.RandomGrow(Arr, e.Arr1);
    oS.RandomGrow(Arr, e.Arr);
    SummonRange(Arr, 1, 6);
    oS.RandomGrow(Arr, e.Arr2);
    for (var i = j[0]; i <= j[1]; ++i) {
      CustomSpecial(oBrains, i, 0);
    }
    NewImg("iStripe", "images/interface/Stripe.png", "left:" + (GetX1X2(6)[0] - 11) + "px;top:65px", EDAll);
  },
  StartGame() {
    oP.Monitor(), BeginCool();
    SetVisible($("dFlagMeter"), $("dFlagMeterContent"), $("dTop"));
    oS.RiddleAutoGrow();
  }
});
