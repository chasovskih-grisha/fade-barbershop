export interface SkillDefinition {
  key: string;
  label: string;
}

/** Reference taxonomy; admins extend it through the controlled "add new skill" path. */
export const DEFAULT_SKILL_TAXONOMY: readonly SkillDefinition[] = [
  { key: 'fades', label: 'Fades' },
  { key: 'textured-hair', label: 'Textured hair' },
  { key: 'colour', label: 'Colour' },
  { key: 'straight-razor', label: 'Straight razor' },
  { key: 'beard-sculpting', label: 'Beard sculpting' },
  { key: 'kids-cuts', label: "Kids' cuts" },
];

export class UnknownSkillError extends Error {
  constructor(readonly skillKey: string) {
    super(`Unknown skill: ${skillKey}`);
    this.name = 'UnknownSkillError';
  }
}

export function assertKnownSkill(taxonomy: readonly SkillDefinition[], skillKey: string): void {
  if (!taxonomy.some((skill) => skill.key === skillKey)) throw new UnknownSkillError(skillKey);
}
