<script>
  import portraits from "../../assets/cat-portraits.png";

  let { cat } = $props();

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
  class="portrait"
  role="img"
  aria-label={cat.name}
  style:background-image={`url(${portraits})`}
  style:background-position={positions[cat.id]}
></div>

<style>
  .portrait {
    width: 160px;
    aspect-ratio: 3/4;
    background-size: 400% 200%;
    background-repeat: no-repeat;
    border-radius: 12px;
  }
</style>
