// learning-records.js

import { getActiveProfile } from "../profiles/profile-manager.js";
import { getSkillById } from "./skills.js";

const LEARNING_KEY_PREFIX = "herding-cats-math-edition-learning-profile-";
const LEARNING_VERSION = 1;

/**
 * @typedef {"independent" | "supported"} SupportLevel
 */

/**
 * @typedef {Object} LearningAttempt
 * @property {string} id Unique attempt identifier.
 * @property {string} skillId Associated learning skill.
 * @property {string | null} activityId Activity used.
 * @property {string | null} problemId Problem identifier.
 * @property {boolean} correct Whether the answer was correct.
 * @property {SupportLevel} supportLevel Whether the learner worked independently.
 * @property {number} hintsUsed Number of hints used.
 * @property {boolean} usedWorkedExample Whether a worked example was used.
 * @property {boolean} usedVisualAid Whether a visual aid was used.
 * @property {number} attempts Number of answer attempts.
 * @property {string} completedAt ISO timestamp.
 */

/**
 * @typedef {Object} SkillProgress
 * @property {number} totalAttempts
 * @property {number} correctAttempts
 * @property {number} incorrectAttempts
 * @property {number} independentCorrectAttempts
 * @property {number} supportedCorrectAttempts
 * @property {string | null} lastAttemptAt
 */

/**
 * @typedef {Object} LearningRecords
 * @property {number} version
 * @property {string} profileId
 * @property {LearningAttempt[]} attempts
 * @property {Record<string, SkillProgress>} skillProgress
 */

/**
 * Returns the storage key for the active profile.
 *
 * @returns {string}
 */
function getLearningStorageKey() {
  const profile = getActiveProfile();

  if (!profile) {
    throw new Error("No active profile selected.");
  }

  return `${LEARNING_KEY_PREFIX}${profile.id}`;
}

/**
 * Creates an empty learning record collection.
 *
 * @param {string} profileId
 * @returns {LearningRecords}
 */
function createEmptyRecords(profileId) {
  return {
    version: LEARNING_VERSION,
    profileId,
    attempts: [],
    skillProgress: {},
  };
}

/**
 * Checks whether a saved attempt has the expected structure.
 *
 * @param {unknown} attempt
 * @returns {boolean}
 */
function isValidAttempt(attempt) {
  if (!attempt || typeof attempt !== "object") {
    return false;
  }

  const item = /** @type {LearningAttempt} */ (attempt);

  return (
    typeof item.id === "string" &&
    item.id.length > 0 &&
    typeof item.skillId === "string" &&
    getSkillById(item.skillId) !== undefined &&
    (item.activityId === null || typeof item.activityId === "string") &&
    (item.problemId === null || typeof item.problemId === "string") &&
    typeof item.correct === "boolean" &&
    ["independent", "supported"].includes(item.supportLevel) &&
    Number.isInteger(item.hintsUsed) &&
    item.hintsUsed >= 0 &&
    typeof item.usedWorkedExample === "boolean" &&
    typeof item.usedVisualAid === "boolean" &&
    Number.isInteger(item.attempts) &&
    item.attempts >= 1 &&
    typeof item.completedAt === "string" &&
    !Number.isNaN(Date.parse(item.completedAt))
  );
}

/**
 * Checks whether stored learning data has a supported structure.
 *
 * @param {unknown} data
 * @param {string} profileId
 * @returns {data is LearningRecords}
 */
function isValidRecords(data, profileId) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return false;
  }

  const records = /** @type {LearningRecords} */ (data);

  return (
    records.version === LEARNING_VERSION &&
    records.profileId === profileId &&
    Array.isArray(records.attempts) &&
    records.skillProgress !== null &&
    typeof records.skillProgress === "object" &&
    !Array.isArray(records.skillProgress) &&
    records.attempts.every(isValidAttempt)
  );
}

/**
 * Loads learning records for the active profile.
 *
 * Returns empty records if no saved records exist.
 *
 * @returns {LearningRecords}
 */
export function getLearningRecords() {
  try {
    const profile = getActiveProfile();

    if (!profile) {
      throw new Error("No active profile selected.");
    }

    const storageKey = getLearningStorageKey();
    const savedData = localStorage.getItem(storageKey);

    if (!savedData) {
      return createEmptyRecords(profile.id);
    }

    const records = JSON.parse(savedData);

    if (!isValidRecords(records, profile.id)) {
      console.warn("Invalid learning records. Starting with empty records.");
      return createEmptyRecords(profile.id);
    }

    return records;
  } catch (error) {
    console.warn("Could not load learning records:", error);
    throw error;
  }
}

/**
 * Saves learning records for the active profile.
 *
 * @param {LearningRecords} records
 * @returns {boolean}
 */
