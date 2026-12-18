<?php
// ===== ROUTES =====
// Each line: [HTTP method, URL, function to run]
// {code} and {id} in the URL are passed to the function.
return [

  // Languages page
  ["GET", "/api/languages",                  "languageIndex"],
  ["GET", "/api/student/languages",          "languageMine"],
  ["PUT", "/api/student/languages/{code}",   "languageSetLevel"],
  ["PUT", "/api/student/current-language",   "languageSetCurrent"],

  // Quiz page
  ["GET",  "/api/quiz/questions",            "quizQuestions"],
  ["POST", "/api/quiz/generate",             "quizGenerate"],
  ["POST", "/api/quiz/submit",               "quizSubmit"],
  ["GET",  "/api/quiz/results",              "quizResults"],

  // Documents page
  ["GET", "/api/documents",                  "documentIndex"],
  ["GET", "/api/documents/{id}/download",    "documentDownload"],

  // Dashboard page
  ["GET", "/api/student/dashboard",          "dashboardIndex"],
  ["GET", "/api/student/conversations/{id}", "dashboardConversation"]
];
