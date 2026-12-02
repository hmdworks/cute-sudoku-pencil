
function findNakedSingles(candidates) {
    const deductions = [];

    for (let cellId = 0; cellId < 81; cellId++) {
        if (candidates[cellId].length === 1) {
            deductions.push({
                technique: "nakedSingle",
                action: "place",
                cellId,
                digit: candidates[cellId][0]
            });
        }
    }

    return deductions;
}
