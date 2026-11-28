const prefix = 'prob-lab.progress.v1.';
const sessionKey = 'prob-lab.session';
const intervals = [1,3,7,14,30].map(days=>days*86400000);

export function progressFor(id) {
 try { return JSON.parse(localStorage.getItem(prefix+id)); } catch { return null; }
}
function shuffled(items) {
 const result=[...items];
 for(let i=result.length-1;i>0;i--) {
  const j=Math.floor(Math.random()*(i+1));
  [result[i],result[j]]=[result[j],result[i]];
 }
 return result;
}
function selectQuestions(bank,{mode,filter}) {
 const eligible=shuffled(bank.filter(q=>{
  if(mode==='mixed')return true;
  if(mode==='topic')return q.topic===filter;
  if(mode==='sheet')return String(q.sheet)===filter;
  if(mode==='errors')return progressFor(q.id)?.clean===false;
  if(mode==='bus')return ['formula','recognition'].includes(q.kind);
  return mode===q.kind;
 }));
 if(mode==='formula'){
  const priority=q=>{
   const p=progressFor(q.id);
   return p ? Number(p.due>Date.now())*2 : 1;
  };
  eligible.sort((a,b)=>priority(a)-priority(b));
 }
 return eligible.map(q=>q.id);
}
export function practice(container,bank,config) {
 const byID=new Map(bank.map(q=>[q.id,q]));
 let session;
 try { session=JSON.parse(sessionStorage.getItem(sessionKey)); } catch { /* Restart the pack. */ }
 session ||= {ids:selectQuestions(bank,config),i:0,deadline:config.minutes?Date.now()+config.minutes*60000:null,
  correct:0,attempts:0,card:null};
 const save=()=>sessionStorage.setItem(sessionKey,JSON.stringify(session));
 const panel=document.createElement('section');
 panel.className='panel';container.append(panel);
 let timer;
 const backLabel = config.chapter ? 'חזרה לפרק' : 'למצבי התרגול';
 const goBack = () => { location.hash = config.chapter ? 'chapter/' + config.chapter : 'modes'; };
 function add(tag,text,parent=panel,cls='') {
  const el=document.createElement(tag);
  el.textContent=text;el.className=cls;parent.append(el);return el;
 }
 function action(text,fn,parent=panel,cls='') {
  const el=add('button',text,parent,cls);el.onclick=fn;return el;
 }
 function finish() {
  clearInterval(timer);session.finished=true;save();panel.replaceChildren();
  add('h1','סיכום מקבץ');
  add('p',session.attempts?session.correct+' מתוך '+session.attempts+' תשובות נכונות ללא רמז.':'אפשר להתחיל מקבץ נוסף מהמסך הראשי.');
  action(backLabel,goBack,panel,'primary');
 }
 function show() {
  if(session.finished || (session.deadline && session.deadline<=Date.now()))return finish();
  while(session.i<session.ids.length&&!byID.has(session.ids[session.i])) {
   session.i++;session.card=null;
  }
  const q=byID.get(session.ids[session.i]);
  if(!q){
   if(session.ids.length)return finish();
   panel.replaceChildren();add('h1','אין שאלות למקבץ הזה');
   add('p',config.mode==='errors'?'אין כרגע שאלות שמחכות לחיזוק.':'אפשר לבחור מצב תרגול אחר.');
   action(backLabel,goBack);return;
  }
  const signature=JSON.stringify([q.prompt,q.options,q.answer]);
  if(session.card?.signature!==signature) {
   session.card={signature,order:shuffled(q.options.map((_,i)=>i)), stage:q.kind==='formula'&&!config.chapter?'recall':'choice',hint:0};
  }
  const card=session.card;save();
  panel.replaceChildren();
  const meta=add('div','',panel,'meta');
  add('span','שאלה '+(session.i+1)+' מתוך '+session.ids.length,meta);
  const clock=add('bdi','',meta);
  if(session.deadline){
   const seconds=Math.max(0,Math.ceil((session.deadline-Date.now())/1000));
   clock.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  }
  add('p',[q.topic,q.sheet&&'גיליון '+q.sheet].filter(Boolean).join(' · '),panel,'muted');
  add('h1',q.prompt);
  const choices=add('div','',panel,'choices');
  function answer(correct,chosen=null) {
   if(card.stage==='done')return;
   const clean=correct&&!card.hint;
   const old=progressFor(q.id) || {attempts:0,unaided:0,streak:0};
   const streak=clean?Math.min(old.streak+1,intervals.length):0;
   localStorage.setItem(prefix+q.id,JSON.stringify({attempts:old.attempts+1,unaided:old.unaided+Number(clean),
    clean,streak,due:Date.now()+(streak?intervals[streak-1]:0)}));
   session.attempts++;session.correct+=Number(clean);
   Object.assign(card,{stage:'done',correct,chosen});show();
  }
  if(card.stage==='recall') {
   add('p','נסה לומר את הנוסחה מהזיכרון.');
   action('הפיכת הכרטיסייה',()=>{card.stage='self';show()},choices,'primary');
   action('בחירה מתוך אפשרויות',()=>{card.stage='choice';show()},choices);
  }
  if(card.stage==='choice') {
   for(const idx of card.order) {
    const option=action(q.options[idx],()=>answer(idx===q.answer,idx),choices);
    option.dir='auto';
    if(card.hint>1&&idx===card.order.find(n=>n!==q.answer))option.disabled=true;
   }
  }
  if(['self','done'].includes(card.stage)){
   const note=add('div','',panel,'feedback');
   note.setAttribute('role','status');
   if(card.stage==='done')add('strong',card.correct?(card.hint?'נכון בעזרת רמז':'נכון'):'התשובה הנכונה',note);
   const solution=add('div',q.options[q.answer],note);solution.dir='auto';
   add('div',q.explain,note);
   if(q.source)add('div',q.source,note,'muted');
   if(card.stage==='self'){
    action('זכרתי במדויק',()=>answer(true),choices,'primary');
    action('אחזור על זה',()=>answer(false),choices);
   }
  }
  if(card.hint)add('p','רמז · '+q.hint,panel,'feedback');
  const controls=add('div','',panel,'actions');
  function next(){session.i++;session.card=null;show()}
  if(card.stage==='done')action('הבא',next,controls,'primary');
  else {
   if(card.stage==='recall'||card.stage==='choice') {
    if(!card.hint)action('רמז',()=>{card.hint=1;show()},controls);
    else if(card.hint===1&&card.stage==='choice') action('פסילת אפשרות',()=>{card.hint=2;show()},controls);
    action('חשיפת פתרון',()=>answer(false),controls);
   }
   action('דילוג',next,controls);
  }
  action('סיום',finish,controls);
 }
 if(session.deadline&&!session.finished)timer=setInterval(()=>{
  const remaining=Math.ceil((session.deadline-Date.now())/1000);
  if(remaining<=0)return finish();
  const clock=panel.querySelector('.meta bdi');
  if(clock)clock.textContent=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
 },1000);
 show();
 return ()=>clearInterval(timer);
}
