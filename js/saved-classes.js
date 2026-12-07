/* ==================================================================
   saved-classes.js
   Riverbend Yoga Studio

   This file is the one place the site talks to browser storage.
   Both the class finder on the Classes page and the request form on
   the Events page load it, so they share the same saved list and
   agree on where that list lives.
   ================================================================== */

/* The two keys everything is stored under. Keeping them in one
   object means a rename only has to happen here. */
var STORAGE_KEYS = {
  savedClasses: "riverbend.savedClasses",
  filters: "riverbend.filters"
};

/* Private browsing and blocked cookies can make localStorage throw
   on access, so every read and write below is wrapped. If storage is
   unavailable the site still works, it just forgets between visits. */
function storageWorks() {
  try {
    window.localStorage.setItem("riverbend.test", "1");
    window.localStorage.removeItem("riverbend.test");
    return true;
  } catch (error) {
    return false;
  }
}

/* Returns the array of saved class ids, or an empty array if nothing
   has been saved yet or the stored value is damaged. */
function getSavedClassIds() {
  if (!storageWorks()) {
    return [];
  }
  try {
    var raw = window.localStorage.getItem(STORAGE_KEYS.savedClasses);
    if (!raw) {
      return [];
    }
    var parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

/* Writes the whole array back in one go. */
function setSavedClassIds(ids) {
  if (!storageWorks()) {
    return false;
  }
  try {
    window.localStorage.setItem(STORAGE_KEYS.savedClasses, JSON.stringify(ids));
    return true;
  } catch (error) {
    return false;
  }
}

/* True when this class is already on the user's list. */
function isClassSaved(id) {
  return getSavedClassIds().indexOf(id) !== -1;
}

/* Adds the class if it is missing, removes it if it is there, and
   reports back which of the two happened so the button can relabel
   itself. */
function toggleSavedClass(id) {
  var ids = getSavedClassIds();
  var position = ids.indexOf(id);
  if (position === -1) {
    ids.push(id);
    setSavedClassIds(ids);
    return "saved";
  }
  ids.splice(position, 1);
  setSavedClassIds(ids);
  return "removed";
}

/* The three filter dropdowns are remembered the same way, as one
   small object rather than three separate keys. */
function getSavedFilters() {
  var fallback = { style: "all", level: "all", time: "all" };
  if (!storageWorks()) {
    return fallback;
  }
  try {
    var raw = window.localStorage.getItem(STORAGE_KEYS.filters);
    if (!raw) {
      return fallback;
    }
    var parsed = JSON.parse(raw);
    return {
      style: parsed.style || "all",
      level: parsed.level || "all",
      time: parsed.time || "all"
    };
  } catch (error) {
    return fallback;
  }
}

function setSavedFilters(filters) {
  if (!storageWorks()) {
    return false;
  }
  try {
    window.localStorage.setItem(STORAGE_KEYS.filters, JSON.stringify(filters));
    return true;
  } catch (error) {
    return false;
  }
}
