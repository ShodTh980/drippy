// The log lives in this browser's localStorage and is never sent anywhere.
// Shape: {"2026-01-31": {p: true, m: "Happy", s: ["Cramps"]}}
const KEY='drippy-log';

export function loadLog(){
  let raw=null;
  try{raw=localStorage.getItem(KEY);return raw?clean(JSON.parse(raw)):{}}
  catch{
    // Keep an unreadable log aside so the next save can't destroy it.
    try{if(raw) localStorage.setItem(KEY+'-unreadable',raw)}catch{}
    return {};
  }
}
export function saveLog(days){localStorage.setItem(KEY,JSON.stringify(days))}

// Accepts a backup file, or a bare {days} object; throws if it is neither.
export function readBackup(text){
  const data=JSON.parse(text);
  if(!data||typeof data.days!='object'||!data.days||Array.isArray(data.days)) throw new Error('Not a backup');
  return clean(data.days);
}
function clean(days){
  if(!days||typeof days!='object'||Array.isArray(days)) throw new Error('Not a log');
  const out={};
  for(const [d,e] of Object.entries(days)){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||Number.isNaN(Date.parse(d))||!e||typeof e!='object') continue;
    out[d]={p:!!e.p,m:typeof e.m=='string'?e.m:'',s:Array.isArray(e.s)?e.s.filter(x=>typeof x=='string'):[]};
  }
  return out;
}

// Phones get the share sheet (Save to Files); other browsers download. False if cancelled.
export async function shareBackup(days,today){
  const file=new File([JSON.stringify({app:'drippy',version:1,days},null,2)],'drippy-backup-'+today+'.json',{type:'application/json'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){
    try{await navigator.share({files:[file]});return true}
    catch(e){if(e.name=='AbortError') return false}
  }
  const url=URL.createObjectURL(file);
  Object.assign(document.createElement('a'),{href:url,download:file.name}).click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
  return true;
}
