<script>
  //src/App.svelte

  import RescueMission from "./routes/RescueMission.svelte";
  import Home from "./routes/Home.svelte";
  import Sanctuary from "./routes/Sanctuary.svelte";
  import MathDetective from "./routes/MathDetective.svelte";

  import {
    startMission,
    initializeGame,
  } from "./lib/game/game-state.svelte.js";

  import LearningTracker from "./routes/LearningTracker.svelte";

  let currentScreen = $state("home");

  // Initialize the game when the app starts
  initializeGame();

  /** @param {number} missionId */
  function beginMission(missionId) {
    startMission(missionId);
    currentScreen = "mission";
  }

  function returnHome() {
    currentScreen = "home";
  }

  function openSanctuary() {
    currentScreen = "sanctuary";
  }

  function openLearningTracker() {
    currentScreen = "learning-tracker";
  }

  function openMathDetective() {
    currentScreen = "math-detective";
  }
</script>

{#if currentScreen === "home"}
  <Home
    onStartMission={beginMission}
    onOpenSanctuary={openSanctuary}
    onOpenLearningTracker={openLearningTracker}
    onOpenMathDetective={openMathDetective}
  />
{:else if currentScreen === "mission"}
  <RescueMission onReturnHome={returnHome} />
{:else if currentScreen === "sanctuary"}
  <Sanctuary onReturnHome={returnHome} />
{:else if currentScreen === "learning-tracker"}
  <LearningTracker onReturnHome={returnHome} />
{:else if currentScreen === "math-detective"}
  <MathDetective onReturnHome={returnHome} />
{/if}
