// save-manager.js

import { getActiveProfile } from "../profiles/profile-manager.js";

const LEGACY_SAVE_KEY = "herding-cats-math-edition-save";
const SAVE_KEY_PREFIX = "herding-cats-math-edition-save-profile-";
const MIGRATION_KEY = "herding-cats-math-edition-legacy-migrated";
const SAVE_VERSION = 1;

/**
 * Get the storage key for the active profile.
 */
function getProfileSaveKey() {
  const profile = getActiveProfile();

  if (!profile) {
    throw new Error("No active profile selected.");
  }

  return `${SAVE_KEY_PREFIX}${profile.id}`;
}

/**
 * Check whether saved data uses a supported format.
 */
function isValidSave(save) {
  return (
    save &&
    save.version === SAVE_VERSION &&
    save.progress &&
    typeof save.progress === "object" &&
    !Array.isArray(save.progress)
  );
}

/**
 * Migrate the existing save into the default learner profile.
 * The original save is never deleted or modified.
 */
function migrateLegacySave(profileSaveKey, profile) {
  if (profile.id !== "learner-1") return;

  try {
    const migrationComplete = localStorage.getItem(MIGRATION_KEY);

    if (migrationComplete === "true") return;

    const existingProfileSave = localStorage.getItem(profileSaveKey);

    if (existingProfileSave) {
      localStorage.setItem(MIGRATION_KEY, "true");
      return;
    }

    const legacyData = localStorage.getItem(LEGACY_SAVE_KEY);

    if (legacyData) {
      const legacySave = JSON.parse(legacyData);

      if (isValidSave(legacySave)) {
        localStorage.setItem(profileSaveKey, legacyData);
      }
    }

    // Mark migration complete even if no legacy save existed.
    // This prevents a future reset from restoring old progress.
    localStorage.setItem(MIGRATION_KEY, "true");
  } catch (error) {
    console.warn("Could not migrate legacy save:", error);
  }
}

/**
 * Load saved player progress for the active profile.
 * Returns null if no valid save exists.
 */
export function loadGame() {
  try {
    const profile = getActiveProfile();
    const profileSaveKey = getProfileSaveKey();

    migrateLegacySave(profileSaveKey, profile);

    const savedData = localStorage.getItem(profileSaveKey);

    if (!savedData) return null;

    const save = JSON.parse(savedData);

    if (!isValidSave(save)) {
      return null;
    }

    return save.progress;
  } catch (error) {
    console.warn("Could not load game progress:", error);
    return null;
  }
}

/**
 * Save player progress for the active profile.
 */
export function saveGame(progress) {
  try {
    const save = {
      version: SAVE_VERSION,
      progress,
    };

    localStorage.setItem(getProfileSaveKey(), JSON.stringify(save));

    return true;
  } catch (error) {
    console.warn("Could not save game progress:", error);
    return false;
  }
}

/**
 * Delete saved progress for the active profile only.
 */
export function clearSave() {
  try {
    const profile = getActiveProfile();

    // Prevent a reset from causing the legacy save
    // to be migrated back into the learner profile.
    if (profile.id === "learner-1") {
      localStorage.setItem(MIGRATION_KEY, "true");
    }

    localStorage.removeItem(getProfileSaveKey());

    return true;
  } catch (error) {
    console.warn("Could not clear saved game progress:", error);
    return false;
  }
}
