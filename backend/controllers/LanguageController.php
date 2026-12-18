<?php
// ===== LANGUAGES PAGE =====
// GET /api/languages  -> the 5 languages to choose from
function languageIndex() {
  requireRole(["student", "tutor"]);

  $list = [];
  foreach (getAllLanguages() as $l) {
    $list[] = [
      "code"   => $l["code"],
      "name"   => $l["name"],
      "native" => $l["native_name"],
      "rtl"    => (bool) $l["is_rtl"]
    ];
  }
  sendJson($list);
}

// GET /api/student/languages  -> { "current": "fr", "levels": { "en": "Beginner", "fr": "Intermediate" } }
// Same shape as llc.current and llc.levels in language.js
function languageMine() {
  $user = requireRole(["student", "tutor"]);

  $current = null;
  $levels = [];
  foreach (getPathsByUser($user["id"]) as $p) {
    $levels[$p["code"]] = $p["level"];
    if ($p["is_current"]) $current = $p["code"];
  }
  // (object) so an empty list is sent as {} and not []
  sendJson(["current" => $current, "levels" => (object) $levels]);
}

// PUT /api/student/languages/{code}   body: { "level": "Intermediate" }
function languageSetLevel($code) {
  $user = requireRole(["student", "tutor"]);
  $body = getBody();
  $level = $body["level"] ?? "";

  if (!in_array($level, LEVELS)) {
    sendJson(["error" => "Level must be Beginner, Intermediate or Advanced."], 400);
  }

  $language = getLanguageByCode($code);
  if (!$language) sendJson(["error" => "Language not found."], 404);

  setPathLevel($user["id"], $language["id"], $level);
  sendJson(["saved" => true, "code" => $code, "level" => $level]);
}

// PUT /api/student/current-language   body: { "code": "fr" }
function languageSetCurrent() {
  $user = requireRole(["student", "tutor"]);
  $body = getBody();
  $code = $body["code"] ?? "";

  $language = getLanguageByCode($code);
  if (!$language) sendJson(["error" => "Language not found."], 404);

  if (!setCurrentPath($user["id"], $language["id"])) {
    sendJson(["error" => "Could not save the language."], 500);
  }
  sendJson(["saved" => true, "current" => $code]);
}
