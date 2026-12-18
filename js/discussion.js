const user = requireRole(["student", "tutor"]);

// sidebar + top bar buttons (these ids must exist in the HTML)
document.getElementById("who").textContent = user.name + " (" + user.role + ")";
document.getElementById("logout").onclick = (e) => { e.preventDefault(); logout(); };
document.getElementById("menu").onclick = () => document.getElementById("side").classList.toggle("open");

// ===== Discussion =====
const $ = (s) => document.querySelector(s);
let room = "Grammar";
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function renderRooms() {
  $("#rooms").innerHTML = Object.keys(ROOMS)
    .map((r) => `<button class="${r === room ? "on" : ""}" data-r="${r}"># ${r}</button>`).join("");
  $("#rooms").querySelectorAll("button").forEach((b) => {
    b.onclick = () => { room = b.dataset.r; renderRooms(); renderMsgs(); };
  });
  $("#rt").textContent = "# " + room;
}

function renderMsgs() {
  $("#msgs").innerHTML = ROOMS[room].map((m) =>
    `<div class="m ${m.role}"><b>${esc(m.user)}</b><span class="badge ${m.role}">${m.role}</span><small>${m.time}</small><div>${esc(m.text)}</div></div>`
  ).join("");
  $("#msgs").scrollTop = $("#msgs").scrollHeight;
}

function sendMessage() {
  const text = $("#inp").value.trim();
  if (!text) return;
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  ROOMS[room].push({ user: user.name, role: user.role, text, time });
  $("#inp").value = "";
  renderMsgs();
}

$("#mem").innerHTML = USERS.filter((u) => u.status === "active" && u.role !== "admin")
  .map((u) => `<div class="mem">${esc(u.name)}<span class="badge ${u.role}">${u.role}</span></div>`).join("");

$("#go").onclick = sendMessage;
$("#inp").onkeydown = (e) => { if (e.key === "Enter") sendMessage(); };

renderRooms();
renderMsgs();