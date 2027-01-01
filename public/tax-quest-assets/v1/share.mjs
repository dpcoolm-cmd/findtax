import {getBand} from './game.mjs';
export const BAND_LABELS=Object.freeze({beginner:'준비 입문',checking:'점검 중',ready:'준비왕!'});
export function buildShareUrl(){
  return 'https://findtax.kr/tax-quest?utm_source=share&utm_medium=referral&utm_campaign=taxquest_2027_launch&utm_content=result_card';
}
export function shareCardText(count){
  return 'FindTax · 30초 연말정산 준비력\n'+BAND_LABELS[getBand(count)]+' · '+count+'/6 · 가상점수 '+count*100+'점\n학습용 · 실제 환급금 아님';
}
export async function renderResultCard(count){
  const band=BAND_LABELS[getBand(count)];
  if(document.fonts?.ready)await document.fonts.ready;
  const c=document.createElement('canvas');c.width=1080;c.height=1350;
  const x=c.getContext('2d');if(!x)throw Error('Canvas unavailable');
  x.fillStyle='#0c2926';x.fillRect(0,0,1080,1350);
  x.fillStyle='#123f37';x.beginPath();x.arc(1070,110,380,0,Math.PI*2);x.fill();
  x.fillStyle='#18473f';x.beginPath();x.arc(40,1190,360,0,Math.PI*2);x.fill();
  x.strokeStyle='#457264';x.lineWidth=3;x.strokeRect(52,52,976,1246);
  const font=(size,weight=700)=>x.font=weight+' '+size+'px system-ui, "Noto Sans CJK KR", sans-serif';
  const line=(t,y,size,color='#fff',weight=700)=>{font(size,weight);x.fillStyle=color;x.textAlign='center';x.fillText(t,540,y,960);};
  line('FINDTAX  /  TAX QUEST',145,36,'#b9e6bd',800);
  line('13월의 월급 구출작전',260,61);
  line('30초 연말정산 준비력',332,44,'#d1ece3',500);
  line(band,490,72,'#c7f18a');
  line(count+' / 6',706,180);
  line('가상점수 '+count*100+'점',795,50,'#c7f18a');
  for(let i=0;i<6;i++){x.fillStyle=i<count?'#b9ec77':'#34574d';x.beginPath();x.roundRect(175+i*125,865,105,22,11);x.fill();}
  line('당신도 도전해 볼래요?',1040,51);
  line('findtax.kr/tax-quest',1125,42,'#c7f18a');
  line('학습용 · 실제 환급금 아님',1220,33,'#c6d8d3',600);
  return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('PNG unavailable')),'image/png'));
}
export async function copyShareUrl(){
  const url=buildShareUrl();
  if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);return true;}
  return false;
}
export function downloadCard(blob){
  const href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download='FindTax-TaxQuest-result.png';a.click();setTimeout(()=>URL.revokeObjectURL(href),10000);
}
