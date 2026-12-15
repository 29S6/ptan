/* Progress sync with the ptan main page: the PIN comes from localStorage "love_game_acct"
   (set by ../index.html on login). Progress is stored per PIN locally and in Firestore
   config/game_<hash> field data.pvz_level (same doc layout games.html uses). */
(function () {
	let pin = "";
	try { pin = String((window.AndroidBridge && AndroidBridge.getSavedPin && AndroidBridge.getSavedPin()) || localStorage.getItem("love_game_acct") || ""); } catch (e) {}
	if (!/^\d{3,12}$/.test(pin)) return; // opened without ptan login: plain local save, no sync
	const KEY = "classicAdventure";
	const mine = "pvz_level_" + pin;
	const get = StorageUtil.getItem.bind(StorageUtil);
	const set = StorageUtil.setItem.bind(StorageUtil);
	const old = get(KEY);
	if (old && !get(mine)) set(mine, old);
	StorageUtil.getItem = (k) => get(k === KEY ? mine : k);
	StorageUtil.setItem = (k, v) => { if (k !== KEY) return set(k, v); set(mine, v); sync(); };

	const SDK = "https://www.gstatic.com/firebasejs/10.14.1/";
	const load = (name) => new Promise((ok, no) => {
		const s = document.createElement("script");
		s.src = SDK + name; s.onload = ok;
		s.onerror = () => { s.remove(); no(new Error(name)); };
		document.head.appendChild(s);
	});
	let ready;
	async function connect() {
		if (!window.firebase) for (const n of ["app", "auth", "firestore"]) await load(`firebase-${n}-compat.js`);
		if (!firebase.apps.length) firebase.initializeApp({
			apiKey: "AIzaSyDDoeCYCxvKuAQ9CnYKPoE1_6s6htBYY04", authDomain: "ptan2009-92b5a.firebaseapp.com",
			projectId: "ptan2009-92b5a", appId: "1:745340137438:web:ce45b0ed2d7bc22137774f",
		});
		await firebase.auth().signInAnonymously();
		const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ls-game:" + pin));
		const hex = [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
		return firebase.firestore().collection("config").doc("game_" + hex.slice(0, 24));
	}
	let busy = false;
	async function sync() {
		if (busy) return;
		busy = true;
		window.pvzSync = "wait";
		try {
			ready = ready || connect();
			const ref = await ready;
			const doc = await ref.get({ source: "server" });
			const remote = Number(doc.exists && doc.data().data && doc.data().data.pvz_level) || 0;
			const local = Number(get(mine)) || 0;
			if (remote > local) set(mine, String(remote));
			else if (local > remote) await ref.set({ data: { pvz_level: String(local) }, updated: Date.now(), v: 1 }, { merge: true });
			window.pvzSync = "ok";
		} catch (e) {
			window.pvzSync = "error"; ready = null;
			console.warn("pvz sync:", e.message);
		}
		busy = false;
	}
	addEventListener("online", sync);
	document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(); });
	sync();
})();
