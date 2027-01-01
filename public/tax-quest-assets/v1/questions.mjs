const NTS = 'https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780';
const PROOF = 'https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1355060';
const RENT = 'https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=239025&mi=6594';
const GUIDE = '/blog/2027-연말정산-간소화-1월15일-부양가족-동의';
const checkedAt = '2026-12-31';
const make = q => Object.freeze({taxYear:2026,choices:Object.freeze(['check','review']),checkedAt,reviewStatus:'PASS',...q});
// These are fictional preparation decisions, NOT eligibility or refunds.
// NTS Notice 2026-30: evidence categories; NTS 2026-12-16: missing evidence and common errors.
export const QUESTIONS = Object.freeze([
  make({id:'card',symbol:'▤',category:'카드·현금영수증',scenario:'가상 직장인 A가 사용내역을 확인하려고 해요.',itemLabel:'카드·현금영수증 사용내역',expectedChoice:'check',explanation:'사용내역은 점검 대상이에요. 사용액 전부가 자동으로 공제되는 것은 아니에요.',sourceUrl:PROOF}),
  make({id:'medical',symbol:'✚',category:'의료·교육',scenario:'가상 A의 의료비 일부가 조회되지 않아요.',itemLabel:'조회되지 않으면 무조건 포기',expectedChoice:'review',explanation:'조회되지 않는 의료비는 별도 증빙과 신고센터 일정을 확인할 수 있어요. 교육비·의료비는 각각 요건이 달라요.',sourceUrl:NTS}),
  make({id:'rent',symbol:'⌂',category:'월세',scenario:'월세를 내는 가상 A가 서류를 챙겨요.',itemLabel:'임대차 계약서·월세 이체내역',expectedChoice:'check',explanation:'월세 공제 검토에 필요한 증빙이에요. 등본과 주소, 소득 등 적용 요건도 별도로 확인하세요.',sourceUrl:RENT}),
  make({id:'pension',symbol:'◈',category:'연금',scenario:'가상 A가 이미 납입한 연금계좌를 확인해요.',itemLabel:'연금계좌 납입 확인 자료',expectedChoice:'check',explanation:'납입 자료는 확인 대상이에요. 실제 공제 여부와 한도는 조건에 따라 달라요. 추가 가입을 권하는 게임이 아니에요.',sourceUrl:PROOF}),
  make({id:'family',symbol:'◎',category:'부양가족',scenario:'가상 A와 가족이 자료제공 동의를 받았어요.',itemLabel:'동의했으니 가족 모두 자동 공제',expectedChoice:'review',explanation:'자료제공 동의와 공제 자격은 별개예요. 소득·관계 등 요건과 다른 사람의 중복공제를 확인하세요.',sourceUrl:NTS}),
  make({id:'trap',symbol:'!',category:'오공제 함정',scenario:'가상 A가 환급 광고 문구를 발견했어요.',itemLabel:'영수증만 있으면 무조건 환급',expectedChoice:'review',explanation:'증빙이 있어도 공제 요건을 충족해야 해요. 연말정산 결과는 환급 또는 추가 납부가 될 수 있어요.',sourceUrl:NTS}),
]);
export const CHECKLIST = Object.freeze([
  {id:'card',label:'카드·현금영수증',detail:'사용내역과 소득공제 대상 여부 확인',officialUrl:PROOF,relatedFindTaxUrl:'/blog/연말정산-카드공제-체크카드-전환-계산'},
  {id:'medical',label:'의료비·교육비',detail:'누락된 증빙과 각각의 공제 요건 확인',officialUrl:NTS,relatedFindTaxUrl:GUIDE},
  {id:'rent',label:'월세',detail:'해당할 경우 계약서·이체내역·등본 준비',officialUrl:RENT,relatedFindTaxUrl:'/blog/월세-세액공제-계약서-전입신고-이체내역'},
  {id:'pension',label:'연금저축·IRP',detail:'기존 납입 내역과 적용 대상 확인',officialUrl:PROOF,relatedFindTaxUrl:'/calculator/연말정산'},
  {id:'family',label:'부양가족',detail:'자료제공 동의, 자격, 중복공제 점검',officialUrl:NTS,relatedFindTaxUrl:GUIDE},
  {id:'job',label:'이직·중도퇴사',detail:'해당할 경우 이전 근무지 원천징수영수증 등 확인',officialUrl:'https://www.law.go.kr/LSW/lsLinkProc.do?efYd=20261217&joNo=013800&lsNm=%EC%86%8C%EB%93%9D%EC%84%B8%EB%B2%95&mode=11',relatedFindTaxUrl:'/blog/이직-중도퇴사-연말정산-원천징수영수증'},
].map(x=>Object.freeze({...x,status:'pending'})));
export function validateQuestionSet(questions){
  const errors=[];
  if (!Array.isArray(questions)||questions.length!==6) return {ok:false,errors:['exactly six questions required']};
  const seen=new Set();
  for(const q of questions){
    if(!q||typeof q!=='object'){errors.push('invalid question');continue;}
    if(typeof q.id!=='string'||!q.id||seen.has(q.id))errors.push('invalid or duplicate id');
    seen.add(q.id);
    if(q.taxYear!==2026||q.reviewStatus!=='PASS'||q.checkedAt!==checkedAt)errors.push('review gate');
    if(!['check','review'].includes(q.expectedChoice)||JSON.stringify(q.choices)!=='["check","review"]')errors.push('invalid choice');
    for(const key of ['scenario','itemLabel','explanation','category','symbol'])if(typeof q[key]!=='string'||!q[key].trim())errors.push('missing '+key);
    try{const u=new URL(q.sourceUrl);if(u.protocol!=='https:'||!['www.nts.go.kr','nts.go.kr','taxlaw.nts.go.kr'].includes(u.hostname)||u.username||u.password||u.port)errors.push('unapproved source');}catch{errors.push('invalid source');}
  }
  return {ok:errors.length===0,errors};
}
