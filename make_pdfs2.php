<?php
// make_pdfs2.php - creates the 12 PDF files. No database needed.
// Temporary helper: delete it when you are done.
header("Content-Type: text/plain; charset=utf-8");

$folder = __DIR__ . "/uploads/pdfs/";

// file name, title, description, language, category
$docs = [
  ["english-grammar-basics.pdf",    "English Grammar Basics",       "Grammar rules and examples",       "English", "Grammar"],
  ["daily-vocabulary.pdf",          "Daily Vocabulary",             "New words and meanings",           "English", "Vocabulary"],
  ["grammar-worksheets.pdf",        "Grammar Worksheets",           "Practice exercises",               "English", "Worksheets"],
  ["tenses-summary.pdf",            "Tenses Summary",               "Short notes for revision",         "English", "Study Notes"],
  ["french-grammar-basics.pdf",     "French Grammar Basics",        "Articles and key verbs",           "French",  "Grammar"],
  ["french-greetings-numbers.pdf",  "French Greetings and Numbers", "Useful words for beginners",       "French",  "Vocabulary"],
  ["german-articles-basics.pdf",    "German Articles Basics",       "der, die, das explained",          "German",  "Grammar"],
  ["german-practice-exercises.pdf", "German Practice Exercises",    "Verbs and everyday sentences",     "German",  "Worksheets"],
  ["spanish-daily-words.pdf",       "Spanish Daily Words",          "Everyday words with examples",     "Spanish", "Vocabulary"],
  ["spanish-verbs-summary.pdf",     "Spanish Verbs Summary",        "Ser, estar, and regular verbs",    "Spanish", "Study Notes"],
  ["arabic-greetings.pdf",          "Arabic Greetings",             "Greetings with transliteration",   "Arabic",  "Vocabulary"],
  ["arabic-alphabet-notes.pdf",     "Arabic Alphabet Notes",        "Reading and writing basics",       "Arabic",  "Study Notes"],
];

function esc($s) {
  return str_replace(["\\", "(", ")"], ["\\\\", "\\(", "\\)"], $s);
}

function buildPdf($title, $lines) {
  $stream = "BT\n50 790 Td\n/F1 18 Tf\n26 TL\n(" . esc($title) . ") Tj\nT*\n/F1 12 Tf\n16 TL\n";
  foreach ($lines as $line) {
    $stream .= "(" . esc($line) . ") Tj\nT*\n";
  }
  $stream .= "ET";
  $objs = [
    1 => "<< /Type /Catalog /Pages 2 0 R >>",
    2 => "<< /Type /Pages /Kids [4 0 R] /Count 1 >>",
    3 => "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    4 => "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 5 0 R /Resources << /Font << /F1 3 0 R >> >> >>",
    5 => "<< /Length " . strlen($stream) . " >>\nstream\n" . $stream . "\nendstream",
  ];
  $out = "%PDF-1.4\n";
  $offsets = [];
  foreach ($objs as $num => $body) {
    $offsets[$num] = strlen($out);
    $out .= "$num 0 obj\n$body\nendobj\n";
  }
  $xref = strlen($out);
  $out .= "xref\n0 6\n0000000000 65535 f \n";
  foreach ($offsets as $off) $out .= sprintf("%010d 00000 n \n", $off);
  $out .= "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n$xref\n%%EOF";
  return $out;
}

if (!is_dir($folder)) mkdir($folder, 0777, true);

$created = 0;
foreach ($docs as $d) {
  list($file, $title, $desc, $lang, $cat) = $d;
  if (file_exists($folder . $file)) {
    echo "Already exists: $file\n";
    continue;
  }
  $lines = [
    "LinguaChat study document",
    "",
    "Language: $lang     Category: $cat",
    "",
    $desc,
    "",
    "Key points",
    "1. Read the explanation slowly and say the examples out loud.",
    "2. Write your own example sentence for each rule.",
    "3. Come back to this document after you finish a quiz.",
    "",
    "Your notes:",
  ];
  for ($i = 0; $i < 12; $i++) $lines[] = "________________________________________________________________";

  file_put_contents($folder . $file, buildPdf($title, $lines));
  echo "Created: $file\n";
  $created++;
}

echo "\nDone. Created $created file(s) in:\n$folder\n";
