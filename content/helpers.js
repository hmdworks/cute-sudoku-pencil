
function makeDraggable(element, { allowButton = false, allowResize = true } = {}) {
    let offsetX = 0;
    let offsetY = 0;

    let startX = 0;
    let startY = 0;

    let startOffsetX = 0;
    let startOffsetY = 0;

    let activePointerId = null;
    let isDragging = false;
    let suppressClick = false;

    element.classList.add("draggable");

    element.addEventListener("pointerdown", event => {
        if (event.button !== 0 || activePointerId !== null) return;

        const button = event.target.closest("button");
        if (button && !(allowButton && button === element)) return;

        if (allowResize) {
            const rect = element.getBoundingClientRect();

            if (
                event.clientX >= rect.right - 24 &&
                event.clientY >= rect.bottom - 24
            ) return;
        }

        activePointerId = event.pointerId;

        startX = event.clientX;
        startY = event.clientY;

        startOffsetX = offsetX;
        startOffsetY = offsetY;

        isDragging = false;
        suppressClick = false;
    });

    document.addEventListener("pointermove", event => {
        if (event.pointerId !== activePointerId) return;

        const dx = event.clientX - startX;
        const dy = event.clientY - startY;

        if (!isDragging && Math.hypot(dx, dy) < 40) return;

        if (!isDragging) {
            isDragging = true;
            element.setPointerCapture(event.pointerId);
            element.classList.add("dragging");
        }

        offsetX = startOffsetX + dx;
        offsetY = startOffsetY + dy;

        element.style.translate = `${offsetX}px ${offsetY}px`;

        const rect = element.getBoundingClientRect();
        const bounds = document.querySelector(".su-app").getBoundingClientRect();

        const boundedLeft = Math.min(
            Math.max(rect.left, bounds.left),
            Math.max(bounds.left, bounds.right - rect.width)
        );

        const boundedTop = Math.min(
            Math.max(rect.top, bounds.top),
            Math.max(bounds.top, bounds.bottom - rect.height)
        );

        offsetX += boundedLeft - rect.left;
        offsetY += boundedTop - rect.top;

        element.style.translate = `${offsetX}px ${offsetY}px`;

        event.preventDefault();
    });

    function stopDragging(event) {
        if (event.pointerId !== activePointerId) return;

        if (event.type === "pointerup" && isDragging) {
            suppressClick = true;
        }

        activePointerId = null;
        isDragging = false;
        element.classList.remove("dragging");
    }

    document.addEventListener("pointerup", stopDragging);
    document.addEventListener("pointercancel", stopDragging);
    element.addEventListener("lostpointercapture", stopDragging);

    element.addEventListener("click", event => {
        if (!suppressClick) return;

        suppressClick = false;
        event.preventDefault();
        event.stopImmediatePropagation();
    }, true);
}
