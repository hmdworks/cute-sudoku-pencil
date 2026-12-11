
function getNakedTuplesForUnit(unit, candidates, size) {
    const deductions = [];

    const eligibleCells = unit.cells.filter(cellId =>
        candidates[cellId].length >= 2 &&
        candidates[cellId].length <= size
    );

    const cellGroups = getCombinations(eligibleCells, size);

    for (const cellIds of cellGroups) {

        const tupleDigits = new Set(
            cellIds.flatMap(cellId => candidates[cellId])
        );

        if (tupleDigits.size !== size) continue;

        if (containsSmallerNakedTuple(cellIds, candidates, tupleDigits)) continue;

        const tupleCells = new Set(cellIds);

        const eliminations = unit.cells.flatMap(cellId =>
            tupleCells.has(cellId)
                ? []
                : candidates[cellId]
                    .filter(digit => tupleDigits.has(digit))
                    .map(digit => ({ cellId, digit }))
        );

        if (eliminations.length === 0) continue;

        deductions.push({
            technique: `naked${{ 2: "Pair", 3: "Triple", 4: "Quad" }[size]}`,
            size,
            action: "eliminate",
            candidates: [...tupleDigits].sort((a, b) => a - b),
            cellIds,
            eliminations,
            tupleCandidatesByCell: Object.fromEntries(
                cellIds.map(cellId => [
                    cellId,
                    [...candidates[cellId]]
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


function findNakedTuples(candidates, size) {
    const units = getSudokuUnits();

    const deductions = new Map();

    for (const unit of units) {
        const unitDeductions = getNakedTuplesForUnit(unit, candidates, size);

        for (const deduction of unitDeductions) {
            const digits = [...deduction.candidates].sort((a, b) => a - b);
            const cellIds = [...deduction.cellIds].sort((a, b) => a - b);

            const key = `${digits.join(',')}:${cellIds.join(',')}`;

            addOrMergeDeduction(deductions, key, deduction);
        }
    }

    return Array.from(deductions.values());
}
