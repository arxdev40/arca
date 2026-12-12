import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../src/App.svelte";
import { createInMemoryStorageAdapter } from "../../src/lib/storage/storageAdapter";

beforeEach(() => {
	Object.defineProperty(window, "matchMedia", {
		writable: true,
		value: vi.fn().mockImplementation((query: string) => ({
			matches: true,
			media: query,
			onchange: null,
			addListener: vi.fn(),
			removeListener: vi.fn(),
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
			dispatchEvent: vi.fn(),
		})),
	});
	window.location.hash = "#/";
});

afterEach(() => {
	cleanup();
	window.location.hash = "#/";
});

describe("Arca worst-case UI and edge cases", () => {
	it("renders long names, long emails, large Rupiah totals, and unpaid students cleanly", async () => {
		const adapter = createInMemoryStorageAdapter({
			students: [
				{
					id: "s-long",
					nim: "240101019999",
					name: "Aleksandra Wisniewska-Kowalczyk Suryaningrat",
					contact: "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
					createdAt: "2026-12-01T00:00:00.000Z",
					updatedAt: "2026-12-01T00:00:00.000Z",
				},
				{
					id: "s-short",
					nim: "240101010000",
					name: "Jo",
					contact: "081234567890",
					createdAt: "2026-12-01T00:00:00.000Z",
					updatedAt: "2026-12-01T00:00:00.000Z",
				},
			],
			cashEntries: [
				{
					id: "c-huge",
					studentId: "s-long",
					title: "Iuran Semesteran dan Dana Kegiatan Lapangan Angkatan 2026",
					amount: 125000000,
					date: "2026-12-11",
					createdAt: "2026-12-11T00:00:00.000Z",
					updatedAt: "2026-12-11T00:00:00.000Z",
				},
			],
		});

		render(App, { props: { adapter } });

		await waitFor(() => {
			expect(screen.getByText("Aleksandra Wisniewska-Kowalczyk Suryaningrat")).toBeTruthy();
		});

		expect(screen.getByRole("heading", { name: /Rp 125\.000\.000/ })).toBeTruthy();
		expect(screen.getByText("Belum menyetor")).toBeTruthy();
	});

	it("shows realtime regex validation errors on invalid NIM and returns 404 on unknown hash", async () => {
		const adapter = createInMemoryStorageAdapter();
		render(App, { props: { adapter } });

		await fireEvent.click(screen.getByRole("button", { name: "Tambah Mahasiswa" }));
		const nimInput = screen.getByLabelText("NIM (12 Digit Angka)");
		await fireEvent.input(nimInput, { target: { value: "12345ABC" } });

		expect(screen.getByRole("alert").textContent).toContain(
			"NIM harus berupa angka tepat 12 digit.",
		);
		await fireEvent.click(screen.getByRole("button", { name: "Batal" }));

		window.location.hash = "#/halaman-tidak-ada";
		await fireEvent(window, new HashChangeEvent("hashchange"));

		await waitFor(() => {
			expect(screen.getByRole("heading", { name: "Halaman tidak ditemukan" })).toBeTruthy();
		});
	});
});
