<?php
// ===== START (every /api/... request comes here) =====
header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/config/settings.php";
require_once __DIR__ . "/helpers/Http.php";
require_once __DIR__ . "/config/Database.php";
require_once __DIR__ . "/middleware/Auth.php";
foreach (glob(__DIR__ . "/models/*.php") as $file) {
  require_once $file;
}
foreach (glob(__DIR__ . "/controllers/*.php") as $file) {
  require_once $file;
}

$routes = require __DIR__ . "/routes/api.php";

// Work out the URL, e.g. /api/languages (cut everything before "/api/")
$method = $_SERVER["REQUEST_METHOD"];
$path = rtrim(parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH), "/");
$pos = strpos($path, "/api/");
if ($pos !== false) {
  $path = substr($path, $pos);
}

// Find the matching route and run its function
foreach ($routes as [$routeMethod, $pattern, $function]) {
  if ($routeMethod !== $method) continue;

  // turn {code} / {id} into a regular expression
  $regex = "#^" . preg_replace("#\{[a-z]+\}#", "([^/]+)", $pattern) . "$#";

  if (preg_match($regex, $path, $matches)) {
    array_shift($matches);   // keep only the {code} / {id} values
    call_user_func_array($function, $matches);
    exit;
  }
}

sendJson(["error" => "Route not found"], 404);
