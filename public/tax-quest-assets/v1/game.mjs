import {validateQuestionSet} from './questions.mjs';
export const DURATION_MS=30000;
export function createRound(questions,nowMs,mode='timed'){
  if(!validateQuestionSet(questions).ok||!Number.isFinite(nowMs)||!['timed','untimed'].includes(mode))throw new Error('Invalid round');
  return {phase:'playing',mode,questions,startedAt:nowMs,deadline:mode==='timed'?nowMs+DURATION_MS:null,currentIndex:0,answers:[],correctCount:0,finishReason:null,roundVersion:'v1'};
}
export function advanceClock(s,nowMs){
  if(s.phase==='playing'&&s.mode==='timed'&&Number.isFinite(nowMs)&&nowMs>=s.deadline)return {...s,phase:'result',finishReason:'timeout'};
  return s;
}
export function choose(s,questionId,choice,nowMs){
  const clock=advanceClock(s,nowMs);
  if(clock!==s||s.phase!=='playing'||!Number.isFinite(nowMs)||nowMs<s.startedAt)return clock;
  const q=s.questions[s.currentIndex];
  if(!q||q.id!==questionId||!q.choices.includes(choice))return s;
  const correct=q.expectedChoice===choice;
  const answers=[...s.answers,{id:q.id,choice,correct}];
  const finished=answers.length===s.questions.length;
  return {...s,answers,correctCount:answers.filter(a=>a.correct).length,currentIndex:answers.length,phase:finished?'result':'playing',finishReason:finished?'completed':null};
}
export function getBand(count){
  if(!Number.isInteger(count)||count<0||count>6)throw new Error('Invalid score');
  return count>=5?'ready':count>=3?'checking':'beginner';
}
export function getPreparationProgress(items){
  const applicable=items.filter(x=>x.status!=='na').length;
  const done=items.filter(x=>x.status==='done').length;
  return {done,applicable,ratio:applicable===0?null:done/applicable};
}
export function firstAttemptMetrics(rounds){
  const first=rounds.find(r=>r.mode==='timed');
  if(!first)return {starts:0,completed:0,questStarted:0};
  const completed=first.finishReason==='completed'?1:0;
  return {starts:1,completed,questStarted:completed&&first.questStarted?1:0};
}
