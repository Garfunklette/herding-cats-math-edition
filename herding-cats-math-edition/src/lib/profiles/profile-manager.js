// profile-manager.js

const PROFILE_KEY = "herding-cats-math-edition-profiles";
const PROFILE_VERSION = 1;

const DEFAULT_PROFILES = [
  {
    id: "learner-1",
    name: "Learner",
    type: "learner",
    protected: true,
  },
  {
    id: "development-test",
    name: "Development Test",
    type: "test",
    protected: false,
  },
];

/**
 * Load profile information.
 * Create default profiles if none exist.
 */
export function initializeProfiles() {
  try {
    const savedData = localStorage.getItem(PROFILE_KEY);

    if (savedData) {
      const data = JSON.parse(savedData);

      if (
        data.version === PROFILE_VERSION &&
        Array.isArray(data.profiles) &&
        data.profiles.length > 0 &&
        data.profiles.some((p) => p.id === data.activeProfileId)
      ) {
        const updatedProfiles = data.profiles.map((profile) => ({
          ...profile,
          protected: profile.protected ?? profile.type === "learner",
        }));

        const needsUpdate = data.profiles.some(
          (profile, index) =>
            profile.protected !== updatedProfiles[index].protected,
        );

        if (needsUpdate) {
          data.profiles = updatedProfiles;
          saveProfiles(data);
        }

        return data;
      }
    }
  } catch (error) {
    console.warn("Could not load profiles:", error);
  }

  const initialData = {
    version: PROFILE_VERSION,
    profiles: DEFAULT_PROFILES.map((profile) => ({ ...profile })),
    activeProfileId: "learner-1",
  };

  saveProfiles(initialData);
  return initialData;
}

/**
 * Save profile information.
 */
function saveProfiles(data) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.warn("Could not save profiles:", error);
    return false;
  }
}

/**
 * Get all profiles.
 */
export function getProfiles() {
  return initializeProfiles().profiles;
}

/**
 * Get the active profile.
 */
export function getActiveProfile() {
  const data = initializeProfiles();

  return data.profiles.find((profile) => profile.id === data.activeProfileId);
}

/**
 * Select an existing profile.
 */
export function selectProfile(profileId) {
  const data = initializeProfiles();

  const exists = data.profiles.some((profile) => profile.id === profileId);

  if (!exists) return false;

  data.activeProfileId = profileId;

  return saveProfiles(data);
}
/**
 * Create a new profile.
 */
export function createProfile(name, type = "learner") {
  const data = initializeProfiles();

  if (typeof name !== "string") {
    throw new Error("Profile name must be text.");
  }

  const cleanName = name.trim();

  if (!cleanName) {
    throw new Error("Profile name cannot be empty.");
  }

  if (cleanName.length > 30) {
    throw new Error("Profile name must be 30 characters or fewer.");
  }

  const nameAlreadyExists = data.profiles.some(
    (profile) => profile.name.toLowerCase() === cleanName.toLowerCase(),
  );

  if (nameAlreadyExists) {
    throw new Error("A profile with that name already exists.");
  }

  const profile = {
    id: crypto.randomUUID(),
    name: cleanName,
    type,
    protected: type === "learner",
  };

  data.profiles.push(profile);

  if (!saveProfiles(data)) return null;

  return profile;
}

/**
 * Rename an existing profile.
 */
export function renameProfile(profileId, newName) {
  const data = initializeProfiles();

  if (typeof newName !== "string") {
    throw new Error("Profile name must be text.");
  }

  const cleanName = newName.trim();

  if (!cleanName) {
    throw new Error("Profile name cannot be empty.");
  }

  if (cleanName.length > 30) {
    throw new Error("Profile name must be 30 characters or fewer.");
  }

  const profile = data.profiles.find((p) => p.id === profileId);

  if (!profile) return false;

  const nameAlreadyExists = data.profiles.some(
    (p) =>
      p.id !== profileId && p.name.toLowerCase() === cleanName.toLowerCase(),
  );

  if (nameAlreadyExists) {
    throw new Error("A profile with that name already exists.");
  }

  profile.name = cleanName;

  return saveProfiles(data);
}

/**
 * Change a profile's deletion protection.
 */
export function setProfileProtection(profileId, protectedState) {
  if (typeof protectedState !== "boolean") {
    return false;
  }

  const data = initializeProfiles();

  const profile = data.profiles.find((p) => p.id === profileId);

  if (!profile) return false;

  profile.protected = protectedState;

  return saveProfiles(data);
}

/**
 * Delete an inactive profile and its saved game progress.
 *
 * Safeguards:
 * - Cannot delete the active profile.
 * - Cannot delete the last learner profile.
 * - Deletes the associated game save.
 */
export function deleteProfile(profileId) {
  const data = initializeProfiles();

  const profile = data.profiles.find((p) => p.id === profileId);

  if (!profile) {
    return { success: false, message: "Profile not found." };
  }

  if (profileId === data.activeProfileId) {
    return {
      success: false,
      message: "Switch to another profile before deleting this one.",
    };
  }

  if (profile.protected) {
    return {
      success: false,
      message: "This profile is protected. Unprotect it before deletion.",
    };
  }

  const learnerProfiles = data.profiles.filter((p) => p.type === "learner");

  if (profile.type === "learner" && learnerProfiles.length <= 1) {
    return {
      success: false,
      message: "You must keep at least one learner profile.",
    };
  }

  data.profiles = data.profiles.filter((p) => p.id !== profileId);

  if (!saveProfiles(data)) {
    return {
      success: false,
      message: "Could not save profile changes.",
    };
  }

  try {
    localStorage.removeItem(
      `herding-cats-math-edition-save-profile-${profileId}`,
    );
  } catch (error) {
    console.warn("Could not remove profile save:", error);
  }

  return {
    success: true,
    message: `${profile.name} was deleted.`,
  };
}
