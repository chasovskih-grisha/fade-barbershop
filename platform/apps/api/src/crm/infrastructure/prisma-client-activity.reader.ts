// Prisma-адаптер блоку «Остання активність» (T-4425): три точкові читання
// read-моделей за ключами клієнта, без сканування outbox і без join на картку.
import { PrismaService } from '../../shared/prisma/prisma.service';
import type { ClientActivityReader } from '../application/client-activity.query';
import type { ActivityFact, ActivityKind } from '../domain/client-activity';

const VISIT_KIND: Record<string, ActivityKind | undefined> = {
  completed: 'visit',
  cancelled: 'cancellation',
  no_show: 'no_show',
};

const BOOKING_KIND: Record<string, ActivityKind | undefined> = {
  cancelled: 'cancellation',
  no_show: 'no_show',
};

interface VisitRow {
  status: string;
  occurredAt: Date;
}

interface BookingRow {
  status: string | null;
  start: Date;
  source: string;
  cancelReason: string | null;
}

function visitFacts(visit: VisitRow): ActivityFact[] {
  const kind = VISIT_KIND[visit.status];
  return kind ? [{ kind, at: visit.occurredAt }] : [];
}

function bookingFacts(booking: BookingRow): ActivityFact[] {
  const kind = BOOKING_KIND[booking.status ?? ''] ?? 'booking';
  return [{ kind, at: booking.start, source: booking.source, reason: booking.cancelReason }];
}

export class PrismaClientActivityReader implements ClientActivityReader {
  constructor(private readonly prisma: PrismaService) {}

  async load(clientIds: string[]): Promise<ActivityFact[]> {
    const where = { clientId: { in: clientIds } };
    const [visits, bookings, chat] = await Promise.all([
      this.prisma.visit.findMany({ where, select: { status: true, occurredAt: true } }),
      this.prisma.booking.findMany({
        where,
        select: { status: true, start: true, source: true, cancelReason: true },
      }),
      this.prisma.chatConversation.findFirst({
        where,
        orderBy: { lastMessageAt: 'desc' },
        select: { lastMessageAt: true },
      }),
    ]);
    return [
      ...visits.flatMap(visitFacts),
      ...bookings.flatMap(bookingFacts),
      ...(chat?.lastMessageAt ? [{ kind: 'message' as const, at: chat.lastMessageAt }] : []),
    ];
  }
}
