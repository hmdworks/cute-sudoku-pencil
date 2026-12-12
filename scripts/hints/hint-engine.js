
function buildHint(candidates, manualCandidates) {
    const deductions = findDeductions(candidates);

    const annotatedDeductions = annotateManualCandidateState(
        deductions,
        manualCandidates
    );

    return selectNextHint(annotatedDeductions);
}


function findDeductions(candidates) {
    const deductions = [];

    deductions.push(...findNakedSingles(candidates));
    deductions.push(...findHiddenSingles(candidates));

    for (const size of [2, 3, 4]) {
        if (size == 3) {
            deductions.push(...findPointingTuples(candidates));
            deductions.push(...findClaiming(candidates));
        }

        deductions.push(...findNakedTuples(candidates, size));
        deductions.push(...findHiddenTuples(candidates, size));
    }

    return deductions.map(deduction => ({
        ...deduction,
        id: getDeductionId(deduction)
    }));
}


function selectNextHint(deductions) {
    const placement = deductions.find(
        deduction => deduction.action === "place"
    );

    if (placement) return placement;

    const eliminations = deductions.filter(
        deduction => deduction.action === "eliminate"
    );

    const priorityTupleTechniques = [
        "nakedPair",
        "hiddenPair",
    ];

    const visibleTuple = eliminations.find(
        deduction =>
            priorityTupleTechniques.includes(deduction.technique) &&
            deduction.tupleCandidatesVisible === true &&
            deduction.visibleEliminations.items.length > 0
    );

    if (visibleTuple) return visibleTuple;

    const visibleElimination = eliminations.find(
        deduction => deduction.visibleEliminations.items.length > 0
    );

    if (visibleElimination) return visibleElimination;

    return eliminations[0] ?? null;
}


function annotateManualCandidateState(deductions, manualCandidates) {
    const hasManualData =
        manualCandidates !== null &&
        typeof manualCandidates === "object";

    return deductions.map(deduction => {
        if (!Array.isArray(deduction.eliminations)) {
            return deduction;
        }

        const isTupleDeduction = Boolean(
            deduction.tupleCandidatesByCell
        );

        const isPointingDeduction = [
            "pointingPair",
            "pointingTriple"
        ].includes(deduction.technique);

        const isClaimingDeduction = [
            "claimingPair",
            "claimingTriple"
        ].includes(deduction.technique);

        if (!hasManualData) {
            return {
                ...deduction,
                ...(isTupleDeduction && {
                    tupleCandidatesVisible: null
                }),
                ...(isPointingDeduction && {
                    pointingCandidatesVisible: null
                }),
                ...(isClaimingDeduction && {
                    claimingCandidatesVisible: null
                }),
                visibleEliminations: {
                    items: [],
                    status: "unavailable"
                }
            };
        }

        const tupleCandidatesVisible = isTupleDeduction
            ? Object.entries(deduction.tupleCandidatesByCell).every(
                ([cellId, digits]) =>
                    digits.every(digit =>
                        isManualCandidateOn(
                            manualCandidates,
                            Number(cellId),
                            digit
                        )
                    )
            )
            : null;

        const pointingCandidatesVisible = isPointingDeduction
            ? deduction.cellIds.every(cellId =>
                isManualCandidateOn(
                    manualCandidates,
                    cellId,
                    deduction.digit
                )
            )
            : null;
        
        const claimingCandidatesVisible = isClaimingDeduction
            ? deduction.cellIds.every(cellId =>
                isManualCandidateOn(
                    manualCandidates,
                    cellId,
                    deduction.digit
                )
            )
            : null;

        const visibleEliminations = deduction.eliminations.filter(
            ({ cellId, digit }) =>
                isManualCandidateOn(manualCandidates, cellId, digit)
        );

        const status = visibleEliminations.length === 0
            ? "none-visible"
            : visibleEliminations.length === deduction.eliminations.length
                ? "all-visible"
                : "some-visible";

        return {
            ...deduction,
            ...(isTupleDeduction && {
                tupleCandidatesVisible
            }),
            ...(isPointingDeduction && {
                pointingCandidatesVisible
            }),
            ...(isClaimingDeduction && {
                claimingCandidatesVisible
            }),
            visibleEliminations: {
                items: visibleEliminations,
                status
            }
        };
    });
}
