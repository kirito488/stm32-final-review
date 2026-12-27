// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

export function intervals(arr,a,b,lo,hi) {
  if (![arr,a,b,lo,hi].every(x=>typeof x==='bigint')) throw TypeError('Use bigint ticks');
  if (arr<1n || a<0n || b<0n || a>arr || b>arr || lo<1n || hi<lo)
    throw RangeError('Expected ARR >= 1, captures in 0..ARR, 1 <= min <= max');
  const period=arr+1n;
  const residue=(b-a+period)%period;
  const first=lo+(residue-lo%period+period)%period;
  const count=first>hi ? 0n : (hi-first)/period+1n;
  const traces=[];
  for(let i=0n;i<count && i<2n;i++){
    const ticks=first+i*period;
    traces.push({ticks,crossings:(a+ticks)/period,end:(a+ticks)%period});
  }
  return {status:count===0n?'inconsistent':count===1n?'unique':'ambiguous',
    period,residue,count,traces,last:count?first+(count-1n)*period:null};
}

function check(){
  let windows=0;
  // Independent oracle: a register increment, comparison and reset, no modulus.
  for(let top=1; top<=10; top++)for(let start=0;start<=top;start++){
    const ends=[start];
    for(let i=1;i<=3*(top+1);i++) ends.push(ends[i-1]===top?0:ends[i-1]+1);
    for(let stop=0;stop<=top;stop++)for(let lower=1;lower<ends.length;lower++){
      const valid=[];
      for(let upper=lower;upper<ends.length;upper++){
        if(ends[upper]===stop) valid.push(BigInt(upper));
        const v=intervals(...[top,start,stop,lower,upper].map(BigInt));
        assert.equal(v.count,BigInt(valid.length));
        assert.equal(v.status,['inconsistent','unique'][valid.length]??'ambiguous');
        assert.equal(v.last,valid.at(-1)??null);
        assert.equal(v.traces.length,Math.min(2,valid.length));
        v.traces.forEach((t,k)=>{
          assert.equal(t.end,BigInt(stop));
          assert.equal(t.ticks,valid[k]);
          assert.equal(BigInt(start)+t.ticks,t.crossings*BigInt(top+1)+t.end);
        });
        windows++;
      }
    }
  }
  const huge=10n**30n;
  assert.equal(intervals(999n,990n,10n,huge,huge+20n).last,huge+20n);
  assert.equal(intervals(999n,990n,10n,1n,huge).count,huge/1000n);
  for (const v of [[0,0,0,1,2],[2,3,1,1,5],[3,0,-1,1,5],[3,1,1,0,3],[3,1,1,3,2]])
    assert.throws(()=>intervals(...v.map(BigInt)),RangeError);
  console.log(windows+' exhaustive windows passed, plus large integers and invalid inputs.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2);
  if (!args.length) check();
  else {
    if(args.length!==5||args.some(x=>!/^\d+$/.test(x)))throw Error('node lab.mjs ARR start end minTicks maxTicks');
    console.log(JSON.stringify(intervals(...args.map(BigInt)),(_,x)=>typeof x==='bigint'?String(x):x,2));
  }
}
