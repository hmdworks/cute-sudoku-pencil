
function getHiddenSinglesForUnit(unit, candidates) {
    const seen = new Map();

    for (const cellId of unit.cells) {
        for (const digit of candidates[cellId]) {
            if (!seen.has(digit)) {
                seen.set(digit, []);
            }

            seen.get(digit).push(cellId);
        }
    }

    const deductions = [];

    for (const [digit, cellIds] of seen) {
        if (cellIds.length === 1) {
            deductions.push({
                technique: "hiddenSingle",
                action: "place",
                cellId: cellIds[0],
                digit,
                units: [
                    {
                        type: unit.type,
                        index: unit.index
                    }
                ]
            });
        }
    }

    return deductions
}


function findHiddenSingles(candidates) {
    const units = getSudokuUnits();

    const deductions = new Map();

    for (const unit of units) {
        const unitDeductions = getHiddenSinglesForUnit(unit, candidates);

        for (const deduction of unitDeductions) {
            const key = `${deduction.cellId}:${deduction.digit}`;

            if (deductions.has(key)) {
                deductions.get(key).units.push(...deduction.units);
            } else {
                deductions.set(key, deduction);
            }
        }
    }

    return Array.from(deductions.values());
}
