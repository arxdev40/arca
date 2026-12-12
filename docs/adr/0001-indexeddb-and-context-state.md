# ADR-0001: IndexedDB (`idb`) and Svelte Context State Without Backend

- **Status:** Accepted
- **Date:** 2026-12-11

## Context

Arca is an offline-first class treasury ledger operated by a single class treasurer in the browser without authentication or a backend server.

## Decision

Persist `students`, `cashEntries`, `transactionLogs`, and `preferences` in browser IndexedDB using `idb` behind a `TreasuryStorageAdapter` seam (`src/lib/storage/storageAdapter.ts`), with an `InMemoryStorageAdapter` for deterministic tests. Manage reactive UI state in Svelte 5 runes (`$state`, `$derived`) scoped via `setContext`/`getContext`.

## Consequences

- Zero global JavaScript variables and zero prop drilling.
- Full offline persistence across reloads with PWA support.
- JSON export/import serves as the backup and device-transfer mechanism.
