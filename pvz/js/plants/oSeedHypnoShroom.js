import { oFumeShroom } from "./oFumeShroom.js";

export var oSeedHypnoShroom = InheritO(oFumeShroom, {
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
		"images/Plants/HypnoShroom/HypnoShroomSleep.gif",
	],
	Tooltip: "Makes a zombie fight for you",
	Produce:
		"Turns its eater against other zombies.",
	InitTrigger() {},
	getHurt(d, b, a) {
		var c = this;
		switch (b) {
			case 3:
				(c.HP -= a) < 1 && c.Die();
				break;
			case 0:
				!c.Sleep && d.bedevil(d);
				d.EleBody.style.filter += " hue-rotate(180deg) saturate(2)";
				PlaySound2("mindcontrolled");
				c.Die();
				break;
			default:
				c.Die(1);
		}
	},
});
