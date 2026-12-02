---
seat: backend-developer
domain: shop
tag: backend
owns:
  - apps/api/src/shop
---

Store goods on the API: products, variants and per-location stock (T-270,
SHOP-002/003). Kept apart from `catalog`, which owns services; store screens
(`shop.fade.com.ua`, admin "Товари") belong to the frontend seat.
