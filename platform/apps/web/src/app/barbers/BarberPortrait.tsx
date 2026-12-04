import Image from 'next/image';

// Barber portrait with progressive blur-up placeholder.
// 4/5 aspect ratio, initials fallback, no hover scale or motion.
interface BarberPortraitProps {
  name: string;
  photoUrl?: string | null;
  /** Next/image sizes string. */
  sizes?: string;
  className?: string;
}

export function BarberPortrait({
  name,
  photoUrl,
  sizes = '(max-width: 768px) 100vw, 300px',
  className = '',
}: BarberPortraitProps) {
  return (
    <div className={`relative aspect-[4/5] w-full overflow-hidden bg-interactive flex items-center justify-center ${className}`.trim()}>
      {photoUrl ? (
        <Image
          src={photoUrl}
          alt={name}
          fill
          sizes={sizes}
          className="object-cover"
          placeholder="blur"
        />
      ) : (
        <span
          role="img"
          aria-label={`Портрет ${name}`}
          className="text-h1 text-fg-muted font-display"
        >
          {name[0]}
        </span>
      )}
    </div>
  );
}