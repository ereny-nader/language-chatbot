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
const BLUE = "#2563eb";
const PURPLE = "#9333ea";


// ===== HELPERS =====

// Add up all the numbers in a list
function sum(numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}

// Count how many users match a rule, e.g. countUsers(u => u.role === "tutor")
function countUsers(rule) {
  return USERS.filter(rule).length;
}

// Phase 2: replace ANALYTICS with fetch("/api/analytics?range=week")
const quiz = ANALYTICS.quiz;


// ===== STAT CARDS =====
const averageScore = Math.round(
  sum(quiz.scores.map((s, i) => s * quiz.taken[i])) / sum(quiz.taken)
);

const stats = [
  ["Active students", countUsers((u) => u.role === "student" && u.status === "active")],
  ["Active tutors", countUsers((u) => u.role === "tutor" && u.status === "active")],
  ["Quizzes taken", sum(quiz.taken)],
  ["Average quiz score", averageScore + "%"]
];

let cardsHtml = "";

for (const [label, value] of stats) {
  cardsHtml += `<div class="card stat"><b>${value}</b><span>${label}</span></div>`;
}

document.getElementById("stats").innerHTML = cardsHtml;


// ===== CHART 1: engagement over time (line) =====
const first = ANALYTICS.ranges.week;

const engagement = new Chart(document.getElementById("c1"), {
  type: "line",
  data: {
    labels: first.labels,
    datasets: [
      {
        label: "Students",
        data: first.students,
        borderColor: GREEN,
        backgroundColor: "rgba(15,118,110,.15)",
        fill: true,
        tension: 0.3
      },
      {
        label: "Tutors",
        data: first.tutors,
        borderColor: ORANGE,
        tension: 0.3
      }
    ]
  },
  options: { maintainAspectRatio: false }
});


// ===== CHART 2: quiz performance (bar) =====
new Chart(document.getElementById("c2"), {
  type: "bar",
  data: {
    labels: quiz.labels,
    datasets: [{
      label: "Average score (%)",
      data: quiz.scores,
      backgroundColor: GREEN
    }]
  },
  options: {
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { min: 0, max: 100 } }
  }
});


// ===== CHART 3: popular languages (doughnut) =====
new Chart(document.getElementById("c3"), {
  type: "doughnut",
  data: {
    labels: ANALYTICS.languages.labels,
    datasets: [{
      data: ANALYTICS.languages.learners,
      backgroundColor: [GREEN, ORANGE, GRAY, BLUE, PURPLE]
    }]
  },
  options: { maintainAspectRatio: false }
});


// ===== CHART 4: learning activity (horizontal bar) =====
const activity = new Chart(document.getElementById("c4"), {
  type: "bar",
  data: {
    labels: ANALYTICS.activityLabels,
    datasets: [{
      label: "Sessions",
      data: first.activity,
      backgroundColor: [GREEN, ORANGE, GRAY, BLUE]
    }]
  },
  options: {
    indexAxis: "y",
    maintainAspectRatio: false,
    plugins: { legend: { display: false } }
  }
});


// ===== TIME RANGE =====
// Charts 1 and 4 change with the range. The others are overall numbers.
document.getElementById("range").onchange = (event) => {
  const data = ANALYTICS.ranges[event.target.value];

  engagement.data.labels = data.labels;
  engagement.data.datasets[0].data = data.students;
  engagement.data.datasets[1].data = data.tutors;
  engagement.update();

  activity.data.datasets[0].data = data.activity;
  activity.update();
};