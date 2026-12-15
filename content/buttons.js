
async function updateCandidateButtons() {
    if (currentPuzzleSolved === null) return;

    const parent =
        [...document.querySelectorAll('label')]
            .find(label => label.textContent.includes('Auto Candidate Mode'))
            ?.parentElement ||
        document.querySelector('[role="gridcell"]')?.parentElement ||
        document.body;

    let toolGroup = document.getElementById('cute-tool-group');

    if (!toolGroup) {
        toolGroup = document.createElement('div');
        toolGroup.id = 'cute-tool-group';
        toolGroup.className = 'cute-tool-group';

        parent.append(toolGroup);
    }

    let candidateTools = document.getElementById('cute-candidate-tools');

    if (!candidateTools) {
        candidateTools = document.createElement('details');
        candidateTools.id = 'cute-candidate-tools';
        candidateTools.className = 'cute-candidate-tools';

        const summary = document.createElement('summary');
        summary.title = 'Candidate tools';

        const icon = document.createElement('img');
        icon.src = chrome.runtime.getURL('images/pencil.svg');
        icon.alt = '';
        icon.className = 'cute-pencil-icon';

        summary.append(icon);

        const menu = document.createElement('div');
        menu.className = 'cute-candidate-menu';

        [
            ['cute-candidate-btn', '✨ Generate and fill candidates', generateCandidates],
            ['cute-check-candidate-btn', '❌ Check invalid candidates', checkInvalidCandidates],
            ['cute-remove-candidate-btn', '🧹 Remove invalid candidates', removeInvalidCandidates],
            ['cute-clear-candidate-btn', '🫧 Clear all candidates', clearAllCandidates]
        ].forEach(([id, text, action]) => {
            const button = document.createElement('button');

            button.id = id;
            button.textContent = text;
            button.className = 'cute-candidate-action';
            button.onclick = () => {
                action();
            };

            menu.append(button);
        });

        candidateTools.append(summary, menu);
        toolGroup.append(candidateTools);
        makeDraggable(candidateTools, { allowButton: true, allowResize: false });
    }

    let hintBtn = document.getElementById('cute-hint-btn');

    if (!hintBtn) {
        hintBtn = document.createElement('button');
        hintBtn.id = 'cute-hint-btn';
        hintBtn.style.marginTop = '25px';
        hintBtn.onclick = () => {
            if (hintBtn.classList.contains('hint-active')) {
                clearHighlightAndExplanation();
            } else {
                requestHints();
            }
        };

        toolGroup.append(hintBtn);
        makeDraggable(hintBtn, { allowButton: true, allowResize: false });
    }

    hintBtn.title = 'Get hint';
    hintBtn.setAttribute('aria-label', 'Get hint');

    if (!hintBtn.querySelector('.hint-icon')) {
        addHintIcon(hintBtn).catch(console.error);
    }

    candidateTools.classList.toggle('cute-hidden', currentPuzzleSolved);
    hintBtn.classList.toggle('cute-hidden', currentPuzzleSolved);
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
