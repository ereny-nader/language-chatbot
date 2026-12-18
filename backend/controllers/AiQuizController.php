<?php
// ===== AI QUIZ =====
// POST /api/quiz/generate   body: { "lang": "fr", "level": "Beginner" }
// -> { quiz_id, lang, level, total, questions }   (questions WITHOUT the correct answers)
function quizGenerate() {
  $user = requireRole(["student", "tutor"]);
  $body = getBody();
  $lang = $body["lang"] ?? "";
  $level = $body["level"] ?? "";

  $language = getLanguageByCode($lang);
  if (!$language || !in_array($level, LEVELS, true)) {
    sendJson(["error" => "Choose a language and a level."], 400);
  }
  if (!aiConfigLoaded()) {
    sendJson(["error" => "AI quizzes are not set up yet. Copy config/ai.example.php to config/ai.php and add your API key."], 503);
  }

  try {
    ensureAiTables();
    if (countRecentAiQuizzes($user["id"]) >= AI_MAX_QUIZZES_PER_HOUR) {
      sendJson(["error" => "You have generated many quizzes this hour. Please try again later."], 429);
    }

    $questions = generateQuizWithAi($language["name"], $level);
    $quizId = saveAiQuiz($user["id"], $language["id"], $level, $questions);
    $quiz = getAiQuiz($quizId, $user["id"], false);
  } catch (Throwable $e) {
    sendJson(["error" => $e->getMessage()], 502);
  }

  sendJson([
    "quiz_id"   => $quizId,
    "lang"      => $lang,
    "level"     => $level,
    "total"     => count($quiz["questions"]),
    "questions" => $quiz["questions"]
  ]);
}
