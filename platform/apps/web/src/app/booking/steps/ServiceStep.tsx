import { useState, useEffect, type KeyboardEvent } from 'react';
import { Card, Button, Skeleton } from '@fade/ui';
import { ServiceDto } from '../types';

// Обрана картка повторює кістяну плитку SlotPicker; класи скопійовані, не імпортовані.
const SELECTED_CARD =
  'rounded-card border border-accent bg-accent min-h-11 p-4 font-medium text-accent-fg cursor-pointer transition-colors hover:bg-fg-secondary active:bg-fg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue';

interface Props {
  services: ServiceDto[];
  loading?: boolean;
  onBack: () => void;
  onSelect: (svc: ServiceDto) => void;
  error?: string;
  optimisticSetStep?: (nextStep: number) => () => void;
  retryServices?: () => void;
}

export default function ServiceStep({ services, loading = false, error, onBack, onSelect, retryServices, optimisticSetStep, setStep }: Props) {
  // Form state persistence (T-4750)
  const restoreSavedService = () => {
    const saved = sessionStorage.getItem('fade-service-step');
    if (saved && saved.step === 'services') {
      const data = JSON.parse(saved);
      const savedService = services.find((s) => s.id === data.selectedServiceId);
      if (savedService) onSelect(savedService);
    }
  };
  useEffect(() => {
    restoreSavedService();
    const cleanup = () => sessionStorage.removeItem('fade-service-step');
    return cleanup;
  }, []);

  const onSelectHandler = (service: Service) => {
    sessionStorage.setItem('fade-service-step', JSON.stringify({ step: 'services', selectedServiceId: service.id }));
    onSelect(service);
  };
  const [selected, setSelected] = useState('');
  if (loading) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="text-fg-secondary">Не вдалося завантажити послуги.</p>
        <Button onClick={retryServices}>Спробувати ще раз</Button>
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
          const content = (
            <>
              <h3 className="font-text text-h4 font-semibold text-fg">{svc.name}</h3>
              <p className="text-fg-secondary">
                {svc.duration} хв, {svc.price} ₴
              </p>
            </>
          );
          const choiceProps = {
            role: 'button' as const,
            tabIndex: 0,
            'aria-pressed': isSelected,
            onClick: () => setSelected(svc.id),
            onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelected(svc.id);
              }
            },
          };
          return isSelected ? (
            <div key={svc.id} {...choiceProps} className="rounded-card border border-accent bg-accent min-h-11 p-4 font-medium text-accent-fg cursor-pointer transition-colors hover:bg-fg-secondary active:bg-fg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue">
              {content}
            </div>
          ) : (
            <Card key={svc.id} interactive={true} {...choiceProps} className="fade-card p-4 min-h-11">
              {content}
            </Card>
          );
        })}
      </div>
      <Button
        disabled={!selected}
        onClick={() => {
          const svc = services.find((s) => s.id === selected);
          if (svc) {
            onSelect(svc);
          }
        }}
        className="w-full"
      >
        Далі
      </Button>
    </div>
  );
}
