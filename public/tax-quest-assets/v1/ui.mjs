import {QUESTIONS,CHECKLIST,validateQuestionSet} from './questions.mjs';
import {createRound,choose,advanceClock,getBand,getPreparationProgress,DURATION_MS} from './game.mjs';
import {BAND_LABELS,buildShareUrl,renderResultCard,shareCardText,copyShareUrl,downloadCard} from './share.mjs';
import {createQuestAnalytics,sourceBucket,normalizedLocation,startGoogleTransport} from './analytics.mjs';

const $=id=>document.getElementById(id);
const screens=['idle','playing','result','quest'];
let round=null,attempt='first',timedStarts=0,currentScreen='idle',interval=0,delay=0,locked=false,generation=0,cardBlob=null,cardPromise=null;
let roundObserved=false,finishObserved=false;
let checklist=CHECKLIST.map(x=>({...x}));
let analytics=createQuestAnalytics({host:location.hostname,enabled:false});
let transport=null,consentDecision=false;
const common={game_version:'v1'};
const emit=(name,props={})=>analytics.emit(name,{...common,...props});
const setText=(id,value)=>{$(id).textContent=String(value);};
function show(id,focusId){
  currentScreen=id;
  for(const key of screens)$(key).hidden=key!==id;
  if(focusId)$(focusId).focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'instant'});
}
function clearTimers(){clearInterval(interval);clearTimeout(delay);interval=0;delay=0;locked=false;}
function start(mode){
  clearTimers();generation++;cardBlob=null;cardPromise=null;roundObserved=false;finishObserved=false;
  round=createRound(QUESTIONS,performance.now(),mode);
  attempt=mode==='untimed'?'practice':timedStarts++===0?'first':'replay';
  analytics.newRound();
  roundObserved=emit('taxquest_start',{mode,attempt});
  setText('feedback','선택하면 준비 이유를 보여드려요.');$('feedback').className='feedback';
  show('playing','play-heading');renderQuestion();tick();
  if(mode==='timed')interval=setInterval(tick,75);
}
function renderDots(){
  const target=$('wave-dots');target.replaceChildren();
  for(let i=0;i<6;i++){
    const s=document.createElement('span');
    const a=round.answers[i];s.className=a?(a.correct?'good':'bad'):i===round.currentIndex?'current':'';
    target.append(s);
  }
}
function renderQuestion(){
  if(round.phase!=='playing')return;
  const q=QUESTIONS[round.currentIndex];
  setText('progress-label',`${round.currentIndex+1} / 6`);setText('score-label',round.correctCount*100+'점');
  setText('item-category',q.category);setText('item-symbol',q.symbol);setText('scenario',q.scenario);setText('item-label',q.itemLabel);
  $('item-card').classList.remove('enter');void $('item-card').offsetWidth;$('item-card').classList.add('enter');
  $('choose-check').disabled=false;$('choose-review').disabled=false;locked=false;
  renderDots();
}
function tick(){
  if(!round||currentScreen!=='playing')return;
  if(round.mode==='untimed'){setText('timer-num','∞');setText('timer-unit','');$('time-bar').hidden=true;$('timer-num').parentElement.classList.remove('urgent');return;}
  $('time-bar').hidden=false;
  const now=performance.now(),remaining=Math.max(0,round.deadline-now);
  setText('timer-num',Math.ceil(remaining/1000));setText('timer-unit','초');
  $('time-bar').value=remaining;$('timer-num').parentElement.classList.toggle('urgent',remaining<6000);
  const next=advanceClock(round,now);
  if(next!==round){round=next;finish();}
}
function answer(choice){
  if(locked||!round||round.phase!=='playing')return;
  const q=QUESTIONS[round.currentIndex],before=round;
  round=choose(round,q.id,choice,performance.now());
  if(round===before)return;
  if(round.finishReason==='timeout'){finish();return;}
  locked=true;$('choose-check').disabled=true;$('choose-review').disabled=true;
  const answer=round.answers.at(-1),f=$('feedback');f.replaceChildren();f.className='feedback '+(answer.correct?'good':'bad');
  const strong=document.createElement('strong');strong.textContent=answer.correct?'정답! +100점':'조건을 한 번 더 확인해요.';
  f.append(strong,document.createTextNode(q.explanation));setText('score-label',round.correctCount*100+'점');renderDots();
  delay=setTimeout(()=>{if(round.phase==='result')finish();else{tick();if(currentScreen==='playing'){renderQuestion();$('item-label').focus({preventScroll:true});}}},650);
}
function finish(){
  if(currentScreen!=='playing'||round?.phase!=='result')return;
  clearTimers();
  const band=getBand(round.correctCount);
  if(roundObserved)finishObserved=emit('taxquest_finish',{mode:round.mode,attempt,finish_reason:round.finishReason,result_band:band});
  setText('result-status',round.finishReason==='timeout'?'TIME UP · 시간 종료':'ROUND COMPLETE · 6개 응답 완료');
  setText('result-heading',BAND_LABELS[band]);setText('result-correct',round.correctCount);setText('result-points','가상점수 '+round.correctCount*100+'점');
  setText('result-caption',round.finishReason==='timeout'?round.answers.length+'개 아이템을 선택했어요. 시간제한 없이 다시 연습할 수 있어요.':'이제 실제 준비해야 할 자료를 하나씩 확인해 보세요.');
  const m=$('result-meter');m.replaceChildren();for(let i=0;i<6;i++){const s=document.createElement('span');if(i<round.correctCount)s.className='good';m.append(s);}
  const review=$('answers-review');review.replaceChildren();
  for(const q of QUESTIONS){
    const a=round.answers.find(x=>x.id===q.id),p=document.createElement('p'),b=document.createElement('b');
    b.textContent=(a?(a.correct?'✓ ':'다시 확인 · '):'미응답 · ')+q.category+' — ';
    p.append(b,document.createTextNode(q.explanation));const link=document.createElement('a');link.href=q.sourceUrl;link.textContent='국세청 근거';link.rel='noopener noreferrer';review.append(p,link);
  }
  setText('share-status','');$('share-fallback').hidden=true;$('share-url').value=buildShareUrl();
  show('result','result-heading');
  const gen=generation;
  cardPromise=renderResultCard(round.correctCount).then(blob=>{if(gen===generation)cardBlob=blob;return blob;}).catch(()=>null);
}
function goIdle(){
  clearTimers();generation++;round=null;cardBlob=null;cardPromise=null;attempt='first';roundObserved=false;finishObserved=false;show('idle','hero-title');
}
function updateChecklist(){
  const p=getPreparationProgress(checklist);
  setText('quest-count',p.applicable===0?'해당 항목 없음':p.done+' / '+p.applicable+' 확인');
  $('quest-bar').max=p.applicable||1;$('quest-bar').value=p.done;
}
function renderChecklist(){
  const target=$('checklist-items');target.replaceChildren();
  for(const item of checklist){
    const row=document.createElement('article');row.className='check-row';
    const h=document.createElement('h3');h.id='check-label-'+item.id;h.textContent=item.label;
    const p=document.createElement('p');p.textContent=item.detail;
    const select=document.createElement('select');select.setAttribute('aria-labelledby',h.id);
    for(const [value,label] of [['pending','아직 미확인'],['done','확인 완료'],['na','해당 없음'],['needs_review','추가 확인·증빙 필요']]){
      const o=document.createElement('option');o.value=value;o.textContent=label;select.append(o);
    }
    select.value=item.status;select.addEventListener('change',()=>{if(['pending','done','na','needs_review'].includes(select.value)){item.status=select.value;updateChecklist();}});
    const links=document.createElement('div');links.className='check-links';
    for(const [url,label,cta] of [[item.relatedFindTaxUrl,item.id==='pension'?'연금·IRP 계산기':'FindTax 가이드',item.id==='pension'?'calculator':'guide'],[item.officialUrl,'공식 근거','official']]){
      const a=document.createElement('a');a.href=url;a.textContent=label;a.dataset.cta=cta;a.rel='noopener noreferrer';links.append(a);
    }
    row.append(h,p,select,links);target.append(row);
  }
  updateChecklist();
}
function enterQuest(entry){
  if(entry==='direct'){analytics.newRound();emit('taxquest_real_quest_start',{entry:'direct'});}
  else if(finishObserved)emit('taxquest_real_quest_start',{entry:round.mode==='untimed'?'practice':round.finishReason==='timeout'?'timeout':attempt==='first'?'first_completed':'replay_completed'});
  renderChecklist();show('quest','quest-heading');
}
async function copy(){
  emit('taxquest_share_intent',{share_method:'copy'});
  try{if(await copyShareUrl()){emit('taxquest_share_copy_success',{share_method:'copy'});setText('share-status','도전 링크를 복사했어요.');return;}}catch{}
  $('share-fallback').hidden=false;$('share-url').focus();$('share-url').select();setText('share-status','자동 복사가 지원되지 않아요. 링크를 직접 복사해 주세요.');
}
async function download(){
  emit('taxquest_share_intent',{share_method:'download'});
  const blob=cardBlob||await cardPromise;
  if(blob){downloadCard(blob);setText('share-status','카드 이미지를 다운로드할 수 있도록 준비했어요.');}
  else{setText('share-status','이미지 생성이 지원되지 않아요. 도전 링크를 복사할 수 있어요.');$('share-fallback').hidden=false;}
}
async function share(){
  if(cardBlob&&typeof File==='function'&&navigator.canShare&&navigator.share){
    const file=new File([cardBlob],'FindTax-TaxQuest-result.png',{type:'image/png'});
    const data={files:[file],title:'FindTax 30초 연말정산 퀘스트',text:shareCardText(round.correctCount)+'\n'+buildShareUrl()};
    if(navigator.canShare(data)){
      emit('taxquest_share_intent',{share_method:'file'});
      try{await navigator.share(data);setText('share-status','공유 화면을 열었어요. 실제 게시 여부는 확인할 수 없어요.');return;}
      catch(e){if(e?.name==='AbortError'){setText('share-status','공유를 취소했어요.');return;}}
    }
  }
  // Do not silently claim a share or force upload. Explicit download/copy alternatives.
  setText('share-status','이 브라우저에서는 이미지 공유가 지원되지 않을 수 있어요. 아래 저장 또는 링크 복사를 이용하세요.');
  $('share-fallback').hidden=false;
}
function setupMeasurement(){
  const tag=document.body.dataset.measurementTag;
  if(location.hostname!=='findtax.kr'||!/^G-[A-Z0-9]{6,20}$/.test(tag||'')||navigator.webdriver)return;
  try{if(localStorage.getItem('_ft_internal')==='1')return;}catch{return;}
  $('measurement').hidden=false;
  $('accept-measurement').addEventListener('click',()=>{
    if(consentDecision)return;
    const query=location.search;
    transport=startGoogleTransport({tag,host:location.hostname,query,onError:()=>{analytics.revoke();transport?.revoke();setText('measurement-state','측정 연결에 실패했어요. 게임은 계속 이용할 수 있어요.');}});
    consentDecision=true;$('accept-measurement').disabled=true;setText('decline-measurement','측정 중단');
    if(!transport){setText('measurement-state','측정은 시작되지 않았어요.');return;}
    analytics=createQuestAnalytics({host:location.hostname,consent:true,enabled:true,send:transport.send});
    emit('taxquest_view',{source_bucket:sourceBucket(query)});
    setText('measurement-state','이 화면의 선택 통계를 허용했습니다. 언제든 중단할 수 있어요.');
  });
  $('decline-measurement').addEventListener('click',()=>{
    consentDecision=true;analytics.revoke();transport?.revoke();roundObserved=false;finishObserved=false;
    $('accept-measurement').disabled=true;$('decline-measurement').disabled=true;setText('measurement-state','이 화면의 측정을 허용하지 않습니다.');
  });
}
function init(){
  // Discard arbitrary incoming values before navigation or an opt-in telemetry loader.
  const safe=new URL(normalizedLocation(location.search));
  try{history.replaceState(history.state,'',safe.pathname+safe.search+(location.hash==='#quest'?'#quest':''));}catch{}
  if(!validateQuestionSet(QUESTIONS).ok){$('idle').hidden=true;$('fatal').hidden=false;return;}
  $('hero-title').tabIndex=-1;
  $('start').addEventListener('click',()=>start('timed'));$('practice').addEventListener('click',()=>start('untimed'));
  $('choose-check').addEventListener('click',()=>answer('check'));$('choose-review').addEventListener('click',()=>answer('review'));
  $('exit').addEventListener('click',goIdle);$('replay').addEventListener('click',()=>start('timed'));
  $('direct-quest').addEventListener('click',e=>{e.preventDefault();enterQuest('direct');});
  $('result-quest').addEventListener('click',()=>enterQuest('result'));$('quest-back').addEventListener('click',()=>{if(round?.phase==='result')show('result','result-heading');else goIdle();});
  $('copy-link').addEventListener('click',copy);$('download').addEventListener('click',download);$('share').addEventListener('click',share);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick();});
  document.addEventListener('click',e=>{const a=e.target instanceof Element?e.target.closest('a[data-cta]'):null;if(a)emit('taxquest_cta_click',{cta_type:a.dataset.cta});});
  setupMeasurement();
  if(location.hash==='#quest')enterQuest('direct');
}
init();
