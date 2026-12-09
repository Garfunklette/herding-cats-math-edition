<script>
  import {
    getGameState,
    submitAnswer,
    completeProblem,
  } from "../lib/game/game-state.svelte.js";
  import { missions } from "../lib/game/missions.js";

  let game = $derived(getGameState());
  let answer = $state("");

  let { onReturnHome } = $props();

  let answerInput = $state();

  $effect(() => {
    game.currentProblem;
    answerInput?.focus();
  });
</script>

<svelte:head>
  <title>Rescue Mission</title>
</svelte:head>

<section
  class="mission-scene"
  style={`--habitat-image: url("${game.currentMission?.habitat.image ?? ""}")`}
>
  <div class="mission-content">
    <header>
      <h1>Rescue Mission</h1>

      {#if game.currentMission}
        <p>{game.currentMission.name}</p>
        <p>
          Problems completed: {game.problemsCompleted} / {game.currentMission
            .problemCount}
        </p>
      {/if}
    </header>

    {#if game.missionComplete}
      <div class="mission-complete">
        <h2>Mission Complete!</h2>
        {#if game.firstMissionCompletion}
          <p>You earned {game.currentMission.fishRewardFirst} fish!</p>

          <h3>You rescued {game.currentMission.cat.name}</h3>

          <p>Welcome to your new home, {game.currentMission.cat.name}!</p>
        {:else}
          <p>Great work! You completed this mission again!</p>
          <p>You earned {game.currentMission.fishRewardRepeat} fish!</p>
          <p>Your fish and rescued cats are safe in your sanctuary.</p>
        {/if}
        <button onclick={onReturnHome}> Return Home </button>
      </div>
    {:else if game.currentProblem}
      <div class="problem">
        <h2>
          {game.currentProblem.firstNumber} - {game.currentProblem.secondNumber}
        </h2>

        <label for="answer">Your answer:</label>
        <input
          id="answer"
          type="number"
          bind:value={answer}
          bind:this={answerInput}
        />

        <button onclick={() => submitAnswer(answer)}>Check Answer</button>

        {#if game.answerFeedback}
          <p>{game.answerFeedback}</p>
        {/if}

        {#if game.answerCorrect}
          <button
            onclick={() => {
              answer = "";
              completeProblem();
            }}
          >
            Next Problem
          </button>
        {/if}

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
  }
</style>
