<script>
  let { firstNumber, secondNumber } = $props();

  let nextChunkId = 0;

  let chunks = $state([]);
  let remaining = $state(0);
  let history = $state([]);
  let selectedChunkId = $state(null);
  let splitAmount = $state("");
  let feedback = $state("");

  let selectedChunk = $derived(
    chunks.find((chunk) => chunk.id === selectedChunkId) ?? null,
  );

  let isComplete = $derived(chunks.length === 0);

  let answer = $state("");
  let answerFeedback = $state("");

  function checkAnswer() {
    if (!isComplete || answer.trim() === "") return;

    if (Number(answer) === firstNumber - secondNumber) {
      answerFeedback = "That's right! You solved it!";
    } else {
      answerFeedback = "Not quite. Check your calculations and try again.";
    }
  }

  // Initialize or reset when a new problem is loaded.
  function resetWorkshop(start, subtract) {
    nextChunkId = 1;

    remaining = start;
    history = [];
    selectedChunkId = null;
    splitAmount = "";
    feedback = "";
    answer = "";
    answerFeedback = "";

    chunks = subtract > 0 ? [{ id: nextChunkId++, value: subtract }] : [];
  }

  $effect(() => {
    const start = firstNumber;
    const subtract = secondNumber;

    resetWorkshop(start, subtract);
  });

  // Select a chunk to work with.
  function selectChunk(id) {
    selectedChunkId = id;
    const chunk = chunks.find((item) => item.id === id);

    // Suggest tens and ones as a starting point.
    splitAmount =
      chunk.value >= 10 ? String(Math.floor(chunk.value / 10) * 10) : "";

    feedback = "";
  }

  // Split a chunk into two smaller chunks.
  function splitChunk() {
    if (!selectedChunk) return;

    const amount = Number(splitAmount);

    if (
      !Number.isInteger(amount) ||
      amount <= 0 ||
      amount >= selectedChunk.value
    ) {
      feedback = "Choose an amount smaller than the chunk.";
      return;
    }

    const remainder = selectedChunk.value - amount;
    const selectedId = selectedChunk.id;

    chunks = chunks.flatMap((chunk) =>
      chunk.id === selectedId
        ? [
            { id: nextChunkId++, value: amount },
            { id: nextChunkId++, value: remainder },
          ]
        : [chunk],
    );

    selectedChunkId = null;
    splitAmount = "";
    feedback = `${amount} and ${remainder} are ready!`;
  }

  // Quickly split into tens and ones.
  function splitTensAndOnes() {
    if (!selectedChunk) return;

    const tens = Math.floor(selectedChunk.value / 10) * 10;
    const ones = selectedChunk.value % 10;

    if (tens === 0 || ones === 0) return;

    splitAmount = String(tens);
    splitChunk();
  }

  // Subtract a selected chunk from the running total.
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
        amount: value,
        result,
      },
    ];

    remaining = result;
    chunks = chunks.filter((chunk) => chunk.id !== selectedChunk.id);

    selectedChunkId = null;
    splitAmount = "";
    feedback = `${value} subtracted!`;
  }
</script>

