# Herding Cats: Math Edition — Development Roadmap

**Project:** `herding-cats-math-edition`  
**Display name:** Herding Cats: Math Edition  
**Status:** Active development  
**Target platform:** Windows PC, running locally in a browser  
**Stack:** Svelte 5, JavaScript, Vite, Prettier

## Product vision

Build a cozy, engaging cat-rescue adventure that helps a young learner develop mathematical understanding and confidence.

The game should teach mathematical concepts, not just drill answers. Learners should be able to manipulate visual models, explain their thinking, and gradually apply what they know to new problems.

The initial focus is arithmetic within 100, with an emphasis on understanding addition, subtraction, multiplication, and when to use each operation.

## Product principles

- **Learning before speed:** No countdowns or speed pressure.
- **Explain, don't punish:** Incorrect answers trigger supportive guidance.
- **Visual mathematics:** Use manipulatives, diagrams, and models.
- **Reward persistence:** Reward participation, learning, and mission completion.
- **Child-friendly independence:** Clear instructions, readable text, and simple navigation.
- **Local-first:** Keep profiles and progress on the device.
- **Modular code:** Keep math, learning, and game logic independent of Svelte components.
- **Learner agency:** Allow the learner to revisit skills and choose activities without making recommendations feel like restrictions.

---

# Development roadmap

## Milestone 0 — Project foundation

**Status: Implemented; documentation and final verification remain.**

- [x] Create the Vite/Svelte project.
- [x] Configure Prettier.
- [x] Initialize Git.
- [x] Establish the application structure.
- [x] Implement the application shell and navigation.
- [x] Add README setup instructions.

**Acceptance criteria:** A fresh checkout can be installed, started, and built successfully.

## Milestone 1 — Subtraction learning engine

**Status: Implemented.**

- [x] Generate non-negative subtraction problems.
- [x] Support problems with and without regrouping.
- [x] Support regrouping-focused generation.
- [x] Track tens and ones separately.
- [x] Represent exchanging one ten for ten ones.
- [x] Calculate worked-solution steps.
- [x] Implement difficulty settings and problem constraints.
- [x] Add automated tests.

**Acceptance criteria:** Generated problems respect their constraints, and mathematical results and regrouping steps are correct.

## Milestone 2 — Visual regrouping workshop

**Status: Implemented; interaction refinements remain.**

- [x] Display tens rods and individual ones.
- [x] Allow the learner to exchange one ten for ten ones.
- [x] Show the number before and after regrouping.
- [x] Provide optional hints.
- [x] Provide worked examples.
- [x] Give supportive feedback.
- [x] Support mouse and keyboard interaction.
- [ ] Allow cubes and rods to move between the working tray and subtraction tray through direct interaction.
- [ ] Verify the learner can independently demonstrate an exchange and apply it to a subtraction problem.

**Acceptance criteria:** The learner can demonstrate that 64 is equivalent to 5 tens and 14 ones, then use that representation to solve 64 − 38.

## Milestone 3 — Core rescue-mission game

**Status: Implemented; continue testing and refinement.**

- [x] Home screen and mission navigation.
- [x] Present one problem at a time.
- [x] Answer entry and checking.
- [x] Hints and workshop access.
- [x] Fish rewards.
- [x] Cat rescue and mission progression.
- [x] Mission completion.
- [x] Avoid timers and streak pressure.

**Acceptance criteria:** A learner can complete a mission, receive supportive feedback, earn rewards, and rescue a cat.

## Milestone 4 — Profiles, saving, and cat collection

**Status: Profile management implemented; verify persistence and recovery.**

- [x] Create and select learner profiles.
- [x] Support profile management.
- [x] Separate profile-specific progress.
- [x] Maintain cat and reward data.
- [ ] Verify that all relevant learning and game progress is saved per profile.
- [ ] Verify save recovery and invalid-data handling.
- [ ] Complete parent-facing profile controls.

**Acceptance criteria:** Each learner's progress and rescued cats remain associated with the correct profile.

## Milestone 5 — Learning architecture and progress tracking

**Priority: Next major development milestone.**

**Goal:** Establish a reusable learning system that can track skills across multiple math tracks.

