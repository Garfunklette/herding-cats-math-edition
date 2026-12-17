import { getSkillById, skills } from "./skills.js";
import { getSkillMastery } from "./mastery.js";

export const ADVANCEMENT_THRESHOLD = 3; // Proficient

/**
 * @typedef {Object} SkillAdvancement
 * @property {string} skillId
 * @property {boolean} unlocked
 * @property {boolean} ready
 * @property {string[]} unmetPrerequisites
 * @property {number} masteryLevel
 */

/**
 * Checks whether all prerequisites for a skill are proficient.
 *
 * @param {string} skillId
 * @returns {boolean}
 */
export function arePrerequisitesMet(skillId) {
  const skill = getSkillById(skillId);

  if (!skill) {
    return false;
  }

  return skill.prerequisites.every((prerequisiteId) => {
    const mastery = getSkillMastery(prerequisiteId);

    return mastery?.level >= ADVANCEMENT_THRESHOLD;
  });
}

/**
 * Returns prerequisites that have not yet reached Proficient.
 *
 * @param {string} skillId
 * @returns {string[]}
 */
export function getUnmetPrerequisites(skillId) {
  const skill = getSkillById(skillId);

  if (!skill) {
    return [];
  }

  return skill.prerequisites.filter((prerequisiteId) => {
    const mastery = getSkillMastery(prerequisiteId);

    return !mastery || mastery.level < ADVANCEMENT_THRESHOLD;
  });
}

/**
 * Checks whether a skill is unlocked.
 *
 * Skills without prerequisites are available immediately.
 *
 * @param {string} skillId
 * @returns {boolean}
 */
export function isSkillUnlocked(skillId) {
  const skill = getSkillById(skillId);

  if (!skill) {
    return false;
  }

  return arePrerequisitesMet(skillId);
}

/**
 * Checks whether the learner is ready to advance beyond a skill.
 *
 * @param {string} skillId
 * @returns {boolean}
 */
export function isReadyToAdvance(skillId) {
  const mastery = getSkillMastery(skillId);

  return mastery !== null && mastery.level >= ADVANCEMENT_THRESHOLD;
}

/**
 * Gets advancement information for one skill.
 *
 * @param {string} skillId
 * @returns {SkillAdvancement | null}
 */
export function getSkillAdvancement(skillId) {
  const skill = getSkillById(skillId);

  if (!skill) {
    return null;
  }

  const mastery = getSkillMastery(skillId);
  const unmetPrerequisites = getUnmetPrerequisites(skillId);

  return {
    skillId,
    unlocked: unmetPrerequisites.length === 0,
    ready: mastery.level >= ADVANCEMENT_THRESHOLD,
    unmetPrerequisites,
    masteryLevel: mastery.level,
  };
}

/**
 * Gets advancement information for every registered skill.
 *
 * @returns {SkillAdvancement[]}
 */
export function getAllSkillAdvancement() {
  return skills.map((skill) => getSkillAdvancement(skill.id));
}
