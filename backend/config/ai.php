<?php
// ===== AI SETTINGS =====
// 1) Copy this file and name the copy:  ai.php   (same folder)
// 2) Paste your API key below.
// 3) NEVER upload ai.php to GitHub (it is a secret). Add this line to .gitignore:
//        language chatbot/backend/config/ai.php
//
// Groq has a free tier. Get a free key at https://console.groq.com/keys  ->  "Create API Key"
const AI_PROVIDER = "groq";                           // "groq", "gemini" or "anthropic"
const AI_API_KEY = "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";         // Groq keys start with gsk_
const AI_MODEL = "llama-3.3-70b-versatile";           // if you get "model not available", pick a current one from console.groq.com/docs/models
const AI_VERIFY_SSL = true;                           // set to false ONLY if XAMPP shows an "SSL certificate" error
const AI_MAX_QUIZZES_PER_HOUR = 10;                   // keeps you inside the free limits
