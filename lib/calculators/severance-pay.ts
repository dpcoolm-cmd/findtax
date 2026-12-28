/** 법정 퇴직금의 세전 참고액: 확인된 일반 퇴직금제도·고정 주 소정근로조건·
 * 근속 제외/중간정산 없는 계속재직에 한정. DC/DB 및 복합 산정은 별도 확인.
 * 날짜는 내부 UTC 달력일로 계산하며 공동 사용 parseYmd 반환 동작은 보존한다.
 */
export function parseYmd(s: string): Date | null {
  const t = s.trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(y, mo, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo || dt.getDate() !== d) return null;
  return dt;
}


const DAY = 86_400_000;
const dayNumber = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY;
const asIso = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
const monthEnd = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
function precedingThreeMonths(retirementDay: number): number {
  const d = new Date(retirementDay * DAY);
  const y = d.getUTCFullYear(), m = d.getUTCMonth() - 3;
  return Date.UTC(y, m, Math.min(d.getUTCDate(), monthEnd(y, m))) / DAY;
}
function anniversaryDay(hire: Date): number {
  const y = hire.getFullYear() + 1, m = hire.getMonth(), d = hire.getDate();
  // 민법 제160조: 해당일이 없는 최종 월은 월말 종료(그 다음 날 1년 충족).
  return d > monthEnd(y, m) ? Date.UTC(y, m + 1, 1) / DAY : Date.UTC(y, m, d) / DAY;
}
export function severanceCalendar(hireYmd: string, lastEmployedYmd: string) {
  const hire = parseYmd(hireYmd), last = parseYmd(lastEmployedYmd);
  if (!hire || !last || dayNumber(last) < dayNumber(hire)) return null;
  const retirementDay = dayNumber(last) + 1;
  const start = Math.max(dayNumber(hire), precedingThreeMonths(retirementDay));
  return {
    retirementDate: asIso(retirementDay),
    referenceStartDate: asIso(start),
    referenceEndDate: asIso(retirementDay - 1),
    calendarReferenceDays: retirementDay - start,
    serviceDays: retirementDay - dayNumber(hire),
    oneYearCompleted: retirementDay >= anniversaryDay(hire),
  };
}
export type SeveranceConfirmation = "yes" | "no" | "unknown";
export type SeveranceInput = {
  hireYmd: string;
  lastEmployedYmd: string;
  employee: SeveranceConfirmation;
  ordinarySeveranceScheme: SeveranceConfirmation;
  continuousServiceWithoutExclusions: SeveranceConfirmation;
  stableWeeklyHours: SeveranceConfirmation;
  averageWeeklyHours?: number;
  /** 법정 제외기간 및 제외 임금, 특수 산정·조정이 없는 경우만 yes */
  averageWageBasisConfirmed: SeveranceConfirmation;
  /** 직전 12개월 상여 산정 기준 및 별도 제외·조정이 없는 경우만 yes */
  priorBonusBasisConfirmed: SeveranceConfirmation;
  threeMonthWagesWon?: number;
  excludedAverageDays?: number;
  excludedAverageWagesWon?: number;
  annualBonusEligibleWon?: number;
  annualLeaveEligibleWon?: number;
  dailyOrdinaryWageWon?: number;
};
type Calendar = NonNullable<ReturnType<typeof severanceCalendar>>;
export type SeveranceResult = {
  status: "eligible" | "ineligible" | "review";
  reason: string;
  calendar: Calendar | null;
  referencePeriodDays: number | null;
  wageTotalForAverage: number | null;
  dailyAverageWage: number | null;
  dailyOrdinaryWage: number | null;
  dailyWageUsed: number | null;
  severanceGross: number | null;
};
const empty = (status: "ineligible" | "review", reason: string, calendar: Calendar | null): SeveranceResult => ({
  status, reason, calendar, referencePeriodDays: null, wageTotalForAverage: null, dailyAverageWage: null, dailyOrdinaryWage: null, dailyWageUsed: null, severanceGross: status === "ineligible" ? 0 : null,
});
function validMoney(value: number | undefined): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 100_000_000_000_000;
}
export function calculateSeverancePay(input: SeveranceInput): SeveranceResult {
  const calendar = severanceCalendar(input.hireYmd, input.lastEmployedYmd);
  if (!calendar) return empty("review", "입사일과 마지막 재직일을 확인하세요.", null);
  if (input.employee !== "yes" || input.ordinarySeveranceScheme !== "yes") return empty("review", "근로기준법상 근로자 및 일반 퇴직금제도 적용 여부를 확인하세요. DC·DB 등 퇴직연금은 이 계산으로 확정하지 않습니다.", calendar);
  if (input.continuousServiceWithoutExclusions !== "yes" || input.stableWeeklyHours !== "yes") return empty("review", "동일 사용자 계속근로와 근속 제외·중간정산·변동 근로시간 여부를 확인하세요. 복합적인 근속기간은 별도 확인이 필요합니다.", calendar);
  const hours = input.averageWeeklyHours;
  if (typeof hours !== "number" || !Number.isFinite(hours) || hours < 0 || hours > 40) return empty("review", "고정된 4주 평균 주 소정근로시간을 확인하세요.", calendar);
  if (!calendar.oneYearCompleted) return empty("ineligible", "확인한 계속근로기간이 달력상 1년 미만이므로 일반 법정 퇴직금 지급요건에 미달합니다. 별도 약정은 확인하세요.", calendar);
  if (hours < 15) return empty("ineligible", "확인한 고정 4주 평균 주 소정근로시간이 15시간 미만이므로 일반 법정 퇴직금 지급요건에 미달합니다. 별도 약정은 확인하세요.", calendar);
  if (input.averageWageBasisConfirmed !== "yes") return empty("review", "평균임금 산정기간의 임금 포함 범위, 제외기간과 해당 임금, 상여·연차수당 및 1일 통상임금을 확인하세요. 산재 등 평균임금 특수 산정·조정은 별도 확인하세요.", calendar);
  if (input.priorBonusBasisConfirmed !== "yes") return empty("review", "퇴직일 이전 12개월의 상여금 산입 대상과 별도 제외·조정이 없는지 확인하세요. 직전 3개월 밖의 기간도 포함해 확인해야 합니다.", calendar);
  const { threeMonthWagesWon: wages, excludedAverageDays: excludedDays, excludedAverageWagesWon: excludedWages, annualBonusEligibleWon: bonus, annualLeaveEligibleWon: leave, dailyOrdinaryWageWon: ordinary } = input;
  if (!validMoney(wages) || !validMoney(excludedWages) || !validMoney(bonus) || !validMoney(leave) || !validMoney(ordinary) || ordinary <= 0 ||
      typeof excludedDays !== "number" || !Number.isInteger(excludedDays) || excludedDays < 0 || excludedDays >= calendar.calendarReferenceDays ||
      excludedWages > wages || (excludedDays === 0 && excludedWages !== 0)) return empty("review", "실제 산정일수·세전 임금·제외일 및 해당 임금·통상일급을 확인하세요. 전 기간 제외 등 특수 산정은 고용노동부에 확인하세요.", calendar);
  if (excludedDays > 0 && (bonus > 0 || leave > 0)) return empty("review", "평균임금 제외기간과 연간 상여·연차수당이 함께 있는 경우 반영 방식이 달라질 수 있어 별도 확인이 필요합니다.", calendar);
  const referencePeriodDays = calendar.calendarReferenceDays - excludedDays;
  const wageTotalForAverage = wages - excludedWages + (bonus + leave) * 3 / 12;
  if (wageTotalForAverage <= 0) return empty("review", "평균임금 산정 대상 임금이 0원이거나 확인되지 않은 경우에는 공식 확인이 필요합니다.", calendar);
  const dailyAverageWage = wageTotalForAverage / referencePeriodDays;
  const dailyWageUsed = Math.max(dailyAverageWage, ordinary);
  const severanceGross = dailyWageUsed * 30 * calendar.serviceDays / 365;
  return { status: "eligible", reason: "입력한 확인 조건에 따른 일반 법정 퇴직금 세전 참고액입니다.", calendar, referencePeriodDays, wageTotalForAverage, dailyAverageWage, dailyOrdinaryWage: ordinary, dailyWageUsed, severanceGross };
}
export function explainSeverancePayLines(result: SeveranceResult): string[] {
  if (result.status !== "eligible" || !result.calendar || result.referencePeriodDays === null || result.wageTotalForAverage === null || result.dailyAverageWage === null || result.dailyOrdinaryWage === null || result.dailyWageUsed === null || result.severanceGross === null) return [result.reason];
  const won = (x: number) => Math.round(x).toLocaleString("ko-KR") + "원";
  return [
    `평균임금 = 제외 임금 차감 후 임금 및 연간 상여·연차 반영분(${won(result.wageTotalForAverage)}) ÷ 제외일 차감 후 실제 달력일(${result.referencePeriodDays}일)`,
    `1일 평균임금 ${won(result.dailyAverageWage)}와 1일 통상임금 ${won(result.dailyOrdinaryWage)} 중 높은 금액: 약 ${won(result.dailyWageUsed)}`,
    `세전 퇴직금 참고액 = 적용 1일 임금 × 30일 × (${result.calendar.serviceDays}일 ÷ 365) ≈ ${won(result.severanceGross)} (표시액은 원 단위 반올림)`,
  ];
}
