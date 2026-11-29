# ADR-0006: Provider account policy (ChatGPT / Claude consumer accounts)

- Status: accepted (policy); implementation gated
- Date: 2026-11-21

## Context
Learners want to "connect their ChatGPT account directly." Consumer subscriptions are not APIs. Third-party access typically needs an official delegated-access flow; unofficial approaches (session cookies, scraped tokens, reverse-engineered endpoints) violate vendor terms, break unpredictably, and put learner accounts and data at risk.

## Decision
1. Preserve **API keys and local inference** as durable alternatives; prioritize officially eligible existing subscription use only where documented, registered and permitted.
2. **Never** implement unofficial access to consumer subscriptions.
3. Implement an account-based adapter **only** when the vendor documents an official third-party sign-in or delegated-access flow, and only after a human verifies Lyceum's own eligibility, vendor terms and a **separate authorized inference and billing permission**. Identity sign-in does not confer inference entitlement.
4. Such adapters use standard OAuth with PKCE, minimal scopes, secure token storage (same vault rules as keys), and sit behind a feature flag.
5. The UI explains the options honestly ("Use an API key" with setup help; "Sign in" where officially supported), distinguishing local, verified free/subscription/included allowance, separately billed API/credits, and unknown cost. No silent paid fallback or account change; consent is required for new charges; `localModelsOnly` always overrides cloud routes.

## Consequences
+ Safe, honest, durable. - Some learners expect "just log in with ChatGPT"; we provide clear guidance and OpenAI-compatible/local alternatives instead.

## Verification log

**2026-11-29 — preliminary primary-source discovery; neither vendor is a human GO for Lyceum and no delegated connector is implemented:**

- **OpenAI / Sign in with ChatGPT — CONDITIONAL.** Official [SIWC documentation](https://developers.openai.com/siwc), [open-source token sharing](https://developers.openai.com/siwc/token-sharing-open-source), [models and inference](https://developers.openai.com/siwc/token-sharing-open-source/models-and-inference), [errors and recovery](https://developers.openai.com/siwc/token-sharing-open-source/errors-and-recovery) and [plan-use help](https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites) describe gated official delegated identity and supported inference for eligible participating clients and plans. **Not verified:** Lyceum's client registration/approval, legal and commercial eligibility, desktop versus hosted-browser restrictions, exact authorized scopes/models/quotas, consent UX and billing. Do not reuse unrelated third-party client credentials or assume ChatGPT plan billing pays an API bill.
- **Anthropic — NO-GO for treating Console linked billing as consumer-subscription reuse; CONDITIONAL for separately billable Console integrations.** Official [linked Console account instructions](https://support.claude.com/en/articles/18467148-use-your-claude-platform-account-in-a-third-party-app) distinguish Console organization billing from Claude consumer subscriptions. [Claude Agent SDK plan instructions](https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan) concern a separately scoped SDK flow, not automatic permission for general Lyceum tutoring inference. No consumer allowance or delegated adapter can be inferred.

**Outstanding human decision:** recheck current provider terms and app eligibility from official primary documentation; perform independent policy/security review, billing and privacy-consent review, OAuth platform/callback review and contract/failure tests before changing the official account feature flag or enabling any inference. No account registration, provider entitlement, paid route or delegated connection is claimed.
