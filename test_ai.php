<?php
// TEMPORARY TEST FILE - delete it when everything works.
header("Content-Type: text/plain; charset=utf-8");
ini_set("display_errors", 1);
error_reporting(E_ALL);

require_once __DIR__ . "/config/settings.php";
require_once __DIR__ . "/helpers/Http.php";
require_once __DIR__ . "/config/Database.php";
foreach (glob(__DIR__ . "/models/*.php") as $f) require_once $f;

echo "1) PHP version: " . PHP_VERSION . "\n";
echo "2) cURL enabled: " . (function_exists("curl_init") ? "YES" : "NO  <-- enable extension=curl in php.ini") . "\n";
echo "3) config/ai.php exists: " . (file_exists(__DIR__ . "/config/ai.php") ? "YES" : "NO") . "\n";
echo "4) Key set (not the placeholder): " . (aiConfigLoaded() ? "YES" : "NO  <-- paste your key in config/ai.php") . "\n";
if (aiConfigLoaded()) {
  echo "5) Provider: " . (defined("AI_PROVIDER") ? AI_PROVIDER : "(none)") . " | Model: " . AI_MODEL . "\n";
  echo "6) Asking the AI for a German Beginner quiz ... (wait a few seconds)\n";
  try {
    $q = generateQuizWithAi("German", "Beginner");
    echo "   OK: got " . count($q) . " questions. First one:\n";
    echo "   " . $q[0]["question"] . "\n";
    foreach ($q[0]["options"] as $i => $o) echo "     " . ($i == $q[0]["correct"] ? "[x] " : "[ ] ") . $o . "\n";
  } catch (Throwable $e) {
    echo "\n*** ERROR FOUND ***\n" . $e->getMessage() . "\n";
  }
}
