# GreenLedger business waste intelligence workspace

## Product approach
Build the requested commercial workspace in the existing TanStack Start app, keeping its supported stack. Use a clear demonstration-data mode for any discovery, mapping, AI, or external-service capability that is not connected; never present estimates as verified facts.

## Build sequence
1. Replace the blank home route with a consistent application shell: collapsible navigation, top search/actions, shared design tokens, and responsive page structure.
2. Add a shared, typed demonstration dataset for businesses, waste estimates, leads, customers, quotations, activities, and analytics so dashboard KPIs and charts stay derived from the same source.
3. Implement the dashboard and the core business-discovery workflow with searchable filters, an interactive location view, business details, and save-as-lead actions.
4. Add working pages for lead pipeline/table, business intelligence and AI scoring, waste analytics/forecasting, customers, quotations, reports, and settings; wire navigation and principal actions across them.
5. Connect Cloud-backed persistence for team and customer work only after the account-profile decision; keep unconnected external discovery and AI clearly labeled as demonstrations.
6. Add route-specific metadata and focused tests, then verify key workflows and the responsive preview.

## Technical details
- Keep TanStack Start and its file-based routing; do not introduce a separate Express server or replace the project router.
- Use semantic OKLCH design tokens, Recharts for data visualizations, and Lucide icons.
- Use the profile answer to determine whether account profiles belong in the data model. Any new public tables must include explicit grants and row-level access rules in the same migration.
- Use separate content routes for navigation destinations, with shared page chrome and reusable feature modules.
