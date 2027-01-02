import {num,iso,stats,phase,dayNo,mark} from './cycle.js';
import {PAL} from './palettes.js';
import {loadLog,saveLog,readBackup,shareBackup} from './storage.js';

const $=id=>document.getElementById(id);
const MOODS=['Happy','Calm','Sensitive','Cranky','Sleepy'];
const SYMS=['Cramps','Headache','Bloating','Tender chest','Acne','Cravings','Light flow','Heavy flow'];
const localToday=()=>{const n=new Date();return iso(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5)};
let today=localToday();
const fmt=(d,o={month:'short',day:'numeric'})=>new Date(d).toLocaleDateString('en-US',{...o,timeZone:'UTC'});
let mode='month', days=loadLog(), sel=today, view=today.slice(0,7);

function draw(){
  const s=stats(days,today), t=num(today), last=s.runs[s.runs.length-1];
  let big='Hi there!', sub='Tap the first day of your last period, then “Mark period day”.';
  if(last){
    const left=last[0]+s.cycle-t;
    if(days[today]?.p){big='Period day '+(t-last[0]+1);sub='Be gentle with yourself today.'}
    else{big=left>1?left+' days to go':left==1?'Due tomorrow':left==0?'Due today':-left+(left==-1?' day late':' days late');
      sub='Next period expected around '+fmt(iso(last[0]+s.cycle))+'.'}
    sub+=' Cycle: '+s.cycle+' days'+(s.known?' (your average).':' (a starting guess until you log two periods).');
  }
  $('big').textContent=big; $('sub').textContent=sub;
  const tk=phase(num(sel),s,days);
  const ds=!last?['#d3c4e3','Log a period to wake me up']:({p:['var(--rose)','On your period'],o:['#ffffff','Ovulation day'],f:['#ffd76a','Fertile window'],g:['#7fd6a5','Low chance day']}[tk]||['#d3c4e3','Before your first logged period']);
  $('drop').style.setProperty('--dc',ds[0]);
  $('dl').textContent=(sel==today?'Today: ':fmt(sel)+': ')+ds[1]+(sel>today&&last?' (estimated)':'');
  let fp='–',fo='–',fw='–',fn='Log a period to see your dates.';
  if(last){
    const due=last[0]+s.cycle, late=due<t;
    fp=(late?'Was due ':'')+fmt(iso(due));
    if(late) fn='Log your next period to update ovulation dates.';
    else{
      let ov=due-14; if(ov+1<t) ov+=s.cycle;
      fo=fmt(iso(ov)); fw=fmt(iso(ov-5))+' – '+fmt(iso(ov+1));
      fn=s.known?'Estimated from your average '+s.cycle+'-day cycle.':'Rough estimate using a 28-day cycle. Log two periods to personalize it.';
    }
  }
  $('fp').textContent=fp; $('fo').textContent=fo; $('fw').textContent=fw; $('fn').textContent=fn;
  const yv=mode=='year'; $('cal').hidden=yv; $('yr').hidden=!yv;
  $('tm').setAttribute('aria-pressed',!yv); $('ty').setAttribute('aria-pressed',yv);
  $('month').textContent=yv?view.slice(0,4):fmt(view+'-01',{month:'long',year:'numeric'});
  if(yv) drawYear(s);
  const first=num(view+'-01'), [y,m]=view.split('-').map(Number), count=new Date(Date.UTC(y,m,0)).getUTCDate();
  const cal=$('cal'); cal.textContent='';
  ['Su','Mo','Tu','We','Th','Fr','Sa'].forEach(w=>cal.append(Object.assign(document.createElement('span'),{textContent:w})));
  for(let i=0;i<new Date(first*864e5).getUTCDay();i++) cal.append(document.createElement('span'));
  for(let i=0;i<count;i++){
    const d=iso(first+i), e=days[d]||{}, b=document.createElement('button');
    b.textContent=i+1;
    const k=e.p?'p':mark(first+i,s,today);
    if(e.p){const dn=dayNo(first+i,s);if(dn){const sm=document.createElement('small');sm.textContent=dn;sm.setAttribute('aria-hidden','true');b.append(sm)}}
    b.className=[k,d==today&&'t',d==sel&&'s',(e.m||e.s?.length)&&'n'].filter(Boolean).join(' ');
    b.setAttribute('aria-label',fmt(d)+({p:', period',x:', expected period',f:', fertile estimate',o:', estimated ovulation'}[k]||''));
    b.onclick=()=>{sel=d;draw()};
    cal.append(b);
  }
  const e=days[sel]||{}, future=sel>today;
  $('day').textContent=(sel==today?'Today, ':'')+fmt(sel);
  $('per').textContent=future?'You can log this day when it arrives':e.p?'Period day (tap to remove)':'Mark period day';
  $('per').disabled=future; $('per').setAttribute('aria-pressed',!!e.p);
  chips('moods',MOODS,x=>e.m&&e.m.endsWith(x),x=>({m:e.m&&e.m.endsWith(x)?'':x}),future);
  chips('syms',SYMS,x=>e.s?.includes(x),x=>({s:e.s?.includes(x)?e.s.filter(v=>v!=x):[...(e.s||[]),x]}),future);
}
function drawYear(s){
  const y=+view.slice(0,4), box=$('yr'); box.textContent=''; box.className='yr';
  for(let m=0;m<12;m++){
    const w=document.createElement('div'), h=document.createElement('h3'), g=document.createElement('div');
    h.textContent=new Date(Date.UTC(y,m,1)).toLocaleDateString('en-US',{month:'long',timeZone:'UTC'});
    g.className='grid';
    const f=num(y+'-'+String(m+1).padStart(2,'0')+'-01'), cnt=new Date(Date.UTC(y,m+1,0)).getUTCDate();
    for(let i=0;i<new Date(f*864e5).getUTCDay();i++) g.append(document.createElement('span'));
    for(let i=0;i<cnt;i++){
      const d=iso(f+i), b=document.createElement('button'), k=days[d]?.p?'p':mark(f+i,s,today);
      b.textContent=i+1; b.className=k+(d==today?' t':'');
      b.setAttribute('aria-label',fmt(d)+({p:', period',x:', expected period',f:', fertile estimate',o:', estimated ovulation'}[k]||''));
      b.onclick=()=>{sel=d;view=d.slice(0,7);mode='month';draw()};
      g.append(b);
    }
    w.append(h,g); box.append(w);
  }
}
function chips(id,list,on,change,off){
  $(id).textContent='';
  list.forEach(x=>{const b=document.createElement('button');b.textContent=x;b.disabled=off;
    b.setAttribute('aria-pressed',!!on(x));b.onclick=()=>log(change(x));$(id).append(b)});
}
function log(c){days={...days,[sel]:{...days[sel],...c}};draw();save()}
$('per').onclick=()=>log({p:!days[sel]?.p});
let cur=0;
function applyPal(i){
  const r=document.documentElement,p=PAL[i];
  ['bg','card','ink','soft','rose','blush','mint','peach'].forEach(k=>r.style.removeProperty('--'+k));
  r.style.removeProperty('color-scheme');
  if(p.v){for(const k in p.v) r.style.setProperty('--'+k,p.v[k]); r.style.colorScheme=p.dark?'dark':'light'}
  cur=i; try{localStorage.setItem('drippy-pal',String(i))}catch{}
  palList();
}
function palList(){
  const box=$('pl'); box.textContent='';
  PAL.forEach((p,i)=>{
    const b=document.createElement('button'),s=document.createElement('span');
    b.className='pr'; b.setAttribute('aria-pressed',i==cur); s.className='sws';
    (p.v?[p.v.bg,p.v.rose,p.v.mint,p.v.ink]:p.sw).forEach(c=>{const d=document.createElement('i');d.style.background=c;s.append(d)});
    b.append(s,document.createTextNode(p.n)); b.onclick=()=>applyPal(i); box.append(b);
  });
}
let sv=0; try{sv=+localStorage.getItem('drippy-pal')||0}catch{}
if(sv>0&&sv<PAL.length) applyPal(sv); else palList();
function route(){const g=location.hash=='#glance';document.body.classList.toggle('glance',g);$('gl').textContent=g?'Open full app':'Quick glance'}
$('gl').onclick=()=>{location.hash=document.body.classList.contains('glance')?'app':'glance'};
addEventListener('hashchange',route);route();
$('cd').onclick=()=>$('pals').showModal(); $('pc').onclick=()=>$('pals').close();
$('pals').onclick=e=>{if(e.target==e.currentTarget)$('pals').close()};
$('lm').onclick=()=>$('legend').showModal(); $('lc').onclick=()=>$('legend').close();
$('legend').onclick=e=>{if(e.target==e.currentTarget)$('legend').close()};
$('fi').onclick=()=>$('fertile').showModal(); $('fc').onclick=()=>$('fertile').close();
$('fertile').onclick=e=>{if(e.target==e.currentTarget)$('fertile').close()};
$('tm').onclick=()=>{mode='month';draw()}; $('ty').onclick=()=>{mode='year';draw()};
function move(k){if(mode=='year'){view=(+view.slice(0,4)+k)+view.slice(4);draw();return}
  const [y,m]=view.split('-').map(Number);view=new Date(Date.UTC(y,m-1+k,1)).toISOString().slice(0,7);draw()}
$('prev').onclick=()=>move(-1); $('next').onclick=()=>move(1);
const say=t=>$('status').textContent=t;

function save(){
  try{saveLog(days);say('Saved on this device only.')}
  catch{say('This browser can’t save your log.')}
}
$('ex').onclick=async()=>{
  try{if(await shareBackup(days,today)) say('Backup file ready. Keep it somewhere private.')}
  catch{say('The backup couldn’t be created.')}
};
$('im').onclick=()=>$('imf').click();
$('imf').onchange=async e=>{
  const file=e.target.files[0]; e.target.value=''; if(!file) return;
  let add; try{add=readBackup(await file.text())}catch{say('That file isn’t a Drippy backup. Nothing was changed.');return}
  const n=Object.keys(add).length;
  if(!confirm('Restore '+n+(n==1?' day':' days')+'? Matching days in your current log will be replaced.')) return;
  days={...days,...add}; draw(); save();
};
// An installed app can stay open overnight, so move "today" on when it comes back.
document.addEventListener('visibilitychange',()=>{
  const t=localToday(); if(document.hidden||t==today) return;
  if(sel==today){sel=t;view=t.slice(0,7)}
  today=t; draw();
});
draw();
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
