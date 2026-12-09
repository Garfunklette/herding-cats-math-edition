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
    group.missions.every((mission) => !availableMissions[mission.id]),
  );

  let isCompleted = $derived(
    group.missions.every((mission) => completedMissions[mission.id]),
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
    <h3>{group.habitat.name}</h3>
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
          disabled={catLocked}
          onclick={() => onSelect(mission.id)}
          aria-label={`Start ${mission.name} to rescue ${cat.name}`}
        >
          <CatPortrait {cat} />
          <strong>{cat.name}</strong>

          <span class="cat-status">
            {#if catLocked}
              <span class="cat-status">Locked</span>
            {:else if isMissionCompleted}
              <span class="cat-status">Completed</span>
            {:else if isRescued}
              <span class="cat-status">Rescued - replay</span>
            {:else}
              <span class="cat-status">Rescue me!</span>
            {/if}
          </span>
        </button>
      {/each}
    </div>
  </div>
</article>

<style>
  .mission-card {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding: 0;
    border: 3px solid #b9a77d;
    border-radius: 16px;
    background: #fffaf0;
    color: #443c30;
    cursor: pointer;
    text-align: left;
    transition:
      transform 0.15s ease,
      box-shadow 0.15s ease;
  }

  .mission-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 5px 12px #0002;
  }

  .artwork {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    overflow: hidden;
  }

  .artwork img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .card-details {
    padding: 12px;
  }

  h3 {
    margin: 0 0 5px;
  }

  p {
    margin: 0 0 8px;
  }

  .locked {
    cursor: not-allowed;
    opacity: 0.55;
    filter: grayscale(0.85);
  }

  .completed {
    border-color: #739b69;
  }

  .cat-options {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .cat-option {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    min-width: 0;
    padding: 8px;
    border: 2px solid #d6c8a9;
    border-radius: 12px;
    background: #fffdf7;
    color: inherit;
    cursor: pointer;
    font: inherit;
  }

  .cat-option:hover:not(:disabled) {
    border-color: #739b69;
    background: #f1f6e9;
  }

  .cat-option:focus-visible {
    outline: 3px solid #456b91;
    outline-offset: 3px;
  }

  .cat-option:disabled {
    cursor: not-allowed;
  }

  .cat-option.rescued {
    border-color: #739b69;
    background: #f0f5e9;
  }

  .cat-status {
    font-size: 0.8rem;
    font-weight: bold;
  }
</style>
