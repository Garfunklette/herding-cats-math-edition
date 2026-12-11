//missions.js file

import { cats } from "../collection/cats.js";
import { habitats } from "../collection/habitats.js";

/**
 * @typedef {import("../collection/cats.js").Cat} Cat
 * @typedef {import("../collection/habitats.js").Habitat} Habitat
 *
 * @typedef {Object} Mission
 * @property {number} id
 * @property {string} name
 * @property {Habitat} habitat
 * @property {Cat} cat
 * @property {number} fishRewardFirst
 * @property {number} fishRewardRepeat
 * @property {number} problemCount
 * @property {number} difficulty
 */

/** @type {Mission[]} */
export const missions = [
  {
    id: 1,
    name: "Mission 1",
    habitat: habitats[0],
    cat: cats[0],
    fishRewardFirst: 5,
    fishRewardRepeat: 1,
    problemCount: 3,
    difficulty: 1,
  },
  {
    id: 2,
    name: "Mission 2",
    habitat: habitats[0],
    cat: cats[1],
    fishRewardFirst: 5,
    fishRewardRepeat: 1,
    problemCount: 5,
    difficulty: 1,
  },
  {
    id: 3,
    name: "Mission 3",
    habitat: habitats[1],
    cat: cats[2],
    fishRewardFirst: 5,
    fishRewardRepeat: 1,
    problemCount: 5,
    difficulty: 2,
  },
  {
    id: 4,
    name: "Mission 4",
    habitat: habitats[1],
    cat: cats[3],
    fishRewardFirst: 5,
    fishRewardRepeat: 1,
    problemCount: 5,
    difficulty: 2,
  },
  {
    id: 5,
    name: "Mission 5",
    habitat: habitats[2],
    cat: cats[4],
    fishRewardFirst: 5,
    fishRewardRepeat: 1,
    problemCount: 7,
    difficulty: 3,
  },
  {
    id: 6,
    name: "Mission 6",
    habitat: habitats[2],
    cat: cats[5],
    fishRewardFirst: 5,
    fishRewardRepeat: 1,
    problemCount: 7,
    difficulty: 3,
  },
  {
    id: 7,
    name: "Mission 7",
    habitat: habitats[3],
    cat: cats[6],
    fishRewardFirst: 5,
    fishRewardRepeat: 1,
    problemCount: 8,
    difficulty: 4,
  },
  {
    id: 8,
    name: "Mission 8",
    habitat: habitats[3],
    cat: cats[7],
    fishRewardFirst: 5,
    fishRewardRepeat: 1,
    problemCount: 8,
    difficulty: 4,
  },
];

/** @type {{ habitat: Habitat, missions: Mission[] }[]} */
export const missionGroups = habitats.map(
  /** @param {Habitat} habitat */
  (habitat) => ({
    habitat,
    missions: missions.filter(
      /** @param {Mission} mission */
      (mission) => mission.habitat.id === habitat.id,
    ),
  }),
);
