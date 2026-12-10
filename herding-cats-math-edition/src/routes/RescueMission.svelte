<script>
  import {
    getGameState,
    submitAnswer,
    completeProblem,
  } from "../lib/game/game-state.svelte.js";

  import RegroupingWorkshop from "../lib/components/RegroupingWorkshop.svelte";
  import ChunkingWorkshop from "../lib/components/ChunkingWorkshop.svelte";
  import { missions } from "../lib/game/missions.js";

  let game = $derived(getGameState());
  let answer = $state("");
  let activeWorkshop = $state(null);

  let { onReturnHome } = $props();

  let answerInput = $state();
  let workshopButton = $state();

  let closeButton = $state();

  let regroupingButton = $state();
  let chunkingButton = $state();
  let lastWorkshopButton = $state();

  $effect(() => {
    game.currentProblem;
    answerInput?.focus();
  });

  $effect(() => {
    if (activeWorkshop) {
      closeButton?.focus();
    }
  });

  function handleSubmit(event) {
    event.preventDefault();

    if (game.answerCorrect) {
      handleNextProblem();
    } else {
      submitAnswer(answer);
    }
  }

  function handleNextProblem() {
    answer = "";
    completeProblem();
  }

  function openWorkshop(workshop) {
    lastWorkshopButton =
      workshop === "regrouping" ? regroupingButton : chunkingButton;

    activeWorkshop = workshop;
  }

  function closeWorkshop() {
    activeWorkshop = null;
    lastWorkshopButton?.focus();
  }

  function handleKey(event) {
    if (event.key === "Escape" && activeWorkshop) {
      closeWorkshop();
    }
  }
</script>

<svelte:head>
  <title>Rescue Mission</title>
</svelte:head>

<svelte:window onkeydown={handleKey} />

<section
  class="mission-scene"
  style={`--habitat-image: url("${game.currentMission?.habitat.image ?? ""}")`}
