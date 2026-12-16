<script>
  import { missions } from "../lib/game/missions.js";
  import { getGameState } from "../lib/game/game-state.svelte.js";

  let { onSelectMission, onReturnHome } = $props();
  let game = $derived(getGameState());
</script>

<main>
  <h1>Choose a Mission</h1>
  <p>Where should we go help a cat today?</p>

  <div class="mission-list">
    {#each missions as mission (mission.id)}
      {@const isUnlocked = game.availableMissions[mission.id]}
      {@const isCompleted = game.completedMissions[mission.id]}
      <section class="mission">
        <div>
          <h2>{mission.name}</h2>
          <p>Rescue: {mission.cat.name}</p>

          {#if isCompleted}
            <p class="status">Completed - ready to replay!</p>
          {:else if isUnlocked}
            <p class="status">Ready to explore!</p>
          {:else}
            <p class="status">Locked - complete an earlier mission.</p>
          {/if}
        </div>
        <button
          disabled={!isUnlocked}
          onclick={() => onSelectMission(mission.id)}
        >
          {#if isCompleted}
            Replay
          {:else if isUnlocked}
            Start
          {:else}
            Locked
          {/if}
        </button>
      </section>
    {/each}
  </div>
  <button class="back-button" onclick={onReturnHome}>Return Home</button>
</main>

<style>
  main {
    max-width: 700px;
    margin: 0 auto;
    padding: 2rem;
  }

  .mission-list {
    display: grid;
    gap: 1rem;
    margin: 2rem 0;
  }

  .mission {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    border: 2px solid #b9a58a;
    border-radius: 12px;
    background: #fffaf0;
  }

  h2,
  p {
    margin: 0.25rem 0;
  }

  .status {
    font-size: 0.9rem;
  }

  button {
    padding: 0.6rem 1rem;
    cursor: pointer;
  }

  button:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .back-button {
    margin-top: 1rem;
  }
</style>
