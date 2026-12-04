<script>
  import { generateSubtractionProblem } from "../lib/math/problem-generator.js";

  const { firstNumber, secondNumber } = generateSubtractionProblem();
</script>

<svelte:head>
  <title>Rescue Mission</title>
</svelte:head>

<section class="rescue-mission">
  <header>
    <h1>Rescue Mission</h1>
    <p>Solve $state({firstNumber}) - $state({secondNumber})!</p>
  </header>
  <div class="problem">
    <span>{firstNumber} - {secondNumber}</span>
    <p>
      Use your math skills to navigate through challenges and rescue the kitten.
    </p>
  </div>
</section>
