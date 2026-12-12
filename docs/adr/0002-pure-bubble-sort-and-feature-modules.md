# ADR-0002: Pure Bubble Sort and Separated Feature Modules

- **Status:** Accepted
- **Date:** 2026-12-11

## Context

Arca requires an explicit Bubble Sort implementation, regex validation, `try-catch` error handling, and clean separation for every major feature.

## Decision

Implement a non-mutating generic `bubbleSort<T>(items, compare)` in `src/lib/core/sorting.ts` and isolate each domain capability into dedicated modules under `src/lib/features/` (`students.ts`, `cashEntries.ts`, `transfer.ts`, `history.ts`).

## Consequences

- Every feature is independently testable without DOM or IndexedDB coupling.
- Sorting behavior is uniform across student lists and nested cash entry lists.
