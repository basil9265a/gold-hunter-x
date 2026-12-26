'use strict';
(() => {
const $=id=>document.getElementById(id);
const all=s=>document.querySelectorAll(s);
const paths={
 wallet:'M20 8V6H5a2 2 0 1 0 0 4h16v10H5a2 2 0 0 1-2-2V8M21 13h-5v4h5M6 6l10-3 1 3',
 goal:'M20.5 10A9 9 0 1 1 14 3.4M16 11A4.5 4.5 0 1 1 13 7.6M12 12l5-5m0 0V5l3-3v3h3l-3 3h-3Z',
 flag:'M5 21V4m0 1q4-3 8-1t7 0v10q-3 2-7 0t-8 1',
 plus:'M12 4V20M4 12H20', x:'M5 5L19 19M19 5L5 19',
 pen:'M4 16L17 3L21 7L8 20L3 21ZM14 6L18 10',
 check:'M4 12L9 17L20 6',
 eye:'M2 12Q12 -4 22 12Q12 28 2 12Z M15.3 12a3.3 3.3 0 1 1-6.6 0a3.3 3.3 0 1 1 6.6 0',
 hidden:'M3 3L21 21 M9 5Q16 3 22 12L19 16 M6 6Q3 9 2 12Q8 21 16 18 M10 10A3 3 0 0 0 14 14',
 mail:'M4 4H20Q22 4 22 6V18Q22 20 20 20H4Q2 20 2 18V6Q2 4 4 4ZM3 6L12 13L21 6',
 lock:'M5 10H19Q20 10 20 12V20Q20 21 18 21H6Q4 21 4 20V12Q4 10 5 10ZM7 10V7a5 5 0 0 1 10 0V10M12 14V17',
 install:'M12 3V15M7 10L12 15L17 10M4 15V19Q4 21 6 21H18Q20 21 20 19V15',
 arrow:'M4 12H20M13 5L20 12L13 19',
 home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',
 history:'M3 4V10H9M3 10A9 9 0 1 1 4 17M12 7V12L16 14',
 settings:'M4 6H8M12 6H20M4 12H14M18 12H20M4 18H6M10 18H20M8 4H12V8H8ZM14 10H18V14H14ZM6 16H10V20H6Z',
 refresh:'M21 4V10H15M3 20V14H9M21 10A9.2 9.2 0 0 0 4 7M3 14A9.2 9.2 0 0 0 20 17',
 bot:'M12 3V7M10 3H14M6 7H18Q21 7 21 10V17Q21 20 18 20H6Q3 20 3 17V10Q3 7 6 7ZM8 12V14M16 12V14M1 13H3M21 13H23',
 market:'M3 3V21H21M6 15L11 10L14 13L21 6M16 6H21V11',
 play:'M6 4L20 12L6 20Z',stop:'M5 5H19V19H5Z',
 exit:'M10 4H4V20H10M9 12H21M16 7L21 12L16 17'
};
function icon(el,key) {
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');
 svg.setAttribute('aria-hidden','true');
 const p=document.createElementNS(svg.namespaceURI,'path');
 p.setAttribute('d',paths[key]);svg.append(p);el.replaceChildren(svg);
}
all('[data-icon]').forEach(el=>icon(el,el.dataset.icon));
const read=(k)=>{try{return localStorage.getItem('ghx.ui.'+k)}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem('ghx.ui.'+k,v)}catch{}};
let ar=read('lang')!=='en',privateMode=read('hide')==='1';
const t=(a,e)=>ar?a:e;
const names={
 trend_follow:['متابعة الاتجاه','Trend Following'],momentum:['الزخم','Momentum'],
 ema:['المتوسط المتحرك','Moving Average'],rsi:['مؤشر القوة النسبية','RSI'],
 support_resistance:['الدعم والمقاومة','Support & Resistance'],breakout:['الاختراق','Breakout'],
 break_retest:['الكسر وإعادة الاختبار','Break & Retest'],w_pattern:['نموذج W','W Pattern'],
 m_pattern:['نموذج M','M Pattern'],news_trading:['تداول الأخبار','News Trading']
};
for(const [key,[a,e]] of Object.entries(names)){
 const row=document.createElement('label'),title=document.createElement('span'),check=document.createElement('input');
 title.dataset.en=e;title.textContent=a;row.className='pair';check.type='checkbox';check.id='strategy_'+key;
 row.append(title,check);$('strategies').append(row);
}
all('[data-en]').forEach(el=>el.dataset.ar=el.textContent);

function surface(canvas) {
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 const d=Math.min(2,window.devicePixelRatio||1);
 canvas.width=w*d;canvas.height=h*d;
 const ctx=canvas.getContext('2d');ctx.scale(d,d);
 return {ctx,w,h};
}
function landscape(){
 const s=surface($('hills'));if(!s)return;
 const {ctx:c,w,h}=s;
 let seed=1209;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'#d98d1700');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 const phone=w<640;
 glow(w*.5,h*.24,Math.min(330,w*.6),'#965d1622');
 for(let i=0;i<w*.32;i++){
   c.fillStyle='rgba(255,216,139,'+(.08+rnd()*.37)+')';
   c.fillRect(rnd()*w,rnd()*h,1,1);
 }
 for(const flip of [0,1]){
  c.save();if(flip){c.translate(w,0);c.scale(-1,1)}
  const height=phone?h*.26:h*(flip ? .46 : .52);
  const wave=(u,v)=>height+h*(phone ? .58 : 1)*(.31*u+.084*Math.sin(u*11+v*4+(flip?2.6:1))+.05*Math.sin(u*18-v*3)+v*.29+u*u*.26);
  glow(w*.12,wave(.12,0),Math.min(w*.27,320),'#b772172a');
  c.globalCompositeOperation='lighter';
  for(let i=0;i<74;i++){
   const v=i/74;
   const ink=c.createLinearGradient(0,0,w*.72,0);
   ink.addColorStop(0,'rgba(214,146,48,'+(.32*(1-v)+.02)+')');
   ink.addColorStop(.36,'rgba(245,184,80,'+(.42*(1-v))+')');
   ink.addColorStop(1,'#d08d2900');
   c.strokeStyle=ink;c.lineWidth=i===0?1.45:.65;c.beginPath();
   for(let x=0;x<=w*.74;x+=2)c.lineTo(x,wave(x/w,v));
   c.stroke();
  }
  for(let i=0;i<w*.93;i++){
   const u=rnd()*.5,x=w*u,y=wave(u,0)+(rnd()-.5)*h*.28*rnd();
   c.fillStyle='rgba(242,182,81,'+rnd()*.56+')';const r=rnd()*1.8;c.fillRect(x,y,r,r);
  }
  c.restore();
 }
}
let user=null,db=null,currentTab='dashboard',status=null,available=false,busy=false,
 generation=0,poll=null,inFlight=null,trades=null,logs=null,filter='all',samples=[],
 requestId=0,settings=null,toastTimer,historyError=false,commandInfo=null,saving=false;

