import { oChomper } from "./oChomper.js";

export var oBigChomper = InheritO(oChomper, {
	EName: "oBigChomper",
	CName: "Super Chomper",
	coolTime: 15,
	BookHandPosition: "56% 54%",
	PicArr: [
		"images/Card/Plants/BigChomper.png",
		"images/Plants/BigChomper/0.gif",
		"images/Plants/BigChomper/Chomper.gif",
		"images/Plants/BigChomper/ChomperAttack.gif",
		"images/Plants/BigChomper/ChomperDigest.gif",
	],
	Tooltip: "Can devour multiple zombie whole at once, but is vulnerable while rapidly chewing",
	Produce:
		'Super Chomper can devour a zombie in one gulp, and chews at</font><br>50% of the time of a normal Chomper.<p>Harm:<font color="#CC241D">Massive</font><br>Scope:<font color="#CC241D">Very close</font><br>Features:<font color="#CC241D">Short chewing time</font></p>Super Chomper used to be a regular on the TV show “Super</font><br>Big Eater,” but was later kicked off the program because</font><br>his presence directly affected the audience\'s appetite and the show\'s</font><br>ratings. With no other choice, he had to make a living by devouring zombies.',
	/*
CanGrow: function(b, a, d) {
var c = b[1];
return c && c.EName == "oChomper"
},
*/
	NormalAttack(a, b) {
		$(a).childNodes[1].src = "images/Plants/BigChomper/ChomperAttack.gif" + $Random + Math.random();
		oSym.addTask(
			70,
			(c, d) => {
				PlaySound2("bigchomp");
				$P[c] &&
					oSym.addTask(
						9,
						(e, f) => {
							var g = $P[e];
							var h;
							g &&
								((h = $Z[f]) && h.beAttacked && h.PZ
									? ($(e).childNodes[1].src = h.getRaven(e, h)
											? (oSym.addTask(
													2100,
													(i) => {
														var j = $P[i];
														j && ((j.canTrigger = 1), ($(i).childNodes[1].src = "images/Plants/BigChomper/Chomper.gif"));
													},
													[e]
												),
												"images/Plants/BigChomper/ChomperDigest.gif")
											: ((g.canTrigger = 1), "images/Plants/BigChomper/Chomper.gif"))
									: oSym.addTask(
											9,
											(i) => {
												var j = $P[i];
												j && ((j.canTrigger = 1), ($(i).childNodes[1].src = "images/Plants/BigChomper/Chomper.gif"));
											},
											[e]
										));
						},
						[c, d]
					);
			},
			[a, b]
		);
	},
});
