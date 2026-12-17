<script>
  import { untrack } from "svelte";

  let { firstNumber = 0, secondNumber = 0, onUse = () => {} } = $props();

  let leftCounters = $state([]);
  let rightCounters = $state([]);
  let nextId = $state(0);

  function createCounters(count, group) {
    return Array.from({ length: count }, () => ({
      id: nextId++,
      group,
    }));
  }

  function reset(first = firstNumber, second = secondNumber) {
    nextId = 0;
    leftCounters = createCounters(first, "left");
    rightCounters = createCounters(second, "right");
  }

  function moveCounter(id, from) {
    if (from === "left") {
      const counter = leftCounters.find((item) => item.id === id);
      if (!counter) return;

      leftCounters = leftCounters.filter((item) => item.id !== id);
      rightCounters = [...rightCounters, { ...counter, group: "right" }];
    } else {
      const counter = rightCounters.find((item) => item.id === id);
      if (!counter) return;

      rightCounters = rightCounters.filter((item) => item.id !== id);
      leftCounters = [...leftCounters, { ...counter, group: "left" }];
    }

    onUse();
  }

  function addCounter(group) {
    const counter = { id: nextId++, group };

    if (group === "left") {
      leftCounters = [...leftCounters, counter];
    } else {
      rightCounters = [...rightCounters, counter];
    }

    onUse();
  }

  function removeCounter(id, group) {
    if (group === "left") {
      leftCounters = leftCounters.filter((item) => item.id !== id);
    } else {
      rightCounters = rightCounters.filter((item) => item.id !== id);
    }

    onUse();
  }
  $effect(() => {
    const first = firstNumber;
    const second = secondNumber;

    untrack(() => {
      reset(first, second);
    });
  });
</script>

<div class="counter-tool">
  <p class="instructions">
    Click a counter to move it to the other group. Use the buttons to add or
    remove counters.
  </p>

  <div class="groups">
    <section class="group">
      <h3>Group 1</h3>
      <p class="count">{leftCounters.length} counters</p>

      <div class="counters" aria-label="Group 1 counters">
        {#each leftCounters as counter (counter.id)}
          <button
            class="counter blue"
            aria-label="Move counter from group 1"
            onclick={() => moveCounter(counter.id, "left")}
          ></button>
        {/each}
      </div>

      <div class="controls">
        <button onclick={() => addCounter("left")}>+ Add</button>
        {#if leftCounters.length > 0}
          <button onclick={() => removeCounter(leftCounters.at(-1).id, "left")}>
            − Remove
          </button>
        {/if}
      </div>
    </section>

    <section class="group">
      <h3>Group 2</h3>
      <p class="count">{rightCounters.length} counters</p>

      <div class="counters" aria-label="Group 2 counters">
        {#each rightCounters as counter (counter.id)}
          <button
            class="counter orange"
            aria-label="Move counter from group 2"
            onclick={() => moveCounter(counter.id, "right")}
          ></button>
        {/each}
      </div>

      <div class="controls">
        <button onclick={() => addCounter("right")}>+ Add</button>
        {#if rightCounters.length > 0}
          <button
            onclick={() => removeCounter(rightCounters.at(-1).id, "right")}
          >
            − Remove
          </button>
        {/if}
      </div>
    </section>
  </div>

  <button class="reset" onclick={() => reset()}>Start again</button>
</div>

<style>
  .counter-tool {
    padding: 1rem;
    border: 1px solid #d8c9a8;
    border-radius: 14px;
    background: #fffaf0;
  }

  .instructions {
    margin-top: 0;
    color: #625b50;
  }

  .groups {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }

  .group {
    min-width: 0;
    padding: 0.75rem;
    border: 1px solid #e4d8c2;
    border-radius: 10px;
    background: white;
  }

  h3 {
    margin: 0;
  }

  .count {
    color: #625b50;
    font-size: 0.9rem;
  }

  .counters {
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    gap: 0.45rem;
    min-height: 90px;
    padding: 0.5rem;
    border-radius: 8px;
    background: #f7f3eb;
  }

  .counter {
    width: 28px;
    height: 28px;
    padding: 0;
    border: 2px solid rgba(0, 0, 0, 0.12);
    border-radius: 50%;
    cursor: pointer;
  }

  .blue {
    background: #78a9d2;
  }

  .orange {
    background: #e9a15d;
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 0.75rem;
  }

  .controls button,
  .reset {
    padding: 0.45rem 0.7rem;
    border: 1px solid #cbbd9f;
    border-radius: 8px;
    background: #fffaf0;
    cursor: pointer;
  }

  .reset {
    margin-top: 1rem;
  }

  button:focus-visible {
    outline: 3px solid #526f91;
    outline-offset: 2px;
  }

  @media (max-width: 420px) {
    .groups {
      grid-template-columns: 1fr;
    }
  }
</style>