### Skill catalog

- [ ] Create a central skill catalog.
- [ ] Give each skill a stable ID.
- [ ] Define skill prerequisites and relationships.
- [ ] Separate skills from missions and rewards.
- [ ] Support multiple math tracks.

Initial skill examples:

- `operation.identify-addition`
- `operation.identify-subtraction`
- `operation.identify-multiplication`
- `addition.within-100`
- `subtraction.two-digit-regrouping`
- `multiplication.equal-groups`

### Attempt tracking

- [ ] Record the skill being practiced.
- [ ] Record correct and incorrect attempts.
- [ ] Distinguish independent answers from hint-assisted answers.
- [ ] Record workshop and worked-example use.
- [ ] Record repeated attempts and relevant error patterns.
- [ ] Associate attempts with the active learner profile.

### Mastery tracking

- [ ] Track mastery separately for each skill.
- [ ] Distinguish introduced, learning, developing, and independent.
- [ ] Do not treat a worked example as independent mastery.
- [ ] Do not erase established mastery because of one mistake.
- [ ] Support parent overrides.

### Parent progress summary

- [ ] Show skills being practiced.
- [ ] Show established strengths.
- [ ] Show skills that may need more support.
- [ ] Show recent progress without emphasizing scores or speed.

**Acceptance criteria:** The application can describe what the learner has practiced, what they can do independently, and where additional support may help.

## Milestone 6 — Adaptive practice and advancement

**Priority: Build after the learning architecture.**

**Goal:** Use evidence of understanding to recommend appropriate practice.

- [ ] Identify skills that need prerequisite review.
- [ ] Recommend guided practice after supported success.
- [ ] Recognize repeated independent success.
- [ ] Recommend gradual advancement when appropriate.
- [ ] Offer review when a previously learned skill becomes difficult.
- [ ] Allow the learner or parent to choose a different activity.
- [ ] Keep recommendations separate from mission unlocks and game rewards.

Start with simple, explainable rules rather than a complex adaptive algorithm.

**Acceptance criteria:** Recommendations respond to demonstrated understanding, not simply a fixed number of correct answers.

## Milestone 7 — Operation Decision learning pathway

**Priority: High; develop before expanding the number of calculation tracks.**

**Goal:** Help the learner understand what a math situation is asking and choose an appropriate operation.

This is a cross-track learning strand. It connects addition, subtraction, and multiplication rather than belonging exclusively to any one of them.

### Stage 1: Understand the situation

- [ ] Present short, age-appropriate stories and everyday situations.
- [ ] Identify what is known.
- [ ] Identify what the question is asking.
- [ ] Distinguish quantities, changes, and relationships.

### Stage 2: Recognize mathematical relationships

- [ ] Combining groups or finding a total.
- [ ] Adding to an existing quantity.
- [ ] Taking away or finding what remains.
- [ ] Comparing two quantities or finding a difference.
- [ ] Making equal groups.
- [ ] Finding the total in equal groups.

### Stage 3: Choose an operation

- [ ] Choose addition, subtraction, or multiplication.
- [ ] Explain the choice using the situation.
- [ ] Avoid relying only on keyword matching.
- [ ] Allow visual models to support the decision.
- [ ] Distinguish choosing the correct operation from calculating the answer.

### Stage 4: Represent the situation

- [ ] Use objects, pictures, or diagrams.
- [ ] Connect the model to an equation.
- [ ] Identify the unknown quantity.
- [ ] Explain how the equation represents the story.

### Stage 5: Apply and generalize

- [ ] Practice different story structures using familiar quantities.
- [ ] Present problems where the same operation is used in different ways.
- [ ] Present problems with similar wording that require different operations.
- [ ] Gradually combine operation selection with independent calculation.

**Acceptance criteria:** The learner can identify what a situation is asking, select an appropriate operation, and represent the situation with a model or equation.

## Milestone 8 — Addition learning track

**Goal:** Build addition understanding and calculation skills that connect with the operation decision pathway.

