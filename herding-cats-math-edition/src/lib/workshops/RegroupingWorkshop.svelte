<script>
  //RegroupingWorkshop.svelte

  import { scale, fly } from "svelte/transition";

  import { recordLearningEvidence } from "../learning/evidence.js";

  /**
   * @typedef {Object} Block
   * @property {number} id
   *
   * @typedef {Object} Props
   * @property {number} firstNumber
   * @property {number} secondNumber
   * @property {() => void} onReturnToProblem
   */

  /** @type {Props} */
  let { firstNumber, secondNumber, onReturnToProblem } = $props();

  // Place values — update automatically when a new problem loads.
  let startTens = $derived(Math.floor(firstNumber / 10));
  let startOnes = $derived(firstNumber % 10);
  let subtractTens = $derived(Math.floor(secondNumber / 10));
  let subtractOnes = $derived(secondNumber % 10);

  let requiresRegrouping = $derived(startOnes < subtractOnes);

  // Give every block a unique identity.
  let nextBlockId = 0;

  /** @param {number} count
   * @returns {Block[]}
   */
  function createBlocks(count) {
    return Array.from({ length: count }, () => ({
      id: nextBlockId++,
    }));
  }

  // Working blocks
  /** @type {Block[]} */
  let tensBlocks = $state([]);

  /** @type {Block[]} */
  let onesBlocks = $state([]);

  // Completed target blocks
  /** @type {Block[]} */
  let completedTargetTens = $state([]);

  /** @type {Block[]} */
  let completedTargetOnes = $state([]);

  // Interaction state
  /** @type {number | null} */
  let selectedRodId = $state(null);

  let exchanged = $state(false);
  let onesSubtracted = $state(false);
  let tensSubtracted = $state(false);

  let showHint = $state(false);
  let showWorkedExample = $state(false);
  let hintsUsed = $state(0);
  let usedWorkedExample = $state(false);
  let answerRecorded = $state(false);

  let feedback = $state("Let's look at the ones first.");

  let showMathJournal = $state(false);

  let answer = $state("");
  let answerFeedback = $state("");

  // Derived values
  let tens = $derived(tensBlocks.length);
  let ones = $derived(onesBlocks.length);

  let currentNumber = $derived(tens * 10 + ones);

  let complete = $derived(onesSubtracted && tensSubtracted);
  let remainingOnesNeeded = $derived(Math.max(0, subtractOnes - ones));

  let canExchange = $derived(
    requiresRegrouping && !exchanged && !onesSubtracted,
  );

  let canSubtractOnes = $derived(
    !onesSubtracted &&
      (!requiresRegrouping || exchanged) &&
      ones >= subtractOnes,
  );

  let canSubtractTens = $derived(onesSubtracted && !tensSubtracted);

  let remainingToSubtract = $derived(
    (subtractTens - completedTargetTens.length) * 10 +
      (subtractOnes - completedTargetOnes.length),
  );

  // Select a ten rod that is NOT marked for subtraction
  /** @param {number} id */
  function selectRod(id) {
    if (!canExchange) return;

    selectedRodId = selectedRodId === id ? null : id;

    feedback =
      selectedRodId === null
        ? "Choose a ten to exchange."
        : "You selected a ten! Trade it for ten ones.";
  }

  // Exchange one ten for ten ones
  function exchangeTen() {
    if (selectedRodId === null || !canExchange) return;

    tensBlocks = tensBlocks.filter((rod) => rod.id !== selectedRodId);

    selectedRodId = null;

    onesBlocks = [...onesBlocks, ...createBlocks(10)];

    exchanged = true;

    feedback =
      "Great exchange! One ten became ten ones. We haven't changed the total value!";
  }

  // Subtract the ones
  function subtractTheOnes() {
    if (requiresRegrouping && !exchanged) {
      feedback = "We need to exchange a ten first!";
      return;
    }

    if (onesSubtracted || ones < subtractOnes) return;

    const taken = subtractOnes === 0 ? [] : onesBlocks.slice(-subtractOnes);

    if (subtractOnes > 0) {
      onesBlocks = onesBlocks.slice(0, -subtractOnes);
    }

    completedTargetOnes = taken;
    onesSubtracted = true;

    feedback = "Wonderful! You filled the ones target!";
  }

  // Subtract the tens
  function subtractTheTens() {
    if (!onesSubtracted || tensSubtracted) return;

    const taken = tensBlocks.slice(0, subtractTens);

    tensBlocks = tensBlocks.slice(subtractTens);
    completedTargetTens = taken;
    tensSubtracted = true;

    feedback = "You filled both targets! Great work!";
  }

  // Check the learner's answer and record learning evidence.
  function checkAnswer() {
    if (answer === "" || answerRecorded) return;

    const correctAnswer = firstNumber - secondNumber;
    const submittedAnswer = Number(answer);
    const correct = submittedAnswer === correctAnswer;

    recordLearningEvidence({
      skillId: "subtraction-two-digit-regrouping",
      activityId: "regrouping-workshop",
      problemId: `sub-${firstNumber}-${secondNumber}`,
      correct,
      hintsUsed,
      usedWorkedExample,
      usedVisualAid: true,
      attempts: 1,
    });

    if (correct) {
      answerRecorded = true;
      answerFeedback = "Correct! You solved it! Great work! 🐱";
    } else {
      answerFeedback = "Not quite! Let's look at our tens and ones again.";
    }
  }

  // Reset everything
  function reset() {
    nextBlockId = 0;

    tensBlocks = createBlocks(startTens);
    onesBlocks = createBlocks(startOnes);

    completedTargetTens = [];
    completedTargetOnes = [];

    selectedRodId = null;

    exchanged = false;
    onesSubtracted = false;
    tensSubtracted = false;

    showHint = false;
    showWorkedExample = false;

    feedback = "Let's look at the ones first.";

    answer = "";
    answerFeedback = "";

    hintsUsed = 0;
    usedWorkedExample = false;
    answerRecorded = false;
  }

  // Reset when a different problem is loaded.
  $effect(() => {
    reset();
  });
