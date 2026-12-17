import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  validateActivityResult,
  determineSupportLevel,
  createLearningEvidence,
  recordLearningEvidence,
} from "./evidence.js";

import { getAttemptsBySkill } from "./learning-records.js";

import { createLocalStorageMock } from "./test-storage.js";

const profileState = vi.hoisted(() => ({
  activeProfile: { id: "learner-1" },
}));

vi.mock("../profiles/profile-manager.js", () => ({
  getActiveProfile: () => profileState.activeProfile,
}));

const storageMock = createLocalStorageMock();

beforeEach(() => {
  storageMock.clear();
  vi.stubGlobal("localStorage", storageMock);
  profileState.activeProfile = { id: "learner-1" };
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

  it("tracks correct operation selection separately from calculation", () => {
    recordLearningEvidence({
      ...validResult,
      skillId: "operation-selection-add-subtract",
      correct: true,
    });

    recordLearningEvidence({
      ...validResult,
      skillId: "subtraction-two-digit-regrouping",
      correct: true,
    });

    const selection = getAttemptsBySkill("operation-selection-add-subtract");
    const calculation = getAttemptsBySkill("subtraction-two-digit-regrouping");

    expect(selection[0].correct).toBe(true);
    expect(calculation[0].correct).toBe(true);
  });

  it("tracks correct operation selection when calculation is incorrect", () => {
    recordLearningEvidence({
      ...validResult,
      skillId: "operation-selection-add-subtract",
      correct: true,
    });

    recordLearningEvidence({
      ...validResult,
      skillId: "subtraction-two-digit-regrouping",
      correct: false,
    });

    expect(
      getAttemptsBySkill("operation-selection-add-subtract")[0].correct,
    ).toBe(true);

    expect(
      getAttemptsBySkill("subtraction-two-digit-regrouping")[0].correct,
    ).toBe(false);
  });

  it("tracks incorrect operation selection when calculation is correct", () => {
    recordLearningEvidence({
      ...validResult,
      skillId: "operation-selection-add-subtract",
      correct: false,
    });

    recordLearningEvidence({
      ...validResult,
      skillId: "subtraction-two-digit-regrouping",
      correct: true,
    });

    expect(
      getAttemptsBySkill("operation-selection-add-subtract")[0].correct,
    ).toBe(false);

    expect(
      getAttemptsBySkill("subtraction-two-digit-regrouping")[0].correct,
    ).toBe(true);
  });

  it("tracks support for operation selection independently from calculation", () => {
    recordLearningEvidence({
      ...validResult,
      skillId: "operation-selection-add-subtract",
      correct: true,
      hintsUsed: 1,
    });

    recordLearningEvidence({
      ...validResult,
      skillId: "subtraction-two-digit-regrouping",
      correct: true,
      hintsUsed: 0,
      usedVisualAid: true,
    });

    const selection = getAttemptsBySkill("operation-selection-add-subtract");
    const calculation = getAttemptsBySkill("subtraction-two-digit-regrouping");

    expect(selection[0].supportLevel).toBe("supported");
    expect(calculation[0].supportLevel).toBe("independent");
  });
});
