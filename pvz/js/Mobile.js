// Cảm ứng: khoá vuốt/zoom và kéo thả cây (xẻng) theo ngón tay. Chạm chọn rồi chạm đặt vẫn dùng được.
(function () {
	// Những bảng này có danh sách cuộn nên vẫn cho vuốt
	const scrollable = "#dRiddleSmallContainer, #dMiniSmallContainer, #dHandBook, #dHandBookPZ, #dSpeedContainer, #dSurfaceBack";
	const block = (e) => e.preventDefault();
	document.addEventListener("touchmove", (e) => { if (!e.target.closest(scrollable)) e.preventDefault(); }, { passive: false });
	["gesturestart", "dblclick", "contextmenu", "selectstart", "dragstart"].forEach((t) => document.addEventListener(t, block));

	// Không còn nút PLAY nên bật tiếng ở lần chạm đầu tiên
	document.addEventListener("pointerdown", () => audioContext.resume());

	let drag = null;
	let swallowUntil = 0;

	document.addEventListener("pointerdown", (e) => {
		if (e.pointerType === "mouse" || drag || oS.Chose) return;
		const selecting = $("dSelectCard");
		if (!document.body.onmousedown || (selecting && selecting.checkVisibility({ visibilityProperty: true }))) return;
		let card = e.target;
		while (card && card.parentNode && card.parentNode.id !== "dCardList") card = card.parentNode;
		const shovel = e.target.id === "imgShovel";
		if (!shovel && !(card && card.parentNode)) return;
		drag = { id: e.pointerId, x: e.clientX, y: e.clientY, card, shovel, moving: false };
	});

	document.addEventListener("pointermove", (e) => {
		if (!drag || e.pointerId !== drag.id) return;
		if (!drag.moving) {
			if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 12) return;
			drag.moving = true;
			if (drag.shovel) ChoseShovel(e);
			else if (drag.card.onclick) drag.card.onclick.call(drag.card, e);
		}
		if (oS.Chose) GroundOnmousemove(e);
	});

	const end = (e, drop) => {
		if (!drag || e.pointerId !== drag.id) return;
		const moved = drag.moving;
		drag = null;
		if (!moved) return;
		swallowUntil = Date.now() + 350;
		if (drop && oS.Chose) GroundOnmousedown(e);
		// Thả chỗ không trồng được thì trả thẻ về
		if (oS.Chose === 1) CancelPlant();
		else if (oS.Chose === -1) CancelShovel();
	};
	document.addEventListener("pointerup", (e) => end(e, true));
	document.addEventListener("pointercancel", (e) => end(e, false));

	// Chặn cú click/mousedown giả mà trình duyệt bắn ra sau khi kéo
	["mousedown", "click"].forEach((t) =>
		document.addEventListener(t, (e) => { if (Date.now() < swallowUntil) { e.stopPropagation(); e.preventDefault(); } }, true)
	);
})();
