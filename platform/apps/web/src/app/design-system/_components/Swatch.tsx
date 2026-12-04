/** Зразок кольору: заливка токеном, підпис — ім'я, значення й роль. */
export function Swatch({
  token,
  value,
  usage,
  chip,
}: {
  token: string;
  value: string;
  usage: string;
  chip: string;
}) {
  return (
    <figure className="overflow-hidden rounded-card border border-line bg-surface-base">
      <div className={`h-14 border-b border-line ${chip}`} />
      <figcaption className="px-3 py-2">
        <p className="text-caption text-fg">{token}</p>
        <p className="text-caption tabular-nums text-fg-secondary">{value}</p>
        <p className="text-caption text-fg-muted">{usage}</p>
      </figcaption>
    </figure>
  );
}
