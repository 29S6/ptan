# Generates level/31.js .. level/40.js (Adventure World 4 - FOG) from engine primitives.
# NOTE: reconstructed (pvz_src contains no level scripts). See docs/ADVENTURE_LEVELS.md
import os
BASE=["oPeashooter","oSunFlower","oCherryBomb","oWallNut","oPotatoMine","oSnowPea","oChomper","oRepeater","oPuffShroom","oSunShroom","oFumeShroom","oGraveBuster","oHypnoShroom","oScaredyShroom","oIceShroom","oDoomShroom","oLilyPad","oSquash","oThreepeater","oTangleKlep","oJalapeno","oSpikeweed","oTorchwood","oTallNut"]
REW=[None,"oSeaShroom","oPlantern","oCactus","oBlover","oStarfruit","oPumpkinHead","oMagnetShroom","oCattail",None]  # reward earned at the end of 4-N (index N)
Z={"n":"oZombie","n2":"oZombie2","n3":"oZombie3","cone":"oConeheadZombie","bucket":"oBucketheadZombie","news":"oNewspaperZombie","pole":"oPoleVaultingZombie","door":"oScreenDoorZombie","foot":"oFootballZombie","dance":"oDancingZombie","jack":"oJackinTheBoxZombie","balloon":"oBalloonZombie","dig":"oDiggerZombie","d1":"oDuckyTubeZombie1","d2":"oDuckyTubeZombie2","d3":"oDuckyTubeZombie3","snork":"oSnorkelZombie","dolph":"oDolphinRiderZombie","zomb":"oZomboni"}
# per level: flags, zombie table [(key,weight,firstFlag,forced?)]
LV={
1:(10,[("n",3,1),("n2",2,1),("cone",1,3),("d1",1,6)]),
2:(15,[("n",3,1),("n2",2,1),("cone",2,1),("news",1,2),("d1",1,6),("d2",1,6)]),
3:(20,[("n",2,1),("n2",2,1),("cone",2,1),("pole",1,3),("news",1,2),("d1",1,6),("d2",1,6),("snork",1,8)]),
4:(20,[("n",2,1),("n2",2,1),("cone",2,1),("bucket",1,4),("door",1,5),("d1",1,6),("d3",1,6),("snork",1,8)]),
5:(20,[("n",2,1),("cone",2,1),("bucket",1,3),("pole",1,3),("dance",1,6),("d1",1,6),("d2",1,6),("dolph",1,10)]),
6:(25,[("n",2,1),("cone",2,1),("bucket",2,2),("door",1,3),("jack",1,5),("d2",1,6),("d3",1,6),("snork",1,8)]),
7:(25,[("n",2,1),("cone",2,1),("bucket",2,2),("foot",1,6),("dance",1,6),("d1",1,6),("d3",1,6),("dolph",1,10)]),
8:(30,[("n",2,1),("cone",2,1),("bucket",2,2),("door",1,4),("foot",1,6),("jack",1,5),("balloon",1,8),("d2",1,6),("snork",1,8)]),
9:(30,[("cone",2,1),("bucket",2,1),("door",1,3),("foot",2,6),("dance",1,6),("dig",1,8),("balloon",1,8),("d3",1,6),("dolph",1,10),("zomb",1,12)]),
}
def plants(n):
    p=list(BASE)
    for i in range(1,n):
        if REW[i]: p.append(REW[i])
    return p
def level(n):
    flags,zs=LV[n]; num=30+n
    lw={}
    k=1
    while k*10<=flags: lw[k*10]=None; k+=1
    big=[f for f in (10,20,30) if f<=flags and f<flags]
    names=["imgFlag3","imgFlag2","imgFlag1"]
    large=", ".join(f'{f}: $("{names[i]}")' for i,f in enumerate(big[::-1][::-1])) if False else ""
    # flag meter art slots: first huge wave -> imgFlag3, then imgFlag2, last imgFlag1
    lf=[f for f in range(10,flags+1,10)]
    slots=["imgFlag3","imgFlag2","imgFlag1"]
    m={}
    for i,f in enumerate(lf[:3]): m[f]=slots[i] if len(lf)>1 else "imgFlag1"
    if len(lf)>=1: m[lf[-1]]="imgFlag1"
    large=", ".join(f'{f}: $("{v}")' for f,v in m.items())
    monitor=", ".join(f"{f-1}: [ShowLargeWave, 0]" for f in lf[:-1])
    monitor+=(", " if monitor else "")+f"{flags-1}: [ShowFinalWave, 0]"
    az=[]
    for key,w,first in zs:
        extra=""
        if key in ("d1","d2","d3"): extra=f", [{first},{first+1},{flags-1},{flags}]"
        if key=="snork": extra=f", [{flags-1},{flags}]"
        if key=="dolph": extra=f", [{flags-5},{flags-1},{flags}]"
        az.append(f"[{Z[key]}, {w}, {first}{extra}]")
    reward=REW[n]
    if reward:
        end=f'GetNewCard(this, {reward}, {num+1});'
    else:
        end=f'SelectModal({num+1});'
    pic=f'var a = {reward}.prototype;var b = a.PicArr;return ["images/interface/background4.jpg", "images/interface/trophy.png", b[a.CardGif], b[a.NormalGif]];' if reward else 'return ["images/interface/background4.jpg", "images/interface/trophy.png"];'
    sun=50 if n<3 else 75
    # use ascending forced-wave sum table identical to pool levels
    return f'''oS.Init(
	{{
		PName: [{", ".join(plants(n))}],
		ZName: [{", ".join(Z[k] for k,_,_ in zs)}],
		PicArr: (function () {{
			{pic}
		}})(),
		Coord: 2,
		SunNum: {sun},
		LF: [0, 1, 1, 2, 2, 1, 1],
		backgroundImage: "images/interface/background4.jpg",
		CanSelectCard: 1,
		DKind: 0,
		HaveFog: 5,
		LevelName: "Level 4-{n}",
		LvlEName: {num},
		LargeWaveFlag: {{ {large} }},
		UserDefinedFlagFunc(a) {{
			oP.FlagNum === oP.FlagZombies && oP.SetTimeoutWaterZombie(6, 9, 3, [oDuckyTubeZombie1]);
		}},
		StartGameMusic: "RigorMormist",
	}},
	{{
		AZ: [
			{(","+chr(10)+"			").join(az)},
		],
		FlagNum: {flags},
		FlagToSumNum: {{
			a1: [3, 5, 9, 10, 13, 15, 19, 20, 23, 25, 29],
			a2: [1, 2, 3, 10, 4, 5, 6, 15, 7, 8, 9, 25],
		}},
		FlagToMonitor: {{ {monitor} }},
		FlagToEnd() {{
			NewImg("imgSF", "images/interface/trophy.png", "left:417px;top:233px;z-index:255", EDAll, {{
				onclick() {{
					{end}
				}},
			}});
		}},
	}}
);
'''
for n in range(1,10):
    open(f"level/{30+n}.js","w",encoding="utf8").write(level(n))
print("ok")
