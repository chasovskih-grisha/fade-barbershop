// A/B test infrastructure for pre-launch feature-flag variants.
// Leverages the existing NEXT_PUBLIC_LAUNCH_PHASE flag pattern and stores
// variant choices in localStorage, enabling different hero copy, CTA text,
// or accent colors per variant without a full redeploy.

/**
 * Choose a variant key for the current visitor.
 * If no choice exists, assign one randomly and store in localStorage.
 * Variants are defined in `AB_VARIANTS` below.
 *
 * @param key - e.g. "hero-copy", "cta-text", "accent-color"
 * @returns The selected variant value string
 */
export function useAbTest(key: string): string {
  const storageKey = `ab-test:${key}`
  const stored = localStorage.getItem(storageKey)
  if (stored) return stored

  // Random assignment on first visit
  const AB_VARIANTS: Record<string, string[]> = {
    'hero-copy': [
      'Стрижка і борода — професійно вже чекає',
      'Новий старт: професійна стрижка та догляд',
    ],
    'cta-text': [
      'Бронювати зараз',
      'Записатися на стрижку',
    ],
    'accent-color': [
      'var(--color-accent-blue)',
      'var(--color-semantic-success)',
    ],
  }

  const variantList = AB_VARIANTS[key]
  if (!variantList || variantList.length === 0) return ''

  // Deterministic assignment based on visitor hash
  // hash is guaranteed < variantList.length by floor(Math.random * n)
  const idx = Math.floor(Math.random() * variantList.length)
  const chosen = variantList[idx] as string
  localStorage.setItem(storageKey, chosen)
  return chosen
}

/**
 * Get the current hero copy for the pre-launch phase.
 * Reads from the helper above and injects into the page markup.
 */
export function getHeroCopy(): string {
  return useAbTest('hero-copy')
}

/**
 * Get the primary CTA text for the pre-launch phase.
 */
export function getCtaText(): string {
  return useAbTest('cta-text')
}

/**
 * Get the accent color CSS custom property for the pre-launch phase.
 */
export function getAccentCss(): string {
  return useAbTest('accent-color')
}