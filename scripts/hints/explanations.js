
function getHintExplanation(hint) {
    const row = Math.floor(hint.cellId / 9) + 1;
    const col = (hint.cellId % 9) + 1;

    switch (hint.technique) {
        case "nakedSingle": {
            return {
                explanation1: `Look at this cell (r${row}c${col}).`,
                explanation2: "Only one digit can go in this cell.",
                explanation3: `No other digit can go in this cell, so digit ${hint.digit} must go in r${row}c${col}.`
            };
        }

        case "hiddenSingle": {
            const unit = hint.units[0];

            return {
                explanation1: `Look carefully at this ${unit.type} (${unit.type[0]}${unit.index + 1}).`,
                explanation2: `There is a hidden single in this ${unit.type}.`,
                explanation3: `The only place for digit ${hint.digit} in this ${unit.type} is r${row}c${col}.`
            };
        }

        case "nakedPair":
        case "nakedTriple":
        case "nakedQuad": {
            const unit = hint.units[0];
            const tupleName = hint.technique.slice(5).toLowerCase();

            const positions = hint.cellIds.map(cellId =>
                `r${Math.floor(cellId / 9) + 1}c${(cellId % 9) + 1}`
            );

            return {
                explanation1: `Look carefully at this ${unit.type} (${unit.type[0]}${unit.index + 1}).`,
                explanation2: `There is a naked ${tupleName} in this ${unit.type}.`,
                explanation3: `The cells ${positions.toString()} only have candidates ${hint.candidates.toString()}. The digits ${hint.candidates.toString()} can be eliminated from all other cells in the ${unit.type}.`
            };
        }

        case "hiddenPair":
        case "hiddenTriple":
        case "hiddenQuad": {
            const unit = hint.units[0];
            const tupleName = hint.technique.slice(6).toLowerCase();

            const positions = hint.cellIds.map(cellId =>
                `r${Math.floor(cellId / 9) + 1}c${(cellId % 9) + 1}`
            );

            return {
                explanation1: `Look carefully at this ${unit.type} (${unit.type[0]}${unit.index + 1}).`,
                explanation2: `There is a hidden ${tupleName} in this ${unit.type}.`,
                explanation3: `The digits ${hint.candidates.toString()} only appear in ${positions.toString()}. Those cells must therefore contain only those digits, and any other digits other than ${hint.candidates.toString()} in those cells can be eliminated.`
            };
        }

        case "pointingPair":
        case "pointingTriple": {
            const box = hint.units[0];
            const line = hint.units[1];
            const tupleName = hint.technique.slice(8).toLowerCase();

            return {
                explanation1: `Look carefully at this box (b${box.index + 1}) and this ${line.type} (${line.type[0]}${line.index + 1}).`,
                explanation2: `There is a pointing ${tupleName} in this box.`,
                explanation3: `Every possible location for digit ${hint.digit} in this box is in this ${line.type}. Since digit ${hint.digit} must occupy one of those cells, it can be eliminated as a candidate from the other cells in this ${line.type} that lie outside the box.`
            };
        }

        case "claimingPair":
        case "claimingTriple": {
            const line = hint.units[0];
            const box = hint.units[1];
            const tupleName = hint.technique.slice(8).toLowerCase();

            return {
                explanation1: `Look carefully at this ${line.type} (${line.type[0]}${line.index + 1}) and this box (b${box.index + 1}).`,
                explanation2: `There is a claiming ${tupleName} in this ${line.type}.`,
                explanation3: `Every possible location for digit ${hint.digit} in this ${line.type} is inside this box. Since digit ${hint.digit} must occupy one of those cells, it can be eliminated as a candidate from the other cells in the box.`
            };
        }

        default:
            return null;
    }
}
