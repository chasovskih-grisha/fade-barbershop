export interface CertificationRecord {
  issuer: string;
  /** ISO date (YYYY-MM-DD). */
  issuedOn: string;
  /** ISO date (YYYY-MM-DD); omitted when the certificate does not expire. */
  expiresOn?: string;
  /** True until the shop verifies the document; unverified records are labelled. */
  selfReported: boolean;
}

export interface BarberSkillRecord {
  skillKey: string;
  assignedAt: string;
  revokedAt?: string;
  certification?: CertificationRecord;
}

export type CertificationState = 'valid' | 'expired' | 'unverified';

/** A certificate is trusted through the end of its expiry day, never past it. */
export function certificationState(record: BarberSkillRecord, at: Date): CertificationState {
  const certification = record.certification;
  if (!certification) return 'unverified';
  if (!certification.expiresOn) return 'valid';
  const expiresAt = Date.parse(`${certification.expiresOn}T23:59:59.999Z`);
  if (Number.isNaN(expiresAt)) return 'expired';
  return expiresAt < at.getTime() ? 'expired' : 'valid';
}

export function isActive(record: BarberSkillRecord): boolean {
  return record.revokedAt === undefined;
}
