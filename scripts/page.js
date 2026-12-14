
async function getActivePuzzleId() {
    const state = (await getNYTStore()).getState();
    const difficulty = state.game.activeKey;

    return state.puzzles?.byKey?.[difficulty]?.puzzle_id;
}


async function initializeShownDeductions() {
    const puzzleId = await getActivePuzzleId();

    if (!Number.isInteger(puzzleId)) return;

    shownDeductionIds = new Set(
        await loadShownDeductions(puzzleId)
    );
}

const shownDeductionsReady = initializeShownDeductions();


document.addEventListener("click", async event => {
    if (!event.target.matches('[data-testid="reset-puzzle"]')) return;

    await shownDeductionsReady;

    const puzzleId = await getActivePuzzleId();

    if (!Number.isInteger(puzzleId)) return;

    shownDeductionIds.clear();

    window.postMessage({
        source: "cute-sudoku-pencil",
        type: "resetShownDeductions",
        puzzleId
    }, location.origin);
});


function saveShownDeductions(puzzleId) {
    window.postMessage({
        source: "cute-sudoku-pencil",
        type: "saveShownDeductions",
        puzzleId,
        deductionIds: [...shownDeductionIds]
    }, location.origin);
}


function loadShownDeductions(puzzleId) {
    return new Promise(resolve => {
        function handleMessage(event) {
            if (
                event.source !== window ||
                event.origin !== location.origin ||
                event.data?.source !== "cute-sudoku-pencil" ||
                event.data?.type !== "shownDeductionsLoaded" ||
                event.data?.puzzleId !== puzzleId
            ) return;

            window.removeEventListener("message", handleMessage);
            resolve(event.data.deductionIds ?? []);
        }

        window.addEventListener("message", handleMessage);

        window.postMessage({
            source: "cute-sudoku-pencil",
            type: "loadShownDeductions",
            puzzleId
        }, location.origin);
    });
}


async function getHint() {
    await shownDeductionsReady;

    const validCandidates = await getValidCandidatesForGrid();
    const manualCandidates = await getManualCandidates();

    const workingCandidates = buildWorkingCandidates(
        validCandidates,
        manualCandidates
    );

    const hint = buildHint(workingCandidates, manualCandidates);

    const wasRecorded = recordShownDeduction(hint);

    if (wasRecorded) {
        const puzzleId = await getActivePuzzleId();

        if (puzzleId) {
            saveShownDeductions(puzzleId);
        }
    }

    return hint;
}


window.addEventListener("message", async (event) => {
    if (event.source !== window) return;
    if (event.data?.source !== "cute-sudoku-pencil") return;
    if (event.data?.type !== "getHints") return;

    const hint = await getHint();

    window.postMessage({
        source: "cute-sudoku-pencil",
        type: "hintsResult",
        hint,
        explanation: hint ? getHintExplanation(hint) : null
    }, window.location.origin);
});


(function playCelebrationSound() {
    const originalPlay = HTMLMediaElement.prototype.play;

    let celebrationSound = null;

    window.addEventListener("message", (event) => {
        if (
            event.source !== window ||
            event.data?.source !== "cute-sudoku-pencil" ||
            event.data?.type !== "setCelebrationSound"
        ) {
            return;
        }

        celebrationSound = new Audio(event.data.url);
    });

    HTMLMediaElement.prototype.play = function () {
        if ((this.currentSrc || this.src).includes("San_Jose_Strut.mp3")) {

            if (!celebrationSound) {
                console.warn("Celebration sound hasn't loaded yet.");
                return Promise.resolve();
            }

            setTimeout(() => {
                celebrationSound.currentTime = 0;
                celebrationSound.play();
            }, 700);

            return Promise.resolve();
        }

        return originalPlay.apply(this, arguments);
    };
})();


(async function detectCompletedPuzzle() {
    const store = await getNYTStore();

    function sendPuzzleStatus(solved) {
        window.postMessage({
            source: "cute-sudoku-pencil",
            type: "puzzleStatus",
            solved,
        }, location.origin);
    }

    const initialState = store.getState();
    const difficulty = initialState.game.activeKey;

    let previousSolved = Boolean(
        initialState.game.byKey[difficulty]?.solved
    );

    sendPuzzleStatus(previousSolved);

    store.subscribe(() => {
        const state = store.getState();
        const current = state.game.byKey[difficulty];
        const isSolved = Boolean(current?.solved);

        if (isSolved !== previousSolved) {
            sendPuzzleStatus(isSolved);
        }

        if (!previousSolved && isSolved) {
            const revealed = current.completedByReveal === true;

            setTimeout(() => {
                const finalState = store.getState();
                const finalPuzzle = finalState.game.byKey[difficulty];
                const puzzleInfo = finalState.puzzles.byKey[difficulty];
                const puzzleId = puzzleInfo.puzzle_id;

                const record = {
                    date: finalPuzzle.id,
                    difficulty,
                    elapsedTime: finalState.game.timers[difficulty].elapsedTime,
                    completedAt: new Date().toISOString(),
                    revealed: revealed,
                };

                window.postMessage({
                    source: "cute-sudoku-pencil",
                    type: "saveCompletedPuzzle",
                    record,
                    puzzleId,
                }, location.origin);

            }, 200);
        };
        
        previousSolved = isSolved;
    });
})();
