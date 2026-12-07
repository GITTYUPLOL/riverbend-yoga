/* ==================================================================
   classes-data.js
   Riverbend Yoga Studio

   The studio's weekly timetable, written once and shared by the two
   pages that need it: the class finder on the Classes page and the
   request form on the Events page, which reads it to work out what a
   saved class was called.
   ================================================================== */

/* ---------------------------------------------------------------
   DATA
   Every weekly session the studio runs. Each one is an object so a
   session carries its own name, style, level, time of day and day
   list rather than those being scattered across the page.
   --------------------------------------------------------------- */
var CLASS_SESSIONS = [
  { id: "vinyasa-early",   name: "Vinyasa",                   style: "vinyasa",
    level: "some",    time: "morning", days: "Monday to Friday", clock: "6:30 a.m.",
    minutes: 60, note: "A strong start before work. Expect to be warm within ten minutes." },

  { id: "gentle-morning",  name: "Gentle Flow",               style: "gentle",
    level: "new",     time: "morning", days: "Monday to Friday", clock: "9:00 a.m.",
    minutes: 60, note: "The quietest class on the schedule and the one we point first-timers to." },

  { id: "express-midday",  name: "Express Flow",              style: "vinyasa",
    level: "some",    time: "midday",  days: "Tuesday, Thursday", clock: "12:15 p.m.",
    minutes: 45, note: "Forty-five minutes, no floor work at the end, built for a lunch break." },

  { id: "chair-midday",    name: "Chair Yoga",                style: "chair",
    level: "new",     time: "midday",  days: "Tuesday, Thursday", clock: "1:30 p.m.",
    minutes: 45, note: "Practiced entirely from a chair. No getting down to the floor at all." },

  { id: "vinyasa-evening", name: "Vinyasa",                   style: "vinyasa",
    level: "regular", time: "evening", days: "Monday to Thursday", clock: "5:45 p.m.",
    minutes: 60, note: "The busiest class we run. Arrive a few minutes early for a spot." },

  { id: "restore-evening", name: "Restorative",               style: "restorative",
    level: "new",     time: "evening", days: "Monday to Thursday", clock: "7:15 p.m.",
    minutes: 75, note: "Five or six propped poses across the whole class. Nothing is stretched hard." },

  { id: "gentle-weekend",  name: "Gentle Flow for Stiff Mornings", style: "gentle",
    level: "new",     time: "weekend", days: "Saturday", clock: "8:30 a.m.",
    minutes: 60, note: "Our featured class. Every standing pose has a seated version." },

  { id: "alllevels-weekend", name: "All Levels",              style: "vinyasa",
    level: "some",    time: "weekend", days: "Saturday, Sunday", clock: "10:30 a.m.",
    minutes: 60, note: "A mixed room where the teacher calls three options for every pose." },

  { id: "restore-weekend", name: "Restorative",               style: "restorative",
    level: "new",     time: "weekend", days: "Sunday", clock: "2:00 p.m.",
    minutes: 75, note: "The slowest hour and a quarter of the week. Bring a blanket." }
];

/* Plain-English labels for the codes above, kept as one object so
   the markup never has to spell them out twice. */
var LABELS = {
  gentle: "Gentle", vinyasa: "Vinyasa", restorative: "Restorative", chair: "Chair",
  new: "New to yoga", some: "Some experience", regular: "Practicing regularly",
  morning: "Morning", midday: "Midday", evening: "Evening", weekend: "Weekend"
};

/* A class marked "new" suits everyone. A class marked "some" suits
   people with some experience and regulars. This ladder is what lets
   one dropdown filter sensibly instead of matching exactly. */
var LEVEL_ORDER = ["new", "some", "regular"];

/* Looks a session up by its id. */
function findSessionById(id) {
  for (var i = 0; i < CLASS_SESSIONS.length; i = i + 1) {
    if (CLASS_SESSIONS[i].id === id) {
      return CLASS_SESSIONS[i];
    }
  }
  return null;
}
