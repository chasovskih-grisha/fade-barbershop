import tokens from '@fade/design-tokens/tokens.json';
import { Example, Section } from '../_components/Section';
import { MotionTiles } from '../_interactive/MotionTiles';

const DURATIONS = ['fast', 'normal', 'slow'] as const;
// tokens.motion.easing may be a string or an object - handle both
const easingValue = (tokens.motion.easing as { value?: string }).value;
const EASINGS = easingValue ? [easingValue] : ['standard'];
const durationLookup: Record<string, number> = {
  fast: tokens.motion.duration.fast ?? 100,
  normal: tokens.motion.duration.normal ?? 200,
  slow: tokens.motion.duration.slow ?? 300,
};

/** Рух: тривалості, easing і reduced motion. */
export function MotionSection() {
  return (
    <Section
      id="motion"
      title="Анімації та переходи"
      intro={`Рух стриманий: ${DURATIONS.map((key) => durationLookup[key] ?? 0).join(' / ')} мс, ${EASINGS[0]}. Ніяких анімацій на критичному шляху запису. prefers-reduced-motion зводить тривалість до 0.01 мс.`}
    >
      <MotionTiles />
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Example label="Easing">
          {EASINGS.map((key) => (
            <p key={key} className="text-body text-fg">
              ease-{key}
            </p>
          ))}
          <p className="mt-2 text-caption text-fg-muted">Без bounce, spring і довгих easing.</p>
        </Example>
        <Example label="Reduced motion">
          <p className="text-body text-fg-secondary">
            @media (prefers-reduced-motion: reduce) — глобальне правило: animation 0.01ms, transition
            0.01ms, scroll-behavior auto. Стан лишається зрозумілим без руху.
          </p>
        </Example>
      </div>
    </Section>
  );
}
