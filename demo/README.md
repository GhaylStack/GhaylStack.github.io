# GhaylStack interactive browser demo

Entry points: `/demo/?lang=ar` and `/demo/?lang=en`.

This is a small, purpose-built simulation of selected GhaylStack workflows, using synthetic data and a static HTML/CSS/JavaScript implementation. It is **not a deployed copy of the .NET API or the complete React clients**. The notice at the top of every demo screen explains this distinction. It complements the actual product captures, source code and local setup guide.

## Included scenarios

- Service tickets: create up to 50 local records, edit a title/description/priority/status, search by title or number, filter by status, view the latest 12 changes.
- Approvals: inspect two fictional requests, approve or reject each with an optional note, and inspect the local decision history.
- Catalog: search and filter four fictional offerings, inspect details and start a related service ticket. Prices are illustrative; there is no checkout.
- Branding: preview a tenant name and one of three curated accent colors, select a light/dark theme, and save the demo branding.
- A three-step guide tracks ticket creation, an approval decision and saved branding.

Native browser dialogs support keyboard navigation and Escape. Search/filter updates preserve input focus. Mobile navigation stays visible above the workspace; tables become compact cards on narrow screens. There is no autoplay or motion-dependent interaction.

## Data boundary

There are no API calls, passwords, tokens, account creation, notifications, uploads, payment processing or external integrations. The page Content Security Policy sets `connect-src 'none'` as an additional boundary. No service worker is registered.

Only this demo's synthetic records and user edits are saved in the visitor's `localStorage`, under `ghaylstack.browserDemo.v1`. Theme preference uses `ghaylstack.browserDemo.theme`. When storage is blocked, the demo continues in memory and reports that changes are session-only. Clearing browser site data removes the saved demo. “Reset demo” asks for confirmation and restores sample records, branding and guide progress; it preserves the selected display theme.

User input is length-limited and escaped before insertion into HTML. Restored browser state is validated. Accent colors are selected from a fixed allowlist. Typed text stays as typed when switching language; supplied sample content and all interface labels are bilingual. Do not enter real personal or business data.

## Maintenance and verification

No build step or package dependencies are required. Publish this directory with the rest of the existing GitHub Pages site. The only shared assets are `/type.css` and `/a/mark.svg` (and the fonts referenced by `type.css`).

Before publishing a change, check both languages and themes, a narrow screen, creation/editing and reload persistence of a ticket, approval decisions, catalog-to-ticket flow, live branding, keyboard dialog dismissal and reset/cancel. Confirm that developer tools show no network requests to application APIs. Check JavaScript syntax with `node --check demo/demo.js`.

Ticket statuses and priorities use the names in `clients/dashboard/src/api/tickets.ts` at platform source commit `0c3f240225453a945dd9dab3c43df26d3a7fab2f`. This static demo does not prove authentication, tenant isolation, server authorization, concurrent updates, actual approval execution, reporting or production readiness. Those require running and testing the full platform.
