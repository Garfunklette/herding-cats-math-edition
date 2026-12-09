<script>
  import RescueMission from "./routes/RescueMission.svelte";
  import Home from "./routes/Home.svelte";
  import Sanctuary from "./routes/Sanctuary.svelte";

  import {
    startMission,
    initializeGame,
  } from "./lib/game/game-state.svelte.js";

  let currentScreen = $state("home");

  // Initialize the game when the app starts
  initializeGame();

  function beginMission() {
    console.log("Missions button clicked");

    startMission(1);
    currentScreen = "mission";
  }

  function returnHome() {
    currentScreen = "home";
  }

  function openSanctuary() {
    console.log("Sanctuary button clicked");
    currentScreen = "sanctuary";
  }
</script>

{#if currentScreen === "home"}
  <Home onStartMission={beginMission} onOpenSanctuary={openSanctuary} />
{:else if currentScreen === "mission"}
  <RescueMission onReturnHome={returnHome} />
{:else if currentScreen === "sanctuary"}
  <Sanctuary onReturnHome={returnHome} />
{/if}
