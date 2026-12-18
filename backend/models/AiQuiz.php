<?php
// ===== AI QUIZ MODEL =====
// Asks the AI for 10 multiple-choice questions and stores them.
// The API key stays here on the server and is never sent to the browser.

function aiConfigLoaded() {
  $file = __DIR__ . "/../config/ai.php";
  if (!file_exists($file)) return false;
  require_once $file;
  return defined("AI_API_KEY") && AI_API_KEY !== "" && strpos(AI_API_KEY, "PASTE_YOUR") !== 0;
}

// The two tables are created automatically the first time they are needed.
function ensureAiTables() {
  db()->exec("CREATE TABLE IF NOT EXISTS ai_quizzes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    language_id INT NOT NULL,
    level ENUM('Beginner','Intermediate','Advanced') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) DEFAULT CHARSET=utf8mb4");
  db()->exec("CREATE TABLE IF NOT EXISTS ai_quiz_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT NOT NULL,
    position TINYINT NOT NULL,
    question VARCHAR(500) NOT NULL,
    option_1 VARCHAR(250) NOT NULL,
    option_2 VARCHAR(250) NOT NULL,
    option_3 VARCHAR(250) NOT NULL,
    option_4 VARCHAR(250) NOT NULL,
    correct_option TINYINT NOT NULL,
    FOREIGN KEY (quiz_id) REFERENCES ai_quizzes(id) ON DELETE CASCADE
  ) DEFAULT CHARSET=utf8mb4");
}

function countRecentAiQuizzes($userId) {
  $stmt = db()->prepare("SELECT COUNT(*) FROM ai_quizzes WHERE user_id = ? AND created_at > (NOW() - INTERVAL 1 HOUR)");
  $stmt->execute([$userId]);
  return (int) $stmt->fetchColumn();
}

// Calls the AI. Returns [questions] or throws an Exception with a readable message.
function generateQuizWithAi($languageName, $level) {
  $levelHelp = [
    "Beginner"     => "very easy: basic vocabulary, greetings, simple present tense, everyday words",
    "Intermediate" => "medium: past and future tenses, common phrasal expressions, connecting words, simple conditionals",
    "Advanced"     => "hard: complex grammar, subjunctive or conditional forms, idioms, precise vocabulary"
  ];
  $themes = ["food and restaurants", "travel", "family and friends", "work and school", "health", "shopping",
             "weather and seasons", "hobbies and sport", "city life", "technology", "culture and holidays", "daily routine"];
  shuffle($themes);
  $focus = implode(", ", array_slice($themes, 0, 4));

  $system = "You write language-learning quizzes. Reply with JSON only: no explanation, no markdown, no code fences.";
  $prompt = "Write a quiz of exactly 10 multiple-choice questions to test a student learning $languageName.\n"
    . "Level: $level ($levelHelp[$level]).\n"
    . "Questions must test $languageName itself (grammar, vocabulary, usage). Write each question and its answer options in $languageName, "
    . "except that a short English hint in brackets is allowed when needed to make a question clear.\n"
    . "Try to use these themes where they fit: $focus.\n"
    . "Each question has exactly 4 options and exactly ONE correct option. The wrong options must be plausible but clearly wrong. No duplicate questions.\n"
    . "Return this JSON shape and nothing else:\n"
    . "{\"questions\":[{\"question\":\"...\",\"options\":[\"...\",\"...\",\"...\",\"...\"],\"correct\":0}]}\n"
    . "\"correct\" is the index (0 to 3) of the right option.";

  $provider = defined("AI_PROVIDER") ? AI_PROVIDER : "groq";
  if ($provider === "anthropic")   $text = aiCallAnthropic($system, $prompt);
  elseif ($provider === "gemini")  $text = aiCallGemini($system, $prompt);
  else                             $text = aiCallGroq($system, $prompt);
  return parseAiQuestions($text);
}

