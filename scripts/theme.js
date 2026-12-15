
//// LOAD THEME ////
function applyTheme(theme) {
    const allowedThemes = [
        "pink",
        "green",
        "blue",
        "coffee",
        "orange",
        "deep-blue",
        "seaglass",
        "mono",
        "original"
    ];

    if (!allowedThemes.includes(theme)) {
        theme = "pink";
    }

    if (theme === "original") {
        document.documentElement.removeAttribute(
            "data-cute-sudoku-theme"
        );
        return;
    }

    document.documentElement.dataset.cuteSudokuTheme = theme;
}

chrome.storage.local.get({ theme: "pink" }, result => {
    applyTheme(result.theme);
});

chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.theme) {
        applyTheme(changes.theme.newValue);
    }
});
