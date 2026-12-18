<?php
// ===== DASHBOARD PAGE =====
// GET /api/student/dashboard
// -> { progress: [...], results: [...last 5], conversations: [...] }
function dashboardIndex() {
  $user = requireRole(["student", "tutor"]);

  $progress = [];
  foreach (getProgress($user["id"]) as $p) {
    $progress[] = [
      "lang"     => $p["lang"],
      "language" => $p["language"],
      "native"   => $p["native_name"],
      "average"  => (float) $p["average"],   // out of 10
      "quizzes"  => (int) $p["quizzes"]
    ];
  }

  $results = [];
  foreach (getLastResults($user["id"], 5) as $r) {
    $results[] = [
      "lang"  => $r["lang"],
      "level" => $r["level"],
      "date"  => $r["date"],
      "score" => (int) $r["score"],
      "total" => (int) $r["total"]
    ];
  }

  sendJson([
    "progress"      => $progress,
    "results"       => $results,
    "conversations" => getConversations($user["id"])
  ]);
}

// GET /api/student/conversations/{id}  -> one conversation with its messages
function dashboardConversation($id) {
  $user = requireRole(["student", "tutor"]);

  $conversation = getConversationWithMessages((int) $id, $user["id"]);
  if (!$conversation) sendJson(["error" => "Conversation not found."], 404);

  sendJson($conversation);
}
