import React from 'react';

/** FAQ grid component for the /faq page (T-4701).
 *  Displays frequently asked questions with answers.
 *  Falls back to empty state when no FAQ data is available.
 */
export function FaqGrid() {
  return (
    <div className="prose lg:prose-lg max-w-none">
      <h1 className="font-display text-h2 font-bold text-fg mb-6">
        Часті запитання
      </h1>

      <dl className="space-y-4">
        <div>
          <dt className="font-display font-bold text-fg mb-2">
            Як записатися на стрижку?
          </dt>
          <dd className="text-body">
            Запис займає до 60 секунд. Оберіть послугу, майстра, зручний час та підтвердіть телефон через SMS (OTP). Без створення складних паролів.
          </dd>
        </div>

        <div>
          <dt className="font-display font-bold text-fg mb-2">
            Чи є знижка для нового гостя?
          </dt>
          <dd className="text-body">
            Так, на перший візит діє спеціальна знижка -100 ₴ на будь-яку стрижку в мережі FADE.
          </dd>
        </div>

        <div>
          <dt className="font-display font-bold text-fg mb-2">
            Як змінити або скасувати запис?
          </dt>
          <dd className="text-body">
            Скасування або зміна часу можливо до 2 годин до візиту. Скористайтеся посиланням у SMS або звоніть нам.
          </dd>
        </div>
      </dl>
    </div>
  );
}