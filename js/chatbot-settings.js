// ===== PAGE SETUP =====
const currentUser = requireRole(["admin"]);

// Show who is logged in
const who = document.getElementById("who");

if (who && currentUser) {
  who.textContent = currentUser.name;
}

// Log out
const logoutButton = document.getElementById("logout");

if (logoutButton) {
  logoutButton.addEventListener("click", function (event) {
    event.preventDefault();

    localStorage.removeItem("linguaflow_current_user");
    logout();
  });
}

// Open and close the sidebar from the menu button (small screens)
const menuButton = document.getElementById("menu");

if (menuButton) {
  menuButton.addEventListener("click", function () {
    document.getElementById("side").classList.toggle("open");
  });
}


// ===== HELPERS =====

// Short helper: $("#id") finds an element
const $ = (selector) => document.querySelector(selector);

// Make a separate copy of an object, so we can edit it without touching the original
const clone = (obj) => JSON.parse(JSON.stringify(obj));

// Make text safe to put inside HTML
function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// We edit this copy. It only goes into SETTINGS when you press "Save settings".
// Phase 2: load it with fetch("/api/chatbot-settings")
let draft = clone(SETTINGS);

// Show a message next to the buttons. `good` = green, otherwise red.
function say(text, good) {
  $("#note").textContent = text;
  $("#note").className = good ? "ok" : "err";
}

// Is this name already in the list? (ignores capital letters)
function hasName(list, name) {
  return list.some((item) => (item.name || item).toLowerCase() === name.toLowerCase());
}


// ===== BEHAVIOR + LEARNING OPTIONS =====
function showBehavior() {
  $("#bn").value = draft.name;
  $("#bt").value = draft.tone;
  $("#bl").value = draft.replyLength;
  $("#bg").value = draft.greeting;
  $("#goal").value = draft.dailyGoal;

  for (const box of document.querySelectorAll("[data-opt]")) {
    box.checked = draft.options[box.dataset.opt];
  }
}


// ===== LANGUAGES =====
function showLanguages() {
  let html = "";

  draft.languages.forEach((lang, i) => {
    html += `
      <div class="item">
        <label class="chk"><input type="checkbox" data-lang="${i}" ${lang.on ? "checked" : ""}> ${escapeHtml(lang.name)}</label>
        <button class="mini dng" data-rmlang="${i}">Remove</button>
      </div>`;
  });

  $("#langs").innerHTML = html || `<p class="empty">No languages yet. Add one below.</p>`;
}

function addLanguage() {
  const name = $("#nl").value.trim();

  if (name.length < 2) {
    $("#el").textContent = "Enter a language name.";
  } else if (hasName(draft.languages, name)) {
    $("#el").textContent = "This language is already in the list.";
  } else {
    draft.languages.push({ name, on: true });

    $("#nl").value = "";
    $("#el").textContent = "";

    showLanguages();
  }
}


// ===== DIFFICULTY LEVELS =====
function showLevels() {
  let html = "";

  draft.levels.forEach((level, i) => {
    html += `<label class="chk"><input type="checkbox" data-level="${i}" ${level.on ? "checked" : ""}> ${escapeHtml(level.name)}</label>`;
  });

  $("#levels").innerHTML = html;

  // The default level can only be one of the turned-on levels
  const enabled = draft.levels.filter((l) => l.on).map((l) => l.name);

  if (!enabled.includes(draft.defaultLevel)) {
    draft.defaultLevel = enabled[0] || "";
  }

  let options = "";

  for (const name of enabled) {
    options += `<option ${name === draft.defaultLevel ? "selected" : ""}>${escapeHtml(name)}</option>`;
  }

  $("#dl").innerHTML = options;
}


// ===== TOPICS =====
function showTopics() {
  let html = "";

  draft.topics.forEach((topic, i) => {
    html += `<span class="chip">${escapeHtml(topic)}<button data-rmtopic="${i}" aria-label="Remove ${escapeHtml(topic)}">&times;</button></span>`;
  });

  $("#topics").innerHTML = html || `<p class="empty">No topics yet. Add one below.</p>`;
}

function addTopic() {
  const name = $("#nt").value.trim();

  if (name.length < 2) {
    $("#et").textContent = "Enter a topic name.";
  } else if (hasName(draft.topics, name)) {
    $("#et").textContent = "This topic is already in the list.";
  } else {
    draft.topics.push(name);

    $("#nt").value = "";
    $("#et").textContent = "";

    showTopics();
  }
}

function showAll() {
  showBehavior();
  showLanguages();
  showLevels();
  showTopics();
}


// ===== LISTS: clicks and checkboxes =====
$("#langs").onclick = (event) => {
  const i = event.target.dataset.rmlang;

  if (i !== undefined) {
    draft.languages.splice(i, 1);
    showLanguages();
  }
};

$("#langs").onchange = (event) => {
  const i = event.target.dataset.lang;

  if (i !== undefined) {
    draft.languages[i].on = event.target.checked;
  }
};

$("#levels").onchange = (event) => {
  const i = event.target.dataset.level;

  if (i !== undefined) {
    draft.levels[i].on = event.target.checked;
    showLevels();
  }
};

$("#dl").onchange = () => {
  draft.defaultLevel = $("#dl").value;
};

$("#topics").onclick = (event) => {
  const i = event.target.dataset.rmtopic;

  if (i !== undefined) {
    draft.topics.splice(i, 1);
    showTopics();
  }
};

$("#addl").onclick = addLanguage;
$("#addt").onclick = addTopic;

$("#nl").onkeydown = (e) => {
  if (e.key === "Enter") addLanguage();
};

$("#nt").onkeydown = (e) => {
  if (e.key === "Enter") addTopic();
};


// ===== SAVE / DISCARD =====
function save() {
  // Copy what is typed in the form into the draft
  draft.name = $("#bn").value.trim();
  draft.tone = $("#bt").value;
  draft.replyLength = $("#bl").value;
  draft.greeting = $("#bg").value.trim();
  draft.dailyGoal = Number($("#goal").value);

  for (const box of document.querySelectorAll("[data-opt]")) {
    draft.options[box.dataset.opt] = box.checked;
  }

  // Check everything and show the errors
  const nameError = draft.name.length >= 2 ? "" : "Enter a name with at least 2 characters.";
  const greetingError = draft.greeting ? "" : "Write a greeting message.";
  const goalError = draft.dailyGoal >= 1 && draft.dailyGoal <= 200 ? "" : "Enter a number from 1 to 200.";
  const langError = draft.languages.some((l) => l.on) ? "" : "Turn on at least one language.";
  const levelError = draft.levels.some((l) => l.on) ? "" : "Turn on at least one level.";

  $("#ebn").textContent = nameError;
  $("#ebg").textContent = greetingError;
  $("#egoal").textContent = goalError;
  $("#el").textContent = langError;
  $("#elv").textContent = levelError;

  if (nameError || greetingError || goalError || langError || levelError) {
    say("Fix the errors above, then save again.", false);
    return;
  }

  // Phase 2: replace with fetch("/api/chatbot-settings", { method: "PUT", ... })
  Object.assign(SETTINGS, clone(draft));
  say("Settings saved.", true);
}

$("#save").onclick = save;

$("#reset").onclick = () => {
  draft = clone(SETTINGS);
  showAll();

  for (const id of ["#ebn", "#ebg", "#egoal", "#el", "#elv", "#et"]) {
    $(id).textContent = "";
  }

  say("Changes discarded.", true);
};


// ===== START =====
showAll();