// ================================
// 1. DATA
// ================================

const initialDiscussions = [
  {
    id: 1,
    student: "Sara Ahmed",
    language: "English",
    title: "When should I use present perfect?",
    message: "I get confused between past simple and present perfect. Can you explain the difference?",
    date: "Oct 18, 2026",
    replies: [
      {
        author: "Tutor",
        text: "Use past simple for finished actions at a specific time. Present perfect connects past actions to the present.",
      },
    ],
  },
  {
    id: 2,
    student: "Omar Hassan",
    language: "French",
    title: "How can I improve French pronunciation?",
    message: "I am finding French pronunciation difficult. What should I practice first?",
    date: "Oct 19, 2026",
    replies: [],
  },
  {
    id: 3,
    student: "Nour Ali",
    language: "English",
    title: "Tips for advanced English vocabulary",
    message: "What is the best way to remember new advanced vocabulary?",
    date: "Oct 20, 2026",
    replies: [],
  },
  {
    id: 4,
    student: "Mariam Adel",
    language: "French",
    title: "Difference between passé composé and imparfait",
    message: "Can someone explain when to use these two French past tenses?",
    date: "Oct 21, 2026",
    replies: [
      {
        author: "Tutor",
        text: "Passé composé usually describes completed events, while imparfait describes habits or background situations.",
      },
    ],
  },
];

// Work on a copy so the original list stays untouched.
let discussions = initialDiscussions.map((d) => ({ ...d, replies: [...d.replies] }));


// ================================
// 2. PAGE ELEMENTS
// ================================

const list = document.querySelector("#forum-list");
const search = document.querySelector("#forum-search");
const filter = document.querySelector("#forum-filter");
const root = document.querySelector("#forum-modal-root");

// The discussion currently open in the popup, or null.
let selectedId = null;


// ================================
// 3. HELPERS
// ================================

// Make text safe to put inside HTML.
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));


// ================================
// 4. DISCUSSION LIST
// ================================

// HTML for one card in the list.
function discussionCard(d) {
  const answered = d.replies.length > 0;
  const statusClass = answered ? "answered" : "unanswered";
  const statusText = answered ? "Answered" : "Unanswered";

  return (
    `<div class="forum-item">` +
      `<div class="forum-avatar">${esc(d.student[0])}</div>` +
      `<div class="forum-item-content">` +
        `<div class="forum-item-top">` +
          `<span class="forum-student">${esc(d.student)}</span>` +
          `<span class="forum-date">${esc(d.date)}</span>` +
        `</div>` +
        `<h3>${esc(d.title)}</h3>` +
        `<p>${esc(d.message)}</p>` +
        `<div class="forum-item-bottom">` +
          `<div class="forum-tags">` +
            `<span class="forum-language">${esc(d.language)}</span>` +
            `<span class="forum-status ${statusClass}">${statusText}</span>` +
          `</div>` +
          `<button class="forum-view-btn" data-id="${d.id}">View Discussion</button>` +
        `</div>` +
      `</div>` +
    `</div>`
  );
}

// Does a discussion match the search box and the status filter?
function matchesFilters(d) {
  const text = (d.title + " " + d.student).toLowerCase();
  const textMatch = text.includes(search.value.toLowerCase());

  const statusMatch =
    filter.value === "All" ||
    (filter.value === "Answered" && d.replies.length > 0) ||
    (filter.value === "Unanswered" && d.replies.length === 0);

  return textMatch && statusMatch;
}

// Update the three counters and redraw the list.
function render() {
  const answered = discussions.filter((d) => d.replies.length > 0).length;

  document.querySelector("#total-discussions").textContent = discussions.length;
  document.querySelector("#answered-discussions").textContent = answered;
  document.querySelector("#unanswered-discussions").textContent = discussions.length - answered;

  const shown = discussions.filter(matchesFilters);

  list.innerHTML = shown.map(discussionCard).join("");

  // Show the "nothing found" message when the list is empty.
  document.querySelector("#forum-empty").hidden = shown.length > 0;
}


// ================================
// 5. DISCUSSION POPUP
// ================================

function closeModal() {
  root.innerHTML = "";
  selectedId = null;
}

// HTML for the replies section of the popup.
function repliesHtml(d) {
  if (d.replies.length === 0) {
    return `<p class="forum-no-replies">No replies yet. Be the first to answer!</p>`;
  }

  return d.replies
    .map(
      (r) =>
        `<div class="forum-reply-item">` +
          `<strong>${esc(r.author)}</strong>` +
          `<p>${esc(r.text)}</p>` +
        `</div>`
    )
    .join("");
}

// HTML for the whole popup.
function modalHtml(d) {
  return (
    `<div class="forum-modal-overlay">` +
      `<div class="forum-modal" role="dialog" aria-modal="true" aria-label="Discussion details">` +

        `<div class="forum-modal-header">` +
          `<div>` +
            `<span class="forum-language">${esc(d.language)}</span>` +
            `<h2>${esc(d.title)}</h2>` +
            `<p>Asked by ${esc(d.student)} · ${esc(d.date)}</p>` +
          `</div>` +
          `<button class="forum-close-btn" aria-label="Close discussion">×</button>` +
        `</div>` +

        `<div class="forum-question">` +
          `<strong>${esc(d.student)}</strong>` +
          `<p>${esc(d.message)}</p>` +
        `</div>` +

        `<h3 class="forum-replies-title">Replies (${d.replies.length})</h3>` +
        repliesHtml(d) +

        `<form class="forum-reply-form">` +
          `<label for="forum-reply">Write a Reply</label>` +
          `<textarea id="forum-reply" rows="4" placeholder="Type your answer here..." required></textarea>` +
          `<button type="submit" class="forum-submit-btn">Post Reply</button>` +
        `</form>` +

      `</div>` +
    `</div>`
  );
}

function openModal(id) {
  selectedId = id;

  const d = discussions.find((x) => x.id === id);
  if (!d) return;

  root.innerHTML = modalHtml(d);

  // Click on the dark background closes the popup.
  root.querySelector(".forum-modal-overlay").addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeModal();
  });

  // Click on the X button closes the popup.
  root.querySelector(".forum-close-btn").addEventListener("click", closeModal);

  // Posting a reply.
  root.querySelector("form").addEventListener("submit", (e) => {
    e.preventDefault();

    const value = root.querySelector("textarea").value.trim();
    if (!value) return;

    d.replies.push({ author: "Tutor", text: value });

    render();       // update the counters and the list
    openModal(id);  // reopen the popup to show the new reply
  });
}


// ================================
// 6. EVENTS
// ================================

// "View Discussion" buttons (one listener for the whole list).
list.addEventListener("click", (e) => {
  const button = e.target.closest("[data-id]");

  if (button) openModal(Number(button.dataset.id));
});

// Redraw the list when the search or filter changes.
search.addEventListener("input", render);
filter.addEventListener("change", render);

// Escape closes the popup.
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});


// ================================
// 7. START
// ================================

render();