import { describe, expect, it } from "vitest";
import { formatThousandDots } from "../../src/lib/core/format";
import {
	parseNumericAmount,
	validateCashDraft,
	validateCashField,
	validateImportPayload,
	validateStudentDraft,
	validateStudentField,
} from "../../src/lib/core/validation";
import type { Student } from "../../src/lib/core/types";

const sampleStudent: Student = {
	id: "01J00000000000000000000001",
	nim: "240101010001",
	name: "Budi Santoso",
	contact: "081234567890",
	createdAt: "2026-12-01T00:00:00.000Z",
	updatedAt: "2026-12-01T00:00:00.000Z",
};

describe("regex validation for student", () => {
	it("accepts exact 12-digit numeric NIM", () => {
		expect(validateStudentField("nim", "240101010002", [sampleStudent])).toBeUndefined();
	});

	it("rejects NIM shorter or longer than 12 digits or containing letters", () => {
		expect(validateStudentField("nim", "24010101001")).toBeTruthy();
		expect(validateStudentField("nim", "2401010100012")).toBeTruthy();
		expect(validateStudentField("nim", "24010101000A")).toBeTruthy();
	});

	it("rejects duplicate NIM except when editing same student", () => {
		expect(validateStudentField("nim", "240101010001", [sampleStudent])).toContain(
			"sudah terdaftar",
		);
		expect(
			validateStudentField("nim", "240101010001", [sampleStudent], sampleStudent.id),
		).toBeUndefined();
	});

	it("validates Indonesian phone numbers and email contacts", () => {
		expect(validateStudentField("contact", "081234567890")).toBeUndefined();
		expect(validateStudentField("contact", "+6281234567890")).toBeUndefined();
		expect(validateStudentField("contact", "budi@kampus.ac.id")).toBeUndefined();
		expect(validateStudentField("contact", "12345")).toBeTruthy();
	});

	it("validates full student draft", () => {
		const valid = validateStudentDraft({
			nim: "240101010009",
			name: "Siti Aminah",
			contact: "085678901234",
		});
		expect(valid.valid).toBe(true);
		expect(valid.errors).toEqual({});
	});

	it("auto-formats numeric amount into xxx.xxx.xxx", () => {
		expect(formatThousandDots("150000")).toBe("150.000");
		expect(formatThousandDots("12500000")).toBe("12.500.000");
		expect(formatThousandDots("000abc")).toBe("");
	});
});

describe("regex validation for cash entry", () => {
	it("accepts valid title, positive integer amount, and valid calendar date", () => {
		const result = validateCashDraft({
			title: "Kas Minggu 1",
			amount: "15000",
			date: "2026-12-11",
		});
		expect(result.valid).toBe(true);
		expect(parseNumericAmount("15.000")).toBe(15000);
	});

	it("rejects zero/negative amount and impossible calendar dates", () => {
		expect(validateCashField("amount", "0")).toBeTruthy();
		expect(validateCashField("amount", "-5000")).toBeTruthy();
		expect(validateCashField("date", "2026-02-30")).toBeTruthy();
	});
});

describe("import payload validation", () => {
	it("rejects invalid app metadata or malformed student NIM", () => {
		const report = validateImportPayload({
			app: "arca",
			version: 1,
			students: [
				{
					id: "s1",
					nim: "12345",
					name: "Ani",
					contact: "081234567890",
				},
			],
			cashEntries: [],
		});
		expect(report.valid).toBe(false);
		expect(report.errors.length).toBeGreaterThan(0);
	});
});
