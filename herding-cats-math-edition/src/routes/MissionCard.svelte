<script>
  let { mission, status = "locked", onSelect } = $props();

  let isLocked = $derived(status === "locked");
  let isCompleted = $derived(status === "completed");
</script>

<button
  class="mission-card"
  class:locked={isLocked}
  class:completed={isCompleted}
  disabled={isLocked}
  onclick={() => onSelect(mission.id)}
  aria-label={`${mission.name}: ${mission.cat.name}, ${status}`}
>
  <div class="artwork">
    <img src={mission.habitat.image} alt={mission.habitat.name} />

    {#if isLocked}
      <span class="status-icon">🔒</span>
    {:else if isCompleted}
      <span class="status-icon">✔️</span>
    {/if}
  </div>

  <div class="card-details">
    <h3>{mission.name}</h3>
    <p>Rescue: {mission.cat.name}</p>

    {#if isLocked}
      <span class="status-label">Locked</span>
    {:else if isCompleted}
      <span class="status-label">Rescued!</span>
    {:else}
      <span class="status-label">Ready to play!</span>
    {/if}
  </div>
</button>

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

  .mission-card:not(:disabled):hover {
    transform: translateY(-4px);
    box-shadow: 0 5px 12px #0002;
  }

  .mission-card:focus-visible {
    outline: 3px solid #456b91;
    outline-offset: 3px;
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

  .status-icon {
    position: absolute;
    top: 8px;
    right: 8px;
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: #fffaf0;
    font-size: 20px;
    font-weight: bold;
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

  .status-label {
    font-size: 0.85rem;
    font-weight: bold;
  }

  .locked {
    cursor: not-allowed;
    opacity: 0.55;
    filter: grayscale(0.85);
  }

  .completed {
    border-color: #739b69;
  }

  .completed .status-icon {
    color: #3d7837;
  }
</style>
