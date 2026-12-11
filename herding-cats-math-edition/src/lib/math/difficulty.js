//difficulty.js defines levels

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
