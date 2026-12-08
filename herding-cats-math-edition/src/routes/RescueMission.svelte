<script>
  import { getGameState } from "../lib/game/game-state.svelte.js";

  let game = $derived(getGameState());
</script>

<svelte:head>
  <title>Rescue Mission</title>
</svelte:head>

<section class="rescue-mission">
  <header>
    <h1>Rescue Mission</h1>

    {#if game.currentMission}
      <p>{game.currentMission.name}</p>
    {/if}
  </header>

  {#if game.currentProblem}
    <div class="problem">
      <h2>
        {game.currentProblem.firstNumber} - {game.currentProblem.secondNumber}
      </h2>
      <p>
        Use your math skills to navigate through challenges and rescue the
        kitten.
      </p>
    </div>
  {:else}
    <p>No problem loaded yet.</p>
  {/if}
</section>
