oS.Init(
	{
		PName: [oPeashooter, oSunFlower, oCherryBomb, oWallNut, oPotatoMine, oSnowPea, oChomper, oRepeater, oPuffShroom, oSunShroom, oFumeShroom, oGraveBuster, oHypnoShroom, oScaredyShroom, oIceShroom, oDoomShroom, oLilyPad, oSquash, oThreepeater, oTangleKlep, oJalapeno, oSpikeweed, oTorchwood, oTallNut, oSeaShroom, oPlantern, oCactus, oBlover, oStarfruit, oPumpkinHead, oMagnetShroom],
		ZName: [oZombie, oConeheadZombie, oBucketheadZombie, oScreenDoorZombie, oFootballZombie, oJackinTheBoxZombie, oBalloonZombie, oDuckyTubeZombie2, oSnorkelZombie],
		PicArr: (function () {
			var a = oCattail.prototype;var b = a.PicArr;return ["images/interface/background4.jpg", "images/interface/trophy.png", b[a.CardGif], b[a.NormalGif]];
		})(),
		Coord: 2,
		SunNum: 75,
		LF: [0, 1, 1, 2, 2, 1, 1],
		backgroundImage: "images/interface/background4.jpg",
		CanSelectCard: 1,
		DKind: 0,
		HaveFog: 5,
		LevelName: "Level 4-8",
		LvlEName: 38,
		LargeWaveFlag: { 10: $("imgFlag3"), 20: $("imgFlag2"), 30: $("imgFlag1") },
		UserDefinedFlagFunc(a) {
			oP.FlagNum === oP.FlagZombies && oP.SetTimeoutWaterZombie(6, 9, 3, [oDuckyTubeZombie1]);
		},
		StartGameMusic: "RigorMormist",
	},
	{
		AZ: [
			[oZombie, 2, 1],
			[oConeheadZombie, 2, 1],
			[oBucketheadZombie, 2, 2],
			[oScreenDoorZombie, 1, 4],
			[oFootballZombie, 1, 6],
			[oJackinTheBoxZombie, 1, 5],
			[oBalloonZombie, 1, 8],
			[oDuckyTubeZombie2, 1, 6, [6,7,29,30]],
			[oSnorkelZombie, 1, 8, [29,30]],
		],
		FlagNum: 30,
		FlagToSumNum: {
			a1: [3, 5, 9, 10, 13, 15, 19, 20, 23, 25, 29],
			a2: [1, 2, 3, 10, 4, 5, 6, 15, 7, 8, 9, 25],
		},
		FlagToMonitor: { 9: [ShowLargeWave, 0], 19: [ShowLargeWave, 0], 29: [ShowFinalWave, 0] },
		FlagToEnd() {
			NewImg("imgSF", "images/interface/trophy.png", "left:417px;top:233px;z-index:255", EDAll, {
				onclick() {
					GetNewCard(this, oCattail, 39);
				},
			});
		},
	}
);
