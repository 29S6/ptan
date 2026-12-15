export var oSeedBlover = InheritO(CPlants, {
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
    var oBalloon;
    for (z in $Z) {
      oBalloon = $Z[z], oBalloon.EName === "oBalloonZombie" && oBalloon.getDispelled();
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
