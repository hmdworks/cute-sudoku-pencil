
function buildHint(candidates, manualCandidates) {
    const deductions = [];

    deductions.push(...findNakedSingles(candidates));
    deductions.push(...findHiddenSingles(candidates));

    for (const size of [2,3,4]) {
        deductions.push(...findNakedTuples(candidates, size));
        deductions.push(...findHiddenTuples(candidates, size));
    }

    const annotatedDeductions = annotateManualCandidateState(
        deductions,
        manualCandidates
    );

    return selectNextHint(annotatedDeductions);
}


function selectNextHint(deductions) {
    const placement = deductions.find(
        deduction => deduction.action === "place"
    );

    if (placement) return placement;

    const visibleElimination = deductions.find(
        deduction =>
            deduction.action === "eliminate" &&
            deduction.visibleEliminations?.length > 0
    );

    if (visibleElimination) return visibleElimination;

    return deductions.find(
        deduction => deduction.action === "eliminate"
    ) ?? null;
}


function annotateManualCandidateState(deductions, manualCandidates) {
    const hasManualData =
        manualCandidates !== null &&
        typeof manualCandidates === "object";

    return deductions.map(deduction => {
        if (!Array.isArray(deduction.eliminations)) {
            return deduction;
        }

        const visibleEliminations = hasManualData
            ? deduction.eliminations.filter(({ cellId, digit }) =>
                isManualCandidateOn(manualCandidates, cellId, digit)
            )
            : [];

        return {
            ...deduction,
            visibleEliminations,

            manualCandidateStatus: !hasManualData
                ? "unavailable"
                : visibleEliminations.length === 0
                    ? "none-visible"
                    : visibleEliminations.length === deduction.eliminations.length
                        ? "all-visible"
                        : "some-visible"
        };
    });
}
