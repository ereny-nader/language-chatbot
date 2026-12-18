<?php
// ===== AI QUIZ =====
// POST /api/quiz/generate   body: { "lang": "fr", "level": "Beginner" }
// -> { quiz_id, lang, level, total, questions }   (questions WITHOUT the correct answers)

// Send JSON and throw away anything PHP printed by accident (warnings would break the page).
function aiReply($data, $status = 200) {
  while (ob_get_level()) ob_end_clean();
  sendJson($data, $status);
}

function quizGenerate() {
  ini_set("display_errors", "0");   // never print PHP errors into the JSON answer
  ob_start();

  // If PHP stops with a fatal error, still answer with readable JSON.
  register_shutdown_function(function () {
    $e = error_get_last();
    if ($e && in_array($e["type"], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
      while (ob_get_level()) ob_end_clean();
      http_response_code(500);
      header("Content-Type: application/json; charset=utf-8");
      echo json_encode(["error" => "PHP error: " . $e["message"] . " (" . basename($e["file"]) . " line " . $e["line"] . ")"], JSON_UNESCAPED_UNICODE);
    }
  });

  $user = requireRole(["student", "tutor"]);
  $body = getBody();
  $lang = $body["lang"] ?? "";
  $level = $body["level"] ?? "";

  $language = getLanguageByCode($lang);
  if (!$language || !in_array($level, LEVELS, true)) {
    aiReply(["error" => "Choose a language and a level."], 400);
  }

  try {
    if (!aiConfigLoaded()) {
      aiReply(["error" => "AI quizzes are not set up yet. Open config/ai.php and paste your API key between the quotation marks."], 503);
    }

    ensureAiTables();
    if (countRecentAiQuizzes($user["id"]) >= AI_MAX_QUIZZES_PER_HOUR) {
      aiReply(["error" => "You have generated many quizzes this hour. Please try again later."], 429);
    }

    $questions = generateQuizWithAi($language["name"], $level);
    $quizId = saveAiQuiz($user["id"], $language["id"], $level, $questions);
    $quiz = getAiQuiz($quizId, $user["id"], false);
  } catch (ParseError $e) {
    aiReply(["error" => "config/ai.php has a typing mistake near line " . $e->getLine() . ": " . $e->getMessage() . ". Each line must look like:  const AI_API_KEY = \"your-key\";  (quotation marks and a semicolon)."], 500);
  } catch (Throwable $e) {
    // Our own messages are plain Exceptions. Anything else also shows where it happened.
    if ($e instanceof Error && strpos($e->getMessage(), "Undefined constant") !== false) {
      aiReply(["error" => "config/ai.php: your key must be inside quotation marks, like  const AI_API_KEY = \"gsk_...\";  (" . $e->getMessage() . ")"], 500);
    }
    $message = get_class($e) === "Exception"
      ? $e->getMessage()
      : get_class($e) . ": " . $e->getMessage() . " (" . basename($e->getFile()) . " line " . $e->getLine() . ")";
    aiReply(["error" => $message], 502);
  }

  aiReply([
    "quiz_id"   => $quizId,
    "lang"      => $lang,
    "level"     => $level,
    "total"     => count($quiz["questions"]),
    "questions" => $quiz["questions"]
  ]);
}