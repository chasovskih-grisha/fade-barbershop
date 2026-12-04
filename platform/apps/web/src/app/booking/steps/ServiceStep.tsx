'use client';

import { useState, useEffect } from 'react';
import { Card, Button } from '@fade/ui';
import { ServiceDto } from '../types';

interface Props {
  services: ServiceDto[];
  loading?: boolean;
  onBack: () => void;
  onSelect: (svc: ServiceDto) => void;
  error?: string;
  /** If true, saves selected service ID to sessionStorage for reload persistence (T-4750). */
  persist?: boolean;
}

/** ServiceStep — вибір послуги та переход до наступного кроку.
 * 
 * Clicking "Далі" calls onSelect(svc) which the parent flow uses
 * to advance the step. Optional sessionStorage persistence (T-4750) restores
 * the last selection on page reload.
 */

export default function ServiceStep({
  services,
  loading = false,
  error,
  onBack,
  onSelect,
  persist,
}: Props) {
  // Optional persistence (T-4750): restore last selection on reload.
  useEffect(() => {
    if (!persist) return;
    const saved = sessionStorage.getItem('fade-service-step');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.step === 'services') {
          const savedService = services.find((s) => s.id === data.selectedServiceId);
          if (savedService) onSelect(savedService);
        }
      } catch {}
    }
  }, [persist, services]);

  const [selected, setSelected] = useState('');

  if (loading) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true">
        <Card className="h-20" />
        <Card className="h-20" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="text-fg-secondary">Не вдалося завантажити послуги.</p>
        <Button>Спробувати ще раз</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Button variant="ghost" onClick={onBack}>
        ← Повернутись
      </Button>
      <h2 className="font-display text-h4 text-fg">Оберіть послугу</h2>
      {services.length === 0 && (
        <div className="flex flex-col items-start gap-2">
          <p className="text-fg-secondary">У цій локації послуг поки немає.</p>
          <Button variant="secondary" onClick={onBack}>
            Обрати іншу локацію
          </Button>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.map((svc) => {
          const isSelected = selected === svc.id;
          return (
            <div
              key={svc.id}
              role="button"
              aria-pressed={isSelected}
              tabIndex={0}
              onClick={() => setSelected(svc.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelected(svc.id);
                }
              }}
              className={isSelected
                ? "rounded-card border border-accent bg-accent min-h-11 p-4 font-medium text-accent-fg cursor-pointer"
                : "fade-card p-4 min-h-11"}
            >
              <h3 className="font-text text-h4 font-semibold text-fg">{svc.name}</h3>
              <p className="text-fg-secondary">{svc.duration} хв, {svc.price} ₴</p>
            </div>
          );
        })}
      </div>
      <Button
        disabled={!selected}
        onClick={() => {
          const svc = services.find((s) => s.id === selected);
          if (svc) {
            // Save to sessionStorage if persistence enabled
            if (persist) {
              try {
                sessionStorage.setItem('fade-service-step', JSON.stringify({ step: 'services', selectedServiceId: svc.id }));
              } catch {}
            }
            onSelect(svc);
          }
        }}
        className="w-full"
      >
        {selected ? 'Далі' : 'Оберіть послугу'}
      </Button>
    </div>
  );
}