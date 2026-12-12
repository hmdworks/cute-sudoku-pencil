
function sendCandidateUpdates(mode) {
    return new Promise((resolve, reject) => {
        const requestId = crypto.randomUUID();

        const timeout = setTimeout(() => {
            window.removeEventListener("message", handleResponse);
            reject(new Error("Timed out waiting for NYT Redux."));
        }, 10000);

        function handleResponse(event) {
            if (event.source !== window || event.origin !== location.origin) {
                return;
            }

            const message = event.data;

            if (
                !message ||
                message.channel !== "cute-sudoku-pencil" ||
                message.direction !== "response" ||
                message.requestId !== requestId
            ) {
                return;
            }

            clearTimeout(timeout);
            window.removeEventListener("message", handleResponse);

            if (!message.success) {
                reject(new Error(message.error || "Candidate update failed."));
                return;
            }

            resolve(message.result);
        }

        window.addEventListener("message", handleResponse);

        window.postMessage({
            channel: "cute-sudoku-pencil",
            direction: "request",
            type: "updateCandidates",
            requestId,
            payload: { mode }
        }, location.origin);
    });
}


async function generateCandidates() {
    await sendCandidateUpdates('generate');
}

async function clearAllCandidates() {
    await sendCandidateUpdates('clear');
}

async function checkInvalidCandidates() {
    await sendCandidateUpdates('check');
}

async function removeInvalidCandidates() {
    await sendCandidateUpdates('remove');
}
