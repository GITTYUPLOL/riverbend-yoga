/* ==================================================================
   class-finder.js
   Riverbend Yoga Studio

   Powers the "Find a class that fits your week" tool on the Classes
   page. The studio's audience is beginners, busy professionals, and
   older adults, and the most common question at the front desk is
   not "what is vinyasa" but "what can I actually get to, and will it
   be too much for me". This tool answers that question.

   The timetable itself lives in classes-data.js and the browser
   storage helpers live in saved-classes.js. Both must load first.
   ================================================================== */

/* ---------------------------------------------------------------
   FILTERING
   --------------------------------------------------------------- */

/* True when a session is suitable for someone at the chosen level. */
function levelIsSuitable(sessionLevel, chosenLevel) {
  if (chosenLevel === "all") {
    return true;
  }
  return LEVEL_ORDER.indexOf(sessionLevel) <= LEVEL_ORDER.indexOf(chosenLevel);
}

/* Returns only the sessions matching all three dropdowns. */
function filterSessions(sessions, filters) {
  return sessions.filter(function (session) {
    var styleOk = filters.style === "all" || session.style === filters.style;
    var timeOk = filters.time === "all" || session.time === filters.time;
    return styleOk && timeOk && levelIsSuitable(session.level, filters.level);
  });
}

/* Reads the three dropdowns into one object. */
function readFilters() {
  return {
    style: document.getElementById("filter-style").value,
    level: document.getElementById("filter-level").value,
    time: document.getElementById("filter-time").value
  };
}

/* Puts a saved set of filters back into the dropdowns on page load. */
function applyFiltersToControls(filters) {
  document.getElementById("filter-style").value = filters.style;
  document.getElementById("filter-level").value = filters.level;
  document.getElementById("filter-time").value = filters.time;
}

/* ---------------------------------------------------------------
   BUILDING THE RESULTS
   --------------------------------------------------------------- */

/* Builds the markup for one session. */
function buildSessionCard(session) {
  var saved = isClassSaved(session.id);
  var item = document.createElement("li");
  item.className = "session" + (saved ? " session-saved" : "");

  var heading = document.createElement("h3");
  heading.textContent = session.name;
  item.appendChild(heading);

  var when = document.createElement("p");
  when.className = "meta";
  when.textContent = session.days + " at " + session.clock + " · " +
                     session.minutes + " minutes · " + LABELS[session.level];
  item.appendChild(when);

  var note = document.createElement("p");
  note.textContent = session.note;
  item.appendChild(note);

  var button = document.createElement("button");
  button.type = "button";
  button.className = "save-button";
  button.setAttribute("data-class-id", session.id);
  button.textContent = saved ? "Remove from my list" : "Save to my list";
  item.appendChild(button);

  return item;
}

/* Clears the results list and rebuilds it from the current filters.
   Also updates the count line above it and the saved list below. */
function renderResults() {
  var filters = readFilters();
  setSavedFilters(filters);

  var matches = filterSessions(CLASS_SESSIONS, filters);
  var list = document.getElementById("session-results");
  var count = document.getElementById("result-count");

  list.innerHTML = "";

  if (matches.length === 0) {
    count.textContent = "No classes match that combination yet.";
    var empty = document.createElement("li");
    empty.className = "session session-empty";
    empty.textContent = "Try widening one of the three choices above, or call the " +
                        "studio on (555) 014-2200 and we will find you something.";
    list.appendChild(empty);
  } else {
    count.textContent = "Showing " + matches.length + " of " +
                        CLASS_SESSIONS.length + " weekly classes.";
    matches.forEach(function (session) {
      list.appendChild(buildSessionCard(session));
    });
  }

  renderSavedList();
}

/* ---------------------------------------------------------------
   THE SAVED LIST
   --------------------------------------------------------------- */

/* Rebuilds the "My list" panel from whatever is in storage. */
function renderSavedList() {
  var ids = getSavedClassIds();
  var panel = document.getElementById("saved-panel");
  var list = document.getElementById("saved-list");

  list.innerHTML = "";

  if (ids.length === 0) {
    panel.hidden = true;
    return;
  }

  panel.hidden = false;
  ids.forEach(function (id) {
    var session = findSessionById(id);
    if (!session) {
      return;
    }
    var item = document.createElement("li");
    item.textContent = session.name + ", " + session.days + " at " + session.clock;
    list.appendChild(item);
  });
}

/* ---------------------------------------------------------------
   WIRING IT UP
   --------------------------------------------------------------- */

function handleResultsClick(event) {
  var button = event.target.closest(".save-button");
  if (!button) {
    return;
  }
  toggleSavedClass(button.getAttribute("data-class-id"));
  renderResults();
}

function startClassFinder() {
  if (!document.getElementById("session-results")) {
    return;
  }
  applyFiltersToControls(getSavedFilters());

  document.getElementById("filter-style").addEventListener("change", renderResults);
  document.getElementById("filter-level").addEventListener("change", renderResults);
  document.getElementById("filter-time").addEventListener("change", renderResults);
  document.getElementById("session-results").addEventListener("click", handleResultsClick);

  document.getElementById("filter-reset").addEventListener("click", function () {
    applyFiltersToControls({ style: "all", level: "all", time: "all" });
    renderResults();
  });

  renderResults();
}

document.addEventListener("DOMContentLoaded", startClassFinder);
