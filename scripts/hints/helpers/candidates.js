
function getUnitCandidates(unit, candidates) {
    const seen = new Map();

    for (const cellId of unit.cells) {
        for (const digit of candidates[cellId]) {
            if (!seen.has(digit)) {
                seen.set(digit, []);
            }

            seen.get(digit).push(cellId);
        }
    }

    return seen;
}


function isManualCandidateOn(manualCandidates, cellId, digit) {
    return manualCandidates?.[cellId]?.[digit] === true;
}
