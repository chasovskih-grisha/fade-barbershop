import {
  certificationState,
  isActive,
  type BarberSkillRecord,
  type CertificationRecord,
  type CertificationState,
} from '../domain/skill.entity';
import { assertKnownSkill, type SkillDefinition } from '../domain/skill-taxonomy';

export interface SkillTaxonomyReader {
  list(): Promise<readonly SkillDefinition[]>;
}

export interface BarberSkillsRepository {
  findByBarber(barberId: string): Promise<readonly BarberSkillRecord[]>;
  save(barberId: string, records: readonly BarberSkillRecord[]): Promise<void>;
}

export interface Clock {
  now(): Date;
}

export interface AssignSkillInput {
  skillKey: string;
  certification?: CertificationRecord;
}

export interface SkillView {
  skillKey: string;
  active: boolean;
  certificationState: CertificationState;
}

export interface AssignSkillsDeps {
  taxonomy: SkillTaxonomyReader;
  skills: BarberSkillsRepository;
  clock: Clock;
}

export class AssignSkills {
  constructor(private readonly deps: AssignSkillsDeps) {}

  async assign(barberId: string, input: AssignSkillInput): Promise<SkillView[]> {
    assertKnownSkill(await this.deps.taxonomy.list(), input.skillKey);
    const records = [...(await this.deps.skills.findByBarber(barberId))];
    const alreadyActive = records.some(
      (record) => record.skillKey === input.skillKey && isActive(record)
    );
    if (alreadyActive) return this.views(records);

    records.push({
      skillKey: input.skillKey,
      assignedAt: this.deps.clock.now().toISOString(),
      ...(input.certification ? { certification: input.certification } : {}),
    });
    await this.deps.skills.save(barberId, records);
    return this.views(records);
  }

  async revoke(barberId: string, skillKey: string): Promise<SkillView[]> {
    const revokedAt = this.deps.clock.now().toISOString();
    const records = (await this.deps.skills.findByBarber(barberId)).map((record) =>
      record.skillKey === skillKey && isActive(record) ? { ...record, revokedAt } : record
    );
    await this.deps.skills.save(barberId, records);
    return this.views(records);
  }

  async list(barberId: string): Promise<SkillView[]> {
    return this.views(await this.deps.skills.findByBarber(barberId));
  }

  private views(records: readonly BarberSkillRecord[]): SkillView[] {
    const at = this.deps.clock.now();
    return records.map((record) => ({
      skillKey: record.skillKey,
      active: isActive(record),
      certificationState: certificationState(record, at),
    }));
  }
}
