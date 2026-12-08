<script>
  import RescueMission from "./routes/RescueMission.svelte";
  import Home from "./routes/Home.svelte";
  import { startMission, initializeGame } from "./lib/game/game-state.svelte";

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
</script>

{#if currentScreen === "home"}
  <Home onStartMission={beginMission} />
{:else if currentScreen === "mission"}
  <RescueMission onReturnHome={returnHome} />
{/if}
