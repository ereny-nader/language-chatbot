<?php
// ===== USER =====
// The login part must save the user after a good login:
//   $_SESSION["user"] = ["id" => 5, "name" => "Sara", "role" => "student"];
function getUser() {
  if (session_status() === PHP_SESSION_NONE) {
    session_start();
  }
  return $_SESSION["user"] ?? null;
}

function logout() {
  if (session_status() === PHP_SESSION_NONE) {
    session_start();
  }
  unset($_SESSION["user"]);
}

// Call at the top of each controller function, e.g. requireRole(["student", "tutor"])
// Returns the user, or stops with an error.
function requireRole($allowedRoles) {
  $user = getUser();
  $allowed = $user && in_array($user["role"], $allowedRoles);

  if ($allowed) return $user;

  if (DEV_MODE) {
    $user = DEV_USERS[$allowedRoles[0]];
    $_SESSION["user"] = $user;
    return $user;
  }

  if ($user) sendJson(["error" => "You are not allowed to do this."], 403);
  sendJson(["error" => "Please log in."], 401);
}
