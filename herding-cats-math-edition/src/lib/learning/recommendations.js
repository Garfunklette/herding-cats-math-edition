// recommendations.js

import { skills } from "./skills.js";
import { getAllSkillAdvancement } from "./advancement.js";

const RECOMMENDATION_PRIORITY = {
  practice: 1,
  advance: 2,
  new: 3,
};

/**
 * @typedef {"practice" | "advance" | "new"} RecommendationType
 */

/**
 * @typedef {Object} SkillRecommendation
 * @property {string} skillId
 * @property {string} skillName
 * @property {string} trackId
 * @property {RecommendationType} type
 * @property {number} priority
 * @property {number} masteryLevel
 * @property {string} reason
 */

/**
 * Creates a recommendation for an individual skill.
 *
 * @param {Object} skill
 * @param {Object} advancement
 * @returns {SkillRecommendation | null}
 */
function createRecommendation(skill, advancement) {
  if (!advancement.unlocked) {
    return null;
  }

  const { masteryLevel } = advancement;

  if (masteryLevel === 1 || masteryLevel === 2) {
    return {
      skillId: skill.id,
      skillName: skill.name,
      trackId: skill.trackId,
      type: "practice",
      priority: RECOMMENDATION_PRIORITY.practice,
      masteryLevel,
      reason: "Keep practicing to build confidence with this skill.",
    };
  }

  if (masteryLevel === 3) {
    return {
      skillId: skill.id,
      skillName: skill.name,
      trackId: skill.trackId,
      type: "advance",
      priority: RECOMMENDATION_PRIORITY.advance,
      masteryLevel,
      reason:
        "You've demonstrated proficiency. You can explore the next skill.",
    };
  }

  if (masteryLevel === 0) {
    return {
      skillId: skill.id,
      skillName: skill.name,
      trackId: skill.trackId,
      type: "new",
      priority: RECOMMENDATION_PRIORITY.new,
      masteryLevel,
      reason: "This skill is available to explore.",
    };
  }

  // Mastered skills are available for review, but aren't prioritized.
  return null;
}

/**
 * Gets recommendations for all unlocked skills.
 *
 * Recommendations are sorted by priority:
 * 1. Skills that need more practice.
 * 2. Skills ready for advancement.
 * 3. Newly available skills.
 *
 * @param {Object} [options]
 * @param {string} [options.trackId]
 * @param {number} [options.limit]
 * @returns {SkillRecommendation[]}
 */
export function getSkillRecommendations(options = {}) {
  const { trackId, limit } = options;

  const validLimit = Number.isInteger(limit) && limit >= 0 ? limit : undefined;

  const advancementResults = getAllSkillAdvancement();

  const recommendations = skills
    .filter((skill) => !trackId || skill.trackId === trackId)
    .map((skill) => {
      const advancement = advancementResults.find(
        (result) => result.skillId === skill.id,
      );

      if (!advancement) {
        return null;
      }

      return createRecommendation(skill, advancement);
    })
    .filter((recommendation) => recommendation !== null)
    .sort((a, b) => {
      return a.priority - b.priority || a.skillName.localeCompare(b.skillName);
    });

  return validLimit === undefined
    ? recommendations
    : recommendations.slice(0, validLimit);
}

/**
 * Gets the highest-priority recommendation, if one exists.
 *
 * @param {Object} [options]
 * @param {string} [options.trackId]
 * @returns {SkillRecommendation | null}
 */
export function getNextRecommendation(options = {}) {
  return (
    getSkillRecommendations({
      trackId: options.trackId,
      limit: 1,
    })[0] ?? null
  );
}
