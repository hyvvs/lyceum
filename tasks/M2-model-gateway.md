# M2 Model gateway: task cards

Roadmap reference: M2. All code in `packages/gateway` (plus UI cards in apps). Reuse the existing `types.ts`, `registry.ts`, and OpenAI-compatible adapter.

### [ ] M2-001 Adapter contract suite
Depends on: M0 · Context: docs/03 section 11
Requirements: reusable suite (completion, streaming, abort, error mapping, usage, structured output) taking an adapter factory plus a fixture server; recorded fixtures; live mode behind `LYCEUM_TEST_*`.
Acceptance: existing OpenAI-compatible adapter passes; suite documented for adapter authors.

### [ ] M2-002 `generateObject` structured-output ladder
Depends on: M2-001 · Context: docs/03 section 4
Requirements: ladder implementation (native schema, JSON mode, grammar hook, delimiters, repair loop); zod-driven; typed `ValidationError`; repair-rate and validity counters (local, no content).
Acceptance: fuzz tests with invalid/partial JSON; works against fake models exhibiting each failure mode.

### [ ] M2-003 Anthropic adapter
Depends on: M2-001 · Requirements: Messages API incl. streaming, system prompts, usage, vision (capability flag), structured output via supported mechanism or ladder, custom base URL, error mapping.
Acceptance: contract suite green; browser/desktop transport notes documented. Verify current API details from official docs at implementation time.

### [ ] M2-004 OpenAI adapter (native)
Depends on: M2-001 · Requirements: current official API surface chosen and justified in the PR; streaming, structured outputs, vision, usage; error mapping.
Acceptance: contract suite green. Verify current API details from official docs at implementation time.

### [ ] M2-005 Gemini/Vertex, Azure OpenAI, Bedrock adapters
Depends on: M2-001 · Requirements: one adapter per card or sub-PR; auth variants (key, OAuth, SigV4 signing in a small audited module); region/deployment configs.
Acceptance: contract suite green per adapter (fixtures); credentials only through the vault.

### [ ] M2-006 OpenRouter and compatible-provider presets
Depends on: existing adapter · Requirements: presets (base URL, headers, capability hints) for OpenRouter, Groq, Together, Fireworks, Mistral, DeepSeek, xAI, LM Studio, vLLM, llama.cpp server, LocalAI, Jan; model catalog fetch for OpenRouter; capability override UI contract.
Acceptance: preset data validated by tests; connect-and-list-models smoke tests with fixtures.

### [ ] M2-007 Ollama integration
Depends on: M2-001 · Requirements: native API for list/pull/delete with progress and cancellation; OpenAI-compatible chat path; auto-detection of default port; helpful setup errors.
Acceptance: works against a real local Ollama in a manual test script and against fixtures in CI.

### [ ] M2-008 Key vault (desktop + web)
Depends on: M0-005, M0-004 · Context: docs/03 section 7, docs/16 section 5
Requirements: `KeyVault` port; Tauri keychain implementation; web encrypted IndexedDB vault with passphrase and WebAuthn PRF option; session-only mode; base-URL binding enforced at call time; panic wipe; last-4 display. Future authorized account tokens share the protected boundary: separate multiple-account isolation, provider/issuer/destination binding, expiry/refresh serialization, safe revoke/disconnect/local deletion and no unnecessary conversation-history scopes.
Acceptance: unit and integration tests; automated scan that keys and delegated tokens never appear in logs, events, exports, errors or unrelated renderer state; account isolation, concurrent refresh and revoke tests; independent security review. Delegated login still requires M2-014 GO.