>
  <div class="mission-content">
    <header>
      <button onclick={onReturnHome}>Home</button>

      <h1>Rescue Mission</h1>

      {#if game.currentMission}
        <p>{game.currentMission.name}</p>
        <p>
          Problems completed: {game.problemsCompleted} /
          {game.currentMission.problemCount}
        </p>
      {/if}
    </header>

    {#if game.missionComplete}
      <div class="mission-complete">
        <h2>Mission Complete!</h2>

        {#if game.firstMissionCompletion}
          <p>You earned {game.currentMission.fishRewardFirst} fish!</p>

          <h3>You rescued {game.currentMission.cat.name}</h3>

          <p>
            Welcome to your new home, {game.currentMission.cat.name}!
          </p>
        {:else}
          <p>Great work! You completed this mission again!</p>
          <p>You earned {game.currentMission.fishRewardRepeat} fish!</p>
          <p>Your fish and rescued cats are safe in your sanctuary.</p>
        {/if}

        <button onclick={onReturnHome}>Return Home</button>
      </div>
    {:else if game.currentProblem}
      <div class="problem">
        <h2>
          {game.currentProblem.firstNumber} -
          {game.currentProblem.secondNumber}
        </h2>

        <form onsubmit={handleSubmit}>
          <label for="answer">Your answer:</label>

          <input
            id="answer"
            type="number"
            bind:value={answer}
            bind:this={answerInput}
          />

          <button type="submit">Check Answer</button>
        </form>

        {#if game.answerFeedback}
          <p>{game.answerFeedback}</p>
        {/if}

        {#if game.answerCorrect}
          <button onclick={handleNextProblem}>
            {game.problemsCompleted >= game.currentMission.problemCount - 1
              ? "Complete Mission"
              : "Next Problem"}
          </button>
        {/if}

        <div class="workshop-buttons">
          <button
            class="workshop-button"
            bind:this={regroupingButton}
            onclick={() => openWorkshop("regrouping")}
          >
            <span aria-hidden="true">🧮</span>
            Regrouping Workshop
          </button>

          <button
            class="workshop-button chunking-button"
            bind:this={chunkingButton}
            onclick={() => openWorkshop("chunking")}
          >
            <span aria-hidden="true">➖</span>
            Chunking Workshop
          </button>
        </div>
        <p>
          Use your math skills to navigate through challenges and rescue the
          kitten.
        </p>
      </div>
    {:else}
      <p>No problem loaded yet.</p>
    {/if}
  </div>
</section>

{#if activeWorkshop}
  <div
    class="workshop-backdrop"
    role="presentation"
    onclick={(event) => {
      if (event.target === event.currentTarget) {
        closeWorkshop();
      }
    }}
  >
    <div
      class="workshop-window"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workshop-title"
      tabindex="-1"
    >
      <button
        class="workshop-close"
        bind:this={closeButton}
        onclick={closeWorkshop}
        aria-label="Close workshop"
      >
        X
      </button>

      {#if activeWorkshop === "regrouping"}
        <RegroupingWorkshop
          firstNumber={game.currentProblem.firstNumber}
          secondNumber={game.currentProblem.secondNumber}
          onReturnToProblem={closeWorkshop}
        />
      {:else if activeWorkshop === "chunking"}
        <ChunkingWorkshop
          firstNumber={game.currentProblem.firstNumber}
          secondNumber={game.currentProblem.secondNumber}
        />
      {/if}
    </div>
  </div>
{/if}

<style>
  .mission-scene {
    min-height: 100vh;
    width: 100%;
    background-image: linear-gradient(
        rgba(255, 255, 255, 0.15),
        rgba(255, 255, 255, 0.15)
      ),
      var(--habitat-image);
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    padding: 24px;
    box-sizing: border-box;
  }

  .mission-content {
    position: relative;
    z-index: 1;
    max-width: 650px;
    margin: 20px auto;
    padding: 28px;
    background: rgba(255, 250, 235, 0.92);
    border: 2px solid rgba(125, 105, 75, 0.35);
    border-radius: 18px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
  }

  .problem {
    background: rgba(255, 255, 255, 0.75);
    padding: 24px;
    border-radius: 14px;
    margin-top: 20px;
  }

  .problem h2 {
    font-size: 2.5rem;
    text-align: center;
    color: #55452f;
  }

  .problem input {
    display: block;
    font-size: 1.5rem;
    padding: 8px;
    margin: 10px 0;
    width: 100%;
    box-sizing: border-box;
  }

  .workshop-backdrop {
    position: fixed;
    inset: 0;
    z-index: 100;
    display: grid;
    place-items: center;
    padding: 20px;
    background: rgba(35, 29, 23, 0.72);
    box-sizing: border-box;
  }

  .workshop-window {
    position: relative;
    width: min(950px, 100%);
    max-height: 90vh;
    overflow-y: auto;
    background: #fff9e9;
    border: 5px solid #96734c;
    border-radius: 18px;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.35);
  }

  .workshop-close {
    position: sticky;
    float: right;
    top: 8px;
    margin: 8px 8px -45px 0;
    z-index: 2;
    border: 0;
    border-radius: 50%;
    width: 38px;
    height: 38px;
    background: #96734c;
    color: white;
    font-size: 1.2rem;
    cursor: pointer;
  }

  @media (max-width: 600px) {
    .workshop-backdrop {
      padding: 8px;
    }

    .workshop-window {
      max-height: 95vh;
    }
  }

  .workshop-buttons {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-top: 20px;
  }

  .workshop-button {
    display: block;
    width: 100%;
    margin-top: 0;
    padding: 14px;
    border: 2px solid #a17b48;
    border-radius: 12px;
    background: #f4e4bd;
    color: #55452f;
    font-size: 1rem;
    font-weight: bold;
    cursor: pointer;
  }

  .workshop-button:hover {
    background: #ead29c;
  }

  .chunking-button {
    background: #e2ebd5;
    border-color: #819568;
  }

  .chunking-button:hover {
    background: #d1dfbd;
  }

  @media (max-width: 600px) {
    .workshop-buttons {
      grid-template-columns: 1fr;
    }
  }
</style>
