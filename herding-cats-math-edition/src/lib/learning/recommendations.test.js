import { describe, it, expect, beforeEach, vi } from "vitest";

import {
  getSkillRecommendations,
  getNextRecommendation,
} from "./recommendations.js";

import { createLocalStorageMock } from "./test-storage.js";

import { recordLearningAttempt } from "./learning-records.js";
const storageMock = createLocalStorageMock();

beforeEach(() => {
  storageMock.clear();
  vi.stubGlobal("localStorage", storageMock);
});

function recordAttempts(skillId, count, options = {}) {
  const { correct = true, supportLevel = "independent" } = options;

  for (let i = 0; i < count; i++) {
    recordLearningAttempt({
      skillId,
      activityId: "test-activity",
      problemId: `problem-${i}`,
      correct,
      supportLevel,
      hintsUsed: supportLevel === "supported" ? 1 : 0,
      usedWorkedExample: false,
      usedVisualAid: false,
      attempts: 1,
    });
  }
}

function makeSkillProficient(skillId) {
  recordAttempts(skillId, 3);
}

describe("skill recommendations", () => {
  it("returns recommendations for unlocked skills", () => {
    const results = getSkillRecommendations();

    expect(results.length).toBeGreaterThan(0);
  });

  it("recommends newly available skills", () => {
    const results = getSkillRecommendations();

    expect(
      results.some(
        (recommendation) =>
          recommendation.skillId === "number-recognition" &&
          recommendation.type === "new",
      ),
    ).toBe(true);
  });

  it("does not recommend locked skills", () => {
    const results = getSkillRecommendations();

    expect(
      results.some(
        (recommendation) => recommendation.skillId === "place-value-tens-ones",
      ),
    ).toBe(false);
  });

  it("recommends practice for developing skills", () => {
    recordAttempts("number-recognition", 2, {
      supportLevel: "supported",
    });

    const results = getSkillRecommendations();

    const recommendation = results.find(
      (item) => item.skillId === "number-recognition",
    );

    expect(recommendation.type).toBe("practice");
  });

  it("recommends advancement for proficient skills", () => {
    recordAttempts("number-recognition", 3);

    const results = getSkillRecommendations();

    const recommendation = results.find(
      (item) => item.skillId === "number-recognition",
    );

    expect(recommendation.type).toBe("advance");
  });

  it("does not recommend mastered skills", () => {
    recordAttempts("number-recognition", 5);

    const results = getSkillRecommendations();

    expect(results.some((item) => item.skillId === "number-recognition")).toBe(
      false,
    );
  });

  it("prioritizes practice over advancement and new skills", () => {
    recordAttempts("number-recognition", 3);
    recordAttempts("addition-concepts", 2, {
      supportLevel: "supported",
    });

    const results = getSkillRecommendations();

    const practiceIndex = results.findIndex(
      (item) => item.skillId === "addition-concepts",
    );

    const advanceIndex = results.findIndex(
      (item) => item.skillId === "number-recognition",
    );

    expect(practiceIndex).toBeLessThan(advanceIndex);
  });

  it("filters recommendations by track", () => {
    makeSkillProficient("number-recognition");

    const results = getSkillRecommendations({
      trackId: "addition",
    });

    expect(results.length).toBeGreaterThan(0);

    expect(
      results.every((recommendation) => recommendation.trackId === "addition"),
    ).toBe(true);
  });

  it("limits the number of recommendations", () => {
    makeSkillProficient("number-recognition");

    const results = getSkillRecommendations({ limit: 2 });

    expect(results).toHaveLength(2);
  });

  it("returns the highest-priority recommendation", () => {
    makeSkillProficient("number-recognition");

    recordAttempts("addition-concepts", 2, {
      supportLevel: "supported",
    });

    const result = getNextRecommendation();

    expect(result).not.toBeNull();
    expect(result.type).toBe("practice");
    expect(result.skillId).toBe("addition-concepts");
  });

  it("returns null when no recommendations exist in a track", () => {
    recordAttempts("number-recognition", 5);

    // All remaining recommendations in this track may still exist.
    // Use an unknown track to verify the empty result.
    expect(getNextRecommendation({ trackId: "unknown-track" })).toBeNull();
  });
});
