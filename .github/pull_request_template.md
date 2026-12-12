## Ringkasan Perubahan

- Deskripsikan masalah, perubahan modul, dan dampak terhadap fitur Arca.

## Checklist Author

- [ ] Mengikuti konvensi di `AGENTS.md`, `DESIGN.md`, `GLOSSARY.md`, dan `CONSTRAINTS.md`
- [ ] Menulis atau memperbarui automated test di `tests/` (termasuk regression test bila bug fix)
- [ ] Memastikan tidak ada komentar kode, emoji, `<select />`, atau global JS variable
- [ ] Memperbarui `README.md` atau `docs/adr/` jika ada perubahan arsitektur

## Checklist Reviewer & Quality Gate

- [ ] `pnpm check` (0 error, 0 warning)
- [ ] `pnpm lint` (0 error, 0 warning)
- [ ] `pnpm format:check` lolos
- [ ] `pnpm test` seluruh test & `axe-core` lulus
- [ ] `pnpm build` menghasilkan bundle produksi & PWA tanpa error
