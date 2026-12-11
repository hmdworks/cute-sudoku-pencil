
function containsSmallerNakedTuple(cellIds, candidates, tupleDigits) {
    for (let size = 2; size < cellIds.length; size++) {
        const smallerGroups = getCombinations(cellIds, size);

        for (const smallerCellIds of smallerGroups) {
            const smallerDigits = new Set(
                smallerCellIds.flatMap(cellId =>
                    candidates[cellId].filter(
                        digit => tupleDigits.has(digit)
                    )
                )
            );

            if (smallerDigits.size === size) return true;
        }
    }

    return false;
}


function containsSmallerHiddenTuple(digits, seen) {
    for (let size = 2; size < digits.length; size++) {
        const smallerGroups = getCombinations(digits, size);

        for (const smallerDigits of smallerGroups) {
            const smallerCells = new Set(
                smallerDigits.flatMap(
                    digit => seen.get(digit)
                )
            );

            if (smallerCells.size === size) return true;
        }
    }

    return false;
}
