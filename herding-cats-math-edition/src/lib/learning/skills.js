//skills.js
/**
 * Learning skill registry.
 *
 * Defines the skills available throughout Herding Cats: Math Edition.
 *
 * This module contains static curriculum definitions only.
 * Individual learner progress belongs in learning-records.js.
 */

/**
 * @typedef {Object} LearningSkill
 * @property {string} id Unique, permanent skill identifier.
 * @property {string} trackId Learning track identifier.
 * @property {string} name Display name.
 * @property {string} description Explanation of the skill.
 * @property {string[]} prerequisites Skills required before advancement.
 * @property {string[]} activities Activities that can teach or assess this skill.
 */

/**
 * @typedef {Object} LearningTrack
 * @property {string} id Unique track identifier.
 * @property {string} name Display name.
 * @property {string} description Track description.
 */

/**
 * Primary learning tracks.
 *
 * Tracks organize skills, not learner progress.
 *
 * @type {LearningTrack[]}
 */
export const learningTracks = [
  {
    id: "number-sense",
    name: "Number Sense",
    description: "Understanding numbers, quantities, and place value.",
  },
  {
    id: "addition",
    name: "Addition",
    description: "Combining quantities and adding numbers.",
  },
  {
    id: "subtraction",
    name: "Subtraction",
    description: "Taking away, comparing, and subtracting numbers.",
  },
  {
    id: "multiplication",
    name: "Multiplication",
    description: "Understanding equal groups, arrays, and multiplication.",
  },
  {
    id: "math-detective",
    name: "Math Detective",
    description: "Understanding problems and selecting appropriate operations.",
  },
];

/**
 * Available learning skills.
 *
 * Prerequisites describe conceptual dependencies.
 * Multiple prerequisites mean all listed skills are required
 * for independent advancement.
 *
 * Activities are identifiers for learning activities.
 *
 * @type {LearningSkill[]}
 */
export const skills = [
  // ----------------------------------------
  // Number Sense
  // ----------------------------------------

  {
    id: "number-recognition",
    trackId: "number-sense",
    name: "Number Recognition",
    description: "Recognizes and understands whole numbers.",
    prerequisites: [],
    activities: ["number-practice"],
  },

  {
    id: "place-value-tens-ones",
    trackId: "number-sense",
    name: "Tens and Ones",
    description: "Understands two-digit numbers as groups of tens and ones.",
    prerequisites: ["number-recognition"],
    activities: ["place-value-workshop", "place-value-practice"],
  },

  // ----------------------------------------
  // Addition
  // ----------------------------------------

  {
    id: "addition-concepts",
    trackId: "addition",
    name: "Understanding Addition",
    description: "Understands addition as combining quantities.",
    prerequisites: ["number-recognition"],
    activities: ["addition-workshop", "addition-practice"],
  },

  {
    id: "addition-within-20",
    trackId: "addition",
    name: "Addition Within 20",
    description: "Adds whole numbers with sums up to 20.",
    prerequisites: ["addition-concepts"],
    activities: ["addition-practice"],
  },

  {
    id: "addition-two-digit-no-regrouping",
    trackId: "addition",
    name: "Two-Digit Addition",
    description: "Adds two-digit numbers without regrouping.",
    prerequisites: ["addition-within-20", "place-value-tens-ones"],
    activities: ["addition-workshop", "addition-practice"],
  },

  {
    id: "addition-two-digit-regrouping",
    trackId: "addition",
    name: "Addition With Regrouping",
    description: "Regroups ten ones into one ten when adding.",
    prerequisites: ["addition-two-digit-no-regrouping"],
    activities: ["addition-regrouping-workshop", "addition-practice"],
  },

  // ----------------------------------------
  // Subtraction
  // ----------------------------------------

  {
    id: "subtraction-concepts",
    trackId: "subtraction",
    name: "Understanding Subtraction",
    description:
      "Understands subtraction as taking away and finding differences.",
    prerequisites: ["number-recognition"],
    activities: ["subtraction-workshop", "subtraction-practice"],
  },

  {
    id: "subtraction-within-20",
    trackId: "subtraction",
    name: "Subtraction Within 20",
    description: "Subtracts whole numbers within 20.",
    prerequisites: ["subtraction-concepts"],
    activities: ["subtraction-practice"],
  },

  {
    id: "subtraction-two-digit-no-regrouping",
    trackId: "subtraction",
    name: "Two-Digit Subtraction",
    description: "Subtracts two-digit numbers without regrouping.",
    prerequisites: ["subtraction-within-20", "place-value-tens-ones"],
    activities: ["subtraction-workshop", "subtraction-practice"],
  },

  {
    id: "subtraction-two-digit-regrouping",
    trackId: "subtraction",
    name: "Subtraction With Regrouping",
    description: "Exchanges one ten for ten ones when subtracting.",
    prerequisites: ["subtraction-two-digit-no-regrouping"],
    activities: ["regrouping-workshop", "subtraction-practice"],
  },

  {
    id: "subtraction-regrouping-independent",
    trackId: "subtraction",
    name: "Independent Regrouping",
    description:
      "Solves regrouping problems independently without relying on visual guidance.",
    prerequisites: ["subtraction-two-digit-regrouping"],
    activities: ["subtraction-practice", "independent-practice"],
  },

  // ----------------------------------------
  // Multiplication
  // ----------------------------------------

  {
    id: "multiplication-concepts",
    trackId: "multiplication",
    name: "Understanding Multiplication",
    description: "Understands multiplication as combining equal groups.",
    prerequisites: ["addition-concepts"],
    activities: ["multiplication-workshop", "multiplication-practice"],
  },

  {
    id: "multiplication-arrays",
    trackId: "multiplication",
    name: "Multiplication Arrays",
    description: "Represents multiplication using rows and columns.",
    prerequisites: ["multiplication-concepts"],
    activities: ["multiplication-array-workshop", "multiplication-practice"],
  },

  {
    id: "multiplication-repeated-addition",
    trackId: "multiplication",
    name: "Repeated Addition",
    description: "Connects multiplication to repeated addition.",
    prerequisites: ["multiplication-concepts"],
    activities: ["multiplication-workshop", "multiplication-practice"],
  },

  {
    id: "multiplication-basic-facts",
    trackId: "multiplication",
    name: "Multiplication Facts",
    description:
      "Solves basic multiplication problems using conceptual understanding and strategies.",
    prerequisites: [
      "multiplication-arrays",
      "multiplication-repeated-addition",
    ],
    activities: ["multiplication-practice"],
  },

  // ----------------------------------------
  // Math Detective
  // ----------------------------------------

  {
    id: "operation-selection-add-subtract",
    trackId: "math-detective",
    name: "Choosing Addition or Subtraction",
    description:
      "Identifies whether a problem situation calls for addition or subtraction.",
    prerequisites: ["addition-concepts", "subtraction-concepts"],
    activities: ["operation-selection-workshop", "word-problem-practice"],
  },

  {
    id: "operation-selection-multiplication",
    trackId: "math-detective",
    name: "Recognizing Multiplication",
    description:
      "Recognizes situations involving equal groups and multiplication.",
    prerequisites: ["multiplication-concepts"],
    activities: ["operation-selection-workshop", "word-problem-practice"],
  },
];

