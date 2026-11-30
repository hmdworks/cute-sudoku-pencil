function isEmpty(grid, cellId) {
    return grid[cellId] === 0;
}

function getCandidates(grid, cellId) {
    if (!isEmpty(grid, cellId)) {
        return [];
    }

    const row = Math.floor(cellId / 9);
    const col = cellId % 9;

    const used = new Set();

    for (let i = 0; i < 9; i++) {
        used.add(grid[row * 9 + i]);
        used.add(grid[i * 9 + col]);
    }

    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;

    for (let r = boxRow; r < boxRow + 3; r++) {
        for (let c = boxCol; c < boxCol + 3; c++) {
            used.add(grid[r * 9 + c]);
        }   
    }

    const cdds = []

    for (let cdd = 1; cdd <= 9; cdd++) {
        if (!used.has(cdd)) {
            cdds.push(cdd);
        }
    }

    return cdds;
}
