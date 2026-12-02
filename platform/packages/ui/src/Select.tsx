import { useId, useState, useRef, type KeyboardEvent } from 'react';
import { Field } from './Field';
import { messageIds } from './fieldUtils';
import { displayLabel } from './select-classes';
import { handleSelectKeyDown } from './select-keyboard';
import { SelectListbox } from './select-listbox';
import { SelectTrigger } from './select-trigger';
import { useCloseOnOutsideClick } from './use-close-on-outside-click';
import type { SelectProps } from './select.types';

export type { SelectOption, SelectProps } from './select.types';

export function Select({
  id,
  label,
  options,
  value,
  onChange,
  placeholder = 'Виберіть...',
  help,
  error,
  disabled,
  loading,
  required,
  className,
}: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const listboxId = `${selectId}-listbox`;
  const { describedBy } = messageIds(selectId, help, error);

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;
  const blocked = Boolean(disabled || loading);
  const showListbox = isOpen && !blocked;

  useCloseOnOutsideClick(containerRef, () => setIsOpen(false));

  const pick = (next: string) => {
    onChange?.(next);
    setIsOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (blocked) return;
    handleSelectKeyDown(event, {
      options,
      isOpen,
      activeIndex,
      selectedIndex,
      open: (index) => {
        setActiveIndex(index);
        setIsOpen(true);
      },
      close: () => setIsOpen(false),
      move: setActiveIndex,
      select: pick,
    });
  };

  return (
    <Field
      id={selectId}
      label={label}
      help={help}
      error={error}
      required={required}
      className={className}
    >
      <div ref={containerRef} className="relative">
        <SelectTrigger
          selectId={selectId}
          listboxId={listboxId}
          describedBy={describedBy}
          isOpen={isOpen}
          showListbox={showListbox}
          blocked={blocked}
          activeIndex={activeIndex}
          shownLabel={displayLabel(loading, selectedOption, placeholder)}
          muted={!selectedOption}
          error={error}
          onToggle={() => setIsOpen(!isOpen)}
          onKeyDown={onKeyDown}
        />

        {showListbox && (
          <SelectListbox
            id={listboxId}
            selectId={selectId}
            options={options}
            value={value}
            activeIndex={activeIndex}
            onSelect={pick}
            onHover={setActiveIndex}
          />
        )}
      </div>
    </Field>
  );
}
