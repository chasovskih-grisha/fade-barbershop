'use client';

// Екран 1б флоу запису (T-4521c, booking-flow.md §Екран 1б): режим «батько + син».
// З'являється лише для пакетної послуги; без вибору «Далі» неактивне (PARTY-002).

import { useState } from 'react';
import { Button } from '@fade/ui';
import type { ModeCard, PartyMode } from '../party-flow';

function ModeOption({
  card,
  selected,
  onPick,
}: {
  card: ModeCard;
  selected: boolean;
  onPick: (id: PartyMode) => void;
}) {
  const tone = selected
    ? 'border-accent bg-accent text-accent-fg'
    : 'border-line bg-surface-raised text-fg hover:bg-interactive';
  const muted = selected ? 'text-accent-fg opacity-80' : 'text-fg-secondary';
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={card.disabled}
      data-testid={`party-mode-${card.id}`}
      onClick={() => onPick(card.id)}
      className={`flex flex-col items-start gap-1 rounded-card border p-4 text-left transition-colors ${tone} ${
        card.disabled ? 'cursor-not-allowed opacity-60' : ''
      }`}
    >
      <span className="font-semibold">{card.title}</span>
      <span className={`text-body-s ${muted}`}>{card.subtitle}</span>
      <span className="text-body-s">{card.text}</span>
      {card.warning ? (
        <span role="note" className={`text-body-s font-medium ${selected ? '' : 'text-fg'}`}>
          ⚑ {card.warning}
        </span>
      ) : null}
      {card.reason ? <span className={`text-body-s ${muted}`}>{card.reason}</span> : null}
    </button>
  );
}

export default function PartyModeStep({
  cards,
  onBack,
  onNext,
}: {
  cards: ModeCard[];
  onBack: () => void;
  onNext: (mode: PartyMode) => void;
}) {
  const [selected, setSelected] = useState<PartyMode | null>(null);
  const chosen = cards.find((card) => card.id === selected);
  const blocked = chosen?.disabled ?? false;

  return (
    <section className="flex flex-col gap-5" data-testid="party-mode-step">
      <Button variant="ghost" onClick={onBack} className="self-start">
        ← Повернутись до послуг
      </Button>
      <header className="flex flex-col gap-1">
        <h2 className="font-display text-h4 text-fg">Режим виконання</h2>
        <p className="text-body-s text-fg-secondary">
          Ціна пакета локації однакова в обох режимах.
        </p>
      </header>
      <div className="flex flex-col gap-3">
        {cards.map((card) => (
          <ModeOption
            key={card.id}
            card={card}
            selected={selected === card.id}
            onPick={setSelected}
          />
        ))}
      </div>
      <Button
        className="w-full sm:w-auto sm:self-end"
        disabled={selected === null || blocked}
        onClick={() => selected && onNext(selected)}
      >
        Далі
      </Button>
    </section>
  );
}
