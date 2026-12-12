
const celebrationSoundUrl = chrome.runtime.getURL("sounds/yay.mp3");

window.postMessage({
    source: "cute-sudoku-pencil",
    type: "setCelebrationSound",
    url: celebrationSoundUrl
}, "*");
