# Application architecture

- Keep boutique settings in `src/config/store.config.ts` and typed simulated products in `src/data/catalog.ts` so branding and merchandise remain independently configurable.
- Use a shared storefront provider for session-only shopping-bag state across public routes; orders are composed client-side and sent to the configured WhatsApp without storing customer data.
- Centralize monetary calculations, filters and order-message formatting in browser-safe pure functions with concrete rule tests.
- Use semantic CSS tokens for the configurable theme and shared design-system controls for all interactions.
