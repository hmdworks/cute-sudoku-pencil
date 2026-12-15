
window.addEventListener("message", (event) => {
    if (event.source !== window) return;
    if (event.data?.source !== "cute-sudoku-pencil") return;
    if (event.data?.type !== "hintsResult") return;

    const hint = event.data?.hint;

    setHintButtonState(Boolean(hint));

    if (!hint) return;

    if (hint.technique === "nakedSingle") {
        selectHintCell(hint.cellId);
        return;
    }

    if (hint.action === "place") {
        highlightHintUnit(hint.units[0].cells);
        return;
    }

    const highlightedCells = [
        ...new Set(hint.units.flatMap(unit => unit.cells))
    ];

    highlightHintUnit(highlightedCells);
});


function requestHints() {
    window.postMessage({
        source: "cute-sudoku-pencil",
        type: "getHints"
    }, window.location.origin);
}


function selectHintCell(cellId) {
    clearHintHighlight();

        const hintCell = document.querySelector(
            `[role="gridcell"][data-cell="${cellId}"]`
        )
        hintCell.click();
    }


function highlightHintUnit(cellIds) {
    clearHintHighlight();

    const relevantCells = new Set(cellIds);

    document.querySelectorAll('[role="gridcell"]').forEach(cell => {
        const cellId = Number(cell.dataset.cell);

        if (!relevantCells.has(cellId)) {
            cell.setAttribute("data-csp-hint-dim", true);
        }
    });
}


function clearHintHighlight() {
    document.querySelectorAll("[data-csp-hint-dim]")
        .forEach(cell => cell.removeAttribute("data-csp-hint-dim"));
}

function setHintButtonState(active) {
    const button = document.getElementById('cute-hint-btn');

    if (!button) return;

    button.classList.toggle('hint-active', active);

    const label = active ? 'Clear hint' : 'Get hint';

    button.setAttribute('aria-label', label);
    button.title = label;
}
