
document.addEventListener("click", event => {
    if (!event.target.matches("button.su-keyboard__undo")) return;

    const store = getCachedNYTStore();

    if (!store) return;

    const state = store.getState();
    const difficulty = state.game.activeKey;
    const history = state.game.byKey[difficulty].history;
    const lastEntry = history.at(-1);

    if (!lastEntry?.groupId) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    store.dispatch(
        undoCandidateOperation(lastEntry.groupId)
    );

}, true);


function undoCandidateOperation(groupId) {
    return (dispatch, getState) => {
        const state = getState();
        const difficulty = state.game.activeKey;
        const history = state.game.byKey[difficulty].history;

        const entries = [];

        for (let i = history.length - 1; i >= 0; i--) {
            const entry = history[i];

            if (entry.groupId !== groupId) break;
            if (entry.type !== "cell") break;

            entries.push(entry);
        }

        if (entries.length === 0) return;

        for (const entry of entries) {
            dispatch({
                type: "game/removeFromHistory"
            });

            dispatch({
                type: "game/restoreCellState",
                payload: entry
            });
        }
    }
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

    if (!manualCandidates || typeof manualCandidates !== "object") {
        return [];
    }

    const invalidCandidates = [];
    
    for (const [cellId, candidates] of Object.entries(manualCandidates)) {
        if (!candidates || typeof candidates !== "object") continue;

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


function dispatchGameAction(store, actionName, payload) {
    return store.dispatch({
        type: `game/${actionName}`,
        payload
    });
}


async function updateCandidates(mode) {
    if (mode === "check") {
        return await highlightInvalidCandidates();
    }

    const store = await getNYTStore();

    let puzzle = store.getState().game.byKey[
        store.getState().game.activeKey
    ];

    if (!puzzle) {
        throw new Error("Could not find the active Sudoku puzzle.");
    }

    if (puzzle.autoCandidateMode) {
        throw new Error("Please disable Auto Candidate Mode first.");
    }

    clearInvalidCandidateHighlights();

    const updates = await getCandidateUpdates(mode);

    const groupId = crypto.randomUUID();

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
            groupId,
            value: {
                cell,
                manualCandidates: oldManual,
                autoCandidates: oldAuto
            }
        };

        dispatchGameAction(store, "pushToHistory", snapshot);

        dispatchGameAction(store, "restoreCellState", {
            type: "cell",
            value: {
                cell,
                manualCandidates: nextManual,
                autoCandidates: oldAuto
            }
        });
    }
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
        message.type !== "updateCandidates"
    ) {
        return;
    }

    try {
        const mode = message.payload?.mode;

        if (!["generate", "clear", "check", "remove"].includes(mode)) {
            throw new Error("Unknown candidate update mode.");
        }

        const result = await updateCandidates(message.payload.mode);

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
