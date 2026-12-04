import { Button } from '@fade/ui';
import PromoCodeField from './PromoCodeField';

interface Props {
  comment: string;
  setComment: (c: string) => void;
  onBack: () => void;
  onConfirm: () => void;
  /** Промокод (DSC-WEB-01…03, T-090c); недійсний код не блокує запис. */
  promoCode?: string;
  setPromoCode?: (code: string) => void;
  serviceId?: string;
  submitting?: boolean;
  /** Вибрані факти візиту — зі стану флоу, не з DOM (T-4736b). */
  locationName?: string | undefined;
  serviceName?: string | undefined;
  durationMinutes?: number | undefined;
  /** Каталожна ціна послуги, як на картці (без копійок, `N ₴`). */
  price?: number | undefined;
  barberName?: string | undefined;
  /** Обраний слот, `HH:mm–HH:mm`. */
  time?: string | undefined;
}

/** Екран 4 (booking-flow.md): коментар ≤500 символів (REF-WEB-02) — plain
 * text з лічильником; необов'язковий. T-4736b: перед підтвердженням клієнт
 * бачить обраний візит і каталожну ціну; розбивка знижок і депозит — T-090/T-091,
 * тож поки під фактами один рядок «Оплата на місці». */
export default function CommentStep({
  comment,
  setComment,
  onBack,
  onConfirm,
  promoCode = '',
  setPromoCode,
  serviceId,
  submitting = false,
  locationName,
  serviceName,
  durationMinutes,
  price,
  barberName,
  time,
}: Props) {
  return (
    <section className="flex flex-col gap-5">
      <Button variant="ghost" onClick={onBack} className="self-start">
        ← Повернутись
      </Button>
      <header className="flex flex-col gap-1">
        <h2 className="font-display text-h4 text-fg">Підтвердьте запис</h2>
        <p className="text-body-s text-fg-secondary">
          Перевірте деталі візиту — коментар до зачіски необов’язковий.
        </p>
      </header>

      <dl
        aria-label="Ваш візит"
        className="flex flex-col gap-2 rounded-card border border-line bg-surface-raised p-5 text-sm"
      >
        <FactRow label="Локація" value={locationName} />
        <FactRow
          label="Послуга"
          value={
            serviceName
              ? durationMinutes
                ? `${serviceName} · ${durationMinutes} хв`
                : serviceName
              : undefined
          }
        />
        <FactRow label="Ціна" value={price !== undefined ? `${price} ₴` : undefined} />
        <FactRow label="Майстер" value={barberName} />
        <FactRow label="Час" value={time} />
        <p className="pt-2 text-fg-secondary">Оплата на місці</p>
      </dl>

      {/* Підпис і лічильник зв'язані з полем (T-053av): placeholder — не ім'я. */}
      <div className="flex flex-col gap-2">
        <label htmlFor="booking-comment" className="text-body font-medium text-fg">
          Коментар до зачіски (необов’язково)
        </label>
        <textarea
          id="booking-comment"
          aria-describedby="booking-comment-counter"
          className="min-h-32 w-full resize-none rounded-card border border-line bg-surface-raised p-3 text-body text-fg placeholder:text-fg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
          maxLength={500}
          placeholder="Коментар до зачіски…"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <p id="booking-comment-counter" className="text-right text-sm text-fg-secondary">
          {`${comment.length}/500`}
        </p>
      </div>
      <PromoCodeField
        value={promoCode}
        onChange={setPromoCode ?? (() => undefined)}
        {...(serviceId ? { serviceId } : {})}
      />
      <Button className="w-full sm:w-auto sm:self-end" loading={submitting} onClick={onConfirm}>
        Підтвердити запис
      </Button>
    </section>
  );
}

function FactRow({ label, value }: { label: string; value?: string | undefined }) {
  if (!value) return null;
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-fg-secondary">{label}</dt>
      <dd className="text-right font-medium text-fg">{value}</dd>
    </div>
  );
}
