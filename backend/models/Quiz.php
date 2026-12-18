<?php
// ===== QUIZ MODEL =====
// Questions for the student. The correct answer is NOT included on purpose.
function getQuizQuestions($languageId, $level) {
  $sql = "SELECT id, question, option_1, option_2, option_3, option_4
          FROM quiz_questions
          WHERE language_id = ? AND level = ?
          ORDER BY id LIMIT 10";
  $stmt = db()->prepare($sql);
  $stmt->execute([$languageId, $level]);

  $questions = [];
  foreach ($stmt->fetchAll() as $row) {
    $questions[] = [
      "id"       => (int) $row["id"],
      "question" => $row["question"],
      "options"  => [$row["option_1"], $row["option_2"], $row["option_3"], $row["option_4"]]
    ];
  }
  return $questions;
}

// The same 10 questions WITH the correct answer.
// Only used to grade, never sent to the student before submit.
function getQuizWithAnswers($languageId, $level) {
  $sql = "SELECT id, question, option_1, option_2, option_3, option_4, correct_option
          FROM quiz_questions
          WHERE language_id = ? AND level = ?
          ORDER BY id LIMIT 10";
  $stmt = db()->prepare($sql);
  $stmt->execute([$languageId, $level]);

  $questions = [];
  foreach ($stmt->fetchAll() as $row) {
    $questions[] = [
      "id"       => (int) $row["id"],
      "question" => $row["question"],
      "options"  => [$row["option_1"], $row["option_2"], $row["option_3"], $row["option_4"]],
      "correct"  => (int) $row["correct_option"]
    ];
  }
  return $questions;
}