/**
 * Internal lookup map for efficient skill retrieval.
 */
const skillsById = new Map(skills.map((skill) => [skill.id, skill]));

/**
 * Returns a skill by its unique identifier.
 *
 * @param {string} skillId
 * @returns {LearningSkill | undefined}
 */
export function getSkillById(skillId) {
  return skillsById.get(skillId);
}

/**
 * Returns all skills belonging to a learning track.
 *
 * @param {string} trackId
 * @returns {LearningSkill[]}
 */
export function getSkillsByTrack(trackId) {
  return skills.filter((skill) => skill.trackId === trackId);
}

/**
 * Returns a learning track by its identifier.
 *
 * @param {string} trackId
 * @returns {LearningTrack | undefined}
 */
export function getTrackById(trackId) {
  return learningTracks.find((track) => track.id === trackId);
}

/**
 * Returns the prerequisites for a skill.
 *
 * @param {string} skillId
 * @returns {LearningSkill[]}
 */
export function getSkillPrerequisites(skillId) {
  const skill = getSkillById(skillId);

  if (!skill) return [];

  return skill.prerequisites.map((id) => getSkillById(id)).filter(Boolean);
}

/**
 * Validates the skill registry.
 *
 * Intended for development and automated tests.
 *
 * @returns {string[]} Validation errors.
 */
export function validateSkillRegistry() {
  const errors = [];
  const skillIds = new Set(skills.map((skill) => skill.id));
  const trackIds = new Set(learningTracks.map((track) => track.id));

  if (skillIds.size !== skills.length) {
    errors.push("Duplicate skill IDs found.");
  }

  if (trackIds.size !== learningTracks.length) {
    errors.push("Duplicate learning track IDs found.");
  }

  for (const skill of skills) {
    if (!trackIds.has(skill.trackId)) {
      errors.push(
        `Skill "${skill.id}" references unknown track "${skill.trackId}".`,
      );
    }

    for (const prerequisiteId of skill.prerequisites) {
      if (!skillIds.has(prerequisiteId)) {
        errors.push(
          `Skill "${skill.id}" references unknown prerequisite "${prerequisiteId}".`,
        );
      }

      if (skill.id === prerequisiteId) {
        errors.push(`Skill "${skill.id}" cannot require itself.`);
      }
    }
  }

  return errors;
}
