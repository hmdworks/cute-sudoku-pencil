
function findSudokuBoard() {
    return new Promise((resolve) => {
        const checkBoard = () => {
            const cells = document.querySelectorAll(
                '[role="gridcell"]'
            );

            if (cells.length === 81) {
                observer.disconnect();
                resolve(true);
            }
        };

        const observer = new MutationObserver(checkBoard);

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true
        });

        checkBoard();
    });
}


let nytStore = null;

async function getNYTStore() {
    if (nytStore) return nytStore;

    await findSudokuBoard();

    const cells = document.querySelectorAll('[role="gridcell"]');

    for (const element of cells) {
        const fiberKey = Object.keys(element).find(
            key => key.startsWith("__reactFiber$")
        );

        if (!fiberKey) continue;

        let fiber = element[fiberKey];

        for (let i = 0; fiber && i < 60; i++, fiber = fiber.return) {
            const store = fiber.memoizedProps?.value?.store;

            if (store?.getState && store?.dispatch) {
                nytStore = store;
                return nytStore;
            }
        }
    }

    throw new Error("Could not find the NYT Redux store.");
}


async function getGrid() {
    const store = await getNYTStore();
    const state = store.getState();
    const difficulty = state.game.activeKey;

    const cells = state.game.byKey[difficulty].cells;

    return Object.values(cells)
        .sort((a, b) => a.id - b.id)
        .map(cell => cell.value ?? 0);
}


async function getValidCandidatesForGrid() {
    const grid = await getGrid();

    const candidates = [];

    for (let cellId = 0; cellId < 81; cellId++) {

        if (!isEmpty(grid, cellId)) {
            candidates.push([]);
            continue;
        }

        candidates.push(getCandidates(grid, cellId));
    }

    return candidates;
}


async function getManualCandidates() {
    const store = await getNYTStore();
    const state = store.getState();
    const difficulty = state.game.activeKey;

    return state.game.byKey[difficulty].manualCandidates;
}


async function findInvalidCandidates() {
    const manualCandidates = await getManualCandidates();
    const validCandidates = await getValidCandidatesForGrid();

    const invalidCandidates = [];
    
    for (const [cellId, candidates] of Object.entries(manualCandidates)) {

        const invalid = Object.entries(candidates)
        .filter(([digit, selected]) => {
            const isValid = validCandidates[Number(cellId)].includes(Number(digit));

            return selected && !isValid;
        })
        .map(([digit]) => Number(digit));

        if (invalid.length > 0) {
            invalidCandidates.push({
                cellId: Number(cellId),
                candidates: invalid
            });
        }
    }

    return invalidCandidates;
}


async function getCandidateUpdates(mode) {
    const updates = [];

    if (mode === "remove") {
        const invalidCandidates = await findInvalidCandidates();

        return invalidCandidates.map(({ cellId, candidates }) => ({
            cellId,
            candidates: candidates.map(digit => ({
                digit,
                selected: false
            }))
        }));
    }

    const grid = await getGrid();

    for (let cellId = 0; cellId < 81; cellId++) {
        if (!isEmpty(grid, cellId)) continue;

        const validCandidates = getCandidates(grid, cellId);
        const candidates = [];

        for (let digit = 1; digit <= 9; digit++) {
            candidates.push({
                digit,
                selected: mode === "generate"
                    && validCandidates.includes(digit)
            });
        }

        updates.push({
            cellId,
            candidates
        });
    }

    return updates;
}


function clearInvalidCandidateHighlights() {
    document.querySelectorAll('.csp-invalid-candidate')
        .forEach(candidate => {
            candidate.classList.remove('csp-invalid-candidate');
        });
}


async function highlightInvalidCandidates() {
    const invalidCandidates = await findInvalidCandidates();

    clearInvalidCandidateHighlights();

    const cells = [
        ...document.querySelectorAll('[role="gridcell"][data-cell]')
    ];

    const candidateElements = [
        ...document.querySelectorAll(
            'svg.su-candidate[data-candidate]'
        )
    ];

    for (const { cellId, candidates } of invalidCandidates) {
        const cell = cells.find(
            element => Number(element.dataset.cell) === cellId
        );

        if (!cell) continue;

        const cellRect = cell.getBoundingClientRect();

        for (const digit of candidates) {
            for (const candidate of candidateElements) {
                if (Number(candidate.dataset.candidate) !== digit) {
                    continue;
                }

                const candidateRect = candidate.getBoundingClientRect();

                const centerX = candidateRect.left + candidateRect.width / 2;
                const centerY = candidateRect.top + candidateRect.height / 2;

                const isInsideCell =
                    centerX >= cellRect.left &&
                    centerX <= cellRect.right &&
                    centerY >= cellRect.top &&
                    centerY <= cellRect.bottom;

                if (isInsideCell) {
                    candidate.classList.add('csp-invalid-candidate');
                }
            }
        }
    }
}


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


