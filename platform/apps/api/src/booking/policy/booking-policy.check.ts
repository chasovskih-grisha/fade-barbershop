// Передполітна перевірка онлайн-запису (T-4542, T-4623): побудова входу й
// відповіді винесена з контролера, щоб методи лишались під гейтами
// complexity/max-lines. Чиста функція — evaluate лишається єдиним джерелом
// правил, тут лише мапінг HTTP-тіла на вхід use case.
import type {
  EvaluateOnlineBooking,
  EvaluateResult,
  BookingAction,
} from './evaluate-online-booking';
import type { OnlineBookingPolicy } from './online-booking-policy';
import type { BookingRiskAssessment, BookingRiskSignals } from '../domain/booking-risk-score';

export interface EvaluateBody {
  locationId?: string;
  action?: BookingAction;
  start?: string;
  barberId?: string;
  clientId?: string;
  /** T-4623: сигнали пристрою/гео/швидкості для оцінки ризику(create). */
  riskSignals?: BookingRiskSignals;
  /** T-4623: депозит уже підтверджено шлюзом — високий ризик не блокує запис. */
  depositConfirmed?: boolean;
}

export interface CheckResponse {
  allowed: boolean;
  policy: OnlineBookingPolicy;
  blocks: { code: string; message: string }[];
  risk?: BookingRiskAssessment;
}

interface EvaluateCheckArgs {
  evaluate: EvaluateOnlineBooking;
  body: EvaluateBody;
  locationId: string;
  start: Date;
}

export function evaluateCheck({
  evaluate,
  body,
  locationId,
  start,
}: EvaluateCheckArgs): Promise<EvaluateResult> {
  return evaluate.execute({
    locationId,
    action: body.action ?? 'create',
    start,
    ...(body.clientId ? { clientId: body.clientId } : {}),
    ...(body.barberId ? { barberId: body.barberId } : {}),
    ...(body.riskSignals ? { riskSignals: body.riskSignals } : {}),
    ...(body.depositConfirmed ? { depositConfirmed: true } : {}),
  });
}

export function toCheckResponse(result: EvaluateResult): CheckResponse {
  return {
    allowed: result.allowed,
    policy: result.policy,
    blocks: result.blocks,
    ...(result.risk ? { risk: result.risk } : {}),
  };
}
