<script>
  import MissionCard from "../lib/components/MissionCard.svelte";
  import { missionGroups } from "../lib/game/missions.js";
  import { getGameState } from "../lib/game/game-state.svelte.js";

  let { onStartMission, onOpenSanctuary } = $props();

  let game = $derived(getGameState());

  /** @param {number} missionId */
  function getMissionStatus(missionId) {
    if (game.completedMissions[missionId]) {
      return "completed";
    }

    if (game.availableMissions[missionId]) {
      return "available";
    }
    return "locked";
  }
</script>

<svelte:head>
  <title>Herding Cats: Math Edition</title>
</svelte:head>

<!-- home page for selecting mission, collection, or viewing the sanctuary -->
<section class="home">
  <header>
    <h1>Herding Cats: Math Edition</h1>
    <p>Every cat needs a hero. Ready for a rescue?</p>
  </header>
  <nav class="options">
    <button class="option" onclick={onOpenSanctuary}>Visit Sanctuary</button>
    <button class="option">Collection</button>
  </nav>

  <span class="fish-count">
    <p>Fish: {game.numberFish}</p>
  </span>

  <main>
    <h2>Choose a Rescue Mission</h2>

    <div class="mission-grid">
      {#each missionGroups as group (group.habitat.id)}
        <MissionCard
          {group}
          availableMissions={game.availableMissions}
          completedMissions={game.completedMissions}
          rescuedCats={game.rescuedCats}
          onSelect={onStartMission}
        />
      {/each}
    </div>
  </main>
</section>

<style>
  .home {
    max-width: 1100px;
    margin: auto;
    padding: 24px;
    color: #443c30;
  }

  header {
    text-align: center;
    margin-bottom: 20px;
  }

  .fish-count {
    text-align: center;
    font-weight: bold;
    margin-bottom: 20px;
  }

  h2 {
    margin-bottom: 18px;
  }

  .mission-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;
  }

  .options {
    display: flex;
    justify-content: center;
    gap: 16px;
    margin-top: 32px;
  }

  .options button {
    padding: 12px 22px;
    border: 0;
    border-radius: 10px;
    background: #78966b;
    color: white;
    font-weight: bold;
    cursor: pointer;
  }

  @media (max-width: 700px) {
    .mission-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 420px) {
    .mission-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
