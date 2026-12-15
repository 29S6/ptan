/* Touch/pen drag-to-plant: press a seed packet (or the shovel), drag onto the lawn, release to plant.
   Tap-to-select then tap-to-place still works. */
(function () {
	let drag = null, swallowUntil = 0;
	document.addEventListener("pointerdown", (e) => {
		if (e.pointerType === "mouse" || drag || oS.Chose) return;
		const sel = document.getElementById("dSelectCard");
		if (!document.body.onmousedown || (sel && sel.checkVisibility && sel.checkVisibility({ visibilityProperty: true }))) return;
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
	function end(e, drop) {
		if (!drag || e.pointerId !== drag.id) return;
		const moved = drag.moving;
		drag = null;
		if (!moved) return;
		swallowUntil = Date.now() + 350;
		if (drop && oS.Chose) GroundOnmousedown(e);
		if (oS.Chose === 1) CancelPlant(); else if (oS.Chose === -1) CancelShovel(); // dropped somewhere invalid: return the card
	}
	document.addEventListener("pointerup", (e) => end(e, true));
	document.addEventListener("pointercancel", (e) => end(e, false));
	["mousedown", "click"].forEach((t) => document.addEventListener(t, (e) => { if (Date.now() < swallowUntil) { e.stopPropagation(); e.preventDefault(); } }, true));
})();
