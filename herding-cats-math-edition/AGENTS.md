# AI Development Instructions — Herding Cats: Math Edition

## Project Overview

Herding Cats: Math Edition is a browser-based math learning game built with Svelte and JavaScript.

The target learner is approximately 7–8 years old. The game emphasizes conceptual understanding, visual learning, encouragement, and adaptive progression.

## General Coding Rules

1. Use JavaScript unless there is an explicit reason to introduce TypeScript.
2. Use JSDoc annotations to document function parameters, return values, object structures, and component props where appropriate.
3. Avoid implicit `any` types and ambiguous variable types.
4. Prefer explicit typing when it improves readability, editor support, or error detection.
5. Use `const` by default and `let` only when reassignment is required.
6. Follow existing project naming and formatting conventions.
7. Do not introduce unnecessary dependencies.

## Svelte Rules

1. Use Svelte 5 conventions consistently.
2. Use explicit prop definitions and JSDoc documentation where appropriate.
3. Preserve reactivity when working with component props and state.
4. Avoid referencing initial prop values when a reactive reference is required.
5. Keep components focused and reusable.
6. Separate presentation from business logic.

## Architecture Rules

1. Math calculations belong in the math module.
2. Game progression and rewards belong in the game module.
3. Reusable UI components should not independently implement game rules.
4. Avoid duplicating existing functionality.
5. Check existing modules before creating new functions.

## Math and Learning Rules

1. Never assume a learner understands regrouping without demonstrating it.
2. Preserve mathematical correctness and non-negative answer constraints where applicable.
3. Keep visual representations consistent with actual mathematical values.
4. Provide worked examples and optional hints.
5. Do not introduce timers, streaks, or punitive feedback.
6. Support gradual progression and adaptive difficulty.

## Testing Rules

1. Add or update tests when changing mathematical logic.
2. Test normal cases, edge cases, and invalid inputs.
3. Never weaken or remove tests simply to make them pass.
4. Run relevant tests and the production build after significant changes.
5. Report any tests that could not be executed.

## Development Workflow

Before making changes:

1. Inspect the existing implementation.
2. Identify related components, functions, and tests.
3. Reuse existing architecture where possible.
4. Explain significant architectural changes before implementing them.

After making changes:

1. Check for TypeScript/JSDoc and Svelte warnings.
2. Run relevant tests.
3. Verify the production build.
4. Summarize changed files and explain any new dependencies.

Do not silently rewrite unrelated code or introduce architectural changes without justification.
