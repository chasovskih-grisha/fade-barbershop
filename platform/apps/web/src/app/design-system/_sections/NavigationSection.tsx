import { Button, Icon } from '@fade/ui';
import { Example, Section } from '../_components/Section';
import { BrandLockup } from '../../components/shell/BrandLockup';

const LINKS = ['Послуги', 'Локації', 'Блог'];

/** Мініатюра публічної шапки, крихти й пагінація. */
export function NavigationSection() {
  return (
    <Section
      id="navigation"
      title="Навігація, шапка, футер"
      intro="Публічний shell — одна шапка й один футер на всі сторінки (PublicShell). Шапка sticky, з skip-link і мобільним меню; футер групує студії, послуги й контакти."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Example label="Анатомія шапки">
          <div className="flex items-center justify-between gap-3 rounded-card border border-line bg-surface-base px-3 py-2">
            <div className="flex items-center gap-4">
              <BrandLockup className="h-5 w-auto" />
              <ul className="hidden items-center gap-3 sm:flex">
                {LINKS.map((label) => (
                  <li key={label}>
                    <a href="#navigation" className="text-body text-fg-secondary hover:text-fg">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <Button size="sm">Записатися</Button>
          </div>
          <ul className="mt-3 flex flex-col gap-1 text-caption text-fg-muted">
            <li>Висота 64px, межа line, фон surface з backdrop-blur.</li>
            <li>Активний пункт — text-fg, решта — fg-secondary.</li>
            <li>Mobile: бургер і повноекранне меню.</li>
          </ul>
        </Example>
        <Example label="Крихти та пагінація">
          <nav aria-label="Крихти">
            <ol className="flex flex-wrap items-center gap-2 text-body text-fg-secondary">
              <li><a href="#navigation" className="hover:text-fg">Головна</a></li>
              <li aria-hidden="true"><Icon name="chevron-right" size={16} /></li>
              <li><a href="#navigation" className="hover:text-fg">Послуги</a></li>
              <li aria-hidden="true"><Icon name="chevron-right" size={16} /></li>
              <li className="text-fg">Fade + борода</li>
            </ol>
          </nav>
          <div className="mt-4 flex items-center gap-2">
            <Button variant="secondary" size="sm">Назад</Button>
            <Button size="sm">1</Button>
            <Button variant="secondary" size="sm">2</Button>
          </div>
        </Example>
      </div>
      <div className="mt-4">
        <Example label="Правила">
          <ul className="flex flex-col gap-2 text-body text-fg-secondary">
            <li>Навігаційні елементи — мінімум 44px і focus-visible ring.</li>
            <li>Skip-link — перший focusable елемент сторінки. Футер не дублює шапку.</li>
          </ul>
        </Example>
      </div>
    </Section>
  );
}
