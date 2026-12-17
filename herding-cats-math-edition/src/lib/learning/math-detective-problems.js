/**
 * Math Detective problem bank.
 *
 * Each mystery presents a situation that requires the learner
 * to choose an operation before seeing the equation.
 */

/**
 * @typedef {"addition" | "subtraction"} Operation
 */

/**
 * @typedef {Object} MathDetectiveProblem
 * @property {string} id
 * @property {string} story
 * @property {Operation} operation
 * @property {number} firstNumber
 * @property {number} secondNumber
 * @property {number} answer
 * @property {string} hint
 * @property {string} explanation
 * @property {string} mysteryType
 */

/** @type {MathDetectiveProblem[]} */
export const mathDetectiveProblems = [
  // Combining two groups
  {
    id: "detective-combine-cats",
    story:
      "Four cats are playing in the garden. Three more cats come to join them. How many cats are playing in the garden now?",
    operation: "addition",
    firstNumber: 4,
    secondNumber: 3,
    answer: 7,
    hint: "Think about what happens when two groups join together.",
    explanation: "The cats joined together, so we combine the two groups.",
    mysteryType: "combine",
  },

  // Taking away
  {
    id: "detective-fish-snack",
    story:
      "There are 12 fish treats in a basket. The cats eat 5 of them. How many fish treats are left?",
    operation: "subtraction",
    firstNumber: 12,
    secondNumber: 5,
    answer: 7,
    hint: "Some treats were eaten. Are there more or fewer treats now?",
    explanation:
      "The cats ate some treats, so we take those treats away from the starting amount.",
    mysteryType: "take-away",
  },

  // Finding the difference
  {
    id: "detective-cat-comparison",
    story:
      "Six cats are napping under a tree. Ten cats are playing nearby. How many more cats are playing than napping?",
    operation: "subtraction",
    firstNumber: 10,
    secondNumber: 6,
    answer: 4,
    hint: "We already know both group sizes. Think about how to find the difference.",
    explanation:
      "We compare the two groups to find how many more cats are playing.",
    mysteryType: "comparison",
  },

  // Finding a missing group
  {
    id: "detective-missing-cats",
    story:
      "Five cats were already at the sanctuary. Some more cats arrived. Now there are 11 cats. How many cats arrived?",
    operation: "subtraction",
    firstNumber: 11,
    secondNumber: 5,
    answer: 6,
    hint: "You know the total and how many were there at first. What part is missing?",
    explanation:
      "We know the total and the starting group. Subtraction helps us find the missing group.",
    mysteryType: "missing-addend",
  },

  // Combining two groups
  {
    id: "detective-flower-garden",
    story:
      "There are 8 yellow flowers and 7 purple flowers in the garden. How many flowers are there altogether?",
    operation: "addition",
    firstNumber: 8,
    secondNumber: 7,
    answer: 15,
    hint: "Think about what happens when we put both groups together.",
    explanation: "We combine the yellow and purple flowers to find the total.",
    mysteryType: "combine",
  },

  // Finding the difference
  {
    id: "detective-bird-comparison",
    story:
      "Nine birds are sitting in one tree. Four birds are sitting in another tree. How many more birds are in the first tree?",
    operation: "subtraction",
    firstNumber: 9,
    secondNumber: 4,
    answer: 5,
    hint: "Think about how to compare two groups.",
    explanation:
      "We subtract the smaller group from the larger group to find the difference.",
    mysteryType: "comparison",
  },

  // Taking away
  {
    id: "detective-lost-balls",
    story:
      "There are 16 play balls in the yard. The cats roll 7 balls into the bushes. How many balls are still in the yard?",
    operation: "subtraction",
    firstNumber: 16,
    secondNumber: 7,
    answer: 9,
    hint: "Some balls are no longer in the yard. What does that tell us?",
    explanation:
      "We take away the balls that rolled into the bushes from the starting amount.",
    mysteryType: "take-away",
  },

  // Missing addend
  {
    id: "detective-missing-fish",
    story:
      "The sanctuary needs 14 fish treats for a celebration. There are already 9 treats. How many more treats are needed?",
    operation: "subtraction",
    firstNumber: 14,
    secondNumber: 9,
    answer: 5,
    hint: "Think about the difference between what is needed and what is already there.",
    explanation:
      "We know the goal and the amount already available. Subtraction finds how many more are needed.",
    mysteryType: "missing-addend",
  },
];

/**
 * Returns a shuffled selection of mysteries.
 *
 * @param {number} count
 * @returns {MathDetectiveProblem[]}
 */
export function getMathDetectiveProblems(count = 5) {
  const shuffled = [...mathDetectiveProblems];

  // Fisher-Yates shuffle
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, Math.min(count, shuffled.length));
}
