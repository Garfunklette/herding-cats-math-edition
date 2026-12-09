<script>
  import RescueMission from "./routes/RescueMission.svelte";
  import Home from "./routes/Home.svelte";
  import Sanctuary from "./routes/Sanctuary.svelte";
  import MissionSelect from "./routes/MissionSelect.svelte";

  import {
    startMission,
    initializeGame,
  } from "./lib/game/game-state.svelte.js";

  let currentScreen = $state("home");

  // Initialize the game when the app starts
  initializeGame();

  function beginMission(missionId) {
    startMission(missionId);
    currentScreen = "mission";
  }

  function openMissions() {
    currentScreen = "missions";
  }

  function returnHome() {
    currentScreen = "home";
  }

  function openSanctuary() {
    currentScreen = "sanctuary";
  }
</script>

{#if currentScreen === "home"}
  <Home onStartMission={openMissions} onOpenSanctuary={openSanctuary} />
{:else if currentScreen === "missions"}
  <MissionSelect onSelectMission={beginMission} onReturnHome={returnHome} />
{:else if currentScreen === "mission"}
  <RescueMission onReturnHome={returnHome} />
{:else if currentScreen === "sanctuary"}
  <Sanctuary onReturnHome={returnHome} />
{/if}
