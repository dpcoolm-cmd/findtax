export const LEAD_CONSENT_VERSION = "2026-09-27-v1";
export const LEAD_COLLECTION_NOTICE = "FindTax는 상담 접수·연결을 위해 이름, 연락처, 지역, 상담 유형·내용과 선택 입력한 이메일·사업 정보·진단 인계서를 수집·이용합니다. 목적 달성 또는 삭제 요청 시까지 보관하며, 법령상 보관 의무가 있는 경우 해당 기간을 따릅니다.";
export const LEAD_SHARING_NOTICE = "상담 연결을 위해 매칭된 세무사·사무소에 위 정보를 제공합니다. 최초 최대 3명에게 배정하며 미응답·만료 시 다른 파트너에게 재배정될 수 있습니다. 제공받은 정보는 상담 연락·검토에 사용하며 목적 달성 시까지 보유합니다. 실제 상담·신고 비용은 세무사와 별도 협의합니다.";

export function hasLeadConsent(value: Record<string, unknown>): boolean {
  return value.consentCollection === true && value.consentSharing === true && value.consentVersion === LEAD_CONSENT_VERSION;
}
