
let currentPuzzleSolved = null;


window.addEventListener("message", async event => {
    if (
        event.source !== window ||
        event.origin !== location.origin ||
        event.data?.source !== "cute-sudoku-pencil"
    ) return;

    const { type, puzzleId, deductionIds } = event.data;

    if (!Number.isInteger(puzzleId)) return;

    if (
        type === "saveShownDeductions" &&
        !Array.isArray(deductionIds)
    ) return;

    if (![
        "resetShownDeductions",
        "saveShownDeductions",
        "loadShownDeductions"
    ].includes(type)) return;

    const { shownDeductionsByPuzzle = {} } =
        await chrome.storage.local.get("shownDeductionsByPuzzle");

    if (type === "loadShownDeductions") {
        window.postMessage({
            source: "cute-sudoku-pencil",
            type: "shownDeductionsLoaded",
            puzzleId,
            deductionIds: shownDeductionsByPuzzle[puzzleId] ?? []
        }, location.origin);

        return;
    }

    if (type === "resetShownDeductions") {
        delete shownDeductionsByPuzzle[puzzleId];
    }

    if (type === "saveShownDeductions") {
        shownDeductionsByPuzzle[puzzleId] = deductionIds;
    }

    await chrome.storage.local.set({ shownDeductionsByPuzzle });
});


window.addEventListener("message", event => {
    if (
        event.source !== window ||
        event.origin !== location.origin ||
        event.data?.source !== "cute-sudoku-pencil" ||
        event.data?.type !== "puzzleStatus"
    ) return;

    currentPuzzleSolved = event.data.solved;
    updateCandidateButtons();
});


window.addEventListener("message", event => {
    if (
        event.source !== window ||
        event.origin !== location.origin ||
        event.data?.source !== "cute-sudoku-pencil" ||
        event.data?.type !== "saveCompletedPuzzle"
    ) {
        return;
    }

    saveCompletedPuzzle(event.data.record, event.data.puzzleId);
});


async function saveCompletedPuzzle(record, puzzleId) {
    const result = await chrome.storage.local.get({
        completedPuzzles: {}
    });

    const puzzles = result.completedPuzzles;

    if (!puzzles[puzzleId]) {
        puzzles[puzzleId] = record;
    }

    await chrome.storage.local.set({
        completedPuzzles: puzzles
    });
}
