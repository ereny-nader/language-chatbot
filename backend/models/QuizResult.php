<?php
// ===== QUIZ RESULT MODEL (replaces llc.results) =====
// Save one finished quiz.
function saveQuizResult($userId, $languageId, $level, $score, $total) {
  $sql = "INSERT INTO quiz_results (user_id, language_id, level, score, total)
          VALUES (?, ?, ?, ?, ?)";
  $stmt = db()->prepare($sql);
  $stmt->execute([$userId, $languageId, $level, $score, $total]);
  return db()->lastInsertId();
}

// Last results of a student (the dashboard shows 5).
function getLastResults($userId, $limit = 5) {
  $sql = "SELECT l.code AS lang, l.name AS language, qr.level, qr.score, qr.total,
                 DATE(qr.taken_at) AS date
          FROM quiz_results qr
          JOIN languages l ON l.id = qr.language_id
          WHERE qr.user_id = ?
          ORDER BY qr.taken_at DESC, qr.id DESC
          LIMIT ?";
  $stmt = db()->prepare($sql);
  $stmt->bindValue(1, $userId, PDO::PARAM_INT);
  $stmt->bindValue(2, $limit, PDO::PARAM_INT);
  $stmt->execute();
  return $stmt->fetchAll();
}

// Average score and number of quizzes for each language (the progress bars).
function getProgress($userId) {
  $sql = "SELECT l.code AS lang, l.name AS language, l.native_name,
                 ROUND(AVG(qr.score), 1) AS average, COUNT(*) AS quizzes
          FROM quiz_results qr
          JOIN languages l ON l.id = qr.language_id
          WHERE qr.user_id = ?
          GROUP BY l.id, l.code, l.name, l.native_name";
  $stmt = db()->prepare($sql);
  $stmt->execute([$userId]);
  return $stmt->fetchAll();
}
