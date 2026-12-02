import { optionClass } from './select-classes';
import type { SelectOption } from './select.types';

interface SelectListboxProps {
  id: string;
  selectId: string;
  options: SelectOption[];
  value: string | undefined;
  activeIndex: number;
  onSelect: (value: string) => void;
  onHover: (index: number) => void;
}

interface SelectOptionRowProps {
  option: SelectOption;
  id: string;
  isSelected: boolean;
  isActive: boolean;
  onSelect: () => void;
  onHover: () => void;
}

function SelectOptionRow({
  option,
  id,
  isSelected,
  isActive,
  onSelect,
  onHover,
}: SelectOptionRowProps) {
  const pick = () => {
    if (!option.disabled) onSelect();
  };
  return (
    <li
      id={id}
      role="option"
      aria-selected={isSelected}
      aria-disabled={option.disabled}
      onClick={pick}
      onMouseEnter={onHover}
      className={optionClass(isSelected, isActive, option.disabled)}
    >
      {option.label}
    </li>
  );
}

export function SelectListbox({
  id,
  selectId,
  options,
  value,
  activeIndex,
  onSelect,
  onHover,
}: SelectListboxProps) {
  return (
    <ul
      id={id}
      role="listbox"
      tabIndex={-1}
      className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-input border border-line bg-surface-base shadow-lg"
    >
      {options.map((option, index) => (
        <SelectOptionRow
          key={option.value}
          option={option}
          id={`${selectId}-option-${index}`}
          isSelected={option.value === value}
          isActive={index === activeIndex}
          onSelect={() => onSelect(option.value)}
          onHover={() => onHover(index)}
        />
      ))}
    </ul>
  );
}
