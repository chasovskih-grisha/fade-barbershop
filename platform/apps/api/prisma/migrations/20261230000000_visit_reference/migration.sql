-- Референс і коментар у проєкції візиту (T-043): історія crm несе снепшот
-- події scheduling.appointment.reference_changed, а не читає scheduling
-- напряму (ADR 0002). Колонки nullable — наявні рядки валідні, backfill не
-- потрібен: наступна зміна референсу перепише снепшот.
ALTER TABLE "Visit" ADD COLUMN "referenceId" TEXT;
ALTER TABLE "Visit" ADD COLUMN "comment" TEXT;
