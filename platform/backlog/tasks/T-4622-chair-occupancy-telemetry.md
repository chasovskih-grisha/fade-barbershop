---
id: T-4622
title: "Advanced Real-Time Chair Occupancy & Slot Congestion Telemetry"
status: todo
sp: 8
priority: high
category: analytics, real-time, operations
phase: 15
milestone: M3
source: "docs/slot-congestion-optimization.md, observability.md, slo.md"
adr: [0003, 0011]
screens: ["admin-screens.md"]
---

# T-4622: Advanced Real-Time Chair Occupancy & Slot Congestion Telemetry

## Overview

During peak Friday and Saturday hours, barbershop slot congestion and chair turnaround bottlenecks directly limit daily revenue. While basic calendars show appointments, they lack real-time heatmaps of chair utilization, cleanup delays, and booking drop-off choke points.

This task implements real-time telemetry streaming via WebSockets/SSE from the API backend to the admin dashboard, rendering live chair occupancy meters, predicted overrun warnings, and automated buffer adjustments.

## Scope

- **Real-Time WebSocket/SSE Stream**: Broadcast chair state changes (`idle`, `prep`, `cutting`, `sanitizing`, `overrun`) instantly to all admin dashboard clients.
- **Congestion Heatmap UI**: Build an interactive admin calendar overlay showing minute-by-minute utilization percentages across all chairs in location CLT-01.
- **Dynamic Buffer Adjustment**: Automatically suggest or apply buffer padding extensions when average haircut durations exceed scheduled slots by >10% over a 2-hour window.
- **SLO Telemetry Integration**: Export chair idle time and turnover lag metrics to Prometheus/Grafana dashboards for operational monitoring.

## Implementation plan

- `apps/api/src/scheduling/domain/chair-occupancy-telemetry.ts` — Real-Time WebSocket/SSE Stream: Broadcast chair state changes (idle, prep, cutting, sanitizing, overrun) instantly to all admin dashboard clients.
- `apps/api/src/scheduling/domain/chair-occupancy-telemetry.spec.ts` — Proves: Real-Time WebSocket/SSE Stream: Broadcast chair state changes (idle, prep, cutting, sanitizing, overrun) instantly to all admin dashboard clients.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/domain/chair-occupancy-telemetry.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/scheduling/domain/chair-occupancy-telemetry.spec.ts` exit 0

