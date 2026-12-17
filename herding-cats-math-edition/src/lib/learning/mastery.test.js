import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  calculateMastery,
  getSkillMastery,
  getAllSkillMastery,
} from "./mastery.js";
import { createLocalStorageMock } from "./test-storage.js";

const storageMock = createLocalStorageMock();

beforeEach(() => {
  storageMock.clear();
  vi.stubGlobal("localStorage", storageMock);
});

function makeAttempt({
  correct = true,
  supportLevel = "independent",
  problemId = null,
} = {}) {
  return {
    id: `attempt-${Math.random()}`,
    skillId: "addition-within-20",
    activityId: "test-activity",
    problemId,
    correct,
    supportLevel,
    hintsUsed: supportLevel === "supported" ? 1 : 0,
    usedWorkedExample: false,
    usedVisualAid: false,
    attempts: 1,
    completedAt: new Date().toISOString(),
  };
}

describe("calculateMastery", () => {
  it("returns Not started when there are no attempts", () => {
    const result = calculateMastery([]);

    expect(result.level).toBe(0);
    expect(result.label).toBe("Not started");
  });

  it("returns Introduced after an unsuccessful attempt", () => {
    const result = calculateMastery([makeAttempt({ correct: false })]);

    expect(result.level).toBe(1);
  });

  it("counts supported success toward Developing", () => {
    const result = calculateMastery([
      makeAttempt({ supportLevel: "supported" }),
      makeAttempt({ supportLevel: "supported" }),
    ]);

    expect(result.level).toBe(2);
    expect(result.supportedCorrect).toBe(2);
  });

  it("does not count supported success toward Proficient", () => {
    const result = calculateMastery([
      makeAttempt({ supportLevel: "supported" }),
      makeAttempt({ supportLevel: "supported" }),
      makeAttempt({ supportLevel: "supported" }),
      makeAttempt({ supportLevel: "supported" }),
    ]);

    expect(result.level).toBe(2);
  });

  it("returns Proficient after consistent independent success", () => {
    const result = calculateMastery([
      makeAttempt(),
      makeAttempt(),
      makeAttempt(),
    ]);

    expect(result.level).toBe(3);
  });

  it("does not return Proficient when recent independent accuracy is below 80%", () => {
    const result = calculateMastery([
      makeAttempt(),
      makeAttempt(),
      makeAttempt({ correct: false }),
    ]);

    expect(result.level).toBe(2);
  });

  it("returns Mastered after five successful independent attempts", () => {
    const result = calculateMastery([
      makeAttempt(),
      makeAttempt(),
      makeAttempt(),
      makeAttempt(),
      makeAttempt(),
    ]);

    expect(result.level).toBe(4);
    expect(result.label).toBe("Mastered");
  });

  it("uses recent attempts when evaluating mastery", () => {
    const result = calculateMastery([
      makeAttempt(),
      makeAttempt(),
      makeAttempt(),
      makeAttempt(),
      makeAttempt(),
      makeAttempt({ correct: false }),
    ]);

    expect(result.level).toBe(3);
  });

  it("returns null for an unknown skill", () => {
    expect(getSkillMastery("unknown-skill")).toBeNull();
  });

  it("returns mastery results for registered skills", () => {
    const results = getAllSkillMastery();

    expect(results.length).toBeGreaterThan(0);
    expect(results[0]).toHaveProperty("skillId");
    expect(results[0]).toHaveProperty("trackId");
    expect(results[0]).toHaveProperty("level");
  });
});
