<script>
  import { fly, scale } from "svelte/transition";

  /**
   * @typedef {Object} Chunk
   * @property {number} id
   * @property {number} value
   *
   * @typedef {Object} HistoryStep
   * @property {number} id
   * @property {number} amount
   * @property {number} startingValue
   * @property {number} result
   */

  /**
   * @typedef {Object} Props
   * @property {number} firstNumber
   * @property {number} secondNumber
   * @property {() => void} onReturnToProblem
   */

  /** @type {Props} */
  let { firstNumber, secondNumber, onReturnToProblem } = $props();

  // Chunking state
  let nextChunkId = 0;
  /** @type {Chunk[]} */
  let chunks = $state([]);

  /** @type {number} */
  let remaining = $state(0);

  /** @type {HistoryStep[]} */
  let history = $state([]);

  /** @type {number | null} */
  let selectedChunkId = $state(null);
  let splitAmount = $state("");

  // Help and feedback
  let feedback = $state("Choose a chunk to get started.");
  let showHint = $state(false);
  let showWorkedExample = $state(false);
  let showMathJournal = $state(false);

  // Answer entry
  let answer = $state("");

  // Derived values
  let selectedChunk = $derived(
    chunks.find((chunk) => chunk.id === selectedChunkId) ?? null,
  );

  let isComplete = $derived(chunks.length === 0);

  let expectedAnswer = $derived(firstNumber - secondNumber);

  let totalSubtracted = $derived(
    history.reduce((total, step) => total + step.amount, 0),
  );

  let previewAmount = $derived(Number(splitAmount));

  let previewValid = $derived(
    selectedChunk &&
      Number.isInteger(previewAmount) &&
      previewAmount > 0 &&
      previewAmount < selectedChunk.value,
  );

  let previewRemainder = $derived(
    selectedChunk && previewValid ? selectedChunk.value - previewAmount : 0,
  );

  let isGoodChunkToSubtract = $derived(
    selectedChunk !== null &&
      ((selectedChunk.value <= remaining && selectedChunk.value < 10) ||
        selectedChunk.value % 10 === 0),
  );

  // Initialize or reset the workshop
  /**
   * @param {number} start
   * @param {number} subtract
   */
  function resetWorkshop(start, subtract) {
    nextChunkId = 0;

    remaining = start;
    history = [];
    selectedChunkId = null;
    splitAmount = "";

    chunks = subtract > 0 ? [{ id: nextChunkId++, value: subtract }] : [];

    answer = "";
    feedback = "Choose a chunk to get started.";

    showHint = false;
    showWorkedExample = false;
    showMathJournal = false;
  }

  // Reset when a different problem is loaded
  $effect(() => {
    resetWorkshop(firstNumber, secondNumber);
  });

  // Select a chunk
  // Select a chunk
  /** @param {number} id */
  function selectChunk(id) {
    selectedChunkId = selectedChunkId === id ? null : id;

    if (selectedChunkId === null) {
      splitAmount = "";
      feedback = "Choose a chunk to get started.";
      return;
    }

    const chunk = chunks.find((item) => item.id === id);

    // Make sure the chunk exists before using it.
    if (!chunk) {
      selectedChunkId = null;
      return;
    }

    const onesNeeded = remaining % 10;

    splitAmount = onesNeeded > 0 ? String(onesNeeded) : "";

    feedback = `You selected ${chunk.value}. How would you like to break it apart?`;
  }

  // Split a chunk into two smaller chunks
  function splitChunk() {
    if (!selectedChunk) return;

    const amount = Number(splitAmount);

    if (
      !Number.isInteger(amount) ||
      amount <= 0 ||
      amount >= selectedChunk.value
    ) {
      feedback = "Choose an amount smaller than the selected chunk.";
      return;
    }

    const remainderOfChunk = selectedChunk.value - amount;
    const selectedId = selectedChunk.id;

    chunks = chunks.flatMap((chunk) =>
      chunk.id === selectedId
        ? [
            { id: nextChunkId++, value: amount },
            { id: nextChunkId++, value: remainderOfChunk },
          ]
        : [chunk],
    );

    selectedChunkId = null;
    splitAmount = "";

    feedback = `${amount} and ${remainderOfChunk} are ready! Together they still equal ${amount + remainderOfChunk}.`;
  }

  // Split into tens and ones
  function splitTensAndOnes() {
    if (!selectedChunk) return;

    const tens = Math.floor(selectedChunk.value / 10) * 10;
    const ones = selectedChunk.value % 10;

    if (tens === 0 || ones === 0) return;

    splitAmount = String(tens);
    splitChunk();
  }

  // Subtract a selected chunk
  function subtractChunk() {
    if (!selectedChunk) return;

    const value = selectedChunk.value;

    if (value > remaining) {
      feedback = "That chunk is larger than the amount remaining.";
      return;
    }

    const result = remaining - value;

    history = [
      ...history,
      {
        id: nextChunkId++,
        amount: value,
        startingValue: remaining,
        result,
      },
    ];

    remaining = result;
    chunks = chunks.filter((chunk) => chunk.id !== selectedChunk.id);

    selectedChunkId = null;
    splitAmount = "";

    feedback = `${value} subtracted! ${remaining} remains.`;
  }

  // Check the learner's answer
  function checkAnswer() {
    if (answer === "" || answer === null) {
      feedback = "Enter your answer first.";
      return;
    }

    if (Number(answer) === firstNumber - secondNumber) {
      feedback = "That's right! You solved it!";
    } else {
      feedback = "Not quite. Check your calculations and try again.";
    }
  }
  // Restart
  function reset() {
    resetWorkshop(firstNumber, secondNumber);
  }
