<?php
// ===== DATABASE =====
// Returns the one database connection used by all the models.
function db() {
  static $pdo = null;
  if ($pdo) return $pdo;

  try {
    $pdo = new PDO(
      "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
      DB_USER,
      DB_PASS
    );
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
  } catch (PDOException $e) {
    sendJson(["error" => "Database connection failed"], 500);
  }
  return $pdo;
}
