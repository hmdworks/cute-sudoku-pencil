
async function updateCandidateButtons() {
    if (currentPuzzleSolved === null) return;

    let btn = document.getElementById('cute-candidate-btn');
    let checkBtn = document.getElementById('cute-check-candidate-btn');
    let removeBtn = document.getElementById('cute-remove-candidate-btn');
    let clearBtn = document.getElementById('cute-clear-candidate-btn');
    let hintBtn = document.getElementById('cute-hint-btn');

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
                text: '',
                action: () => {
                    const button = document.getElementById('cute-hint-btn');

                    if (button.classList.contains('hint-active')) {
                        clearHighlightAndExplanation();
                    } else {
                        requestHints();
                    }
                },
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

        [btn, checkBtn, removeBtn, clearBtn, hintBtn] = elements;

        hintBtn.setAttribute('aria-label', 'Get hint');
        hintBtn.title = 'Get hint';

        if (hintBtn && !hintBtn.querySelector('.hint-icon')) {
            addHintIcon(hintBtn).catch(error => {
                console.error('[CSP HINT] Failed to load hint icon:', error);
            });
        }
    }

    [btn, checkBtn, removeBtn, clearBtn, hintBtn].forEach(button => {
        button.classList.toggle('csp-hidden', currentPuzzleSolved);
    });
}

async function addHintIcon(button) {
    const response = await fetch(
        chrome.runtime.getURL('images/lightbulb.svg')
    );

    if (!response.ok) {
        throw new Error('Could not load lightbulb.svg');
    }

    const svgText = await response.text();
    const svgDocument = new DOMParser().parseFromString(
        svgText,
        'image/svg+xml'
    );

    const svg = document.importNode(
        svgDocument.documentElement,
        true
    );

    svg.classList.add('hint-icon');
    button.replaceChildren(svg);
}