</script>

<section class="workshop">
  <header>
    <h1>Chunking Workshop</h1>
  </header>

  <!-- TOP: FEEDBACK -->
  <div class="feedback" aria-live="polite">
    {feedback}
  </div>

  <div class="workshop-layout">
    <div class="block-workshop">
      <!-- PROBLEM AND ANSWER -->
      <div class="problem-heading">
        <strong>{firstNumber} − {secondNumber} = ?</strong>

        <div class="answer-entry">
          <label for="chunking-answer">My answer:</label>
          <input
            id="chunking-answer"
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
          disabled={answer === "" || answer === null}
        >
          Check answer
        </button>

        {#if isComplete}
          <button class="action-button" onclick={onReturnToProblem}>
            Return to problem
          </button>

          <button class="secondary" onclick={reset}> Start again </button>
        {/if}
      </div>

      <!-- WORKSHOP ROWS -->
      <div class="workshop-rows">
        <!-- ROW 1: REMAINING NUMBER AND CHUNK ACTIONS -->
        <div class="workshop-row">
          <div class="working-area">
            <div class="chunks-area">
              <h2>Your subtraction chunks</h2>

              <div class="chunks">
                {#each chunks as chunk (chunk.id)}
                  <button
                    class="chunk"
                    class:selected={selectedChunkId === chunk.id}
                    onclick={() => selectChunk(chunk.id)}
                    aria-pressed={selectedChunkId === chunk.id}
                    aria-label={`Select chunk ${chunk.value}`}
                    in:scale={{ duration: 250, start: 0.7 }}
                    out:fly={{ y: -20, duration: 250 }}
                  >
                    {chunk.value}
                  </button>
                {:else}
                  <span class="empty-message">All chunks subtracted!</span>
                {/each}

                {#if selectedChunk && previewValid}
                  <button
                    class="chunk preview-chunk"
                    disabled
                    in:fly={{ y: 12, duration: 200 }}
                  >
                    {previewAmount}
                  </button>

                  <span class="preview-plus">+</span>

                  <button
                    class="chunk preview-chunk"
                    disabled
                    in:fly={{ y: 12, duration: 200, delay: 80 }}
                  >
                    {previewRemainder}
                  </button>
                {/if}
              </div>

              <p class="chunk-instruction">
                {#if isComplete}
                  All your chunks have been subtracted!
                {:else if selectedChunk}
                  You selected {selectedChunk.value}.
                {:else}
                  Select a chunk to split it or subtract it.
                {/if}
              </p>
            </div>
          </div>

          <!-- CHUNK ACTION PANEL -->
          <aside class="action-panel">
            <div class="value-card">
              <span>Remaining</span>

              {#key remaining}
                <strong
                  class="animated-value"
                  in:scale={{ duration: 250, start: 0.7 }}
                >
                  {remaining}
                </strong>
              {/key}
            </div>

            <h3>Chunk actions</h3>

            {#if selectedChunk}
              <div class="selected-label">
                Selected: <strong>{selectedChunk.value}</strong>
              </div>

              <button
                class:good-chunk={isGoodChunkToSubtract}
                class:discouraged-chunk={!isGoodChunkToSubtract}
                onclick={subtractChunk}
              >
                Subtract chunk
              </button>

              {#if selectedChunk.value >= 10 && selectedChunk.value % 10 !== 0}
                <button class="secondary" onclick={splitTensAndOnes}>
                  Split into tens and ones
                </button>
              {/if}

              {#if selectedChunk.value >= 2}
                <div class="split-area">
                  <label for="split-amount">Split into two chunks</label>

                  <input
                    id="split-amount"
                    type="number"
                    min="1"
                    max={selectedChunk.value - 1}
                    bind:value={splitAmount}
                  />

                  <button class="action-button" onclick={splitChunk}>
                    Split
                  </button>
                </div>
              {/if}
            {:else}
              <p class="empty-message">Select a chunk to get started.</p>
            {/if}
          </aside>
        </div>
        <!-- END ROW 1 -->

        <!-- ROW 2: SUBTRACTION HISTORY -->
        <div class="workshop-row">
          <div class="calculation-area">
            <h2>Subtraction steps</h2>

            <div class="calculation-list">
              {#if history.length === 0}
                <span class="empty-message">
                  Your subtraction steps will appear here.
                </span>
              {:else}
                {#each history as step, index (step.id)}
                  <div
                    class="calculation-step"
                    in:fly={{ y: 15, duration: 300 }}
                  >
                    <span>
                      {step.startingValue} − {step.amount}

                      <strong>= {step.result}</strong>
                    </span>
                  </div>
                {/each}
              {/if}
            </div>
          </div>

          <aside class="action-panel">
            <div class="value-card">
              <span>Total subtracted</span>
              <strong>{totalSubtracted}</strong>
            </div>

            <div class="value-card">
              <span>Left to subtract</span>
              <strong>{remaining - expectedAnswer}</strong>
            </div>
          </aside>
        </div>
        <!-- END ROW 2 -->

        <!-- MATH JOURNAL -->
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
            <p>
              Original equation: {firstNumber} − {secondNumber} = ?
            </p>

            <p class="journal-subtitle">
              Watch how we break apart and subtract the chunks.
            </p>

            <div class="journal-step" class:active={history.length === 0}>
              <span class="step-number">1</span>
              <div>
                <strong>Start with the number</strong>
                <p>{firstNumber}</p>
                <small>We need to subtract {secondNumber}.</small>
              </div>
            </div>

            {#if history.length > 0}
              {#each history as step, index (step.id)}
                <div
                  class="journal-step active"
                  in:fly={{ y: 15, duration: 300 }}
                >
                  <span class="step-number">{index + 2}</span>
                  <div>
                    <strong>Subtract {step.amount}</strong>
                    <p>
                      {step.startingValue} − {step.amount} = {step.result}
                    </p>
                  </div>
                </div>
              {/each}
            {:else}
              <div class="journal-step pending">
                <span class="step-number">2</span>
                <div>
                  <strong>Break apart</strong>
                  <p>Split {secondNumber} into smaller chunks.</p>
                </div>
              </div>
            {/if}

            {#if isComplete}
              <div class="journal-answer">
                <span>Your answer</span>
                <strong>{remaining}</strong>
              </div>
            {/if}
          {/if}
        </aside>

        <!-- HELP ACTIONS -->
        <div class="help-actions">
          <button class="secondary" onclick={() => (showHint = !showHint)}>
            {showHint ? "Hide hint" : "Show hint"}
          </button>

          <button
            class="secondary"
            onclick={() => (showWorkedExample = !showWorkedExample)}
          >
            {showWorkedExample ? "Hide example" : "Worked example"}
          </button>

          <button class="secondary" onclick={reset}>Start again</button>
        </div>

        {#if showHint}
          <aside class="help-panel">
            <h3>Hint</h3>

            {#if isComplete}
              You subtracted all the chunks! Your answer is {remaining}.
            {:else if selectedChunk}
              You can subtract {selectedChunk.value} now, or break it into smaller
              chunks first.
            {:else}
              Think about breaking {secondNumber} into tens and ones, or other manageable
              numbers. Select a chunk to get started.
            {/if}
          </aside>
        {/if}

        {#if showWorkedExample}
          <aside class="help-panel">
            <h3>Worked example: {firstNumber} − {secondNumber}</h3>

            <ol>
              <li>Start with {firstNumber}.</li>
              <li>Break {secondNumber} into smaller chunks.</li>
              <li>Subtract one chunk at a time.</li>
              <li>Keep track of the amount remaining.</li>
              <li>Answer: {expectedAnswer}.</li>
            </ol>
          </aside>
        {/if}
      </div>
      <!-- END WORKSHOP ROWS -->
    </div>
    <!-- END BLOCK WORKSHOP -->
  </div>
  <!-- END WORKSHOP LAYOUT -->
</section>

<style>
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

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

  .workshop-layout,
  .block-workshop {
    min-width: 0;
  }

  .feedback {
    min-height: 1.5rem;
    background: #eff6ff;
    border-radius: 10px;
    padding: 0.9rem;
    margin-top: 1rem;
    text-align: center;
  }

  .problem-heading {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.75rem;
    padding: 0.5rem 0;
  }

  .problem-heading > strong {
    color: #2563eb;
    font-size: 1.2rem;
  }

  .answer-entry {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .answer-entry label {
    font-weight: 600;
  }

  .answer-entry {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-left: auto;
  }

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

  .working-area {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    min-width: 0;
    padding: 0.75rem;
    background: #f8fafc;
    border: 2px solid #cbd5e1;
    border-radius: 12px;
  }

  .chunks-area,
  .calculation-area {
    min-width: 0;
    padding: 0.75rem;
    background: white;
    border: 2px solid #ddd;
    border-radius: 12px;
  }

  .chunks-area {
    display: flex;
    flex-direction: column;
  }

  .chunks {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
    align-items: center;
    align-content: flex-start;
    gap: 0.5rem;
    overflow-y: auto;
    padding: 0.5rem;
    box-sizing: border-box;
  }

  .chunk {
    min-width: 55px;
    min-height: 48px;
    padding: 0.5rem;
    border: 2px solid #93c5fd;
    border-radius: 9px;
    background: #dbeafe;
    color: #1e40af;
    font-size: 1.3rem;
    font-weight: 700;
    cursor: pointer;
  }

  .chunk:hover:not(:disabled) {
    background: #bfdbfe;
  }

  .chunk.selected {
    border-color: #2563eb;
    background: #bfdbfe;
    outline: 3px solid #93c5fd;
    transform: translateY(-2px);
  }

  .chunk-instruction {
    min-height: 1.2rem;
    margin: 0.5rem 0 0;
    color: #64748b;
    font-size: 0.85rem;
  }

  .action-panel {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
    min-width: 0;
    padding: 0.75rem;
    background: #f1f5f9;
    border: 1px solid #cbd5e1;
    border-radius: 12px;
  }

  .action-panel h3 {
    margin: 0.25rem 0;
    font-size: 1rem;
  }

  .value-card {
    padding: 0.65rem;
    background: white;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    text-align: center;
  }

  .value-card span {
    display: block;
    color: #64748b;
    font-size: 0.8rem;
  }

  .value-card strong {
    display: block;
    font-size: 1.6rem;
  }

  .selected-label {
    font-size: 0.9rem;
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

  button:focus-visible,
  input:focus-visible {
    outline: 3px solid #f59e0b;
    outline-offset: 3px;
  }

  .action-panel .action-button {
    width: 100%;
    min-height: 44px;
    line-height: 1.25;
  }

  .action-panel .action-button:disabled {
    background: #cbd5e1;
    color: #64748b;
    opacity: 1;
  }

  .secondary {
    background: #64748b;
  }

  .secondary:hover:not(:disabled) {
    background: #475569;
  }

  .split-area {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .split-area label {
    font-size: 0.85rem;
    font-weight: 600;
  }

  .split-area input {
    width: 100%;
    min-height: 40px;
    padding: 0.4rem;
    border: 2px solid #93c5fd;
    border-radius: 8px;
    font-size: 1rem;
    text-align: center;
  }

  .calculation-area {
    background: #fff7ed;
    border-color: #fed7aa;
  }

  .calculation-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .calculation-step {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    padding: 0.6rem 0.75rem;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    background: white;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .empty-message {
    color: #64748b;
    font-size: 0.85rem;
  }

  .math-journal {
    min-width: 0;
    margin-top: 0.75rem;
    padding: 1rem;
    background: #fafafa;
    border: 2px solid #ddd;
    border-radius: 12px;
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

  .journal-subtitle {
    color: #64748b;
    font-size: 0.85rem;
  }

  .journal-step {
    display: flex;
    gap: 0.6rem;
    padding: 0.75rem 0;
    border-bottom: 1px solid #ddd;
  }

  .journal-step.active {
    padding: 0.75rem;
    margin: 0.25rem 0;
    background: #eff6ff;
    border-radius: 8px;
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

  .help-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
    margin-top: 0.75rem;
  }

  .help-panel {
    margin-top: 0.75rem;
    padding: 1rem;
    background: #fef3c7;
    border-radius: 10px;
  }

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

    .working-area,
    .calculation-area {
      padding: 0.5rem;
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

  .preview-chunk:disabled {
    opacity: 0.65;
    box-shadow: 0 3px 8px rgb(37 99 235 / 35%);
    cursor: default;
    background: #dbeafe;
    color: #1e40af;
  }

  .preview-plus {
    color: #64748b;
    font-weight: bold;
    font-size: 1.1rem;
  }

  .action-panel input {
    display: block;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }

  .good-chunk {
    background: #2563eb;
    color: white;
    border-color: #1d4ed8;
  }

  .discouraged-chunk {
    background: #e5e7eb;
    color: #6b7280;
    border-color: #d1d5db;
  }

  .discouraged-chunk:hover:not(:disabled) {
    background: #c4c7ce;
  }

  /* Smooth chunk selection */
  .chunk {
    transition:
      transform 180ms ease,
      background 180ms ease,
      box-shadow 180ms ease;
  }

  .chunk.selected {
    transform: translateY(-4px) scale(1.04);
    box-shadow: 0 4px 10px rgb(37 99 235 / 20%);
  }

  /* Highlight changing values */
  .animated-value {
    display: block;
    color: #2563eb;
  }

  /* Give newly added calculation steps a little emphasis */
  .calculation-step {
    transition:
      background 200ms ease,
      transform 200ms ease;
  }

  .calculation-step:hover {
    background: #eff6ff;
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    .chunk,
    .calculation-step {
      transition: none;
    }
  }
</style>
