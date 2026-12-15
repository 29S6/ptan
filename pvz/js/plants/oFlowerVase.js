export var oFlowerVase = InheritO(CPlants, {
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
