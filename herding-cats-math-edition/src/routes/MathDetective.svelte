<script>
  import { getMathDetectiveProblems } from "../lib/learning/math-detective-problems.js";
  import { recordLearningEvidence } from "../lib/learning/evidence.js";
  import CountingCounters from "../lib/components/math/CountingCounters.svelte";

  let { onReturnHome } = $props();

  const ACTIVITY_ID = "operation-selection-workshop";
  const SESSION_LENGTH = 5;

  let problems = $state(getMathDetectiveProblems(SESSION_LENGTH));
  let currentIndex = $state(0);
  let stage = $state("choose-operation");

  let selectedOperation = $state("");
  let answer = $state("");
  let hintVisible = $state(false);
  let usedVisualAid = $state(false);

  let operationAttempts = $state(0);
  let calculationAttempts = $state(0);

  let operationFirstChoiceCorrect = $state(null);
  let calculationFirstAnswerCorrect = $state(null);

  let operationHintUsed = $state(false);
  let calculationHintUsed = $state(false);

  let operationRecorded = $state(false);
  let calculationRecorded = $state(false);

  let feedback = $state("");

  let currentProblem = $derived(problems[currentIndex]);
  let isComplete = $derived(currentIndex >= problems.length);

  function resetProblemState() {
    stage = "choose-operation";
    selectedOperation = "";
    answer = "";
    hintVisible = false;
    usedVisualAid = false;

    operationAttempts = 0;
    calculationAttempts = 0;

    operationFirstChoiceCorrect = null;
    calculationFirstAnswerCorrect = null;

    operationHintUsed = false;
    calculationHintUsed = false;

    operationRecorded = false;
    calculationRecorded = false;

    feedback = "";
  }

  function recordOperationEvidence() {
    if (operationRecorded || operationFirstChoiceCorrect === null) {
      return;
    }

    recordLearningEvidence({
      skillId: "operation-selection-add-subtract",
      correct: operationFirstChoiceCorrect,
      activityId: ACTIVITY_ID,
      problemId: currentProblem.id,
      hintsUsed: operationHintUsed ? 1 : 0,
      usedWorkedExample: false,
      usedVisualAid: false,
      attempts: operationAttempts,
    });

    operationRecorded = true;
  }

  function recordCalculationEvidence() {
    if (calculationRecorded || calculationFirstAnswerCorrect === null) {
      return;
    }

    recordLearningEvidence({
      skillId:
        currentProblem.operation === "addition"
          ? "addition-within-20"
          : "subtraction-within-20",
      correct: calculationFirstAnswerCorrect,
      activityId: ACTIVITY_ID,
      problemId: currentProblem.id,
      hintsUsed: calculationHintUsed ? 1 : 0,
      usedWorkedExample: false,
      usedVisualAid,
      attempts: calculationAttempts,
    });

    calculationRecorded = true;
  }

  function chooseOperation(operation) {
    if (stage !== "choose-operation") return;

    operationAttempts++;
    selectedOperation = operation;

    // Preserve the first choice, even if the learner retries.
    if (operationFirstChoiceCorrect === null) {
      operationFirstChoiceCorrect = operation === currentProblem.operation;
    }

    if (operation === currentProblem.operation) {
      recordOperationEvidence();

      feedback = "Excellent detective work! You found the right operation.";
      stage = "solve";
    } else {
      feedback =
        "Good try! Let's look at the clues again. Think about what is happening in the story.";
    }
  }

  function submitAnswer() {
    if (stage !== "solve" || answer === "" || answer === null) return;

    const submittedAnswer = Number(answer);

    if (!Number.isFinite(submittedAnswer)) return;

    calculationAttempts++;

    // Preserve the first submitted answer's outcome.
    if (calculationFirstAnswerCorrect === null) {
      calculationFirstAnswerCorrect = submittedAnswer === currentProblem.answer;
    }

    if (submittedAnswer === currentProblem.answer) {
      recordCalculationEvidence();

      feedback = "You solved the mystery! Wonderful work.";
      stage = "complete-problem";
    } else {
      feedback =
        "Not quite yet. Take another look at your numbers. You can try again!";
    }
  }

  function revealHint() {
    hintVisible = true;

    if (stage === "choose-operation") {
      operationHintUsed = true;
    } else if (stage === "solve") {
      calculationHintUsed = true;
    }
  }

  function continueAfterMistake() {
    if (stage === "choose-operation") {
      selectedOperation = "";
      feedback = "";
      hintVisible = false;
    }
  }

  function moveToNextProblem() {
    currentIndex++;

    if (!isComplete) {
      resetProblemState();
    }
  }

  function finishSession() {
    onReturnHome();
  }
</script>

