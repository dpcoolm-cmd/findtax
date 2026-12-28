"use client";

import { useMemo, useState } from "react";
import { CalculatorConsultCta } from "@/components/CalculatorConsultCta";
import { CalculatorEstimateNotice } from "@/components/CalculatorEstimateNotice";
import { CalculatorTrustSection } from "@/components/calculators/CalculatorTrustSection";
import { parseNonNegativeWonString, parsePositiveDecimalString } from "@/lib/calculator-input";
import { calculateSeverancePay, explainSeverancePayLines, severanceCalendar, type SeveranceConfirmation } from "@/lib/calculators/severance-pay";

function won(n: number) {
  return `${Math.round(n).toLocaleString("ko-KR")}원`;
}
function Confirmation({ label, value, onChange, yes, no, hint }: { label: string; value: SeveranceConfirmation; onChange: (v: SeveranceConfirmation) => void; yes: string; no: string; hint?: string }) {
  return <div><label className="block text-sm font-medium text-neutral-800">{label}
    <select className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5" value={value} onChange={e => onChange(e.target.value as SeveranceConfirmation)}>
      <option value="unknown">확인하지 못함</option><option value="yes">{yes}</option><option value="no">{no}</option>
    </select></label>{hint ? <p className="mt-1 text-xs leading-relaxed text-neutral-500">{hint}</p> : null}</div>;
}
function Amount({ label, value, onChange, hint }: { label: string; value: string; onChange: (x: string) => void; hint?: string }) {
  return <div><label className="block text-sm font-medium text-neutral-800">{label}
    <input inputMode="numeric" className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5" value={value} onChange={e => onChange(e.target.value)} placeholder="해당 금액 없으면 0" />
    </label>{hint ? <p className="mt-1 text-xs leading-relaxed text-neutral-500">{hint}</p> : null}</div>;
}
const moneyValue = (raw: string) => {
  if (!raw.trim()) return undefined;
  const p = parseNonNegativeWonString(raw);
  return p.ok ? p.value : undefined;
};
export function SeverancePayCalculator() {
  const [hire, setHire] = useState("");
  const [last, setLast] = useState("");
  const [employee, setEmployee] = useState<SeveranceConfirmation>("unknown");
  const [scheme, setScheme] = useState<SeveranceConfirmation>("unknown");
  const [continuous, setContinuous] = useState<SeveranceConfirmation>("unknown");
  const [stableHours, setStableHours] = useState<SeveranceConfirmation>("unknown");
  const [hours, setHours] = useState("");
  const [basis, setBasis] = useState<SeveranceConfirmation>("unknown");
  const [priorBonusBasis, setPriorBonusBasis] = useState<SeveranceConfirmation>("unknown");
  const [sum3, setSum3] = useState("");
  const [excludedDays, setExcludedDays] = useState("");
  const [excludedWages, setExcludedWages] = useState("");
  const [bonus, setBonus] = useState("");
  const [annual, setAnnual] = useState("");
  const [ordinary, setOrdinary] = useState("");

  const calendar = useMemo(() => severanceCalendar(hire, last), [hire, last]);
  const data = useMemo(() => {
    const h = parsePositiveDecimalString(hours, 40);
    return calculateSeverancePay({
      hireYmd: hire, lastEmployedYmd: last,
      employee, ordinarySeveranceScheme: scheme, continuousServiceWithoutExclusions: continuous, stableWeeklyHours: stableHours,
      averageWeeklyHours: h.ok ? h.value : hours.trim() === "0" ? 0 : undefined,
      averageWageBasisConfirmed: basis, priorBonusBasisConfirmed: priorBonusBasis, threeMonthWagesWon: moneyValue(sum3),
      excludedAverageDays: moneyValue(excludedDays), excludedAverageWagesWon: moneyValue(excludedWages),
      annualBonusEligibleWon: moneyValue(bonus), annualLeaveEligibleWon: moneyValue(annual), dailyOrdinaryWageWon: moneyValue(ordinary),
    });
  }, [hire,last,employee,scheme,continuous,stableHours,hours,basis,priorBonusBasis,sum3,excludedDays,excludedWages,bonus,annual,ordinary]);
  const summary = data.status === "eligible" && data.calendar && data.severanceGross !== null ? `근속 ${data.calendar.serviceDays}일, 세전 퇴직금 참고 ${won(data.severanceGross)}` : null;

  return (
    <div className="rounded-xl bg-white p-4 shadow-md sm:p-6 space-y-4">
      <p className="text-sm leading-relaxed text-neutral-600">일반 법정 퇴직금의 세전 참고액을 계산합니다. 법정 지급 대상 여부와 임금 산정 사실을 확인한 경우만 금액을 표시합니다. 퇴직연금 DB·DC·IRP 잔액과 실제 퇴직소득세·실수령액은 계산하지 않습니다.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-neutral-800">입사일
          <input type="date" className="mt-1 w-full min-w-0 rounded-xl border border-neutral-200 px-3 py-2.5" value={hire} onChange={e => setHire(e.target.value)} /></label>
        <label className="block text-sm font-medium text-neutral-800">마지막 재직일 (근로관계 종료 직전날)
          <input type="date" className="mt-1 w-full min-w-0 rounded-xl border border-neutral-200 px-3 py-2.5" value={last} onChange={e => setLast(e.target.value)} /></label>
      </div>
      <p className="text-xs leading-relaxed text-neutral-500">마지막 출근일과 실제 마지막 재직일이 다를 수 있습니다. 고용노동부 계산기의 퇴직일은 마지막 재직일 다음 날입니다. 예: 12월 31일까지 재직하면 퇴직일은 1월 1일입니다.</p>
      {calendar ? <div className="rounded-xl bg-brand-light p-3 text-sm leading-6">
        <p>퇴직일: {calendar.retirementDate}</p><p>직전 평균임금 산정기간: {calendar.referenceStartDate} ~ {calendar.referenceEndDate} ({calendar.calendarReferenceDays}일, 제외일 차감 전)</p><p>재직기간: {calendar.serviceDays}일 · 달력상 1년 충족 {calendar.oneYearCompleted ? "예" : "아니오"}</p>
      </div> : null}
      <Confirmation label="근로기준법상 근로자에 해당하나요?" value={employee} onChange={setEmployee} yes="예, 근로자 요건 확인" no="아니오, 근로자가 아님" hint="도급·프리랜서 계약 명칭만으로 근로자 여부를 판단하지 않습니다." />
      <Confirmation label="일반 법정 퇴직금제도가 적용되나요?" value={scheme} onChange={setScheme} yes="예, 퇴직금제도" no="아니오, 퇴직연금 DB·DC 등" hint="퇴직연금은 가입제도와 실제 지급 자료를 별도로 확인하세요." />
      <Confirmation label="동일 사용자 계속재직이며 근속 제외·중간정산이 없나요?" value={continuous} onChange={setContinuous} yes="예, 모두 확인" no="아니오, 예외 사항 있음" hint="중간정산, 재입사·고용승계, 근속 미산입 기간 등은 이 계산의 범위 밖입니다. 평균임금 제외기간은 근속기간 제외와 다릅니다." />
      <Confirmation label="재직기간의 4주 평균 주 소정근로시간이 일정했나요?" value={stableHours} onChange={setStableHours} yes="예, 일정한 근로조건" no="아니오, 변동·불규칙 근무" hint="15시간 이상·미만 반복, 불규칙 일정 또는 단절된 근로관계이면 관할 노동관서에 확인하세요." />
      <label className="block text-sm font-medium text-neutral-800">4주 평균 주 소정근로시간 (시간/주)
        <input inputMode="decimal" className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5" value={hours} onChange={e => setHours(e.target.value)} placeholder="예: 40" /></label>
      <p className="text-xs text-neutral-500">실제 초과근로시간이 아닌 약정된 소정근로시간 기준입니다.</p>
      <Confirmation label="임금·제외기간·연간 가산액·통상일급을 확인했고 특수 산정·조정 대상이 아닌가요?" value={basis} onChange={setBasis} yes="예, 아래 금액·일수 확인" no="아니오, 산정 기준 확인 필요" hint="급여명세서와 공식 고용노동부 기준에 맞춰 각각 입력하세요. 산재 등 평균임금 특수 산정·조정이 필요한 경우 아니오를 선택하세요. 확인되지 않은 금액은 0으로 두지 않습니다." />
      <Confirmation label="퇴직일 이전 12개월 상여금 산입 기준과 제외·조정 여부를 확인했나요?" value={priorBonusBasis} onChange={setPriorBonusBasis} yes="예, 확인했고 별도 제외·조정 없음" no="아니오, 특수 산정·조정 또는 미확인" hint="직전 3개월 밖의 기간도 확인합니다. 반영 대상 상여가 없다고 확인했으면 예를 선택하고 상여금을 0으로 입력하세요." />
      <Amount label="직전 산정기간 세전 임금 합계 (원)" value={sum3} onChange={setSum3} hint="위 기간에 귀속되는 기본급 및 임금성 수당 합계입니다. 법정 제외기간 임금도 포함한 총액을 적고 아래에서 따로 차감합니다. 연간 상여·연차수당 가산 항목은 중복 산입하지 마세요." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Amount label="평균임금 산정 제외일수 (일)" value={excludedDays} onChange={setExcludedDays} hint="시행령상 제외에 해당하는 기간 중 위 산정기간에 겹치는 달력일수만 입력하세요. 중복일은 한 번만 셉니다." />
        <Amount label="위 제외기간에 지급된 임금 (원)" value={excludedWages} onChange={setExcludedWages} hint="위 세전 임금 합계에 포함된 금액만 적으세요. 제외기간이 없으면 둘 다 0입니다." />
        <Amount label="퇴직일 이전 12개월 지급 상여금 중 반영 대상 총액 (원)" value={bonus} onChange={setBonus} hint="퇴직일 이전 12개월 동안 지급된 상여금 중 평균임금 산입 대상임을 확인한 금액만 입력합니다. 이 계산기는 3/12를 반영합니다." />
        <Amount label="반영 대상 미사용 연차수당 총액 (원)" value={annual} onChange={setAnnual} hint="퇴직 전전년도 발생·전년도 미사용 연차수당 중 반영 대상임을 확인한 총액입니다. 3/12를 반영하며 퇴직 때문에 비로소 발생하는 연차수당을 포함하지 마세요." />
      </div>
      <p className="text-xs leading-relaxed text-neutral-500">평균임금 제외기간과 연간 상여 또는 연차수당이 함께 있는 경우, 전체 산정기간 제외 또는 임금 산입 여부가 불명확한 경우에는 별도 공식 확인이 필요합니다. 이 계산기는 복합 산식의 금액을 표시하지 않습니다.</p>
      <Amount label="1일 통상임금 (원, 퇴직일 기준)" value={ordinary} onChange={setOrdinary} hint="공식 기준으로 산정한 1일 통상임금을 입력하세요. 본 계산기는 통상임금 자체의 산입 범위는 판단하지 않습니다." />
      {data.status === "review" ? <p role="status" className="rounded-xl bg-amber-50 p-4 text-sm leading-relaxed text-neutral-800">추가 확인 필요: {data.reason}</p> : data.severanceGross !== null ? (
        <>
          <CalculatorTrustSection show headlineLabel="예상 법정 퇴직금 (세전 참고):" amountWon={Math.round(data.severanceGross)} basisLines={[data.reason, ...(data.referencePeriodDays === null ? [] : [`평균임금 산정 ${data.referencePeriodDays}일, 대상 임금 ${won(data.wageTotalForAverage!)}`, `1일 평균임금 ${won(data.dailyAverageWage!)}, 1일 통상임금 ${won(data.dailyOrdinaryWage!)} 중 높은 금액 ${won(data.dailyWageUsed!)} 적용`])]} formulaModalBody={<pre className="whitespace-pre-wrap font-sans text-sm">{explainSeverancePayLines(data).join("\n")}</pre>} />
          <CalculatorEstimateNotice><p>기존 지급액·약정·중간정산·복합 근속기간 등에 따라 실제 금액은 달라질 수 있으며, 법정 지급액을 확정하지 않습니다. 전 기간 제외 및 특수 산정은 관할 노동관서에 확인하세요.</p></CalculatorEstimateNotice>
        </>
      ) : null}
      <p className="text-sm leading-relaxed text-neutral-600">퇴직소득세와 실수령액은 별도 계산입니다. <a className="underline font-semibold" href="https://hometax.go.kr" target="_blank" rel="noreferrer">국세청 홈택스</a>에서 해당 귀속연도 ‘퇴직소득 세액계산 프로그램’을 검색해 확인하세요.</p>
      <p className="text-sm leading-relaxed text-neutral-600">퇴직금은 퇴직일로부터 14일 이내에 지급해야 합니다. 특별한 사정이 있는 경우 당사자 합의로 지급기일을 연장할 수 있습니다.</p>
      <p className="text-xs leading-relaxed text-neutral-600">공식 기준 확인 2026-12-28: <a className="underline" href="https://moel.go.kr/retirementpayCal.do" target="_blank" rel="noreferrer">고용노동부 퇴직금 계산기 및 예제</a> · <a className="underline" href="https://www.law.go.kr/LSW/lsLinkProc.do?efYd=20261116&joNo=000400000%5E000800000&lsNm=%EA%B7%BC%EB%A1%9C%EC%9E%90%ED%87%B4%EC%A7%81%EA%B8%89%EC%97%AC+%EB%B3%B4%EC%9E%A5%EB%B2%95&mode=4" target="_blank" rel="noreferrer">퇴직급여법 제4조·제8조</a> · <a className="underline" href="https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1033846731" target="_blank" rel="noreferrer">근로기준법 제2조</a> · <a className="underline" href="https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1029728869" target="_blank" rel="noreferrer">시행령 제2조</a> · <a className="underline" href="https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1030452787" target="_blank" rel="noreferrer">퇴직급여법 제9조</a> · <a className="underline" href="https://1350.moel.go.kr/home/hp/data/faqView.do?faq_idx=1000001050" target="_blank" rel="noreferrer">고용노동부 상여금 산입 안내</a>.</p>
      <CalculatorConsultCta calculatorLabel="퇴직금" defaultSituation="income_tax" resultSummary={summary} disabled={data.status !== "eligible"} />
    </div>
  );
}
