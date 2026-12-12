import type {
	CashEntry,
	CashSortField,
	SortDirection,
	StudentSortField,
	StudentSummary,
} from "./types";

export function bubbleSort<T>(items: readonly T[], compare: (left: T, right: T) => number): T[] {
	const result = [...items];
	const length = result.length;

	for (let pass = 0; pass < length - 1; pass += 1) {
		let swapped = false;
		for (let index = 0; index < length - 1 - pass; index += 1) {
			const current = result[index];
			const next = result[index + 1];
			if (current !== undefined && next !== undefined && compare(current, next) > 0) {
				result[index] = next;
				result[index + 1] = current;
				swapped = true;
			}
		}
		if (!swapped) {
			break;
		}
	}

	return result;
}

export function compareStudentSummaries(
	left: StudentSummary,
	right: StudentSummary,
	field: StudentSortField,
	direction: SortDirection,
): number {
	let comparison = 0;

	if (field === "name") {
		comparison = left.student.name.localeCompare(right.student.name, "id", {
			sensitivity: "base",
		});
	} else if (field === "nim") {
		comparison = left.student.nim.localeCompare(right.student.nim, "id");
	} else if (field === "totalCash") {
		comparison = left.totalCash - right.totalCash;
	} else {
		comparison = left.entryCount - right.entryCount;
	}

	if (comparison === 0) {
		comparison = left.student.nim.localeCompare(right.student.nim, "id");
	}

	return direction === "asc" ? comparison : -comparison;
}

export function compareCashEntries(
	left: CashEntry,
	right: CashEntry,
	field: CashSortField,
	direction: SortDirection,
): number {
	let comparison = 0;

	if (field === "date") {
		comparison = left.date.localeCompare(right.date);
	} else if (field === "amount") {
		comparison = left.amount - right.amount;
	} else {
		comparison = left.title.localeCompare(right.title, "id", { sensitivity: "base" });
	}

	if (comparison === 0) {
		comparison = left.createdAt.localeCompare(right.createdAt);
	}

	return direction === "asc" ? comparison : -comparison;
}
