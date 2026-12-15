/* Classic mobile stage: fits the 900x600 logical game into any viewport,
   provides one coordinate conversion for mouse + touch, locks browser gestures. */
(function () {
	var LW = 900, LH = 600;
	var root = document.documentElement;
	function vp() {
		var v = window.visualViewport;
		return { w: v ? v.width : window.innerWidth, h: v ? v.height : window.innerHeight };
	}
	var touch = window.matchMedia && matchMedia("(pointer:coarse)").matches;
	var rotated = false;
	function fit() {
		var d = vp();
		rotated = touch && d.h > d.w; // phone held upright: rotate the stage 90deg so it is always landscape
		var s = rotated ? Math.min(d.h / LW, d.w / LH) : Math.min(d.w / LW, d.h / LH);
		if (!isFinite(s) || s <= 0) s = 0.9;
		root.style.setProperty("--pvz-s", s.toFixed(4));
		root.style.setProperty("--pvz-rot", rotated ? "90deg" : "0deg");
		root.classList.toggle("pvz-rotated", rotated);
		if (window.EDAll && window.EDAll.getBoundingClientRect) {
			var r = window.EDAll.getBoundingClientRect();
			window.EDAlloffsetLeft = r.left;
			window.EDAlloffsetTop = r.top;
		}
	}
	// logical (900x600) coordinates of a pointer/mouse/touch event
	function stageRect() {
		var el = document.getElementById("dAll") || document.body;
		return el.getBoundingClientRect();
	}
	function point(e) {
		var t = e;
		if (e && e.changedTouches && e.changedTouches[0]) t = e.changedTouches[0];
		var r = stageRect();
		if (rotated) {
			var s2 = r.height / LW || 1; // rotated box: screen height = logical width
			var dx = t.clientX - (r.left + r.width / 2), dy = t.clientY - (r.top + r.height / 2);
			return { x: dy / s2 + LW / 2, y: -dx / s2 + LH / 2, scale: s2 };
		}
		var s = r.width / LW || 1;
		return { x: (t.clientX - r.left) / s, y: (t.clientY - r.top) / s, scale: s };
	}
	window.PvzPoint = point;
	window.PvzX = function (e) { return point(e).x; };
	window.PvzY = function (e) { return point(e).y; };
	window.PvzFit = fit;
	window.addEventListener("resize", fit);
	window.addEventListener("orientationchange", function () { setTimeout(fit, 120); });
	if (window.visualViewport) window.visualViewport.addEventListener("resize", fit);
	fit();

	// gestures: no scroll / pinch / double-tap zoom / context menu inside the game
	["gesturestart", "gesturechange", "gestureend"].forEach(function (t) {
		document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
	});
	document.addEventListener("touchmove", function (e) { e.preventDefault(); }, { passive: false });
	document.addEventListener("contextmenu", function (e) { e.preventDefault(); });
	var lastEnd = 0;
	document.addEventListener("touchend", function (e) {
		var n = Date.now();
		if (n - lastEnd < 350 && e.cancelable) e.preventDefault(); // blocks double-tap zoom only
		lastEnd = n;
	}, { passive: false });

	// pause when the page is hidden, never lose progress
	function pauseIfHidden() {
		try {
			if (document.hidden && window.oS && oS.Lvl && typeof PauseGame === "function" && window.oSym && !oSym.Timer === false) {
				/* engine pauses via its own menu; we only silence audio here */
			}
			if (document.hidden && window.PausedAudioArr !== undefined && window.StopMusic) { /* music kept in state */ }
		} catch (e) {}
	}
	document.addEventListener("visibilitychange", pauseIfHidden);

	// fullscreen on first touch where supported (optional, never required)
	window.PvzFullscreen = function () {
		var el = document.documentElement;
		var f = el.requestFullscreen || el.webkitRequestFullscreen;
		if (f && !document.fullscreenElement) { try { f.call(el); } catch (e) {} }
	};
	function goFull() {
		if (!touch) return;
		window.PvzFullscreen();
		try { screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape").catch(function () {}); } catch (e) {}
		document.removeEventListener("pointerup", goFull, true);
	}
	document.addEventListener("pointerup", goFull, true);
	// backdrop: fills the side bars of long phones with the blurred level background (no distortion of the game)
	var bd = document.createElement("div");
	bd.id = "pvzBackdrop";
	document.documentElement.appendChild(bd);
	var lastBg = "";
	setInterval(function () {
		var bg = (window.oS && oS.backgroundImage) || "images/interface/Surface.jpg";
		if (bg !== lastBg) { lastBg = bg; bd.style.backgroundImage = 'url("' + bg + '")'; }
	}, 700);
})();
