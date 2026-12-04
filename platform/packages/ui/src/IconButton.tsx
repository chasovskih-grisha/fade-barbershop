import type { ButtonHTMLAttributes } from 'react';
import { buttonClass, type ButtonSize, type ButtonVariant } from './button-classes';
import { Icon, type IconSize } from './Icon';
import type { IconName } from './icons';

const GLYPH: Record<ButtonSize, IconSize> = { sm: 16, md: 24, lg: 24 };

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  name: IconName;
  /** Доступна назва. Іконка сама по собі декоративна. */
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/** Квадратна кнопка з однією іконкою. Той самий рецепт, що й Button. */
export function IconButton({
  name,
  label,
  variant = 'ghost',
  size = 'md',
  className,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={buttonClass({ variant, size, icon: true, className })}
      {...rest}
    >
      <Icon name={name} size={GLYPH[size]} />
    </button>
  );
}
