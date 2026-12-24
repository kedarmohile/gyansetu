# GyanSetu discovery frontend

The homepage is progressively enhanced by a self-hosted React bundle. Existing homepage content stays visible if the bundle fails or JS is unavailable. Existing journey, support, directory, cost, and legal paths remain authoritative. The public GitHub Pages site is separate from Meta/Vercel WhatsApp and the ledger; this directory does not configure either.

From repository root: cd atlas-ui; npm ci; npm test; npm run build; npx playwright install chromium. Serve repository root at port 8765, then run node browser-smoke.mjs from atlas-ui.

Commit source plus the two generated assets (assets/atlas-entry.js, assets/atlas.css). The catalog and unexpired notice cache are imported from existing on-site modules; there is no third-party CDN or API key. PIN is held only in React state, not persisted; a directory link carries it in the fragment, and a user must explicitly click Find to perform the existing postal lookup.

Search returns matching guidance paths and tools, not a nationwide institution-name query; school/college directory search remains district-based, and programme score/fee filters use existing published evidence. No new claims of admissions, dates, or fee coverage are made.
