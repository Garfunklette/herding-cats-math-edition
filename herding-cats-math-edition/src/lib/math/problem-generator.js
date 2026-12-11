//problem-generator.js

import { calculateSolution } from "./regrouping.js";
import { DIFFICULTY_LEVELS } from "./difficulty.js";

/**
 * @typedef {import("./regrouping.js").SubtractionSolution} SubtractionSolution
 *
 * @typedef {Object} SubtractionProblem
 * @property {number} firstNumber
 * @property {number} secondNumber
 * @property {number} answer
 * @property {boolean} requiresRegrouping
 * @property {SubtractionSolution["steps"]} steps
 */

/** @returns {SubtractionProblem} */
export function generateSubtractionProblem({
  difficulty = 1,
  minMinuend,
  maxMinuend,
  minSubtrahend,
  maxSubtrahend,
  regrouping,
} = {}) {
  const settings = DIFFICULTY_LEVELS[difficulty];

  if (!settings) {
    throw new Error(`Invalid difficulty level: ${difficulty}`);
  }

  const firstMin = minMinuend ?? settings.minMinuend ?? settings.minNumber;
  const firstMax = maxMinuend ?? settings.maxMinuend ?? settings.maxNumber;
  const secondMin =
    minSubtrahend ?? settings.minSubtrahend ?? settings.minNumber;
  const secondMax =
    maxSubtrahend ?? settings.maxSubtrahend ?? settings.maxNumber;

  const selectedRegrouping = regrouping ?? settings.regrouping;

  const validModes = ["never", "always", "mixed", "standard", "zero-ones"];

  if (!validModes.includes(selectedRegrouping)) {
    throw new Error("Invalid regrouping mode.");
  }

  const validProblems = [];

  for (let firstNumber = firstMin; firstNumber <= firstMax; firstNumber++) {
    for (
      let secondNumber = secondMin;
      secondNumber <= secondMax;
      secondNumber++
    ) {
      if (secondNumber > firstNumber) continue;

      const firstOnes = firstNumber % 10;
      const secondOnes = secondNumber % 10;

      const requiresRegrouping = firstOnes < secondOnes;

      const isStandardRegrouping = requiresRegrouping && firstOnes > 0;

      const isZeroOnesRegrouping = firstOnes === 0 && secondOnes > 0;

      if (selectedRegrouping === "never" && requiresRegrouping) continue;

      if (selectedRegrouping === "always" && !requiresRegrouping) continue;

      if (selectedRegrouping === "standard" && !isStandardRegrouping) {
        continue;
      }

      if (selectedRegrouping === "zero-ones" && !isZeroOnesRegrouping) {
        continue;
      }

      validProblems.push({ firstNumber, secondNumber });
    }
  }

  if (validProblems.length === 0) {
    throw new Error("No problems match the requested constraints.");
  }

  const selected =
    validProblems[Math.floor(Math.random() * validProblems.length)];

  const solution = calculateSolution(
    selected.firstNumber,
    selected.secondNumber,
  );

  return {
    ...selected,
    ...solution,
  };
}
