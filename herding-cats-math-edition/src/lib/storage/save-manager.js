
const SAVE_KEY = "herding-cats-math-edition-save";
const SAVE_VERSION = 1;

/**
 * Load saved player progress.
 * Returns null if no valid save exists.
 */
export function loadGame() {
  try {
    const savedData = localStorage.getItem(SAVE_KEY);

    if (!savedData) return null;

    const save = JSON.parse(savedData);

    // Make sure this save uses a supported format.
    if (
      save.version !== SAVE_VERSION ||
      !save.progress ||
      typeof save.progress !== "object"
    ) {
      return null;
    }

    return save.progress;
  } catch (error) {
    console.warn("Could not load game progress:", error);
    return null;
  }
}

/**
 * Save player progress.
 */
export function saveGame(progress) {
  try {
    const save = {
      version: SAVE_VERSION,
      progress,
    };

    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    return true;
  } catch (error) {
    console.warn("Could not save game progress:", error);
    return false;
  }
}

/**
 * Delete saved player progress.
 */
export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
    return true;
  } catch (error) {
    console.warn("Could not clear saved game progress:", error);
    return false;
  }
}
