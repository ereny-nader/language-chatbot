<?php
// ===== SETTINGS =====
const DB_HOST = "localhost";
const DB_NAME = "linguachat";   // the database you create in phpMyAdmin
const DB_USER = "root";         // XAMPP default
const DB_PASS = "";             // XAMPP default is empty
const DEV_MODE = true;          // true = no login needed. Set to false when the real login is ready.

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

// Fake users used only in DEV_MODE
const DEV_USERS = [
  "student" => ["id" => 1, "name" => "Sara Ahmed", "role" => "student"],
  "tutor"   => ["id" => 2, "name" => "Omar Hassan", "role" => "tutor"],
  "admin"   => ["id" => 3, "name" => "Admin User", "role" => "admin"]
];
