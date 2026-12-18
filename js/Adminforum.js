// ===== PAGE SETUP =====
requireRole(["admin"]);
buildShell("admin/forum.html", "Forum management");

// Short helper: $("#id") finds an element
const $ = (selector) => document.querySelector(selector);

// The group being renamed, or null when adding a new one
let editingGroup = null;

// Make text safe to put inside HTML
function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Phase 2: replace ROOMS and REPORTS with fetch("/api/forum/...")
// (the server should give every message an id, so we don't have to match by text)

function findReport(id) {
  return REPORTS.find((r) => r.id == id);
}

function allMessages() {
  return Object.values(ROOMS).reduce((total, list) => total + list.length, 0);
}

// ===== REMOVING THINGS =====

// Delete one message, and close any open reports about it
function removeMessage(room, user, text) {
  if (ROOMS[room]) {
    ROOMS[room] = ROOMS[room].filter((m) => !(m.user === user && m.text === text));
  }
  for (const r of REPORTS) {
    if (r.status === "open" && r.room === room && r.user === user && r.text === text) {
      r.status = "removed";
    }
  }
}

// ===== STAT CARDS =====
function showStats() {
  const stats = [
    ["Open reports", REPORTS.filter((r) => r.status === "open").length],
    ["Resolved reports", REPORTS.filter((r) => r.status !== "open").length],
    ["Total messages", allMessages()],
    ["Discussion groups", Object.keys(ROOMS).length]
  ];
  let html = "";
  for (const [label, value] of stats) {
    html += `<div class="card stat"><b>${value}</b><span>${label}</span></div>`;
  }
  $("#stats").innerHTML = html;
}

// ===== REPORTED MESSAGES =====
function reportRow(r) {
  const author = USERS.find((u) => u.name === r.user);
  const banned = author && author.status === "inactive";

  const actions = r.status === "open"
    ? `<button class="dng" data-rm="${r.id}">Remove message</button>
       <button data-ban="${r.id}" ${banned ? "disabled" : ""}>${banned ? "User deactivated" : "Deactivate user"}</button>
       <button data-dis="${r.id}">Dismiss</button>`
    : "None";

  return `
    <tr>
      <td class="wrap">${escapeHtml(r.text)}</td>
      <td>${escapeHtml(r.user)}</td>
      <td># ${escapeHtml(r.room)}</td>
      <td>${escapeHtml(r.reason)}</td>
      <td>${escapeHtml(r.reportedBy)}</td>
      <td><span class="st ${r.status}">${r.status}</span></td>
      <td>${actions}</td>
    </tr>`;
}

function showReports() {
  const status = $("#rs").value;
  const matches = REPORTS.filter((r) => !status || r.status === status);

  if (matches.length === 0) {
    $("#rb").innerHTML = `<tr><td colspan="7" class="empty">No reports here. Nothing needs your attention.</td></tr>`;
    return;
  }

  let rows = "";
  for (const r of matches) rows += reportRow(r);
  $("#rb").innerHTML = rows;
}

$("#rb").onclick = (event) => {
  const data = event.target.dataset;

  if (data.rm && confirm("Remove this message from the forum?")) {
    const r = findReport(data.rm);
    removeMessage(r.room, r.user, r.text);
  }

  if (data.ban && confirm("Deactivate this user's account?")) {
    const r = findReport(data.ban);
    const author = USERS.find((u) => u.name === r.user);
    if (author) author.status = "inactive";
  }

  if (data.dis) {
    findReport(data.dis).status = "dismissed";
  }

  render();
};

$("#rs").onchange = showReports;

// ===== ALL MESSAGES =====
// Keep the group filter in sync with the list of groups
function showRoomFilter() {
  const chosen = $("#mr").value;
  let options = `<option value="">All groups</option>`;
  for (const name of Object.keys(ROOMS)) {
    options += `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`;
  }
  $("#mr").innerHTML = options;
  $("#mr").value = Object.keys(ROOMS).includes(chosen) ? chosen : "";
}

