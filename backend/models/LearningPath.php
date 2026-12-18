<?php
// ===== LEARNING PATH MODEL =====
// The language + level each student chose (replaces llc.current and llc.levels).

// Every language this student has started, with the level.
function getPathsByUser($userId) {
  $sql = "SELECT l.code, l.name, l.native_name, lp.level, lp.is_current
          FROM learning_paths lp
          JOIN languages l ON l.id = lp.language_id
          WHERE lp.user_id = ?";
  $stmt = db()->prepare($sql);
  $stmt->execute([$userId]);
  return $stmt->fetchAll();
}

// Save the level for one language (creates the row if it is new).
function setPathLevel($userId, $languageId, $level) {
  $sql = "INSERT INTO learning_paths (user_id, language_id, level)
          VALUES (?, ?, ?)
          ON DUPLICATE KEY UPDATE level = VALUES(level)";
  $stmt = db()->prepare($sql);
  return $stmt->execute([$userId, $languageId, $level]);
}

// Make one language the current one (all the others become not current).
function setCurrentPath($userId, $languageId) {
  $db = db();

  try {
    $db->beginTransaction();

    $stmt = $db->prepare("UPDATE learning_paths SET is_current = 0 WHERE user_id = ?");
    $stmt->execute([$userId]);

    $sql = "INSERT INTO learning_paths (user_id, language_id, level, is_current)
            VALUES (?, ?, 'Beginner', 1)
            ON DUPLICATE KEY UPDATE is_current = 1";
    $stmt = $db->prepare($sql);
    $stmt->execute([$userId, $languageId]);

    $db->commit();
    return true;
  } catch (Exception $e) {
    $db->rollBack();
    return false;
  }
}
