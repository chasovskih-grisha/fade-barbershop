// Lightweight analytics for the pre-launch phase.
// Fires only during `NEXT_PUBLIC_LAUNCH_PHASE=pre`, stores events in
// localStorage, and flushes them to a /_analytics endpoint at launch.
// GDPR-safe: no third-party trackers, no cookies, no personal data captured.

const PREFIX = 'fade-launch-analytics:'

/**
 * Record a pre-launch event with a category and action.
 * Events are stored in localStorage and flushed on launch.
 *
 * @param category - e.g. 'hero', 'cta', 'navigation'
 * @param action - e.g. 'view', 'click', 'scroll'
 * @param opts - optional label or value
 */
export function recordEvent(
  category: string,
  action: string,
  opts?: Record<string, unknown>
) {
  if (process.env.NEXT_PUBLIC_LAUNCH_PHASE !== 'pre') return

  const event: Record<string, unknown> = {
    category,
    action,
    timestamp: Date.now(),
    ...(opts ?? {}),
  }

  const storageKey = `${PREFIX}events`
  const existing = JSON.parse(localStorage.getItem(storageKey) || '[]')
  const updated = [...existing, event]
  localStorage.setItem(storageKey, JSON.stringify(updated))
}

/**
 * Flush all recorded events to the server.
 * Called at launch time (e.g., in a script or next config hook).
 *
 * @param endpoint - POST URL to receive the events payload
 */
export async function flushEvents(endpoint = '/_analytics') {
  if (process.env.NEXT_PUBLIC_LAUNCH_PHASE !== 'pre') return

  const storageKey = `${PREFIX}events`
  const payload = JSON.parse(localStorage.getItem(storageKey) || '[]')
  if (payload.length === 0) return

  try {
    await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ events: payload, phase: 'pre' }),
    })
    // Clear localStorage after successful flush
    localStorage.removeItem(storageKey)
    console.log(`📊 Flushed ${payload.length} pre-launch events to ${endpoint}`)
  } catch (err) {
    console.warn('⚠️ Failed to flush pre-launch events:', err)
  }
}

/**
 * Convenience: record a hero view event.
 */
export function recordHeroView() {
  recordEvent('hero', 'view')
}

/**
 * Convenience: record a CTA click event.
 */
export function recordCtaClick(label: string) {
  recordEvent('cta', 'click', { label })
}

/**
 * Convenience: record a page navigation event.
 */
export function recordNavigation(to: string) {
  recordEvent('navigation', 'navigate', { to })
}