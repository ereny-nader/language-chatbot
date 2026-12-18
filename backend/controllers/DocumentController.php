<?php
// ===== DOCUMENTS PAGE =====
// GET /api/documents?lang=en&cat=Grammar   (both filters are optional)
function documentIndex() {
  requireRole(["student", "tutor"]);

  $lang = $_GET["lang"] ?? null;
  $cat = $_GET["cat"] ?? null;

  $list = [];
  foreach (getAllResources($lang, $cat) as $d) {
    $list[] = [
      "id"    => (int) $d["id"],
      "title" => $d["title"],
      "desc"  => $d["description"],
      "cat"   => $d["category"],
      "lang"  => $d["lang"],
      "file"  => $d["file_name"]
    ];
  }
  sendJson($list);
}

// GET /api/documents/{id}/download               -> opens the PDF in the browser
// GET /api/documents/{id}/download?mode=download -> forces a download
function documentDownload($id) {
  requireRole(["student", "tutor"]);

  $doc = getResourceById((int) $id);
  if (!$doc) sendJson(["error" => "Document not found."], 404);

  // basename() stops anyone from asking for files outside the pdfs folder
  $fileName = basename($doc["file_name"]);
  $path = __DIR__ . "/../uploads/pdfs/" . $fileName;

  if (!is_file($path)) {
    sendJson(["error" => "The file is not on the server yet."], 404);
  }

  $mode = (($_GET["mode"] ?? "") === "download") ? "attachment" : "inline";

  header("Content-Type: application/pdf");
  header("Content-Disposition: " . $mode . "; filename=\"" . $fileName . "\"");
  header("Content-Length: " . filesize($path));
  readfile($path);
  exit;
}
