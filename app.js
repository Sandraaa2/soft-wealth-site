const SEED=window.SEED||{lessons:[],radar:[]};
const lessons=SEED.lessons, radar=SEED.radar;
const week=[...radar.map(r=>r.week).filter(Boolean)].sort().reverse()[0]||'2026-11-23';
const key='sandra-marketing-v1';
// Merge new or revised built-in entries into a browser's saved records, keeping the viewer's own notes and status changes.
function merge(saved){
 const out={...saved};
 for(const group of ['lessons','radar']){
  const rows=Array.isArray(saved[group])?[...saved[group]]:[];
  const added=[];
  for(const seed of SEED[group]){
   const idx=rows.findIndex(r=>String(r.id)===String(seed.id));
   if(idx<0){added.push(seed);continue}
   const old=rows[idx];
   if(seed.rev&&seed.rev!==old.rev){
    const keep={notes:old.notes};
    if(old.userEdited){keep.status=old.status;keep.ideaStatus=old.ideaStatus;keep.userEdited=true}
    rows[idx]={...seed,...Object.fromEntries(Object.entries(keep).filter(([,v])=>v!==undefined&&v!==''))};
   }
  }
  out[group]=group==='radar'?[...added,...rows]:[...rows,...added].sort((a,b)=>Number(a.id)-Number(b.id));
 }
 return out;
}
let state;
try {const saved=JSON.parse(localStorage.getItem(key));state=saved?merge(saved):{lessons,radar}} catch {state={lessons,radar}}
const main=document.querySelector('main'), dialog=document.querySelector('dialog'), form=document.querySelector('form');
const h=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fields={title:'Title',summary:'Summary',exercise:'Actionable exercise',assessment:'Assessment',status:'Status',record:'Source record',notes:'Notes',next:'Next step',type:'Category',week:'Monday brief date',source:'Source name',url:'Source link',date:'Publication date',change:'What changed',why:'Why it matters',access:'Access requirements',cost:'Cost',deadline:'Deadline',confidence:'Confidence',idea:'Soft Wealth Sandra content idea',ideaStatus:'Content idea status'};
const lessonFields=['title','summary','exercise','assessment','status','record','notes','next'];
const radarFields=['title','type','week','source','url','date','change','why','access','cost','deadline','confidence','status','idea','ideaStatus'];
let filter='All',selectedWeek=week;
const pages={lessons:['Digital Marketing Mastery','Every lesson in one place to practise and track your progress. New lessons arrive each Monday.'],radar:['Soft Wealth Radar','Track learning resources, service signals, online-income opportunities and risks for beginners in Nigeria.'],monday:['Monday brief','Review the evidence for the week and turn the strongest insight into content. Updated every Monday.']};
const filters={lessons:['All','In progress','Completed','Missing information'],radar:['All','To review','Worth testing','Content ideas ready'],monday:['All','To review','Worth testing','Content ideas ready']};
const view=()=>Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'lessons';
const link=(row)=>/^https?:\/\//i.test(row.url||'')?'<a target="_blank" rel="noopener" href="'+h(row.url)+'">'+h(row.source||'Open source')+'</a>':h(row.source||'Unknown');
function detail(row,keys){return '<dl>'+keys.map(k=>'<dt>'+fields[k]+'</dt><dd>'+(k==='source'?link(row):h(row[k]||(k==='notes'?'No notes yet':'Unknown')))+'</dd>').join('')+'</dl>'}
function render(){
 const page=view(), isLesson=page==='lessons', rows=state[isLesson?'lessons':'radar'];
 const missing=r=>r.status==='Unverified'||/missing|incomplete/i.test(r.record)||!r.summary||!r.exercise||!r.assessment;
 const weeks=[...new Set([week,...rows.map(r=>r.week).filter(Boolean)])].sort().reverse();
 document.querySelectorAll('nav a').forEach(a=>{const active=a.hash==='#'+page;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const visible=rows.filter(r=>(page!=='monday'||r.week===selectedWeek)&&(filter==='All'||(filter==='Missing information'?missing(r):filter==='Content ideas ready'?r.ideaStatus==='Ready to use'&&r.idea:r.status===filter)));
 main.innerHTML='<section class="hero"><p class="eyebrow">Digital Marketing Learning Space</p><h1>'+pages[page][0]+'</h1><p class="muted">'+pages[page][1]+'</p></section>'+
 (isLesson?'<div class="stats">'+[['Expected lessons',rows.length],['Completed',rows.filter(r=>r.status==='Completed').length],['Missing information',rows.filter(missing).length]].map(([l,n])=>'<div class="stat"><strong>'+n+'</strong>'+l+'</div>').join('')+'</div><p class="muted">Original materials are incomplete for some lessons. Progress stays unverified until you update it.</p>':'')+
 (page==='monday'?'<label>Week of Monday<select id="weeks">'+weeks.map(w=>'<option '+(w===selectedWeek?'selected':'')+'>'+h(w)+'</option>').join('')+'</select></label>':'')+
 '<div class="toolbar">'+filters[page].map(f=>'<button data-filter="'+f+'" aria-pressed="'+(f===filter)+'" class="'+(f===filter?'active':'')+'">'+f+'</button>').join('')+(!isLesson?'<button class="primary" data-edit="new">Add entry</button>':'')+'</div>'+
 '<div class="grid">'+(visible.length?visible.map(r=>'<article><span class="pill">'+h(isLesson?'Lesson '+r.id:r.type||'Uncategorized')+'</span><span class="pill">'+h(r.status)+'</span><h2>'+h(r.title)+'</h2><p>'+h((isLesson?r.summary:r.change)||'Unknown')+'</p><p class="muted">'+h(isLesson?(r.delivered?'Delivered '+r.delivered+' · ':'')+r.record:(r.date||'Publication date unknown')+' · '+(r.confidence||'Confidence unknown'))+'</p>'+(!isLesson&&r.idea?'<p><strong>Content idea</strong><br>'+h(r.idea)+'</p>':'')+(isLesson&&r.lesson?'<details><summary>Read the full lesson</summary><div class="lesson">'+h(r.lesson)+'</div></details>':'')+'<button data-edit="'+h(r.id)+'">'+(isLesson?'Update lesson':'Edit entry')+'</button><details><summary>'+ (isLesson?'Practice and notes':'Source and details')+'</summary>'+(isLesson?'<p class="muted">'+h(r.practice)+'</p>':'')+detail(r,isLesson?['exercise','assessment','notes','next']:['source','date','week','why','access','cost','deadline','confidence','ideaStatus'])+'</details></article>').join(''):'<p class="empty">No entries in this view yet.</p>')+'</div><p id="feedback" role="status"></p><p class="muted">Edits are saved in this browser on this device.</p>';
}
const options={lessonStatus:['Unverified','Not started','In progress','Completed'],status:['To review','Worth testing','Archived'],ideaStatus:['Unknown','Draft','Ready to use','Used']};
function edit(id){
 const isLesson=view()==='lessons', group=isLesson?'lessons':'radar';
 const existing=state[group].find(r=>String(r.id)===id);
 const row=existing||{id:crypto.randomUUID(),week:selectedWeek,status:'To review'};
 const keys=isLesson?lessonFields:radarFields;
 form.innerHTML='<h2>'+ (existing?'Edit '+h(row.title):'Add Radar entry')+'</h2>'+keys.map(k=>{
 const choices=options[k==='status'&&isLesson?'lessonStatus':k],value=row[k]??'';
 return '<label>'+fields[k]+(choices?'<select name="'+k+'">'+choices.map(c=>'<option '+(c===value?'selected':'')+'>'+c+'</option>').join('')+'</select>': /^(summary|exercise|assessment|notes|next|change|why|idea)$/.test(k)?'<textarea name="'+k+'">'+h(value)+'</textarea>':'<input name="'+k+'" type="'+({week:'date',url:'url'}[k]||'text')+'" '+(['title','week'].includes(k)?'required':'')+' value="'+h(value)+'">')+'</label>';
 }).join('')+'<p role="alert" id="save-error"></p><div class="toolbar"><button class="primary">Save</button><button type="button" id="cancel">Cancel</button></div>';
 form.querySelector('#cancel').onclick=()=>dialog.close();
 form.onsubmit=e=>{
 e.preventDefault();
 const updated={...row,...Object.fromEntries(new FormData(form)),userEdited:true};
 const next={...state,[group]:existing?state[group].map(r=>r.id===row.id?updated:r):[updated,...state[group]]};
 try{localStorage.setItem(key,JSON.stringify(next))}catch{form.querySelector('#save-error').textContent='This browser could not save your changes.';return}
 state=next;if(view()==='monday')selectedWeek=updated.week;dialog.close();render();document.querySelector('#feedback').textContent='Changes saved.';
 };
 dialog.showModal();
}
main.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.filter){filter=b.dataset.filter;render();[...main.querySelectorAll('[data-filter]')].find(x=>x.dataset.filter===filter)?.focus()}if(b.dataset.edit)edit(b.dataset.edit)});
main.addEventListener('change',e=>{if(e.target.id==='weeks'){selectedWeek=e.target.value;render();document.querySelector('#weeks').focus()}});
window.addEventListener('hashchange',()=>{filter='All';render()});
render();