### [ ] M2-009 Routing, fallback, circuit breaker, concurrency limits
Depends on: existing registry · Context: docs/03 sections 3 and 5
Requirements: tier routing with fallback announcement events; per-provider concurrency and rate-limit handling; retry with jitter honoring `retry-after`; circuit breaker; minimum-capability gates for quality-critical tasks. Represent subscription allowances, included credits, **additional paid credits**, separately billed API and unknown billing as distinct route classes. Obtain **affirmative specific consent before any new billing mode or additional charge**, including retries, repair, cloud embeddings and background work. Never silently change accounts or enter a paid mode; `localModelsOnly` overrides every cloud fallback.
Acceptance: fault-injection tests (429, mid-stream disconnect, slow stream, denied inference permission, spent allowance, unknown billing); fallback is never silent or unexpectedly paid.

### [ ] M2-010 Embedding adapter and local embeddings
Depends on: M0-004 · Requirements: `EmbeddingAdapter` port; local default model via ONNX/Transformers.js (web) and native option (desktop); batch and cancel; dimension metadata.
Acceptance: deterministic embedding tests; offline operation; speed benchmark recorded.

### [ ] M2-011 Embedded llama.cpp runtime (desktop)
Depends on: M0-009, ADR-0007 · Context: docs/03 section 8.2
Requirements: managed sidecar (start/stop/health, random port, session token), model manager (catalog, add GGUF, download with resume and SHA-256 verification), hardware detector and recommendations, grammar/JSON-schema constrained decoding hook, memory/log visibility.
Acceptance: end-to-end test on at least two OSes; resource cleanup on exit; corrupted download is rejected.

### [ ] M2-012 Model readiness test (certification)
Depends on: M0-010, M2-002 · Context: docs/03 section 9
Requirements: fast battery (structured output, instruction following, anchor grading, latency) producing capability flags and Full/Reduced/Unavailable per feature plus tier recommendations; results stored as events (`model.readiness_tested`).
Acceptance: reference models yield stable results across runs; weak models degrade features honestly.

### [ ] M2-013 Provider management UI
Depends on: M0-003, M2-006, M2-008, M2-012 · Context: docs/01 section 2 (Models)
Requirements: add/test/remove providers, capability display, tier routing editor, data-destination and billing-mode badges, local-only mode, usage ledger, local server detection, model manager screen, friendly error states and consented additional paid use when applicable.
Acceptance: UX checklist passed; a11y clean; Playwright flow for a local and cloud provider, identity-only state, no unconsented paid fallback and official-account disconnect where implemented.

### [ ] M2-014 Account-flow investigation (gated)
Depends on: none · Context: ADR-0006
Requirements: human-led investigation of official third-party sign-in **and included subscription-funded inference**, separately evaluating OpenAI SIWC/open-source client terms and Anthropic consumer/Console linked billing/Agent SDK terms. Record app registration, platform eligibility, identity vs inference scopes, allowance, billing, revocation, legal/privacy and primary docs in ADR-0006. **No delegated provider code until independent human security/terms GO.**
Acceptance: dated GO/CONDITIONAL/NO-GO per vendor with primary-source evidence and unresolved questions. An investigated NO-GO/CONDITIONAL is a valid M2-014 outcome: **verified Lyceum eligibility is required for a provider-specific implementation GO, not to conclude the investigation**. API-key and local alternatives remain usable.

### [ ] M2-015 Official delegated-account provider adapter (separately gated)
Depends on: provider-specific M2-014 human GO, M2-001, M2-008, M2-009 · Context: docs/03 section 6.1, ADR-0006
Requirements: only registered officially eligible Lyceum clients, system-browser authorization with state+PKCE, issuer/audience and callback validation, minimal identity and separate inference permission, vault/refresh/revocation, multiple account selection, secure destination binding, consented billing-mode routing and disconnect. Reuse existing `accountProviderIntegrations` default-OFF flag, never duplicate it. No scraping/session extraction, borrowed client credentials or unrelated WebView network permissions.
Acceptance: independently reviewed official terms, legal/security approval, the shared provider-adapter contract suite and vendor-specific integration proof, plus automated refusal on identity-only access, exhausted subscription/credits, expired/revoked grants, wrong account/destination, paid fallback without consent and `localModelsOnly` override. Not an M0 implementation.
