
async function getHint() {
    const candidates = await getValidCandidatesForGrid();
    const manualCandidates = await getManualCandidates();

    return buildHint(candidates, manualCandidates);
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

    const revealedPuzzles = new Set();

    const originalDispatch = store.dispatch;

    function sendPuzzleStatus(solved) {
        window.postMessage({
            source: "cute-sudoku-pencil",
            type: "puzzleStatus",
            solved,
        }, location.origin);
    }

    store.dispatch = function (action) {
        if (action.type === "game/revealPuzzle") {
            const state = store.getState();
            const difficulty = state.game.activeKey;
            const puzzleInfo = state.puzzles.byKey[difficulty];

            if (puzzleInfo) {
                const puzzleId = puzzleInfo.puzzle_id;
                revealedPuzzles.add(puzzleId);
            }
        }

        return originalDispatch.call(this, action);
    };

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
            setTimeout(() => {
                const finalState = store.getState();
                const finalPuzzle = finalState.game.byKey[difficulty];
                const puzzleInfo = finalState.puzzles.byKey[difficulty];
                const puzzleId = puzzleInfo.puzzle_id;
                const revealed = revealedPuzzles.has(puzzleId);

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

            sendPuzzleStatus(true);
        };
        
        previousSolved = isSolved;
    });
})();
