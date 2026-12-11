
function getHiddenTuplesForUnit(unit, candidates, size) {
    const seen = getUnitCandidates(unit, candidates);

    const availableDigits = [...seen.keys()]
        .sort((a, b) => a - b);

    const deductions = [];

    const digitGroups = getCombinations(availableDigits, size);

    for (const digitGroup of digitGroups) {

        const tupleCells = new Set(
            digitGroup.flatMap(digit => seen.get(digit))
        );

        if (tupleCells.size !== size) continue;

        if (containsSmallerHiddenTuple(digitGroup, seen)) continue;

        const cellIds = [...tupleCells]
            .sort((a, b) => a - b);

        const tupleDigits = new Set(digitGroup);

        if (containsSmallerNakedTuple(cellIds, candidates, tupleDigits)) continue;

        const eliminations = [];
        
        for (const cellId of cellIds) {
            for (const digit of candidates[cellId]) {
                if (!tupleDigits.has(digit)) {
                    eliminations.push({ cellId, digit });
                }
            }
        }

        if (eliminations.length === 0) continue;

        deductions.push({
            technique: `hidden${{ 2: "Pair", 3: "Triple", 4: "Quad" }[size]}`,
            size,
            action: "eliminate",
            candidates: [...tupleDigits],
            cellIds,
            eliminations,
            tupleCandidatesByCell: Object.fromEntries(
                cellIds.map(cellId => [
                    cellId,
                    candidates[cellId].filter(digit => tupleDigits.has(digit))
                ])
            ),
            units: [
                {
                    id: unit.id,
                    type: unit.type,
                    index: unit.index,
                    cells: unit.cells
                }
            ]
        });
    }

    return deductions;
}


function findHiddenTuples(candidates, size) {
    const units = getSudokuUnits();

    const deductions = new Map();

    for (const unit of units) {
        const unitDeductions = getHiddenTuplesForUnit(unit, candidates, size);

        for (const deduction of unitDeductions) {
            const digits = [...deduction.candidates].sort((a, b) => a - b);
            const cellIds = [...deduction.cellIds].sort((a, b) => a - b);

            const key = `${digits.join(',')}:${cellIds.join(',')}`;

            addOrMergeDeduction(deductions, key, deduction);
        }
    }

    return Array.from(deductions.values());
}