<svelte:head>
  <title>Math Detective | Herding Cats: Math Edition</title>
</svelte:head>

<section class="detective">
  {#if isComplete}
    <div class="completion-card">
      <div class="decoration" aria-hidden="true">🔎 🐾 🐈</div>
      <h1>Mystery Solved!</h1>
      <p>You investigated all {problems.length} mysteries.</p>
      <p>Every mystery helps you become a stronger math detective.</p>
      <button class="primary-button" onclick={finishSession}>
        Return Home
      </button>
    </div>
  {:else}
    <header class="detective-header">
      <button class="back-button" onclick={onReturnHome}> ← Home </button>
      <div>
        <p class="eyebrow">A Math Detective Adventure</p>
        <h1>What's the Mystery?</h1>
      </div>
      <p class="progress">
        Mystery {currentIndex + 1} of {problems.length}
      </p>
    </header>

    <div class="progress-track" aria-label="Session progress">
      <div
        class="progress-fill"
        style={`width: ${(currentIndex / problems.length) * 100}%`}
      ></div>
    </div>

    <article class="mystery-card">
      <div class="magnifier" aria-hidden="true">🔍</div>
      <h2>Read the clues carefully!</h2>
      <p class="story">{currentProblem.story}</p>

      {#if stage === "choose-operation"}
        <div class="choice-area">
          <h3>Which operation solves this mystery?</h3>
          <p>Think about what is happening in the story.</p>

          <div class="operation-buttons">
            <button
              class="operation-button"
              onclick={() => chooseOperation("addition")}
            >
              <span class="operation-symbol">+</span>
              <span>Addition</span>
            </button>

            <button
              class="operation-button"
              onclick={() => chooseOperation("subtraction")}
            >
              <span class="operation-symbol">−</span>
              <span>Subtraction</span>
            </button>
          </div>

          {#if feedback}
            <div class="feedback">
              <p>{feedback}</p>
              <button class="secondary-button" onclick={continueAfterMistake}>
                Try again
              </button>
            </div>
          {/if}
        </div>
      {:else if stage === "solve"}
        <div class="equation-area">
          <h3>You chose {selectedOperation}!</h3>
          <p>Now solve the problem.</p>

          <div class="equation">
            {currentProblem.firstNumber}
            {currentProblem.operation === "addition" ? "+" : "−"}
            {currentProblem.secondNumber}
            =
            <span class="answer-placeholder">?</span>
          </div>

          <details class="math-tools">
            <summary>🧮 Math Tools — Use counters</summary>

            <p class="tools-description">
              Move counters between groups, add some, or take some away to help
              you work out the answer.
            </p>

            <CountingCounters
              firstNumber={currentProblem.firstNumber}
              secondNumber={currentProblem.secondNumber}
              onUse={() => (usedVisualAid = true)}
            />
          </details>

          <form
            onsubmit={(event) => {
              event.preventDefault();
              submitAnswer();
            }}
          >
            <label for="detective-answer">Your answer</label>
            <input
              id="detective-answer"
              type="number"
              min="0"
              max="20"
              bind:value={answer}
              placeholder="?"
            />
            <button class="primary-button" type="submit"> Check Answer </button>
          </form>

          {#if feedback}
            <div class="feedback">
              <p>{feedback}</p>
            </div>
          {/if}
        </div>
      {:else if stage === "complete-problem"}
        <div class="success-area">
          <div class="success-icon" aria-hidden="true">⭐</div>
          <h3>Mystery solved!</h3>
          <div class="equation">
            {currentProblem.firstNumber}
            {currentProblem.operation === "addition" ? "+" : "−"}
            {currentProblem.secondNumber}
            =
            {currentProblem.answer}
          </div>
          <p>{currentProblem.explanation}</p>
          <p class="feedback">{feedback}</p>
          <button class="primary-button" onclick={moveToNextProblem}>
            {currentIndex === problems.length - 1
              ? "Finish Adventure"
              : "Next Mystery"}
          </button>
        </div>
      {/if}

      {#if stage !== "complete-problem"}
        <div class="hint-area">
          {#if hintVisible}
            <p class="hint">{currentProblem.hint}</p>
          {:else}
            <button class="hint-button" onclick={revealHint}>
              💡 Give me a hint
            </button>
          {/if}
        </div>
      {/if}
    </article>
  {/if}
</section>

<style>
  .detective {
    max-width: 850px;
    margin: 0 auto;
    padding: 24px;
    color: #443c30;
  }

  .detective-header {
    display: grid;
    grid-template-columns: 1fr 2fr 1fr;
    align-items: center;
    gap: 12px;
    text-align: center;
  }

  .detective-header h1 {
    margin: 4px 0;
    color: #302b25;
    font-size: clamp(1.7rem, 4vw, 2.4rem);
  }

  .eyebrow {
    margin: 0;
    color: #78966b;
    font-weight: bold;
  }

  .back-button,
  .hint-button,
  .secondary-button {
    border: 0;
    border-radius: 8px;
    padding: 10px 14px;
    background: #e5dfd4;
    color: #443c30;
    font-weight: bold;
    cursor: pointer;
  }

  .progress {
    font-weight: bold;
    font-size: 0.9rem;
  }

  .progress-track {
    height: 9px;
    margin: 20px 0;
    overflow: hidden;
    border-radius: 10px;
    background: #e5dfd4;
  }

  .progress-fill {
    height: 100%;
    border-radius: inherit;
    background: #78966b;
    transition: width 0.2s ease;
  }

  .mystery-card,
  .completion-card {
    padding: 32px;
    border: 2px solid #e3d7c4;
    border-radius: 18px;
    background: #fffdf8;
    box-shadow: 0 5px 18px rgb(68 60 48 / 8%);
    text-align: center;
  }

  .magnifier {
    font-size: 2.5rem;
  }

  .mystery-card h2 {
    margin: 8px 0 18px;
    color: #514637;
  }

  .story {
    max-width: 620px;
    margin: 0 auto 28px;
    font-size: 1.25rem;
    line-height: 1.7;
  }

  .choice-area h3,
  .equation-area h3,
  .success-area h3 {
    margin-bottom: 6px;
  }

  .choice-area > p,
  .equation-area > p {
    margin-top: 0;
    color: #70695f;
  }

  .operation-buttons {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 18px;
    margin: 24px 0;
  }

  .operation-button {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    min-width: 150px;
    padding: 18px;
    border: 2px solid #c9d5bf;
    border-radius: 14px;
    background: #f3f7ef;
    color: #3e5736;
    font-size: 1rem;
    font-weight: bold;
    cursor: pointer;
    transition: transform 0.2s ease;
  }

  .operation-button:hover {
    transform: translateY(-3px);
  }

  .operation-symbol {
    font-size: 2.8rem;
  }

  .equation {
    margin: 24px 0;
    font-size: 2.2rem;
    font-weight: bold;
    letter-spacing: 4px;
  }

  .answer-placeholder {
    display: inline-block;
    min-width: 48px;
    border-bottom: 3px solid #78966b;
  }

  .equation-area form {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  .equation-area label {
    font-weight: bold;
  }

  .equation-area input {
    width: 120px;
    padding: 12px;
    border: 2px solid #c9d5bf;
    border-radius: 10px;
    font-size: 1.5rem;
    text-align: center;
  }

  .primary-button {
    padding: 13px 26px;
    border: 0;
    border-radius: 10px;
    background: #78966b;
    color: white;
    font-size: 1rem;
    font-weight: bold;
    cursor: pointer;
  }

  .primary-button:hover {
    background: #657f59;
  }

  .feedback {
    margin: 18px 0;
    color: #514637;
    font-weight: bold;
  }

  .hint-area {
    margin-top: 24px;
  }

  .hint {
    padding: 14px;
    border-radius: 10px;
    background: #f5f0df;
    color: #66552f;
    line-height: 1.5;
  }

  .success-icon {
    font-size: 3rem;
  }

  .success-area > p {
    line-height: 1.6;
  }

  .completion-card h1 {
    color: #514637;
    font-size: 2.2rem;
  }

  .decoration {
    font-size: 2.5rem;
  }

  button:focus-visible,
  input:focus-visible {
    outline: 3px solid #b28b45;
    outline-offset: 3px;
  }

  @media (max-width: 600px) {
    .detective {
      padding: 14px;
    }

    .detective-header {
      grid-template-columns: 1fr;
    }

    .back-button {
      justify-self: start;
    }

    .progress {
      margin: 0;
    }

    .mystery-card,
    .completion-card {
      padding: 22px 16px;
    }

    .story {
      font-size: 1.1rem;
    }

    .operation-buttons {
      gap: 10px;
    }

    .operation-button {
      min-width: 120px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .progress-fill,
    .operation-button {
      transition: none;
    }
  }

  .math-tools {
    margin: 20px auto;
    max-width: 620px;
    padding: 14px;
    border: 1px solid #d8c9a8;
    border-radius: 12px;
    background: #f9f6ed;
    text-align: left;
  }

  .math-tools summary {
    color: #514637;
    font-weight: bold;
    cursor: pointer;
    padding: 4px;
  }

  .math-tools summary:focus-visible {
    outline: 3px solid #b28b45;
    outline-offset: 3px;
  }

  .tools-description {
    color: #70695f;
    line-height: 1.5;
  }
</style>
