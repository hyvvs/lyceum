# apps/web — Today + Study application

The real browser and ordinary Tauri frontend render the owner-approved Today at `/` and a functional **local scripted guided Study session** at `/study`, using the same `@lyceum/ui` crystal components. Appearance settings open in Today's header. Unknown URLs display a not-found state. Unimplemented Sources, Plan, Models and Practice controls are **hidden**, not dead navigation. Storybook is a development surface only.

All headline metrics, mastery bars and session rows are clearly **Demo data**. Today `Start session` opens `/study`: three real plan/conversation/concept panes support local checkpoint selection, answers, pattern checks, hints and restart. These checks are **not** AI tutoring, real mathematical grading or persisted learner history. No source ingestion, model connection or stored learner evidence is implied.

From the repository root:

```powershell
corepack pnpm --filter @lyceum/web dev --port 5173
corepack pnpm --filter @lyceum/web build
corepack pnpm --filter @lyceum/web preview --port 4173 --strictPort
corepack pnpm test:web
corepack pnpm verify
node scripts/capture-live-today.mjs http://127.0.0.1:5173
node scripts/capture-live-today.mjs http://127.0.0.1:4173
```

The development server serves **current source**; preview serves the **last compiled** `apps/web/dist` production build. `pnpm test:web` requires a current production build, then exercises the application on 4173 in Chromium. Screenshots and browser evidence are saved under `docs/qa/m0-ui-fidelity/screens/`.

**Browser PWA / native split (ADR-0010):** ordinary `pnpm web:build` generates a browser-only install manifest and Workbox service worker using the owner's already accepted `vite-plugin-pwa@2.0.0` and temporary exact scoped Workbox/glob override. The precache contains bounded same-origin static app assets (including the Cole WebP), no runtime caching of learner, provider, API or source data. Offline navigation to **Today and Study** is exercised in real Chromium; activation does not force a surprise reload. The SW's `legacy-cache-cleanup.js` removes only old `lyceum-*` Cache Storage names; it never clears SQLite/OPFS/IndexedDB or unrelated caches. Updates from older Workbox registrations need a real online update check; support/eviction limitations are still to be documented before release. Running `pnpm --filter @lyceum/web build --mode desktop` produces **no** `sw.js` or `manifest.webmanifest` and retains native CSP/IPC boundaries.

The accepted Tauri security architecture, origin/request guards, and native capabilities remain unchanged. No installer or desktop binary was built or released by this web-only integration. Accessibility sign-off with real assistive technology and artwork license verification for external distribution remain separate approvals.
