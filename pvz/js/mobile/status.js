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
	setInterval(render, 1000);
})();
