// mastery.js

import { getSkillById, skills } from "./skills.js";
import { getAttemptsBySkill } from "./learning-records.js";

/**
 * @typedef {0 | 1 | 2 | 3 | 4} MasteryLevel
 */

/**
 * @typedef {Object} MasteryResult
 * @property {MasteryLevel} level
 * @property {string} label
 * @property {string} description
 * @property {number} totalAttempts
 * @property {number} correctAttempts
 * @property {number} independentAttempts
 * @property {number} independentCorrect
 * @property {number} supportedCorrect
 * @property {number} independentAccuracy
 */

export const MASTERY_LEVELS = {
  NOT_STARTED: 0,
  INTRODUCED: 1,
  DEVELOPING: 2,
  PROFICIENT: 3,
  MASTERED: 4,
};

const MASTERY_LABELS = {
  0: "Not started",
  1: "Introduced",
  2: "Developing",
  3: "Proficient",
  4: "Mastered",
};

const MASTERY_DESCRIPTIONS = {
  0: "This skill has not been practiced yet.",
  1: "The learner has started exploring this skill.",
  2: "The learner is building understanding and may benefit from practice or support.",
  3: "The learner is demonstrating consistent independent success.",
  4: "The learner has demonstrated sustained independent success.",
};

/**
 * Calculates mastery from a skill's attempt history.
 *
 * Mastery rules:
 * - Not started: no attempts.
 * - Introduced: at least one attempt.
 * - Developing: at least two correct attempts, including supported attempts.
 * - Proficient: at least three independent attempts, with at least 80% accuracy
 *   across the five most recent independent attempts.
 * - Mastered: at least five independent attempts, with at least five correct
 *   across the six most recent independent attempts.
 *
 * @param {import("./learning-records.js").LearningAttempt[]} attempts
 * @returns {MasteryResult}
 */
export function calculateMastery(attempts) {
  const totalAttempts = attempts.length;
  const correctAttempts = attempts.filter((attempt) => attempt.correct).length;

  const independentAttempts = attempts.filter(
    (attempt) => attempt.supportLevel === "independent",
  );

  const supportedCorrect = attempts.filter(
    (attempt) => attempt.supportLevel === "supported" && attempt.correct,
  ).length;

  const independentCorrect = independentAttempts.filter(
    (attempt) => attempt.correct,
  ).length;

  // Records are stored chronologically, so the most recent attempts are last.
  const recentIndependent = independentAttempts.slice(-6);
  const recentForProficiency = independentAttempts.slice(-5);

  const hasFiveConsecutiveCorrect =
    recentIndependent.length >= 5 &&
    recentIndependent.slice(-5).every((attempt) => attempt.correct);

  const recentProficiencyCorrect = recentForProficiency.filter(
    (attempt) => attempt.correct,
  ).length;

  const independentAccuracy =
    independentAttempts.length > 0
      ? independentCorrect / independentAttempts.length
      : 0;

  let level = MASTERY_LEVELS.NOT_STARTED;

  if (totalAttempts > 0) {
    level = MASTERY_LEVELS.INTRODUCED;
  }

  if (correctAttempts >= 2) {
    level = MASTERY_LEVELS.DEVELOPING;
  }

  if (
    recentForProficiency.length >= 3 &&
    recentProficiencyCorrect / recentForProficiency.length >= 0.8
  ) {
    level = MASTERY_LEVELS.PROFICIENT;
  }

  if (hasFiveConsecutiveCorrect) {
    level = MASTERY_LEVELS.MASTERED;
  }

  return {
    level,
    label: MASTERY_LABELS[level],
    description: MASTERY_DESCRIPTIONS[level],
    totalAttempts,
    correctAttempts,
    independentAttempts: independentAttempts.length,
    independentCorrect,
    supportedCorrect,
    independentAccuracy,
  };
}

/**
 * Gets the current mastery result for one skill.
 *
 * @param {string} skillId
 * @returns {(MasteryResult & {skillId: string, skillName: string}) | null}
 */
export function getSkillMastery(skillId) {
  const skill = getSkillById(skillId);

  if (!skill) {
    return null;
  }

  const result = calculateMastery(getAttemptsBySkill(skillId));

  return {
    skillId,
    skillName: skill.name,
    ...result,
  };
}

/**
 * Gets mastery results for every registered skill.
 *
 * @returns {(MasteryResult & {skillId: string, skillName: string, trackId: string})[]}
 */
export function getAllSkillMastery() {
  return skills.map((skill) => ({
    ...getSkillMastery(skill.id),
    trackId: skill.trackId,
  }));
}
