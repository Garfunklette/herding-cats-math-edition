//cats.js

/**
 * @typedef {Object} Cat
 * @property {number} id
 * @property {string} name
 * @property {"large" | "medium" | "small"} size
 * @property {string} description
 */

/** @type {Cat[]} */
export const cats = [
  { id: 1, name: "Jumpy", size: "large", description: "Orange and white" },
  { id: 2, name: "Rubber", size: "large", description: "White and orange" },
  { id: 3, name: "Socks", size: "large", description: "Black with white paws" },
  {
    id: 4,
    name: "Jingles",
    size: "large",
    description: "Brown with a bell on his collar",
  },
  {
    id: 5,
    name: "Tiger",
    size: "medium",
    description: "Striped brown, orange, white, and black",
  },
  {
    id: 6,
    name: "Fuzzy",
    size: "medium",
    description: "Gray with a fluffy tail",
  },
  {
    id: 7,
    name: "Maurecia",
    size: "small",
    description: "Orange tabby with green eyes",
  },
  {
    id: 8,
    name: "Pickles",
    size: "small",
    description: "White with blue eyes",
  },
];
