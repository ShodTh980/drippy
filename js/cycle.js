// Date helpers and cycle math. No page code here, so it can be tested alone.
// Days are ISO strings (2026-01-31); num/iso convert to and from day numbers.
export const num=d=>Math.round(Date.parse(d)/864e5), iso=n=>new Date(n*864e5).toISOString().slice(0,10);

// Groups logged days into periods and averages the last six cycles.
export function stats(days,today){
  const p=Object.keys(days).filter(d=>days[d].p).map(num).sort((a,b)=>a-b), runs=[];
  p.forEach(n=>{const r=runs[runs.length-1]; r&&n-r[1]<=2?r[1]=n:runs.push([n,n])});
  const gaps=runs.slice(1).map((r,i)=>r[0]-runs[i][0]).filter(g=>g>=18&&g<=45).slice(-6);
  const avg=(a,d)=>a.length?Math.round(a.reduce((x,y)=>x+y)/a.length):d;
  const done=runs.filter(r=>r[1]<num(today)-1).slice(-6);
  return {runs,cycle:avg(gaps,28),len:avg(done.map(r=>r[1]-r[0]+1),5),known:gaps.length};
}
// Phase of any day: p period, o ovulation, f fertile, g other, "" before first log.
export function phase(n,s,days){
  if(days[iso(n)]?.p) return 'p';
  let r=null,nx=null; for(const x of s.runs){if(x[0]<=n) r=x; else {nx=x;break}}
  if(!r) return '';
  const cyc=nx?nx[0]-r[0]:s.cycle, k=nx?n-r[0]:(n-r[0])%cyc, ov=cyc-14;
  return k==ov?'o':k>=ov-5&&k<=ov+1?'f':'g';
}
export function dayNo(n,s){const r=s.runs.find(r=>n>=r[0]&&n<=r[1]);return r?n-r[0]+1:0}
// Calendar forecast mark: x expected period, o ovulation, f fertile.
export function mark(n,s,today){
  const last=s.runs[s.runs.length-1]; if(!last) return '';
  const k=n-last[0]; if(k<0||n<num(today)) return '';
  const c=Math.floor(k/s.cycle), o=k%s.cycle, ov=s.cycle-14;
  if(c>0&&o<s.len&&n>=num(today)) return 'x';
  return o==ov?'o':o>=ov-5&&o<=ov+1?'f':'';
}
