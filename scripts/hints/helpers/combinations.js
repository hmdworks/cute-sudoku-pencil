
function getCombinations(items, size) {
    const result = [];
    const combination = [];

    function backtrack(start) {
        if (combination.length === size) {
            result.push([...combination]);
            return;
        }

        const end = items.length - (size - combination.length);

        for (let i = start; i <= end; i++) {
            combination.push(items[i]);
            backtrack(i + 1);
            combination.pop();
        }
    }

    backtrack(0);

    return result;
}