(async function updateCandidates() {
    const CHANNEL = "cute-sudoku-pencil";
 
    let cachedWebpackRequire = null;
    let nextProbeChunkId = 900000000;

    function getWebpackRequire() {
        if (cachedWebpackRequire) {
            return cachedWebpackRequire;
        }

        const chunkArray = window.webpackChunk_xwords_phoenix;

        if (!chunkArray || typeof chunkArray.push !== "function") {
            throw new Error("NYT Webpack chunk array not found.");
        }

        let webpackRequire;

        const probeId = ++nextProbeChunkId;

        chunkArray.push([
            [probeId],
            {},
            (requireFunction) => {
                webpackRequire = requireFunction;
            }
        ]);

        if (typeof webpackRequire !== "function") {
            throw new Error(
                "Webpack callback did not run. The chunk runtime may have changed."
            );
        }

        cachedWebpackRequire = webpackRequire;

        return cachedWebpackRequire;
    }

    async function pushUpdates(mode) {
        const store = await getNYTStore();
        const webpackRequire = getWebpackRequire();

        const slice = webpackRequire(4755).ZP;
        const actions = slice.actions;

        if (
            !actions.pushToHistory ||
            !actions.restoreCellState
        ) {
            throw new Error("Required NYT Redux actions were not found.");
        }

        let puzzle = store.getState().game.byKey[
            store.getState().game.activeKey
        ];

        if (!puzzle) {
            throw new Error("Could not find the active Sudoku puzzle.");
        }

        if (puzzle.autoCandidateMode) {
            throw new Error("Please disable Auto Candidate Mode first.");
        }

        if (mode === "check") {
            return await highlightInvalidCandidates();
        }

        clearInvalidCandidateHighlights();

        const updates = await getCandidateUpdates(mode);

        for (const update of updates) {
            const { cellId, candidates } = update;

            if (
                !Number.isInteger(cellId) ||
                cellId < 0 ||
                cellId >= 81
            ) {
                continue;
            }

            const root = store.getState();
            const activeKey = root.game.activeKey;
            puzzle = root.game.byKey[activeKey];

            const cell = puzzle.cells[cellId];

            if (!cell || cell.value != null) continue;

            const oldManual = puzzle.manualCandidates[cellId];
            const oldAuto = puzzle.autoCandidates[cellId];

            const nextManual = { ...(oldManual || {}) };

            let changed = false;

            for (const candidate of candidates) {
                const { digit, selected } = candidate;

                if (
                    !Number.isInteger(digit) ||
                    digit < 1 ||
                    digit > 9 ||
                    typeof selected !== "boolean"
                ) {
                    continue;
                }

                const currentlySelected = oldManual?.[digit] === true;

                if (currentlySelected === selected) continue;

                nextManual[digit] = selected;
                changed = true;
            }

            if (!changed) continue;

            const snapshot = {
                type: "cell",
                value: {
                    cell,
                    manualCandidates: oldManual,
                    autoCandidates: oldAuto
                }
            };

            store.dispatch(actions.pushToHistory(snapshot));

            store.dispatch(actions.restoreCellState({
                type: "cell",
                value: {
                    cell,
                    manualCandidates: nextManual,
                    autoCandidates: oldAuto
                }
            }));
        }

        return {
            success: true,
        };
    }

    window.addEventListener("message", async event => {
        if (event.source !== window || event.origin !== location.origin) {
            return;
        }

        const message = event.data;

        if (
            !message ||
            message.channel !== CHANNEL ||
            message.direction !== "request" ||
            message.type !== "pushUpdates"
        ) {
            return;
        }

        try {
            const mode = message.payload?.mode;

            if (!["generate", "clear", "check", "remove"].includes(mode)) {
                throw new Error("Unknown candidate update mode.");
            }

            const result = await pushUpdates(message.payload.mode);

            window.postMessage({
                channel: CHANNEL,
                direction: "response",
                requestId: message.requestId,
                success: true,
                result
            }, location.origin);

        } catch (error) {
            window.postMessage({
                channel: CHANNEL,
                direction: "response",
                requestId: message.requestId,
                success: false,
                error: error.message
            }, location.origin);
        }
    });
})();
