---
id: T-4623
title: "Automated Fraud Detection & Risk Scoring for Online Bookings"
status: todo
sp: 8
priority: high
category: security, fraud-prevention, payments
phase: 14
milestone: M3
source: "docs/security-hardening.md, cancellation-policy-optimization.md"
adr: [0005, 0012]
screens: ["web-screens.md", "admin-screens.md"]
---

# T-4623: Automated Fraud Detection & Risk Scoring for Online Bookings

## Overview

High-demand slots and promotional launches can attract fraudulent bookings, bot-driven slot hoarding, or stolen credit card testing. Without automated risk scoring, no-show rates spike and legitimate clients are blocked from booking prime weekend slots.

This task implements a modular risk-scoring engine that evaluates IP reputation, device fingerprinting, phone carrier validation, and booking velocity to trigger mandatory deposit holds or CAPTCHA verification for high-risk attempts.

## Scope

- **Risk Scoring Pipeline**: Score each booking request (0-100) based on device entropy, IP geolocation vs. phone country code, email domain age, and booking frequency.
- **Dynamic Deposit Enforcement**: Automatically mandate a 50% deposit hold for bookings exceeding a risk threshold (score > 65), overriding standard pay-at-shop policies.
- **Admin Flagging & Review Queue**: Surface flagged high-risk bookings in the admin cabinet with clear risk factors and one-click ban/approve controls.
- **IP Rate Limiting & Fingerprinting**: Integrate invisible browser fingerprinting headers on `book.fade.com.ua` to detect automated scripts.

## Implementation plan

- `docs/security-hardening.md` — Risk Scoring Pipeline: Score each booking request (0-100) based on device entropy, IP geolocation vs. phone country code, email domain age, and booking frequency.
- Dynamic Deposit Enforcement: Automatically mandate a 50% deposit hold for bookings exceeding a risk threshold (score > 65), overriding standard pay-at-shop policies.
- Admin Flagging & Review Queue: Surface flagged high-risk bookings in the admin cabinet with clear risk factors and one-click ban/approve controls.
- IP Rate Limiting & Fingerprinting: Integrate invisible browser fingerprinting headers on book.fade.com.ua to detect automated scripts.

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

