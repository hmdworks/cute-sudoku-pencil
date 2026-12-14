
function makeDraggable(element) {
    let offsetX = 0;
    let offsetY = 0;

    let startX = 0;
    let startY = 0;

    let startOffsetX = 0;
    let startOffsetY = 0;

    let activePointerId = null;

    element.classList.add("draggable");

    element.addEventListener("pointerdown", event => {
        if (event.button !== 0 || activePointerId !== null) return;

        if (event.target.closest("button")) return;

        const rect = element.getBoundingClientRect();
        const resizeHandleSize = 24;

        if (
            event.clientX >= rect.right - resizeHandleSize &&
            event.clientY >= rect.bottom - resizeHandleSize
        ) {
            return;
        }

        activePointerId = event.pointerId;

        startX = event.clientX;
        startY = event.clientY;

        startOffsetX = offsetX;
        startOffsetY = offsetY;

        element.setPointerCapture(event.pointerId);
        element.classList.add("dragging");

        event.preventDefault();
    });

    element.addEventListener("pointermove", event => {
        if (event.pointerId !== activePointerId) return;

        offsetX = startOffsetX + event.clientX - startX;
        offsetY = startOffsetY + event.clientY - startY;

        element.style.translate = `${offsetX}px ${offsetY}px`;
    });

    function stopDragging(event) {
        if (event.pointerId !== activePointerId) return;

        activePointerId = null;
        element.classList.remove("dragging");
    }

    element.addEventListener("pointerup", stopDragging);
    element.addEventListener("pointercancel", stopDragging);
    element.addEventListener("lostpointercapture", stopDragging);
}
