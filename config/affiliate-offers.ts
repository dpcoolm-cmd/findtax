/**
 * 제휴 광고(CPA/CPC) 오퍼 설정.
 *
 * 원칙
 * - 세무 상담·기장은 FindTax 자체 세무사 매칭으로 보낸다. 여기에는 FindTax가 직접 다루지 않는
 *   비경쟁 상품(개인회생·파산 상담, 세무회계 교육 등)만 둔다.
 * - 한 페이지에 제휴 카드는 최대 1개. 글 첫 부분에 대가성 문구를 함께 노출한다(공정위 지침).
 * - 링크는 /go/<id> 로 나가며 클릭을 기록한 뒤 제휴 URL로 302 이동한다.
 * - url이 비어 있거나 enabled=false면 어디에도 노출되지 않는다.
 *
 * 네트워크별 주의
 * - 애드릭스 CPC는 네이버·티스토리 클릭만 인정 → 자체 사이트에는 CPA 링크만 사용.
 * - 애드픽 클릭형은 한 사이트 3회 이상 도배 금지 → slugs를 2개 이하로 유지.
 */
export type AffiliateOffer = {
  id: string;
  network: "adlix" | "adpick" | "keytoo" | "myrealtrip";
  model: "CPA" | "CPC" | "CPS";
  advertiser: string;
  url: string;
  enabled: boolean;
  /** 이 slug의 글에만 노출(우선 적용). */
  slugs?: string[];
  /** slug·제목이 일치하는 글에 노출. */
  match?: RegExp;
  /** 승인된 FindTax 파트너 세무사가 0명일 때만 노출(자체 매칭이 생기면 자동으로 빠짐). */
  onlyWithoutPartners?: boolean;
  eyebrow: string;
  title: string;
  description: string;
  buttonLabel: string;
  /** 카드 하단 광고 고지. */
  notice: string;
  /** 글 첫 부분 대가성 문구에 쓰는 행동 표현. */
  disclosureAction: string;
};

