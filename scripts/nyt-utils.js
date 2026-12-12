
const CHANNEL = "cute-sudoku-pencil";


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


function getCachedNYTStore() {
    return nytStore;
}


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
