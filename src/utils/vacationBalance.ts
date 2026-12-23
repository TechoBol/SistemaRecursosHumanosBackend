export const VACATION_DAYS_PER_YEAR = 15;

export function getBoliviaTodayUtc(): Date {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/La_Paz",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(new Date());
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return new Date(Date.UTC(get("year"), get("month") - 1, get("day")));
}

export function toUtcDateOnly(value: unknown): Date | null {
  if (!value) return null;
  const str =
    typeof value === "string"
      ? value.split("T")[0]
      : value instanceof Date && !isNaN(value.getTime())
      ? value.toISOString().split("T")[0]
      : "";
  if (!str) return null;
  const [y, m, d] = str.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(Date.UTC(y, m - 1, d));
}

export function formatUtcDate(date: Date | null): string | null {
  if (!date || isNaN(date.getTime())) return null;
  return date.toISOString().split("T")[0];
}

export function calculateCompletedYears(hireDate: Date, referenceDate: Date): number {
  if (referenceDate < hireDate) return 0;
  let years = referenceDate.getUTCFullYear() - hireDate.getUTCFullYear();
  const refMonth = referenceDate.getUTCMonth();
  const hireMonth = hireDate.getUTCMonth();
  const refDay = referenceDate.getUTCDate();
  const hireDay = hireDate.getUTCDate();

  if (refMonth < hireMonth || (refMonth === hireMonth && refDay < hireDay)) {
    years -= 1;
  }

  return Math.max(0, years);
}

export interface ContractVacationBalance {
  contractId: number;
  contractCompanyName: string;
  hireDate: string | null;
  endDate: string | null;
  isActive: boolean;
  status: string;
  completedYears: number;
  earnedDays: number;
  usedDays: number;
  availableDays: number;
  nextAccrualDate: string | null;
}

export function calculateContractVacationBalance(
  contract: any,
  vacationsForContract: Array<{ days: any }>,
  todayUtc: Date = getBoliviaTodayUtc()
): ContractVacationBalance {
  const hireDate = toUtcDateOnly(contract.hireDate);
  const endDate = toUtcDateOnly(contract.endDate);
  const effectiveEvalDate = endDate && endDate < todayUtc ? endDate : todayUtc;

  const completedYears = hireDate ? calculateCompletedYears(hireDate, effectiveEvalDate) : 0;
  const earnedDays = completedYears * VACATION_DAYS_PER_YEAR;
  const usedDays = Number(
    vacationsForContract
      .reduce((sum, v) => sum + (Number(v.days) || 0), 0)
      .toFixed(2)
  );
  const availableDays = Number((earnedDays - usedDays).toFixed(2));

  const isContractEnded =
    contract.status === "ENDED" ||
    contract.status === "CANCELLED" ||
    (endDate !== null && endDate < todayUtc);

  let nextAccrualDate: string | null = null;
  if (hireDate && !isContractEnded) {
    const nextAnniversary = new Date(
      Date.UTC(
        hireDate.getUTCFullYear() + completedYears + 1,
        hireDate.getUTCMonth(),
        hireDate.getUTCDate()
      )
    );
    nextAccrualDate = formatUtcDate(nextAnniversary);
  }

  return {
    contractId: contract.id,
    contractCompanyName: contract.contractCompany?.name || "-",
    hireDate: formatUtcDate(hireDate),
    endDate: formatUtcDate(endDate),
    isActive: Boolean(contract.isActive) && !isContractEnded,
    status: contract.status || "ACTIVE",
    completedYears,
    earnedDays,
    usedDays,
    availableDays,
    nextAccrualDate,
  };
}
