<script>
  //Home.svelte
  import MissionCard from "../lib/components/MissionCard.svelte";
  import { missionGroups } from "../lib/game/missions.js";
  import { getGameState, resetGame } from "../lib/game/game-state.svelte.js";
  import ProfileSelector from "../lib/profiles/ProfileSelector.svelte";
  import { getActiveProfile } from "../lib/profiles/profile-manager.js";

  let {
    onStartMission,
    onOpenSanctuary,
    onOpenLearningTracker,
    onOpenMathDetective,
  } = $props();

  let game = $derived(getGameState());

  let showResetConfirmation = $state(false);

  let resetProfileId = $state(null);
  let resetProfileName = $state("");
  let resetMessage = $state("");

  function requestResetConfirmation() {
    const profile = getActiveProfile();

    resetProfileId = profile?.id ?? null;
    resetProfileName = profile?.name ?? "Unknown profile";
    resetMessage = "";
    showResetConfirmation = true;
  }

  function confirmReset() {
    const currentProfile = getActiveProfile();

    // Don't reset a different profile if the active profile changed.
    if (currentProfile?.id !== resetProfileId) {
      resetMessage =
        "The active profile changed. Please review the reset before continuing.";
      showResetConfirmation = false;
      return;
    }

    resetGame();
    showResetConfirmation = false;
  }

  function cancelReset() {
    showResetConfirmation = false;
    resetProfileId = null;
    resetProfileName = "";
    resetMessage = "";
  }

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

<section class="home">
  <header class="home-header">
    <h1>Herding Cats: Math Edition</h1>
    <p>Every cat needs a hero. Ready for a rescue?</p>
  </header>

  <nav class="options" aria-label="Game navigation">
    <button class="option" onclick={onOpenSanctuary}> Visit Sanctuary </button>
    <button class="option" onclick={onOpenLearningTracker}>
      Learning Tracker
    </button>
    <button class="option" onclick={onOpenMathDetective}>
      Math Detective
    </button>
  </nav>

  <div class="fish-count" aria-label="Fish available">
    <span aria-hidden="true">🐟</span>
    <span>Fish: {game.numberFish}</span>
  </div>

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

  <footer class="parent-controls">
    <ProfileSelector onProfileChanged={cancelReset} />

    {#if showResetConfirmation}
      <div class="reset-confirmation" role="alert">
        <p>
          Are you sure you want to reset <strong>{resetProfileName}</strong>?
          This will release all rescued cats, remove their fish, and reset their
          mission progress. Other profiles will not be affected.
        </p>

        <button class="cancel-reset" onclick={cancelReset}> Cancel </button>

        <button class="confirm-reset" onclick={confirmReset}>
          Yes, reset game
        </button>
      </div>
    {:else}
      <button class="reset-option" onclick={requestResetConfirmation}>
        Parent: Reset Game
      </button>
    {/if}
  </footer>
</section>

<style>
  .home {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px 24px 32px;
    color: #443c30;
    box-sizing: border-box;
  }

  /* HEADER */

  .home-header {
    text-align: center;
    margin-bottom: 12px;
  }

  .home-header h1 {
    margin: 0 0 10px;
    font-size: clamp(2.25rem, 4.5vw, 3.25rem);
    line-height: 1.12;
    font-weight: 700;
    color: #28241f;
  }

  .home-header p {
    margin: 0;
    font-size: 1.05rem;
    line-height: 1.5;
    color: #70695f;
  }

  /* NAVIGATION */

  .options {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    margin: 18px 0 4px;
    gap: 12px;
  }

  .options button {
    padding: 11px 24px;
    border: 0;
    border-radius: 10px;
    background: #78966b;
    color: white;
    font-weight: bold;
    font-size: 0.95rem;
    cursor: pointer;
    transition:
      background 0.2s ease,
      transform 0.2s ease;
  }

  .options button:hover {
    background: #657f59;
    transform: translateY(-2px);
  }

  .options button:focus-visible,
  .parent-controls button:focus-visible {
    outline: 3px solid #b28b45;
    outline-offset: 3px;
  }

  /* FISH COUNTER */

  .fish-count {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 7px;
    margin: 4px 0 12px;
    font-size: 1.05rem;
    font-weight: bold;
    color: #514637;
  }

  /* MISSION SELECTION */

  main {
    width: 100%;
  }

  main h2 {
    margin: 0 0 16px;
    text-align: center;
    font-size: 1.45rem;
    line-height: 1.3;
    color: #302b25;
  }

  .mission-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: stretch;
    gap: 20px;
  }

  /* PARENT CONTROLS */

  .parent-controls {
    margin-top: 40px;
    padding-top: 16px;
    border-top: 1px solid #d8d0c3;
    text-align: center;
  }

  .reset-option,
  .cancel-reset,
  .confirm-reset {
    padding: 10px 16px;
    border: 0;
    border-radius: 8px;
    font-weight: bold;
    cursor: pointer;
  }

  .reset-option,
  .cancel-reset {
    background: #e5dfd4;
    color: #443c30;
  }

  .reset-confirmation {
    max-width: 440px;
    margin: auto;
    padding: 16px;
    border: 1px solid #d8a6a0;
    border-radius: 10px;
    background: #fff8f5;
  }

  .reset-confirmation p {
    margin-top: 0;
    line-height: 1.5;
  }

  .confirm-reset {
    margin-left: 8px;
    background: #a64d45;
    color: white;
  }

  /* RESPONSIVE LAYOUT */

  @media (max-width: 820px) {
    .mission-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }
  }

  @media (max-width: 520px) {
    .home {
      padding: 16px 14px 24px;
    }

    .home-header h1 {
      font-size: 2.1rem;
    }

    .home-header p {
      font-size: 0.95rem;
    }

    .mission-grid {
      grid-template-columns: 1fr;
      gap: 16px;
    }

    main h2 {
      font-size: 1.3rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .options button {
      transition: none;
    }
  }
</style>
