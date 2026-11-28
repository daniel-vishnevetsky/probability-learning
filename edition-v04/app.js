import { renderAssistant, renderConnection } from './assistant.js';
import { chapters, renderChapter } from './chapters.js';
import { renderTools } from './tools.js';
import { progressFor, practice } from './practice.js';

const app = document.querySelector('#app');
const modes = [
 ['mixed','תרגול מעורב','מכל החומר שנלמד'], ['formula','שינון נוסחאות','שליפה לפני חשיפה'],
 ['recognition','זיהוי שיטות','בחירת כלי והתפלגות'], ['logic','לוגיקה הסתברותית','תרגול הצעד הבא'],
 ['topic','לפי נושא','מקבץ ממוקד'], ['sheet','לפי גיליון','תרגול מלווה לשיעורי הבית'],
 ['errors','חזרה על טעויות','שאלות שטרם נענו באופן עצמאי'], ['exam','חשיבה למבחן','שאלות מקוריות בהשראת מבחנים'],
 ['bus','מצב נסיעה','שאלות קצרות וכרטיסיות']
];
let bank;
const theme = document.documentElement;
theme.dataset.theme = localStorage.getItem('prob-lab.theme') || 'light';
document.querySelector('#theme').onclick = () => {
 theme.dataset.theme = theme.dataset.theme === 'dark' ? 'light' : 'dark';
 localStorage.setItem('prob-lab.theme', theme.dataset.theme);
};
function node(tag,text,cls) {
 const el = document.createElement(tag);
 if (text) el.textContent = text;
 if (cls) el.className = cls;
 return el;
}
function button(text,action,cls) {
 const el = node('button',text,cls);
 el.onclick = action;
 return el;
}
function home() {
 const overview = node('div', '', 'overview');
 const welcome = node('section', '', 'overview-card welcome-card');
 welcome.append(node('h1', 'מבוא ומושגי יסוד'),
  node('p', 'מרחב לימוד להסתברות ת׳. בכל פרק תמצאו סד״פ, נוסחאות ודוגמה פתורה, ואחריהם תרגול אמריקאי עם רמזים ומשוב.'));
 const actions = node('div', '', 'actions');
 actions.append(button('תרגול אמריקאי', () => { location.hash = 'modes'; }, 'primary'),
  button('תרגול נסיעה · 5 דקות', () => start('bus',5)));
 welcome.append(actions);

 const concepts = node('section', '', 'overview-card');
 const basics = node('div', '', 'concept-grid');
 for (const [title, description] of [
  ['מרחב מדגם ומאורעות', 'מה נחשב תוצאה אחת? מאורע הוא אוסף תוצאות מתוך מרחב המדגם.'],
  ['סדר וחזרות', 'לפני שבוחרים נוסחה, בדקו אם שינוי סדר משנה את התוצאה ואם אפשר לבחור פריט שוב.'],
  ['הסתברות מותנית', 'מידע חדש משנה את מרחב התוצאות הרלוונטי. בדקו מה נתון ומה מבקשים.'],
  ['אי־תלות', 'ידיעה שמאורע אחד קרה אינה משנה את הסתברות השני, כאשר ההתניה מוגדרת.']
 ]) {
  const card = node('article', '', 'formula-card');
  card.append(node('h3', title), node('p', description));
  basics.append(card);
 }
 concepts.append(node('h2', 'מקרא מהיר'), basics);
 const illustration = node('img', '', 'intro-illustration');
 illustration.src = new URL('./figures/events.png', import.meta.url).href;
 illustration.alt = 'דיאגרמת ון המציגה את החיתוך בין מאורעות A ו־B';
 illustration.width = 880;
 illustration.height = 352;
 const figure = node('figure', '', 'intro-figure');
 figure.append(illustration, node('figcaption', 'השטח המודגש הוא החיתוך, שבו שני המאורעות מתקיימים יחד.'));
 concepts.append(figure);
 overview.append(welcome, concepts, renderConnection());
 const grid = node('div','','grid chapter-grid');
 for (const chapter of chapters) {
  const link = node('a', '', 'tile chapter-tile');
  link.href = '#chapter/' + chapter.id;
  const title = node('strong', chapter.title ?? chapter.topic);
  const detail = node('span', chapter.intro, 'muted');
  link.append(title, detail);
  grid.append(link);
 }
 const library = node('section', '', 'overview-card');
 library.append(node('h2', 'פרקי לימוד'), grid);
 library.id = 'chapter-list';
 overview.append(library);
 app.append(overview);
}
function practiceModes() {
 const grid = node('div','','grid');
 for(const [mode,title,description] of modes) {
  const tile=button('',()=>location.hash='setup/'+mode,'tile');
  tile.append(node('strong',title),node('span',description,'muted'));
  grid.append(tile);
 }
 app.append(node('h1','מצבי תרגול'),grid);
}
function setup(mode, chapter) {
 const title=modes.find(m=>m[0]===mode)?.[1];
 if(!title)return practiceModes();
 const panel=node('section','','panel');
 const filters=mode==='topic'||mode==='sheet'
  ? [...new Set(bank.map(q=>q[mode]).filter(Boolean))].sort()
  : [];
 const filter=document.createElement('select');
 for (const v of filters) filter.add(new Option(mode==='sheet'?'גיליון '+v:v,v));
 const time=document.createElement('select');
 for(const n of chapter ? [0,5,10,20,30,45] : [5,10,20,30,45,0]) time.add(new Option(n?n+' דקות':'ללא הגבלה',n));
 panel.append(node('h1', chapter ? 'תרגול אמריקאי · ' + (chapter.title ?? chapter.topic) : title));
 if(filters.length && !chapter) {
  const label=node('label',mode==='topic'?'נושא':'גיליון');
  label.append(filter);panel.append(label);
 }
 const timeLabel=node('label','זמן תרגול');
 timeLabel.append(time);
 panel.append(timeLabel,button('להתחיל',()=>start(mode,Number(time.value),chapter?.topic ?? filter.value,chapter?.id),'primary'));
 app.append(panel);
}
function start(mode,minutes,filter='',chapter) {
 sessionStorage.setItem('prob-lab.launch',JSON.stringify({mode,minutes,filter,chapter}));
 sessionStorage.removeItem('prob-lab.session');
 location.hash='practice';
}
function stats() {
 const panel=node('section','','panel'),list=node('ul','','rows');
 const attempted=bank.flatMap(q=>{const p=progressFor(q.id);return p?.attempts?[p]:[]});
 const total=attempted.reduce((a,p)=>a+p.attempts,0);
 const clean=attempted.reduce((a,p)=>a+p.unaided,0);
 const errors=attempted.filter(p=>!p.clean).length;
 const due=bank.filter(q=>q.kind==='formula'&&progressFor(q.id)?.due<=Date.now()).length;
 panel.append(node('h1','ההתקדמות שלי'),node('p',attempted.length+' שאלות תורגלו · '+errors+' לחיזוק · '+due+' כרטיסיות לחזרה'),
  node('p',total?'דיוק ללא רמז: '+Math.round(100*clean/total)+'%':'התקדמות תופיע לאחר מענה על שאלה.','muted'));
 for(const topic of new Set(bank.map(q=>q.topic))) {
  const rows=bank.filter(q=>q.topic===topic).map(q=>progressFor(q.id)).filter(Boolean);
  if(rows.length) list.append(node('li',topic+' · '+rows.filter(p=>!p.clean).length+' לחיזוק מתוך '+rows.length+' שתורגלו'));
 }
 panel.append(list,button('חזרה על טעויות',()=>location.hash='setup/errors','primary'));app.append(panel);
}
let cleanup;
async function route() {
 cleanup?.();cleanup=null;app.replaceChildren();
 const page=location.hash.slice(1)||'home';
 const active = ['stats','tools','assistant'].includes(page) ? page
  : page === 'modes' || page === 'practice' || page.startsWith('setup/')
   || page.startsWith('chapter-quiz/') ? 'modes' : 'home';
 for (const item of document.querySelectorAll('[data-view]')) {
  if (item.dataset.view === active) item.setAttribute('aria-current','page');
  else item.removeAttribute('aria-current');
 }
 const [section, id] = page.split('/');
 const chapter = chapters.find(item => item.id === id);
 if (section === 'chapter' && chapter) {
  const interactive = renderChapter(app, chapter);
  if (chapter.tool) return renderTools(interactive, chapter.tool);
  return;
 }
 if (section === 'chapter-quiz' && chapter) return setup('topic', chapter);
 if (page === 'modes') return practiceModes();
 if (page === 'assistant') return renderAssistant(app);
 if(page==='tools')return renderTools(app);
 if(page==='stats')return stats();
 if(page.startsWith('setup/'))return setup(page.slice(6));
 if(page==='practice') {
  const cfg=JSON.parse(sessionStorage.getItem('prob-lab.launch')||'null');
  if(cfg){cleanup=practice(app,bank,cfg);return}
 }
 home();
 if (page === 'chapters') document.querySelector('#chapter-list')?.scrollIntoView();
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{location.hash=b.dataset.view});
try {
 const response=await fetch(new URL('./data/questions.json', import.meta.url).href);
 if(!response.ok)throw Error('Bank unavailable');
 bank=await response.json();
 const refreshProgress = () => {
  const count = bank.filter(question => progressFor(question.id)?.attempts > 0).length;
  const bar = document.querySelector('#header-progress');
  const summary = document.querySelector('#header-progress-text');
  if (bar && summary) {
   bar.max = bank.length;
   bar.value = count;
   summary.textContent = count + ' מתוך ' + bank.length + ' שאלות תורגלו';
  }
 };
 window.addEventListener('hashchange', refreshProgress);
 refreshProgress();
 window.addEventListener('hashchange',()=>{window.scrollTo(0,0);route()});
 route();
} catch {
 app.textContent='טעינת המאגר נכשלה. פתח את הלומדה בחיבור פעיל ורענן את הדף.';
}
if('serviceWorker' in navigator) {
 const footer=document.querySelector('#offline-status');
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  function status() {
   footer.textContent=reg.waiting&&navigator.serviceWorker.controller
    ? 'עדכון מוכן. סגור את לשוניות הלומדה ופתח מחדש.'
    : reg.active?'הלומדה זמינה לשימוש ללא אינטרנט.':'';
  }
  status();
  navigator.serviceWorker.ready.then(status);
  reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',status));
  addEventListener('online',()=>reg.update().catch(()=>{}));
 }).catch(()=>{footer.textContent='שמירה לשימוש ללא אינטרנט לא הצליחה.'});
}
