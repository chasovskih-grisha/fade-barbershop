---
seat: backend-developer
domain: commerce
tag: backend
owns:
  - apps/api/src/payment
  - apps/api/src/payment/application
  - apps/api/src/payment/use-case
  - apps/api/src/checkout
  - apps/api/src/billing
  - apps/web/src/app/checkout
  - apps/web/src/app/payment
  - apps/web/src/app/payment/[payment-method]
---
Payment processing, checkout flow, and billing integration for the barbershop platform.