# Arca

Aplikasi web catatan kas kelas offline-first berbasis Svelte 5, TailwindCSS v4, TypeScript, dan IndexedDB (`idb`).

## Fitur Utama

- CRUD data mahasiswa (`NIM` 12 digit angka, nama, kontak) dan sub-data kas (`nama`, `nominal`, `tanggal`)
- Detail kas mahasiswa dengan collapse/expand serta searching, filtering, dan Bubble Sort eksplisit
- Informasi saldo kas masuk dan riwayat transaksi kronologis
- Validasi regex realtime dan penanganan error terstruktur (`try-catch`)
- Mode privasi angka (`Rp ••••••`), ekspor JSON minified, laporan CSV (`;`), impor JSON (Timpa/Gabung), dan hapus semua data storage

## Arsitektur Modul

- `src/lib/core/`: tipe domain, validasi regex, Bubble Sort, query, format, dan utilitas motion
- `src/lib/storage/`: seam `TreasuryStorageAdapter`, implementasi `idb`, dan adapter in-memory
- `src/lib/features/`: modul terpisah untuk `students`, `cashEntries`, `transfer`, dan `history`
- `src/lib/state/`: controller Svelte 5 (`$state`, `$derived`) berbasis `setContext`/`getContext`
- `src/components/`: komponen atomik (`atoms/`, `molecules/`, `organisms/`)

## Perintah Pengembangan

```bash
pnpm dev
pnpm check
pnpm lint
pnpm format:check
pnpm test
pnpm build
```

## Definition of Done & Standar Code Review

Setiap perubahan wajib memenuhi [CONSTRAINTS.md](CONSTRAINTS.md), [AGENTS.md](AGENTS.md), [GLOSSARY.md](GLOSSARY.md), dan [DESIGN.md](DESIGN.md):

1. `pnpm check`, `pnpm lint`, dan `pnpm format:check` lulus dengan 0 error dan 0 warning.
2. Seluruh unit test, UI test, dan audit aksesibilitas `axe-core` pada `pnpm test` lulus.
3. Tidak ada komentar kode, emoji, variabel global JS, prop drilling, atau `<select />` native.
4. Perubahan arsitektural signifikan dicatat pada `docs/adr/`.
5. `pnpm build` menghasilkan bundle produksi dan service worker PWA (`base: './'`) tanpa error.
