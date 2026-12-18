# Acme Orders API architecture

Acme Orders API is a zero-dependency Node.js 18+ service with three layers and one job: accept an order, validate it, and keep it in memory.

## Request flow

1. `src/http/server.mjs` receives the HTTP request, parses JSON, and chooses a status code.
2. HTTP handlers call `createOrderService()` from `src/orders/service.mjs`. They never import the store.
3. `src/orders/service.mjs` validates the customer and items, totals the order in integer cents, saves it, and returns a summary.
4. The summary includes `id`, `status`, `totalCents`, item lines, and only `customer.name`. Email and phone never leave the order service in a response.

## Storage

`src/store/memory.mjs` owns the in-memory `Map` of orders. Restarting the process clears every order; persistence is intentionally out of scope. Only files under `src/orders/` may import `src/store/` directly, and `npm run lint` fails if another layer does.

## Validation

`src/orders/service.mjs` owns trust-boundary validation. Customer name and email must be non-empty strings, email must match a simple address pattern, each item needs a non-empty SKU with a positive integer quantity and non-negative integer `priceCents`, and an order needs at least one item. Invalid input throws `ValidationError`; the HTTP boundary turns that into a `400` response.

## Out of scope

Authentication, a database, payments, and order status transitions are not implemented. Adding any of them starts with a design discussion.