function showMessages() {
  showRoomFilter();
  const search = $("#mq").value.toLowerCase();
  const room = $("#mr").value;

  let rows = "";
  for (const name of Object.keys(ROOMS)) {
    if (room && name !== room) continue;

    ROOMS[name].forEach((m, i) => {
      if (!(m.text + m.user).toLowerCase().includes(search)) return;
      rows += `
        <tr>
          <td class="wrap">${escapeHtml(m.text)}</td>
          <td>${escapeHtml(m.user)} <span class="badge ${m.role}">${m.role}</span></td>
          <td># ${escapeHtml(name)}</td>
          <td>${m.time}</td>
          <td><button class="dng" data-delmsg="${escapeHtml(name)}" data-i="${i}">Delete</button></td>
        </tr>`;
    });
  }

  $("#mb").innerHTML = rows || `<tr><td colspan="5" class="empty">No messages match your search. Clear the filters to see everything.</td></tr>`;
}

$("#mb").onclick = (event) => {
  const data = event.target.dataset;

  if (data.delmsg && confirm("Delete this message? This cannot be undone.")) {
    const m = ROOMS[data.delmsg][data.i];
    removeMessage(data.delmsg, m.user, m.text);
    render();
  }
};

$("#mq").oninput = showMessages;
$("#mr").onchange = showMessages;

// ===== DISCUSSION GROUPS =====
function showGroups() {
  let rows = "";
  for (const name of Object.keys(ROOMS)) {
    rows += `
      <tr>
        <td># ${escapeHtml(name)}</td>
        <td>${ROOMS[name].length}</td>
        <td>
          <button data-ren="${escapeHtml(name)}">Rename</button>
          <button class="dng" data-delg="${escapeHtml(name)}">Delete</button>
        </td>
      </tr>`;
  }
  $("#gb").innerHTML = rows || `<tr><td colspan="3" class="empty">No groups yet. Add one to start discussions.</td></tr>`;
}

// Open the popup. Pass a group name to rename, or null to add a new one.
function openGroupForm(name) {
  editingGroup = name;
  $("#gt").textContent = name ? "Rename group" : "Add group";
  $("#gn").value = name || "";
  $("#eg").textContent = "";
  $("#gdlg").showModal();
}

// Returns an error message, or "" if the name is fine
function checkGroupName(name) {
  if (name.length < 2 || name.length > 30) {
    return "Enter a name between 2 and 30 characters.";
  }
  const taken = Object.keys(ROOMS).some((n) => n.toLowerCase() === name.toLowerCase() && n !== editingGroup);
  return taken ? "A group with this name already exists." : "";
}

$("#gf").onsubmit = (event) => {
  event.preventDefault();
  const name = $("#gn").value.trim();

  const error = checkGroupName(name);
  $("#eg").textContent = error;
  if (error) return;

  if (editingGroup) {
    // Rename: rebuild ROOMS so the group keeps its place in the list
    const entries = Object.entries(ROOMS).map(([n, list]) => [n === editingGroup ? name : n, list]);
    for (const n of Object.keys(ROOMS)) delete ROOMS[n];
    for (const [n, list] of entries) ROOMS[n] = list;

    for (const r of REPORTS) {
      if (r.room === editingGroup) r.room = name;
    }
  } else {
    ROOMS[name] = [];
  }

  $("#gdlg").close();
  render();
};

$("#gb").onclick = (event) => {
  const data = event.target.dataset;

  if (data.ren) openGroupForm(data.ren);

  if (data.delg && confirm(`Delete "${data.delg}" and all its messages? This cannot be undone.`)) {
    delete ROOMS[data.delg];
    for (const r of REPORTS) {
      if (r.status === "open" && r.room === data.delg) r.status = "removed";
    }
    render();
  }
};

$("#addg").onclick = () => openGroupForm(null);
$("#gcancel").onclick = () => $("#gdlg").close();

// ===== START =====
function render() {
  showStats();
  showReports();
  showMessages();
  showGroups();
}

render();
