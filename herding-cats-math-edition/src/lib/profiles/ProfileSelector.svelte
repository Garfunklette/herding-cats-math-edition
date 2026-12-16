<script>
  import {
    getProfiles,
    getActiveProfile,
    createProfile,
    renameProfile,
  } from "./profile-manager.js";

  import { switchProfile } from "../game/game-state.svelte.js";

  let profiles = $state(getProfiles());
  let activeProfile = $state(getActiveProfile());
  let selectedProfileId = $state(activeProfile?.id ?? "");

  let newProfileName = $state("");
  let renameName = $state(activeProfile?.name ?? "");
  let message = $state("");

  let { onProfileChanged } = $props();

  function refreshProfiles() {
    profiles = getProfiles();
    activeProfile = getActiveProfile();
    selectedProfileId = activeProfile?.id ?? "";
    renameName = activeProfile?.name ?? "";
  }

  function changeProfile() {
    if (selectedProfileId === activeProfile?.id) {
      message = "You're already using this profile.";
      return;
    }

    const success = switchProfile(selectedProfileId);

    if (success) {
      activeProfile = getActiveProfile();
      message = `Switched to ${activeProfile.name}.`;

      // Tell Home to close any open reset confirmation.
      onProfileChanged?.();
    } else {
      selectedProfileId = activeProfile?.id ?? "";
      message = "Profile switch failed. Your current profile is unchanged.";
    }
  }

  function addProfile() {
    try {
      const newProfile = createProfile(newProfileName);

      if (!newProfile) {
        message = "Could not create the profile.";
        return;
      }

      // Switch to the new profile.
      const success = switchProfile(newProfile.id);

      refreshProfiles();
      newProfileName = "";

      if (success) {
        message = `Created and switched to ${newProfile.name}.`;
      } else {
        message = `Created ${newProfile.name}, but could not switch to it.`;
      }
    } catch (error) {
      message = error.message;
    }
  }

  function updateProfileName() {
    try {
      const success = renameProfile(activeProfile.id, renameName);

      if (success) {
        refreshProfiles();
        message = `Profile renamed to ${activeProfile.name}.`;
      } else {
        message = "Could not rename this profile.";
      }
    } catch (error) {
      message = error.message;
    }
  }
</script>

<details class="profile-manager">
  <summary>Parent: Manage Profiles</summary>

  <div class="profile-controls">
    <section>
      <h3>Active Profile</h3>

      <p>
        Currently playing:
        <strong>{activeProfile?.name ?? "Unknown"}</strong>
      </p>

      <label for="profile-select">Switch profile</label>

      <select id="profile-select" bind:value={selectedProfileId}>
        {#each profiles as profile (profile.id)}
          <option value={profile.id}>
            {profile.name}
            {profile.type === "test" ? " (Development)" : ""}
          </option>
        {/each}
      </select>

      <button onclick={changeProfile}> Switch Profile </button>
    </section>

    <section>
      <h3>Create Learner Profile</h3>

      <label for="new-profile-name">New profile name</label>

      <input
        id="new-profile-name"
        bind:value={newProfileName}
        maxlength="30"
        placeholder="Enter a name"
      />

      <button onclick={addProfile}> Create Profile </button>
    </section>

    <section>
      <h3>Rename Active Profile</h3>

      <label for="rename-profile">New name</label>

      <input id="rename-profile" bind:value={renameName} maxlength="30" />

      <button onclick={updateProfileName}> Rename Profile </button>
    </section>

    {#if message}
      <p class="message" role="status">{message}</p>
    {/if}
  </div>
</details>

<style>
  .profile-manager {
    max-width: 400px;
    margin: 0 auto 16px;
    text-align: left;
  }

  summary {
    cursor: pointer;
    font-weight: bold;
    color: #514637;
    padding: 10px;
  }

  .profile-controls {
    display: grid;
    gap: 18px;
    padding: 12px;
    border: 1px solid #d8d0c3;
    border-radius: 8px;
    background: #fffdf8;
  }

  .profile-controls section {
    display: grid;
    gap: 10px;
  }

  .profile-controls h3,
  .profile-controls p {
    margin: 0;
  }

  label {
    font-weight: bold;
  }

  input,
  select {
    width: 100%;
    box-sizing: border-box;
    padding: 10px;
    border: 1px solid #b9b0a2;
    border-radius: 6px;
    font: inherit;
  }

  button {
    padding: 10px 16px;
    border: 0;
    border-radius: 8px;
    background: #78966b;
    color: white;
    font-weight: bold;
    cursor: pointer;
  }

  button:hover {
    background: #657f59;
  }

  button:focus-visible,
  input:focus-visible,
  select:focus-visible,
  summary:focus-visible {
    outline: 3px solid #b28b45;
    outline-offset: 3px;
  }

  .message {
    font-size: 0.9rem;
    color: #514637;
  }
</style>