export const AFFILIATE_OFFERS: AffiliateOffer[] = [
  {
    id: "tax-course",
    network: "adpick",
    model: "CPC",
    advertiser: "전산세무회계 인강(애드픽 제휴)",
    url: "https://deg.kr/125d084",
    enabled: true,
    slugs: ["전산세무-전산회계-자격증-급수-차이", "간편장부-복식부기-기장의무-기준금액"],
    eyebrow: "광고 · 세무회계 공부",
    title: "장부를 직접 이해하고 싶다면, 전산세무회계부터",
    description:
      "간편장부·복식부기와 부가세 신고 흐름을 직접 익히고 싶은 사업자·직장인이라면 한국세무사회 전산세무회계 과정이 기본 틀을 잡는 데 도움이 됩니다. 제휴 인강의 수강 조건을 확인해 보세요.",
    buttonLabel: "전산세무회계 인강 살펴보기",
    notice: "제휴 광고입니다. 이 링크를 클릭하면 FindTax가 광고 수익을 지급받습니다.",
    disclosureAction: "링크 클릭",
  },
  {
    id: "rehab-paros",
    network: "adlix",
    model: "CPA",
    advertiser: "법무법인 파로스",
    url: "https://appu.kr/?i=12539186",
    enabled: true,
    match: /폐업|개인회생|파산|채무조정|빚|체납/,
    eyebrow: "광고 · 개인회생·파산 상담",
    title: "사업을 정리한 뒤 갚기 어려운 빚이 남았다면",
    description:
      "개인회생·파산은 법원 절차라 소득·재산·채무 구성에 따라 가능 여부와 비용이 달라집니다. 도산 사건을 다루는 법무법인에 상담을 신청해 본인 조건을 확인해 보세요. 세금 체납액은 개인회생에서도 전액 변제 대상이라는 점은 미리 알아 두세요.",
    buttonLabel: "파로스 개인회생 상담 신청하기",
    notice:
      "법무법인 파로스의 광고입니다. FindTax는 상담 내용이나 수임 조건에 관여하지 않으며, 상담 신청 시 제휴 수수료를 지급받습니다.",
    disclosureAction: "상담 신청",
  },
  {
    // 파로스 대체용(승인율 81%, 52,000원). 파로스 캠페인이 중단되면 enabled를 바꿔 켠다.
    id: "rehab-sinan",
    network: "adlix",
    model: "CPA",
    advertiser: "법률사무소 신안",
    url: "https://appu.kr/?i=12519296",
    enabled: false,
    match: /폐업|개인회생|파산|채무조정|빚/,
    eyebrow: "광고 · 개인회생·파산 상담",
    title: "사업을 정리한 뒤 갚기 어려운 빚이 남았다면",
    description:
      "개인회생·파산은 법원 절차라 소득·재산·채무 구성에 따라 가능 여부와 비용이 달라집니다. 회생·파산 사건을 다루는 법률사무소에 상담을 신청해 본인 조건을 확인해 보세요.",
    buttonLabel: "개인회생 상담 신청하기",
    notice:
      "법률사무소 신안의 광고입니다. FindTax는 상담 내용이나 수임 조건에 관여하지 않으며, 상담 신청 시 제휴 수수료를 지급받습니다.",
    disclosureAction: "상담 신청",
  },
  {
    // 기투DB 고용지원금·4대보험 환급(공인노무사 상담). 승인 DB당 20,000원 + 계약 시 50,000원.
    id: "employment-subsidy",
    network: "keytoo",
    model: "CPA",
    advertiser: "기투DB컨설팅(고용지원금·4대보험 환급)",
    url: "https://tnhw4824.keytoodb.com",
    enabled: true,
    match: /고용지원금|4대보험|인건비|직원|두루누리/,
    eyebrow: "광고 · 고용지원금·4대보험 점검",
    title: "직원을 뒀다면 고용지원금과 4대보험 과오납부터 점검하세요",
    description:
      "청년·장애인 채용이나 고용 유지처럼 요건을 갖추면 고용지원금 대상이 될 수 있고, 4대보험은 신고 오류로 더 낸 금액이 있을 수 있습니다. 공인노무사 상담으로 해당 여부를 확인해 보세요. 지원 여부와 금액은 자료 확인 후 결정됩니다.",
    buttonLabel: "고용지원금·4대보험 점검 신청하기",
    notice: "기투DB컨설팅의 제휴 광고입니다. 상담 신청 시 FindTax가 제휴 수수료를 지급받습니다.",
    disclosureAction: "상담 신청",
  },
  {
    // 기투DB 지원금·정책자금(행정사 상담). 승인 DB당 20,000원 + 계약 시 50,000원.
    id: "policy-fund",
    network: "keytoo",
    model: "CPA",
    advertiser: "기투DB컨설팅(정책자금·지원금)",
    url: "https://pnh9z708.keytoodb.com",
    enabled: true,
    slugs: ["개인사업자-법인전환-유리한-기준", "사업자등록-세금-정리", "사업자-비용처리-되는것-안되는것-15가지"],
    match: /정책자금|지원금|법인전환|창업/,
    eyebrow: "광고 · 정책자금·지원금 진단",
    title: "우리 사업장이 신청할 수 있는 정책자금·지원금이 있을까",
    description:
      "정책자금과 정부 지원금은 업력·업종·매출·지역에 따라 신청할 수 있는 곳이 다릅니다. 행정사 상담으로 해당 여부와 준비 서류를 먼저 확인해 보세요. 승인·한도·금리는 보장되지 않습니다.",
    buttonLabel: "정책자금·지원금 진단 신청하기",
    notice: "기투DB컨설팅의 제휴 광고입니다. 상담 신청 시 FindTax가 제휴 수수료를 지급받습니다.",
    disclosureAction: "상담 신청",
  },
  {
    // 기투DB 경정청구(진평회계법인). 승인 DB당 20,000원 + 환급금의 7%.
    // 2026-09-27 홍보 URL 발급했으나 '승인대기' — 기투DB 오픈톡에서 코드 승인을 받은 뒤 enabled를 켠다.
    // 사업자 대상 글에는 자체 세무사 매칭이 우선이므로 직장인·프리랜서 환급 글에만 붙인다.
    id: "tax-refund-check",
    network: "keytoo",
    model: "CPA",
    advertiser: "진평회계법인(경정청구)",
    url: "https://0c7o4524.keytoodb.com",
    enabled: false,
    match: /경정청구|환급/,
    eyebrow: "광고 · 환급금 조회",
    title: "놓친 환급금이 있는지 조회해 보세요",
    description:
      "최근 5년 신고분 가운데 빠진 공제가 있으면 경정청구로 돌려받을 수 있습니다. 홈택스에서 직접 확인할 수도 있고, 조회 서비스를 이용할 수도 있습니다. 수수료 조건은 신청 전에 확인하세요.",
    buttonLabel: "환급금 조회하기",
    notice: "진평회계법인의 제휴 광고입니다. 신청 시 FindTax가 제휴 수수료를 지급받습니다.",
    disclosureAction: "조회 신청",
  },
  {
    // 기투DB 세무사 상담(세무회계 문경). 승인 DB당 20,000원 + 계약 시 100,000원.
    // 자체 세무사 파트너가 생기기 전까지의 임시 대체. 우선순위가 가장 낮다.
    id: "tax-advisor-partner",
    network: "keytoo",
    model: "CPA",
    advertiser: "세무회계 문경",
    url: "https://fzy5p496.keytoodb.com",
    enabled: true,
    onlyWithoutPartners: true,
    match: /기장|종합소득세|부가세|법인세|세무사|양도|상속|증여|프리랜서|사업자|간이과세|성실신고|원천세/,
    eyebrow: "광고 · 제휴 세무사 사무소",
    title: "지금 바로 세무사와 상담하고 싶다면",
    description:
      "FindTax 세무사 매칭은 파트너를 모집하고 있습니다. 그동안 제휴 세무사 사무소(세무회계 문경, 서울 강남)에 기장·신고·절세 상담을 신청할 수 있습니다. 비용과 업무 범위는 상담에서 직접 확인하세요.",
    buttonLabel: "제휴 세무사에게 상담 신청하기",
    notice:
      "세무회계 문경의 제휴 광고입니다. FindTax 세무사 매칭과는 별개이며, 상담 신청 시 FindTax가 제휴 수수료를 지급받습니다.",
    disclosureAction: "상담 신청",
  },
  {
    // 배너 파일럿 1단계(2026-12-26 검토·활성화): 여행자 세관 계산기 결과 하단 전용.
    // 마이리얼트립 파트너 링크: 오사카 유니버설 스튜디오 재팬 입장권.
    // 클릭은 /go/myrealtrip-japan-travel 이 affiliate_click 이벤트(offer_id·path)로 기록한다.
    // 골프 패키지 링크를 여기에 쓰지 않는다(세관 계산기 방문 의도와 불일치).
    id: "myrealtrip-japan-travel",
    network: "myrealtrip",
    model: "CPS",
    advertiser: "마이리얼트립",
    url: "https://myrealt.rip/1LWca76",
    enabled: true,
    // 일본 쇼핑 쿠폰 허브 글 하단에도 노출(상단 고지·카드 1개는 템플릿 자동).
    slugs: ["일본-쇼핑-쿠폰-면세-환급-허브"],
    eyebrow: "광고 · 일본 여행 준비",
    title: "면세 한도 확인했다면, 일본 투어·티켓도 미리 챙기세요",
    description:
      "쇼핑 동선에 맞춰 현지 투어와 입장권을 미리 예약하면 현장에서 줄 서는 시간을 줄일 수 있습니다. 상품별 취소 조건과 이용 일정을 확인하고 예약하세요.",
    buttonLabel: "마이리얼트립에서 일본 투어·티켓 보기",
    notice: "마이리얼트립 제휴 광고입니다. 이 링크로 예약하면 FindTax가 제휴 수수료를 지급받습니다.",
    disclosureAction: "예약",
  },
];

