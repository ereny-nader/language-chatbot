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


// ===== COLORS (same as the stylesheet) =====
const GREEN = "#0f766e";
const ORANGE = "#d97706";
const GRAY = "#475569";


// ===== HELPERS =====

// Count how many users match a rule, e.g. countUsers(u => u.role === "tutor")
function countUsers(rule) {
  return USERS.filter(rule).length;
}

// Add up all the numbers in a list
function sum(numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}


// ===== STAT CARDS =====
const stats = [
  ["Total users", USERS.length],
  ["Active students", countUsers((u) => u.role === "student" && u.status === "active")],
  ["Tutors", countUsers((u) => u.role === "tutor")],
  ["Chatbot conversations", sum(ACTIVITY.chats)]
];

let cardsHtml = "";

for (const [label, value] of stats) {
  cardsHtml += `<div class="card stat"><b>${value}</b><span>${label}</span></div>`;
}

document.getElementById("stats").innerHTML = cardsHtml;


// ===== RECENT ACTIVITY LIST =====
let activityHtml = "";

for (const item of RECENT) {
  activityHtml += `<li>${item}</li>`;
}

document.getElementById("act").innerHTML = activityHtml;


// ===== CHART 1: conversations over time (line) =====
new Chart(document.getElementById("c1"), {
  type: "line",
  data: {
    labels: ACTIVITY.labels,
    datasets: [{
      label: "Conversations",
      data: ACTIVITY.chats,
      borderColor: GREEN,
      backgroundColor: "rgba(15,118,110,.15)",
      fill: true,
      tension: 0.3
    }]
  },
  options: {
    maintainAspectRatio: false,
    plugins: { legend: { display: false } }
  }
});


// ===== CHART 2: users by role (doughnut) =====
const roles = ["student", "tutor", "admin"];

new Chart(document.getElementById("c2"), {
  type: "doughnut",
  data: {
    labels: ["Students", "Tutors", "Admins"],
    datasets: [{
      data: roles.map((role) => countUsers((u) => u.role === role)),
      backgroundColor: [GREEN, ORANGE, GRAY]
    }]
  },
  options: { maintainAspectRatio: false }
});