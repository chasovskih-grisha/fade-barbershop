// Error Boundary for the pre-launch phase.
// Gracefully handles API fetch failures, 5xx responses, and network errors
// during both pre-launch and live phases. Shows a retry-friendly UI instead
// of a blank white screen or JavaScript crash.

import { Component, ReactNode, useState, ComponentProps } from 'react'

type ErrorBoundaryState = {
  hasError: boolean
  error?: Error
  info?: { componentStack: string | null }
  didRetry: boolean
}

type ErrorBoundaryProps = {
  children?: ReactNode
  // Fallback UI to render when an error is caught
  fallback?: (args: { error?: Error; retry: () => void }) => ReactNode
  // Delay before showing the fallback (in ms), to allow transient errors to resolve
  retryDelay?: number
  // Whether to show a "Try again" button
  showRetryButton?: boolean
  // Custom error message when no error boundary fallback is provided
  fallbackMessage?: string
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = {
      hasError: false,
      didRetry: false,
    }
    this.retry = this.retry.bind(this)
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // Update state so the next render will show the fallback
    return { hasError: true, error, didRetry: false }
  }

  retry(): void {
    // Reset state to allow another render attempt
    this.setState({
      hasError: false,
      didRetry: true,
    })
  }

  render() {
    const { fallback: customFallback, retryDelay = 3000, showRetryButton = true, fallbackMessage } = this.props
    const { hasError, error, didRetry } = this.state

    if (hasError) {
      // error приходить із getDerivedStateFromError, але стан типізовано
      // опційно — тримаємо безпечний дефолт замість non-null assertion.
      const caught = error ?? new Error(fallbackMessage ?? 'Сталася помилка')
      // After a delay, show the fallback; or immediately if no delay
      if (retryDelay > 0 && !didRetry) {
        // Schedule a retry after the delay
        const timer = setTimeout(() => this.retry(), retryDelay)
        // We don't return early here; we still render something while waiting
        return this.renderFallback(caught, showRetryButton, fallbackMessage)
      }

      return this.renderFallback(caught, showRetryButton, fallbackMessage)
    }

    // No error: render children normally
    return this.props.children
  }

  renderFallback(
    error: Error,
    showRetryButton: boolean,
    fallbackMessage?: string
  ): ReactNode {
    const customFallback = this.props.fallback
    const message = fallbackMessage || 'Сталася помилка. Спробувати знову?'

    if (customFallback) {
      return customFallback({ error, retry: this.retry })
    }

    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          textAlign: 'center',
          color: 'var(--color-text-secondary)',
        }}
      >
        <h2 style={{ color: 'var(--color-semantic-danger)' }}>Помилка</h2>
        <p>{message}</p>
        {showRetryButton && (
          <button
            onClick={this.retry}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: 'var(--color-accent-blue)',
              color: 'var(--color-accent-onSolid)',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              cursor: 'pointer',
            }}
          >
            Спробувати знову
          </button>
        )}
        {error.stack && (
          <pre
            style={{
              marginTop: '1rem',
              padding: '0.5rem',
              background: 'var(--color-surface-raised)',
              color: 'var(--color-text-primary)',
              borderRadius: '4px',
              maxWidth: '600px',
              overflowX: 'auto',
              fontSize: '0.813rem',
            }}
          >
            {error.stack}
          </pre>
        )}
      </div>
    )
  }
}

// Hook version for function components
export function useErrorBoundary(
  fallback: ReactNode,
  options?: { retryDelay?: number; fallbackMessage?: string }
): [boolean, Error | null, () => void] {
  const [hasError, setHasError] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [didRetry, setDidRetry] = useState(false)

  const retry = () => {
    setHasError(false)
    setError(null)
    setDidRetry(true)
    // Delay before retrying
    if (options?.retryDelay) {
      setTimeout(() => {
        setHasError(false)
        setError(null)
      }, options.retryDelay)
    } else {
      setHasError(false)
      setError(null)
    }
  }

  return [hasError, error, retry]
}