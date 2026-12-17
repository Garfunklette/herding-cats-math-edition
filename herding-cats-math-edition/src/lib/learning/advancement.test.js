import { describe, it, expect, beforeEach, vi } from "vitest";

import {
  arePrerequisitesMet,
  getUnmetPrerequisites,
  isSkillUnlocked,
  isReadyToAdvance,
  getSkillAdvancement,
  getAllSkillAdvancement,
} from "./advancement.js";

import { recordLearningAttempt } from "./learning-records.js";
import { resetLearningRecords } from "./learning-records.js";

function recordSuccessfulAttempts(skillId, count = 3) {
  for (let i = 0; i < count; i++) {
    recordLearningAttempt({
      skillId,
      activityId: "test-activity",
      problemId: `problem-${i}`,
      correct: true,
      supportLevel: "independent",
      hintsUsed: 0,
      usedWorkedExample: false,
      usedVisualAid: false,
      attempts: 1,
    });
  }
}

const storage = new Map();

beforeEach(() => {
  storage.clear();

  vi.stubGlobal("localStorage", {
    getItem: (key) => storage.get(key) ?? null,

    setItem: (key, value) => {
      storage.set(key, String(value));
    },

    removeItem: (key) => {
      storage.delete(key);
    },
  });
});

describe("skill advancement", () => {
  it("returns false for an unknown skill", () => {
    expect(isSkillUnlocked("unknown-skill")).toBe(false);
  });

  it("unlocks skills without prerequisites", () => {
    expect(isSkillUnlocked("number-recognition")).toBe(true);
  });

  it("does not unlock a skill when prerequisites are incomplete", () => {
    expect(isSkillUnlocked("place-value-tens-ones")).toBe(false);
  });

  it("identifies unmet prerequisites", () => {
    expect(getUnmetPrerequisites("place-value-tens-ones")).toContain(
      "number-recognition",
    );
  });

  it("recognizes completed prerequisites", () => {
    recordSuccessfulAttempts("number-recognition");

    expect(arePrerequisitesMet("place-value-tens-ones")).toBe(true);
  });

  it("unlocks a skill after its prerequisites reach Proficient", () => {
    recordSuccessfulAttempts("number-recognition");

    expect(isSkillUnlocked("place-value-tens-ones")).toBe(true);
  });

  it("does not consider a skill ready before Proficient", () => {
    expect(isReadyToAdvance("number-recognition")).toBe(false);
  });

  it("considers a skill ready after Proficient", () => {
    recordSuccessfulAttempts("number-recognition");

    expect(isReadyToAdvance("number-recognition")).toBe(true);
  });

  it("returns advancement information for a skill", () => {
    const result = getSkillAdvancement("number-recognition");

    expect(result).not.toBeNull();
    expect(result.unlocked).toBe(true);
    expect(result.ready).toBe(false);
    expect(result.masteryLevel).toBe(0);
  });

  it("returns null for an unknown skill", () => {
    expect(getSkillAdvancement("unknown-skill")).toBeNull();
  });

  it("returns advancement information for all skills", () => {
    const results = getAllSkillAdvancement();

    expect(results.length).toBeGreaterThan(0);
    expect(results.every((result) => result !== null)).toBe(true);
  });
});
