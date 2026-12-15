
window.addEventListener("message", (event) => {
    if (event.source !== window) return;
    if (event.data?.source !== "cute-sudoku-pencil") return;
    if (event.data?.type !== "hintsResult") return;

    const hint = event.data?.hint;
    const explanation = event.data?.explanation;

    if (!hint || !explanation) return;

    displayExplanation(explanation);
});


function displayExplanation(explanation) {
    let hintCard = document.getElementById("hintCard");

    if (!hintCard) {
        hintCard = document.createElement("div");
        hintCard.id = "hintCard";

        const app = document.querySelector(".su-app");
        app.append(hintCard);
        makeDraggable(hintCard);
    }

    let hintContent = hintCard.querySelector(".hint-content");

    if (!hintContent) {
        hintContent = document.createElement("div");
        hintContent.className = "hint-content";
        hintCard.append(hintContent);
    }

    let closeBtn = hintCard.querySelector("#closeHintBtn");

    if (!closeBtn) {
        closeBtn = document.createElement("button");
        closeBtn.id = "closeHintBtn";
        closeBtn.type = "button";
        closeBtn.textContent = "×";
        closeBtn.setAttribute("aria-label", "Dismiss hint");

        closeBtn.onclick = () => hintCard.remove();

        hintContent.append(closeBtn);
    }

    let explanationText = hintContent.querySelector(".hint-explanation");

    if (!explanationText) {
        explanationText = document.createElement("p");
        explanationText.className = "hint-explanation";
        hintContent.append(explanationText);
    }

    let continueBtn = document.getElementById("continueHintBtn");

    if (!continueBtn) {
        continueBtn = document.createElement("button");
        continueBtn.id = "continueHintBtn";
        continueBtn.type = "button";
        hintCard.append(continueBtn);
    }

    continueBtn.textContent = "→";
    continueBtn.setAttribute("aria-label", "Continue");

    let currentExplanationStage = 1;

    explanationText.textContent = explanation.explanation1;

    function continueExplanation() {
        if (currentExplanationStage < 3) {
            currentExplanationStage++;

            explanationText.textContent =
                explanation[`explanation${currentExplanationStage}`];
        }

        if (currentExplanationStage === 3) {
            continueBtn.textContent = "✓";
            continueBtn.onclick = () => {
                clearHighlightAndExplanation();
            }
        }
    }

    continueBtn.onclick = continueExplanation;
}

function clearHighlightAndExplanation() {
    clearHintHighlight();
    setHintButtonState(false);
    
    let hintCard = document.getElementById("hintCard");
    if (hintCard) {
        hintCard.remove();
    }
}
