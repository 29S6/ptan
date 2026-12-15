/* Main-menu only: who is logged in (ptan PIN profile) and the sync state. Lives inside #iSurfaceBackground, so it is hidden during play. */
(function () {
	var host = document.getElementById("iSurfaceBackground");
	if (!host) return;
	var el = document.createElement("div");
	el.id = "dPtanStatus";
	el.style.cssText = "position:absolute;left:12px;bottom:10px;max-width:330px;padding:6px 14px;border-radius:16px;background:rgba(0,0,0,.6);color:#fff;font:700 15px/1.3 Tahoma,Arial,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;text-shadow:1px 1px 2px #000;z-index:5";
	host.appendChild(el);
	function render() {
		var pin = "", name = "";
		try {
			pin = String((window.AndroidBridge && AndroidBridge.getSavedPin && AndroidBridge.getSavedPin()) || localStorage.getItem("love_game_acct") || "");
			var p = pin && (JSON.parse(localStorage.getItem("love_user_profiles") || "{}") || {})[pin];
			name = (p && p.name) || "";
		} catch (e) {}
		var logged = /^\d{3,12}$/.test(pin);
		var s = window.pvzSync;
		var state = !logged ? "Local save only" : !navigator.onLine ? "\uD83D\uDD34 Offline" : s === "ok" ? "\uD83D\uDFE2 Synced" : s === "error" ? "\uD83D\uDFE0 Sync error" : "\uD83D\uDFE1 Connecting\u2026";
		el.textContent = (logged ? "Logged in: " + (name || "Player") : "Not logged in") + "  \u2022  " + state;
	}
	render();
	setInterval(function () { render(); }, 1000);
	/* ---- current Adventure level + level picker (only levels already reached) ---- */
	function cur() { return Math.max(1, Math.min(window.PVZ_LAST_ADVENTURE_LEVEL || 40, Number(StorageUtil.getItem("classicAdventure")) || 1)); }
	function nm(n) { return Math.ceil(n / 10) + "-" + (((n - 1) % 10) + 1); }
	var oldRender = render;
	render = function () { oldRender(); el.textContent += "  \u2022  Adventure: " + nm(cur()); };
	render();
	var btn = document.createElement("div");
	btn.textContent = "Levels";
	btn.style.cssText = "position:absolute;left:12px;bottom:48px;padding:6px 18px;border-radius:16px;background:#3a7d1e;border:2px solid #cfe9a8;color:#fff;font:700 16px Tahoma,Arial,sans-serif;cursor:pointer;z-index:5;text-shadow:1px 1px 2px #000";
	host.appendChild(btn);
	var panel = document.createElement("div");
	panel.style.cssText = "display:none;position:absolute;left:0;top:0;width:900px;height:600px;background:rgba(10,20,8,.92);z-index:50;color:#fff;font-family:Tahoma,Arial,sans-serif";
	host.appendChild(panel);
	function openPicker() {
		var c = cur(), h = '<div style="text-align:center;font:700 30px Tahoma;margin-top:50px">Select Level</div><div style="text-align:center;margin:6px 0 22px;font-size:15px;opacity:.8">Furthest level reached: ' + nm(c) + '</div><div style="display:grid;grid-template-columns:repeat(5,120px);gap:14px;justify-content:center">';
		for (var n = 1; n <= (window.PVZ_LAST_ADVENTURE_LEVEL || 40); n++) {
			var ok = n <= c;
			h += '<div data-lv="' + (ok ? n : 0) + '" style="padding:12px 0;text-align:center;border-radius:10px;font:700 20px Tahoma;' + (ok ? "background:#3a7d1e;border:2px solid #cfe9a8;cursor:pointer" : "background:#333;color:#777;border:2px solid #555") + '">' + nm(n) + (n === c ? " \u2605" : "") + "</div>";
		}
		h += '</div><div id="pvzPickClose" style="position:absolute;left:380px;bottom:22px;width:140px;padding:8px 0;text-align:center;border-radius:14px;background:#7a2a1e;border:2px solid #e9b4a8;font:700 18px Tahoma;cursor:pointer">Back</div>';
		panel.innerHTML = h;
		panel.style.display = "block";
	}
	btn.onclick = function () { try { PlaySound2("tap"); } catch (e) {} openPicker(); };
	panel.onclick = function (e) {
		var t = e.target;
		if (t.id === "pvzPickClose") { panel.style.display = "none"; return; }
		var n = Number(t.getAttribute && t.getAttribute("data-lv"));
		if (n) { panel.style.display = "none"; SelectModal(n); }
	};
	/* in-game: small level label, only while playing (menu already shows it) */
	var lab = document.createElement("div");
	lab.style.cssText = "display:none;position:absolute;left:10px;bottom:6px;padding:3px 12px;border-radius:12px;background:rgba(0,0,0,.55);color:#fff;font:700 14px Tahoma,Arial,sans-serif;z-index:300;pointer-events:none;text-shadow:1px 1px 2px #000";
	document.body.appendChild(lab);
	setInterval(function () {
		var sf = document.getElementById("dSurface"), inGame = sf && getComputedStyle(sf).display === "none" && window.oS && /^Level/.test(oS.LevelName || "");
		lab.style.display = inGame ? "block" : "none";
		if (inGame) lab.textContent = oS.LevelName;
	}, 700);
})();
