
function addOrMergeDeduction(deductions, key, deduction) {
    if (!deductions.has(key)) {
        deductions.set(key, deduction);
        return;
    }

    const existing = deductions.get(key);

    for (const unit of deduction.units) {
        if (!existing.units.some(
            existingUnit =>
                existingUnit.type === unit.type &&
                existingUnit.index === unit.index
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
