// Tiến trình riêng cho từng tài khoản ptan: lưu trên máy + Firestore config/game_<hash> (cùng chỗ với games.html).
(function () {
	let pin = "";
	try {
		pin = String((window.AndroidBridge && AndroidBridge.getSavedPin && AndroidBridge.getSavedPin()) || localStorage.getItem("love_game_acct") || "");
	} catch (e) {}
	if (!/^\d{3,12}$/.test(pin)) return; // mở game không qua ptan: lưu như cũ, không đồng bộ

	const get = StorageUtil.getItem;
	const set = StorageUtil.setItem;
	const mine = "pvz_level_" + pin;

	// Tiến trình đã chơi trước khi có tài khoản thì chuyển sang người đang đăng nhập
	const old = get("level");
	if (old) {
		if (!get(mine)) set(mine, old);
		StorageUtil.removeItem("level");
	}

	StorageUtil.getItem = (k) => get(k === "level" ? mine : k);
	StorageUtil.setItem = (k, v) => {
		if (k !== "level") return set(k, v);
		set(mine, v);
		sync();
	};

	const SDK = "https://www.gstatic.com/firebasejs/10.14.1/";
	const load = (name) => new Promise((ok, no) => {
		const s = document.createElement("script");
		s.src = SDK + name;
		s.onload = ok;
		s.onerror = () => { s.remove(); no(new Error(name)); };
		document.head.appendChild(s);
	});

	let ready;
	async function connect() {
		for (const n of ["app", "auth", "firestore"]) await load(`firebase-${n}-compat.js`);
		firebase.initializeApp({
			apiKey: "AIzaSyDDoeCYCxvKuAQ9CnYKPoE1_6s6htBYY04", authDomain: "ptan2009-92b5a.firebaseapp.com",
			projectId: "ptan2009-92b5a", appId: "1:745340137438:web:ce45b0ed2d7bc22137774f",
		});
		await firebase.auth().signInAnonymously();
		const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ls-game:" + pin));
		const hex = [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
		return firebase.firestore().collection("config").doc("game_" + hex.slice(0, 24));
	}

	// Lấy màn cao hơn giữa máy và mạng
	async function sync() {
		window.pvzSync = window.pvzSync || "wait";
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
			window.pvzSync = "error";
			console.warn("pvz sync:", e.message);
			if (!window.firebase || !firebase.apps.length) ready = null;
		}
	}
	addEventListener("online", sync);
	document.addEventListener("visibilitychange", sync);
	sync();
})();
