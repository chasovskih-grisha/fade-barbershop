import { FadeEmblem } from './FadeEmblem';

/** Cinematic atmospheric lighting with optimized blur and a soft emblem depth layer. */
export function HeroAtmosphere() {
  return (
    <>
      <div
        className="absolute -top-32 -right-32 w-[580px] h-[580px] rounded-full bg-surface-sunken/25 pointer-events-none will-change-transform"
      />
      <div
        className="absolute -bottom-28 -left-20 w-[620px] h-[620px] rounded-full bg-surface-sunken/15 pointer-events-none will-change-transform"
      />
      <div
        className="absolute top-1/4 right-12 opacity-60 hidden lg:block pointer-events-none group-hover:scale-105 group-hover:rotate-3 transition-transform duration-700 ease-out"
      >
        <FadeEmblem className="w-80 h-80 drop-shadow-[0_0_30px_rgba(59,130,246,0.3)]" />
      </div>
    </>
  );
}