
function findPointingTuples(candidates) {
    const boxUnits = getSudokuUnits({ row: false, col: false });

    const deductions = [];

    for (const boxUnit of boxUnits) {
        const seen = getUnitCandidates(boxUnit, candidates);

        const boxCells = new Set(boxUnit.cells);

        for (const [digit, cellIds] of seen) {
            if (cellIds.length < 2) continue;
            
            const row = Math.floor(cellIds[0] / 9);
            const col = cellIds[0] % 9;

            const sameRow = cellIds.every(
                cellId => Math.floor(cellId / 9) === row
            );  

            const sameColumn = cellIds.every(
                cellId => cellId % 9 === col
            );
            
            if (sameRow) {
                const rowCells = getRowCells(row);

                const eliminations = [];

                for (const cellId of rowCells) {
                    if (!boxCells.has(cellId)) {
                        if (candidates[cellId].includes(digit)) {
                            eliminations.push({ cellId, digit })
                        };
                    }
                };

                if (eliminations.length === 0) continue;

                deductions.push({
                    technique: `pointing${{ 2: "Pair",  3: "Triple" }[cellIds.length]}`,
                    size: cellIds.length,
                    action: "eliminate",
                    digit,
                    candidates: [digit],
                    cellIds,
                    eliminations,
                    units: [
                        boxUnit,
                        {id: row, type: "row", index: row, cells: rowCells}
                    ]
                });
            }

            if (sameColumn) {
                const colCells = getColumnCells(col);

                const eliminations = [];

                for (const cellId of colCells) {
                    if (!boxCells.has(cellId)) {
                        if (candidates[cellId].includes(digit)) {
                            eliminations.push({ cellId, digit })
                        };
                    }
                };

                if (eliminations.length === 0) continue;

                deductions.push({
                    technique: `pointing${{ 2: "Pair",  3: "Triple" }[cellIds.length]}`,
                    size: cellIds.length,
                    action: "eliminate",
                    digit,
                    candidates: [digit],
                    cellIds,
                    eliminations,
                    units: [
                        boxUnit,
                        {id: col + 9, type: "column", index: col, cells: colCells}
                    ]
                });                
            }
        }
    }

    return deductions;
}
