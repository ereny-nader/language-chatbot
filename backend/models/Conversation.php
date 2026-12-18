<?php
// ===== CONVERSATION MODEL (read only, the chatbot part writes the data) =====
// List of conversations of one student (no messages).
function getConversations($userId) {
  $sql = "SELECT c.id, l.code AS lang, c.title, DATE(c.created_at) AS date
          FROM conversations c
          JOIN languages l ON l.id = c.language_id
          WHERE c.user_id = ?
          ORDER BY c.created_at DESC";
  $stmt = db()->prepare($sql);
  $stmt->execute([$userId]);
  return $stmt->fetchAll();
}

// One conversation with its messages. Returns false if it is not this student's.
function getConversationWithMessages($id, $userId) {
  $sql = "SELECT c.id, l.code AS lang, c.title, DATE(c.created_at) AS date
          FROM conversations c
          JOIN languages l ON l.id = c.language_id
          WHERE c.id = ? AND c.user_id = ?";
  $stmt = db()->prepare($sql);
  $stmt->execute([$id, $userId]);
  $conversation = $stmt->fetch();

  if (!$conversation) return false;

  $stmt = db()->prepare("SELECT sender AS `from`, text FROM messages WHERE conversation_id = ? ORDER BY id");
  $stmt->execute([$id]);
  $conversation["messages"] = $stmt->fetchAll();

  return $conversation;
}
