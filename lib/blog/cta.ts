import type { BlogArticle } from "./types.ts";
import type { BlogCategoryId } from "./categories.ts";

export function getBlogIndexCta(category: BlogCategoryId | null) {
  if (category === "travel") return { href: "/calculator/travel-customs", label: "해외여행 면세·관세 계산기 보기" };
  return category === "year_end"
    ? { href: "/calculator/연말정산", label: "연금저축·IRP 세액공제 계산하기" }
    : { href: "/calculator/부업", label: "부업 세금 계산기 보기" };
}

export function getBlogCta(article: Pick<BlogArticle, "slug" | "h1">) {
  // Main subject determines the destination; incidental keywords must not win.
  if (article.slug === "플랫폼노동자-원천세율-인하-2027") return { title: "종합소득세 신고 준비를 확인하세요", description: "수입·비용과 증빙 상태를 정리합니다. 과세표준을 기준으로 기본 산출세액을 확인하며 원천징수액이나 실제 환급액을 직접 계산하지 않습니다.", href: "/calculator/종합소득세", calculatorType: "income_decision" };
  if (article.slug === "2026-세제개편-양도세-장기보유특별공제") return { title: "장기거주 공제 적용연도를 확인하세요", description: "FindTax 계산기 목록은 2028년 장기거주 소득공제와 2029년 공제 한도의 실제 자격·세액을 직접 계산하지 않습니다. 위 확정 법률과 적용 시행령을 먼저 확인하세요.", href: "/calculator", calculatorType: "directory" };
  if (article.slug === "신용카드-소득공제-자녀추가공제-세제개편안") return { title: "귀속연도별 카드공제 조건을 확인하세요", description: "FindTax 계산기 목록은 2027년 카드 소득공제나 자녀별 실제 환급액을 직접 계산하지 않습니다. 위 적용 법령과 국세청 안내를 먼저 확인하세요.", href: "/calculator", calculatorType: "directory" };
  if (article.slug === "overseas-tax-refund-guide-japan-europe-singapore-thailand-taiwan-australia") return { title: "귀국할 때 한국 면세 범위를 확인하세요", description: "해외 현지 환급액이 아닌 여행자 한 명의 한국 입국 면세 범위를 확인합니다. 한도를 넘거나 조건 확인이 필요한 경우 관세청 공식 예상세액 조회를 이용하세요.", href: "/calculator/travel-customs", calculatorType: "travel_customs" };
  if (/^(2026-세제개편-양도세-1주택자-기본공제-확대|2026-세제개편-고령자-지방이주-양도세-감면|소상공인-카드수수료-환급-조회)$/.test(article.slug)) return { title: "최신 제도와 공식 조회 결과를 확인하세요", description: "위 법령과 공식 운영기관을 먼저 확인하세요. FindTax 계산기 목록은 2027년 장기거주주택 기본공제, 지방이주 감면 또는 가맹점 카드수수료 환급의 실제 자격·금액을 직접 판단하지 않습니다.", href: "/calculator", calculatorType: "directory" };
  if (/^(폐업-후-건강보험료-4대보험-체납-정리-순서|세금-체납-분납-납부기한연장-압류유예-신청방법|자녀-정기금-사전증여-상속세)$/.test(article.slug)) return { title: "제도별 조건과 현재 상태를 확인하세요", description: "위 법령과 공공기관 안내를 먼저 확인하세요. FindTax 계산기 목록은 보험료 정산·분납, 국세 유예 승인 또는 정기금 권리 승계·평가를 직접 판단하지 않습니다.", href: "/calculator", calculatorType: "directory" };
  if (/^(상속세-면제-한도-총정리|자녀-전세자금-증여세|종합부동산세-고지서-이의신청-심사청구)$/.test(article.slug)) return { title: "조건과 증빙부터 확인하세요", description: "위 법령과 국세청 안내를 먼저 확인하세요. FindTax 계산기 목록은 상속공제의 실제 요건, 증여·차용 인정 또는 고지처분 불복을 직접 판단하지 않습니다.", href: "/calculator", calculatorType: "directory" };
  if (article.slug === "양도세-필요경비-인정-항목") return { title: "인정 비용을 구분한 뒤 양도차익을 확인하세요", description: "사용자가 입력한 취득가액과 필요경비를 반영한 참고 계산입니다. 개별 비용의 세법상 인정 여부는 판단하지 않으므로 취득 부대비용을 중복 입력하지 마세요.", href: "/calculator/양도세", calculatorType: "transfer_tax" };
  if (/^(일시적-2주택-비과세-기한|결혼자금-증여-1억-공제-조건)$/.test(article.slug)) return { title: "특례 조건과 날짜를 먼저 확인하세요", description: "위 공식 자료에서 법적 요건을 확인하세요. FindTax 계산기 목록은 일시적 2주택 처분기한이나 혼인·출산 증여재산공제 자격을 직접 판단하지 않습니다.", href: "/calculator", calculatorType: "directory" };
  if (/^(노란우산공제-소득공제-한도-확대-2026|미국ETF-직접투자-국내상장ETF-세금비교|배당-2천만원-금융소득종합과세-건강보험료)$/.test(article.slug)) return { title: "세금과 실제 고지 조건을 구분하세요", description: "위 법령과 운영기관 안내에서 실제 적용 조건을 확인하세요. FindTax 계산기 목록은 노란우산·ETF·ISA·금융소득 분리과세 및 건강보험 보수 외 소득을 직접 계산하지 않습니다.", href: "/calculator", calculatorType: "directory" };
  if (article.slug === "기부금-세액공제-한도-이월공제-총정리") return { title: "기부금은 영수증 유형부터 확인하세요", description: "기부금 공제액과 전체 연말정산 환급액은 위 국세청 기준을 확인하세요. FindTax 계산기 목록은 해당 금액을 직접 계산하지 않습니다.", href: "/calculator", calculatorType: "directory" };
  if (/^(퇴직금-계산-방법-지급-기한|주휴수당-지급-조건)$/.test(article.slug)) return { title: "정확한 노동급여는 공식 기준을 확인하세요", description: "위 고용노동부 자료에서 적용 요건과 공식 산정 방법을 확인하세요. FindTax 계산기 목록은 모든 법정 조건을 반영한 노동급여 확정 도구가 아닙니다.", href: "/calculator", calculatorType: "directory" };
  if (/^(2026-dual-income-child-deduction-allocation|2026-child-tax-credit-card-academy|연말정산-카드공제-체크카드-전환-계산|월세-세액공제-계약서-전입신고-이체내역|이직-중도퇴사-연말정산-원천징수영수증)$/.test(article.slug)) return { title: "연말정산 항목을 나눠 확인하세요", description: "이 글의 자녀·카드·월세·급여 합산 공제는 계산 예시와 국세청 안내를 확인하세요. FindTax 계산기 목록은 해당 공제와 전체 연말정산 환급액을 직접 계산하지 않습니다.", href: "/calculator", calculatorType: "directory" };
  if (article.slug === "초등-학원비-교육비-세액공제-2026") return { title: "연말정산의 공제 항목을 구분하세요", description: "교육비 공제액은 위 예시와 대상자별 한도를 확인하세요. 연금저축·IRP 등 다른 항목은 계산기에서 따로 확인할 수 있습니다.", href: "/calculator", calculatorType: "directory" };
  if (/^(2026-japan-tax-free-refund-guide|일본-쇼핑-쿠폰-면세-환급-허브|japan-donki-tax-free-food-consumption|visit-japan-web-family-qr-tax-free|japan-whisky-korea-duty-free-limit|japan-yen-exchange-card-atm-customs-rate|japan-tax-free-korea-entry-customs)$/.test(article.slug)) return { title: "귀국할 때 면세 범위를 확인하세요", description: "여행자 한 명의 면세 범위를 확인합니다. 한도를 넘거나 조건 확인이 필요한 경우 정밀 세액은 관세청 공식 예상세액 조회를 이용하세요.", href: "/calculator/travel-customs", calculatorType: "travel_customs" };
  const subject = `${article.slug} ${article.h1}`.toLowerCase();
  const options = [
    { matches: /가업상속|가업승계/, title: "일반 상속·증여 비교가 필요한가요?", description: "일반 자산 이전의 참고 계산입니다. 가업상속공제 자격·주식평가·사후관리 추징은 계산하지 않습니다.", href: "/calculator/상속증여", calculatorType: "inheritance_gift" },
    { matches: /부담부증여|상속/, title: "상속과 증여, 가정을 나눠 비교하세요", description: "현재 증여와 상속의 예상 차이를 살펴봅니다. 채무·양도세·취득세 등 복합 사례는 별도 검토가 필요합니다.", href: "/calculator/상속증여", calculatorType: "inheritance_gift" },
    { matches: /증여|차용증/, title: "가족에게 줄 금액, 증여세부터 확인하세요", description: "증여 금액과 관계별 공제를 확인합니다. 차용의 인정 여부나 적정 이자 판정을 대신하지는 않습니다.", href: "/calculator/증여세", calculatorType: "gift_tax" },
    { matches: /연금저축계좌-세액공제-입문|연금저축-irp-etf-구성-초보|노후|은퇴/, title: "모은 연금으로 생활비를 얼마나 채울까요?", description: "국민연금 수령 전 공백과 물가를 반영해 부족한 노후 생활비를 계산합니다.", href: "/calculator/retirement-income", calculatorType: "retirement_income" },
    { matches: /기장/, title: "기장료 견적, 범위부터 비교하세요", description: "입력한 조건의 참고 범위를 확인하고, 실제 포함 업무와 추가 비용은 세무사에게 확인하세요.", href: "/calculator/jangbu", calculatorType: "bookkeeping_decision" },
    { matches: /사업장현황신고/, title: "5월 종합소득세 신고 준비를 확인하세요", description: "사업장현황신고 수입금액은 5월 종합소득세 신고로 이어집니다. 수입·비용과 증빙 상태를 정리하고 검토할 항목을 살펴보세요.", href: "/calculator/종합소득세", calculatorType: "income_decision" },
    { matches: /원천세|지급명세서/, title: "인건비 신고까지 맡길 범위부터 확인하세요", description: "원천세·간이지급명세서·연간 지급명세서는 기장 대행 범위에 따라 포함 여부가 다릅니다. 입력한 조건의 참고 견적 범위를 확인하고 실제 포함 업무는 세무사에게 확인하세요.", href: "/calculator/jangbu", calculatorType: "bookkeeping_decision" },
    { matches: /부가세|구매대행|역직구|스마트스토어/, title: "부가세 신고 준비 상태를 확인하세요", description: "과세유형과 매출·매입 자료를 바탕으로 신고 복잡도를 살펴봅니다.", href: "/calculator/부가세", calculatorType: "vat_decision" },
    { matches: /부업|애드센스|애드포스트|쿠팡파트너스/, title: "부업 소득, 신고할 세금을 확인하세요", description: "소득과 비용을 정리해 종합소득세·부가세 검토가 필요한 부분을 확인합니다.", href: "/calculator/부업", calculatorType: "side_hustle" },
    { matches: /양도/, title: "현재 조건의 양도세를 확인하세요", description: "개정안의 혜택을 확정해 반영하지 않습니다. 보유·거주 요건과 적용 제한을 함께 확인하세요.", href: "/calculator/양도세", calculatorType: "transfer_tax" },
    { matches: /연금|irp|연말정산/, title: "연금·IRP 납입 공제액을 확인하세요", description: "소득 구간과 납입액에 따른 세액공제 추정치입니다. 실제 환급액이나 ETF 수익을 보장하지 않습니다.", href: "/calculator/연말정산", calculatorType: "year_end_tax" },
    { matches: /종합소득세|프리랜서|3[.점]3|플랫폼노동자|인적용역/, title: "종합소득세 신고 준비를 확인하세요", description: "수입·비용과 증빙 상태를 정리하고 검토할 항목을 살펴봅니다. 기본 산출세액 계산은 환급액 정산과 다릅니다.", href: "/calculator/종합소득세", calculatorType: "income_decision" },
    { matches: /자동차세/, title: "다른 세금 일정과 계산기도 확인하세요", description: "자동차세 연납 공제액은 위택스·이택스 신청 화면 금액이 최종 기준입니다. 다른 세목은 계산기 목록에서 적용 범위와 가정을 먼저 확인하세요.", href: "/calculator", calculatorType: "directory" },
  ];
  const found = options.find((option) => option.matches.test(subject));
  return found ?? { title: "다른 세금도 궁금하다면", description: "필요한 계산기를 찾아 적용 범위와 가정을 먼저 확인하세요.", href: "/calculator", calculatorType: "directory" };
}