<section class="chunking-workshop">
  <header>
    <h2>Chunking Workshop</h2>
    <p>Break apart the number and subtract in manageable chunks.</p>
  </header>

  <div class="problem">
    <span>{firstNumber}</span>
    <span>−</span>
    <span>{secondNumber}</span>
    <span>=</span>
    <span>?</span>
  </div>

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

  <div class="workspace">
    <div class="work-area">
      <div class="remaining-area">
        <span class="section-label">Number remaining</span>
        <strong class="remaining-number">{remaining}</strong>
      </div>

      <div class="chunks-area">
        <span class="section-label">Your subtraction chunks</span>

        <div class="chunks">
          {#each chunks as chunk (chunk.id)}
            <button
              class="chunk"
              class:selected={selectedChunkId === chunk.id}
              onclick={() => selectChunk(chunk.id)}
            >
              {chunk.value}
            </button>
          {:else}
            <span class="empty-message">All chunks subtracted!</span>
          {/each}
        </div>
      </div>
    </div>
    <div class="actions">
      {#if selectedChunk}
        <div class="selected-label">
          Selected chunk: <strong>{selectedChunk.value}</strong>
        </div>

        <button class="primary-button" onclick={subtractChunk}>
          Subtract {selectedChunk.value}
        </button>

        {#if selectedChunk.value >= 2}
          <div class="split-area">
            <label for="split-amount"> Split into two chunks </label>

            <div class="split-controls">
              <input
                id="split-amount"
                type="number"
                min="1"
                max={selectedChunk.value - 1}
                bind:value={splitAmount}
                onkeydown={(event) => {
                  if (event.key === "Enter") splitChunk();
                }}
              />

              <button class="secondary-button" onclick={splitChunk}>
                Split
              </button>
            </div>

            {#if selectedChunk.value >= 10 && selectedChunk.value % 10 !== 0}
              <button class="text-button" onclick={splitTensAndOnes}>
                Split into tens and ones
              </button>
            {/if}
          </div>
        {/if}
      {:else}
        <span class="section-label">Chunk Actions</span>
        <p class="empty-message">Select a chunk to get started</p>
      {/if}
    </div>
  </div>

  {#if history.length > 0}
    <div class="calculation">
      <span class="section-label">Your calculations</span>

      <div class="calculation-list">
        {#each history as step, index}
          <div class="calculation-step">
            <span>{index === 0 ? firstNumber : history[index - 1].result}</span>
            <span>− {step.amount}</span>
            <span>= {step.result}</span>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  {#if isComplete}
    <div class="answer-check">
      <button
        class="primary-button"
        onclick={checkAnswer}
        disabled={answer.trim() === ""}
      >
        Check my answer
      </button>

      {#if answerFeedback}
        <p class="answer-feedback" aria-live="polite">
          {answerFeedback}
        </p>
      {/if}
    </div>
  {/if}

  {#if feedback}
    <p class="feedback" aria-live="polite">{feedback}</p>
  {/if}

  {#if isComplete}
    <div class="complete">
      <h3>Problem solved!</h3>
      <div class="final-answer">
        {firstNumber} − {secondNumber} = {remaining}
      </div>
      <button
        class="secondary-button"
        onclick={() => resetWorkshop(firstNumber, secondNumber)}
      >
        Try again
      </button>
    </div>
  {/if}
</section>

<style>
  .chunking-workshop {
    width: 100%;
    max-width: 850px;
    margin: 0 auto;
    padding: 20px;
    color: #334155;
  }

  header {
    text-align: center;
    margin-bottom: 20px;
  }

  h2 {
    margin: 0 0 6px;
    font-size: 1.4rem;
  }

  header p {
    margin: 0;
    color: #64748b;
    font-size: 0.9rem;
  }

  .problem {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 16px;
    padding: 18px;
    margin-bottom: 20px;
    background: #f1f5f9;
    border-radius: 12px;
    font-size: 2rem;
    font-weight: 700;
  }

  .workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 190px;
    gap: 16px;
    align-items: start;
  }

  .work-area {
    display: grid;
    gap: 16px;
  }

  @media (max-width: 600px) {
    .workspace {
      grid-template-columns: 1fr;
    }

    .actions {
      position: static;
    }
  }

  .remaining-area,
  .chunks-area {
    min-height: 100px;
    padding: 16px;
    border: 2px solid #e2e8f0;
    border-radius: 12px;
    background: #ffffff;
  }

  .remaining-area {
    text-align: center;
    background: #eff6ff;
  }

  .section-label {
    display: block;
    margin-bottom: 10px;
    color: #64748b;
    font-size: 0.8rem;
    font-weight: 600;
  }

  .remaining-number {
    display: block;
    font-size: 2.2rem;
    color: #2563eb;
  }

  .chunks {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    min-height: 45px;
    align-items: center;
  }

  .chunk {
    min-width: 65px;
    min-height: 48px;
    border: 2px solid #93c5fd;
    border-radius: 9px;
    background: #dbeafe;
    color: #1e40af;
    font-size: 1.3rem;
    font-weight: 700;
    cursor: pointer;
  }

  .chunk.selected {
    border-color: #2563eb;
    background: #bfdbfe;
    box-shadow: 0 0 0 3px #93c5fd;
  }

  button {
    font: inherit;
  }

  button:focus-visible,
  input:focus-visible {
    outline: 3px solid #f59e0b;
    outline-offset: 3px;
  }

  .actions {
    display: grid;
    gap: 12px;
    padding: 16px;
    border-radius: 12px;
    background: #f8fafc;
  }

  .selected-label {
    font-size: 0.95rem;
  }

  .primary-button,
  .secondary-button {
    min-height: 44px;
    padding: 9px 16px;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
  }

  .primary-button {
    background: #2563eb;
    color: white;
  }

  .secondary-button {
    background: #e2e8f0;
    color: #334155;
  }

  .split-area {
    display: grid;
    gap: 8px;
  }

  .split-controls {
    display: flex;
    gap: 8px;
  }

  input {
    width: 100px;
    min-height: 42px;
    padding: 6px 10px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 1rem;
  }

  .text-button {
    justify-self: start;
    padding: 4px 0;
    border: none;
    background: none;
    color: #2563eb;
    font-size: 0.85rem;
    cursor: pointer;
  }

  .calculation {
    margin-top: 20px;
    padding: 16px;
    border-radius: 12px;
    background: #f8fafc;
  }

  .calculation-list {
    display: grid;
    gap: 8px;
  }

  .calculation-step {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    padding: 9px 12px;
    border-radius: 7px;
    background: white;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .feedback {
    color: #475569;
    font-size: 0.9rem;
  }

  .empty-message {
    color: #16a34a;
    font-weight: 600;
  }

  .complete {
    margin-top: 20px;
    padding: 18px;
    text-align: center;
    border-radius: 12px;
    background: #dcfce7;
  }

  .complete h3 {
    margin: 0 0 10px;
    color: #166534;
  }

  .final-answer {
    margin-bottom: 14px;
    font-size: 1.6rem;
    font-weight: 700;
    color: #166534;
  }

  .answer-entry {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
    margin: 0 0 20px;
    font-weight: 600;
  }

  .answer-entry input {
    width: 85px;
    min-height: 42px;
    padding: 6px;
    border: 2px solid #93c5fd;
    border-radius: 8px;
    font-size: 1.2rem;
    text-align: center;
  }

  .answer-check {
    margin-top: 16px;
    padding: 16px;
    border: 1px solid #bfdbfe;
    border-radius: 12px;
    background: #eff6ff;
    text-align: center;
  }

  .answer-feedback {
    margin-bottom: 0;
    font-weight: 600;
  }
</style>
