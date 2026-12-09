<script>
  let { onStartMission, onOpenSanctuary } = $props();
  import { getGameState } from "../lib/game/game-state.svelte.js";

  let game = $derived(getGameState());

  /*
  function handleSanctuaryClick() {
    console.log("Sanctuary button clicked");
    onOpenSanctuary();
  }
    */
</script>

<svelte:head>
  <title>Home</title>
</svelte:head>

<!-- home page for selecting mission, collection, or viewing the sanctuary -->

<section class="home">
  <header>
    <h1>Herding Cats: Math Edition</h1>
  </header>

  <main>
    <p>Select a mission, explore the collection, or visit the sanctuary.</p>

    <div class="options">
      <button class="option" onclick={onStartMission}>Missions</button>
      <button class="option">Collection</button>
      <button class="option" onclick={onOpenSanctuary}>Sanctuary</button>
    </div>
    <div class="fish-count">
      <p>Fish: {game.numberFish}</p>
    </div>
  </main>
</section>
