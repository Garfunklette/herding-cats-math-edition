//game-state.js
import { missions } from "./missions.js";
import { generateSubtractionProblem } from "../math/problem-generator.js";
import { loadGame, saveGame, clearSave } from "../storage/save-manager.js";
import {
  initializeProfiles,
  selectProfile,
  getActiveProfile,
} from "../profiles/profile-manager.js";
import { recordLearningEvidence } from "../learning/evidence.js";

/*
- [ ] Create the home screen and mission screen.
- [ ] Present one problem at a time.
- [ ] Support answer entry and answer checking.
- [ ] Offer hints and access to the regrouping workshop.
- [ ] Award fish or another simple reward for participation and
      progress.
- [ ] Rescue a cat after a defined mission milestone.
- [ ] Add a mission-complete screen.
- [ ] Avoid timers and streak mechanics that create unnecessary
      pressure.

**Acceptance criteria:** The learner can start a mission, solve
problems, receive supportive feedback, earn rewards, and rescue a cat.


initializeGame()	Load or initialize player progress
startMission(missionId)	Begin a mission
generateProblem()	Request the next problem from problem-generator.js
submitAnswer(value)	Check the submitted answer
useHint()	Record hint usage
completeProblem()	Award participation reward and advance progress
completeMission()	Record completion and award mission rewards
rescueCat(id)	Add a cat to the rescued collection
resetProblem()	Clear the current problem's interaction state
resetMission()	Clear active mission state
*/

/**
 * @typedef {import("./missions.js").Mission} Mission
 * @typedef {import("../collection/cats.js").Cat} Cat
 */

/** @typedef {import("../math/problem-generator.js").SubtractionProblem} SubtractionProblem */

// persistent player progress
let numberFish = $state(0);

/** @type {Record<number, Cat>} */
let rescuedCats = $state({});

/** @type {Record<number, boolean>} */
let availableMissions = $state({});

/** @type {Record<number, boolean>} */
let completedMissions = $state({});

// active gameplay state

/** @type {Mission | null} */
let currentMission = $state(null);

/** @type {SubtractionProblem | null} */
let currentProblem = $state(null);

let problemsCompleted = $state(0);
let missionComplete = $state(false);
let answerFeedback = $state("");
let answerCorrect = $state(false);
let firstMissionCompletion = $state(false);

// ------------- Game functions ------------- //

function saveProgress() {
  return saveGame({
    numberFish,
    rescuedCats,
    availableMissions,
    completedMissions,
  });
}
export function initializeGame() {
  //Make sure profiles exist before loading progress
  initializeProfiles();

  // Load saved player progress
  const savedProgress = loadGame();

  if (savedProgress) {
    numberFish = Number.isFinite(savedProgress.numberFish)
      ? Math.max(0, savedProgress.numberFish)
      : 0;

    rescuedCats =
      savedProgress.rescuedCats && typeof savedProgress.rescuedCats === "object"
        ? savedProgress.rescuedCats
        : {};

    availableMissions =
      savedProgress.availableMissions &&
      typeof savedProgress.availableMissions === "object"
        ? savedProgress.availableMissions
        : { [missions[0].id]: true };

    completedMissions =
      savedProgress.completedMissions &&
      typeof savedProgress.completedMissions === "object"
        ? savedProgress.completedMissions
        : {};
  } else {
    // Start a new game if no save exists
    numberFish = 0;
    rescuedCats = {};
    availableMissions = {
      [missions[0].id]: true,
    };
    completedMissions = {};

    // Save the initial game
    saveProgress();
  }

  // Always start at the home screen with no active mission
  currentMission = null;
  currentProblem = null;
  problemsCompleted = 0;
  missionComplete = false;
  answerFeedback = "";
  answerCorrect = false;
  firstMissionCompletion = false;
}

/**
 * Switch to another player profile.
 * Save the current player's progress before switching.
 */
