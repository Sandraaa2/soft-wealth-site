'use strict';
const KEY='sandra-marketing-v1';
const $=selector=>document.querySelector(selector);
let pending=null;
const say=message=>{$('#message').textContent=message;};
function validateState(value){
  if(!value||typeof value!=='object'||Array.isArray(value)) throw new Error('Choose a JSON object containing lessons and radar arrays.');
  for(const group of ['lessons','radar']){
    if(!Array.isArray(value[group])) throw new Error(group+' must be an array.');
    const ids=new Set();
    for(const row of value[group]){
      if(!row||typeof row!=='object'||Array.isArray(row)) throw new Error('Invalid '+group+' record.');
      const id=row.id;
      if(!(typeof id==='string'&&id.length>0||typeof id==='number'&&Number.isSafeInteger(id))) throw new Error('Each record needs a string or integer id.');
      if(ids.has(String(id))) throw new Error('Duplicate '+group+' id: '+id);
      ids.add(String(id));
      for(const key of ['title','summary','exercise','assessment','status','record','notes','next','practice','type','week','source','url','date','change','why','access','cost','deadline','confidence','idea','ideaStatus']){
        if(Object.hasOwn(row,key)&&typeof row[key]!=='string') throw new Error(group+' '+id+': '+key+' must be a string if present.');
      }
    }
  }
  return value;
}
async function currentState(){
  const raw=localStorage.getItem(KEY);
  if(raw!==null) return {state:validateState(JSON.parse(raw)),raw,kind:'Saved browser records'};
  const response=await fetch('seed-state.json',{cache:'no-store'});
  if(!response.ok) throw new Error('Could not load the seed file. Serve this folder over HTTP.');
  const state=validateState(await response.json());
  return {state,raw:JSON.stringify(state,null,2)+'\n',kind:'Built-in seed content; no browser edits saved here'};
}
function download(text,name){
  const url=URL.createObjectURL(new Blob([text],{type:'application/json;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function refresh(){
  $('#origin').textContent=location.origin;
  try{const {state,kind}=await currentState();$('#counts').textContent=kind+': '+state.lessons.length+' lessons, '+state.radar.length+' Radar entries.';}
  catch(error){$('#counts').textContent='Could not read this browser’s records.';say(error.message);}
}
$('#export').addEventListener('click',async()=>{
  try{const {raw}=await currentState();download(raw,'sandra-marketing-browser-backup-'+new Date().toISOString().slice(0,10)+'.json');say('Backup downloaded from this origin. Keep the original export from every device that has edits.');}
  catch(error){say(error.message);}
});
$('#file').addEventListener('change',async event=>{
  pending=null;$('#import').disabled=true;
  try{const file=event.target.files[0];if(!file)return;const raw=await file.text();const state=validateState(JSON.parse(raw.replace(/^\uFEFF/,'')));pending={raw:JSON.stringify(state,null,2)+'\n',state};say('Validated '+state.lessons.length+' lessons and '+state.radar.length+' Radar entries. Import replaces records on this origin only. Download a backup first.');$('#import').disabled=false;}
  catch(error){say('Import rejected: '+error.message);}
});
$('#import').addEventListener('click',()=>{
  if(!pending)return;
  try{localStorage.setItem(KEY,pending.raw);say('Imported successfully. Open or reload the learning space to see the imported records.');pending=null;$('#file').value='';$('#import').disabled=true;refresh();}
  catch(error){say('Could not save: '+error.message);}
});
refresh();
