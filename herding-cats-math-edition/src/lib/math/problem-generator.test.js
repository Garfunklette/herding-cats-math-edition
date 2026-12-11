import { describe, it, expect } from "vitest";
import { generateSubtractionProblem } from "./problem-generator.js";

describe("Subtraction Problem Generator", () => {
  it("generates valid subtraction problems", () => {
    for (let i = 0; i < 100; i++) {
      const problem = generateSubtractionProblem({ difficulty: 1 });

      expect(problem.firstNumber - problem.secondNumber).toBe(problem.answer);
      expect(problem.answer).toBeGreaterThanOrEqual(0);
    }
  });

  it("Level 1 never requires regrouping", () => {
    for (let i = 0; i < 100; i++) {
      const problem = generateSubtractionProblem({ difficulty: 1 });

      expect(problem.requiresRegrouping).toBe(false);
    }
  });

  it("Level 2 generates standard regrouping", () => {
    for (let i = 0; i < 100; i++) {
      const problem = generateSubtractionProblem({ difficulty: 2 });

      expect(problem.requiresRegrouping).toBe(true);
      expect(problem.firstNumber % 10).toBeGreaterThan(0);
      expect(problem.firstNumber % 10).toBeLessThan(problem.secondNumber % 10);
    }
  });

  it("Level 3 generates zero-ones regrouping", () => {
    for (let i = 0; i < 100; i++) {
      const problem = generateSubtractionProblem({ difficulty: 3 });

      expect(problem.requiresRegrouping).toBe(true);
      expect(problem.firstNumber % 10).toBe(0);
      expect(problem.secondNumber % 10).toBeGreaterThan(0);
    }
  });

  it("Level 3 can generate 70 - 34", () => {
    const problem = generateSubtractionProblem({
      difficulty: 3,
      minMinuend: 70,
      maxMinuend: 70,
      minSubtrahend: 34,
      maxSubtrahend: 34,
    });

    expect(problem.firstNumber).toBe(70);
    expect(problem.secondNumber).toBe(34);
    expect(problem.answer).toBe(36);
  });

  it("Level 4 can generate both regrouping and non-regrouping", () => {
    const problems = Array.from({ length: 200 }, () =>
      generateSubtractionProblem({ difficulty: 4 }),
    );

    expect(problems.some((p) => p.requiresRegrouping)).toBe(true);
    expect(problems.some((p) => !p.requiresRegrouping)).toBe(true);
  });

  it("rejects invalid difficulty levels", () => {
    expect(() => generateSubtractionProblem({ difficulty: 5 })).toThrow();
  });

  it("rejects invalid regrouping modes", () => {
    expect(() =>
      generateSubtractionProblem({
        difficulty: 1,
        regrouping: /** @type {import("./difficulty.js").RegroupingMode} */ (
          /** @type {unknown} */ ("invalid")
        ),
      }),
    ).toThrow("Invalid regrouping mode.");
  });
});
