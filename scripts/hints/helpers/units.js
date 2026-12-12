
function getRowCells(rowNumber) {
    const rowCells = [];

    for (let i = 0; i < 9; i++) {
        rowCells.push(rowNumber * 9 + i);
    }

    return rowCells;
}

function getColumnCells(colNumber) {
    const colCells = [];

    for (let i = 0; i < 9; i++) {
        colCells.push(i * 9 + colNumber);
    }

    return colCells;
}

function getBoxCells(boxNumber) {
    const boxCells = [];

    const boxRow = Math.floor(boxNumber / 3) * 3;
    const boxCol = (boxNumber % 3) * 3;

    for (let r = boxRow; r < boxRow + 3; r++) {
        boxCells.push(...getRowCells(r).slice(boxCol, boxCol + 3));
    }

    return boxCells;
}

function getBoxNumber(cellId) {
    const row = Math.floor(cellId / 9);
    const col = cellId % 9;

    return Math.floor(row / 3) * 3 + Math.floor(col / 3);
}

function getSudokuUnits({
    box = true,
    col = true,
    row = true
} = {}) {
    const units = [];

    for (let i = 0; i < 9; i++) {
        if (row) {
            units.push({
                id: i,
                type: "row",
                index: i,
                cells: getRowCells(i)
            });
        }
        if (col) {
            units.push({
                id: i + 9,
                type: "column",
                index: i,
                cells: getColumnCells(i)
            });
        }
        if (box) {
            units.push({
                id: i + 18,
                type: "box",
                index: i,
                cells: getBoxCells(i)
            });
        }
    }

    return units;
}
