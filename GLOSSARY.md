# Domain Glossary: Arca

- **Student (`Mahasiswa`)**: Registered class member owning cash entries, identified by a unique 12-digit numeric `nim`, `name`, and `contact`.
- **CashEntry (`Sub-data Kas`)**: Paid cash deposit record belonging to one `Student`, containing `title`, `amount` (positive integer IDR), and `date` (`YYYY-MM-DD`).
- **TreasuryBalance (`Informasi Saldo`)**: Derived income-only summary across all cash entries (`totalBalance`, `totalStudents`, `totalEntries`, `averagePerStudent`).
- **TransactionLog (`Riwayat Transaksi`)**: Chronological audit entry recording student CRUD, cash entry CRUD, and JSON import operations.
- **PrivacyMask (`Privasi Angka`)**: Global display toggle replacing rendered Rupiah amounts with `Rp ••••••` without mutating stored values.
- **ImportMode (`Mode Impor JSON`)**: Choice between `replace` (overwrite all records) and `merge` (upsert by 12-digit `nim`) after schema and regex validation.
