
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


window.addEventListener("message", (event) => {
    if (event.source !== window) return;
    if (event.data?.source !== "cute-sudoku-pencil") return;
    if (event.data?.type !== "hintsResult") return;

    const hint = event.data?.hint;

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


const celebrationSoundUrl = chrome.runtime.getURL("sounds/yay.mp3");

window.postMessage({
    source: "cute-sudoku-pencil",
    type: "setCelebrationSound",
    url: celebrationSoundUrl
}, "*");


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


function sendCandidateUpdates(mode) {
    return new Promise((resolve, reject) => {
        const requestId = crypto.randomUUID();

        const timeout = setTimeout(() => {
            window.removeEventListener("message", handleResponse);
            reject(new Error("Timed out waiting for NYT Redux."));
        }, 10000);

        function handleResponse(event) {
            if (event.source !== window || event.origin !== location.origin) {
                return;
            }

            const message = event.data;

            if (
                !message ||
                message.channel !== "cute-sudoku-pencil" ||
                message.direction !== "response" ||
                message.requestId !== requestId
            ) {
                return;
            }

            clearTimeout(timeout);
            window.removeEventListener("message", handleResponse);

            if (!message.success) {
                reject(new Error(message.error || "Candidate update failed."));
                return;
            }

            resolve(message.result);
        }

        window.addEventListener("message", handleResponse);

        window.postMessage({
            channel: "cute-sudoku-pencil",
            direction: "request",
            type: "updateCandidates",
            requestId,
            payload: { mode }
        }, location.origin);
    });
}


async function generateCandidates() {
    await sendCandidateUpdates('generate');
}

async function clearAllCandidates() {
    await sendCandidateUpdates('clear');
}

async function checkInvalidCandidates() {
    await sendCandidateUpdates('check');
}

async function removeInvalidCandidates() {
    await sendCandidateUpdates('remove');
}


async function updateCandidateButtons() {
    if (currentPuzzleSolved === null) return;

    let btn = document.getElementById('cute-candidate-btn');
    let checkBtn = document.getElementById('cute-check-candidate-btn');
    let removeBtn = document.getElementById('cute-remove-candidate-btn');
    let clearBtn = document.getElementById('cute-clear-candidate-btn');
    let hintBtn = document.getElementById('cute-hint-btn');
    let clearHintbtn = document.getElementById('cute-clear-hint-btn');

    if (!btn) {
        const buttons = [
            {
                id: 'cute-candidate-btn',
                text: '✨ Generate and fill candidates',
                action: generateCandidates,
                margin: '25px'
            },
            {
                id: 'cute-check-candidate-btn',
                text: '❌ Check invalid candidates',
                action: checkInvalidCandidates,
                margin: '12px'
            },
            {
                id: 'cute-remove-candidate-btn',
                text: '🧹 Remove invalid candidates',
                action: removeInvalidCandidates,
                margin: '12px'
            },
            {
                id: 'cute-clear-candidate-btn',
                text: '🫧 Clear all candidates',
                action: clearAllCandidates,
                margin: '12px'
            },
            {
                id: 'cute-hint-btn',
                text: '💭 Get hint',
                action: requestHints,
                margin: '25px'
            },
            {
                id: 'cute-clear-hint-btn',
                text: '🧼 Clear hint',
                action: clearHintHighlight,
                margin: '25px'
            }
        ];

        const elements = buttons.map(({ id, text, action, margin }) => {
            const button = document.createElement('button');

            button.id = id;
            button.textContent = text;
            button.style.marginTop = margin;
            button.style.marginLeft = '0px';
            button.onclick = action;

            return button;
        });

        const autoCandidateCheckbox = [...document.querySelectorAll('label')]
            .find(el => el.textContent.includes('Auto Candidate Mode'));

        if (autoCandidateCheckbox?.parentElement) {
            autoCandidateCheckbox.parentElement.append(...elements);
        } else {
            const board = document.querySelector('[role="gridcell"]')?.parentElement;
            (board || document.body).append(...elements);
        }

        [btn, checkBtn, removeBtn, clearBtn, hintBtn, clearHintbtn] = elements;
    }

    [btn, checkBtn, removeBtn, clearBtn, hintBtn, clearHintbtn].forEach(button => {
        button.classList.toggle('csp-hidden', currentPuzzleSolved);
    });
}
