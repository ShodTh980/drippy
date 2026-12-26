import test from 'node:test';
import assert from 'node:assert/strict';
import {num,iso,stats,phase,dayNo,mark} from '../js/cycle.js';
import {readBackup} from '../js/storage.js';

const run=(start,len)=>Object.fromEntries(Array.from({length:len},(_,i)=>[iso(num(start)+i),{p:true}]));
const today='2026-03-10';
const days={...run('2026-01-01',5),...run('2026-01-31',5),...run('2026-03-02',5)};

test('starts from a 28-day guess',()=>{
  const s=stats({},today); assert.equal(s.cycle,28); assert.equal(s.len,5); assert.equal(s.known,0);
});
test('averages logged cycles',()=>{
  const s=stats(days,today); assert.equal(s.cycle,30); assert.equal(s.len,5); assert.equal(s.known,2); assert.equal(s.runs.length,3);
});
test('one missed day does not split a period',()=>{
  const d=run('2026-03-02',5); delete d['2026-03-04']; assert.equal(stats(d,today).runs.length,1);
});
test('phases and forecast',()=>{
  const s=stats(days,today), start=num('2026-03-02');
  assert.equal(phase(start,s,days),'p'); assert.equal(phase(start+16,s,days),'o');
  assert.equal(phase(start+11,s,days),'f'); assert.equal(phase(start+18,s,days),'g');
  assert.equal(phase(num('2025-12-31'),s,days),''); assert.equal(dayNo(start+2,s),3);
  assert.equal(mark(start+30,s,today),'x'); assert.equal(mark(start+16,s,today),'o'); assert.equal(mark(start,s,today),'');
});
test('backups are checked',()=>{
  assert.deepEqual(readBackup('{"days":{"2026-01-01":{"p":true},"junk":{"p":true}}}'),{'2026-01-01':{p:true,m:'',s:[]}});
  assert.throws(()=>readBackup('{"hello":1}')); assert.throws(()=>readBackup('nope'));
});
