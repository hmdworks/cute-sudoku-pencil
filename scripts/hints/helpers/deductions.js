
const TECHNIQUE_CODES = {
    nakedSingle: "nS",
    hiddenSingle: "hS",
    nakedPair: "nP",
    hiddenPair: "hP",
    nakedTriple: "nT",
    hiddenTriple: "hT",
    nakedQuad: "nQ",
    hiddenQuad: "hQ",
    pointingPair: "pP",
    pointingTriple: "pT",
    claimingPair: "cP",
    claimingTriple: "cT"
};


function addOrMergeDeduction(deductions, key, deduction) {
    if (!deductions.has(key)) {
        deductions.set(key, deduction);
        return;
    }

    const existing = deductions.get(key);

    for (const unit of deduction.units) {
        if (!existing.units.some(
            existingUnit =>
                existingUnit.id === unit.id
        )) {
            existing.units.push(unit);
        }
    }

    for (const elimination of deduction.eliminations) {
        if (!existing.eliminations.some(
            existingElimination =>
                existingElimination.cellId === elimination.cellId &&
                existingElimination.digit === elimination.digit
        )) {
            existing.eliminations.push(elimination);
        }
    }
}


function getDeductionId(deduction) {
    const technique = TECHNIQUE_CODES[deduction.technique]
        ?? deduction.technique;

    if (deduction.action === "place") {
        return `${technique}:${deduction.digit}:${deduction.cellId}`;
    }

    const digits = [...deduction.candidates].sort((a, b) => a - b);
    const cellIds = [...deduction.cellIds].sort((a, b) => a - b);

    return `${technique}:${digits.join(",")}:${cellIds.join(",")}`;
}
