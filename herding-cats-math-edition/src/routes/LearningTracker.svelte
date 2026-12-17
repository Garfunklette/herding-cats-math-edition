<script>
  //src/routes/LearningTracker.svelte

  import { learningTracks, skills } from "../lib/learning/skills.js";
  import { getSkillMastery } from "../lib/learning/mastery.js";
  import { getSkillAdvancement } from "../lib/learning/advancement.js";
  import { getSkillRecommendations } from "../lib/learning/recommendations.js";

  import { getAttemptsBySkill } from "../lib/learning/learning-records.js";

  let { onReturnHome } = $props();

  let showAdultDetails = $state(false);

  const trackerData = learningTracks.map((track) => {
    const recommendations = getSkillRecommendations({
      trackId: track.id,
    });

    const trackSkills = skills
      .filter((skill) => skill.trackId === track.id)
      .map((skill) => {
        const mastery = getSkillMastery(skill.id);
        const advancement = getSkillAdvancement(skill.id);
        const attempts = getAttemptsBySkill(skill.id);

        return {
          ...skill,
          mastery,
          advancement,
          attempts,
          recommendation:
            recommendations.find((item) => item.skillId === skill.id) ?? null,
          correctCount: attempts.filter((attempt) => attempt.correct).length,
          independentCount: attempts.filter(
            (attempt) => attempt.supportLevel === "independent",
          ).length,
          supportedCount: attempts.filter(
            (attempt) => attempt.supportLevel === "supported",
          ).length,
          hintsUsed: attempts.reduce(
            (total, attempt) => total + attempt.hintsUsed,
            0,
          ),
          workedExampleCount: attempts.filter(
            (attempt) => attempt.usedWorkedExample,
          ).length,
          visualAidCount: attempts.filter((attempt) => attempt.usedVisualAid)
            .length,
        };
      });

    const proficientCount = trackSkills.filter(
      (skill) => skill.mastery.level >= 3,
    ).length;

    return {
      ...track,
      skills: trackSkills,
      proficientCount,
      progressPercent:
        trackSkills.length > 0
          ? (proficientCount / trackSkills.length) * 100
          : 0,
    };
  });

  const nextRecommendation = getSkillRecommendations({ limit: 1 })[0] ?? null;
</script>

<svelte:head>
  <title>Learning Tracker | Herding Cats</title>
</svelte:head>

