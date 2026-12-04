import { Example, Section } from '../_components/Section';
import { FormDemo } from '../_interactive/FormDemo';

/** Форми: живий приклад і правила валідації. */
export function FormSection() {
  return (
    <Section
      id="forms"
      title="Форми та валідація"
      intro="Label завжди зверху, помилка — конкретним текстом під полем і aria-describedby. Валідація on blur/submit, не на кожному натисканні. Consent — окремий чекбокс, ніколи не попередньо відмічений."
    >
      <Example label="Живий приклад · натисніть «Перевірити форму»">
        <FormDemo />
      </Example>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Example label="Правила">
          <ul className="flex flex-col gap-2 text-body text-fg-secondary">
            <li>Помилка називає, що виправити, і стоїть під полем.</li>
            <li>Перевірка на submit і на blur, введення не блокується.</li>
            <li>Обов’язкове поле позначене, consent починається порожнім.</li>
          </ul>
        </Example>
        <Example label="Чого не робимо">
          <ul className="flex flex-col gap-2 text-body text-fg-secondary">
            <li>Помилка лише червоною рамкою, без тексту.</li>
            <li>Валідація на кожен символ.</li>
            <li>Placeholder замість label або відмічений наперед consent.</li>
          </ul>
        </Example>
      </div>
    </Section>
  );
}
