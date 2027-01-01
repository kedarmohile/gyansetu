# GyanSetu profiles — gated release

This isolated feature adds an adult/guardian-managed optional Google sign-in and account-scoped saved pathways (30 maximum), preferred language and interest categories. No name, phone, child information, school details, grades, exact location, family budget, WhatsApp ID or private ticket records enter the preferences table. Recommendations are deterministic catalog matching, not behavioural profiling. All 74 pathways remain accessible anonymously.

## Activation requirements
1. Create a dedicated Supabase project under the society's account, with a suitable region, no paid resources unless authorized, and review provider terms, retention and privacy for the target community. Do not use the WhatsApp project/database.
2. Apply the additive SQL migration; verify grants and RLS with two synthetic authenticated accounts and anonymous access. Verify account A cannot select, insert, update or delete B's row, even if B's UUID is known. Verify cascade, malformed data rejection and persistence on a second device.
3. Configure a Google OAuth web client under the society's ownership; the redirect URI in Google is the Supabase Auth callback displayed by the dashboard. Set Supabase site URL to https://gyansetuindia.org and allow only https://gyansetuindia.org/profiles/ for this release. Store Google secret only in Supabase Auth dashboard; no secret or service-role key in frontend, public GitHub, or logs.
4. Bundle an exact reviewed version of the official @supabase/supabase-js package and its lockfile to profiles/vendor/supabase.mjs; run dependency checks. No remote JS on the profile page. Test actual PKCE sign-in, redirect, session restoration and shared-device logout.
5. Update privacy and deletion notices before activation: disclose Supabase and Google account identity, stored preferences, adult/guardian-only design, retention, user rights, and account deletion process. Deleting preferences is distinct from deleting the auth account. Do not enroll children directly or store their personal records; adult checkbox is not proof of age.
6. Set config.mjs to enabled:true with project URL and **publishable** key only after all gates. Remove noindex and add the localized nav entry once the live OAuth and data isolation tests pass. Existing site and WhatsApp remain untouched.
7. Confirm browser protection, mobile and keyboard access; test paused/unavailable backend and signout behavior. Keep the feature off until all checks pass. Rollback by disabling this separate configuration; no change to production WhatsApp secrets, ledgers or webhook.

Local checks: node --test profiles/profile.test.mjs. These checks prove catalog mapping, validation, mocked auth-subject ownership and migration shape only. Actual OAuth and database policies must be verified against the provisioned project. A dedicated Mumbai database is now provisioned on the free tier and the schema is installed. Live metadata checks confirm enabled RLS, four owner-specific policies, no anonymous table access, and no users or preference records. Security, performance and health checks completed without warning or critical findings. These checks do not replace functional isolation tests. OAuth configuration and consent remain pending; the public feature stays disabled.

## Release evidence checklist
- [x] Separate database and migration in Mumbai; no WhatsApp dependencies changed.
- [x] Six local learner-preference unit tests passed.
- [x] Database metadata and platform checks passed.
- [ ] Confirm production site URL and exact redirect allowlist, then enable Google OAuth after owner authorizes the client.
- [ ] Complete functional isolation, data validation, signout and deletion tests using approved synthetic accounts.
- [ ] Review privacy disclosures and account deletion path; bundle the pinned official client and test on mobile.
- [ ] Enable only after acceptance checks pass; keep a rollback to disabled configuration.

## 23 December 2026 — Google OAuth preflight
- Owner reported Google OAuth client configured and production site URL set. The live Auth settings endpoint returned HTTP 200 with Google provider enabled.
- Official pinned client generated a PKCE authorization URL (S256). The live authorization endpoint returned HTTP 302 to Google's accounts domain and the redirect URI matched the Mumbai Supabase callback. No user authenticated in this test.
- Anonymous Data API read was rejected with HTTP 401 and returned zero rows. Database metadata confirms owner-only SELECT, INSERT, UPDATE and DELETE policies; the anonymous role has no grants. Security advisor returned zero findings. Functional two-account tests are still required.
- Bundled @supabase/supabase-js 2.121.0 using esbuild 0.28.2; lockfile committed, reproducible SHA-256 c47020c1715f0a0c38bab29115781934da7d265b47a0573e2957686623ef6ec8; npm audit reports zero known vulnerabilities for the installed dependency set. Six profile tests pass. Added draft privacy/deletion disclosures and third-party notices.
- Prepared Mumbai URL and publishable key in disabled config only. No privileged keys or Google client secret committed. Keep noindex and the draft release gate until an approved adult account completes Google consent, save/reload/delete/signout, and a second account demonstrates isolation; confirm exact callback allowlist and public OAuth publishing before enabling public access.

## Automated release evidence

Run `npm ci`, `npm test`, `npm run build` and `npm audit --audit-level=high` in `profiles/`. The profile-validation workflow repeats these checks and rejects drift in the committed browser bundle. Passing these checks does not establish real user sign-in or cross-account isolation; keep activation gated until the live checks above pass.

## 27 December 2026 — session safety acceptance preparation

- Mumbai project `ap-south-1` is active and healthy. Rechecked RLS enabled, the four owner-only authenticated policies and authenticated-only table grants, and zero security advisor lints. Metadata alone does not demonstrate authenticated runtime isolation.
- Explicit account selection during OAuth; keep PKCE and same-tab sessionStorage. Reactivate profile display only after verified account ownership, clear rendered preferences immediately when signing out or switching account, reject stale responses and stale account mutations, and clear cached profile DOM when navigating away. If sign-out fails, the profile stays hidden and a retry is offered. Twelve local tests pass, including all 74 journeys, two-account mocked operation isolation and late-response protection.
- The public configuration remains disabled and the page remains noindex. No production deployment, private data access or database mutation was performed for this change. No new Google identity authenticated during this review; live consent, exact allowlist confirmation and functional two-account acceptance are still required.

Fresh HTTP preflight on 27 December: Auth settings HTTP 200 and Google provider enabled; PKCE authorization request with production profile redirect HTTP 302 to accounts.google.com and expected Mumbai callback `https://eojcvuizhvqlnoksjuur.supabase.co/auth/v1/callback`; anonymous preference HEAD HTTP 401. No OAuth consent or session was created and no row data was requested. The redirect alone does not establish the exact dashboard allowlist, successful callback or authenticated isolation. The first PR #63 profile-validation workflow completed successfully.

## 31 December 2026 — real database isolation, rollback-only

The dedicated Mumbai project's actual database was tested using two random synthetic auth IDs in a single PL/pgSQL block, with the same authenticated role and JWT subject claims the four RLS ownership policies consume. Both accounts inserted their own preference; each saw exactly one row; cross-account update and delete affected zero rows; reassignment of ownership was denied; the owner could update and erase their own row. The final intentional `GS_RLS_SYNTHETIC_PASS_ROLLBACK` exception rolled back both fixtures. Independent database queries before and after returned zero auth users, zero preferences, and no anonymous SELECT grant. No real Google users, tokens, emails or personal data were submitted. This verifies actual database policies, not OAuth consent/callback, real two-session UI isolation, logout or end-to-end account deletion. Keep the launch disabled until those remaining tests pass. No WhatsApp or ticketing changes.
