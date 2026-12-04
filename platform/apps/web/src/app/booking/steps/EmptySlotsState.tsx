import { Button } from '@fade/ui';

interface WaitlistInfo {
  entryId?: string;
  queuePosition?: number;
  estimatedWaitMinutes?: number;
}

interface EmptySlotsStateProps {
  waitlist?: WaitlistInfo | undefined;
  onJoinWaitlist?: (() => void) | undefined;
  onCancelWaitlist?: (() => void) | undefined;
  onBack: () => void;
}

export function EmptySlotsState({
  waitlist,
  onJoinWaitlist,
  onCancelWaitlist,
  onBack,
}: EmptySlotsStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-line bg-surface-raised p-6 text-center">
      <span
        aria-hidden="true"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-sunken text-h4 text-fg-secondary"
      >
        ∅
      </span>
      <p className="font-display text-bodyLg text-fg">На цю дату слотів немає</p>
      <p className="text-sm text-fg-secondary">Спробуйте іншу дату або іншого барбера.</p>
      {waitlist?.entryId && (
        <div className="my-1 flex w-full max-w-xs flex-col items-center gap-1 rounded-card border border-line bg-surface-sunken p-4">
          <p className="text-sm text-fg-secondary">Ви в черзі очікування</p>
          <p className="font-display text-h5 text-fg">{waitlist.queuePosition ?? ''}-й місце</p>
          <p className="text-sm text-fg-secondary">
            Очікувано {waitlist.estimatedWaitMinutes ?? ''} хв
          </p>
          <Button variant="secondary" onClick={onCancelWaitlist} className="mt-2">
            Скасувати запис
          </Button>
        </div>
      )}
      {!waitlist?.entryId && onJoinWaitlist && (
        <Button variant="primary" onClick={onJoinWaitlist}>
          Приєднатися до черги очікування
        </Button>
      )}
      <Button variant="secondary" onClick={onBack}>
        Обрати іншого барбера
      </Button>
    </div>
  );
}
