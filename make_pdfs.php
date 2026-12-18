<?php
// make_pdfs.php - creates a simple PDF for every document in the database.
// Temporary helper: delete it when you are done.
header("Content-Type: text/plain; charset=utf-8");

// SETTINGS (XAMPP defaults - change DB_PASS only if your MySQL has a password)
const DB_HOST = "localhost";
const DB_NAME = "linguachat";
const DB_USER = "root";
const DB_PASS = "";
const TABLE   = "resources";

$folder = __DIR__ . "/uploads/pdfs/";

function esc($s) {
  $s = @iconv("UTF-8", "windows-1252//TRANSLIT//IGNORE", $s);
  if ($s === false) $s = "";
  return str_replace(["\\", "(", ")"], ["\\\\", "\\(", "\\)"], $s);
}

function buildPdf($title, $pages) {
  $objs = [];
  $n = count($pages);
  $kids = [];
  for ($i = 0; $i < $n; $i++) $kids[] = (4 + $i * 2) . " 0 R";
  $objs[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  $objs[2] = "<< /Type /Pages /Kids [" . implode(" ", $kids) . "] /Count $n >>";
  $objs[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
  foreach ($pages as $i => $lines) {
    $p = 4 + $i * 2;
    $c = $p + 1;
    $stream = "BT\n50 790 Td\n";
    if ($i === 0) {
      $stream .= "/F1 18 Tf\n26 TL\n(" . esc($title) . ") Tj\nT*\n";
    }
    $stream .= "/F1 12 Tf\n16 TL\n";
    foreach ($lines as $line) {
      $stream .= "(" . esc($line) . ") Tj\nT*\n";
    }
    $stream .= "ET";
    $objs[$p] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents $c 0 R /Resources << /Font << /F1 3 0 R >> >> >>";
    $objs[$c] = "<< /Length " . strlen($stream) . " >>\nstream\n" . $stream . "\nendstream";
  }
  ksort($objs);
  $out = "%PDF-1.4\n";
  $offsets = [];
  foreach ($objs as $num => $body) {
    $offsets[$num] = strlen($out);
    $out .= "$num 0 obj\n$body\nendobj\n";
  }
  $xref = strlen($out);
  $count = count($objs) + 1;
  $out .= "xref\n0 $count\n0000000000 65535 f \n";
  foreach ($offsets as $off) $out .= sprintf("%010d 00000 n \n", $off);
  $out .= "trailer\n<< /Size $count /Root 1 0 R >>\nstartxref\n$xref\n%%EOF";
  return $out;
}

try {
  $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4", DB_USER, DB_PASS,
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
} catch (Exception $e) {
  echo "ERROR: cannot connect to the database.\n" . $e->getMessage() . "\n";
  exit;
}

try {
  $rows = $pdo->query("SELECT * FROM `" . TABLE . "`")->fetchAll(PDO::FETCH_ASSOC);
} catch (Exception $e) {
  echo "ERROR: table '" . TABLE . "' not found. Tables in your database:\n";
  foreach ($pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_NUM) as $t) echo " - " . $t[0] . "\n";
  echo "Change TABLE at the top of this file to the right name.\n";
  exit;
}

if (!is_dir($folder)) mkdir($folder, 0777, true);

$created = 0;
foreach ($rows as $row) {
  $file = null;
  $title = null;
  $desc = "";
  foreach ($row as $col => $val) {
    if (!is_string($val) || $val === "") continue;
    if (preg_match('/\.pdf$/i', $val)) $file = basename($val);
    elseif (in_array($col, ["title", "name", "document_title"])) $title = $val;
    elseif (in_array($col, ["description", "summary"])) $desc = $val;
  }
  if (!$file) {
    echo "SKIPPED: a row has no .pdf file name.\n";
    continue;
  }
  if (!$title) $title = ucwords(str_replace(["-", "_"], " ", basename($file, ".pdf")));

  if (file_exists($folder . $file)) {
    echo "Already exists: $file\n";
    continue;
  }

  $lines = [];
  $lines[] = "LinguaChat study document";
  $lines[] = "";
  if ($desc !== "") {
    foreach (explode("\n", wordwrap($desc, 85, "\n", true)) as $l) $lines[] = $l;
    $lines[] = "";
  }
  $lines[] = "Key points";
  $lines[] = "1. Read the explanation slowly and say the examples out loud.";
  $lines[] = "2. Write your own example sentence for each rule.";
  $lines[] = "3. Come back to this document after you finish a quiz.";
  $lines[] = "";
  $lines[] = "Your notes:";
  for ($i = 0; $i < 12; $i++) $lines[] = "________________________________________________________________";

  file_put_contents($folder . $file, buildPdf($title, [$lines]));
  echo "Created: $file   ($title)\n";
  $created++;
}

echo "\nDone. Created $created file(s) in:\n$folder\n";
