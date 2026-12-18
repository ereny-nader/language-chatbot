// ===== SETTINGS =====
const ROOT = document.body.dataset.root || "";   // path prefix back to the site root
const LOGIN_PAGE = "Shome/login.html";                  // your teammate's login file
const DEV_MODE = true;                           // true = no login needed. Set to false when the real login is ready.

// Fake users used only in DEV_MODE
const DEV_USERS = {
  student: { id: 1, name: "Sara Ahmed", role: "student" },
  tutor:   { id: 2, name: "Omar Hassan", role: "tutor" },
  admin:   { id: 3, name: "Admin User", role: "admin" }
};

// ===== USER =====
function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

function logout() {
  localStorage.removeItem("user");
  if (DEV_MODE) {
    location.reload();
  } else {
    location.href = ROOT + LOGIN_PAGE;
  }
}

// Call at the top of each page, e.g. requireRole(["student", "tutor"])
// Returns the user, or null if they were sent to the login page.
function requireRole(allowedRoles) {
  let user = getUser();
  const allowed = user && allowedRoles.includes(user.role);

  if (allowed) return user;

  if (DEV_MODE) {
    user = DEV_USERS[allowedRoles[0]];
    localStorage.setItem("user", JSON.stringify(user));
    return user;
  }

  location.href = ROOT + LOGIN_PAGE;
  return null;
}