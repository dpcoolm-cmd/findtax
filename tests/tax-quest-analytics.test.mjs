import assert from 'node:assert/strict';
import test from 'node:test';
import { createQuestAnalytics, sourceBucket, normalizedLocation } from '../public/tax-quest-assets/v1/analytics.mjs';
const p={game_version:'v1',mode:'timed',attempt:'first'};
test('preview, no consent, excluded QA, disabled transport block events',()=>{
  for (const opts of [{host:'preview.vercel.app',consent:true,enabled:true},{host:'findtax.kr',consent:false,enabled:true},{host:'findtax.kr',consent:true,enabled:false},{host:'findtax.kr',consent:true,enabled:true,excluded:true}]) {
    let n=0;const a=createQuestAnalytics({...opts,send:()=>n++});
    assert.equal(a.emit('taxquest_start',p),false); assert.equal(n,0);
  }
});
test('bounded enums, invalid properties, duplicate start and finish, revoke',()=>{
  const calls=[];const a=createQuestAnalytics({host:'findtax.kr',consent:true,enabled:true,send:(n,x)=>calls.push([n,x])});
  assert.equal(a.emit('taxquest_start',{...p,salary:123}),false);
  assert.equal(a.emit('taxquest_start',{...p,mode:'private payload'}),false);
  assert.equal(a.emit('taxquest_start',p),true);
  assert.equal(a.emit('taxquest_start',p),false);
  const f={...p,finish_reason:'timeout',result_band:'beginner'};
  assert.equal(a.emit('taxquest_finish',f),true);
  assert.equal(a.emit('taxquest_finish',f),false);
  a.newRound();
  assert.equal(a.emit('taxquest_start',{...p,attempt:'replay'}),true);
  a.revoke();
  assert.equal(a.emit('taxquest_finish',{...f,attempt:'replay'}),false);
  assert.equal(calls.length,3);
});
test('unknown UTM, extraneous user input, hash and referrer excluded; exact tagged sources',()=>{
  assert.equal(sourceBucket('?utm_source=share&utm_medium=referral&utm_campaign=taxquest_2027_launch&utm_content=result_card&salary=55000000'),'share');
  assert.equal(sourceBucket('?utm_source=share&utm_medium=bad&utm_campaign=taxquest_2027_launch&utm_content=result_card'),'direct');
  assert.equal(sourceBucket('?utm_source=evil'),'direct');
  assert.equal(normalizedLocation('?email=private%40example.com#x'),'https://findtax.kr/tax-quest');
  assert.equal(normalizedLocation('?utm_source=threads&utm_medium=organic_social&utm_campaign=taxquest_2027_launch&utm_content=thread_a&name=abc'),'https://findtax.kr/tax-quest?utm_source=threads&utm_medium=organic_social&utm_campaign=taxquest_2027_launch&utm_content=thread_a');
});
test('provider failure is nonblocking',()=>{
  const a=createQuestAnalytics({host:'findtax.kr',enabled:true,consent:true,send(){throw Error('unavailable')}});
  assert.equal(a.emit('taxquest_start',p),false);
});
test('first-attempt gate rejects timeout-to-replay inflation or inconsistent properties',()=>{
  const calls=[];const a=createQuestAnalytics({host:'findtax.kr',consent:true,enabled:true,send:(n,x)=>calls.push([n,x])});
  assert.equal(a.emit('taxquest_start',{...p,attempt:'practice'}),false);
  assert.equal(a.emit('taxquest_start',p),true);
  assert.equal(a.emit('taxquest_finish',{...p,finish_reason:'timeout',result_band:'beginner'}),true);
  assert.equal(a.emit('taxquest_real_quest_start',{game_version:'v1',entry:'first_completed'}),false);
  a.newRound();
  assert.equal(a.emit('taxquest_start',p),false);
  assert.equal(a.emit('taxquest_start',{...p,attempt:'replay'}),true);
  assert.equal(a.emit('taxquest_finish',{...p,attempt:'replay',finish_reason:'completed',result_band:'ready'}),true);
  assert.equal(a.emit('taxquest_real_quest_start',{game_version:'v1',entry:'first_completed'}),false);
  assert.equal(a.emit('taxquest_real_quest_start',{game_version:'v1',entry:'replay_completed'}),true);
  assert.equal(calls.filter(([n,x])=>n==='taxquest_finish'&&x.attempt==='first'&&x.finish_reason==='completed').length,0);
});
