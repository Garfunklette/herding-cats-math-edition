import { cats } from "../collection/cats.js";
import { habitats } from "../collection/habitats.js";

export const missions = [
  {
    id: 1,
    name: "Mission 1",
    habitat: habitats[0],
    cat: cats[0],
    problemCount: 1,
  },
  {
    id: 2,
    name: "Mission 2",
    habitat: habitats[0],
    cat: cats[1],
    problemCount: 5,
  },
  {
    id: 3,
    name: "Mission 3",
    habitat: habitats[1],
    cat: cats[2],
    problemCount: 5,
  },
  {
    id: 4,
    name: "Mission 4",
    habitat: habitats[1],
    cat: cats[3],
    problemCount: 5,
  },
  {
    id: 5,
    name: "Mission 5",
    habitat: habitats[2],
    cat: cats[4],
    problemCount: 5,
  },
  {
    id: 6,
    name: "Mission 6",
    habitat: habitats[2],
    cat: cats[5],
    problemCount: 5,
  },
  {
    id: 7,
    name: "Mission 7",
    habitat: habitats[3],
    cat: cats[6],
    problemCount: 5,
  },
  {
    id: 8,
    name: "Mission 8",
    habitat: habitats[3],
    cat: cats[7],
    problemCount: 5,
  },
];
