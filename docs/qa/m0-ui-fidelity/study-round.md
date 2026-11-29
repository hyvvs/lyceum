# Study session visual round — owner review pending

**Branch:** `m0/ui-fidelity` → existing [Draft PR #34](https://github.com/hyvvs/lyceum/pull/34), base `main`. No merge or release. **Today** approved reference direction remains; its dead future navigation/search/profile chrome was removed on owner's explicit instruction, then Study navigation and the Start session action were wired to real `/study` behavior.

## Real web production screenshot bundle

All screenshots in `screens/` are 1440 × 900 Chromium viewport captures from a freshly built `apps/web/dist` launched with `pnpm --filter @lyceum/web preview --host 127.0.0.1 --port 4173 --strictPort`. They are **not Storybook screenshots**.

| Screenshot | Route and state |
| --- | --- |
| [Study default](screens/study-session-default-production-1440x900.png) | `/study` — plan, Lyceum guide conversation, concept pane, empty learner answer |
| [Study mid-answer](screens/study-session-mid-answer-production-1440x900.png) | `/study` — one successful scripted guided check, learner bubble and feedback |
| [Study completed](screens/study-session-completed-production-1440x900.png) | `/study` — all three checks matched, review state, restart available |
| [Today current](screens/today-study-round-production-1440x900.png) | `/` — implemented Study navigation, no disabled future sections |

Replay: `node scripts/capture-study-round.mjs`. [Evidence JSON](screens/study-round-capture-evidence.json) records HTTP 200, exact viewport, equal-height 626px three-pane bounding boxes, width 1440, zero browser page errors and zero external requests, for each capture. The Cole `WebP` is served from the production build; no apartment image, independent fixture screen or extra look stylesheet was introduced.

## Product and interaction assessment — unapproved

`apps/web/src/study-session.tsx` is a real TanStack production route using `@lyceum/ui` `GlassPanel`, `GlassCard`, `ChatBubble`, `Input`, `Button`, `SegmentedControl`, `Chip` and `Icon`. Left = 3-step plan with counts and segmented selection; center = tutor-style scrollable scripted conversation with persistent visible answer composer; right = stage-aware concept lens and real next/restart actions. Genuine local state transitions, focus/skip, empty answers, wrong and matching guided patterns, hint toggling, answer clearing, completion invalidation on answer changes, checkpoint restart and Today navigation are tested. This is **not an AI model session** and nothing is persisted or sent to a provider.

The visual rubric in `docs/20-ui-fidelity-brief.md` is **not scored as a passing/accepted result** here. Owner has not reviewed or approved these four screenshots; the independent read-only reviewer found issues in the first iteration (answer-revealing placeholders, loose checker, clipped footer, phone chip hidden and temporary overflow), which were corrected or documented as follow-ups. Desktop physical compositor and sampled text contrast have not been certified. A screenshot-based visual approval is explicitly separate from launch accessibility sign-off.

## Accessibility triage and disposition

Reproduce `node scripts/audit-crystal-axe-incomplete.mjs`; inspect [fresh axe evidence](axe-incomplete-recheck.json). Representative Select closed/open, Tooltip, visually-hidden, Today production and Study production each reported **zero axe violations**; this does not imply a WCAG pass. After removing generic-div `aria-label` and adding semantic regions, **Today and Study each have zero `aria-prohibited-attr` unresolved nodes**. Incomplete: Today `color-contrast` 50 nodes, Study `color-contrast` 62 nodes, Select closed two non-text/gradient contrast nodes, Select open one contrast node and one `bypass` landmark node, visually-hidden one label/name mismatch; Tooltip sample none. These are evidence gaps rather than automatically passing or automatically blocking owner visual judgment.

**Agent-measurable issue cards** (required for launch, not for visual owner review): [#35](https://github.com/hyvvs/lyceum/issues/35) sampled text contrast over glass pixels; [#36](https://github.com/hyvvs/lyceum/issues/36) sampled non-text control/icon contrast; [#37](https://github.com/hyvvs/lyceum/issues/37) Select overlay landmark/bypass. **Human-only pre-launch checks** are in [`docs/qa/pre-launch-manual-accessibility.md`](../pre-launch-manual-accessibility.md): screen reader, manual keyboard pass, GPU compositor frame time and OS physical fallbacks.

## Review and hold

**Final verification:** `pnpm verify` passed (509 unit tests, one historical skip; 29/29 deterministic rules, 30 scenario-quality cases explicitly incomplete); `pnpm test:web` 10/10 passed, `pnpm storybook:build` and production web build passed. Full `pnpm test:ui` final rerun **134 passed, one historical skip, 503/503 required axe states exercised**. The first full UI run had one transient axe-addon collision (`Axe is already running`) in the shared-controls test; the independent scan now narrowly retries that concurrent addon collision without filtering any axe violations. These test outcomes are not a visual-acceptance score or WCAG certificate.

Independent `worker-40` read-only pass inspected four production PNGs and called out first-iteration functional and layout blockers. Follow-up patches removed solution placeholders, tightened scripted rubric heuristics, removed full worked answers for wrong submissions, made the mobile `Demo data` chip visible, made the transcript a semantic/focusable scroll region and removed redundant clipped footer. Recheck final screenshots, CSS and regression before owner review; the reviewer has **not** signed off this final iteration. The owner's explicit dead-control removal overrides historic pixel-freeze assumptions about header chrome; do not present past pre-cleanup Today pixel comparisons as current preservation evidence.

**HOLD:** owner visual approval is pending. **Do not start Sources**, mark PR ready, merge PR #34 or #33, change native security, attach a live provider, persist responses or ship binaries.
