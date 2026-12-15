oS.Init(
	{
		PName: [oPeashooter, oSunFlower, oCherryBomb, oWallNut, oPotatoMine, oSnowPea, oChomper, oRepeater, oPuffShroom, oSunShroom, oFumeShroom, oGraveBuster, oHypnoShroom, oScaredyShroom, oIceShroom, oDoomShroom, oLilyPad, oSquash, oThreepeater, oTangleKlep, oJalapeno, oSpikeweed, oTorchwood, oTallNut, oSeaShroom, oPlantern],
		ZName: [oZombie, oZombie2, oConeheadZombie, oPoleVaultingZombie, oNewspaperZombie, oDuckyTubeZombie1, oDuckyTubeZombie2, oSnorkelZombie],
		PicArr: (function () {
			var a = oCactus.prototype;var b = a.PicArr;return ["images/interface/background4.jpg", "images/interface/trophy.png", b[a.CardGif], b[a.NormalGif]];
		})(),
		Coord: 2,
		SunNum: 75,
		LF: [0, 1, 1, 2, 2, 1, 1],
		backgroundImage: "images/interface/background4.jpg",
		CanSelectCard: 1,
		DKind: 0,
		HaveFog: 5,
		LevelName: "Level 4-3",
		LvlEName: 33,
		LargeWaveFlag: { 10: $("imgFlag3"), 20: $("imgFlag1") },
		UserDefinedFlagFunc(a) {
			oP.FlagNum === oP.FlagZombies && oP.SetTimeoutWaterZombie(6, 9, 3, [oDuckyTubeZombie1]);
		},
		StartGameMusic: "RigorMormist",
	},
	{
		AZ: [
			[oZombie, 2, 1],
			[oZombie2, 2, 1],
			[oConeheadZombie, 2, 1],
			[oPoleVaultingZombie, 1, 3],
			[oNewspaperZombie, 1, 2],
			[oDuckyTubeZombie1, 1, 6, [6,7,19,20]],
			[oDuckyTubeZombie2, 1, 6, [6,7,19,20]],
			[oSnorkelZombie, 1, 8, [19,20]],
		],
		FlagNum: 20,
		FlagToSumNum: {
			a1: [3, 5, 9, 10, 13, 15, 19, 20, 23, 25, 29],
			a2: [1, 2, 3, 10, 4, 5, 6, 15, 7, 8, 9, 25],
		},
		FlagToMonitor: { 9: [ShowLargeWave, 0], 19: [ShowFinalWave, 0] },
		FlagToEnd() {
			NewImg("imgSF", "images/interface/trophy.png", "left:417px;top:233px;z-index:255", EDAll, {
				onclick() {
					GetNewCard(this, oCactus, 34);
				},
			});
		},
	}
);
