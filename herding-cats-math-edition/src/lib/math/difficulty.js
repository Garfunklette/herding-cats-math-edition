//difficulty.js

/**
 * @typedef {"never" | "always" | "mixed" | "standard" | "zero-ones"} RegroupingMode
 *
 * @typedef {Object} DifficultyLevel
 * @property {string} name
 * @property {RegroupingMode} regrouping
 * @property {number} [minNumber]
 * @property {number} [maxNumber]
 * @property {number} [minMinuend]
 * @property {number} [maxMinuend]
 * @property {number} [minSubtrahend]
 * @property {number} [maxSubtrahend]
 */

/** @type {Record<number, DifficultyLevel>} */
export const DIFFICULTY_LEVELS = {
  1: {
    name: "Getting Comfortable",
    regrouping: "never",
    minNumber: 20,
    maxNumber: 99,
  },

  2: {
    name: "First Exchanges",
    regrouping: "standard",
    minNumber: 20,
    maxNumber: 99,
  },

  3: {
    name: "Building Confidence",
    regrouping: "zero-ones",
    minMinuend: 40,
    maxMinuend: 99,
    minSubtrahend: 10,
    maxSubtrahend: 89,
  },

  4: {
    name: "Mixed Missions",
    regrouping: "mixed",
    minNumber: 20,
    maxNumber: 99,
  },
};
