export function renderTaxQuestHtml(measurementTag = ''): string {
  const tag = /^G-[A-Z0-9]{6,20}$/.test(measurementTag) ? measurementTag : '';
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>13월의 월급 구출작전 | FindTax 30초 연말정산 퀘스트</title>
<meta name="description" content="30초 동안 6개 가상 절세 아이템을 골라보고, 실제 연말정산 준비 체크리스트를 점검하세요. 학습용 무료 미니게임입니다.">
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="https://findtax.kr/tax-quest">
<meta name="theme-color" content="#0c2926">
<meta property="og:type" content="website">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="13월의 월급 구출작전 | 30초 연말정산 퀘스트">
<meta property="og:description" content="6개의 가상 아이템으로 준비력을 테스트하고 실제 서류 체크리스트로 이어가세요. 실제 환급금 계산은 아닙니다.">
<meta property="og:url" content="https://findtax.kr/tax-quest">
<meta property="og:image" content="https://findtax.kr/tax-quest-assets/v1/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="13월의 월급 구출작전, 30초 연말정산 준비력 게임">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/tax-quest-assets/v1/style.css">
<script type="module" src="/tax-quest-assets/v1/ui.mjs"></script>
</head>
<body data-measurement-tag="${tag}">
<a class="skip" href="#main">본문 바로가기</a>
<header class="masthead">
  <a class="brand" href="/" aria-label="FindTax 홈"><span class="brand-dot" aria-hidden="true">F</span><span>FindTax<small>TAX QUEST</small></span></a>
  <span class="pill light"><span class="live-dot"></span> 2026년 귀속</span>
</header>
<main id="main" class="shell">
  <section id="idle" class="screen hero" aria-labelledby="hero-title">
    <div class="hero-top"><span class="eyebrow">SEASON 01 · 미니게임</span><span class="pill dark">무료 · 로그인 없음</span></div>
    <div class="hero-copy">
      <div class="poster-orbit" aria-hidden="true"><span class="orbit-a">▤</span><span class="orbit-b">⌂</span><span class="orbit-c">✚</span><span class="orbit-d">◈</span><div class="orb"><span class="orb-num">30</span><span>SECONDS</span></div></div>
      <h1 id="hero-title">13월의 월급<br><em>구출작전</em></h1>
      <p class="lead">놓치기 쉬운 절세 준비 아이템, 30초 안에 골라보세요.</p>
      <div class="mission"><span class="mission-tag">MISSION</span><div><b>가상 직장인 A의 준비물 찾기</b><p>확인할 자료인지, 더 따져봐야 할 주장인지 선택하세요. 6개 아이템 · 정답당 가상 100점.</p></div></div>
    </div>
    <button id="start" class="button primary">30초 도전 시작 <span aria-hidden="true">→</span></button>
    <button id="practice" class="button secondary">시간제한 없이 연습하기</button>
    <a class="text-link" id="direct-quest" href="#quest">게임 없이 실제 체크리스트 보기 <span aria-hidden="true">↗</span></a>
    <p class="note">가상 점수는 학습용입니다. 실제 환급액·공제 가능 여부를 계산하지 않습니다.</p>
  </section>

  <section id="playing" class="screen play" hidden aria-labelledby="play-heading">
    <div class="play-top"><div><span class="eyebrow">TAX QUEST / 01</span><h2 id="play-heading" tabindex="-1">절세템 찾기</h2></div><div class="timer" aria-label="남은 시간"><span id="timer-num">30</span><small id="timer-unit">초</small></div></div>
    <div class="progress-head"><span id="progress-label">1 / 6</span><span id="score-label">0점</span></div>
    <progress id="time-bar" class="time-bar" max="30000" value="30000" aria-label="남은 시간"></progress>
    <div id="wave-dots" class="wave-dots" aria-hidden="true"></div>
    <article class="item-card" id="item-card">
      <span id="item-category" class="item-category"></span>
      <div class="item-illustration" aria-hidden="true"><span id="item-symbol">▤</span></div>
      <p id="scenario" class="scenario"></p>
      <h3 id="item-label" tabindex="-1"></h3>
      <span class="card-caption">이 아이템은 어떻게 처리할까요?</span>
    </article>
    <div class="choices" id="choices"><button id="choose-check" class="choice check" type="button"><span class="choice-icon">✓</span><span>확인할 항목</span></button><button id="choose-review" class="choice review" type="button"><span class="choice-icon">?</span><span>조건 더 확인</span></button></div>
    <div id="feedback" class="feedback" role="status" aria-live="polite"><span>선택하면 준비 이유를 보여드려요.</span></div>
    <button id="exit" class="text-link muted">그만하고 처음으로</button>
  </section>

  <section id="result" class="screen result" hidden aria-labelledby="result-heading">
    <div class="hero-top"><span id="result-status" class="eyebrow">ROUND COMPLETE</span><span class="pill light">학습용</span></div>
    <div class="result-emblem" aria-hidden="true">✓</div>
    <h2 id="result-heading" tabindex="-1">준비왕!</h2>
    <div class="result-count"><span id="result-correct">6</span><span class="result-total"> / 6</span></div>
    <p id="result-points" class="points">가상점수 600점</p>
    <div id="result-meter" class="result-meter" aria-hidden="true"></div>
    <p id="result-caption" class="result-caption"></p>
    <p class="note">실제 환급금 아님. 공제 요건은 실제 자료로 확인하세요.</p>
    <button id="result-quest" class="button primary">내 실제 준비 퀘스트 <span aria-hidden="true">→</span></button>
    <button id="share" class="button secondary">결과 카드 공유하기</button>
    <div class="utility-row"><button id="copy-link" class="text-link">도전 링크 복사</button><button id="download" class="text-link">카드 이미지 저장</button></div>
    <p id="share-status" class="share-status" role="status" aria-live="polite"></p>
    <label id="share-fallback" hidden class="share-fallback">직접 복사할 도전 링크<input id="share-url" type="text" readonly></label>
    <button id="replay" class="text-link muted">다시 한 판</button>
    <details class="review-details"><summary>내 선택과 해설 다시 보기</summary><div id="answers-review"></div></details>
  </section>

  <section id="quest" class="screen quest" hidden aria-labelledby="quest-heading">
    <span class="eyebrow">NEXT STEP · 실제 준비</span>
    <h2 id="quest-heading" tabindex="-1">내 연말정산<br>준비 체크리스트</h2>
    <p class="lead">가상점수와 별개로 실제 필요한 자료를 확인해요. 금액이나 가족 정보를 입력할 필요는 없어요.</p>
    <div class="quest-progress"><div><span class="eyebrow">준비 현황</span><strong id="quest-count">0 / 6 확인</strong></div><progress id="quest-bar" max="6" value="0" aria-label="확인 완료 항목"></progress></div>
    <div id="checklist-items" class="checklist-items"></div>
    <p class="note">해당 없음은 진행률 분모에서 제외돼요. 진행 상황은 이 화면에서만 유지되며 새로고침하면 초기화됩니다. 완료는 법적 적격 판정이 아닙니다.</p>
    <a class="button primary" data-cta="guide" href="/blog/2027-연말정산-간소화-1월15일-부양가족-동의">간소화 자료 확인 가이드 <span aria-hidden="true">↗</span></a>
    <a class="button secondary" data-cta="official" href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780" rel="noopener noreferrer">국세청 공식 안내</a>
    <button id="quest-back" class="text-link muted">게임으로 돌아가기</button>
  </section>

  <noscript><section class="plain-card"><h2>자바스크립트가 필요합니다</h2><p>게임을 실행할 수 없어도 실제 연말정산 자료는 확인하실 수 있습니다.</p><a href="/blog/2027-연말정산-간소화-1월15일-부양가족-동의">연말정산 준비 가이드</a></section></noscript>
  <div id="fatal" class="plain-card" hidden role="alert">게임을 불러오지 못했습니다. <a href="/blog/2027-연말정산-간소화-1월15일-부양가족-동의">실제 준비 가이드 보기</a></div>

  <aside id="measurement" class="plain-card measurement" hidden aria-labelledby="measurement-title">
    <h2 id="measurement-title">선택적 이용 통계</h2><p>동의하면 게임 단계 및 유입 구분만 Google Analytics로 전송합니다. 이름·금액·실제 체크리스트 항목은 전송하지 않습니다. 동의하지 않아도 모든 기능을 이용할 수 있습니다.</p>
    <div class="utility-row"><button id="accept-measurement" class="button small secondary">동의하고 측정 허용</button><button id="decline-measurement" class="button small secondary">허용하지 않기</button></div>
    <p id="measurement-state" role="status"></p>
  </aside>
  <footer class="foot">
    <span>FINDTAX · 2026 귀속 연말정산 준비</span>
    <p>국세청 2026.12.16 안내·2026.09.21 증빙 고시 확인 (2026.12.31). 이해를 돕는 가상 학습이며 개인 세무 상담을 대신하지 않습니다.</p>
    <nav aria-label="근거 및 정책"><a href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780" rel="noopener noreferrer">국세청 안내</a><a href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1355060" rel="noopener noreferrer">증빙 고시</a><a href="/privacy">개인정보처리방침</a><a href="/">FindTax 홈</a></nav>
  </footer>
</main>
</body>
</html>`;
}
