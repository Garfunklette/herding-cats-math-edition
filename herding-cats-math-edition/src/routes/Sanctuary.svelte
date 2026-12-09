<script>
  import { getGameState } from "../lib/game/game-state.svelte.js";

  let game = $derived(getGameState());
  let rescuedCats = $derived(Object.values(game.rescuedCats));

  let { onReturnHome } = $props();
</script>

<svelte:head>
  <title>Cat Sanctuary</title>
</svelte:head>

<section class="sanctuary">
  <header>
    <h1>Cat Sanctuary</h1>
    <p>A cozy home for rescued cats!</p>
  </header>

  <main>
    <h2>Rescued Cats ({rescuedCats.length})</h2>

    {#if rescuedCats.length > 0}
      <div class="cat-collection">
        {#each rescuedCats as cat (cat.id)}
          <article class="cat">
            <h3>{cat.name}</h3>
            <p>Size: {cat.size}</p>

            {#if cat.description}
              <p>{cat.description}</p>
            {/if}
          </article>
        {/each}
      </div>
    {:else}
      <p>
        Your sanctuary is waiting for its first resident. Complete a mission to
        rescue a cat!
      </p>
    {/if}
  </main>

  <button onclick={onReturnHome}>Return Home</button>
</section>