// Sends one request with cURL. Returns [httpStatus, decodedJson]. Throws a readable error if the network fails.
function aiPost($url, $headers, $payload) {
  if (!function_exists("curl_init")) {
    throw new Exception("PHP cURL is not enabled. In XAMPP open php.ini and remove the ';' before extension=curl, then restart Apache.");
  }
  $ch = curl_init($url);
  curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => json_encode($payload, JSON_UNESCAPED_UNICODE),
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 90,
    CURLOPT_CONNECTTIMEOUT => 15,
    CURLOPT_SSL_VERIFYPEER => AI_VERIFY_SSL,
    CURLOPT_SSL_VERIFYHOST => AI_VERIFY_SSL ? 2 : 0,
    CURLOPT_HTTPHEADER     => array_merge(["content-type: application/json"], $headers)
  ]);
  $raw = curl_exec($ch);
  $err = curl_error($ch);
  $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
  // (curl_close is not needed in PHP 8 and is deprecated in newer versions)

  if ($raw === false) {
    if (stripos($err, "SSL") !== false) {
      throw new Exception("SSL certificate problem. In config/ai.php set AI_VERIFY_SSL to false (XAMPP only), then try again.");
    }
    throw new Exception("Could not reach the AI service: $err");
  }
  return [$status, json_decode($raw, true)];
}

// Groq (free tier, very fast). Uses the OpenAI-style chat API.
function aiCallGroq($system, $prompt) {
  [$status, $data] = aiPost("https://api.groq.com/openai/v1/chat/completions", [
    "authorization: Bearer " . AI_API_KEY
  ], [
    "model"           => AI_MODEL,
    "messages"        => [
      ["role" => "system", "content" => $system],
      ["role" => "user",   "content" => $prompt]
    ],
    "response_format" => ["type" => "json_object"],
    "temperature"     => 0.9,
    "max_tokens"      => 4000
  ]);

  $message = $data["error"]["message"] ?? "";
  if ($status === 401) throw new Exception("The AI key is not valid. Check AI_API_KEY in config/ai.php.");
  if ($status === 404 || stripos($message, "model") !== false && $status === 400) {
    throw new Exception("The AI model '" . AI_MODEL . "' is not available. Open console.groq.com/docs/models, copy a current model name, and set AI_MODEL in config/ai.php.");
  }
  if ($status === 429) throw new Exception("The free AI limit was reached. Wait a minute and try again.");
  if ($status >= 400) throw new Exception("The AI service returned an error: " . ($message ?: "status $status"));

  $text = $data["choices"][0]["message"]["content"] ?? "";
  if ($text === "") throw new Exception("The AI returned an empty answer. Try again.");
  return $text;
}

// Google Gemini (has a free tier)
function aiCallGemini($system, $prompt) {
  $url = "https://generativelanguage.googleapis.com/v1beta/models/" . rawurlencode(AI_MODEL) . ":generateContent";
  [$status, $data] = aiPost($url, ["x-goog-api-key: " . AI_API_KEY], [
    "systemInstruction" => ["parts" => [["text" => $system]]],
    "contents"          => [["role" => "user", "parts" => [["text" => $prompt]]]],
    "generationConfig"  => [
      "responseMimeType" => "application/json",
      "temperature"      => 0.9,
      "maxOutputTokens"  => 8000
    ]
  ]);

  $message = $data["error"]["message"] ?? "";
  if ($status === 400 && stripos($message, "API key") !== false) throw new Exception("The AI key is not valid. Check AI_API_KEY in config/ai.php.");
  if ($status === 401 || $status === 403) throw new Exception("The AI key was refused. Check AI_API_KEY in config/ai.php.");
  if ($status === 404) throw new Exception("The AI model name '" . AI_MODEL . "' was not found. Set AI_MODEL in config/ai.php to a current Gemini flash model from aistudio.google.com.");
  if ($status === 429) throw new Exception("The free AI limit was reached. Wait a minute and try again.");
  if ($status >= 400) throw new Exception("The AI service returned an error: " . ($message ?: "status $status"));

  $text = "";
  foreach (($data["candidates"][0]["content"]["parts"] ?? []) as $part) {
    if (isset($part["text"]) && empty($part["thought"])) $text .= $part["text"];
  }
  if ($text === "") throw new Exception("The AI returned an empty answer. Try again.");
  return $text;
}

// Anthropic Claude (needs paid API credit)
function aiCallAnthropic($system, $prompt) {
  [$status, $data] = aiPost("https://api.anthropic.com/v1/messages", [
    "x-api-key: " . AI_API_KEY,
    "anthropic-version: 2023-06-01"
  ], [
    "model"      => AI_MODEL,
    "max_tokens" => 3000,
    "system"     => $system,
    "messages"   => [["role" => "user", "content" => $prompt]]
  ]);

  if ($status === 401) throw new Exception("The AI key is not valid. Check AI_API_KEY in config/ai.php.");
  if ($status === 429) throw new Exception("The AI service is busy or out of credit. Try again in a minute.");
  if ($status >= 400) throw new Exception("The AI service returned an error: " . ($data["error"]["message"] ?? "status $status"));

  $text = "";
  foreach (($data["content"] ?? []) as $block) {
    if (($block["type"] ?? "") === "text") $text .= $block["text"];
  }
  return $text;
}

