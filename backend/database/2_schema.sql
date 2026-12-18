-- Student part tables. Run once, after the users table exists.
CREATE DATABASE IF NOT EXISTS linguachat DEFAULT CHARACTER SET utf8mb4;
USE linguachat;

-- ===== LANGUAGES =====
CREATE TABLE IF NOT EXISTS languages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(5) NOT NULL UNIQUE,
  name VARCHAR(50) NOT NULL,
  native_name VARCHAR(50) NOT NULL,
  is_rtl TINYINT(1) NOT NULL DEFAULT 0
) DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO languages (id, code, name, native_name, is_rtl) VALUES
(1, 'en', 'English', 'English', 0),
(2, 'fr', 'French',  'Français', 0),
(3, 'de', 'German',  'Deutsch', 0),
(4, 'es', 'Spanish', 'Español', 0),
(5, 'ar', 'Arabic',  'العربية', 1);

-- ===== LEARNING PATHS (language + level chosen by each student) =====
CREATE TABLE IF NOT EXISTS learning_paths (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  language_id INT NOT NULL,
  level ENUM('Beginner','Intermediate','Advanced') NOT NULL DEFAULT 'Beginner',
  is_current TINYINT(1) NOT NULL DEFAULT 0,
  UNIQUE KEY one_path_per_language (user_id, language_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (language_id) REFERENCES languages(id)
) DEFAULT CHARSET=utf8mb4;

-- ===== RESOURCES (documents page) =====
CREATE TABLE IF NOT EXISTS resources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description VARCHAR(255) NOT NULL,
  category ENUM('Grammar','Vocabulary','Worksheets','Study Notes') NOT NULL,
  language_id INT NOT NULL,
  file_name VARCHAR(150) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (language_id) REFERENCES languages(id)
) DEFAULT CHARSET=utf8mb4;

-- language_id: 1=en, 2=fr, 3=de, 4=es, 5=ar  (same 12 documents as documents.js)
INSERT INTO resources (title, description, category, language_id, file_name) VALUES
('English Grammar Basics', 'Grammar rules and examples', 'Grammar', 1, 'english-grammar-basics.pdf'),
('Daily Vocabulary', 'New words and meanings', 'Vocabulary', 1, 'daily-vocabulary.pdf'),
('Grammar Worksheets', 'Practice exercises', 'Worksheets', 1, 'grammar-worksheets.pdf'),
('Tenses Summary', 'Short notes for revision', 'Study Notes', 1, 'tenses-summary.pdf'),
('French Grammar Basics', 'Articles and key verbs', 'Grammar', 2, 'french-grammar-basics.pdf'),
('French Greetings and Numbers', 'Useful words for beginners', 'Vocabulary', 2, 'french-greetings-numbers.pdf'),
('German Articles Basics', 'der, die, das explained', 'Grammar', 3, 'german-articles-basics.pdf'),
('German Practice Exercises', 'Verbs and everyday sentences', 'Worksheets', 3, 'german-practice-exercises.pdf'),
('Spanish Daily Words', 'Everyday words with examples', 'Vocabulary', 4, 'spanish-daily-words.pdf'),
('Spanish Verbs Summary', 'Ser, estar, and regular verbs', 'Study Notes', 4, 'spanish-verbs-summary.pdf'),
('Arabic Greetings', 'Greetings with transliteration', 'Vocabulary', 5, 'arabic-greetings.pdf'),
('Arabic Alphabet Notes', 'Reading and writing basics', 'Study Notes', 5, 'arabic-alphabet-notes.pdf');

-- ===== QUIZ QUESTIONS (filled by 3_quiz_questions.sql) =====
CREATE TABLE IF NOT EXISTS quiz_questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  language_id INT NOT NULL,
  level ENUM('Beginner','Intermediate','Advanced') NOT NULL,
  question VARCHAR(255) NOT NULL,
  option_1 VARCHAR(150) NOT NULL,
  option_2 VARCHAR(150) NOT NULL,
  option_3 VARCHAR(150) NOT NULL,
  option_4 VARCHAR(150) NOT NULL,
  correct_option TINYINT NOT NULL,   -- 0 to 3, same index as the BANK in quiz.js
  FOREIGN KEY (language_id) REFERENCES languages(id)
) DEFAULT CHARSET=utf8mb4;

-- ===== QUIZ RESULTS =====
CREATE TABLE IF NOT EXISTS quiz_results (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  language_id INT NOT NULL,
  level ENUM('Beginner','Intermediate','Advanced') NOT NULL,
  score TINYINT NOT NULL,
  total TINYINT NOT NULL DEFAULT 10,
  taken_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (language_id) REFERENCES languages(id)
) DEFAULT CHARSET=utf8mb4;

-- ===== CONVERSATIONS + MESSAGES (the chatbot part writes these, the dashboard reads them) =====
CREATE TABLE IF NOT EXISTS conversations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  language_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (language_id) REFERENCES languages(id)
) DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  conversation_id INT NOT NULL,
  sender ENUM('bot','me') NOT NULL,   -- same words the frontend uses
  text TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
) DEFAULT CHARSET=utf8mb4;
