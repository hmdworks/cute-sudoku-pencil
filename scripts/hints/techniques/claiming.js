
function findClaiming(candidates) {
    const units = getSudokuUnits({ box: false });

    const deductions = [];

    for (const unit of units) {
        const seen = getUnitCandidates(unit, candidates);

        for (const [digit, cellIds] of seen) {
            if (cellIds.length < 2) continue;

            const boxNumber = getBoxNumber(cellIds[0]);

            const sameBox = cellIds.every(
                cellId => getBoxNumber(cellId) === boxNumber
            );

            if (!sameBox) continue;

            const boxCells = getBoxCells(boxNumber);
            
            const eliminations = [];

            for (const cellId of boxCells) {
                if (!cellIds.includes(cellId)) {
                    if (candidates[cellId].includes(digit)) {
                        eliminations.push({ cellId, digit })
                    }; 
                };
            };

            if (eliminations.length === 0) continue;

            deductions.push({
                technique: `claiming${{ 2: "Pair", 3: "Triple" }[cellIds.length]}`,
                size: cellIds.length,
                action: "eliminate",
                digit,
                candidates: [digit],
                cellIds,
                eliminations,
                units: [
                    unit,
                    { 
                        id: boxNumber + 18,
                        type: "box",
                        index: boxNumber,
                        cells: boxCells
                    }
                ]
            });
        }
    }

    return deductions;
}

