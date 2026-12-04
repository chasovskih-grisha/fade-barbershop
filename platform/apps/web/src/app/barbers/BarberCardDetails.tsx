import Image from 'next/image';
import { Link } from '@/routing';

export interface BarberStudio {
  code: string;
  name: string;
}

/** Одна студія — одне посилання: той самий код не дає двох рядків. */
function uniqueStudios(studios: BarberStudio[]): BarberStudio[] {
  const seen = new Map<string, BarberStudio>();
  for (const studio of studios) {
    const code = studio.code.trim();
    const name = studio.name.trim();
    if (!code || !name || seen.has(code)) continue;
    seen.set(code, { code, name });
  }
  return [...seen.values()];
}

/** T-4852a продовжений: студії людини — посилання, а не текст. */
export function BarberStudioLinks({ studios }: { studios: BarberStudio[] }) {
  const linked = uniqueStudios(studios);
  if (linked.length <= 1) return null;
  return (
    <p className="relative z-20 text-caption text-fg-secondary">
      {linked.map((studio, index) => (
        <span key={studio.code}>
          {index > 0 && ' · '}
          <Link
            href={`/locations/${studio.code}`}
            className="hover:text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-input"
          >
            {studio.name}
          </Link>
        </span>
      ))}
    </p>
  );
}

export function BarberSpecialtyChips({ chips }: { chips: string[] }) {
  if (chips.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 pt-2">
      {chips.map((specialty) => (
        <span
          key={specialty}
          className="rounded-md bg-surface-sunken border border-line px-2.5 py-1 text-caption text-fg-secondary font-medium"
        >
          {specialty}
        </span>
      ))}
    </div>
  );
}

export function BarberPortfolioThumb({ url, name }: { url: string; name: string }) {
  return (
    <div className="pt-2">
      <Image
        src={url}
        alt={`Робота ${name}`}
        width={64}
        height={64}
        className="w-16 h-16 rounded-md object-cover mx-auto"
      />
    </div>
  );
}
