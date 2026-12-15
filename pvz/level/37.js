oS.Init(
	{
		PName: [oPeashooter, oSunFlower, oCherryBomb, oWallNut, oPotatoMine, oSnowPea, oChomper, oRepeater, oPuffShroom, oSunShroom, oFumeShroom, oGraveBuster, oHypnoShroom, oScaredyShroom, oIceShroom, oDoomShroom, oLilyPad, oSquash, oThreepeater, oTangleKlep, oJalapeno, oSpikeweed, oTorchwood, oTallNut, oSeaShroom, oPlantern, oCactus, oBlover, oStarfruit, oPumpkinHead],
		ZName: [oZombie, oConeheadZombie, oBucketheadZombie, oFootballZombie, oDancingZombie, oDuckyTubeZombie1, oDuckyTubeZombie3, oDolphinRiderZombie],
		PicArr: (function () {
			var a = oMagnetShroom.prototype;var b = a.PicArr;return ["images/interface/background4.jpg", "images/interface/trophy.png", b[a.CardGif], b[a.NormalGif]];
		})(),
		Coord: 2,
		SunNum: 75,
		LF: [0, 1, 1, 2, 2, 1, 1],
		backgroundImage: "images/interface/background4.jpg",
		CanSelectCard: 1,
		DKind: 0,
		HaveFog: 5,
		LevelName: "Level 4-7",
		LvlEName: 37,
		LargeWaveFlag: { 10: $("imgFlag3"), 20: $("imgFlag1") },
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
			[oFootballZombie, 1, 6],
			[oDancingZombie, 1, 6],
			[oDuckyTubeZombie1, 1, 6, [6,7,24,25]],
			[oDuckyTubeZombie3, 1, 6, [6,7,24,25]],
			[oDolphinRiderZombie, 1, 10, [20,24,25]],
		],
		FlagNum: 25,
		FlagToSumNum: {
			a1: [3, 5, 9, 10, 13, 15, 19, 20, 23, 25, 29],
			a2: [1, 2, 3, 10, 4, 5, 6, 15, 7, 8, 9, 25],
		},
		FlagToMonitor: { 9: [ShowLargeWave, 0], 24: [ShowFinalWave, 0] },
		FlagToEnd() {
			NewImg("imgSF", "images/interface/trophy.png", "left:417px;top:233px;z-index:255", EDAll, {
				onclick() {
					GetNewCard(this, oMagnetShroom, 38);
				},
			});
		},
	}
);
