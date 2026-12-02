-- Відкат T-4432: позначки доставки й прочитання не мають інших читачів,
-- тому досить зняти індекс і обидві колонки.
DROP INDEX "ChatMessage_conversationId_readAt_idx";
ALTER TABLE "ChatMessage" DROP COLUMN "readAt";
ALTER TABLE "ChatMessage" DROP COLUMN "deliveredAt";
