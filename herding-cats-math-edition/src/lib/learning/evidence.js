/**
 * Learning evidence.
 *
 * Converts completed learning activities into standardized
 * evidence records.
 *
 * This module does not evaluate mastery or advancement.
 */

import { getSkillById } from "./skills.js";
import { recordLearningAttempt } from "./learning-records.js";

/**
 * @typedef {"independent" | "supported"} SupportLevel
 */

/**
 * @typedef {Object} ActivityResult
 * @property {string} skillId
 * @property {boolean} correct
 * @property {string | null} activityId
 * @property {string | null} problemId
 * @property {number} hintsUsed
 * @property {boolean} usedWorkedExample
 * @property {boolean} usedVisualAid
 * @property {number} attempts
 */

/**
 * @typedef {ActivityResult & {
 *   supportLevel: SupportLevel
 * }} LearningEvidence
 */

/**
 * Determines whether a value is a non-negative integer.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function isNonNegativeInteger(value) {
  return Number.isInteger(value) && value >= 0;
}

/**
 * Validates an activity result.
 *
 * @param {ActivityResult} result
 * @returns {string[]} Validation errors.
 */
export function validateActivityResult(result) {
  const errors = [];

  if (!result || typeof result !== "object") {
    return ["Activity result must be an object."];
  }

  if (!getSkillById(result.skillId)) {
    errors.push(`Unknown learning skill: "${result.skillId}".`);
  }

  if (typeof result.correct !== "boolean") {
    errors.push("Activity result must include a boolean correct value.");
  }

  if (!isNonNegativeInteger(result.hintsUsed)) {
    errors.push("hintsUsed must be a non-negative integer.");
  }

  if (!isNonNegativeInteger(result.attempts) || result.attempts < 1) {
    errors.push("attempts must be a positive integer.");
  }

  if (typeof result.usedWorkedExample !== "boolean") {
    errors.push("usedWorkedExample must be a boolean.");
  }

  if (typeof result.usedVisualAid !== "boolean") {
    errors.push("usedVisualAid must be a boolean.");
  }

  if (result.activityId !== null && typeof result.activityId !== "string") {
    errors.push("activityId must be a string or null.");
  }

  if (result.problemId !== null && typeof result.problemId !== "string") {
    errors.push("problemId must be a string or null.");
  }

  return errors;
}

/**
 * Determines whether an activity result represents
 * independent or supported work.
 *
 * Using a visual aid does not automatically mean
 * the learner required assistance.
 *
 * @param {ActivityResult} result
 * @returns {SupportLevel}
 */
export function determineSupportLevel(result) {
  if (result.hintsUsed > 0 || result.usedWorkedExample) {
    return "supported";
  }

  return "independent";
}

/**
 * Converts an activity result into standardized evidence.
 *
 * Returns null when the result is invalid.
 *
 * @param {ActivityResult} result
 * @returns {LearningEvidence | null}
 */
export function createLearningEvidence(result) {
  const errors = validateActivityResult(result);

  if (errors.length > 0) {
    console.warn("Invalid activity result:", errors);
    return null;
  }

  return {
    ...result,
    supportLevel: determineSupportLevel(result),
  };
}

/**
 * Records evidence from a completed learning activity.
 *
 * Creates standardized evidence and passes it to
 * learning-records.js for persistence.
 *
 * @param {ActivityResult} result
 * @returns {import("./learning-records.js").LearningAttempt | null}
 */
export function recordLearningEvidence(result) {
  const evidence = createLearningEvidence(result);

  if (!evidence) {
    return null;
  }

  return recordLearningAttempt({
    skillId: evidence.skillId,
    correct: evidence.correct,
    supportLevel: evidence.supportLevel,
    activityId: evidence.activityId,
    problemId: evidence.problemId,
    hintsUsed: evidence.hintsUsed,
    usedWorkedExample: evidence.usedWorkedExample,
    usedVisualAid: evidence.usedVisualAid,
    attempts: evidence.attempts,
  });
}
