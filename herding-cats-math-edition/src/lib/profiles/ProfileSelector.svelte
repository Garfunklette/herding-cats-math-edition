<script>
  // ProfileSelector.svelte

  //Imports
  import {
    getProfiles,
    getActiveProfile,
    createProfile,
    renameProfile,
    deleteProfile,
    setProfileProtection,
  } from "./profile-manager.js";

  import { switchProfile } from "../game/game-state.svelte.js";

  //Local States
  let profiles = $state(getProfiles());
  let activeProfile = $state(getActiveProfile());
  let selectedProfileId = $state(activeProfile?.id ?? "");

  let newProfileName = $state("");
  let renameName = $state(activeProfile?.name ?? "");
  let message = $state("");

  let selectedDeleteProfileId = $state("");
  let deleteConfirmation = $state(false);
  let deleteTargetName = $state("");
  let deleteTargetId = $state("");

  let selectedProtectionProfileId = $state("");

  //props
  let { onProfileChanged } = $props();

  //functions
  function refreshProfiles() {
    profiles = getProfiles();
    activeProfile = getActiveProfile();
    selectedProfileId = activeProfile?.id ?? "";
    renameName = activeProfile?.name ?? "";
    selectedProtectionProfileId = profiles[0]?.id ?? "";

    const inactiveProfiles = profiles.filter(
      (profile) => profile.id !== activeProfile?.id,
    );

    selectedDeleteProfileId = inactiveProfiles[0]?.id ?? "";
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

  function toggleProfileProtection() {
    const profile = profiles.find((p) => p.id === selectedProtectionProfileId);

    if (!profile) return;

    const newProtectionState = !profile.protected;

    const success = setProfileProtection(profile.id, newProtectionState);

    if (success) {
      refreshProfiles();

      message = newProtectionState
        ? `${profile.name} is now protected.`
        : `${profile.name} is no longer protected.`;
    } else {
      message = "Could not update profile protection.";
    }
  }

  function requestDeleteConfirmation() {
    const profile = profiles.find((p) => p.id === selectedDeleteProfileId);

    if (!profile) {
      message = "Please select a profile to delete.";
      return;
    }

    deleteTargetId = profile.id;
    deleteTargetName = profile.name;
    deleteConfirmation = true;
    message = "";
  }

  function cancelDelete() {
    deleteConfirmation = false;
    deleteTargetId = "";
    deleteTargetName = "";
  }

  function confirmDelete() {
    const result = deleteProfile(deleteTargetId);

    if (result.success) {
      message = result.message;
      cancelDelete();
      refreshProfiles();
    } else {
      message = result.message;
      cancelDelete();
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

    <section>
      <h3>Profile Protection</h3>

      <label for="protection-profile">Select profile</label>

      <select id="protection-profile" bind:value={selectedProtectionProfileId}>
        {#each profiles as profile (profile.id)}
          <option value={profile.id}>
            {profile.name}
            {profile.protected ? " (Protected)" : ""}
          </option>
        {/each}
      </select>

      {#if profiles.find((p) => p.id === selectedProtectionProfileId)?.protected}
        <p>🔒 This profile is protected from deletion.</p>

        <button onclick={toggleProfileProtection}> Unlock Profile </button>
      {:else}
        <p>This profile can currently be deleted.</p>

        <button onclick={toggleProfileProtection}> 🔒 Protect Profile </button>
      {/if}
    </section>

    <section>
      <h3>Delete Profile</h3>

      <label for="delete-profile">Select profile to delete</label>

      <select
        id="delete-profile"
        bind:value={selectedDeleteProfileId}
        disabled={profiles.length <= 1}
      >
        {#each profiles.filter((p) => p.id !== activeProfile?.id) as profile (profile.id)}
          <option value={profile.id}>
            {profile.name}
            {profile.type === "test" ? " (Development)" : ""}
          </option>
        {/each}
      </select>

      {#if deleteConfirmation}
        <div class="delete-confirmation" role="alert">
          <p>
            Are you sure you want to delete
            <strong>{deleteTargetName}</strong>?
          </p>

          <p>
            This permanently deletes the profile and its saved game progress,
            including rescued cats, fish, and mission progress.
          </p>

          <button onclick={cancelDelete}>Cancel</button>

          <button class="delete-button" onclick={confirmDelete}>
            Yes, Delete Profile
          </button>
        </div>
      {:else}
        <button
          class="delete-button"
          onclick={requestDeleteConfirmation}
          disabled={!selectedDeleteProfileId}
        >
          Delete Profile
        </button>
      {/if}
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

  .delete-confirmation {
    display: grid;
    gap: 10px;
    padding: 14px;
    border: 1px solid #d8a6a0;
    border-radius: 8px;
    background: #fff8f5;
  }

  .delete-confirmation p {
    line-height: 1.5;
  }

  .delete-button {
    background: #a64d45;
    color: white;
  }

  .delete-button:hover {
    background: #873c36;
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