</script>

<section class="workshop">
  <header>
    <h1>Regrouping Workshop</h1>
  </header>

  <!-- TOP: INSTRUCTIONS -->
  <div class="feedback" aria-live="polite">
    {answerFeedback || feedback}
  </div>

  <div class="workshop-layout">
    <!-- LEFT: BLOCK WORKSHOP -->
    <div class="block-workshop">
      <!-- PROBLEM AND ANSWER -->
      <div class="problem-heading">
        <strong>{firstNumber} − {secondNumber} = ?</strong>

        <div class="answer-entry">
          <label for="regrouping-answer">My answer:</label>

          <input
            id="regrouping-answer"
            type="number"
            step="1"
            bind:value={answer}
            placeholder="?"
            aria-label="Enter your answer"
          />
        </div>

        <button
          class="action-button"
          onclick={checkAnswer}
          disabled={answer === "" || answer === null || answerRecorded}
        >
          Check answer
        </button>

        {#if complete}
          <button class="action-button" onclick={onReturnToProblem}>
            Return to problem
          </button>

          <button class="secondary" onclick={reset}> Start again </button>
        {/if}
      </div>
      <div class="workshop-rows">
        <!-- ROW 1: WORKING BLOCKS AND ACTIONS -->
        <div class="workshop-row">
          <div class="working-area">
            <div class="number-display">
              <!-- TENS TRAY -->
              <div class="place-value">
                <h2>Tens</h2>

                <div class="blocks">
                  {#each tensBlocks as rod, i (rod.id)}
                    <button
                      class="rod"
                      class:selected={selectedRodId === rod.id}
                      class:exchange-ready={canExchange}
                      onclick={() => selectRod(rod.id)}
                      disabled={!canExchange}
                      aria-label={`Select ten rod ${i + 1} for exchange`}
                      aria-pressed={selectedRodId === rod.id}
                      in:fly={{ y: -10, duration: 250 }}
                      out:fly={{ y: -30, duration: 300 }}
                    >
                      {#each Array(10) as _}
                        <span class="rod-segment"></span>
                      {/each}
                    </button>
                  {/each}

                  {#if tens === 0}
                    <span class="empty">No tens remaining</span>
                  {/if}
                </div>

                <strong>{tens} tens</strong>

                {#if canExchange}
                  <p class="column-instruction">Select a blue ten to trade.</p>
                {:else}
                  <p class="column-instruction"></p>
                {/if}
              </div>

              <!-- ONES TRAY -->
              <div class="place-value">
                <h2>Ones</h2>

                <div class="blocks">
                  {#each onesBlocks as cube, i (cube.id)}
                    <span
                      class="cube"
                      in:fly={{
                        y: -15,
                        duration: 250,
                        delay: Math.max(0, i - startOnes) * 45,
                      }}
                      out:scale={{ duration: 180 }}
                      aria-label="One remaining"
                    ></span>
                  {/each}
                  {#if ones === 0}
                    <span class="empty">No ones remaining</span>
                  {/if}
                </div>

                <strong>{ones} ones</strong>

                {#if requiresRegrouping && !exchanged}
                  <p class="column-instruction warning">
                    Need {remainingOnesNeeded} more ones!
                  </p>
                {:else}
                  <p class="column-instruction"></p>
                {/if}
              </div>
            </div>
          </div>

          <aside class="action-panel">
            <div class="value-card">
              <span>Working value</span>
              <strong>{currentNumber}</strong>
            </div>

            <h3>Actions</h3>

            <button
              class="action-button"
              class:action-ready={canExchange && selectedRodId !== null}
              onclick={exchangeTen}
              disabled={!canExchange || selectedRodId === null}
            >
              1. {exchanged
                ? "Ten exchanged ✓"
                : requiresRegrouping
                  ? "Exchange one ten"
                  : "No exchange needed"}
            </button>

            <button
              class="action-button"
              class:action-ready={canSubtractOnes}
              onclick={subtractTheOnes}
              disabled={!canSubtractOnes}
            >
              2. {onesSubtracted
                ? "Ones subtracted ✓"
                : `Subtract ${subtractOnes} ones`}
            </button>
          </aside>
        </div>

        <!-- ROW 2: TARGET BLOCKS AND FINAL ACTION -->
        <div class="workshop-row">
          <div class="target-area">
            <div class="target-columns">
              <div class="target-column">
                <h4>Tens</h4>

                <div class="blocks">
                  {#each Array(subtractTens) as _, i}
                    <div
                      class="rod"
                      class:completed={i < completedTargetTens.length}
                    >
                      {#each Array(10) as _}
                        <span class="rod-segment"></span>
                      {/each}
                    </div>
                  {/each}
                </div>

                <strong>
                  {completedTargetTens.length} / {subtractTens}
                </strong>
              </div>

              <div class="target-column">
                <h4>Ones</h4>

                <div class="blocks">
                  {#each Array(subtractOnes) as _, i}
                    <span
                      class="cube"
                      class:completed={i < completedTargetOnes.length}
                    ></span>
                  {/each}
                </div>

                <strong>
                  {completedTargetOnes.length} / {subtractOnes}
                </strong>
              </div>
            </div>
          </div>

          <aside class="action-panel">
            <div class="value-card">
              <span>Left to subtract</span>
              <strong>{remainingToSubtract}</strong>
            </div>

            <button
              class="action-button"
              class:action-ready={canSubtractTens}
              onclick={() => {
                console.log("Subtract tens clicked");
                subtractTheTens();
                console.log("Tens after click:", tensSubtracted);
              }}
              disabled={!canSubtractTens}
            >
              3. {tensSubtracted
                ? "Tens subtracted ✓"
                : `Subtract ${subtractTens} tens`}
            </button>
          </aside>
        </div>
      </div>

      <!-- RIGHT: MATH JOURNAL -->
      <aside class="math-journal" class:collapsed={!showMathJournal}>
        <button
          class="journal-toggle"
          onclick={() => (showMathJournal = !showMathJournal)}
          aria-expanded={showMathJournal}
        >
          <span>Math Journal</span>
          <span>{showMathJournal ? "▲" : "▼"}</span>
        </button>

        {#if showMathJournal}
          <p>Original equation {firstNumber} − {secondNumber} = ?</p>
          <p class="journal-subtitle">Watch how our equation changes.</p>

          <div class="journal-step" class:active={!exchanged}>
            <span class="step-number">1</span>
            <div>
              <strong>Break apart</strong>
              <p>
                {firstNumber - startOnes} + {startOnes} − {subtractTens * 10} − {subtractOnes}
              </p>
            </div>
          </div>

          {#if exchanged}
            <div class="journal-step active" in:fly={{ y: 12, duration: 300 }}>
              <span class="step-number">2</span>
              <div>
                <strong>Exchange</strong>
                <p>
                  {(startTens - 1) * 10} + 10 + {startOnes} − {subtractTens *
                    10} −
                  {subtractOnes}
                  =
                </p>
                <small>One ten became ten ones.</small>
                <p>
                  {(startTens - 1) * 10} - {subtractTens * 10} + {startOnes +
                    10} -
                  {subtractOnes}
                </p>
                <small>Rearranged</small>
              </div>
            </div>
          {:else}
            <div class="journal-step pending">
              <span class="step-number">2</span>
              <div>
                <strong>Regroup</strong>
                <p>Trade one ten for ten ones.</p>
              </div>
            </div>
          {/if}

          {#if onesSubtracted}
            <div class="journal-step active" in:fly={{ y: 12, duration: 300 }}>
              <span class="step-number">3</span>
              <div>
                <strong>Subtract ones</strong>
                <p>
                  {(startTens - (exchanged ? 1 : 0)) * 10}
                  − {subtractTens * 10}
                  + {startOnes + (exchanged ? 10 : 0) - subtractOnes}
                </p>
                <small>
                  {startOnes + (requiresRegrouping ? 10 : 0)} − {subtractOnes} =
                  {ones}
                </small>
              </div>
            </div>
          {:else}
            <div class="journal-step pending">
              <span class="step-number">3</span>
              <div>
                <strong>Subtract ones</strong>
                <p>Take away {subtractOnes} ones.</p>
              </div>
            </div>
          {/if}

          {#if tensSubtracted}
            <div class="journal-step active" in:fly={{ y: 12, duration: 300 }}>
              <span class="step-number">4</span>
              <div>
                <strong>Subtract tens</strong>
                <p>{currentNumber}</p>
                <small>{tens} tens + {ones} ones</small>
              </div>
            </div>
          {:else}
            <div class="journal-step pending">
              <span class="step-number">4</span>
              <div>
                <strong>Subtract tens</strong>
                <p>Take away {subtractTens} tens.</p>
              </div>
            </div>
          {/if}

          {#if complete}
            <div class="journal-answer">
              <span>Your answer</span>
              <strong>{currentNumber}</strong>
            </div>
          {/if}
        {/if}
      </aside>

      <!--HINTS and HELP -->
      <div class="help-actions">
        <button
          class="secondary"
          onclick={() => {
            showHint = !showHint;

            if (showHint) {
              hintsUsed += 1;
            }
          }}
        >
          {showHint ? "Hide hint" : "Show hint"}
        </button>

        <button
          class="secondary"
          onclick={() => {
            showWorkedExample = !showWorkedExample;

            if (showWorkedExample) {
              usedWorkedExample = true;
            }
          }}
        >
          {showWorkedExample ? "Hide example" : "Worked example"}
        </button>

        <button class="secondary" onclick={reset}> Start again </button>
      </div>
    </div>

    {#if showHint}
      <aside class="help-panel">
        <h3>Hint</h3>

        {#if canExchange}
          You need {subtractOnes} ones, but only have {ones}. Select a blue ten
          and exchange it for ten ones.
        {:else if !onesSubtracted}
          Take away {subtractOnes} ones from {ones} ones.
        {:else if !tensSubtracted}
          Take away {subtractTens} tens from {tens} tens.
        {:else}
          You did it! {currentNumber} is your answer.
        {/if}
      </aside>
    {/if}

    {#if showWorkedExample}
      <aside class="help-panel">
        <h3>Worked example: {firstNumber} − {secondNumber}</h3>
        <ol>
          <li>Start with {startTens} tens and {startOnes} ones.</li>
          {#if requiresRegrouping}
            <li>Exchange one ten for ten ones.</li>
          {:else}
            <li>No exchange is needed.</li>
          {/if}
          <li>Subtract {subtractOnes} ones.</li>
          <li>Subtract {subtractTens} tens.</li>
          <li>Answer: {firstNumber - secondNumber}.</li>
        </ol>
      </aside>
    {/if}
  </div>
</section>

<style>
  .workshop {
    max-width: 1050px;
    margin: 0 auto;
    padding: 1rem;
    color: #333;
    font-family: sans-serif;
  }

  header {
    text-align: center;
    margin-bottom: 1.25rem;
  }

  header h1 {
    margin-bottom: 0.4rem;
  }

  .workshop-layout {
    display: block;
  }

  .block-workshop {
    min-width: 0;
  }

  .problem-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-bottom: 0.75rem;
  }

  .problem-heading strong {
    color: #2563eb;
  }

  .number-display {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
  }

  .place-value {
    border: 2px solid #ddd;
    border-radius: 12px;
    padding: 0.75rem;
    min-width: 0;
    text-align: center;
  }

  .place-value h2 {
    margin-top: 0;
  }

  .rod {
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 23px;
    padding: 3px;
    border: 2px solid #1d4ed8;
    border-radius: 4px;
    background: #2563eb;
    cursor: pointer;
    transition:
      background 150ms,
      transform 150ms;
  }

  .rod-segment {
    height: 7px;
    background: #bfdbfe;
    border-radius: 2px;
  }

  .rod:hover:not(:disabled) {
    transform: translateY(-3px);
  }

  .rod.selected {
    background: #d97706;
    border-color: #92400e;
    outline: 3px solid #fbbf24;
  }

  .rod.selected .rod-segment {
    background: #fef3c7;
  }

  .rod:disabled {
    opacity: 1;
  }

  .cube {
    display: inline-block;
    width: 19px;
    height: 19px;
    background: #eab308;
    border: 1px solid #a16207;
    border-radius: 3px;
  }

  .column-instruction {
    font-size: 0.8rem;
    color: #64748b;
    min-height: 1.8rem;
  }

  .warning {
    color: #b45309;
  }

  .target-area {
    background: #fff7ed;
    border: 1px solid #fed7aa;
  }

  .math-journal {
    border: 2px solid #ddd;
    border-radius: 12px;
    padding: 1rem;
    background: #fafafa;
    position: sticky;
    top: 1rem;
  }

  .journal-subtitle {
    font-size: 0.85rem;
    color: #64748b;
    margin-top: 0;
  }

  .journal-step {
    display: flex;
    gap: 0.6rem;
    padding: 0.75rem 0;
    border-bottom: 1px solid #ddd;
    transition: background 200ms;
  }

  .journal-step.active {
    background: #eff6ff;
    border-radius: 8px;
    padding: 0.75rem;
    margin: 0.25rem 0;
  }

  .journal-step.pending {
    opacity: 0.55;
  }

  .step-number {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 25px;
    height: 25px;
    border-radius: 50%;
    background: #64748b;
    color: white;
    font-weight: bold;
  }

  .journal-step.active .step-number {
    background: #2563eb;
  }

  .journal-step p {
    margin: 0.4rem 0;
    font-size: 0.95rem;
    overflow-wrap: anywhere;
  }

  .journal-step small {
    color: #64748b;
  }

  .journal-answer {
    margin-top: 1rem;
    padding: 1rem;
    background: #dcfce7;
    border-radius: 10px;
    text-align: center;
  }

  .journal-answer span {
    display: block;
    color: #166534;
  }

  .journal-answer strong {
    display: block;
    font-size: 2rem;
    color: #15803d;
  }

  .feedback {
    background: #eff6ff;
    border-radius: 10px;
    padding: 0.9rem;
    margin-top: 1rem;
    text-align: center;
  }

  .help-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
    margin-top: 0.75rem;
  }

  button {
    border: 0;
    border-radius: 8px;
    padding: 0.7rem 0.9rem;
    background: #2563eb;
    color: white;
    font-size: 0.95rem;
    cursor: pointer;
  }

  button:hover:not(:disabled) {
    background: #1d4ed8;
  }

  button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  button:focus-visible {
    outline: 3px solid #f59e0b;
    outline-offset: 3px;
  }

  .secondary {
    background: #64748b;
  }

  .secondary:hover:not(:disabled) {
    background: #475569;
  }

  .empty {
    color: #777;
    font-size: 0.8rem;
  }

  .help-panel {
    background: #fef3c7;
    border-radius: 10px;
    padding: 1rem;
    margin-top: 0.75rem;
  }

  @media (max-width: 700px) {
    .workshop-layout {
      grid-template-columns: minmax(0, 1fr);
    }

    .help-actions {
      grid-column: 1;
    }

    .math-journal {
      position: static;
    }
  }
  @media (max-width: 400px) {
    .workshop {
      padding: 0.5rem;
    }

    .number-display {
      gap: 0.4rem;
    }

    .place-value {
      padding: 0.5rem;
    }

    .rod {
      width: 19px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .rod {
      transition: none;
    }
  }

  .target-area {
    background: #fff7f7;
    border: 2px solid #e5b4b4;
    border-radius: 12px;
    padding: 0.75rem;
  }

  .target-column {
    text-align: center;
  }

  .target-column h4 {
    margin-bottom: 0.5rem;
  }

  .target-column .rod {
    background: #c96c6c;
    border-color: #a84444;
  }

  .target-column .rod .rod-segment {
    background: #f6caca;
  }

  .target-column .cube {
    background: #c96c6c;
    border-color: #a84444;
  }

  .target-column .completed {
    background: #2563eb;
    border-color: #1d4ed8;
  }

  .target-column .completed .rod-segment {
    background: #bfdbfe;
  }

  .target-column .cube.completed {
    background: #eab308;
    border: 1px solid #a16207;
  }

  .blocks {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: center;
    align-items: flex-start;
    gap: 5px;
  }

  .rod {
    display: flex;
    flex-direction: column;
    flex: 0 0 23px;
    width: 23px;
    box-sizing: border-box;
  }

  .target-columns {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
    align-items: stretch;
  }

  .target-column {
    min-width: 0;
    padding: 0.5rem;
    border: 1px solid #e5b4b4;
    border-radius: 8px;
    background: #fffafa;
    text-align: center;
  }

  .target-column .blocks {
    min-height: 85px;
    align-content: flex-start;
  }

  .target-column h4 {
    margin-top: 0;
  }

  .help-actions {
    grid-column: 1 / -1;
  }

  .block-workshop {
    min-width: 0;
  }

  .math-journal {
    min-width: 0;
    align-self: start;
  }

  .target-area {
    margin-top: 1rem;
  }

  .working-area {
    margin-bottom: 0.75rem;
  }

  /* Keep working trays the same size */
  .place-value {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-height: 290px;
    box-sizing: border-box;
  }

  /* Keep block display areas consistent */
  .place-value .blocks {
    width: 100%;
    min-height: 100px;
    align-content: flex-start;
  }

  /* Reserve space for instructions */
  .column-instruction {
    min-height: 2.5rem;
    margin: 0.5rem 0;
  }

  /* Keep the tray counts in a consistent position */
  .place-value > strong {
    margin-top: 0.5rem;
  }

  /* Outer working area */
  .working-area {
    background: #f8fafc;
    border: 2px solid #cbd5e1;
    border-radius: 12px;
    padding: 0.75rem;
    margin-bottom: 1rem;
  }

  /* Keep two place-value trays side by side */
  .number-display {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }

  /* Tens tray: blue */
  .place-value:first-child {
    background: #eff6ff;
    border-color: #93c5fd;
  }

  .place-value:first-child h2 {
    color: #1d4ed8;
  }

  /* Ones tray: yellow */
  .place-value:last-child {
    background: #fefce8;
    border-color: #fde047;
  }

  .place-value:last-child h2 {
    color: #a16207;
  }
  /* Draw attention to rods that can be exchanged */
  .rod.exchange-ready:not(.selected):not(:has(~ .selected)) {
    animation: exchange-pulse 1.6s ease-in-out infinite;
    cursor: pointer;
  }

  @keyframes exchange-pulse {
    0%,
    100% {
      box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.15);
    }

    50% {
      box-shadow: 0 0 0 5px rgba(37, 99, 235, 0.3);
    }
  }

  /* Strong highlight for the selected rod */
  .rod.exchange-ready.selected {
    background: #d97706;
    border-color: #92400e;
    outline: 3px solid #fbbf24;
    transform: translateY(-4px);
  }

  @media (prefers-reduced-motion: reduce) {
    .rod.exchange-ready {
      animation: none;
    }
  }

  .math-journal {
    min-width: 0;
  }

  .math-journal.collapsed {
    padding: 0.5rem;
  }

  .journal-toggle {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    background: #e2e8f0;
    color: #334155;
    font-weight: bold;
    text-align: left;
  }

  .journal-toggle:hover {
    background: #cbd5e1;
  }

  /* Two stacked rows */
  .workshop-rows {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .workshop-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 190px;
    gap: 0.75rem;
    align-items: stretch;
  }

  /* Working trays */
  .working-area {
    min-width: 0;
    margin: 0;
  }

  .number-display {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .place-value {
    min-height: 235px;
  }

  /* Right-hand action panels */
  .action-panel {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
    padding: 0.75rem;
    background: #f1f5f9;
    border: 1px solid #cbd5e1;
    border-radius: 12px;
    min-width: 0;
  }

  .action-panel h3 {
    margin: 0.25rem 0;
    font-size: 1rem;
  }

  .value-card {
    background: white;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 0.75rem;
    text-align: center;
  }

  .value-card span {
    display: block;
    color: #64748b;
    font-size: 0.85rem;
  }

  .value-card strong {
    display: block;
    font-size: 1.8rem;
  }

  /* Persistent buttons */
  .action-panel .action-button {
    width: 100%;
    min-height: 52px;
    margin: 0;
    line-height: 1.25;
  }

  .action-panel .action-button:disabled {
    background: #cbd5e1;
    color: #64748b;
    opacity: 1;
  }

  .action-panel .action-button.action-ready {
    background: #2563eb;
    color: white;
  }

  .action-panel .action-button.action-ready:hover {
    background: #1d4ed8;
  }

  /* Target trays */
  .target-area {
    min-width: 0;
    margin: 0;
  }

  /* Narrow screens */
  @media (max-width: 650px) {
    .workshop-row {
      grid-template-columns: minmax(0, 1fr);
    }

    .action-panel {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .action-panel h3 {
      grid-column: 1 / -1;
    }

    .value-card {
      grid-column: 1 / -1;
    }
  }

  /* Compact workshop for shorter browser windows */
  @media (max-height: 750px) {
    .workshop {
      padding: 0.5rem;
    }

    header {
      margin-bottom: 0.5rem;
    }

    header h1 {
      font-size: clamp(1.5rem, 4vh, 2.2rem);
      margin: 0;
    }

    .feedback {
      padding: 0.5rem;
      margin-top: 0.5rem;
    }

    .workshop-rows {
      gap: 0.5rem;
    }

    .workshop-row {
      gap: 0.5rem;
    }

    .working-area,
    .target-area {
      padding: 0.5rem;
    }

    .place-value {
      min-height: 170px;
      padding: 0.5rem;
    }

    .place-value .blocks {
      min-height: 65px;
      gap: 3px;
    }

    .target-column .blocks {
      min-height: 55px;
    }

    .target-column {
      padding: 0.35rem;
    }

    .action-panel {
      padding: 0.5rem;
      gap: 0.4rem;
    }

    .value-card {
      padding: 0.4rem;
    }

    .value-card strong {
      font-size: 1.4rem;
    }

    .action-panel .action-button {
      min-height: 42px;
      padding: 0.4rem;
      font-size: 0.85rem;
    }

    .help-actions {
      margin-top: 0.4rem;
    }

    .help-actions button {
      padding: 0.5rem 0.7rem;
    }
  }

  .answer-entry {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .answer-entry label {
    font-weight: 600;
  }

  .answer-entry input {
    width: 85px;
    min-height: 42px;
    padding: 0.4rem;
    border: 2px solid #93c5fd;
    border-radius: 8px;
    font-size: 1.2rem;
    text-align: center;
  }

  .feedback {
    min-height: 1.5rem;
  }

  .problem-heading {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.75rem;
    padding: 0.5rem 0;
  }

  .answer-entry {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-left: auto;
  }

  /* Animate blocks as they enter the subtraction targets */
  .target-column .completed {
    animation: target-fill 300ms ease-out;
  }

  @keyframes target-fill {
    0% {
      transform: scale(0.65);
      opacity: 0.5;
    }

    70% {
      transform: scale(1.12);
    }

    100% {
      transform: scale(1);
      opacity: 1;
    }
  }
</style>