- [ ] Implement an addition problem generator.
- [ ] Define addition difficulty levels and constraints.
- [ ] Create visual addition models.
- [ ] Support addition within 100.
- [ ] Include strategies for combining tens and ones.
- [ ] Connect addition problems to story situations.
- [ ] Integrate addition skills with the learning tracker.

**Acceptance criteria:** Addition can be practiced independently and through appropriate story problems.

## Milestone 9 — Multiplication learning track

**Goal:** Introduce multiplication through visual understanding rather than memorization alone.

### Learning progression

1. **Equal groups:** Understand groups containing the same number of objects.
2. **Repeated addition:** Connect equal groups to repeated addition.
3. **Arrays:** Arrange objects into rows and columns.
4. **Multiplication equations:** Connect models to multiplication notation.
5. **Story problems:** Apply multiplication to real situations.
6. **Fact development:** Build recall through understanding and repeated practice.

- [ ] Implement a multiplication problem generator.
- [ ] Define multiplication difficulty levels.
- [ ] Create an Equal Groups workshop.
- [ ] Create an Arrays workshop.
- [ ] Connect multiplication to repeated addition.
- [ ] Integrate multiplication skills with the learning tracker.
- [ ] Connect multiplication story problems to operation selection.

**Acceptance criteria:** The learner can represent multiplication using equal groups or arrays and explain what the equation means.

## Milestone 10 — Game expansion and sanctuary

**Goal:** Expand the cat-rescue experience without distracting from learning.

- [ ] Expand the cat roster.
- [ ] Add more habitats and decorations.
- [ ] Add additional mission types.
- [ ] Connect new content to learning milestones.
- [ ] Keep rewards predictable and non-punitive.
- [ ] Preserve existing rescued cats and progress.

**Acceptance criteria:** New game content gives the learner meaningful goals without creating pressure or interfering with learning.

## Milestone 11 — Polish and release

- [ ] Add optional gentle sound effects and animations.
- [ ] Add sound and reduced-motion settings.
- [ ] Verify readability, contrast, and control sizes.
- [ ] Test common Windows desktop resolutions.
- [ ] Test keyboard and mouse interactions.
- [ ] Verify profile-specific saving and recovery.
- [ ] Verify offline operation after local setup.
- [ ] Run and verify a production build.
- [ ] Document backup and reset procedures.

**Acceptance criteria:** The application runs reliably in a desktop browser, retains local progress, and has no ads, purchases, or external account requirements.

---

# Architectural principles

Keep these responsibilities separate:

| Area     | Responsibility                                                                  |
| -------- | ------------------------------------------------------------------------------- |
| Math     | Generate problems, calculate answers, provide mathematical models and solutions |
| Learning | Track attempts, skills, mastery, prerequisites, and recommendations             |
| Game     | Missions, cat rescues, rewards, habitats, and unlocks                           |
| Profiles | Identify the active learner and associate their progress                        |
| Storage  | Persist and recover profile-specific data                                       |
| UI       | Present activities, feedback, and progress                                      |

A learning recommendation should not directly award a cat or remove a game unlock. The learning system recommends what to practice; the game system controls missions and rewards.

The learning system should also avoid depending on a particular math operation. It should be possible to add another track without rewriting the tracker.

# Recommended project structure

```text
src/lib/
├── math/
│   ├── addition/
│   ├── subtraction/
│   └── multiplication/
├── learning/
│   ├── skills.js
│   ├── learning-state.js
│   ├── attempt-tracker.js
│   ├── mastery.js
│   └── adaptive-progression.js
├── game/
│   ├── missions.js
│   ├── progression.js
│   └── rewards.js
├── profiles/
├── storage/
└── components/
```

Add modules as they are needed; this is a target organization, not a requirement to create empty files in advance.

# Immediate next steps

1. Update the roadmap and commit the revised plan.
2. Design the skill catalog, including operation-decision skills.
3. Write tests for attempt tracking and mastery evidence.
4. Implement the learning tracker for the existing subtraction activities.
5. Add simple, explainable adaptive recommendations.
6. Build the first Operation Decision activity.
7. Expand into addition and then multiplication, reusing the learning infrastructure.

**Guiding principle:** Make the math understandable, make the cats delightful, and make progress feel rewarding.
