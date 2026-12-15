// Mo thang file: cookie khong chay, luu tam vao localStorage
if (location.protocol === "file:") {
	const KEY = "pvz-cookie";
	const load = () => JSON.parse(localStorage.getItem(KEY) || "{}");
	Object.defineProperty(document, "cookie", {
		configurable: true,
		get: () => Object.entries(load()).map(([k, v]) => k + "=" + v).join("; "),
		set: (text) => {
			const [pair, ...attrs] = String(text).split(";");
			const i = pair.indexOf("=");
			const name = pair.slice(0, i).trim();
			const jar = load();
			const exp = attrs.map((a) => a.trim()).find((a) => /^expires=/i.test(a));
			if (exp && Date.parse(exp.slice(8)) < Date.now()) delete jar[name];
			else jar[name] = pair.slice(i + 1);
			localStorage.setItem(KEY, JSON.stringify(jar));
		},
	});
}
