import { Example, Section } from '../_components/Section';
import { DialogDemo } from '../_interactive/DialogDemo';
import { DropdownDemo } from '../_interactive/DropdownDemo';
import { ToastDemo } from '../_interactive/ToastDemo';

/** Оверлеї: діалог, select і тост з бібліотеки, не локальні копії. */
export function OverlaySection() {
  return (
    <Section
      id="overlays"
      title="Модальні, дропдауни, поповери"
      intro="Оверлей завжди має заголовок, закриття Escape або кліком по фону й повертає фокус на тригер. Небезпечна дія — destructive-кнопка з наслідком у тексті."
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <Example label="Dialog · модальне вікно">
          <DialogDemo />
        </Example>
        <Example label="Select + popover">
          <DropdownDemo />
        </Example>
        <Example label="Toast · статус">
          <ToastDemo />
        </Example>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Example label="Поведінка">
          <ul className="flex flex-col gap-2 text-body text-fg-secondary">
            <li>Dialog: role=dialog, aria-modal, focus trap, scroll lock.</li>
            <li>Sheet: той самий Dialog, placement=&quot;bottom&quot;.</li>
            <li>Dropdown: aria-expanded, роль listbox, клавіатурна навігація.</li>
            <li>Toast: role=status/alert, auto-dismiss, ручне закриття.</li>
          </ul>
        </Example>
        <Example label="Рух">
          <p className="text-body text-fg-secondary">
            Вхід 200 мс, вихід 150 мс, easing standard. При prefers-reduced-motion тривалість
            зводиться до 0.01 мс — без стрибків контенту.
          </p>
        </Example>
      </div>
    </Section>
  );
}
