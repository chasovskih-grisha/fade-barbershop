-- Відкат T-081: чат візиту живе лише в цих двох таблицях, FK веде з
-- ChatMessage на ChatConversation, тому дочірню таблицю видаляємо першою.
DROP TABLE "ChatMessage";
DROP TABLE "ChatConversation";
