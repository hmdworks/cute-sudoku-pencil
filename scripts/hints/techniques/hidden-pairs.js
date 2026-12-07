
function getHiddenPairsForUnit(unit, candidates) {
    const seen = getUnitCandidates(unit, candidates);

    const groups = new Map();

    for (const [digit, cellIds] of seen) {
        const sortedCellIds = [...cellIds].sort((a, b) => a - b);
        const key = sortedCellIds.join(',');

        if (!groups.has(key)) {
            groups.set(key, {
                candidates: [],
                cellIds: sortedCellIds
            });
        }

        groups.get(key).candidates.push(digit);
    }

    const deductions = [];

    for (const group of groups.values()) {
        if (
            group.candidates.length !== 2 ||
            group.cellIds.length !== 2
        ) {
            continue;
        }

        const pairDigits = new Set(group.candidates);

        const eliminations = [];

        for (const cellId of group.cellIds) {
            for (const digit of candidates[cellId]) {
                if (!pairDigits.has(digit)) {
                    eliminations.push({
                        cellId,
                        digit
                    });
                }
            }
        }

        if (eliminations.length === 0) {
            continue;
        }

        deductions.push({
            technique: "hiddenPair",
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


function findHiddenPairs(candidates) {
    const units = getSudokuUnits();

    const deductions = new Map();

    for (const unit of units) {
        const unitDeductions = getHiddenPairsForUnit(unit, candidates);

        for (const deduction of unitDeductions) {
            const digits = [...deduction.candidates].sort((a, b) => a - b);
            const cellIds = [...deduction.cellIds].sort((a, b) => a - b);

            const key = `${digits.join(',')}:${cellIds.join(',')}`;

            addOrMergeDeduction(deductions, key, deduction);
        }
    }

    return Array.from(deductions.values());
}
