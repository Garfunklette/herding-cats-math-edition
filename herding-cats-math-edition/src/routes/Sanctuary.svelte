<script>
  import { getGameState } from "../lib/game/game-state.svelte.js";
  import CatPortrait from "../lib/components/CatPortrait.svelte";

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
            <CatPortrait {cat} />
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

<style>
  .cat-collection {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 24px;
    margin: 24px 0;
  }

  .cat {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 16px;
    background: #fff8e8;
    border-radius: 16px;
    text-align: center;
  }

  .cat h3 {
    margin-bottom: 4px;
  }

  .cat p {
    margin: 4px 0;
  }
</style>
