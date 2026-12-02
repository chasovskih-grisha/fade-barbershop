import { AssignSkills, type BarberSkillsRepository } from './assign-skills.use-case';
import { DEFAULT_SKILL_TAXONOMY, UnknownSkillError } from '../domain/skill-taxonomy';
import type { BarberSkillRecord } from '../domain/skill.entity';

class InMemoryBarberSkills implements BarberSkillsRepository {
  readonly store = new Map<string, BarberSkillRecord[]>();

  async findByBarber(barberId: string): Promise<readonly BarberSkillRecord[]> {
    return [...(this.store.get(barberId) ?? [])];
  }

  async save(barberId: string, records: readonly BarberSkillRecord[]): Promise<void> {
    this.store.set(barberId, [...records]);
  }
}

function makeUseCase(now = new Date('2026-12-02T09:00:00.000Z')) {
  const skills = new InMemoryBarberSkills();
  const useCase = new AssignSkills({
    taxonomy: { list: async () => DEFAULT_SKILL_TAXONOMY },
    skills,
    clock: { now: () => now },
  });
  return { useCase, skills };
}

describe('AssignSkills', () => {
  it('refuses a skill that is not in the taxonomy and saves nothing', async () => {
    const { useCase, skills } = makeUseCase();

    await expect(useCase.assign('barber-1', { skillKey: 'teleporting' })).rejects.toThrow(
      UnknownSkillError
    );
    expect(skills.store.size).toBe(0);
  });

  it('marks a certificate past its expiry day as expired', async () => {
    const { useCase } = makeUseCase(new Date('2026-12-02T09:00:00.000Z'));

    const views = await useCase.assign('barber-1', {
      skillKey: 'colour',
      certification: {
        issuer: 'FADE Academy',
        issuedOn: '2025-01-10',
        expiresOn: '2026-12-01',
        selfReported: false,
      },
    });

    expect(views).toEqual([{ skillKey: 'colour', active: true, certificationState: 'expired' }]);
  });

  it('keeps the expired certificate visible instead of hiding the skill', async () => {
    const { useCase } = makeUseCase(new Date('2026-12-02T09:00:00.000Z'));

    await useCase.assign('barber-1', {
      skillKey: 'fades',
      certification: {
        issuer: 'FADE Academy',
        issuedOn: '2025-01-10',
        expiresOn: '2026-12-01',
        selfReported: false,
      },
    });

    const [skill] = await useCase.list('barber-1');
    expect(skill).toEqual({ skillKey: 'fades', active: true, certificationState: 'expired' });
  });

  it('revoke keeps the record as history and deactivates the skill', async () => {
    const { useCase, skills } = makeUseCase();

    await useCase.assign('barber-1', { skillKey: 'fades' });
    const views = await useCase.revoke('barber-1', 'fades');

    expect(views).toEqual([{ skillKey: 'fades', active: false, certificationState: 'unverified' }]);
    expect(skills.store.get('barber-1')).toHaveLength(1);
    expect(skills.store.get('barber-1')?.[0].revokedAt).toBe('2026-12-02T09:00:00.000Z');
  });

  it('assigning the same active skill twice keeps a single record', async () => {
    const { useCase, skills } = makeUseCase();

    await useCase.assign('barber-1', { skillKey: 'fades' });
    await useCase.assign('barber-1', { skillKey: 'fades' });

    expect(skills.store.get('barber-1')).toHaveLength(1);
  });

  it('re-assigning after revoke adds a new record and preserves the old one', async () => {
    const { useCase, skills } = makeUseCase();

    await useCase.assign('barber-1', { skillKey: 'fades' });
    await useCase.revoke('barber-1', 'fades');
    const views = await useCase.assign('barber-1', { skillKey: 'fades' });

    expect(views).toEqual([
      { skillKey: 'fades', active: false, certificationState: 'unverified' },
      { skillKey: 'fades', active: true, certificationState: 'unverified' },
    ]);
    expect(skills.store.get('barber-1')).toHaveLength(2);
  });
});
