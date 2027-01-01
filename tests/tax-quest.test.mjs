import assert from 'node:assert/strict';
import test from 'node:test';
import { GET } from '../app/tax-quest/route.ts';
import { QUESTIONS, CHECKLIST, validateQuestionSet } from '../public/tax-quest-assets/v1/questions.mjs';
import { createRound, choose, advanceClock, getBand, getPreparationProgress, firstAttemptMetrics } from '../public/tax-quest-assets/v1/game.mjs';
import { buildShareUrl, shareCardText } from '../public/tax-quest-assets/v1/share.mjs';

test('static independent HTML, strict CSP and no ads or root scripts', async () => {
  const response = GET();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'text/html; charset=utf-8');
  assert.equal(response.headers.get('x-robots-tag'), 'noindex, follow');
  assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
  assert.match(response.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.match(response.headers.get('content-security-policy'), /connect-src 'none'/);
  const html = await response.text();
  assert.match(html, /<html lang="ko">/);
  assert.match(html, /rel="canonical" href="https:\/\/findtax.kr\/tax-quest"/);
  assert.match(html, /<meta name="robots" content="noindex, follow"/);
  assert.doesNotMatch(html,/adsbygoogle|googlesyndication|udeukdashboard|\/api\/track|SitePageTracker|google-tag-manager/);
});
test('six vetted questions; exact official hostname; duplicate, hold, missing explanation invalid',()=>{
  assert.deepEqual(validateQuestionSet(QUESTIONS),{ok:true,errors:[]});
  for (const bad of [
    QUESTIONS.slice(1),
    QUESTIONS.map((q,i)=>i===1?{...q,id:QUESTIONS[0].id}:q),
    QUESTIONS.map((q,i)=>i===0?{...q,reviewStatus:'HOLD'}:q),
    QUESTIONS.map((q,i)=>i===0?{...q,explanation:''}:q),
    QUESTIONS.map((q,i)=>i===0?{...q,sourceUrl:'https://nts.go.kr.evil.example/'}:q),
  ]) assert.equal(validateQuestionSet(bad).ok,false);
});
test('exact 30-second deadline, correct at 29,999 ms, not at 30,000',()=>{
  const r=createRound(QUESTIONS,1000);
  assert.equal(r.deadline,31000);
  const q=QUESTIONS[0];
  assert.equal(choose(r,q.id,q.expectedChoice,30999).correctCount,1);
  const timedOut=choose(r,q.id,q.expectedChoice,31000);
  assert.equal(timedOut.correctCount,0);
  assert.equal(timedOut.finishReason,'timeout');
  assert.equal(advanceClock(r,36000).finishReason,'timeout');
});
test('duplicate answer and invalid choice cannot change score; six answers completes',()=>{
  let r=createRound(QUESTIONS,1000);
  const first=QUESTIONS[0];
  const a=choose(r,first.id,first.expectedChoice,2000);
  assert.equal(choose(a,first.id,first.expectedChoice,2001),a);
  assert.equal(choose(a,QUESTIONS[1].id,'unknown',2002),a);
  for (const [i,q] of QUESTIONS.entries()) r=choose(r,q.id,q.expectedChoice,2000+i);
  assert.equal(r.phase,'result');
  assert.equal(r.finishReason,'completed');
  assert.equal(r.correctCount,6);
  assert.equal(choose(r,first.id,first.expectedChoice,29000),r);
  assert.equal(getBand(0),'beginner'); assert.equal(getBand(3),'checking'); assert.equal(getBand(6),'ready');
});
test('unlimited practice, restart, all incorrect, checklist denominator',()=>{
  let r=createRound(QUESTIONS,0,'untimed');
  for (const q of QUESTIONS) r=choose(r,q.id,q.expectedChoice==='check'?'review':'check',999999);
  assert.equal(r.finishReason,'completed'); assert.equal(r.correctCount,0);
  assert.equal(createRound(QUESTIONS,10).correctCount,0);
  assert.equal(getPreparationProgress(CHECKLIST.map(x=>({...x,status:'na'}))).ratio,null);
  const mixed=CHECKLIST.map((x,i)=>({...x,status:i===0?'done':i===1?'na':'needs_review'}));
  assert.deepEqual(getPreparationProgress(mixed),{done:1,applicable:5,ratio:0.2});
});
test('first timed attempt timeout then replay completion never inflates first-attempt gate',()=>{
  const rounds=[{mode:'timed',finishReason:'timeout',questStarted:false},{mode:'timed',finishReason:'completed',questStarted:true}];
  assert.deepEqual(firstAttemptMetrics(rounds),{starts:1,completed:0,questStarted:0});
  assert.deepEqual(firstAttemptMetrics([{mode:'untimed',finishReason:'completed',questStarted:true}]),{starts:0,completed:0,questStarted:0});
  assert.deepEqual(firstAttemptMetrics([{mode:'untimed',finishReason:'completed',questStarted:true},{mode:'timed',finishReason:'completed',questStarted:true}]),{starts:1,completed:1,questStarted:1});
});
test('share only fixed tagged URL, no score or user data; score is simulated',()=>{
  assert.equal(buildShareUrl('private',6),'https://findtax.kr/tax-quest?utm_source=share&utm_medium=referral&utm_campaign=taxquest_2027_launch&utm_content=result_card');
  const t=shareCardText(6);
  assert.match(t,/600/); assert.match(t,/실제 환급금 아님/);
});
