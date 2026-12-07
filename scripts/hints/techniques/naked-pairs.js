
function getNakedPairsForUnit(unit, candidates) {
    const groups = new Map();

    for (const cellId of unit.cells) {
        const cellCandidates = candidates[cellId];

        if (cellCandidates.length !== 2) continue;

        const pair = [...cellCandidates].sort((a, b) => a - b);
        const key = pair.join(',');

        if (!groups.has(key)) {
            groups.set(key, {
                candidates: pair,
                cellIds: []
            });
        }

        groups.get(key).cellIds.push(cellId);
    }

    const deductions = [];

    for (const group of groups.values()) {
        if (group.cellIds.length !== 2) continue;

        const pairCells = new Set(group.cellIds);

        const eliminations = [];

        for (const cellId of unit.cells) {
            if (pairCells.has(cellId)) continue;

            for (const digit of group.candidates) {
                if (candidates[cellId].includes(digit)) {
                    eliminations.push({ cellId, digit });
                }
            }
        }

        if (eliminations.length === 0) continue;

        deductions.push({
            technique: "nakedPair",
            action: "eliminate",
            candidates: group.candidates,
            cellIds: group.cellIds,
            eliminations,
            units: [
                {
                    type: unit.type,
                    index: unit.index
                }
            ]
        });
    }

    return deductions;
}


function findNakedPairs(candidates) {
    const units = getSudokuUnits();

    const deductions = new Map();

    for (const unit of units) {
        const unitDeductions = getNakedPairsForUnit(unit, candidates);

        for (const deduction of unitDeductions) {
            const digits = [...deduction.candidates].sort((a, b) => a - b);
            const cellIds = [...deduction.cellIds].sort((a, b) => a - b);

            const key = `${digits.join(',')}:${cellIds.join(',')}`;

            addOrMergeDeduction(deductions, key, deduction);
        }
    }

    return Array.from(deductions.values());
}
