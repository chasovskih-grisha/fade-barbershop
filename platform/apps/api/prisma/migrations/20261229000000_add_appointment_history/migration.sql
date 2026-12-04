-- T-4534: журнал переходів статусу візиту. Проєкція outbox, без backfill.
CREATE TABLE "AppointmentHistory" (
    "id" UUID NOT NULL,
    "appointmentId" UUID NOT NULL,
    "fromStatus" TEXT,
    "toStatus" TEXT NOT NULL,
    "actorId" TEXT,
    "actorRole" TEXT,
    "reason" TEXT,
    "occurredAt" TIMESTAMPTZ NOT NULL,
    "sourceEventId" TEXT NOT NULL,

    CONSTRAINT "AppointmentHistory_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AppointmentHistory_sourceEventId_key" ON "AppointmentHistory"("sourceEventId");
CREATE UNIQUE INDEX "AppointmentHistory_appointmentId_sourceEventId_key" ON "AppointmentHistory"("appointmentId", "sourceEventId");
CREATE INDEX "AppointmentHistory_appointmentId_occurredAt_idx" ON "AppointmentHistory"("appointmentId", "occurredAt");
