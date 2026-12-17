import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  validateActivityResult,
  determineSupportLevel,
  createLearningEvidence,
  recordLearningEvidence,
} from "./evidence.js";

import { getAttemptsBySkill } from "./learning-records.js";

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

describe("Learning evidence", () => {
  const validResult = {
    skillId: "subtraction-two-digit-regrouping",
    activityId: "regrouping-workshop",
    problemId: "sub-064-038",
    correct: true,
    hintsUsed: 0,
    usedWorkedExample: false,
    usedVisualAid: true,
    attempts: 1,
  };

  it("accepts a valid activity result", () => {
    expect(validateActivityResult(validResult)).toEqual([]);
  });

  it("rejects unknown skills", () => {
    const result = {
      ...validResult,
      skillId: "unknown-skill",
    };

    expect(validateActivityResult(result).length).toBeGreaterThan(0);
  });

  it("rejects invalid answer outcomes", () => {
    const result = {
      ...validResult,
      correct: "yes",
    };

    expect(validateActivityResult(result).length).toBeGreaterThan(0);
  });

  it("rejects negative hint counts", () => {
    const result = {
      ...validResult,
      hintsUsed: -1,
    };

    expect(validateActivityResult(result).length).toBeGreaterThan(0);
  });

  it("identifies independent work", () => {
    expect(determineSupportLevel(validResult)).toBe("independent");
  });

  it("identifies supported work when hints are used", () => {
    const result = {
      ...validResult,
      hintsUsed: 2,
    };

    expect(determineSupportLevel(result)).toBe("supported");
  });

  it("identifies supported work when a worked example is used", () => {
    const result = {
      ...validResult,
      usedWorkedExample: true,
    };

    expect(determineSupportLevel(result)).toBe("supported");
  });

  it("does not automatically penalize visual aid usage", () => {
    const result = {
      ...validResult,
      usedVisualAid: true,
    };

    expect(determineSupportLevel(result)).toBe("independent");
  });

  it("creates standardized evidence", () => {
    const evidence = createLearningEvidence(validResult);

    expect(evidence).not.toBeNull();
    expect(evidence.supportLevel).toBe("independent");
    expect(evidence.skillId).toBe(validResult.skillId);
  });

  it("returns null for invalid evidence", () => {
    const result = createLearningEvidence({
      ...validResult,
      skillId: "unknown-skill",
    });

    expect(result).toBeNull();
  });

  it("records evidence in learning records", () => {
    const attempt = recordLearningEvidence(validResult);

    expect(attempt).not.toBeNull();
    expect(attempt.correct).toBe(true);
    expect(attempt.supportLevel).toBe("independent");

    const records = getAttemptsBySkill("subtraction-two-digit-regrouping");

    expect(records).toHaveLength(1);
  });

  it("records supported evidence correctly", () => {
    const attempt = recordLearningEvidence({
      ...validResult,
      hintsUsed: 2,
    });

    expect(attempt.supportLevel).toBe("supported");
  });
});
