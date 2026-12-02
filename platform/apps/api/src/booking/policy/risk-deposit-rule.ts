// T-4623: правило обовʼязкового депозиту для записів із високим ризиком.
// Окремий файл, бо policy-rules вже вичерпав ліміт рядків гейтом max-lines.
import type { BookingRiskAssessment } from '../domain/booking-risk-score';
import type { BookingBlock } from './policy-rules';

export function checkRiskDeposit(
  risk: BookingRiskAssessment | undefined,
  depositConfirmed: boolean
): BookingBlock | null {
  if (!risk?.requiresDepositHold || depositConfirmed) return null;
  return {
    code: 'risk_deposit_required',
    message: `Високий ризик запису — потрібна передоплата ${risk.depositPercent}%`,
  };
}
