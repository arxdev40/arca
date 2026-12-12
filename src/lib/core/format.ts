import dayjs from "dayjs";
import "dayjs/locale/id";

dayjs.locale("id");

export function formatRupiah(amount: number, isMasked: boolean): string {
	if (isMasked) {
		return "Rp ••••••";
	}
	const formatted = new Intl.NumberFormat("id-ID", {
		maximumFractionDigits: 0,
	}).format(Math.round(amount));
	return `Rp ${formatted}`;
}

export function formatThousandDots(rawValue: string): string {
	const digits = rawValue.replace(/\D/g, "").replace(/^0+/, "");
	if (!digits) {
		return "";
	}
	return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatDateDisplay(isoDate: string): string {
	const parsed = dayjs(isoDate);
	if (!parsed.isValid()) {
		return isoDate;
	}
	return parsed.format("DD MMM YYYY");
}

export function formatTimestampDisplay(isoTimestamp: string): string {
	const parsed = dayjs(isoTimestamp);
	if (!parsed.isValid()) {
		return isoTimestamp;
	}
	return parsed.format("DD MMM YYYY, HH:mm");
}

export function getTodayIsoDate(): string {
	return dayjs().format("YYYY-MM-DD");
}

export function escapeCsvCell(value: string | number): string {
	const raw = String(value);
	const safeFormula = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
	if (/[;"\r\n]/.test(safeFormula)) {
		return `"${safeFormula.replace(/"/g, '""')}"`;
	}
	return safeFormula;
}
