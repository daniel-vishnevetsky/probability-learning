const drawings = {
 outside:'<rect width="320" height="124" rx="12" fill="#8bbfa6"/><g fill="#fff" stroke="#2f6b59"><circle cx="128" cy="63" r="46"/><circle cx="192" cy="63" r="46"/></g>',
 union:'<rect width="320" height="124" rx="12" fill="#fff"/><g fill="#8bbfa6" stroke="#2f6b59"><circle cx="128" cy="63" r="46"/><circle cx="192" cy="63" r="46"/></g>',
 both:'<defs><clipPath id="venn-clip"><circle cx="128" cy="63" r="46"/></clipPath></defs><rect width="320" height="124" rx="12" fill="#fff"/><circle cx="192" cy="63" r="46" fill="#8bbfa6" clip-path="url(#venn-clip)"/><g fill="none" stroke="#2f6b59"><circle cx="128" cy="63" r="46"/><circle cx="192" cy="63" r="46"/></g>',
 series:'<path d="M15 62H305" stroke="#8bbfa6" stroke-width="5"/><g fill="#2f6b59"><rect x="80" y="45" width="54" height="34" rx="6"/><rect x="185" y="45" width="54" height="34" rx="6"/></g>',
 parallel:'<path d="M15 62H65V28H255V96H65V62M255 62H305" stroke="#8bbfa6" stroke-width="5" fill="none"/><g fill="#2f6b59"><rect x="130" y="11" width="60" height="34" rx="6"/><rect x="130" y="79" width="60" height="34" rx="6"/></g>'
};
for(const [view,colorCount] of [['point',1],['cumulative',3]]) {
 const highlighted=colorCount===1?[2]:[0,1,2];
 drawings[view]=Array.from({length:4},(_,i)=>'<rect x="'+(46+i*62)+'" y="30" width="42" height="68" fill="'+(highlighted.includes(i)?'#2f6b59':'#9daea7')+'"/><text x="'+(66+i*62)+'" y="118" text-anchor="middle" fill="currentColor">'+i+'</text>').join('');
}
function add(parent,tag,text) {
 const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
}
export async function renderTools(container, toolId) {
 const panel=add(container,'section','');
 panel.className=toolId ? 'lesson-card' : 'panel';
 add(panel,toolId ? 'h2' : 'h1',toolId ? 'בדקו את ההבנה' : 'ארגז הכלים');
 try {
  const response=await fetch(new URL('./data/tools.json', import.meta.url).href);
  if(!response.ok)throw Error('Missing tools');
  const tools=await response.json();
  const select = toolId ? null : add(add(panel,'label','בחירת כלי'),'select','');
  if (select) for (const tool of tools) select.add(new Option(tool.title,tool.id));
  const body=add(panel,'article','');
  function render(){
   body.replaceChildren();
   const tool=tools.find(t=>t.id===(toolId ?? select.value));
   if (!tool) throw Error('Unknown tool');
   add(body,toolId ? 'h3' : 'h2',tool.prompt);
   const choices=add(body,'div','');choices.className='choices';
   const result=add(body,'div','');result.setAttribute('aria-live','polite');
   tool.options.forEach(([name,formula,notes,diagram])=>{
    const option=add(choices,'button',name);option.setAttribute('aria-pressed','false');
    option.onclick=()=>{
     for(const b of choices.children)b.setAttribute('aria-pressed',String(b===option));
     result.replaceChildren();
     if(drawings[diagram]){
      const graphic=add(result,'div','');
      graphic.innerHTML='<svg class="diagram" viewBox="0 0 320 124" aria-hidden="true">'+drawings[diagram]+'</svg>';
     }
     const expr=add(result,'div',formula);expr.className='tool-formula';expr.dir='ltr';
     add(result,'p',notes);
    };
   });
  }
  if (select) select.onchange=render;
  render();
 } catch { add(panel,'p','ארגז הכלים לא נטען.'); }
}
