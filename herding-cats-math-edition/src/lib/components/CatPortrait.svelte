<script>
  import portraits from "../../assets/cat-portraits.png";

  let { cat, completion = false } = $props();

  const positions = {
    1: "0% 0%",
    2: "33.333% 0%",
    3: "66.667% 0%",
    4: "100% 0%",
    5: "0% 100%",
    6: "33.333% 100%",
    7: "66.667% 100%",
    8: "100% 100%",
  };
</script>

<div
  class:completion-portrait={completion}
  class="portrait"
  role="img"
  aria-label={cat.name}
  style="
    background-image: url('{portraits}');
    background-position: {positions[cat.id] ?? '0% 0%'};
  "
></div>

<style>
  .portrait {
    display: block;
    width: 100%;
    max-width: 160px;
    min-height: 120px;
    aspect-ratio: 3 / 4;

    background-image: url("/cat-portraits.png");
    background-size: 400% 200%;
    background-repeat: no-repeat;

    border: 3px solid #d6c8a9;
    border-radius: 12px;
  }

  .completion-portrait {
    max-width: 220px;
    margin: 20px auto;
    border-width: 4px;
    border-radius: 18px;
  }
</style>
