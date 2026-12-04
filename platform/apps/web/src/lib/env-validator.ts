// Server-side validation of launch-phase env vars at `next build` time.
// Throw if NEXT_PUBLIC_LAUNCH_PHASE is missing or not one of the expected values.
// This prevents silent misconfiguration when deploying to preview vs production.
export const validateLaunchPhase = (): 'live' | 'pre' => {
  const phase = process.env.NEXT_PUBLIC_LAUNCH_PHASE
  if (!phase || (phase !== 'live' && phase !== 'pre')) {
    throw new Error(
      `NEXT_PUBLIC_LAUNCH_PHASE must be "live" or "pre". Found: "${phase}". ` +
        'Set it in .env.local or the environment dashboard.'
    )
  }
  return phase
}