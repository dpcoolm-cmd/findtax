// No analytics library, network or storage here. A verified opt-in transport is a separate release gate.
const campaign='taxquest_2027_launch';
const sourceMap=Object.freeze({naver_blog:['referral','education_a'],threads:['organic_social','thread_a'],instagram:['organic_social','reel_a'],youtube:['organic_social','short_a'],share:['referral','result_card']});
const schema=Object.freeze({
  taxquest_view:{source_bucket:['direct',...Object.keys(sourceMap)]},
  taxquest_start:{mode:['timed','untimed'],attempt:['first','replay','practice']},
  taxquest_finish:{mode:['timed','untimed'],attempt:['first','replay','practice'],finish_reason:['completed','timeout'],result_band:['beginner','checking','ready']},
  taxquest_share_intent:{share_method:['file','copy','download']},
  taxquest_share_copy_success:{share_method:['copy']},
  taxquest_real_quest_start:{entry:['first_completed','replay_completed','timeout','practice','direct']},
  taxquest_cta_click:{cta_type:['guide','calculator','official']},
});
const perRound=new Set(['taxquest_start','taxquest_finish','taxquest_real_quest_start']);
export function sourceBucket(query=''){
  const u=new URLSearchParams(query),s=u.get('utm_source');
  const mode=Object.prototype.hasOwnProperty.call(sourceMap,s)?sourceMap[s]:null;
  if(!mode||['utm_source','utm_medium','utm_campaign','utm_content'].some(k=>u.getAll(k).length!==1)||u.get('utm_medium')!==mode[0]||u.get('utm_content')!==mode[1]||u.get('utm_campaign')!==campaign)return 'direct';
  return s;
}
export function normalizedLocation(query=''){
  const u=new URL('https://findtax.kr/tax-quest'),s=sourceBucket(query);
  if(s!=='direct') for(const [k,v] of [['utm_source',s],['utm_medium',sourceMap[s][0]],['utm_campaign',campaign],['utm_content',sourceMap[s][1]]])u.searchParams.set(k,v);
  return u.href;
}
export function createQuestAnalytics({host,consent=false,enabled=false,excluded=false,send=()=>{}}){
  let optedIn=consent===true;
  const pageSeen=new Set(),roundSeen=new Set();
  let active=null,finished=null;
  return {newRound(){roundSeen.clear();active=null;finished=null;},revoke(){optedIn=false;},emit(name,props){
    if(host!=='findtax.kr'||!enabled||!optedIn||excluded||!Object.prototype.hasOwnProperty.call(schema,name)||!props||typeof props!=='object')return false;
    const rules=schema[name],keys=Object.keys(props),required=['game_version',...Object.keys(rules)];
    if(keys.length!==required.length||required.some(k=>!Object.prototype.hasOwnProperty.call(props,k))||props.game_version!=='v1')return false;
    for(const [key,allowed] of Object.entries(rules))if(!allowed.includes(props[key]))return false;
    const seen=perRound.has(name)?roundSeen:name==='taxquest_view'?pageSeen:null;
    if(seen?.has(name))return false;
    if(name==='taxquest_start'){
      if((props.mode==='untimed')!==(props.attempt==='practice'))return false;
      if(props.attempt==='first'&&pageSeen.has('first_start'))return false;
    }
    if(name==='taxquest_finish'&&(!active||active.mode!==props.mode||active.attempt!==props.attempt))return false;
    if(name==='taxquest_real_quest_start'&&props.entry!=='direct'){
      if(!active||!finished)return false;
      const expected=active.mode==='untimed'?'practice':finished==='timeout'?'timeout':active.attempt==='first'?'first_completed':'replay_completed';
      if(props.entry!==expected)return false;
    }
    try{
      send(name,{...props});seen?.add(name);
      if(name==='taxquest_start'){active={mode:props.mode,attempt:props.attempt};if(props.attempt==='first')pageSeen.add('first_start');}
      if(name==='taxquest_finish')finished=props.finish_reason;
      return true;
    }catch{return false;}
  }};
}

// A production opt-in is disabled unless the separate build flag is set.
// Keep all automatic page views off, normalize location and deny advertising consent.
// A release must independently verify the Google property and automatic collection.
export function startGoogleTransport({tag,host,query,onError=()=>{}}){
  if(host!=='findtax.kr'||!/^G-[A-Z0-9]{6,20}$/.test(tag)||typeof window==='undefined')return null;
  const location=normalizedLocation(query);
  try{
    window.history.replaceState(window.history.state,'',location);
    window['ga-disable-'+tag]=false;
    window.dataLayer=window.dataLayer||[];
    const gtag=function(){window.dataLayer.push(arguments);};
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js',new Date());
    const fixed={page_location:location,page_referrer:'',page_title:'FindTax TaxQuest',send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,ignore_referrer:true};
    gtag('set',fixed);
    gtag('config',tag,fixed);
    const script=document.createElement('script');
    script.async=true;script.referrerPolicy='no-referrer';script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(tag);
    script.onerror=onError;document.head.append(script);
    let active=true;
    return {send(name,props){if(active)gtag('event',name,{...props,...fixed,send_to:tag});},revoke(){active=false;window['ga-disable-'+tag]=true;script.remove();}};
  }catch{onError();return null;}
}
