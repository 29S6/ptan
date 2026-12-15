import { oFlowerVase } from "./oFlowerVase.js";
export var oSeedPlantern = InheritO(CPlants, {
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
