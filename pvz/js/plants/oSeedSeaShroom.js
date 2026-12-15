import { oPuffShroom } from "./oPuffShroom.js";

export const oSeedSeaShroom = InheritO(oPuffShroom, {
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
		"images/Plants/ShroomBulletHit.gif",
	],
	CanGrow(c, b, d) {
		var a = b + "_" + d;
		return !(d < 1 || d > 9 || oGd.$LF[b] - 2 || c[0] || c[1] || oGd.$Crater[a] || oGd.$Tombstones[a]);
	},
	BirthStyle(c, d, b, a) {
		EditEle(
			b,
			{
				id: d,
			},
			a,
			EDPZ
		);
	},
	Tooltip: "Aquatic plant that shoots short-ranged spores",
	Produce:
		"Short-range aquatic shooter.",
});