function isLive(offer: AffiliateOffer): boolean {
  return offer.enabled && offer.url.startsWith("https://");
}

export function getAffiliateOfferById(id: string): AffiliateOffer | undefined {
  const offer = AFFILIATE_OFFERS.find((item) => item.id === id);
  return offer && isLive(offer) ? offer : undefined;
}

/** 파트너가 없을 때만 노출하는 대체 오퍼(계산기 결과 등에서 사용). */
export const PARTNER_FALLBACK_OFFER_ID = "tax-advisor-partner";

/**
 * 글에 붙일 제휴 오퍼 1개. 명시한 slug가 regex 매칭보다 우선한다.
 * noApprovedPartners가 true일 때만 onlyWithoutPartners 오퍼를 후보에 넣는다.
 */
export function getAffiliateOfferForArticle(
  article: { slug: string; h1: string },
  { noApprovedPartners = false }: { noApprovedPartners?: boolean } = {},
): AffiliateOffer | undefined {
  const live = AFFILIATE_OFFERS.filter((offer) => isLive(offer) && (!offer.onlyWithoutPartners || noApprovedPartners));
  const bySlug = live.find((offer) => offer.slugs?.includes(article.slug));
  if (bySlug) return bySlug;
  const subject = `${article.slug} ${article.h1}`;
  return live.find((offer) => offer.match?.test(subject));
}
