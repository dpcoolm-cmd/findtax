/** 주휴수당 참고 산출: 고정 주간 일정·일별 통상근로시간 동일인 시급제에 한정.
 * 근로기준법 제18조·제55조, 시행령 제30조 및 별표 2 기준.
 * 실제 개근·근로관계 존속·소정근로시간 등 법정 조건이 불명확하면 금액을 산출하지 않는다.
 */
const WEEKS_PER_MONTH = 4.345;
export type WeeklyHolidayCondition = "yes" | "no" | "unknown";
export type WeeklyHolidayInput = {
  hourlyWon: number;
  weeklyWorkHours: number;
  weeklyWorkDays: number;
  ordinaryWeeklyWorkHours: number;
  ordinaryWeeklyWorkDays: number;
  /** 4주(4주 미만은 해당 기간) 동안 주별 소정시간·일수 일정, 본인·통상근로자 각각 일별 시간 균등 */
  stableSchedule: WeeklyHolidayCondition;
  employee: WeeklyHolidayCondition;
  workedDuringWeek: WeeklyHolidayCondition;
  attended: WeeklyHolidayCondition;
  employedFullWeek: WeeklyHolidayCondition;
};
export type WeeklyHolidayResult = {
  status: "eligible" | "ineligible" | "review";
  qualifies: boolean | null;
  reason: string;
  dailyPrescribedHours: number | null;
  weeklyHolidayPay: number | null;
  effectiveHourlyWithHoliday: number | null;
  monthlyEstimateWithHoliday: number | null;
};

function review(reason: string): WeeklyHolidayResult {
  return { status: "review", qualifies: null, reason, dailyPrescribedHours: null, weeklyHolidayPay: null, effectiveHourlyWithHoliday: null, monthlyEstimateWithHoliday: null };
}
function ineligible(reason: string): WeeklyHolidayResult {
  return { status: "ineligible", qualifies: false, reason, dailyPrescribedHours: null, weeklyHolidayPay: 0, effectiveHourlyWithHoliday: null, monthlyEstimateWithHoliday: null };
}
export function calculateWeeklyHolidayPay(input: WeeklyHolidayInput): WeeklyHolidayResult {
  const { hourlyWon: h, weeklyWorkHours: wh, weeklyWorkDays: wd, ordinaryWeeklyWorkHours: oh, ordinaryWeeklyWorkDays: od } = input;
  if (![h, wh, wd, oh, od].every(Number.isFinite) || !Number.isSafeInteger(h) || h <= 0 || h > 1_000_000_000 ||
      !Number.isInteger(wd) || wd < 1 || wd > 6 || !Number.isInteger(od) || od < 1 || od > 6 ||
      wh <= 0 || wh > 40 || oh <= 0 || oh > 40 || wh > wd * 8 || oh > od * 8 || wh > oh || (wh === oh && wd !== od)) {
    return review("입력값 또는 비교 대상 근로조건을 확인하세요. 일반 소정근로시간 범위와 같은 업무 통상근로자 기준에서 벗어나는 경우 별도 확인이 필요합니다.");
  }
  if (input.employee !== "yes") return review("근로기준법상 근로자에 해당하는지 확인하세요. 계약 명칭만으로 판단하지 않습니다.");
  if (input.workedDuringWeek !== "yes") return review("해당 주 실제 근로제공 여부를 확인하세요. 전부 휴가·휴업 등은 별도 확인이 필요합니다.");
  if (input.stableSchedule !== "yes") {
    return review("4주(4주 미만 근로 시 해당 기간) 동안 일정한 주별 소정근로시간·일수 및 본인·통상근로자 각각의 일별 균등 근무시간이 확인되지 않아 금액을 산정하지 않습니다.");
  }
  // 확인된 고정 주별 소정시간은 법정 평균 주 소정시간과 같다.
  if (wh < 15) return ineligible("확인된 주 평균 소정근로시간이 15시간 미만입니다.");
  if (input.attended === "no") return ineligible("이번 주 소정근로일의 결근이 확인된 경우입니다.");
  if (input.employedFullWeek === "no") return ineligible("이번 주 연속 7일 동안 근로관계가 유지되지 않은 경우입니다.");
  if (input.attended !== "yes" || input.employedFullWeek !== "yes") {
    return review("이번 주 소정근로일 개근 여부와 연속 7일 근로관계 존속 여부를 확인하세요.");
  }
  // 고정된 4주 일정이면 (4 × wh) ÷ (4 × od) = wh ÷ od.
  // 본인의 근무일수 wd를 분모로 사용하지 않는다.
  const dailyPrescribedHours = wh / od;
  const weeklyHolidayPay = h * wh / od;
  const weeklyTotal = h * wh + weeklyHolidayPay;
  return {
    status: "eligible",
    qualifies: true,
    reason: "입력한 고정 일정·개근·1주 근로관계 존속 조건으로 산정한 세전 참고액입니다.",
    dailyPrescribedHours,
    weeklyHolidayPay,
    effectiveHourlyWithHoliday: weeklyTotal / wh,
    monthlyEstimateWithHoliday: weeklyTotal * WEEKS_PER_MONTH,
  };
}
export function explainWeeklyHolidayPayLines(input: WeeklyHolidayInput, result: WeeklyHolidayResult): string[] {
  if (result.status !== "eligible" || result.dailyPrescribedHours === null || result.weeklyHolidayPay === null) return [result.reason];
  return [
    `일정한 주간 소정시간 기준: 1일 환산시간 = 본인 주 소정시간(${input.weeklyWorkHours}h) ÷ 통상근로자 주 소정근로일수(${input.ordinaryWeeklyWorkDays}일) ≈ ${result.dailyPrescribedHours.toFixed(4)}시간`,
    `주휴수당 참고액 = 통상시급(${input.hourlyWon.toLocaleString("ko-KR")}원) × 1일 환산시간 ≈ ${Math.round(result.weeklyHolidayPay).toLocaleString("ko-KR")}원 (표시액은 원 단위 반올림)`,
  ];
}