// Shorten text (works with or without the mbstring extension).
function aiCut($text, $max) {
  return function_exists("mb_substr") ? mb_substr($text, 0, $max) : substr($text, 0, $max);
}

// Turns the AI text into a clean list of 10 questions. Throws if anything is wrong.
function parseAiQuestions($text) {
  $text = trim($text);
  $text = preg_replace('/^```(?:json)?\s*|\s*```$/i', "", $text);   // remove code fences if the AI added them
  $start = strpos($text, "{");
  $end = strrpos($text, "}");
  if ($start === false || $end === false) throw new Exception("The AI answer was not in the expected format. Try again.");
  $json = json_decode(substr($text, $start, $end - $start + 1), true);
  $items = $json["questions"] ?? null;
  if (!is_array($items) || count($items) < 10) throw new Exception("The AI did not return 10 questions. Try again.");

  $questions = [];
  foreach (array_slice($items, 0, 10) as $item) {
    $question = trim((string) ($item["question"] ?? ""));
    $options = $item["options"] ?? null;
    $correct = $item["correct"] ?? null;
    if ($question === "" || !is_array($options) || count($options) !== 4 || !is_int($correct) || $correct < 0 || $correct > 3) {
      throw new Exception("One AI question was not valid. Try again.");
    }
    $options = array_map(fn($o) => trim((string) $o), array_values($options));
    if (in_array("", $options, true) || count(array_unique($options)) !== 4) {
      throw new Exception("One AI question had empty or repeated options. Try again.");
    }
    // Shuffle the options so the right answer is not always in the same place.
    $right = $options[$correct];
    shuffle($options);
    $questions[] = [
      "question" => aiCut($question, 480),
      "options"  => array_map(fn($o) => aiCut($o, 240), $options),
      "correct"  => array_search($right, $options, true)
    ];
  }
  return $questions;
}

function saveAiQuiz($userId, $languageId, $level, $questions) {
  $pdo = db();
  $pdo->beginTransaction();
  try {
    $stmt = $pdo->prepare("INSERT INTO ai_quizzes (user_id, language_id, level) VALUES (?, ?, ?)");
    $stmt->execute([$userId, $languageId, $level]);
    $quizId = (int) $pdo->lastInsertId();

    $ins = $pdo->prepare("INSERT INTO ai_quiz_questions
      (quiz_id, position, question, option_1, option_2, option_3, option_4, correct_option)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    foreach ($questions as $i => $q) {
      $ins->execute([$quizId, $i + 1, $q["question"], $q["options"][0], $q["options"][1], $q["options"][2], $q["options"][3], $q["correct"]]);
    }
    $pdo->commit();
    return $quizId;
  } catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
  }
}

// One saved AI quiz (only if it belongs to this student). $withAnswers = false hides the correct answers.
function getAiQuiz($quizId, $userId, $withAnswers = false) {
  ensureAiTables();
  $stmt = db()->prepare("SELECT q.id, q.language_id, q.level, l.code AS lang, l.name AS language
                         FROM ai_quizzes q JOIN languages l ON l.id = q.language_id
                         WHERE q.id = ? AND q.user_id = ?");
  $stmt->execute([$quizId, $userId]);
  $quiz = $stmt->fetch();
  if (!$quiz) return null;

  $stmt = db()->prepare("SELECT id, question, option_1, option_2, option_3, option_4, correct_option
                         FROM ai_quiz_questions WHERE quiz_id = ? ORDER BY position");
  $stmt->execute([$quizId]);
  $questions = [];
  foreach ($stmt->fetchAll() as $row) {
    $item = [
      "id"       => (int) $row["id"],
      "question" => $row["question"],
      "options"  => [$row["option_1"], $row["option_2"], $row["option_3"], $row["option_4"]]
    ];
    if ($withAnswers) $item["correct"] = (int) $row["correct_option"];
    $questions[] = $item;
  }
  $quiz["questions"] =      $questions;
  return $quiz;
}