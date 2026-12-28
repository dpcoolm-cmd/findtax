"use client";

import { useMemo, useState } from "react";
import { CalculatorConsultCta } from "@/components/CalculatorConsultCta";
import { CalculatorEstimateNotice } from "@/components/CalculatorEstimateNotice";
import { CalculatorTrustSection } from "@/components/calculators/CalculatorTrustSection";
import {
  parsePositiveDecimalString,
  parsePositiveIntString,
  parsePositiveWonString,
} from "@/lib/calculator-input";
import {
  calculateWeeklyHolidayPay,
  explainWeeklyHolidayPayLines,
  type WeeklyHolidayCondition,
} from "@/lib/calculators/weekly-holiday-pay";

function won(n: number) {
  return `${Math.round(n).toLocaleString("ko-KR")}원`;
}

export function WeeklyHolidayPayCalculator() {
  const [hourly, setHourly] = useState("");
  const [weeklyHours, setWeeklyHours] = useState("");
  const [weeklyDays, setWeeklyDays] = useState("");
  const [ordinaryHours, setOrdinaryHours] = useState("");
  const [ordinaryDays, setOrdinaryDays] = useState("");
  const [employee, setEmployee] = useState<WeeklyHolidayCondition>("unknown");
  const [worked, setWorked] = useState<WeeklyHolidayCondition>("unknown");
  const [stable, setStable] = useState<WeeklyHolidayCondition>("unknown");
  const [attendance, setAttendance] = useState<WeeklyHolidayCondition>("unknown");
  const [relationship, setRelationship] = useState<WeeklyHolidayCondition>("unknown");

  const result = useMemo(() => {
    const h = parsePositiveWonString(hourly, 1_000_000_000);
    const wh = parsePositiveDecimalString(weeklyHours, 40);
    const wd = parsePositiveIntString(weeklyDays, 6);
    const oh = parsePositiveDecimalString(ordinaryHours, 40);
    const od = parsePositiveIntString(ordinaryDays, 6);
    if (!h.ok) return { err: hourly.trim() ? h.error : null, data: null, inputs: null };
    if (!wh.ok) return { err: wh.error, data: null, inputs: null };
    if (!wd.ok) return { err: wd.error, data: null, inputs: null };
    if (!oh.ok) return { err: oh.error, data: null, inputs: null };
    if (!od.ok) return { err: od.error, data: null, inputs: null };
    const inputs = { hourlyWon: h.value, weeklyWorkHours: wh.value, weeklyWorkDays: wd.value, ordinaryWeeklyWorkHours: oh.value, ordinaryWeeklyWorkDays: od.value, stableSchedule: stable, employee, workedDuringWeek: worked, attended: attendance, employedFullWeek: relationship };
    const data = calculateWeeklyHolidayPay(inputs);
    return { err: null as string | null, data, inputs };
  }, [hourly, weeklyHours, weeklyDays, ordinaryHours, ordinaryDays, stable, employee, worked, attendance, relationship]);

  const formulaBody = useMemo(() => {
    if (!result.data || !result.inputs) return null;
    return (
      <pre className="whitespace-pre-wrap font-sans text-sm">
        {explainWeeklyHolidayPayLines(result.inputs, result.data).join("\n")}
      </pre>
    );
  }, [result.data, result.inputs]);

  const summary =
    result.data?.status === "eligible" && result.data.weeklyHolidayPay !== null && result.inputs
      ? `시급 ${won(result.inputs.hourlyWon)}, 주 ${result.inputs.weeklyWorkHours}시간 ${result.inputs.weeklyWorkDays}일, 주휴 ${won(result.data.weeklyHolidayPay)}`
      : null;

  return (
    <div className="rounded-xl bg-white p-4 shadow-md sm:p-6">
      <label className="block text-sm font-medium text-neutral-800">
        통상시급 (원, 주휴 제외)
        <input
          inputMode="numeric"
          className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5"
          value={hourly}
          onChange={(e) => setHourly(e.target.value)}
        />
      </label>
      <label className="mt-4 block text-sm font-medium text-neutral-800">
        주 소정근로시간 (시간/주)
        <input
          inputMode="decimal"
          className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5"
          value={weeklyHours}
          onChange={(e) => setWeeklyHours(e.target.value)}
          placeholder="예: 40"
        />
      </label>
      <p className="mt-1.5 text-xs text-neutral-500">실제 일한 시간이 아닌, 근로계약서에 정한 주당 근무시간을 입력하세요.</p>
      <label className="mt-4 block text-sm font-medium text-neutral-800">
        본인 주 소정근로일수 (일/주)
        <input
          inputMode="numeric"
          className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5"
          value={weeklyDays}
          onChange={(e) => setWeeklyDays(e.target.value)}
          placeholder="예: 5"
        />
      </label>
      <p className="mt-1.5 text-xs text-neutral-500">본인 근무일수는 입력 검증용입니다. 금액 계산의 분모는 동일 업무 통상근로자의 소정근로일수입니다.</p>
      <label className="mt-4 block text-sm font-medium text-neutral-800">
        같은 업무 통상근로자 주 소정근로시간 (시간/주)
        <input inputMode="decimal" className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5" value={ordinaryHours} onChange={(e) => setOrdinaryHours(e.target.value)} placeholder="예: 40" />
      </label>
      <label className="mt-4 block text-sm font-medium text-neutral-800">
        같은 업무 통상근로자 주 소정근로일수 (일/주)
        <input inputMode="numeric" className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5" value={ordinaryDays} onChange={(e) => setOrdinaryDays(e.target.value)} placeholder="예: 5" />
      </label>
      <p className="mt-1.5 text-xs text-neutral-500">같은 사업장에서 같은 종류의 업무를 하는 통상근로자의 계약조건을 입력하세요. 비교할 통상근로자가 없거나 모르는 경우 임의로 입력하지 말고 공식 상담으로 확인하세요.</p>
      <label className="mt-4 block text-sm font-medium text-neutral-800">
        근로기준법상 근로자에 해당하나요?
        <select className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5" value={employee} onChange={(e) => setEmployee(e.target.value as WeeklyHolidayCondition)}>
          <option value="unknown">확인하지 못함</option><option value="yes">예, 근로자 요건 확인</option><option value="no">아니오, 근로자 아님</option>
        </select>
      </label>
      <p className="mt-1.5 text-xs text-neutral-500">도급·프리랜서 등 계약 명칭만으로 근로자 여부가 정해지지 않습니다. 실질에 따라 확인하세요.</p>
      <label className="mt-4 block text-sm font-medium text-neutral-800">
        해당 주 실제 근로를 제공한 날이 있나요?
        <select className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5" value={worked} onChange={(e) => setWorked(e.target.value as WeeklyHolidayCondition)}>
          <option value="unknown">확인하지 못함</option><option value="yes">예, 실제 근로한 날 있음</option><option value="no">아니오, 주 전체 휴가·휴업 등</option>
        </select>
      </label>
      <p className="mt-1.5 text-xs text-neutral-500">한 주 전체 휴가·휴업 등 실제 근로를 제공하지 않은 특수 상황은 별도 확인하며 금액을 산정하지 않습니다.</p>
      <label className="mt-4 block text-sm font-medium text-neutral-800">
        고정 근무표 조건
        <select className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5" value={stable} onChange={(e) => setStable(e.target.value as WeeklyHolidayCondition)}>
          <option value="unknown">확인하지 못함</option><option value="yes">예, 일정함</option><option value="no">아니오, 불규칙함</option>
        </select>
      </label>
      <p className="mt-1.5 text-xs text-neutral-500">4주(근로기간이 4주 미만인 경우 해당 기간)의 완전한 주별 소정시간·일수가 동일하고, 본인과 통상근로자 각각의 근로일별 시간도 같은 경우에만 선택하세요. 일별 시간이 다른 경우, 교대·변동 일정, 완전한 주가 아닌 부분 주 및 주 7일 일정은 이 계산기의 산정 범위 밖입니다.</p>
      <label className="mt-4 block text-sm font-medium text-neutral-800">
        해당 주 소정근로일을 개근했나요?
        <select className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5" value={attendance} onChange={(e) => setAttendance(e.target.value as WeeklyHolidayCondition)}>
          <option value="unknown">확인하지 못함</option><option value="yes">예, 개근</option><option value="no">아니오, 결근 확인</option>
        </select>
      </label>
      <p className="mt-1.5 text-xs text-neutral-500">법정휴가·휴일이나 지각·조퇴를 무조건 결근으로 판단하지 마세요. 해당 주 전부 휴가·휴업 등 특수 상황은 공식 확인이 필요합니다.</p>
      <label className="mt-4 block text-sm font-medium text-neutral-800">
        해당 주 연속 7일 동안 근로관계가 유지됐나요?
        <select className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2.5" value={relationship} onChange={(e) => setRelationship(e.target.value as WeeklyHolidayCondition)}>
          <option value="unknown">확인하지 못함</option><option value="yes">예, 7일 유지</option><option value="no">아니오, 7일 전 종료</option>
        </select>
      </label>
      <p className="mt-1.5 text-xs text-neutral-500">다음 주(8일째) 출근 예정 자체는 주휴수당의 필요조건이 아닙니다.</p>
      {result.err ? <p className="mt-2 text-sm text-red-600">{result.err}</p> : null}
      {result.data?.status === "review" ? (
        <p role="status" className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-neutral-800">추가 확인 필요: {result.data.reason}</p>
      ) : result.data && result.data.weeklyHolidayPay !== null ? (
        <>
          <CalculatorTrustSection
            show
            headlineLabel="예상 주휴수당 (주당·세전 참고):"
            amountWon={Math.round(result.data.weeklyHolidayPay)}
            basisLines={[result.data.reason, ...(result.data.dailyPrescribedHours === null ? [] : [`1일 환산시간: ${result.data.dailyPrescribedHours.toFixed(4)}시간 (본인 주 소정시간 ÷ 통상근로자 주 소정일수)`])]}
            formulaModalBody={formulaBody}
          />
          {result.data.effectiveHourlyWithHoliday !== null && result.data.monthlyEstimateWithHoliday !== null ? (
            <dl className="mt-4 space-y-2 rounded-xl bg-brand-light p-4 text-sm">
              <div className="flex justify-between"><dt>주휴포함 환산 시급 (참고)</dt><dd className="font-semibold">{won(result.data.effectiveHourlyWithHoliday)}/시간</dd></div>
              <div className="flex justify-between"><dt>주휴포함 월급 추정 (4.345주)</dt><dd className="font-semibold">{won(result.data.monthlyEstimateWithHoliday)}</dd></div>
            </dl>
          ) : null}
          <CalculatorEstimateNotice><p>시급제의 통상시급 기준 세전 추정치이며, 이미 주휴수당이 지급됐는지·휴일근로수당·연장수당·유리한 약정·특수한 근로형태는 반영하지 않습니다. 월 환산은 주당 정상 근무·주휴 조건이 반복된다는 가정입니다. 실제 지급액과 원 단위 처리는 근로계약 및 법적 기준을 확인하세요.</p></CalculatorEstimateNotice>
        </>
      ) : (
        <p className="mt-4 text-sm text-neutral-600">본인과 통상근로자의 근로조건을 입력한 후 위 요건을 확인하세요.</p>
      )}
      <p className="mt-4 text-xs leading-relaxed text-neutral-600">법정 근거: <a className="underline" href="https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1029727865" target="_blank" rel="noreferrer">근로기준법 제18조</a> · <a className="underline" href="https://www.law.go.kr/LSW/flDownload.do?bylClsCd=110201&flSeq=150839759&gubun=" target="_blank" rel="noreferrer">시행령 별표 2</a> · <a className="underline" href="https://1350.moel.go.kr/rtmview.do?id=1000059852" target="_blank" rel="noreferrer">고용노동부 1350 개근·근로관계 안내</a>. 기준 확인 2026-12-28.</p>

      <CalculatorConsultCta
        calculatorLabel="주휴수당"
        defaultSituation="income_tax"
        resultSummary={summary}
        disabled={result.data?.status !== "eligible"}
      />
    </div>
  );
}
