
async function updateCandidateButtons() {
    if (currentPuzzleSolved === null) return;

    let btn = document.getElementById('cute-candidate-btn');
    let checkBtn = document.getElementById('cute-check-candidate-btn');
    let removeBtn = document.getElementById('cute-remove-candidate-btn');
    let clearBtn = document.getElementById('cute-clear-candidate-btn');
    let hintBtn = document.getElementById('cute-hint-btn');
    let clearHintbtn = document.getElementById('cute-clear-hint-btn');

    if (!btn) {
        const buttons = [
            {
                id: 'cute-candidate-btn',
                text: '✨ Generate and fill candidates',
                action: generateCandidates,
                margin: '25px'
            },
            {
                id: 'cute-check-candidate-btn',
                text: '❌ Check invalid candidates',
                action: checkInvalidCandidates,
                margin: '12px'
            },
            {
                id: 'cute-remove-candidate-btn',
                text: '🧹 Remove invalid candidates',
                action: removeInvalidCandidates,
                margin: '12px'
            },
            {
                id: 'cute-clear-candidate-btn',
                text: '🫧 Clear all candidates',
                action: clearAllCandidates,
                margin: '12px'
            },
            {
                id: 'cute-hint-btn',
                text: '💭 Get hint',
                action: requestHints,
                margin: '25px'
            },
            {
                id: 'cute-clear-hint-btn',
                text: '🧼 Clear hint',
                action: clearHighlightAndExplanation,
                margin: '25px'
            }
        ];

        const elements = buttons.map(({ id, text, action, margin }) => {
            const button = document.createElement('button');

            button.id = id;
            button.textContent = text;
            button.style.marginTop = margin;
            button.style.marginLeft = '0px';
            button.onclick = action;

            return button;
        });

        const autoCandidateCheckbox = [...document.querySelectorAll('label')]
            .find(el => el.textContent.includes('Auto Candidate Mode'));

        if (autoCandidateCheckbox?.parentElement) {
            autoCandidateCheckbox.parentElement.append(...elements);
        } else {
            const board = document.querySelector('[role="gridcell"]')?.parentElement;
            (board || document.body).append(...elements);
        }

        [btn, checkBtn, removeBtn, clearBtn, hintBtn, clearHintbtn] = elements;
    }

    [btn, checkBtn, removeBtn, clearBtn, hintBtn, clearHintbtn].forEach(button => {
        button.classList.toggle('csp-hidden', currentPuzzleSolved);
    });
}
