<?php
// ===== LANGUAGE MODEL =====
// All languages the student can choose from.
function getAllLanguages() {
  return db()->query("SELECT * FROM languages ORDER BY id")->fetchAll();
}

// One language by its code, e.g. "fr". Returns false if not found.
function getLanguageByCode($code) {
  $stmt = db()->prepare("SELECT * FROM languages WHERE code = ?");
  $stmt->execute([$code]);
  return $stmt->fetch();
}
