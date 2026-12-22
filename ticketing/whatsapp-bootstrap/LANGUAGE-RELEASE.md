# WhatsApp stability gate
Baseline: production deployment `dpl_ABTTQnGjh6ySKndu2faVXD47UQyQ` received signed WhatsApp events and authenticated Google Sheets; three earlier outbound messages delivered. Fresh 2026-12-22 06:16 UTC greeting reached callback but yielded zero accepted outbound messages. Existing credentials and deployment must not be overwritten without verified source parity and rollback.

## Rollout order
1. Capture exact deployment source and preserve rollback. Run existing tests and staged diagnostics. No production flag change.
2. Diagnose outbound rejection using numerical status, Meta error code/subcode or preflight category only; never log tokens, ids, message body or Meta error text. Resolve actual rejection, not guess.
3. Repeat real test for greeting and observe browser reply plus ledger delivery. Preserve test allowlist and signature verification.
4. Upgrade Apps Script ledger using additive changes; confirm existing ledger rows, prior integrations, and triggers. Keep old version available. Verify getLanguage operation privately.
5. Deploy worker with menu disabled by default; confirm regression test. Enable GS_LANGUAGE_MENU_ENABLED=1 only after ledger upgrade and successful live baseline.
6. Send greeting, choose 1/2/3, verify persistent preference and language change command. Check voice input fallback and opt-out. Dictation on phone keyboard works where enabled; voice-note transcription requires separate capability.
7. Keep production public rollout gated on approval, proper number registration and verified consent, safety, and identity authorization.
