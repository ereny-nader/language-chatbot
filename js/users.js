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

const ROLES = ["student", "tutor", "admin"];

// The user being edited, or null when adding a new one
let editingId = null;

// Make text safe to put inside HTML
function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Find a user by id (ids from data-attributes are text, so we use == on purpose)
function findUser(id) {
  return USERS.find((u) => u.id == id);
}

// Phase 2: replace with fetch("/api/users")
function getUsers() {
  return USERS;
}


// ===== TABLE =====

// The dropdown that lets you change a user's role directly in the table
function roleDropdown(user) {
  let options = "";

  for (const role of ROLES) {
    const selected = role === user.role ? "selected" : "";
    options += `<option ${selected}>${role}</option>`;
  }

  return `<select data-role="${user.id}">${options}</select>`;
}

// One table row for one user
function userRow(user) {
  const toggleLabel = user.status === "active" ? "Deactivate" : "Activate";

  return `
    <tr>
      <td>${escapeHtml(user.name)}</td>
      <td>${escapeHtml(user.email)}</td>
      <td>${roleDropdown(user)}</td>
      <td><span class="st ${user.status}">${user.status}</span></td>
      <td>
        <button data-edit="${user.id}">Edit</button>
        <button data-tog="${user.id}">${toggleLabel}</button>
        <button class="dng" data-del="${user.id}">Delete</button>
      </td>
    </tr>`;
}

// Draw the table using the search box and the two filters
function render() {
  const search = $("#q").value.toLowerCase();
  const roleFilter = $("#fr").value;
  const statusFilter = $("#fs").value;

  const matches = getUsers().filter((u) => {
    const textMatch = (u.name + u.email).toLowerCase().includes(search);
    const roleMatch = !roleFilter || u.role === roleFilter;
    const statusMatch = !statusFilter || u.status === statusFilter;

    return textMatch && roleMatch && statusMatch;
  });

  if (matches.length === 0) {
    $("#tb").innerHTML = `<tr><td colspan="5" class="empty">No users match your search. Clear the filters to see everyone.</td></tr>`;
    return;
  }

  let rows = "";

  for (const user of matches) {
    rows += userRow(user);
  }

  $("#tb").innerHTML = rows;
}


// ===== ADD / EDIT POPUP =====

// Open the popup. Pass a user to edit, or null to add a new one.
function openForm(user) {
  editingId = user ? user.id : null;

  $("#dt").textContent = user ? "Edit user" : "Add user";
  $("#n").value = user ? user.name : "";
  $("#e").value = user ? user.email : "";
  $("#r").value = user ? user.role : "student";

  // Clear old error messages
  $("#en").textContent = "";
  $("#ee").textContent = "";

  $("#dlg").showModal();
}

// Returns an error message, or "" if the name is fine
function checkName(name) {
  return name.length >= 2 ? "" : "Enter a name with at least 2 characters.";
}

// Returns an error message, or "" if the email is fine
function checkEmail(email) {
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return "Enter a valid email address.";
  }

  const usedByAnother = USERS.some((u) => u.email === email && u.id !== editingId);

  if (usedByAnother) {
    return "This email is already used.";
  }

  return "";
}

// When the form is submitted
$("#f").onsubmit = (event) => {
  event.preventDefault();

  const name = $("#n").value.trim();
  const email = $("#e").value.trim().toLowerCase();
  const role = $("#r").value;

  // Show errors and stop if something is wrong
  const nameError = checkName(name);
  const emailError = checkEmail(email);

  $("#en").textContent = nameError;
  $("#ee").textContent = emailError;

  if (nameError || emailError) return;

  if (editingId) {
    // Update the existing user
    Object.assign(findUser(editingId), { name, email, role });
  } else {
    // Add a new user (Phase 2: the server will create the id and password)
    USERS.push({ id: Date.now(), name, email, password: "1234", role, status: "active" });
  }

  $("#dlg").close();
  render();
};


// ===== TABLE BUTTONS =====
// One click listener for the whole table (works for rows added later too)
$("#tb").onclick = (event) => {
  const data = event.target.dataset;

  if (data.edit) {
    openForm(findUser(data.edit));
  }

  if (data.tog) {
    const user = findUser(data.tog);

    user.status = user.status === "active" ? "inactive" : "active";
    render();
  }

  if (data.del && confirm("Delete this user? This cannot be undone.")) {
    const user = findUser(data.del);

    USERS.splice(USERS.indexOf(user), 1);
    render();
  }
};

// Changing a role dropdown in the table
$("#tb").onchange = (event) => {
  const id = event.target.dataset.role;

  if (id) {
    findUser(id).role = event.target.value;
    render();
  }
};


// ===== OTHER BUTTONS =====
$("#add").onclick = () => openForm(null);
$("#cancel").onclick = () => $("#dlg").close();

// Redraw the table when the search or filters change
$("#q").oninput = render;
$("#fr").onchange = render;
$("#fs").onchange = render;


// ===== START =====
render();