function saveLearningRecords(records) {
  try {
    const profile = getActiveProfile();

    if (!profile || records.profileId !== profile.id) {
      throw new Error("Learning records do not match the active profile.");
    }

    localStorage.setItem(getLearningStorageKey(), JSON.stringify(records));

    return true;
  } catch (error) {
    console.warn("Could not save learning records:", error);
    return false;
  }
}

/**
 * Records a completed learning attempt.
 *
 * The caller must explicitly identify whether the learner
 * worked independently or received support.
 *
 * @param {Object} attempt
 * @param {string} attempt.skillId
 * @param {boolean} attempt.correct
 * @param {SupportLevel} attempt.supportLevel
 * @param {string} [attempt.activityId]
 * @param {string} [attempt.problemId]
 * @param {number} [attempt.hintsUsed]
 * @param {boolean} [attempt.usedWorkedExample]
 * @param {boolean} [attempt.usedVisualAid]
 * @param {number} [attempt.attempts]
 * @returns {LearningAttempt | null}
 */
export function recordLearningAttempt({
  skillId,
  correct,
  supportLevel,
  activityId = null,
  problemId = null,
  hintsUsed = 0,
  usedWorkedExample = false,
  usedVisualAid = false,
  attempts = 1,
}) {
  // Validate the skill.
  if (!getSkillById(skillId)) {
    console.warn(`Unknown learning skill: ${skillId}`);
    return null;
  }

  // Validate required values.
  if (
    typeof correct !== "boolean" ||
    !["independent", "supported"].includes(supportLevel)
  ) {
    console.warn("Invalid learning attempt outcome.");
    return null;
  }

  if (
    !Number.isInteger(hintsUsed) ||
    hintsUsed < 0 ||
    !Number.isInteger(attempts) ||
    attempts < 1 ||
    typeof usedWorkedExample !== "boolean" ||
    typeof usedVisualAid !== "boolean"
  ) {
    console.warn("Invalid learning attempt details.");
    return null;
  }

  // Independent success cannot include hints or worked examples.
  if (supportLevel === "independent" && (hintsUsed > 0 || usedWorkedExample)) {
    console.warn(
      "An attempt using hints or worked examples cannot be independent.",
    );
    return null;
  }

  const records = getLearningRecords();

  const completedAt = new Date().toISOString();

  /** @type {LearningAttempt} */
  const newAttempt = {
    id: crypto.randomUUID(),
    skillId,
    activityId,
    problemId,
    correct,
    supportLevel,
    hintsUsed,
    usedWorkedExample,
    usedVisualAid,
    attempts,
    completedAt,
  };

  // Update historical records.
  records.attempts.push(newAttempt);

  // Initialize skill summary if necessary.
  if (!records.skillProgress[skillId]) {
    records.skillProgress[skillId] = {
      totalAttempts: 0,
      correctAttempts: 0,
      incorrectAttempts: 0,
      independentCorrectAttempts: 0,
      supportedCorrectAttempts: 0,
      lastAttemptAt: null,
    };
  }

  const progress = records.skillProgress[skillId];

  // Update summary statistics.
  progress.totalAttempts++;

  if (correct) {
    progress.correctAttempts++;

    if (supportLevel === "independent") {
      progress.independentCorrectAttempts++;
    } else {
      progress.supportedCorrectAttempts++;
    }
  } else {
    progress.incorrectAttempts++;
  }

  progress.lastAttemptAt = completedAt;

  // Return the attempt only if persistence succeeds.
  return saveLearningRecords(records) ? newAttempt : null;
}

/**
 * Returns all attempts associated with a skill.
 *
 * @param {string} skillId
 * @returns {LearningAttempt[]}
 */
export function getAttemptsBySkill(skillId) {
  return getLearningRecords().attempts.filter(
    (attempt) => attempt.skillId === skillId,
  );
}

/**
 * Returns the progress summary for a skill.
 *
 * @param {string} skillId
 * @returns {SkillProgress | null}
 */
export function getSkillProgress(skillId) {
  const records = getLearningRecords();

  return records.skillProgress[skillId] ?? null;
}

/**
 * Returns progress summaries for all skills.
 *
 * @returns {Record<string, SkillProgress>}
 */
export function getAllSkillProgress() {
  return getLearningRecords().skillProgress;
}

/**
 * Resets learning records for the active profile only.
 *
 * This does not reset game progress, rewards, or other profiles.
 *
 * @returns {boolean}
 */
export function resetLearningRecords() {
  try {
    localStorage.removeItem(getLearningStorageKey());
    return true;
  } catch (error) {
    console.warn("Could not reset learning records:", error);
    return false;
  }
}