function notify(msg){
 $('toast').textContent=msg;$('toast').hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,5000);
}
const money=v=>privateMode?'••••':v==null||!Number.isFinite(Number(v))?'—':
 new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(v));
const time=val=>new Date(val).toLocaleTimeString('en-GB',{timeZone:'Asia/Dubai',hour12:false});
function stamp(val){
 return !val||!Number.isFinite(Date.parse(val))?'—':new Date(val).toLocaleString(t('ar-AE','en-GB'),{timeZone:'Asia/Dubai',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
}
function greet(){
 const now=new Date(),hour=Number(time(now).slice(0,2));
 $('hello').textContent=hour<12?t('صباح الخير يا باسل','Good morning, Basil'):t('مساء الخير يا باسل',hour<18?'Good afternoon, Basil':'Good evening, Basil');
 $('today').textContent=now.toLocaleDateString(t('ar-AE','en-GB'),{weekday:'long',day:'numeric',month:'long',timeZone:'Asia/Dubai'})+' · '+time(now).slice(0,5)+t(' دبي',' Dubai');
}
function chart(){
 if(!user||currentTab!=='dashboard')return;
 const s=surface($('graph'));if(!s)return;
 const {ctx:c,w,h}=s;
 c.strokeStyle='#ffffff12';c.setLineDash([4,5]);
 for(let j=1;j<5;j++){c.beginPath();c.moveTo(0,j*h/5);c.lineTo(w,j*h/5);c.stroke()}
 c.setLineDash([]);
 $('spanTime').textContent='';$('range').replaceChildren();
 $('graphMessage').textContent=privateMode?t('القيم مخفية','Values hidden'):
 !online()?t('في انتظار اتصال البوت','Waiting for a connection'):
 samples.length<2?t('في انتظار قراءات جديدة','Waiting for new readings'):'';
 if($('graphMessage').textContent)return;
 const vs=samples.map(a=>a[1]),min=Math.min(...vs),max=Math.max(...vs);
 for(const [label,amount] of [[t('أدنى','Low'),min],[t('أعلى','High'),max]]){
  const part=node('span',label),val=node('b',money(amount));val.dir='ltr';part.append(val);$('range').append(part);
 }
 const first=samples[0][0],last=samples.at(-1)[0];
 $('spanTime').textContent=time(first)+' – '+time(last);
 const x=t=>5+(w-10)*(t-first)/Math.max(1,last-first);
 const y=v=>max===min?h/2:9+(h-18)*(max-v)/(max-min);
 const gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#fbc35a50');gradient.addColorStop(1,'#e2aa3a00');
 c.beginPath();samples.forEach(([a,b])=>c.lineTo(x(a),y(b)));
 c.strokeStyle='#f8ce73';c.lineWidth=2;c.stroke();
 c.lineTo(w-5,h);c.lineTo(5,h);c.closePath();c.fillStyle=gradient;c.fill();
 c.beginPath();c.arc(x(last),y(vs.at(-1)),4,0,Math.PI*2);c.fillStyle='#ffda86';c.fill();
}
function online(){
 const age=Date.now()-Date.parse(status?.last_heartbeat);
 return !!user&&navigator.onLine&&!!status?.connected&&age>=-30000&&age<30000;
}
// All controls target the single existing demo bridge. No portfolio ID is a trading destination.
function controls(){
 const live=online(),c=commandInfo;
 const expired=c?.status==='PENDING'&&Date.parse(c.expires_at)<=Date.now();
 const state=expired?'EXPIRED':c?.status;
 const pending=state==='PENDING'||state==='PROCESSING';
 const awaitingHeartbeat=state==='COMPLETED'&&c.command==='START'&&
  Date.parse(c.completed_at)>Date.parse(status?.last_heartbeat)&&status?.running!==true;
 const enabled=live&&available&&!busy;
 const title=!live?t('غير متصل','Offline'):status.running===true?t('يعمل','Running'):
  status.running===false?t('متوقف','Stopped'):t('غير معروف','Unknown');
 let feedback='';
 if(!live)feedback=t('بانتظار اتصال حديث من محرك MT5.','Waiting for a fresh MT5 engine signal.');
 else if(!available)feedback=t('بانتظار التحقق من الأوامر.','Waiting to verify commands.');
 else if(busy)feedback=t('جارٍ إرسال الطلب…','Sending request…');
 else if(c){
  const label={START:t('التشغيل','Start'),STOP:t('الإيقاف','Stop'),CLOSE_ALL:t('الإغلاق','Close all'),
   RELOAD_SETTINGS:t('تحديث الإعدادات','Reload settings')}[c.command]||t('طلب','Request');
  const response={PENDING:t('بانتظار المحرك','Queued'),PROCESSING:t('قيد التنفيذ','Processing'),
   COMPLETED:t('أكّد المحرك التنفيذ','Confirmed by engine'),FAILED:t('فشل التنفيذ','Failed'),
   EXPIRED:t('انتهت مهلة الطلب','Request expired')}[state]||t('لم يتأكد التنفيذ','Unconfirmed');
  const checkOnly=state==='COMPLETED'&&c.command==='START'&&c.result==='Order check only started';
  const detail=checkOnly?t('فحص فقط، دون فتح صفقات','Check only, no orders'):
   awaitingHeartbeat?t('بانتظار تحديث الحالة','Awaiting status update'):
   !privateMode&&c.result&&!['Scanner stopped','Demo engine started','Command expired','Order check only started'].includes(c.result)?c.result:'';
  const when=c.completed_at||c.created_at;
  feedback=[t('آخر طلب','Last request'),label,response,detail,when&&stamp(when)].filter(Boolean).join(' · ');
 }
 return {title,feedback,live,
  start:enabled&&!pending&&!awaitingHeartbeat&&status.running===false,
  stop:enabled&&!(pending&&c.command==='STOP'),
  close:enabled&&!(pending&&c.command==='CLOSE_ALL')};
}
const portfolio=window.ghxPortfolio?.({
 $,all,t,icon,node,notify,money,stamp,show,
 table:()=>db.from('ghx_portfolio_accounts'),
 hidden:()=>privateMode,language:()=>ar?'ar':'en',
 engine:()=>({live:online(),balance:status?.balance,at:status?.last_heartbeat,
  equity:status?.equity,floating:status?.floating_profit,open:status?.open_positions,controls:controls()}),
 demoStart:()=>command('START'),demoStop:()=>command('STOP'),checkEngine:()=>refresh()
});
function render(){
 if(!user)return;
 const live=online(),d=live?status:null;
 $('connection').className=live?'up':'down';
 $('connection').textContent=live?t('متصل بالمحرك','Engine online'):t('المحرك غير متصل','Engine offline');
 const hb=status?.last_heartbeat;
 $('heartbeat').textContent=hb&&Number.isFinite(Date.parse(hb))?t('آخر اتصال ','Last signal ')+time(hb):t('بانتظار البيانات','Awaiting data');
 const control=controls();
 $('running').textContent=control.title;
 for(const [name,key] of [['balance','balance'],['equity','equity'],['profit','floating_profit']]){
  $(name).textContent=live?money(d[key]):'—';
 }
 $('profit').className=privateMode?'':d?.floating_profit>0?'up':d?.floating_profit<0?'down':'';
 $('positions').textContent=d?.open_positions??'—';
 $('spread').textContent=d?.spread??'—';
 $('marketState').textContent=d?.market_state||'—';
 $('activeStrategy').textContent=names[d?.active_strategy]?.[ar?0:1]||d?.active_strategy||'—';
 $('botMessage').textContent=!live?t('التحكم معطّل لحين وصول بيانات حديثة.','Controls need a fresh engine signal.'):privateMode?t('وضع الخصوصية مفعّل','Privacy mode on'):d.status_message||t('المحرك متصل','Engine connected');
 $('commandResult').textContent=live?control.feedback:'';
 $('startBtn').disabled=!control.start;
 $('stopBtn').disabled=!control.stop;
 $('closeBtn').disabled=!control.close;
 chart();
 portfolio?.paint();
}
function buttons(){
 for(const [id,hidden] of [['privacy',privateMode],['eye',$('password').type==='text']]){
  const b=$(id);icon(b,hidden?'hidden':'eye');
  b.title=id==='privacy'?(hidden?t('إظهار الأرصدة','Show balances'):t('إخفاء الأرصدة','Hide balances')):
   hidden?t('إخفاء كلمة المرور','Hide password'):t('إظهار كلمة المرور','Show password');
  b.setAttribute('aria-label',b.title);
 }
 $('reload').setAttribute('aria-label',t('تحديث البيانات','Refresh data'));
}
function localize(){
 document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr';
 all('[data-en]').forEach(el=>el.textContent=el.dataset[ar?'ar':'en']);
 $('language').textContent=ar?'EN':'ع';
 $('language').setAttribute('aria-label',ar?'English':'العربية');
 buttons();if(user)greet();render();renderHistory();
}
$('language').onclick=()=>{ar=!ar;write('lang',ar?'ar':'en');localize()};
$('eye').onclick=()=>{$('password').type=$('password').type==='password'?'text':'password';buttons()};
$('privacy').onclick=()=>{
 privateMode=!privateMode;write('hide',privateMode?'1':'0');buttons();render();renderHistory();
};
function show(tab){
 currentTab=tab;
 all('[data-tab]').forEach(b=>{
  const active=b.dataset.tab===tab;
  b.classList.toggle('current',active);b.setAttribute('aria-pressed',String(active));
  $(b.dataset.tab).hidden=!active;
 });
 portfolio?.activate(tab);
 if(tab==='trades')loadHistory();
 if(tab==='dashboard')chart();
 window.scrollTo(0,0);
}
all('[data-tab]').forEach(b=>b.onclick=()=>show(b.dataset.tab));
function node(tag,txt,cls=''){
 const el=document.createElement(tag);el.className=cls;el.textContent=txt;return el;
}
function renderHistory(){
 const visible=trades?.filter(x=>filter==='all'||(filter==='win'?Number(x.profit)>0:Number(x.profit)<0));
 $('total').textContent=trades?visible.length+' / '+trades.length:'—';
 for(const [id,rows] of [['tradeList',visible],['logList',logs]]){
  const list=$(id);list.replaceChildren();
  if(id==='logList'&&privateMode){list.textContent=t('السجل مخفي للخصوصية','Log hidden for privacy');continue}
  if(!rows?.length){
   list.append(node('p',historyError?t('تعذّر تحميل السجل','Unable to load records'):rows?t('لا توجد سجلات مطابقة','No matching records'):t('جاري التحميل…','Loading…'),'hint record'));continue;
  }
  for(const r of rows){
   const box=node('div','','record');
   if(id==='tradeList'){
    const row=node('div','','pair');row.dir='ltr';
    row.append(node('b',[r.symbol,r.direction].join(' ')),node('b',money(r.profit),privateMode?'':r.profit>0?'up':r.profit<0?'down':''));
    box.append(row,node('div',[stamp(r.opened_at),r.status,privateMode?'':r.lot+' lot'].filter(Boolean).join(' · '),'hint'));
   }else{
    box.append(node('div',stamp(r.created_at)+' · '+r.level,'hint'),node('div',r.message));
   }
   list.append(box);
  }
 }
}
all('[data-filter]').forEach(btn=>btn.onclick=()=>{
 filter=btn.dataset.filter;
 all('[data-filter]').forEach(el=>el.classList.toggle('current',el===btn));renderHistory();
});
async function loadHistory(){
 if(!user)return;
 const id=++requestId,uid=user.id;
 try{
  const [a,b]=await Promise.all([
   db.from('ghx_trades').select('*').eq('user_id',uid).order('opened_at',{ascending:false}).limit(50),
   db.from('ghx_logs').select('*').eq('user_id',uid).order('created_at',{ascending:false}).limit(30)
  ]);
  if(id!==requestId)return;
  if(a.error||b.error)throw a.error||b.error;
  trades=a.data;logs=b.data;historyError=false;
 }catch{if(id!==requestId)return;historyError=true;trades=logs=null}
 renderHistory();
}
async function refresh(){
 if(!user||!navigator.onLine)return;
 if(inFlight)return inFlight;
 const v=generation,uid=user.id;
 inFlight=(async()=>{
  try{
   const res=await db.from('ghx_status').select('*').eq('user_id',uid).maybeSingle();
   if(v!==generation)return;
   if(res.error)throw res.error;
   status=res.data;
   const when=Date.parse(status?.last_heartbeat);
   if(online()&&status.equity!=null&&Number.isFinite(+status.equity)){
    const prev=samples.at(-1)?.[0];
    if(prev&&when-prev>30000)samples=[];
    if(!samples.length||when>prev)samples.push([when,+status.equity]);
    samples=samples.slice(-120);
   }else samples=[];
   render();
   const cmd=await db.from('ghx_commands').select('command,status,result,expires_at,created_at,completed_at')
    .eq('user_id',uid).order('created_at',{ascending:false}).limit(1).maybeSingle();
   if(v!==generation)return;
   available=!cmd.error;commandInfo=cmd.data;render();
  }catch{
   if(v===generation){status=null;available=false;samples=[];render()}
  }finally{if(v===generation)inFlight=null}
 })();
 return inFlight;
}
async function command(name){
 const allowed=()=>controls()[{START:'start',STOP:'stop',CLOSE_ALL:'close'}[name]];
 if(!allowed())return render();
 if(name==='START'&&!confirm(t('تشغيل البوت على الحساب التجريبي المرتبط؟ قد يفتح صفقات تجريبية حسب إعدادات المحرك.','Start the linked demo bot? Depending on its configuration, it may open demo trades.')))return;
 if(name==='CLOSE_ALL'&&!confirm(t('إيقاف البوت وإغلاق جميع صفقاته التجريبية؟','Stop the bot and close all its demo positions?')))return;
 if(!allowed())return render();
 const v=generation;
 busy=true;render();
 try{
  const {error}=await db.from('ghx_commands').insert({user_id:user.id,command:name});
  if(v!==generation)return;
  if(error)throw error;
  notify(t('أُرسل الطلب. في انتظار تأكيد المحرك.','Request queued. Waiting for confirmation.'));
  // A poll already in progress may predate the insert.
  if(inFlight)await inFlight;
  if(v!==generation)return;
  await refresh();
 }catch{if(v===generation){
  available=false;
  notify(t('تعذر تأكيد الطلب. حدّث الحالة قبل إعادة المحاولة.','Request unconfirmed. Refresh status before trying again.'));
 }}
 finally{if(v===generation){busy=false;render()}}
}
$('startBtn').onclick=()=>command('START');
$('stopBtn').onclick=()=>command('STOP');
$('closeBtn').onclick=()=>command('CLOSE_ALL');

async function loadSettings(){
 const v=generation,uid=user.id;
 $('settingsError').textContent='';
 try{
  const readSettings=()=>db.from('ghx_settings').select('*').eq('user_id',uid).maybeSingle();
  let r=await readSettings();
  if(v!==generation)return;
  if(r.error)throw r.error;
  if(!r.data){
   const init=await db.from('ghx_settings').insert({user_id:uid});
   if(init.error)throw init.error;
   if(v!==generation)return;
   r=await readSettings();
   if(v!==generation)return;
   if(r.error||!r.data)throw Error();
  }
  const d=r.data;settings=d;
  $('target').value=d.basket_target;$('risk').value=d.risk_percent;
  $('additions').checked=!!d.smart_additions;$('trailing').checked=!!d.trailing_stop;$('newsFilter').checked=!!d.news_filter;
  for(const k of Object.keys(names))$('strategy_'+k).checked=!!d.strategies?.[k];
  $('controls').disabled=$('saveBtn').disabled=false;
 }catch{if(v===generation)$('settingsError').textContent=t('تعذّر تحميل الإعدادات. اضغط زر التحديث.','Settings unavailable. Tap refresh.')}
}
$('preferences').onsubmit=async e=>{
 e.preventDefault();if(!user||!settings||saving)return;
 const v=generation,target=Number($('target').value),risk=Number($('risk').value);
 if(!Number.isFinite(target)||target<=0||!Number.isFinite(risk)||risk<.1||risk>5)return;
 const strategies={...settings.strategies};
 for(const k of Object.keys(names))strategies[k]=$('strategy_'+k).checked;
 $('saveBtn').disabled=saving=true;
 try{
  const {error}=await db.from('ghx_settings').update({
   basket_target:target,risk_percent:risk,smart_additions:$('additions').checked,
   trailing_stop:$('trailing').checked,news_filter:$('newsFilter').checked,
   strategies,updated_at:new Date().toISOString()
  }).eq('user_id',user.id);
  if(v!==generation)return;
  if(error)throw error;
  notify(t('تم الحفظ. يحتاج المحرك لتحميل الإعدادات.','Saved. The engine must load the settings.'));
 }catch{if(v===generation)notify(t('تعذّر الحفظ','Save failed'))}
 finally{if(v===generation)$('saveBtn').disabled=saving=false}
};
$('reload').onclick=async()=>{
 $('reload').disabled=true;
 try{
  await Promise.all([refresh(),portfolio?.reload(),currentTab==='trades'&&loadHistory(),currentTab==='settings'&&!settings&&loadSettings()]);
  notify(online()?t('تم تحديث البيانات','Data refreshed'):t('لا يوجد اتصال حديث بالمحرك','No fresh engine signal'));
 }finally{$('reload').disabled=false}
};
function sessionChanged(session){
 const next=session?.user??null;
 if(user&&user.id===next?.id){user=next;return}
 generation++;requestId++;clearInterval(poll);user=next;
 portfolio?.reset(user?.id);
 status=settings=commandInfo=trades=logs=inFlight=null;
 samples=[];available=busy=saving=historyError=false;
 $('controls').disabled=$('saveBtn').disabled=true;
 $('preferences').reset();$('toast').hidden=true;$('loginError').textContent='';
 $('password').value='';$('password').type='password';buttons();
 $('login').hidden=!!user;$('app').hidden=$('privacy').hidden=!user;
 document.body.classList.toggle('signed',!!user);
 all('[data-filter]')[0].click();show('dashboard');
 if(!user){
  $('email').value='';
  for(const id of ['balance','equity','profit','positions','botMessage','commandResult','range','spanTime','activeStrategy','spread','marketState','heartbeat','running','connection','hello'])$(id).replaceChildren();
  $('graph').width=1;
  for(const id of ['startBtn','stopBtn','closeBtn'])$(id).disabled=true;
  landscape();return;
 }
 greet();render();loadSettings();refresh();
 poll=setInterval(()=>{if(!document.hidden)refresh()},5000);
}
$('credentials').onsubmit=async e=>{
 e.preventDefault();if(!db||$('loginBtn').disabled)return;
 $('loginBtn').disabled=true;$('loginError').textContent='';
 try{
  const {error}=await db.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});
  if(error)throw error;
  $('password').value='';
 }catch{$('loginError').textContent=t('تعذّر الدخول. راجع بياناتك والاتصال بالإنترنت.','Sign-in failed. Check your credentials and network.')}
 finally{$('loginBtn').disabled=false}
};
$('logoutBtn').onclick=async()=>{
 try{
  const {error}=await db.auth.signOut();if(error)throw error;
  if(user)sessionChanged(null);
 }catch{notify(t('تعذّر تسجيل الخروج','Sign-out failed'))}
};
window.addEventListener('offline',()=>{status=null;available=false;samples=[];render()});
window.addEventListener('online',()=>{if(!db)location.reload();else refresh()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){render();refresh();if(user)greet()}});
setInterval(()=>{if(user&&!document.hidden){greet();if(!online()&&$('connection').className==='up')render()}},1000);
let resize;
window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(()=>user?chart():landscape(),100)});

