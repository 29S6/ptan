import { oWallNut } from "./oWallNut.js";

export var oSeedTallNut = InheritO(oWallNut, {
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
		"images/Plants/TallNut/TallnutCracked2.gif",
	],
	Tooltip: "Heavy-duty wall that can't be vaulted over",
	Produce:
		"Blocks jumping enemies.",
	CanGrow(c, b, f) {
		var a = b + "_" + f;
		var d = c[1];
		var e = oS.ArP;
		return e
			? oGd.$LF[b] === 1
				? f > 0 && f < e.ArC[1] && !(oGd.$Crater[a] || oGd.$Tombstones[a] || d)
				: c[0] && !d
			: d && d.EName === "oTallNut"
				? 1
				: oGd.$LF[b] === 1
					? !(f < 1 || f > 9 || oGd.$Crater[a] || oGd.$Tombstones[a] || d)
					: c[0] && !d;
	},
	Stature: 1,
	getHurt(e, b, a) {
		var c = this;
		var d = $(c.id).childNodes[1];
		!(b % 3)
			? (c.HP -= a) < 1
				? c.Die()
				: c.HP < 2667
					? c.HurtStatus < 2 && ((c.HurtStatus = 2), (d.src = "images/Plants/TallNut/TallnutCracked2.gif"))
					: c.HP < 5333 && c.HurtStatus < 1 && ((c.HurtStatus = 1), (d.src = "images/Plants/TallNut/TallnutCracked1.gif"))
			: c.Die(1);
	},
});
