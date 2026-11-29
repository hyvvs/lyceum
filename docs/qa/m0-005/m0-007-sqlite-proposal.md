# M0-007 dependency-aware SQLite architecture and implementation gate

**Architecture refinement published for review on 2026-11-29; M0-007 still NOT IMPLEMENTED OR ACCEPTED.** The owner now authorizes technical M0–M9 work independently of unfinished visual rounds. This amends the previous sequencing prohibition, not the accepted `Storage` API, dependency/security controls, or release gates. Implement only after this architecture publication is independently reviewed and accepted on protected main, in a new scoped branch. Dependencies remain M0-006 (completed), M0-004 (usable development foundation with human acceptance deferred) and M0-005 (verified Tauri technical foundation with remaining physical/manual obligations).

## Actual basis available from M0-005

- Tauri v2 has a real window and app-data-directory IPC, with trusted origin/window validation. The native directory path is *not* a general file API. Windows is locally built and the hosted macOS+Windows matrix is configured. No Tauri SQLite plugin, provider, sidecar or model SDK has been approved/added in this slice.
- `packages/storage` has existing in-memory `Storage` with reusable contracts in `src/contracts/{events,content-projections,transactions,serialization}.contract.ts`. `packages/core` defines the stable append-only event envelope, deterministic replay and user settings events. M0-007 should reuse these, not make subject-aware `core` changes.
- Existing native IPC commands do **not** expose arbitrary file handles and may not be reused for raw SQL. A new reviewed, narrowly typed persistence service contract and capability review are required before any DB/file IPC is introduced.

## Implementation slices, each with red/green tests

1. **Port baseline and data scope.** Inventory current `Storage` methods and exact canonical JSON validation semantics. Design a new stable backend adapter for native and web, with no new fields in historical events or consent changes. Agree explicitly on db name/namespace, Windows/mac native file ACLs, lock policy, error taxonomy, Unicode handling, transaction ordering, and cancellation before touching disk. No DB connection to a live learner yet.
2. **Native SQLite storage behind Rust command boundary or a secure worker-owned adapter.** Choose an audited Rust SQLite crate with reviewed build/runtime licenses and a deterministic lockfile. Open the DB only inside Tauri's app-scoped private data location; deny path traversal, symlinks/reparse points, arbitrary SQL, and any renderer-supplied disk path. Support one-writer transactions, immutable event inserts, unique IDs, canonical duplicate rejection, paging and bounded content/projection reads. Use parameterized statements, explicit WAL/locking and corruption/recovery policy. **No Tauri plugin without separate task-card authorization.**
3. **WASM SQLite + OPFS in the web engine/storage worker.** Test secure origin, worker isolation and availability of OPFS/lock primitives on supported browsers; record actual cross-browser support and fallback design (IndexedDB only if approved based on evidence). Do not block native behind absent OPFS hardware; do not pretend a memory-only fallback provides persistence.
4. **Versioned migration harness.** Deterministic forward-only SQL migrations and snapshot DB fixtures from every *released* schema; test crash/restart/transaction atomicity, old event versions/upcasters, no silent historical mutation, idempotent import, conflicts and derived projection rebuild. Do not place real learner records in test artifacts.
5. **Performance and release evidence.** Replay 100,000 synthetic immutable events on designated reference OS/storage, measure p95 append under **10ms**, report hardware/dataset/sample definition and cold/warm behavior. Run common contract suite against both backends, browser PWA/Worker tests, architecture/security/privacy reviews, whole dependency license audit and native macOS/Windows CI. Any unsupported devices/OPFS paths are stated **NOT RUN**, never PASS/N/A by inference.

## Acceptance/owner decisions before M0-007 PR

- Public or persistent IPC interface, new DB dependencies and license/security review require a separately scoped plan and authorization (this document makes no code or dependency choice).
- Resolve M0-005 native trust/CI and permission issues actually used by the SQLite adapter; do not wait for deferred unrelated human accessibility research to start independent technical spikes.
- Preserve `packages/core` subject-agnostic, no model/provider code in storage, no credentials in DB/export, no automatic sync/telemetry.
- Revisit the genuine OPFS support and R5 risk, persistence/storage migration ADR and the existing documented event-deletion privacy exception before claiming milestone completion.

## Consolidated owner directive traceability (2026-11-29)

This table maps the recovered original directive from `.git/m0-005-supplementary-architecture-directive-2026-11-27.md` into **existing** canonical authorities, with no duplicate public interfaces or speculative migrations. An entry saying `specified` means a requirement exists, **not** an implemented feature.

| Scope | Earlier authority | Newly explicit gap / revised authority | Acceptance owner and objective proof | Remaining gate |
| --- | --- | --- | --- | --- |
| Native/OPFS SQLite, forward migrations | docs/02 §5, docs/09 §5, Storage port | docs/02 M0-007 refinement; docs/09 §5; tasks/M0 M0-007 | Shared contract; old-version snapshots; reboot/kill recovery; indexed 100k events, p95<10ms | Choose audited adapters and resolve synchronous callback bridge; independent security/ADR review |
| Browser persistence/quota/multi-tab | docs/17 R5; docs/02 §3 | docs/02 M0-007; tasks/M0 M0-007 | Real secure-origin OPFS, worker-lock, quota/eviction/private mode and fallback matrix | No implicit memory fallback; separate IndexedDB fallback decision |
| Managed originals, dedup and reference GC | docs/08 intake, docs/09 Material | docs/02 M0-007, docs/09 §3, tasks/M0 M0-007 | Streaming hash; identity/version/refcount; interruption, duplicate, disk-full/orphan/missing/corrupt/delete recovery | Filesystem/OPFS publish protocol, narrow private native API; no full M5 ingestion |
| Large libraries and portability | docs/02 §11, docs/09 §6 | docs/09 §§5–7, tasks/M0, docs/17 R5 | Indexed 100/1k/10k metadata; bounded memory; streaming export/restore/tamper test | Hardware measurements and retention policy |
| Extraction, media/citations, retrieval | docs/08; M5 backlog | docs/08 §§3–9, tasks/BACKLOG M5 | Resumable checkpoint, audio/video anchors, model/version/dimension of embeddings, invalidation and citation to exact version | M5 dependency/format/rights approval; not implemented in M0 |
| Encryption, deletion and future sync | docs/09 §7, docs/16, M9 | docs/09 §§6–7, docs/16 §§5/10, tasks/BACKLOG M9 | Coverage includes originals/indexes/cache/backups, ref-aware deletion; portable rebuild | Key choice, rights review, limits of secure erasure; no present encryption/sync claim |
| Delegated provider subscriptions | docs/03 §6, ADR-0006, M2-014 | docs/03 §6.1, ADR-0006 log, tasks/M2 M2-014/015, docs/13 M2 and M7 | Human vendor eligibility GO/NO-GO; official identity + separately consented inference, billing and denial tests | No provider registration, app eligibility or adapter approval; no silent paid fallback |

**Unresolved Storage-contract design conflict:** `packages/core/src/storage.ts` requires a trusted synchronous callback with transaction-local synchronous reads, immutable snapshot reads and poison-on-invalid operations. A renderer-to-Rust asynchronous Tauri `invoke` cannot expose that synchronous transactional handle directly. Prove a compatible synchronous trusted worker/host-side execution design and its security consequences before native adapter code is called contract-compatible. No public `Storage` change is approved by a documentation update.
