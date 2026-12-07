/* ==================================================================
   form-validation.js
   Riverbend Yoga Studio

   Checks the "Request a spot" form on the Events page before it is
   allowed to submit, and shows the reason next to the field that
   caused it. The studio promises a reply within one working day, so
   a mistyped email means that promise is quietly broken. Catching it
   here is the difference between a new student hearing back and
   assuming they were ignored.

   This file also pre-fills the form from the class finder, so a
   visitor who saved a class on the Classes page does not have to
   remember which one they picked.
   ================================================================== */

var CONTACT_DETAILS_KEY = "riverbend.contactDetails";

/* Which class finder style maps to which option in the dropdown. */
var STYLE_TO_OPTION = {
  gentle: "gentle",
  vinyasa: "vinyasa",
  restorative: "restorative",
  chair: "chair"
};

/* ---------------------------------------------------------------
   SHOWING AND CLEARING MESSAGES
   --------------------------------------------------------------- */

/* Writes a message into the small span that sits under the field,
   and marks the input itself so it can be outlined in the CSS. */
function showFieldError(fieldId, message) {
  var field = document.getElementById(fieldId);
  var slot = document.getElementById(fieldId + "-error");
  if (!field || !slot) {
    return;
  }
  slot.textContent = message;
  field.setAttribute("aria-invalid", "true");
  field.classList.add("field-invalid");
}

function clearFieldError(fieldId) {
  var field = document.getElementById(fieldId);
  var slot = document.getElementById(fieldId + "-error");
  if (!field || !slot) {
    return;
  }
  slot.textContent = "";
  field.removeAttribute("aria-invalid");
  field.classList.remove("field-invalid");
}

function clearAllErrors(fieldIds) {
  fieldIds.forEach(clearFieldError);
  var summary = document.getElementById("form-summary");
  if (summary) {
    summary.textContent = "";
    summary.className = "form-summary";
  }
}

/* ---------------------------------------------------------------
   THE INDIVIDUAL CHECKS
   Each one returns true when the field is acceptable, and posts its
   own message when it is not.
   --------------------------------------------------------------- */

/* Check 1: required, plus a minimum length. A single character is
   almost always a slip rather than a real name. */
function checkName() {
  var value = document.getElementById("name").value.trim();
  if (value === "") {
    showFieldError("name", "Please tell us your name so we know who to reply to.");
    return false;
  }
  if (value.length < 2) {
    showFieldError("name", "That looks too short. Please enter your full name.");
    return false;
  }
  return true;
}

/* Check 2: required, plus a format test. The pattern asks for
   something before the @, something after it, a dot, and at least
   two more characters. */
function checkEmail() {
  var value = document.getElementById("email").value.trim();
  var pattern = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
  if (value === "") {
    showFieldError("email", "We reply by email, so we need an address.");
    return false;
  }
  if (!pattern.test(value)) {
    showFieldError("email", "That does not look like an email address. Check for a missing @ or a typo after the dot.");
    return false;
  }
  return true;
}

/* Check 3: both dropdowns must be moved off their empty first
   option. */
function checkSelect(fieldId, message) {
  var value = document.getElementById(fieldId).value;
  if (value === "") {
    showFieldError(fieldId, message);
    return false;
  }
  return true;
}

/* Check 4: a phone number is only required when the visitor asked
   to be phoned or texted, and then it has to contain enough digits
   to actually be one. */
function checkPhone() {
  var method = document.querySelector('input[name="contact"]:checked');
  var chosen = method ? method.value : "email";
  var value = document.getElementById("phone").value.trim();

  if (chosen === "email") {
    return true;
  }
  if (value === "") {
    showFieldError("phone", "You asked us to " +
      (chosen === "phone" ? "call" : "text") + " you, so we need a number.");
    return false;
  }
  var digits = value.replace(/[^0-9]/g, "");
  if (digits.length < 10) {
    showFieldError("phone", "Please enter a full 10-digit number including the area code.");
    return false;
  }
  return true;
}

/* Runs every check. It deliberately does not stop at the first
   failure, so a visitor sees everything that needs fixing at once
   instead of discovering problems one submit at a time. */
