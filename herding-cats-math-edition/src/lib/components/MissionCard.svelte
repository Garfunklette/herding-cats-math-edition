<script>
  import CatPortrait from "./CatPortrait.svelte";

  let {
    group,
    availableMissions = {},
    completedMissions = {},
    rescuedCats = {},
    onSelect,
  } = $props();

  let isLocked = $derived(
    group.missions.every(
      /** @param {import("../game/missions.js").Mission} mission */
      (mission) => !availableMissions[mission.id],
    ),
  );

  let isCompleted = $derived(
    group.missions.every(
      /** @param {import("../game/missions.js").Mission} mission */
      (mission) => completedMissions[mission.id],
    ),
  );
</script>

<article
  class="mission-card"
  class:locked={isLocked}
  class:completed={isCompleted}
>
  <div class="artwork">
    <img src={group.habitat.image} alt={group.habitat.name} />
  </div>

  <div class="card-details">
    <div class="habitat-heading">
      <h3>{group.habitat.name}</h3>

      {#if isCompleted}
        <span class="habitat-status complete">✓ Complete</span>
      {:else if isLocked}
        <span class="habitat-status locked-label">Locked</span>
      {/if}
    </div>

    <p class="rescue-heading">Choose a cat to rescue:</p>

    <div class="cat-options">
      {#each group.missions as mission (mission.id)}
        {@const cat = mission.cat}
        {@const catLocked = !availableMissions[mission.id]}
        {@const isRescued = !!rescuedCats[cat.id]}
        {@const isMissionCompleted = !!completedMissions[mission.id]}

        <button
          class="cat-option"
          class:rescued={isRescued}
          class:cat-locked={catLocked}
          class:cat-completed={isMissionCompleted}
          disabled={catLocked}
          onclick={() => onSelect(mission.id)}
          aria-label={`Start ${mission.name} to rescue ${cat.name}`}
        >
          <CatPortrait {cat} />

          <strong>{cat.name}</strong>

          <span class="cat-status">
            {#if catLocked}
              Locked
            {:else if isMissionCompleted}
              ✓ Completed
            {:else if isRescued}
              ✓ Rescued - replay
            {:else}
              Rescue me!
            {/if}
          </span>
        </button>
      {/each}
    </div>
  </div>
</article>

<style>
  /* MISSION CARD */

  .mission-card {
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow: hidden;
    padding: 0;
    border: 3px solid #d6c9ad;
    border-radius: 16px;
    background: #fffaf0;
    color: #443c30;
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease;
  }

  .mission-card:hover {
    border-color: #b9a77d;
    box-shadow: 0 4px 12px #00000015;
  }

  .mission-card.completed {
    border-color: #739b69;
  }

  /* LANDSCAPE ARTWORK */

  .artwork {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    background: #e8e4d9;
  }

  .artwork img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.25s ease;
  }

  .mission-card:not(.locked):hover .artwork img {
    transform: scale(1.025);
  }

  .mission-card.locked .artwork img {
    opacity: 0.8;
    filter: grayscale(0.8);
  }

  /* CARD DETAILS */

  .card-details {
    padding: 12px;
    flex: 1;
  }

  .habitat-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 5px;
  }

  h3 {
    margin: 0;
    font-size: 1.25rem;
    text-transform: capitalize;
    color: #443c30;
  }

  .habitat-status {
    padding: 4px 9px;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: bold;
  }

  .habitat-status.complete {
    background: #e4efdc;
    color: #4e7446;
  }

  .habitat-status.locked-label {
    background: #e9e5dc;
    color: #777064;
  }

  .rescue-heading {
    margin: 0 0 9px;
    font-size: 0.95rem;
    color: #70695f;
  }

  /* CAT SELECTION */

  .cat-options {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .cat-option {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 7px;
    min-width: 0;
    padding: 8px;
    border: 2px solid #d6c8a9;
    border-radius: 12px;
    background: #fffdf7;
    color: inherit;
    cursor: pointer;
    font: inherit;
    text-align: center;
    transition:
      border-color 0.2s ease,
      background 0.2s ease,
      transform 0.2s ease,
      box-shadow 0.2s ease;
  }

  .cat-option:hover:not(:disabled) {
    border-color: #739b69;
    background: #f1f6e9;
    transform: translateY(-3px);
    box-shadow: 0 3px 8px #00000012;
  }

  .cat-option:active:not(:disabled) {
    transform: translateY(0);
  }

  .cat-option:focus-visible {
    outline: 3px solid #456b91;
    outline-offset: 3px;
  }

  .cat-option strong {
    font-size: 0.95rem;
    line-height: 1.2;
    overflow-wrap: anywhere;
  }

  /* CAT STATUS LABELS */

  .cat-status {
    display: inline-block;
    padding: 4px 7px;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: bold;
    line-height: 1.3;
  }

  .cat-option:not(:disabled) .cat-status {
    background: #f3ead4;
    color: #80652e;
  }

  .cat-option.rescued {
    border-color: #739b69;
    background: #f0f5e9;
  }

  .cat-option.rescued .cat-status,
  .cat-option.cat-completed .cat-status {
    background: #e0ecd9;
    color: #4e7446;
  }

  /* LOCKED CATS */

  .cat-option:disabled {
    cursor: not-allowed;
  }

  .cat-option.cat-locked {
    opacity: 0.7;
    filter: grayscale(0.8);
  }

  .cat-option:disabled .cat-status {
    background: #e6e3dc;
    color: #77746e;
  }

  /* ACCESSIBILITY */

  @media (prefers-reduced-motion: reduce) {
    .artwork img,
    .cat-option {
      transition: none;
    }
  }
</style>
