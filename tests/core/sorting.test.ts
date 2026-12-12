import { describe, expect, it } from "vitest";
import {
	bubbleSort,
	compareCashEntries,
	compareStudentSummaries,
} from "../../src/lib/core/sorting";
import type { CashEntry, StudentSummary } from "../../src/lib/core/types";

function makeSummary(
	nim: string,
	name: string,
	totalCash: number,
	entryCount: number,
): StudentSummary {
	return {
		student: {
			id: nim,
			nim,
			name,
			contact: "081234567890",
			createdAt: "2026-12-01T00:00:00.000Z",
			updatedAt: "2026-12-01T00:00:00.000Z",
		},
		entries: [],
		totalCash,
		entryCount,
	};
}

describe("bubbleSort", () => {
	it("handles empty, single, sorted, reversed, and duplicate arrays without mutating input", () => {
		expect(bubbleSort([], (a: number, b: number) => a - b)).toEqual([]);
		expect(bubbleSort([42], (a, b) => a - b)).toEqual([42]);

		const original = [5, 1, 4, 2, 4, 3];
		const sorted = bubbleSort(original, (a, b) => a - b);
		expect(sorted).toEqual([1, 2, 3, 4, 4, 5]);
		expect(original).toEqual([5, 1, 4, 2, 4, 3]);
	});

	it("sorts student summaries by totalCash descending and name ascending", () => {
		const items = [
			makeSummary("240101010002", "Citra", 20000, 1),
			makeSummary("240101010001", "Andi", 50000, 2),
			makeSummary("240101010003", "Budi", 30000, 2),
		];

		const byTotalDesc = bubbleSort(items, (a, b) =>
			compareStudentSummaries(a, b, "totalCash", "desc"),
		);
		expect(byTotalDesc.map((s) => s.student.name)).toEqual(["Andi", "Budi", "Citra"]);

		const byNameAsc = bubbleSort(items, (a, b) => compareStudentSummaries(a, b, "name", "asc"));
		expect(byNameAsc.map((s) => s.student.name)).toEqual(["Andi", "Budi", "Citra"]);
	});

	it("sorts cash entries by date and amount", () => {
		const entries: CashEntry[] = [
			{
				id: "1",
				studentId: "s1",
				title: "Kas 2",
				amount: 30000,
				date: "2026-12-08",
				createdAt: "2026-12-08T00:00:00.000Z",
				updatedAt: "2026-12-08T00:00:00.000Z",
			},
			{
				id: "2",
				studentId: "s1",
				title: "Kas 1",
				amount: 10000,
				date: "2026-12-01",
				createdAt: "2026-12-01T00:00:00.000Z",
				updatedAt: "2026-12-01T00:00:00.000Z",
			},
		];

		const byDateAsc = bubbleSort(entries, (a, b) => compareCashEntries(a, b, "date", "asc"));
		expect(byDateAsc.map((e) => e.id)).toEqual(["2", "1"]);

		const byAmountDesc = bubbleSort(entries, (a, b) =>
			compareCashEntries(a, b, "amount", "desc"),
		);
		expect(byAmountDesc.map((e) => e.id)).toEqual(["1", "2"]);
	});
});
