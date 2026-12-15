
//// THEMES ////

const themeButtons = document.querySelectorAll("[data-theme]");
const modeButtons = document.querySelectorAll("[data-mode]");
const themeGroups = document.querySelectorAll("[data-theme-group]");

const themesByMode = {
    cute: ["pink", "green", "blue"],
    classic: ["coffee", "orange", "deep-blue"],
    clean: ["seaglass", "mono", "original"]
};

const defaultThemes = {
    cute: "pink",
    classic: "orange",
    clean: "seaglass"
};

let currentMode = "cute";
let currentTheme = "pink";


function updateSelectedTheme(theme) {
    currentTheme = theme;

    themeButtons.forEach(button => {
        button.setAttribute(
            "aria-pressed",
            button.dataset.theme === theme
        );
    });

    document.documentElement.dataset.theme = theme;
}

function updateMode(mode) {
    currentMode = mode;

    modeButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.mode === mode
        );
    });

    const selector = document.querySelector(".mode-selector");

    if (selector) {
        selector.classList.remove("cute", "classic", "clean");
        selector.classList.add(mode);
    }

    themeGroups.forEach(group => {
        group.classList.toggle(
            "hidden",
            group.dataset.themeGroup !== mode
        );
    });
}


modeButtons.forEach(button => {
    button.addEventListener("click", async () => {
        const mode = button.dataset.mode;

        const savedThemeKey = mode + "Theme";

        const savedSettings = await chrome.storage.local.get(
            savedThemeKey
        );

        const theme = themesByMode[mode].includes(

            savedSettings[savedThemeKey]
        )
            ? savedSettings[savedThemeKey]
            : defaultThemes[mode];

        updateMode(mode);
        updateSelectedTheme(theme);

        await chrome.storage.local.set({
            displayMode: mode,
            theme,
            [savedThemeKey]: theme
        });
    });
});


themeButtons.forEach(button => {
    button.addEventListener("click", async () => {
        const theme = button.dataset.theme;

        if (!themesByMode[currentMode].includes(theme)) return;

        updateSelectedTheme(theme);

        const savedThemeKey = currentMode + "Theme";

        await chrome.storage.local.set({
            theme,
            [savedThemeKey]: theme
        });
    });
});


(async function loadSettings() {
    const settings = await chrome.storage.local.get({
        displayMode: "cute",
        theme: "pink",
        cuteTheme: null,
        classicTheme: null,
        cleanTheme: null
    });

    const mode = themesByMode[settings.displayMode]
        ? settings.displayMode
        : "cute";

    const cuteTheme = themesByMode.cute.includes(settings.cuteTheme)
        ? settings.cuteTheme
        : (
            mode === "cute" && themesByMode.cute.includes(settings.theme)
                ? settings.theme
                : defaultThemes.cute
        );

    const classicTheme = themesByMode.classic.includes(settings.classicTheme)
        ? settings.classicTheme
        : (
            mode === "classic" && themesByMode.classic.includes(settings.theme)
                ? settings.theme
                : defaultThemes.classic
        );

    const cleanTheme = themesByMode.clean.includes(settings.cleanTheme)
    ? settings.cleanTheme
    : (
        mode === "clean" && themesByMode.clean.includes(settings.theme)
            ? settings.theme
            : defaultThemes.clean
    );

    const savedThemes = {
        cuteTheme,
        classicTheme,
        cleanTheme
    };

    currentTheme = mode === "cute"
        ? cuteTheme
        : mode === "classic"
            ? classicTheme
            : cleanTheme;

    updateMode(mode);
    updateSelectedTheme(currentTheme);

    await chrome.storage.local.set({
        displayMode: mode,
        theme: currentTheme,
        ...savedThemes
    });
})();


//// LOAD STATS ////
const settingsLayout = document.querySelector(".settings-layout");
const statsContent = document.getElementById("stats-content");


(async () => {
    const result = await chrome.storage.local.get({
        completedPuzzles: {}
    });

    const stats = calculateStats(result.completedPuzzles);

    displayStats(stats);
})();


function calculateStats(puzzles) {
    const validPuzzles = Object.values(puzzles).filter(puzzle => !puzzle.revealed);

    const totalCompleted = validPuzzles.length;

    const dates = [...new Set(
        validPuzzles.map(puzzle => puzzle.date)
    )].sort();

    let longestStreak = 0;
    let currentRun = 0;
    let previousDate = null;

    for (const date of dates) {
        const currentDate = new Date(date + "T12:00:00Z");

        if (previousDate) {
            const difference =
                (currentDate - previousDate) / (1000 * 60 * 60 * 24);

            if (difference === 1) {
                currentRun++;
            } else {
                currentRun = 1;
            }
        } else {
            currentRun = 1;
        }

        longestStreak = Math.max(longestStreak, currentRun);
        previousDate = currentDate;
    }

    const today = new Date();
    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const yesterdayString = [
        yesterday.getFullYear(),
        String(yesterday.getMonth() + 1).padStart(2, "0"),
        String(yesterday.getDate()).padStart(2, "0")
    ].join("-");

    let currentStreak = 0;

    if (dates.includes(todayString) || dates.includes(yesterdayString)) {
        currentStreak = currentRun;
    }

    const difficulties = ["easy", "medium", "hard"];

    const averagesByDifficulty = {};

    for (const difficulty of difficulties) {
        const matchingPuzzles = validPuzzles.filter(
            puzzle => puzzle.difficulty === difficulty
        );

        const totalDifficultyTime = matchingPuzzles.reduce(
            (sum, puzzle) => sum + puzzle.elapsedTime,
            0
        );

        averagesByDifficulty[difficulty] = matchingPuzzles.length
            ? totalDifficultyTime / matchingPuzzles.length
            : null;
    }

    return {
        totalCompleted,
        currentStreak,
        longestStreak,
        averagesByDifficulty
    };
}


function formatTime(seconds) {
    if (seconds == null || !Number.isFinite(seconds)) {
        return "--:--";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0")
    );
}


function displayStats(stats) {
    document.getElementById("total-completed").textContent =
        stats.totalCompleted;

    document.getElementById("current-streak").textContent =
        `${stats.currentStreak} days`;

    document.getElementById("longest-streak").textContent =
        `${stats.longestStreak} days`;

    document.getElementById("average-easy").textContent =
        formatTime(stats.averagesByDifficulty.easy);

    document.getElementById("average-medium").textContent =
        formatTime(stats.averagesByDifficulty.medium);

    document.getElementById("average-hard").textContent =
        formatTime(stats.averagesByDifficulty.hard);
}
