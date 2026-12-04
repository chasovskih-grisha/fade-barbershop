// Environment variable validation for NEXT_PUBLIC_LAUNCH_PHASE.
// Run from `apps/web/` directory: `node ../../scripts/env-validator.js`
// Exits with code 1 if the phase is not 'live' or 'pre'.

const phase = process.env.NEXT_PUBLIC_LAUNCH_PHASE

if (!phase || (phase !== 'live' && phase !== 'pre')) {
  console.error(
    `❌ NEXT_PUBLIC_LAUNCH_PHASE must be "live" or "pre". Found: "${phase}"`
  )
  process.exit(1)
} else {
  console.log(`✅ NEXT_PUBLIC_LAUNCH_PHASE="${phase}" — validation passed`)
  process.exit(0)
}