export function switchProfile(profileId) {
  const activeProfile = getActiveProfile();

  // Don't reset the game if the requested profile is already active.
  if (activeProfile?.id === profileId) {
    return true;
  }

  // Save the outgoing player's progress first.
  if (!saveProgress()) {
    console.warn("Profile switch cancelled: could not save progress.");
    return false;
  }

  // Change the active profile.
  if (!selectProfile(profileId)) {
    console.warn("Profile switch failed: profile not found.");
    return false;
  }

  // Load the newly selected player's progress.
  initializeGame();

  return true;
}

export function startMission(/** @type {number} */ missionId) {
  /** @type {Mission | undefined} */
  const mission = missions.find((m) => m.id === missionId);

  if (!mission) {
    throw new Error(`Mission ${missionId} not found`);
  }

  if (!availableMissions[missionId]) {
    throw new Error(`Mission ${missionId} is locked`);
  }

  resetMission();

  currentMission = mission;
  currentProblem = generateProblem();
}

export function generateProblem() {
  if (!currentMission) {
    throw new Error("Cannot generate a problem without an active mission.");
  }

  return generateSubtractionProblem({
    difficulty: currentMission.difficulty,
  });
}

export function getGameState() {
  return {
    numberFish,
    rescuedCats,
    availableMissions,
    completedMissions,
    currentMission,
    currentProblem,
    problemsCompleted,
    missionComplete,
    answerFeedback,
    answerCorrect,
    firstMissionCompletion,
  };
}

export function submitAnswer(/** @type {string | number} */ value) {
  if (!currentProblem || answerCorrect) return;

  if (String(value).trim() === "") {
    answerFeedback = "Please enter a number.";
    answerCorrect = false;
    return;
  }

  const submittedAnswer = Number(value);

  if (!Number.isInteger(submittedAnswer)) {
    answerFeedback = "Please enter a whole number.";
    answerCorrect = false;
    return;
  }

  const correct = submittedAnswer === currentProblem.answer;

  recordLearningEvidence({
    skillId: currentProblem.requiresRegrouping
      ? "subtraction-two-digit-regrouping"
      : "subtraction-two-digit-no-regrouping",
    activityId: "subtraction-mission",
    problemId: `sub-${currentProblem.firstNumber}-${currentProblem.secondNumber}`,
    correct,
    hintsUsed: 0,
    usedWorkedExample: false,
    usedVisualAid: false,
    attempts: 1,
  });

  if (correct) {
    answerFeedback = "Great work!  You got it!";
    answerCorrect = true;
  } else {
    answerFeedback = "Not quite.  Take another look!";
    answerCorrect = false;
  }
}

export function completeProblem() {
  if (!currentMission || !currentProblem || !answerCorrect) return;

  problemsCompleted += 1;
  answerFeedback = "";
  answerCorrect = false;

  if (problemsCompleted >= currentMission.problemCount) {
    completeMission();
  } else {
    currentProblem = generateProblem();
  }
}

export function completeMission() {
  if (missionComplete || !currentMission) return;

  missionComplete = true;

  const missionId = currentMission.id;
  firstMissionCompletion = !completedMissions[missionId];

  if (firstMissionCompletion) {
    completedMissions[missionId] = true;
    numberFish += currentMission.fishRewardFirst;
    rescueCat(currentMission.cat);

    //Find and unlock the next mission if it exists
    const nextMission = missions
      .filter((mission) => mission.id > missionId)
      .sort((a, b) => a.id - b.id)[0];

    if (nextMission) {
      availableMissions[nextMission.id] = true;
    }
  } else {
    numberFish += currentMission.fishRewardRepeat;
  }
  saveProgress();
}

export function rescueCat(/** @type {Cat | null | undefined} */ cat) {
  if (!cat) return;

  if (rescuedCats[cat.id]) return;

  rescuedCats[cat.id] = cat;
}

export function resetProblem() {
  currentProblem = null;
  answerFeedback = "";
  answerCorrect = false;
}

export function resetMission() {
  currentMission = null;
  resetProblem();
  problemsCompleted = 0;
  missionComplete = false;
  firstMissionCompletion = false;
}

/**
 * Reset all player progress and start a new game.
 */
export function resetGame() {
  clearSave();
  initializeGame();
}
