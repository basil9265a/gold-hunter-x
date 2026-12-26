'use strict';
// Only the primary demo has access to the bridge. All other cards are tracking records.
window.ghxPortfolio=function({$,all,t,icon,node,notify,money,stamp,show,table,hidden,language,engine,demoStart,demoStop,checkEngine}){
 const milestones=[1000000,2000000,5000000]; // cents
 const editor=$('accountEditor');
 let uid=null,page='',rows=null,version=0,pending=false,failed=false,saving=false;
 let kind='demo',scope='group',measure='balance',sort='source',editing=null,signature='',changed=0;
 const put=(id,v)=>$(id).textContent=v;
 const cash=c=>money(c==null?null:c/100);
 const fmt=c=>c==null?'':(c/100).toFixed(2);
 const shade=c=>hidden()||!c?'':c>0?'up':'down';
 const label=()=>t('حساب البوت','Bot account');
 const primary=r=>r.source==='engine';
 const keyOf=r=>primary(r)?'engine':r.id;
 const net=(b,d,w)=>[b,d,w].every(Number.isSafeInteger)?b+w-d:null;
 function total(list,k){
  if(!list.length||list.some(r=>!Number.isSafeInteger(r[k])))return null;
  const result=list.reduce((n,r)=>n+r[k],0);
  return Number.isSafeInteger(result)?result:null;
 }
 function decimal(s,signed=false){
  const v=s.trim().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632)
   .replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[٫,،]/g,'.');
  if(!/^-?\d{1,10}(?:\.\d{1,2})?$/.test(v)||(!signed&&v.startsWith('-')))return null;
  const [a,b='']=v.replace('-','').split('.');
  return (Number(a)*100+Number(b.padEnd(2,'0')))*(v.startsWith('-')?-1:1);
 }
 function balanceOf(e){
  return e.at&&Number.isFinite(Date.parse(e.at))&&e.balance!=null&&String(e.balance).trim()&&Number.isFinite(+e.balance)?
   Math.round(+e.balance*100):null;
 }
 function profiles(e){
  const bot=rows.find(primary)||{source:'engine',name:label(),kind:'demo',included:true};
  return [bot,...rows.filter(r=>!primary(r))].map(r=>{
   const balance=primary(r)?balanceOf(e):r.balance_cents;
   const deposit=r.deposit_cents??null,withdrawal=r.withdrawal_cents??null;
   return {...r,balance,deposit,withdrawal,net:net(balance,deposit,withdrawal),at:primary(r)?e.at:r.updated_at};
  });
 }
 function updatePrefs(){
  try{localStorage.setItem('ghx.portfolio.ui.'+uid,kind+' '+measure)}catch{}
 }
 function choose(k){
  kind=k;scope='group';$('pfArchive').open=false;updatePrefs();paint();
 }
 function reset(user){
  version++;uid=user;page='';rows=null;pending=failed=saving=false;
  kind='demo';scope='group';measure='balance';sort='source';signature='';changed++;
  if(uid){
   try{
    const [k,m]=(localStorage.getItem('ghx.portfolio.ui.'+uid)||'').split(' ');
    if(k==='real')kind=k;if(m==='net')measure=m;
   }catch{}
  }
  if(editor.open)editor.close();
  clearEditor();
  for(const id of ['pfTotal','pfTotals','pfCount','pfExplain','accountList','archiveList','pfScope',
   'goalValue','goalPercent','goalNext','goalLeft','milestones','goalAccounts','goalInfo','goalFormula'])$(id).replaceChildren();
  $('pfArchive').open=false;$('pfArc').style.visibility='hidden';
  $('pfRealHelp').hidden=true;
  $('pfGoals').hidden=$('pfAccounts').hidden=true;$('addAccount').disabled=true;
 }
 function activate(tab){
  page=['accounts','goals'].includes(tab)?tab:'';
  if(!uid||!page)return;
  signature='';paint();reload();
 }
 async function reload(){
  if(!page||!uid||pending||saving)return;
  const v=++version;
  pending=true;failed=false;paint();
  try{
   const result=await table().select('*',{count:'exact'}).eq('user_id',uid).order('created_at',{ascending:true}).order('id');
   if(v!==version)return;
   if(result.error||!Array.isArray(result.data)||result.data.some(r=>r.user_id!==uid)||
    (result.count!=null&&result.count!==result.data.length))throw Error('Incomplete');
   rows=result.data;changed++;
  }catch{if(v===version)failed=true}
  finally{if(v===version){pending=false;paint()}}
 }
 function makeButton(title,action,cls='',glyph){
  const btn=node('button','',cls);btn.type='button';btn.onclick=action;
  if(glyph){const g=node('span','');icon(g,glyph);btn.append(g)}
  btn.append(node('span',title));return btn;
 }
 function options(id,title,items,selected){
  const s=$(id);s.setAttribute('aria-label',title);
  if(s.options.length!==items.length||items.some(([k,a],i)=>s.options[i]?.value!==k||s.options[i]?.text!==a)){
   s.replaceChildren(...items.map(([k,a])=>new Option(a,k)));
  }
  if(s.value!==selected)s.value=selected;
 }
 function active(group,key,value){
  all(group).forEach(btn=>{
   const yes=btn.dataset[key]===value;
   btn.classList.toggle('current',yes);btn.setAttribute('aria-pressed',String(yes));
  });
 }
 function amount(txt,cls=''){
  const b=node('b',txt,cls);b.dir='ltr';return b;
 }
 function cell(title,txt,cls=''){
  const box=node('div','');box.append(node('small',title),amount(txt,cls));return box;
 }
 function metrics(el,deposit,withdrawal,profit){
  el.replaceChildren(cell(t('الإيداعات','Deposits'),cash(deposit)),cell(t('السحوبات','Withdrawals'),cash(withdrawal)),
   cell(t('صافي الربح','Net profit'),cash(profit),shade(profit)));
 }
 function heading(r,e){
  const title=node('div','','pf-title'),badge=node('div','',primary(r)?'pf-bot':'pf-bot pf-manual');
  if(primary(r)){const logo=node('img','');logo.src='./falcon.svg';logo.alt='';badge.append(logo)}
  else icon(badge,'wallet');
  const info=node('div',''),name=node('b',r.name);name.dir='auto';
  const source=primary(r)?e.live?t('متصل بالبوت','Bot connected'):
   r.balance==null?t('بانتظار الرصيد','Waiting for balance'):t('آخر قراءة','Last reading'):t('يدوي','Manual');
  const meta=node('small',[r.broker,source,r.at?stamp(r.at):''].filter(Boolean).join(' · '));
  info.append(name,meta);title.append(badge,info);
  return title;
 }
 function view(r){
  scope=keyOf(r);show('goals');
 }
 function demoPanel(e){
  const c=e.controls,box=node('div','','pf-control'),head=node('div','','pair');
  const title=node('b',t('البوت التجريبي','Demo bot'));
  const badge=node('span',c.title,'tag');
  const check=makeButton(t('فحص الاتصال','Check link'),async()=>{
   const owner=uid;
   check.disabled=true;
   try{
    await checkEngine();
    if(!owner||owner!==uid||page!=='accounts'||kind!=='demo')return;
    notify(engine().live?t('وصلت بيانات حديثة من المحرك','Fresh engine signal received'):
     t('لا توجد إشارة حديثة. تأكد من تشغيل MT5 والمحرك.','No fresh signal. Check that MT5 and the engine are running.'));
   }finally{check.disabled=false}
  },'link','refresh');
  const cluster=node('div','','pf-state');
  cluster.append(title,badge);head.append(cluster,check);
  const actions=node('div','','actions');
  const start=makeButton(t('تشغيل','Start'),demoStart,'green','play');
  const stop=makeButton(t('إيقاف','Stop'),demoStop,'red','stop');
  start.disabled=!c.start;stop.disabled=!c.stop;
  actions.append(start,stop);
  const feedback=node('p',c.feedback,'pf-feedback');
  feedback.setAttribute('role','status');feedback.dir='auto';
  box.append(head,actions,feedback,node('p',t('الإيقاف يترك الصفقات المفتوحة. للإغلاق استخدم زر الإغلاق في الرئيسية.','Stop leaves positions open. Use the close button on Home to close them.'),'ctrl-note'));
  return box;
 }
 function card(r,e){
  const a=node('article','','pf-card'),top=node('div','','pair pf-card-head'),numbers=node('div','','pf-metrics');
  const title=heading(r,e);
  const bal=cell(t('الرصيد','Balance'),cash(r.balance),'pf-balance');
  top.append(title,bal);metrics(numbers,r.deposit,r.withdrawal,r.net);
  a.append(top);
  if(primary(r)&&r.kind==='demo'&&kind==='demo'&&!r.archived)a.append(demoPanel(e));
  a.append(numbers);
  if(!r.included&&!r.archived)a.append(node('small',t('خارج أهداف المجموعة','Excluded from group goals'),'pf-muted'));
  if(primary(r)&&r.deposit==null)a.append(node('p',t('سجّل إجمالي الإيداع والسحب لحساب صافي الربح.','Enter funding totals to calculate net profit.'),'hint'));
  if(primary(r)&&r.balance!=null){
   const extra=node('div','','pf-metrics pf-secondary');
   extra.append(cell(t('حقوق الحساب','Equity'),money(e.equity)),cell(t('الربح العائم','Floating P/L'),money(e.floating),shade(e.floating)),cell(t('صفقات مفتوحة','Open positions'),hidden()?'••':e.open??'—'));
   a.append(extra);
  }
  const bar=node('div','','pf-buttons');
  if(r.archived)bar.append(makeButton(t('استعادة الحساب','Restore account'),()=>archive(r),'link'));
  else{
   bar.append(makeButton(t('التقدم','Progress'),()=>view(r),'link','goal'));
   const edit=makeButton(primary(r)&&r.deposit==null?t('تسجيل المبالغ','Set totals'):t('تعديل','Edit'),()=>openEditor(r),'link','pen');
   bar.append(edit);
   if(!primary(r))bar.append(makeButton(t('أرشفة','Archive'),()=>archive(r),'pf-quiet'));
  }
  bar.querySelectorAll('button').forEach(b=>b.disabled=saving);
  a.append(bar);return a;
 }
 function paintAccounts(list,e){
  options('pfSort',t('ترتيب الحسابات','Sort accounts'),[
   ['source',t('الترتيب الافتراضي','Default order')],['balance',t('أعلى رصيد','Highest balance')],
   ['net',t('أعلى صافي ربح','Highest profit')],['deposit',t('أكبر إيداع','Most deposited')],['name',t('حسب الاسم','By name')]],sort);
  const archived=list.filter(r=>r.archived),accounts=list.filter(r=>!r.archived);
  if(sort==='name')accounts.sort((a,b)=>a.name.localeCompare(b.name,language()));
  else if(sort!=='source'&&!hidden())accounts.sort((a,b)=>(b[sort]??-Infinity)-(a[sort]??-Infinity));
  put('pfCount',t('عدد الحسابات ','Accounts · ')+accounts.length);
  put('pfTotal',cash(total(accounts,'balance')));
  metrics($('pfTotals'),total(accounts,'deposit'),total(accounts,'withdrawal'),total(accounts,'net'));
  const notes=[];
  if(kind==='real')notes.push(t('الحسابات الحقيقية للمتابعة اليدوية فقط. البوت يظل في الوضع التجريبي.','Real accounts are tracked manually. The bot stays in demo mode.'));
  if(!accounts.length)notes.push(t('أضف أول حساب للمتابعة هنا.','Add your first account here.'));
  else{
   if(accounts.some(r=>r.balance==null))notes.push(t('إجمالي الرصيد ينتظر بيانات البوت.','Waiting for the bot balance to complete the total.'));
   else if(accounts.some(primary)&&!e.live)notes.push(t('يشمل آخر رصيد محفوظ للبوت.','Includes the last reported bot balance.'));
   if(accounts.some(r=>r.deposit==null))notes.push(t('الإجماليات الناقصة تظهر بشرطة.','Incomplete totals are shown as a dash.'));
   if(accounts.some(r=>!r.included))notes.push(t('هذا الإجمالي يشمل الحسابات المستبعدة من الأهداف.','This total includes accounts excluded from goals.'));
  }
  put('pfExplain',notes.join(' '));
  $('accountList').replaceChildren(...accounts.map(r=>card(r,e)));
  $('pfArchive').hidden=!archived.length;
  $('pfArchive').querySelector('summary').textContent=t('الأرشيف','Archive')+' ('+archived.length+')';
  $('archiveList').replaceChildren(...archived.map(r=>card(r,e)));
 }
 function percent(v,goal){
  if(hidden())return '•••';
  if(v==null)return '—';
  if(v<=0)return '0%';
  if(v>=goal)return '100%';
  const bps=Math.floor(v*10000/goal);
  return bps?bps/100+'%':'<0.01%';
 }
 const targetText=g=>'$'+(g/100).toLocaleString('en-US');
 function paintGoals(list,e){
  const accounts=list.filter(r=>!r.archived);
  if(!accounts.some(r=>keyOf(r)===scope))scope='group';
  options('pfScope',t('الحسابات المتابَعة','Goal scope'),[
   ['group',t('حسابات المجموعة','Group accounts')],...accounts.map(r=>[keyOf(r),r.name])],scope);
  active('[data-measure]','measure',measure);
  const used=accounts.filter(r=>scope==='group'?r.included:keyOf(r)===scope);
  const value=total(used,measure),masked=hidden(),unknown=value==null||masked;
  const next=unknown?milestones[0]:milestones.find(g=>value<g)??milestones.at(-1);
  const done=!unknown&&value>=next;
  put('pfMeasure',measure==='net'?t('صافي الربح','Net profit'):t('الرصيد','Balance'));
  put('goalValue',cash(value));
  $('goalValue').className=(!masked&&value<0?'down ':'')+($('goalValue').textContent.length>11?'small-value':'');
  put('goalPercent',percent(value,next));
  const arc=$('pfArc');
  arc.style.visibility=unknown||value<=0?'hidden':'visible';
  arc.setAttribute('stroke-dasharray',(unknown?0:Math.max(0,Math.min(100,value*100/next)))+' 100');
  const nextTitle=masked?t('القيم مخفية','Values hidden'):done?t('حققت الأهداف الثلاثة','All milestones reached'):
   value==null?t('التقدم غير متاح','Progress unavailable'):t('الهدف التالي','Next goal');
  $('goalNext').replaceChildren(node('span',nextTitle));
  if(!unknown&&!done)$('goalNext').append(amount(targetText(next)));
  $('goalLeft').replaceChildren();
  if(!unknown&&!done)$('goalLeft').append(node('span',t('المتبقي','Remaining')),amount(cash(next-value)));
  const steps=milestones.map((g,i)=>{
   const reached=!unknown&&value>=g;
   const row=node('div','','pf-step'+(reached?' reached':!unknown&&g===next?' next':''));
   const n=node('span',String(i+1),'pf-index');if(reached)icon(n,'check');
   const line=node('div',''),top=node('div','','pair'),bar=node('div','','pf-track');
   top.append(amount(targetText(g)),amount(percent(value,g)));
   const fill=node('i','');fill.style.width=(unknown?0:Math.max(0,Math.min(100,value*100/g)))+'%';
   bar.append(fill);line.append(top,bar);
   const foot=node('small',unknown?'':reached?t('مكتمل','Reached'):t('باقي ','Remaining '));
   if(!unknown&&!reached)foot.append(amount(cash(g-value)));
   line.append(foot);row.append(n,line);return row;
  });
  $('milestones').replaceChildren(...steps);
  $('goalAccounts').replaceChildren(...used.map(r=>{
   const row=node('div','','pair pf-contribution');
   row.append(heading(r,e),amount(cash(r[measure]),shade(measure==='net'?r.net:0)));
   return row;
  }));
  const info=[],action=$('goalAction');action.hidden=true;action.onclick=null;
  if(kind==='real')info.push(t('تقدّم الحسابات الحقيقية يعتمد على الأرقام التي تسجّلها يدويًا.','Real account progress uses your manually recorded figures.'));
  if(!used.length){
   info.push(!accounts.length?t('لا توجد حسابات في هذه الفئة بعد.','No accounts in this category yet.'):
    t('اختر حسابًا أو ضمّ حسابًا لأهداف المجموعة.','Choose an account or include one in group goals.'));
   action.hidden=false;action.textContent=t('إدارة الحسابات','Manage accounts');action.onclick=()=>show('accounts');
  }else{
   if(used.some(primary)&&!e.live)info.push(used.some(r=>r.balance==null)?
    t('بانتظار رصيد البوت.','Waiting for the bot balance.'):t('يشمل آخر قراءة محفوظة للبوت.','Includes the last reported bot balance.'));
   if(measure==='net'&&used.some(r=>r.deposit==null)){
    info.push(t('أكمل إجمالي الإيداعات والسحوبات لعرض صافي الربح.','Add funding totals to see net profit.'));
    action.hidden=false;action.textContent=t('تسجيل المبالغ','Set funding totals');action.onclick=()=>openEditor(used.find(primary));
   }
   if(scope==='group'&&accounts.length>used.length)info.push(t('تعرض الأهداف الحسابات المضمومة فقط.','Only included accounts count toward group goals.'));
  }
  action.disabled=saving;put('goalInfo',info.join(' '));
  put('goalFormula',measure==='net'?
   t('صافي الربح = الرصيد + السحوبات − الإيداعات. يعتمد على إجمالياتك المسجّلة ولا يشمل الربح العائم.','Net profit = balance + withdrawals − deposits. Based on recorded totals, excluding floating P/L.'):
   t('يعتمد التقدم على الرصيد بما فيه الإيداعات، دون الربح العائم. الأهداف للمتابعة ولا توقف التداول.','Balance includes deposits and excludes floating P/L. Milestones track progress without stopping trades.'));
 }
 function paint(){
  if(!uid||!page)return;
  const e=engine();
  const sig=JSON.stringify([page,changed,sort,measure,kind,scope,hidden(),language(),saving,failed,pending,
   e.live,e.balance,e.equity,e.floating,e.open,e.at?.slice(0,16),page==='accounts'&&kind==='demo'?e.controls:null]);
  if(signature===sig)return;
  signature=sig;
  if(editor.open&&editing&&primary(editing)){
   $('pfAmount').value=fmt(balanceOf(e));preview();
  }
  active('[data-kind]','kind',kind);
  $('pfRealHelp').hidden=kind!=='real';
  $('addAccount').disabled=!rows||saving;
  const notice=$(page).querySelector('.pf-notice');
  notice.hidden=!failed&&!!rows;
  notice.textContent=failed?(rows?t('تعذّر التحديث. تُعرض آخر بيانات متاحة.','Refresh failed. Showing last available data.'):
   t('تعذّر تحميل الحسابات. استخدم زر التحديث للمحاولة مجددًا.','Unable to load accounts. Tap refresh to retry.')):t('جارٍ تحميل الحسابات…','Loading accounts…');
  $('pfAccounts').hidden=$('pfGoals').hidden=!rows;
  if(!rows)return;
  const list=profiles(e).filter(r=>r.kind===kind);
  if(page==='accounts')paintAccounts(list,e);else paintGoals(list,e);
 }
 function clearEditor(){
  editing=null;$('accountForm').reset();put('pfError','');put('pfPreview','');
  $('pfFields').disabled=$('editorClose').disabled=false;
 }
 function openEditor(record=null){
  if(!uid||saving||!rows||editor.open)return;
  if(hidden())return notify(t('أظهر الأرصدة أولًا لتعديل المبالغ.','Show balances before editing amounts.'));
  clearEditor();editing=record;
  const bot=!!record&&primary(record);
  put('editorHeading',!record?t('إضافة حساب','Add account'):bot?t('بيانات حساب البوت','Bot account details'):t('تعديل الحساب','Edit account'));
  put('editorNote',bot?t('الرصيد من المحرك التجريبي الحالي. تعديل الاسم أو السيرفر هنا للتعريف فقط ولا يغيّر اتصال MT5.','Balance follows the current demo engine. Editing the name or server label does not switch MT5 accounts.'):
   t('للمتابعة اليدوية فقط. اسم السيرفر للتعريف بالحساب. لا تكتب كلمة المرور أو رقم الدخول هنا.','Manual tracking only. Server is a label. Never enter your password or trading login here.'));
  $('useExistingBot').hidden=!!record;
  delete $('accountForm').dataset.dirty;
  $('editorClose').setAttribute('aria-label',t('إلغاء','Cancel'));
  $('pfName').value=record?.name||'';
  $('pfName').placeholder=t('مثال، حساب الذهب','Example, My gold account');
  $('pfBroker').value=record?.broker||'';
  $('pfKind').disabled=$('pfAmount').disabled=bot;
  $('pfKind').value=record?.kind||kind;
  $('pfAmount').value=fmt(bot?balanceOf(engine()):record?.balance);
  $('pfAmount').placeholder=bot?'—':'0.00';
  $('pfIn').value=fmt(record?.deposit);
  $('pfIn').required=!bot;
  $('pfIn').placeholder=bot?t('غير مسجّل','Not set'):'0.00';
  $('pfOut').value=fmt(record?.withdrawal??0);
  $('pfInclude').checked=record?.included??true;
  preview();editor.showModal();editor.scrollTop=0;
 }
 function amounts(){
  const bot=editing&&primary(editing);
  const b=bot?balanceOf(engine()):decimal($('pfAmount').value,true);
  const d=decimal($('pfIn').value),w=decimal($('pfOut').value);
  return {b,d,w,p:net(b,d,w)};
 }
 function preview(){
  const {p}=amounts();put('pfPreview',cash(p));$('pfPreview').className=shade(p);
 }
 function fail(msg){
  if(editor.open)put('pfError',msg);else notify(msg);
 }
 async function save(record,values){
  if(saving||!uid||!rows)return;
  const v=++version;
  pending=false;saving=true;
  $('pfFields').disabled=$('editorClose').disabled=true;
  put('pfError','');paint();
  let conflict=false;
  try{
   const query=record?.id?
    table().update(values).eq('user_id',uid).eq('id',record.id).eq('revision',record.revision):
    table().insert({...values,source:record?.source||'manual'});
   const {data,error}=await query.select('*').single();
   if(v!==version)return;
   if(error?.code==='23505'){
    conflict=true;
    return fail(t('الاسم مستخدم أو الحساب مسجّل بالفعل. راجع الحسابات والأرشيف.','Name already used or account already saved. Check accounts and archive.'));
   }
   if(error?.code==='PGRST116'){
    conflict=true;
    return fail(t('تغيّرت البيانات في جهاز آخر. أغلق النافذة وافتح الحساب مجددًا.','This record changed. Close and reopen it to edit the new version.'));
   }
   if(error||!data||data.user_id!==uid)throw Error('Unverified');
   rows=[...rows.filter(r=>r.id!==data.id),data].sort((a,b)=>a.created_at.localeCompare(b.created_at));
   if(data.kind!==kind){kind=data.kind;scope='group';updatePrefs()}
   if(!record||(data.archived&&scope===keyOf(data)))scope='group';
   if(editor.open)editor.close();
   changed++;notify(data.archived?t('تمت الأرشفة واستبعاد الحساب من الأهداف','Archived and removed from goals'):
    record?.archived?t('تمت استعادة الحساب','Account restored'):t('تم حفظ بيانات المتابعة','Tracking details saved'));
  }catch{
   if(v===version)fail(t('تعذّر تأكيد الحفظ. راجع الاتصال وحدّث القائمة قبل المحاولة مجددًا.','Save not confirmed. Check the connection and refresh before retrying.'));
  }finally{
   if(v===version){
    saving=false;$('pfFields').disabled=$('editorClose').disabled=false;paint();
    if(conflict||failed)reload();
   }
  }
 }
 function archive(record){
  if(primary(record)||saving)return;
  if(!record.archived&&!confirm(t('أرشفة هذا الحساب واستبعاده من الإجمالي والأهداف؟ يمكنك استعادته لاحقًا.','Archive and exclude this account from totals and goals? You can restore it later.')))return;
  save(record,{archived:!record.archived});
 }
 $('accountForm').onsubmit=event=>{
  event.preventDefault();
  if(!editor.open||hidden()||!uid||saving)return;
  const name=$('pfName').value.trim(),broker=$('pfBroker').value.trim();
  if(!name)return fail(t('أدخل اسمًا للحساب.','Enter a nickname.'));
  const bot=editing&&primary(editing),{b,d,w}=amounts();
  if((!bot&&b==null)||(d==null&&(!bot||$('pfIn').value.trim()||w!==0))||w==null)
   return fail(t('راجع المبالغ. استخدم منزلتين عشريتين بحد أقصى دون فواصل الآلاف. الإيداع والسحب لا يقبلان قيمًا سالبة.','Check amounts. Use at most two decimals without thousands separators. Deposits and withdrawals cannot be negative.'));
  if(profiles(engine()).some(r=>keyOf(r)!==(editing?keyOf(editing):null)&&r.name.toLowerCase()===name.toLowerCase()))
   return fail(t('اختر اسمًا مختلفًا عن الحسابات المسجّلة والمؤرشفة.','Choose a name not used by an active or archived account.'));
  save(editing,{name,broker,kind:bot?'demo':$('pfKind').value,
   balance_cents:bot?null:b,deposit_cents:d,withdrawal_cents:w,included:$('pfInclude').checked});
 };
 for(const id of ['pfIn','pfOut','pfAmount'])$(id).oninput=()=>{put('pfError','');preview()};
 editor.oncancel=e=>{if(saving)e.preventDefault()};
 editor.onclose=clearEditor;
 $('editorClose').onclick=()=>editor.close();
 $('addAccount').onclick=()=>openEditor();
 $('accountForm').addEventListener('input',()=>{$('accountForm').dataset.dirty='1'});
 $('useExistingBot').onclick=()=>{
  if(!editor.open||editing||saving||!uid)return;
  if($('accountForm').dataset.dirty&&!confirm(t('ترك البيانات غير المحفوظة والانتقال لحساب البوت؟','Discard unsaved entries and go to the bot?')))return;
  editor.close();choose('demo');
  const panel=$('accountList').querySelector('.pf-control');
  panel?.scrollIntoView({block:'center'});
  panel?.querySelector('.link')?.focus({preventScroll:true});
 };
 $('manageAccounts').onclick=()=>show('accounts');
 all('[data-kind]').forEach(el=>el.onclick=()=>choose(el.dataset.kind));
 all('[data-measure]').forEach(el=>el.onclick=()=>{measure=el.dataset.measure;updatePrefs();paint()});
 $('pfSort').onchange=e=>{sort=e.target.value;paint()};
 $('pfScope').onchange=e=>{scope=e.target.value;paint()};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!editor.open)reload()});
 window.addEventListener('online',()=>{if(!editor.open)reload()});
 return {activate,paint,reload,reset,busy:()=>saving};
};
