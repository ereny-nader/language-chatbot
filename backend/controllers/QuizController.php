<?php
// ===== QUIZ PAGE =====
// GET /api/quiz/questions?lang=fr&level=Beginner
// Sends the questions WITHOUT the correct answers.
function quizQuestions() {
  requireRole(["student", "tutor"]);

  // An AI-generated quiz of this student: GET /api/quiz/questions?quiz_id=5
  $aiQuizId = (int) ($_GET["quiz_id"] ?? 0);
  if ($aiQuizId > 0) {
    $user = getUser();
    $ai = getAiQuiz($aiQuizId, $user["id"] ?? 0, false);
    if (!$ai) sendJson(["error" => "This quiz was not found."], 404);
    sendJson([
      "quiz_id"   => $aiQuizId,
      "lang"      => $ai["lang"],
      "level"     => $ai["level"],
      "total"     => count($ai["questions"]),
      "questions" => $ai["questions"]
    ]);
  }

  $lang = $_GET["lang"] ?? "";
  $level = $_GET["level"] ?? "";

  $language = getLanguageByCode($lang);
  if (!$language || !in_array($level, LEVELS)) {
    sendJson(["error" => "Choose a language and a level."], 400);
  }

  $questions = getQuizQuestions($language["id"], $level);
  if (count($questions) === 0) {
    sendJson(["error" => "Quiz questions for " . $language["name"] . " (" . $level . ") are not available yet."], 404);
  }

  sendJson([
    "lang"      => $lang,
    "level"     => $level,
    "total"     => count($questions),
    "questions" => $questions
  ]);
}

// POST /api/quiz/submit
// body: { "lang": "fr", "level": "Beginner", "answers": [0, 2, 1, ...] }  (one number per question, same order)
function quizSubmit() {
  $user = requireRole(["student", "tutor"]);
  $body = getBody();
  $lang = $body["lang"] ?? "";
  $level = $body["level"] ?? "";
  $answers = $body["answers"] ?? [];

  $language = getLanguageByCode($lang);
  if (!$language || !in_array($level, LEVELS)) {
    sendJson(["error" => "Choose a language and a level."], 400);
  }

  // If the student is answering an AI-generated quiz, grade against that quiz.
  $aiQuizId = (int) ($body["quiz_id"] ?? 0);
  if ($aiQuizId > 0) {
    $ai = getAiQuiz($aiQuizId, $user["id"], true);
    if (!$ai || (int) $ai["language_id"] !== (int) $language["id"] || $ai["level"] !== $level) {
      sendJson(["error" => "This quiz was not found."], 404);
    }
    $questions = $ai["questions"];
  } else {
    $questions = getQuizWithAnswers($language["id"], $level);
  }
  if (count($questions) === 0) {
    sendJson(["error" => "No questions for this language and level."], 404);
  }

  // Every question must have an answer from 0 to 3
  if (!is_array($answers) || count($answers) !== count($questions)) {
    sendJson(["error" => "Answer every question before submitting."], 400);
  }
  foreach ($answers as $a) {
    if (!is_int($a) || $a < 0 || $a > 3) {
      sendJson(["error" => "Answer every question before submitting."], 400);
    }
  }
  $answers = array_values($answers);

  // Grade on the server
  $score = 0;
  $review = [];
  foreach ($questions as $i => $q) {
    $isCorrect = ($answers[$i] === $q["correct"]);
    if ($isCorrect) $score++;

    $review[] = [
      "question"       => $q["question"],
      "options"        => $q["options"],
      "your_answer"    => $answers[$i],
      "correct_answer" => $q["correct"],
      "is_correct"     => $isCorrect
    ];
  }

  $total = count($questions);
  saveQuizResult($user["id"], $language["id"], $level, $score, $total);

  sendJson([
    "language" => $language["name"],
    "level"    => $level,
    "score"    => $score,
    "total"    => $total,
    "note"     => quizNote($score, $total),
    "review"   => $review
  ]);
}

// GET /api/quiz/results  -> last 20 results of this student
function quizResults() {
  $user = requireRole(["student", "tutor"]);

  $list = [];
  foreach (getLastResults($user["id"], 20) as $r) {
    $list[] = [
      "lang"  => $r["lang"],
      "level" => $r["level"],
      "date"  => $r["date"],
      "score" => (int) $r["score"],
      "total" => (int) $r["total"]
    ];
  }
  sendJson($list);
}

// Same messages as quiz.js
function quizNote($score, $total) {
  $percent = $score / $total * 100;
  if ($percent >= 80) return "Excellent work.";
  if ($percent >= 50) return "Good effort. Review the answers below.";
  return "Keep practising. Review the answers below and try again.";
}