# LinguaChat backend (student part)

PHP + MySQL (XAMPP). Same style as auth.js: plain functions (no classes), 2-space indentation, SETTINGS block, banner comments, DEV_MODE with dev users.

## Where it goes
Put this `backend` folder inside your project, next to the `language chatbot` folder:

    language-learning-chatbot/
    ├── language chatbot/   (frontend)
    └── backend/            (this folder)

## Run order
1. Copy the 12 PDF files into `uploads/pdfs/` (names must match the `file_name` column, e.g. english-grammar-basics.pdf).
2. Start Apache and MySQL in XAMPP.
3. DATABASE (last): open http://localhost/phpmyadmin -> SQL tab. Open each file in VS Code, copy it, paste it, click Go, in this order:
   - database/1_demo_users.sql   (only if you do not have a users table yet)
   - database/2_schema.sql
   - database/3_quiz_questions.sql   (60 questions, generated from the BANK in quiz.js)
4. Check config/settings.php: DB_NAME must match the database name (default: linguachat).
5. Test: http://localhost/linguachat/backend/api/languages  (should show 5 languages as JSON)

## Routes
Languages: GET /api/languages, GET /api/student/languages, PUT /api/student/languages/{code}, PUT /api/student/current-language
Quiz:      GET /api/quiz/questions?lang=&level=, POST /api/quiz/submit, GET /api/quiz/results
Documents: GET /api/documents?lang=&cat=, GET /api/documents/{id}/download[?mode=download]
Dashboard: GET /api/student/dashboard, GET /api/student/conversations/{id}

## Login (auth part)
After a good login, the auth code must save the user in the session:
    session_start();
    $_SESSION["user"] = ["id" => 5, "name" => "Sara", "role" => "student"];
Then set DEV_MODE to false in config/settings.php.
The conversations/messages tables are written by the chatbot part; the dashboard only reads them.
