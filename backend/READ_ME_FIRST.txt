HOW TO INSTALL (2 minutes)

1. Copy the two folders "backend" and "language chatbot" into  C:\xampp\htdocs\
   When Windows asks, choose "Replace the files in the destination".
   (Do the same in your GitHub project folder so you can commit them.)

2. Open  C:\xampp\htdocs\backend\config\ai.php  and paste your FREE Groq key:
       const AI_API_KEY = "gsk_...";
   Get the key at  https://console.groq.com/keys  ->  Create API Key.

3. Add this line to your .gitignore so the key is never uploaded:
       language chatbot/backend/config/ai.php   (or  backend/config/ai.php  depending on your repo layout)

4. Open the Quiz page, press Ctrl + F5, pick a language and level,
   click "Generate a new quiz with AI".

Files included:
  backend/config/ai.php            (settings + your key)   <- do NOT upload to GitHub
  backend/config/ai.example.php    (safe template for GitHub)
  backend/models/AiQuiz.php        (Groq call, saves AI quizzes)
  backend/controllers/AiQuizController.php
  backend/controllers/QuizController.php   (also grades AI quizzes)
  backend/routes/api.php           (adds POST /api/quiz/generate)
  language chatbot/js/quiz.js      (AI button + visible question text)
  language chatbot/js/language.js  (saves to database + chatbot sync)
  language chatbot/student/quiz.html
  language chatbot/student/language.html   (fixes the garbled Français/Español)
