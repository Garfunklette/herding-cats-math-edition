<script>
  import {
    initializeGame,
    switchProfile,
    getGameState,
  } from "../game/game-state.svelte.js";

  let message = $state("");

  function testLearner() {
    initializeGame();
    message = JSON.stringify(getGameState(), null, 2);
  }

  function testDevelopment() {
    const success = switchProfile("development-test");

    message = success
      ? JSON.stringify(getGameState(), null, 2)
      : "Profile switch failed.";
  }

  function testReturn() {
    const success = switchProfile("learner-1");

    message = success
      ? JSON.stringify(getGameState(), null, 2)
      : "Profile switch failed.";
  }
</script>

<div>
  <h2>Profile Testing</h2>

  <button onclick={testLearner}>Load Learner</button>
  <button onclick={testDevelopment}>Switch to Test</button>
  <button onclick={testReturn}>Return to Learner</button>

  <pre>{message}</pre>
</div>