let promptInstall,registration;
function installed(){all('.install').forEach(b=>b.hidden=true)}
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)installed();
window.addEventListener('appinstalled',installed);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e});
all('.install').forEach(b=>b.onclick=async()=>{
 if(promptInstall){
  const p=promptInstall;promptInstall=null;
  try{await p.prompt();return}catch{}
 }
 $('steps').textContent=t('على أندرويد، افتح قائمة Chrome واختر تثبيت التطبيق أو الإضافة إلى الشاشة الرئيسية. على آيفون افتح المشاركة في Safari ثم الإضافة إلى الشاشة الرئيسية.','Android: open the Chrome menu and choose Install or Add to Home screen. On iPhone, use Safari → Share → Add to Home Screen.');
 $('guide').showModal();
});
let applying=false;
function showUpdate(){if(registration?.waiting)$('update').hidden=false}
$('later').onclick=()=>$('update').hidden=true;
$('apply').onclick=()=>{
 if(busy||saving||portfolio?.busy())return notify(t('انتظر انتهاء الطلب الجاري','Wait for the current request'));
 if(!confirm(t('سيُعاد تحميل التطبيق وتُفقد التغييرات غير المحفوظة. متابعة؟','Reload the app and discard unsaved edits?')))return;
 if(!registration?.waiting)return location.reload();
 applying=true;registration.waiting.postMessage('ACTIVATE');
};
$('check').onclick=async()=>{
 if(!registration||!navigator.onLine)return notify(t('تعذّر التحقق الآن','Cannot check for updates now'));
 try{
  await registration.update();
  if(registration.waiting)showUpdate();
  else notify(registration.installing?t('جارٍ تحميل التحديث','Downloading update'):t('لا توجد تحديثات متاحة','No updates available'));
 }catch{notify(t('تعذّر التحقق من التحديثات','Update check failed'))}
};
if('serviceWorker' in navigator){
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(applying)location.reload()});
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  registration=reg;showUpdate();
  function watch(worker){worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)setTimeout(showUpdate,120)})}
  watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
 }).catch(()=>{});
}
localize();landscape();
async function connect(){
 try{
  const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');
const URL =
'https://bjnfoipcqsnzmecbliet.supabase.co';

const KEY =
'sb_publishable_RyIQ9C4f457bV_Ii2ggOEA_-cJ1YGeW';

db = createClient(URL, KEY);
  db.auth.onAuthStateChange((event,session)=>{
   if(event!=='TOKEN_REFRESHED')setTimeout(()=>sessionChanged(session),0);
  });
  $('loginBtn').disabled=false;
 }catch{
  $('loginError').textContent=t('خدمة الدخول غير متاحة. أعد تحميل الصفحة بعد التحقق من الاتصال.','Sign-in unavailable. Check your connection and reload.');
 }
}
connect();
})();
