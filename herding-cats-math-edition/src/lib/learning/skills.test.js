import { describe, expect, it } from "vitest";

import {
  skills,
  learningTracks,
  getSkillById,
  getSkillsByTrack,
  getSkillPrerequisites,
  getTrackById,
  validateSkillRegistry,
} from "./skills.js";

describe("Learning skill registry", () => {
  it("contains unique skill IDs", () => {
    const ids = skills.map((skill) => skill.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("contains valid track references", () => {
    expect(validateSkillRegistry()).toEqual([]);
  });

  it("retrieves a skill by ID", () => {
    expect(getSkillById("subtraction-two-digit-regrouping")).toBeDefined();
  });

  it("returns undefined for unknown skills", () => {
    expect(getSkillById("unknown-skill")).toBeUndefined();
  });

  it("retrieves skills by track", () => {
    const result = getSkillsByTrack("subtraction");

    expect(result.length).toBeGreaterThan(0);
    expect(result.every((skill) => skill.trackId === "subtraction")).toBe(true);
  });

  it("retrieves skill prerequisites", () => {
    const result = getSkillPrerequisites("subtraction-two-digit-regrouping");

    expect(result.map((skill) => skill.id)).toContain(
      "subtraction-two-digit-no-regrouping",
    );
  });

  it("retrieves learning tracks", () => {
    expect(getTrackById("multiplication")).toBeDefined();
  });

  it("returns an empty array for unknown tracks", () => {
    expect(getSkillsByTrack("unknown-track")).toEqual([]);
  });
});
