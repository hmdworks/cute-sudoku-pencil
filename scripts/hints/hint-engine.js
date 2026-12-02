
async function getHint() {
    const candidates = await getValidCandidatesForGrid();

    const deductions = [];
    
    deductions.push(...findNakedSingles(candidates));
    deductions.push(...findHiddenSingles(candidates));

    return deductions[0] ?? null;
}
