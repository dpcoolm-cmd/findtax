/**
 * 2027년 4대보험 월 보험료 참고 산출
 *
 * - 2027-01-01 시행 기준 보험료율과 2026-07-01~2027-06-30 국민연금 기준소득월액 상·하한을 사용한다.
 * - 국민연금: 2025년 개정 국민연금법 부칙 제4조에 따라 2027년은 총 10.0%, 근로자·사용자 각 5.0%.
 * - 건강보험: 2027년도 보험료율 7.19% 동결(근로자·사용자 각 3.595%).
 * - 장기요양: 2027년 건강보험료의 13.90%(소득 대비 0.9994%).
 * - 고용보험: 실업급여 2027년 총 2.0%, 근로자·사업주 각 1.0%(고용안정·직업능력개발은 사업주 부담).
 * - 산재는 사업주만 부담하며 2027년 업종별 평균 참고 요율(1.47%)을 사용한다.
 * - 건강보험과 고용보험에는 국민연금 상한을 적용하지 않는다.
 * - 공단 실제 고지액의 절사 단위(10원 등)와 상·하한은 별도 확인이 필요하다.
 */

/** 국민연금 기준소득월액 상한(2026-07-01~2027-06-30, 2027년 7월 이후 고시 전) */
export const NATIONAL_PENSION_MONTHLY_CAP_WON = 6_590_000;
export const NATIONAL_PENSION_MONTHLY_MIN_WON = 410_000;

/** 기존 UI 호환용 별칭. 국민연금에만 적용된다. */
export const SOCIAL_INSURANCE_MONTHLY_CAP_WON = NATIONAL_PENSION_MONTHLY_CAP_WON;

export const RATES_2027 = {
  /** 국민연금 총 10.0% 중 근로자·사용자 각 5.0% (국민연금법 부칙 제4조, 2027년 1만분의 500) */
  nationalPensionEmployee: 0.05,
  /** 건강보험 총 7.19% 중 근로자 3.595% (2027년도 동결) */
  healthEmployee: 0.03595,
  /** 장기요양 = 건강보험료(해당 주체 분) × 13.90% (소득 대비 0.9994%) */
  longTermCareOfHealthPremium: 0.139,
  /** 고용보험 실업급여 총 2.0% 중 근로자 1.0% (2027-01-01 시행) */
  employmentEmployee: 0.01,
  /** 사업주 부담 산재(2027년 업종평균 참고치 1.47%, 업종별 요율은 고시 확인) */
  industrialEmployerOnly: 0.0147,
} as const;

function floorByRate(baseWon: number, rate: number): number {
  const rateUnits = Math.round(rate * 100_000);
  return Math.floor((baseWon * rateUnits) / 100_000);
}

function ratePct(rate: number): string {
  return `${Number((rate * 100).toFixed(3)).toLocaleString("ko-KR")}%`;
}

export function monthlySocialInsurance(input: {
  monthlySalaryWon: number;
  role: "employee" | "employer";
}): {
  nationalPension: number;
  health: number;
  longTermCare: number;
  employment: number;
  industrialAccident: number;
  total: number;
  contributionBaseWon: number;
  salaryCapped: boolean;
} {
  const raw = input.monthlySalaryWon;
  if (!Number.isFinite(raw) || raw <= 0) {
    return {
      nationalPension: 0,
      health: 0,
      longTermCare: 0,
      employment: 0,
      industrialAccident: 0,
      total: 0,
      contributionBaseWon: 0,
      salaryCapped: false,
    };
  }
  const pensionBase = Math.min(Math.max(NATIONAL_PENSION_MONTHLY_MIN_WON, Math.floor(raw / 1_000) * 1_000), NATIONAL_PENSION_MONTHLY_CAP_WON);
  const healthEmploymentBase = Math.max(0, raw);
  const salaryCapped = raw > NATIONAL_PENSION_MONTHLY_CAP_WON;
  const np = floorByRate(pensionBase, RATES_2027.nationalPensionEmployee);
  const health = floorByRate(healthEmploymentBase, RATES_2027.healthEmployee);
  const ltc = floorByRate(health, RATES_2027.longTermCareOfHealthPremium);
  const emp = floorByRate(healthEmploymentBase, RATES_2027.employmentEmployee);
  const ia =
    input.role === "employer"
      ? floorByRate(healthEmploymentBase, RATES_2027.industrialEmployerOnly)
      : 0;
  const total = np + health + ltc + emp + ia;
  return {
    nationalPension: np,
    health,
    longTermCare: ltc,
    employment: emp,
    industrialAccident: ia,
    total,
    contributionBaseWon: pensionBase,
    salaryCapped,
  };
}

export function explainSocialInsuranceLines(input: {
  monthlySalaryWon: number;
  role: "employee" | "employer";
}): string[] {
  const r = monthlySocialInsurance(input);
  const pensionBase = r.contributionBaseWon;
  const salaryBase = Math.max(0, input.monthlySalaryWon);
  const roleKo = input.role === "employee" ? "근로자" : "사업주";
  const capManWon = `${(NATIONAL_PENSION_MONTHLY_CAP_WON / 10_000).toLocaleString("ko-KR")}만 원`;
  const lines = [
    `국민연금 기준소득월액: ${pensionBase.toLocaleString("ko-KR")}원${r.salaryCapped ? ` (월 ${capManWon} 상한 적용)` : ""}`,
    `건강·고용보험 보수월액: ${salaryBase.toLocaleString("ko-KR")}원`,
    `${roleKo} 국민연금 = floor(${pensionBase.toLocaleString("ko-KR")} × ${ratePct(RATES_2027.nationalPensionEmployee)}) = ${r.nationalPension.toLocaleString("ko-KR")}원`,
    `${roleKo} 건강보험 = floor(${salaryBase.toLocaleString("ko-KR")} × ${ratePct(RATES_2027.healthEmployee)}) = ${r.health.toLocaleString("ko-KR")}원`,
    `${roleKo} 장기요양 = floor(건강보험료 × ${ratePct(RATES_2027.longTermCareOfHealthPremium)}) = ${r.longTermCare.toLocaleString("ko-KR")}원`,
    `${roleKo} 고용보험 = floor(${salaryBase.toLocaleString("ko-KR")} × ${ratePct(RATES_2027.employmentEmployee)}) = ${r.employment.toLocaleString("ko-KR")}원`,
  ];
  if (input.role === "employer") {
    lines.push(
      `사업주 산재보험 참고치 = floor(${salaryBase.toLocaleString("ko-KR")} × ${ratePct(RATES_2027.industrialEmployerOnly)}) = ${r.industrialAccident.toLocaleString("ko-KR")}원`,
    );
  }
  lines.push(`합계 = ${r.total.toLocaleString("ko-KR")}원`);
  return lines;
}
