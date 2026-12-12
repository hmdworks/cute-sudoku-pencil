
let shownDeductionIds = new Set();


function buildWorkingCandidates(validCandidates, manualCandidates) {
    const workingCandidates = validCandidates.map(
        cellCandidates => [...cellCandidates]
    );

    const hasManualData =
        manualCandidates !== null &&
        typeof manualCandidates === "object";

    if (!hasManualData) return workingCandidates;

    for (const deductionId of shownDeductionIds) {
        const deductions = annotateManualCandidateState(
            findDeductions(workingCandidates),
            manualCandidates
        );

        const deduction = deductions.find(
            deduction => deduction.id === deductionId
        );

        if (!deduction) continue;

        if (deduction.action !== "eliminate") continue;

        if (
            deduction.tupleCandidatesByCell &&
            deduction.tupleCandidatesVisible !== true
        ) continue;

        if (
            ["pointingPair", "pointingTriple"].includes(deduction.technique) &&
            deduction.pointingCandidatesVisible !== true
        ) continue;

        if (
            ["claimingPair", "claimingTriple"].includes(deduction.technique) &&
            deduction.claimingCandidatesVisible !== true
        ) continue;

        if (deduction.visibleEliminations.status !== "none-visible") continue;

        applyEliminations(
            workingCandidates,
            deduction.eliminations
        );
    }

    return workingCandidates;
}


function recordShownDeduction(deduction) {
    if (!deduction) return false;

    if (deduction.action !== "eliminate") return false;

    if (shownDeductionIds.has(deduction.id)) return false;

    shownDeductionIds.add(deduction.id);

    return true;
}


function applyEliminations(candidates, eliminations) {
    for (const { cellId, digit } of eliminations) {
        const index = candidates[cellId].indexOf(digit);

        if (index === -1) continue;

        candidates[cellId].splice(index, 1);
    }
}
