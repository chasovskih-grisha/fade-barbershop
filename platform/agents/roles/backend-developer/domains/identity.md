---
seat: backend-developer
domain: identity
tag: backend
owns:
  - apps/api/src/identity
  - apps/api/src/identity/domain
  - apps/api/src/identity/infrastructure
  - apps/web/src/app/auth
  - apps/web/src/app/auth/[...path]
  - apps/web/src/app/login
  - apps/web/src/app/register
  - apps/web/src/app/logout
  - apps/web/src/app/forgot-password
---
Authentication, authorization, and user identity management for the barbershop platform.