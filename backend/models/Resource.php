<?php
// ===== RESOURCE MODEL (documents page) =====
// List documents. Both filters are optional: $langCode = "en", $category = "Grammar".
function getAllResources($langCode = null, $category = null) {
  $sql = "SELECT r.id, r.title, r.description, r.category, r.file_name, l.code AS lang
          FROM resources r
          JOIN languages l ON l.id = r.language_id
          WHERE 1 = 1";
  $params = [];

  if ($langCode) {
    $sql .= " AND l.code = ?";
    $params[] = $langCode;
  }
  if ($category) {
    $sql .= " AND r.category = ?";
    $params[] = $category;
  }

  $sql .= " ORDER BY r.id";
  $stmt = db()->prepare($sql);
  $stmt->execute($params);
  return $stmt->fetchAll();
}

// One document (used by the download route). Returns false if not found.
function getResourceById($id) {
  $stmt = db()->prepare("SELECT * FROM resources WHERE id = ?");
  $stmt->execute([$id]);
  return $stmt->fetch();
}
