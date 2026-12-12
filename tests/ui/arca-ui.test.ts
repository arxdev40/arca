import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import axe from "axe-core";
import { afterEach, describe, expect, it } from "vitest";
import App from "../../src/App.svelte";
import { createInMemoryStorageAdapter } from "../../src/lib/storage/storageAdapter";

afterEach(() => {
	cleanup();
});

describe("Arca UI & Accessibility", () => {
	it("renders dashboard, adds student and cash entry, toggles privacy, and collapses detail", async () => {
		const adapter = createInMemoryStorageAdapter({
			students: [
				{
					id: "s-1",
					nim: "240101010001",
					name: "Alya Putri",
					contact: "081234567890",
					createdAt: "2026-12-01T00:00:00.000Z",
					updatedAt: "2026-12-01T00:00:00.000Z",
				},
			],
			cashEntries: [
				{
					id: "c-1",
					studentId: "s-1",
					title: "Kas Minggu 1",
					amount: 25000,
					date: "2026-12-10",
					createdAt: "2026-12-10T00:00:00.000Z",
					updatedAt: "2026-12-10T00:00:00.000Z",
				},
			],
		});

		const { container } = render(App, { props: { adapter } });

		await waitFor(() => {
			expect(screen.getByText("Alya Putri")).toBeTruthy();
		});

		expect(screen.getByRole("heading", { name: /Rp 25\.000/ })).toBeTruthy();

		const expandButton = screen.getByRole("button", { expanded: false, name: /Alya Putri/ });
		expect(expandButton.getAttribute("aria-expanded")).toBe("false");
		await fireEvent.click(expandButton);
		expect(expandButton.getAttribute("aria-expanded")).toBe("true");
		expect(screen.getByText("Kas Minggu 1")).toBeTruthy();

		const privacyButton = screen.getByRole("button", { name: /Privasi/i });
		await fireEvent.click(privacyButton);
		await waitFor(() => {
			expect(screen.getAllByText(/Rp ••••••/).length).toBeGreaterThan(0);
		});

		const showButton = screen.getByRole("button", { name: /Tampilkan/i });
		await fireEvent.click(showButton);

		await fireEvent.click(screen.getByRole("button", { name: "Tambah Mahasiswa" }));
		const nimInput = screen.getByLabelText("NIM (12 Digit Angka)");
		expect(screen.getByText("Hanya angka, tepat 12 digit.")).toBeTruthy();
		const nameInput = screen.getByLabelText("Nama Lengkap");
		const contactInput = screen.getByLabelText("Kontak (HP Indonesia / Email)");

		await fireEvent.input(nimInput, { target: { value: "240101010002" } });
		expect(screen.queryByText("Hanya angka, tepat 12 digit.")).toBeNull();
		await fireEvent.input(nameInput, { target: { value: "Budi Santoso" } });
		await fireEvent.input(contactInput, { target: { value: "081299998888" } });
		await fireEvent.click(screen.getByRole("button", { name: "Simpan Mahasiswa" }));

		await waitFor(() => {
			expect(screen.getByText("Budi Santoso")).toBeTruthy();
		});

		await fireEvent.click(screen.getAllByRole("button", { name: "Catat Kas" })[1]!);
		const titleInput = screen.getByLabelText("Nama Kas / Iuran");
		const amountInput = screen.getByLabelText("Nominal (Rp)") as HTMLInputElement;
		await fireEvent.input(titleInput, { target: { value: "Kas Februari" } });
		await fireEvent.input(amountInput, { target: { value: "150000" } });
		expect(amountInput.value).toBe("150.000");

		const dateTrigger = screen.getByRole("button", { name: "Tanggal Setoran" });
		await fireEvent.click(dateTrigger);
		expect(screen.getByRole("dialog", { name: "Pilih tanggal setoran" })).toBeTruthy();
		await fireEvent.click(screen.getByRole("button", { name: "Hari Ini" }));
		await fireEvent.click(screen.getByRole("button", { name: "Simpan Kas" }));

		await waitFor(() => {
			expect(screen.getByText("Kas Februari")).toBeTruthy();
		});

		const results = await axe.run(container, {
			rules: {
				"color-contrast": { enabled: false },
			},
		});
		const criticalOrSerious = results.violations.filter(
			(v) => v.impact === "critical" || v.impact === "serious",
		);
		expect(criticalOrSerious).toEqual([]);
	});

	it("opens delete confirmation modal before removing student", async () => {
		const adapter = createInMemoryStorageAdapter({
			students: [
				{
					id: "s-1",
					nim: "240101010001",
					name: "Citra Dewi",
					contact: "081234567890",
					createdAt: "2026-12-01T00:00:00.000Z",
					updatedAt: "2026-12-01T00:00:00.000Z",
				},
			],
		});

		render(App, { props: { adapter } });

		await waitFor(() => {
			expect(screen.getByText("Citra Dewi")).toBeTruthy();
		});

		await fireEvent.click(screen.getByRole("button", { name: "Hapus Citra Dewi" }));
		expect(screen.getByRole("alertdialog")).toBeTruthy();
		await fireEvent.click(screen.getByRole("button", { name: "Ya, Hapus Permanen" }));

		await waitFor(() => {
			expect(screen.queryByText("Citra Dewi")).toBeNull();
		});
	});

	it("supports keyboard navigation on custom Combobox", async () => {
		const adapter = createInMemoryStorageAdapter();
		render(App, { props: { adapter } });

		const combobox = screen.getByRole("combobox", { name: "Filter Status Kas" });
		await fireEvent.keyDown(combobox, { key: "ArrowDown" });
		expect(combobox.getAttribute("aria-expanded")).toBe("true");
		await fireEvent.keyDown(combobox, { key: "ArrowDown" });
		await fireEvent.keyDown(combobox, { key: "Enter" });
		expect(combobox.getAttribute("aria-expanded")).toBe("false");
		expect(combobox.textContent).toContain("Sudah Menyetor");
	});

	it("opens mobile drawer menu on toggle", async () => {
		const adapter = createInMemoryStorageAdapter();
		render(App, { props: { adapter } });

		const menuToggle = screen.getByRole("button", { name: "Buka menu navigasi" });
		expect(menuToggle.getAttribute("aria-expanded")).toBe("false");
		await fireEvent.click(menuToggle);
		expect(menuToggle.getAttribute("aria-expanded")).toBe("true");
		expect(
			screen.getAllByRole("button", { name: "Ekspor JSON" }).length,
		).toBeGreaterThanOrEqual(1);
	});

	it("clears all storage data after confirmation modal", async () => {
		const adapter = createInMemoryStorageAdapter({
			students: [
				{
					id: "s-1",
					nim: "240101010001",
					name: "Dina Rahma",
					contact: "081234567890",
					createdAt: "2026-12-01T00:00:00.000Z",
					updatedAt: "2026-12-01T00:00:00.000Z",
				},
			],
			cashEntries: [
				{
					id: "c-1",
					studentId: "s-1",
					title: "Kas Awal",
					amount: 50000,
					date: "2026-12-10",
					createdAt: "2026-12-10T00:00:00.000Z",
					updatedAt: "2026-12-10T00:00:00.000Z",
				},
			],
		});

		render(App, { props: { adapter } });

		await waitFor(() => {
			expect(screen.getByText("Dina Rahma")).toBeTruthy();
		});

		await fireEvent.click(screen.getByRole("button", { name: "Hapus Semua" }));
		expect(screen.getByRole("alertdialog")).toBeTruthy();
		expect(screen.getByText(/seluruh data tersimpan/i)).toBeTruthy();
		await fireEvent.click(screen.getByRole("button", { name: "Ya, Hapus Permanen" }));

		await waitFor(() => {
			expect(screen.getByText("Belum ada data mahasiswa")).toBeTruthy();
		});
		expect(screen.getByRole("heading", { name: /Rp 0/ })).toBeTruthy();
	});
});
