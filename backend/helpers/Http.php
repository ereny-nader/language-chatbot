<?php
// ===== HTTP =====
// Send JSON back and stop.
function sendJson($data, $status = 200) {
  http_response_code($status);
  echo json_encode($data, JSON_UNESCAPED_UNICODE);
  exit;
}

// Read the JSON the frontend sent in the request body.
function getBody() {
  $data = json_decode(file_get_contents("php://input"), true);
  return is_array($data) ? $data : [];
}
