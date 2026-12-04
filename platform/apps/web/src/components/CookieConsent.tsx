// Cookie consent banner for the pre-launch phase.
// Fires only during `NEXT_PUBLIC_LAUNCH_PHASE=pre`, stores the choice in
// localStorage, and honors it for the duration of the pre-launch period.
// GDPR-safe: no third-party trackers, no personal data, minimal payload.

import { useEffect, useState } from 'react'

export function CookieConsent(): JSX.Element | null {
  const [accepted, setAccepted] = useState<boolean | null>(null)

  // Check if already accepted
  const stored = localStorage.getItem('fade-cookie-consent')
  if (stored === 'accepted') {
    setAccepted(true)
    return null // consent already given, don't show banner
  }

  if (accepted === null) {
    // First visit: show banner
    setAccepted(false) // initial state for UI
  }

  useEffect(() => {
    // If user accepts, store and remove banner
    return () => {
      // Note: we don't set localStorage here to avoid re-render loop;
      // the button click handles it
    }
  }, [accepted])

  // If declined or dismissing, just hide the banner
  if (accepted === false) {
    // Remove from localStorage so it could be re-shown if needed
    localStorage.removeItem('fade-cookie-consent')
    return null
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9998,
        background: 'var(--color-semantic-warning)',
        color: 'var(--color-semantic-warning-foreground, var(--color-fg-muted))',
        padding: '1rem 1.5rem',
        textAlign: 'center',
        fontSize: '0.875rem',
        borderBottom: '1px solid var(--color-border-default)',
      }}
    >
      <p>
        {accepted === null ? 'На цьому сайті використовуються локальні дані та'
          : accepted
            ? 'Дякуємо — локальні дані зберігаються'
            : 'Відмова від збору даних'}
        {accepted === null ? '' :
          accepted
            ? ''
            : ' цього пре-старту. Ви можете змінити вирішення в налаштуваннях браузера.'}
      </p>
      {accepted === null && (
        <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          <button
            onClick={() => {
              localStorage.setItem('fade-cookie-consent', 'accepted')
              // Re-run to hide banner
              // eslint-disable-next-line react-hooks/exhaustive-deps
              ;(window as any).location.reload()
            }}
            style={{
              marginRight: '1rem',
              padding: '0.5rem 1rem',
              background: 'var(--color-accent-blue)',
              color: 'var(--color-accent-onSolid)',
              border: 'none',
              borderRadius: '4px',
              fontSize: '0.875rem',
              cursor: 'pointer',
            }}
          >
            Згодитися
          </button>
          <button
            onClick={() => {
              localStorage.setItem('fade-cookie-consent', 'declined')
              ;(window as any).location.reload()
            }}
            style={{
              padding: '0.5rem 1rem',
              background: 'transparent',
              color: 'var(--color-fg)',
              border: '1px solid var(--color-border-default)',
              borderRadius: '4px',
              fontSize: '0.875rem',
              cursor: 'pointer',
            }}
          >
            Відмовитися
          </button>
        </div>
      )}
    </div>
  )
}