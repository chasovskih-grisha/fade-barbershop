'use client';

import { Link } from '@/routing';
import { Button } from '@fade/ui';
import { MATRIX_HREF } from '../party-flow';
import type { PairCandidate, PairProblem } from '../party-flow';

/** Обрана пара — та сама кістяна плитка, що в обраного слота й обраної картки барбера. */
const tone = (on: boolean) =>
  on ? 'border-accent bg-accent text-accent-fg font-medium' : 'border-line bg-surface-sunken';
const label = (on: boolean) => `font-semibold ${on ? 'text-accent-fg' : 'text-fg'}`;
const PROBLEM_TEXT: Record<PairProblem, string> = {
  'choose-two': 'Оберіть рівно двох різних барберів.',
  'same-barber': 'Той самий барбер на обидві ноги не підходить — оберіть другого.',
  'not-in-matrix': 'Один із барберів не виконує цю послугу — оберіть іншого.',
};

interface CandidateOptionProps {
  candidate: PairCandidate;
  selected: boolean;
  onToggle: (id: string) => void;
}

function CandidateOption({ candidate, selected, onToggle }: CandidateOptionProps) {
  return (
    <div
      className={`rounded-card border p-4 ${tone(selected)} ${candidate.eligible ? '' : 'opacity-60'}`}
    >
      <button
        type="button"
        aria-pressed={selected}
        disabled={!candidate.eligible}
        data-testid={`party-pair-${candidate.id}`}
        onClick={() => onToggle(candidate.id)}
        className="flex w-full flex-col items-start gap-1 text-left disabled:cursor-not-allowed"
      >
        <span className={label(selected)}>{candidate.name}</span>
      </button>
      {candidate.reason ? (
        <p className="mt-1 text-body-s text-fg-secondary">
          {candidate.reason}{' '}
          <Link href={MATRIX_HREF} className="underline">
            матриця барберів
          </Link>
        </p>
      ) : null}
    </div>
  );
}

export default function BarberPairStep({
  candidates,
  selected,
  problem,
  onToggle,
  onAny,
  onBack,
  onNext,
}: {
  candidates: PairCandidate[];
  selected: string[];
  problem: PairProblem | null;
  onToggle: (id: string) => void;
  onAny: () => void;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <section className="flex flex-col gap-5" data-testid="party-pair-step">
      <Button variant="ghost" onClick={onBack} className="self-start">
        ← Повернутись до режиму
      </Button>
      <header className="flex flex-col gap-1">
        <h2 className="font-display text-h4 text-fg">Два барбери</h2>
        <p className="text-body-s text-fg-secondary">
          Оберіть пару майстрів або довіртеся вільним кріслам.
        </p>
      </header>
      <button
        type="button"
        aria-pressed={selected.length === 0}
        data-testid="party-pair-any"
        onClick={onAny}
        className={`flex flex-col items-start gap-1 rounded-card border p-4 text-left ${tone(
          selected.length === 0
        )}`}
      >
        <span className={label(selected.length === 0)}>Будь-які два вільні</span>
        <span className="text-body-s text-fg-secondary">
          Перші два вільні крісла на обраний час
        </span>
      </button>
      {candidates.map((candidate) => (
        <CandidateOption
          key={candidate.id}
          candidate={candidate}
          selected={selected.includes(candidate.id)}
          onToggle={onToggle}
        />
      ))}
      {problem && selected.length > 0 ? (
        <p role="alert" className="text-body-s text-fg">
          {PROBLEM_TEXT[problem]}
        </p>
      ) : null}
      <Button
        className="w-full sm:w-auto sm:self-end"
        disabled={problem !== null}
        onClick={onNext}
      >
        Далі
      </Button>
    </section>
  );
}