function validateForm() {
  var results = [
    checkName(),
    checkEmail(),
    checkSelect("interest", "Please choose which class or event you are interested in."),
    checkSelect("experience", "Letting us know your experience level helps us point you to the right class."),
    checkPhone()
  ];
  return results.indexOf(false) === -1;
}

/* ---------------------------------------------------------------
   REMEMBERING AND PRE-FILLING
   --------------------------------------------------------------- */

function saveContactDetails() {
  try {
    var details = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim()
    };
    window.localStorage.setItem(CONTACT_DETAILS_KEY, JSON.stringify(details));
  } catch (error) {
    return;
  }
}

/* Puts the name and email back for someone who has asked about a
   class before, so a second request takes two clicks. */
function prefillContactDetails() {
  try {
    var raw = window.localStorage.getItem(CONTACT_DETAILS_KEY);
    if (!raw) {
      return false;
    }
    var details = JSON.parse(raw);
    if (details.name) {
      document.getElementById("name").value = details.name;
    }
    if (details.email) {
      document.getElementById("email").value = details.email;
    }
    return Boolean(details.name || details.email);
  } catch (error) {
    return false;
  }
}

/* Picks the first saved class off the list made on the Classes page
   and selects the matching option in the interest dropdown. */
function prefillFromSavedClasses() {
  var ids = getSavedClassIds();
  if (ids.length === 0) {
    return null;
  }
  var session = findSessionById(ids[0]);
  if (!session) {
    return null;
  }
  var option = STYLE_TO_OPTION[session.style];
  if (!option) {
    return null;
  }
  document.getElementById("interest").value = option;
  return session;
}

/* Tells the visitor what was filled in for them and why, so nothing
   appears in the form without explanation. */
function announcePrefill(session, hadDetails) {
  var notice = document.getElementById("prefill-notice");
  if (!notice) {
    return;
  }
  var parts = [];
  if (session) {
    parts.push("your saved class (" + session.name + ", " + session.days +
               " at " + session.clock + ")");
  }
  if (hadDetails) {
    parts.push("the name and email you used last time");
  }
  if (parts.length === 0) {
    notice.hidden = true;
    return;
  }
  notice.hidden = false;
  notice.textContent = "We filled in " + parts.join(" and ") + ". Change anything you like.";
}

/* ---------------------------------------------------------------
   WIRING IT UP
   --------------------------------------------------------------- */

var WATCHED_FIELDS = ["name", "email", "interest", "experience", "phone"];

function handleSubmit(event) {
  clearAllErrors(WATCHED_FIELDS);

  if (!validateForm()) {
    event.preventDefault();
    var summary = document.getElementById("form-summary");
    summary.className = "form-summary form-summary-error";
    summary.textContent = "Your request was not sent. Please check the highlighted fields below.";
    var firstBad = document.querySelector(".field-invalid");
    if (firstBad) {
      firstBad.focus();
    }
    return;
  }

  /* Nothing is actually posted anywhere in this project, so the
     submit is stopped here and the confirmation shown in its place.
     The details are kept for next time. */
  event.preventDefault();
  saveContactDetails();
  var ok = document.getElementById("form-summary");
  ok.className = "form-summary form-summary-ok";
  ok.textContent = "Thank you. Your request has been recorded and we will reply within one working day.";
  ok.focus();
}

function startFormValidation() {
  var form = document.querySelector(".request-form");
  if (!form) {
    return;
  }

  var hadDetails = prefillContactDetails();
  var session = prefillFromSavedClasses();
  announcePrefill(session, hadDetails);

  /* Clearing the message as soon as the visitor starts fixing the
     field is what stops the form feeling like it is telling them off. */
  WATCHED_FIELDS.forEach(function (fieldId) {
    var field = document.getElementById(fieldId);
    if (!field) {
      return;
    }
    field.addEventListener("input", function () { clearFieldError(fieldId); });
    field.addEventListener("change", function () { clearFieldError(fieldId); });
  });

  form.addEventListener("submit", handleSubmit);
}

document.addEventListener("DOMContentLoaded", startFormValidation);
