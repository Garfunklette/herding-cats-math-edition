import garden from "../../assets/hcme-background-garden.jpg";
import park from "../../assets/hcme-background-park.jpg";
import market from "../../assets/hcme-background-market.jpg";
import woods from "../../assets/hcme-background-woods.jpg";

/**
 * @typedef {Object} Habitat
 * @property {number} id
 * @property {string} name
 * @property {string} description
 * @property {string} image
 */

/** @type {Habitat[]} */
export const habitats = [
  {
    id: 1,
    name: "garden",
    description: "A lush garden filled with flowers and greenery.",
    image: garden,
  },
  {
    id: 2,
    name: "park",
    description: "A spacious park with trees and recreational facilities.",
    image: park,
  },
  {
    id: 3,
    name: "market",
    description: "A bustling market with vendors and shoppers.",
    image: market,
  },
  {
    id: 4,
    name: "woods",
    description: "A dense forest with tall trees and wildlife.",
    image: woods,
  },
];
