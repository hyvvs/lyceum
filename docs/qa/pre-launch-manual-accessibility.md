# Lyceum — pre-launch human accessibility and hardware checklist

**Status:** deferred to pre-launch human QA, not automatically passed or waived. These evidence gaps do **not** block owner review of the Study visual round. They **do** remain acceptance gates for launch.

## Human-only checks

- [ ] Screen reader: Windows Narrator + NVDA and macOS VoiceOver, navigate Today and Study landmarks, controls, headings, radio checkpoint selection, focus return, live check feedback and tutor/learner speaker labels. Record browser/OS/AT versions and failures.
- [ ] Manual keyboard-only audit: tab order, visible focus, skip-to-content, Enter/Space, Esc and back navigation, segmented radio arrows, all conditional actions and 200% zoom. Confirm that no control traps focus. Record reproducible steps and keyboard maps.
- [ ] Actual GPU/compositor performance: benchmark glass backdrop filters and painted lighting on lower-end Windows hardware, macOS with reduced transparency, 60Hz/120Hz, long sessions and navigation. Measure p95 frame times, memory, first paint and scroll stutter with real hardware; record hardware/driver/browser.
- [ ] High-contrast / forced-colors / reduced-transparency verification with OS-level settings and physical display; perform human legibility review in dark/light conditions.

## Agent-measurable follow-ups (tracked separately)

1. Screenshot pixel-sampled text contrast over the actual rendered glass and painting, including mid-answer and completed Study, Today, hover and focus. Evaluate WCAG ratios for text/large text; add reproducible artifact reports.
2. Non-text contrast for active radio states, input borders, focus indicators, icons and graph semantics. Sample compositor output and report 3:1 thresholds where required, without interpreting unresolved axes as passes.
3. Isolated Storybook Select-open overlay bypass/landmark incomplete rule: validate the portal/overlay host, provide a real navigable page landmark or constrain the targeted scan to the interaction scope without hiding violations. Keep a report showing scope and remaining incomplete rules.

**Disposition:** automated axe's `incomplete` outcomes are recorded as *inconclusive*, not WCAG passes. These follow-ups are implementation tasks rather than a blocker on visual approval. Neither visual owner approval nor green Playwright alone certifies accessibility for launch.
