Kind: software — existing authenticated recycling community application.
Deal: rose-grey-green + Outfit; round controls. Brand adaptation: green, warm off-white and white surfaces. Existing Roboto retained for reliable app font loading. Sidebar application layout, real live product UI. No decorative effect, scene, moment, marketing hero, invented figures, or stock photography.

The skill’s landing-page starter and fixed screen-height marketing sections are adapted to the requested task-based app pages. Keeping product search, point transfers and editable account forms visible takes precedence over a landing-page narrative.

- Marketplace: live listings, search, material filters, ordering, real member points; responsive 3/2/1-column grid.
- Exchange: live balance, transfer/history/assistance tabs, recipient ID sharing; two-column desktop and stacked mobile.
- Profile: member identity, live points, editable account details, posts/selling/orders tabs.
- Settings: light/dark/system appearance, English/Myanmar interface, account links. Preferences persist on the current device.
- Shared: desktop sidebar, mobile fullscreen menu, quick theme/language controls, reduced-motion and focus states.

No new product photographs, fictional listings, addresses, prices or identities are introduced. Existing listing images and user avatars are used. Missing images receive an explicit functional fallback.

Verification
- TypeScript: passed (`npm run typecheck`).
- ESLint: passed with warnings; repository still reports existing image, hook and typing warnings.
- Production: webpack build passed. Default Turbopack build could not create its local build subprocess (`Operation not permitted`).
- Existing integration suite: all 52 checks passed against localhost:3100; temporary records cleaned by the suite.
- Diff whitespace checks: passed.
- Required skill consistency, layout, screenshot and performance scripts: attempted, blocked because no Chrome/Chromium binary is installed. A temporary Playwright Chromium download was attempted and canceled after repeated CDN timeouts. No screenshots or performance scores are claimed. Responsive widths and theme/language persistence still require browser verification.

Follow-up scope: user explicitly requested full animation and looping accents, overriding the original skill's restrictions on app-page entry animation. Added short page/card/tab motion, a 3.2-second point orbit and leaf loop, pause controls, persistent animation settings and reduced-motion support. No scrolling is automated and no records repeat to simulate infinite scrolling. Real server pagination now drives each record list. Admin pages follow the existing application design system.

Follow-up verification
- `captain@gmail.com`: admin role provisioned in the configured local database.
- Burmese seed: 50 users, 50 profiles, 50 products, 50 posts, 50 orders, 50 transactions; rerun confirmed counts remain 50.
- Existing integration suite: 52 checks passed.
- New admin/pagination suite: 40 checks passed, including permission denial, field redaction, moderation, concurrent idempotent point adjustments, cancellation refunds, and separation of demo and real transactions.
- Demo traversal: generated credentials verified; all 50 products, posts, orders and transactions reached in bounded pages without duplication.
- TypeScript and ESLint pass (existing warnings remain).
- Browser visual, animation and performance checks remain unverified because Chromium was unavailable in this environment; no visual pass is claimed.

Latest follow-up: remove sample prefixes from member names and numbered post copy; assign 50 authors and 50 sellers/buyers; show topic-matched local WebP photos on every seeded post/listing; enforce photos for new member posts/listings. Replace tilted image stacks with large natural-ratio media cards. Expand admin with member suspension/restoration, profile links and imagery. Keep preview provenance and ledger separation. Run locally on port 3000. Image credit metadata is stored in public/community/credits.json and rendered at /credits.

Latest verification: production build passed; 52 original integration checks plus 49 admin/pagination/upload/suspension checks passed. The community dataset check confirms 50 distinct authors, sellers and buyers, no sample prefixes in names/copy, photos on all 50 posts/listings, correct participant-only histories, and HTTP 200 image responses for all ten local assets. App health returns HTTP 200 at http://localhost:3000 and the production server is left running there. Chromium download remained unavailable; no browser-layout or animation pass is claimed.
