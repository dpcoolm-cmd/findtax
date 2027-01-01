/**
 * 세법·참고 연도 등 **표시용** 기준 (계산기·배지).
 * 실제 산식은 `lib/calculators/*`와 동시에 검토하세요.
 */

/** YYYY-MM — TaxRulesBadge 등 “최신 세법 반영 기준월” 표기 (2027-01-01 계산기 요율·세율 점검) */
export const TAX_RULES_LAST_VERIFIED = "2027-01" as const;

/** 종합소득세 계산기 참고 연도(문구·표기) — 2027-01-01 시행 소득세법 제55조 제1항, 6~45% 8단계 유지 */
export const COMPREHENSIVE_INCOME_TAX_REFERENCE_YEAR = 2027 as const;

/** 증여세 계산기 참고 연도(문구·표기) — 2027년 귀속 증여세율·공제 변경은 이번 점검에서 확인하지 않아 2026 기준 유지 */
export const GIFT_TAX_REFERENCE_YEAR = 2026 as const;