<section class="tracker">
  <header>
    <h1>My Math Adventures</h1>
    <p>Look how much I've learned!</p>

    <div class="tracker-actions">
      <button onclick={onReturnHome}>Return Home</button>
      <button onclick={() => (showAdultDetails = !showAdultDetails)}>
        {showAdultDetails ? "Learner View" : "Parent / Teacher Details"}
      </button>
    </div>
  </header>

  {#if showAdultDetails}
    <section class="adult-view">
      <h2>Parent / Teacher Details</h2>
      <p>
        This view explains the learning evidence behind the progress shown in
        the learner view. Mastery and advancement are calculated automatically.
      </p>

      <section class="mastery-guide">
        <h3>Mastery levels</h3>

        {#each [{ level: 0, label: "Not started", detail: "No learning evidence recorded yet." }, { level: 1, label: "Introduced", detail: "The learner has begun practicing this skill." }, { level: 2, label: "Developing", detail: "The learner is building consistency." }, { level: 3, label: "Proficient", detail: "At least three recent independent attempts and at least 80% accuracy across up to five recent independent attempts." }, { level: 4, label: "Mastered", detail: "Five consecutive correct independent attempts." }] as item}
          <div class="mastery-row">
            <strong>{item.label}</strong>
            <span>{"★".repeat(item.level)}{"☆".repeat(4 - item.level)}</span>
            <p>{item.detail}</p>
          </div>
        {/each}
      </section>

      {#each trackerData as track (track.id)}
        <section class="adult-track">
          <h3>{track.name}</h3>

          {#each track.skills as skill (skill.id)}
            <article class="adult-skill">
              <h4>{skill.name}</h4>
              <p><strong>Mastery:</strong> {skill.mastery.label}</p>
              <p><strong>Attempts:</strong> {skill.mastery.totalAttempts}</p>
              <p><strong>Correct answers:</strong> {skill.correctCount}</p>
              <p>
                <strong>Independent attempts:</strong>
                {skill.independentCount}
              </p>
              <p><strong>Supported attempts:</strong> {skill.supportedCount}</p>
              <p><strong>Hints used:</strong> {skill.hintsUsed}</p>
              <p>
                <strong>Worked examples used:</strong>
                {skill.workedExampleCount}
              </p>
              <p><strong>Visual aids used:</strong> {skill.visualAidCount}</p>

              {#if skill.mastery.independentAttempts > 0}
                <p>
                  <strong>Independent accuracy:</strong>
                  {Math.round(skill.mastery.independentAccuracy * 100)}%
                </p>
              {/if}

              {#if !skill.advancement.unlocked}
                <p class="adult-status">
                  Locked — prerequisite skills still need to be completed.
                </p>
              {:else if skill.advancement.ready}
                <p class="adult-status">Ready for advancement.</p>
              {:else}
                <p class="adult-status">Not yet ready for advancement.</p>
              {/if}

              {#if skill.advancement.unmetPrerequisites.length > 0}
                <p>
                  <strong>Unmet prerequisites:</strong>
                  {skill.advancement.unmetPrerequisites.join(", ")}
                </p>
              {/if}

              {#if skill.recommendation}
                <p>
                  <strong>Recommendation:</strong>
                  {skill.recommendation.reason}
                </p>
              {/if}
            </article>
          {/each}
        </section>
      {/each}
    </section>
  {:else}
    {#if nextRecommendation}
      <section class="next-step">
        <h2>My Next Adventure</h2>
        <h3>{nextRecommendation.skillName}</h3>
      </section>
    {/if}

    {#each trackerData as track (track.id)}
      <section class="track">
        <div class="track-heading">
          <h2>{track.name}</h2>
          <span>{track.proficientCount} / {track.skills.length}</span>
        </div>

        <div
          class="progress-bar"
          role="progressbar"
          aria-label={`${track.name} progress`}
          aria-valuenow={track.progressPercent}
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            class="progress-fill"
            style={`width: ${track.progressPercent}%`}
          ></div>
        </div>

        <p class="progress-label">
          {track.proficientCount} of {track.skills.length} skills learned!
        </p>

        <div class="skill-list">
          {#each track.skills as skill (skill.id)}
            <div class:locked={!skill.advancement.unlocked} class="skill">
              <span class="skill-name">{skill.name}</span>

              <span class="skill-indicator">
                {#if skill.advancement.unlocked}
                  {"★".repeat(skill.mastery.level)}
                  {"☆".repeat(4 - skill.mastery.level)}
                {:else}
                  🔒
                {/if}
              </span>
            </div>
          {/each}
        </div>
      </section>
    {/each}
  {/if}
</section>

<style>
  .tracker {
    max-width: 850px;
    margin: 0 auto;
    padding: 24px;
    color: #443c30;
  }

  header {
    text-align: center;
    margin-bottom: 28px;
  }

  header p {
    font-size: 1.1rem;
  }

  button {
    padding: 10px 20px;
    border: 0;
    border-radius: 10px;
    background: #78966b;
    color: white;
    font-weight: bold;
    cursor: pointer;
  }

  .next-step,
  .track {
    margin: 20px 0;
    padding: 20px;
    border: 2px solid #d6c8a9;
    border-radius: 14px;
    background: #fffaf0;
  }

  .next-step {
    text-align: center;
  }

  .next-step h3 {
    margin-bottom: 0;
  }

  .track-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }

  .track-heading h2 {
    margin: 0 0 12px;
  }

  .progress-bar {
    height: 14px;
    overflow: hidden;
    border-radius: 10px;
    background: #e7dfd0;
  }

  .progress-fill {
    height: 100%;
    border-radius: 10px;
    background: #78966b;
    transition: width 0.3s ease;
  }

  .progress-label {
    color: #70695f;
    font-size: 0.9rem;
  }

  .skill-list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 8px;
    margin-top: 14px;
  }

  .skill {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 9px;
    background: white;
  }

  .skill.locked {
    opacity: 0.55;
  }

  .skill-name {
    font-size: 0.95rem;
  }

  .skill-indicator {
    font-size: 1.2rem;
    font-weight: bold;
  }

  .tracker-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
    margin-top: 16px;
  }

  .adult-view {
    margin-top: 24px;
  }

  .mastery-guide,
  .adult-track {
    margin: 20px 0;
    padding: 20px;
    border: 2px solid #d6c8a9;
    border-radius: 14px;
    background: #fffaf0;
  }

  .mastery-row {
    padding: 12px 0;
    border-bottom: 1px solid #e7dfd0;
  }

  .mastery-row:last-child {
    border-bottom: 0;
  }

  .mastery-row span {
    margin-left: 12px;
    color: #a77a32;
  }

  .mastery-row p,
  .adult-skill p {
    margin: 6px 0;
    color: #70695f;
    font-size: 0.9rem;
  }

  .adult-skill {
    margin-top: 14px;
    padding: 16px;
    border-radius: 10px;
    background: white;
  }

  .adult-skill h4 {
    margin-top: 0;
  }

  .adult-status {
    font-weight: bold;
    color: #55744c !important;
  }
</style>
