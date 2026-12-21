# P0 WhatsApp callback bootstrap

The source here is the verification-only callback for the separate Vercel project `gyansetu-webhook` on the owner's existing Hobby plan. The public GitHub Pages site remains unchanged.

## Status

The owner reports the Meta test-number outbound message succeeded on 21 December 2026. The HTTPS callback supports Meta subscription verification only; it does not register, read or respond to incoming messages. POST returns 503 by default. The signed dashboard-test path may be enabled only while unpublished using `META_WEBHOOK_TEST_MODE=1` and the owner-configured `META_APP_SECRET`. It acknowledges valid synthetic test events, discards their body without logging, and sends no message. Disable this mode before publish; it is not durable intake. No applicant data, event bodies, contacts, tokens or real secrets belong in this repository or in logs.

## Deploy and configure

Deploy this folder's package.json and api/webhook.js to a serverless Node.js deployment. Set `META_WEBHOOK_VERIFY_TOKEN` privately in Vercel Production environment variables, redeploy, and enter the same token privately in Meta's callback form. Do not paste it in chat or commit it. The endpoint is /api/webhook. The verification token is independent of the Meta app secret and API access token.

## Acceptance order

1. Verify the callback challenge, not message delivery.
2. Configure the Meta app secret privately, enable test mode while unpublished, redeploy and send a dashboard test event for the messages field. Signed payload verification is implemented; live intake remains disabled.
3. Connect a restricted durable ticket registry and verified/consented adult sender matching. Use normalized international phone numbers for lookup. Never treat a shared phone number alone as authorization for private case information.
4. Add deduplication, delivery/failure tracking and localized replies (Marathi default, Hindi and English optional). First-time contacts receive a form link, registered contacts receive a safe status/acknowledgement, and human assistance remains available. No manual reference copy is required once the registered-number workflow is operational.
5. Run end-to-end test with the test number before enabling production. No migration, paid outbound templates, or public ticket data without owner authorization.

Run `node test.mjs` from this folder; the test uses synthetic values only.
