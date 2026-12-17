import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  getLearningRecords,
  recordLearningAttempt,
  getAttemptsBySkill,
  getSkillProgress,
  getAllSkillProgress,
  resetLearningRecords,
} from "./learning-records.js";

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

describe("Learning records", () => {
  it("creates empty learning records", () => {
    const records = getLearningRecords();

    expect(records.version).toBe(1);
    expect(records.profileId).toBe("learner-1");
    expect(records.attempts).toEqual([]);
    expect(records.skillProgress).toEqual({});
  });

  it("records a successful independent attempt", () => {
    const result = recordLearningAttempt({
      skillId: "subtraction-two-digit-regrouping",
      correct: true,
      supportLevel: "independent",
    });

    expect(result).not.toBeNull();
    expect(result.correct).toBe(true);
    expect(result.supportLevel).toBe("independent");
  });

  it("records a supported attempt", () => {
    const result = recordLearningAttempt({
      skillId: "subtraction-two-digit-regrouping",
      correct: true,
      supportLevel: "supported",
      hintsUsed: 2,
    });

    expect(result.hintsUsed).toBe(2);
    expect(result.supportLevel).toBe("supported");
  });

  it("rejects unknown skills", () => {
    const result = recordLearningAttempt({
      skillId: "unknown-skill",
      correct: true,
      supportLevel: "independent",
    });

    expect(result).toBeNull();
  });

  it("rejects invalid attempt outcomes", () => {
    const result = recordLearningAttempt({
      skillId: "subtraction-two-digit-regrouping",
      correct: "yes",
      supportLevel: "independent",
    });

    expect(result).toBeNull();
  });

  it("rejects independent attempts that use hints", () => {
    const result = recordLearningAttempt({
      skillId: "subtraction-two-digit-regrouping",
      correct: true,
      supportLevel: "independent",
      hintsUsed: 1,
    });

    expect(result).toBeNull();
  });

  it("updates skill progress summaries", () => {
    recordLearningAttempt({
      skillId: "subtraction-two-digit-regrouping",
      correct: true,
      supportLevel: "independent",
    });

    recordLearningAttempt({
      skillId: "subtraction-two-digit-regrouping",
      correct: true,
      supportLevel: "supported",
      hintsUsed: 1,
    });

    recordLearningAttempt({
      skillId: "subtraction-two-digit-regrouping",
      correct: false,
      supportLevel: "independent",
    });

    const progress = getSkillProgress("subtraction-two-digit-regrouping");

    expect(progress.totalAttempts).toBe(3);
    expect(progress.correctAttempts).toBe(2);
    expect(progress.incorrectAttempts).toBe(1);
    expect(progress.independentCorrectAttempts).toBe(1);
    expect(progress.supportedCorrectAttempts).toBe(1);
  });

  it("retrieves attempts by skill", () => {
    recordLearningAttempt({
      skillId: "subtraction-two-digit-regrouping",
      correct: true,
      supportLevel: "independent",
    });

    const attempts = getAttemptsBySkill("subtraction-two-digit-regrouping");

    expect(attempts).toHaveLength(1);
  });

  it("returns all skill progress summaries", () => {
    recordLearningAttempt({
      skillId: "subtraction-two-digit-regrouping",
      correct: true,
      supportLevel: "independent",
    });

    expect(getAllSkillProgress()).toHaveProperty(
      "subtraction-two-digit-regrouping",
    );
  });

  it("preserves records between reads", () => {
    recordLearningAttempt({
      skillId: "subtraction-two-digit-regrouping",
      correct: true,
      supportLevel: "independent",
    });

    expect(getLearningRecords().attempts).toHaveLength(1);
  });

  it("resets learning records", () => {
    recordLearningAttempt({
      skillId: "subtraction-two-digit-regrouping",
      correct: true,
      supportLevel: "independent",
    });

    expect(resetLearningRecords()).toBe(true);
    expect(getLearningRecords().attempts).toEqual([]);
  });

  it("keeps learning records separate between profiles", () => {
    // Record an attempt for Learner.
    recordLearningAttempt({
      skillId: "subtraction-two-digit-regrouping",
      correct: true,
      supportLevel: "independent",
    });

    // Switch to Development Test.
    profileState.activeProfile = { id: "development-test" };

    // Development Test starts with no records.
    expect(getLearningRecords().attempts).toHaveLength(0);

    // Record an attempt for Development Test.
    recordLearningAttempt({
      skillId: "addition-concepts",
      correct: true,
      supportLevel: "independent",
    });

    // Switch back to Learner.
    profileState.activeProfile = { id: "learner-1" };

    const learnerRecords = getLearningRecords();

    expect(learnerRecords.attempts).toHaveLength(1);
    expect(learnerRecords.attempts[0].skillId).toBe(
      "subtraction-two-digit-regrouping",
    );
  });

  it("resets only the active profile's learning records", () => {
    // Give Learner a record.
    recordLearningAttempt({
      skillId: "subtraction-two-digit-regrouping",
      correct: true,
      supportLevel: "independent",
    });

    // Switch to Development Test and give it a record.
    profileState.activeProfile = { id: "development-test" };

    recordLearningAttempt({
      skillId: "addition-concepts",
      correct: true,
      supportLevel: "independent",
    });

    // Reset Development Test.
    expect(resetLearningRecords()).toBe(true);
    expect(getLearningRecords().attempts).toHaveLength(0);

    // Switch back to Learner.
    profileState.activeProfile = { id: "learner-1" };

    // Learner's records should still exist.
    const learnerRecords = getLearningRecords();

    expect(learnerRecords.attempts).toHaveLength(1);
    expect(learnerRecords.attempts[0].skillId).toBe(
      "subtraction-two-digit-regrouping",
    );
  });
});
