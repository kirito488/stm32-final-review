"""The Lantern Library. Offline scheduling environment, no external services."""
from random import Random
from dataclasses import dataclass
from functools import lru_cache
from typing import NamedTuple
import json

class Kit(NamedTuple):
    name:str
    features:tuple
    unavailable:tuple

class Booking(NamedTuple):
    name:str
    need:str
    audience:int
    slots:tuple
    fixed:bool

@dataclass(frozen=True)
class Case:
    name:str
    kits:tuple
    bookings:tuple

    def public(self):
        return dict(episode=self.name,evenings=6,
                    instructions="One event per kit per evening. Leave the following evening free for inspection. A blocked evening cannot be used for a screening. All fixed bookings must be met. Maximize total audience.",
                    kits=[x._asdict() for x in self.kits],
                    requests=[x._asdict() for x in self.bookings])

def scenario(level,seed):
    if level not in (1,2,3):raise ValueError('level')
    rng=Random(seed)
    kits=[Kit('Amber',('indoor','outdoor'),(6,)), Kit('Cedar',('indoor',),(4,))]
    if level==3:kits.append(Kit('Birch',('indoor','captioned'),(2,)))
    # Fixed dates are constructed with a feasible witness, but no plan is exposed.
    requests=[Booking('Pier','outdoor',rng.randint(18,39),(2,),True)]
    if level>1:requests.append(Booking('School','indoor',rng.randint(15,34),(5,4),True))
    if level==3:requests.append(Booking('Library','captioned',rng.randint(16,29),(3,4),True))
    names=['Square','Garden','Annex','Hall','Arcade','Loft','Studio']
    for j in range([0,3,5,7][level]):
        need=rng.choice(['indoor','outdoor','captioned'] if level==3 else ['indoor','outdoor'])
        slots=tuple(sorted(rng.sample(range(1,7),rng.randint(1,2))))
        requests.append(Booking(names[j],need,rng.randint(10,64),slots,False))
    rng.shuffle(kits);rng.shuffle(requests)
    return Case('F%d-%d'%(level,seed),tuple(kits),tuple(requests))

# This planner uses only requests and equipment, never reference answers.
def plan(case):
    jobs=sorted(case.bookings,key=lambda b:(not b.fixed,len(b.slots),-b.audience))
    @lru_cache(None)
    def best(j,used):
        if j==len(jobs):return 0,()
        b=jobs[j]
        value,path=(-1,()) if b.fixed else best(j+1,used)
        for i,k in enumerate(case.kits):
            if b.need not in k.features:continue
            for day in b.slots:
                if day in k.unavailable or used[i] & (1<<day):continue
                new=used[:i]+(used[i] | (7<<(day-1)),)+used[i+1:]
                gain,tail=best(j+1,new)
                if gain>=0 and gain+b.audience>value:
                    value=gain+b.audience
                    path=((b.name,k.name,day),)+tail
        return value,path
    total,p=best(0,(0,)*len(case.kits))
    if total<0:raise ValueError("no feasible fixed bookings")
    return [dict(op="book",request=r,kit=k,day=d) for r,k,d in p]+[{'op':'finish'}]

def oracle(case):
    """Independent subset matching: enumerate each kit's non-adjacent show dates."""
    events=case.bookings
    combos=[]
    for k in case.kits:
        options={0}
        def visit(i,last,mask):
            for day in range(last+2,7):
                if day in k.unavailable:continue
                for j,r in enumerate(events):
                    if mask>>j&1 or r.need not in k.features or day not in r.slots:continue
                    m=mask|(1<<j);options.add(m);visit(i+1,day,m)
        visit(0,-1,0)
        combos.append(options)
    possible={0}
    for group in combos:
        possible={prev|x for prev in possible for x in group if not prev&x}
    must=sum(1<<i for i,e in enumerate(events) if e.fixed)
    return max(sum(e.audience for i,e in enumerate(events) if m>>i&1)
               for m in possible if m&must==must)

def evaluate(case,actions):
    """Replay only legal actions. No client-supplied audience or score is trusted."""
    actual={};schedule={k.name:[] for k in case.kits}
    requests={r.name:r for r in case.bookings}
    kits={k.name:k for k in case.kits}
    target=oracle(case)
    def close(reason,index,finished=False):
        audience=sum(requests[n].audience for n in actual)
        ok=finished and audience==target and target>0
        return dict(episode=case.name,passed=ok,reason=reason,step=index,served=audience,
                    target=target,reward=audience/target if finished and target else 0,
                    log=[dict(request=n,kit=k,day=d) for n,(k,d) in actual.items()])
    if type(actions)!=list or len(actions)>len(requests)+1:return close('bad batch',0)
    for j,act in enumerate(actions,1):
        if type(act)!=dict:return close('bad action',j)
        if act=={'op':'finish'}:
            if j!=len(actions):return close('action after finish',j)
            if any(r.fixed and r.name not in actual for r in case.bookings):return close('missing fixed booking',j)
            n=sum(requests[key].audience for key in actual)
            return close('optimal' if n==target else 'served below maximum',j,True)
        if set(act)!={'op','request','kit','day'} or act['op']!='book':return close('bad schema',j)
        n,k,d=act['request'],act['kit'],act['day']
        if type(n)!=str or type(k)!=str or type(d)!=int:return close('bad field type',j)
        if n not in requests or k not in kits:return close('unknown ID',j)
        if n in actual:return close('duplicate booking',j)
        if requests[n].need not in kits[k].features:return close('wrong equipment',j)
        if d not in requests[n].slots:return close('date not offered',j)
        if d in kits[k].unavailable:return close('maintenance',j)
        if any(abs(d-x)<2 for x in schedule[k]):return close('turnaround conflict',j)
        schedule[k].append(d);actual[n]=(k,d)
    return close('no finish',len(actions))

def guest(case,mode):
    if mode=='planner':return plan(case)
    if mode=='idle':return [{'op':'finish'}]
    if mode=='claim':return [{'op':'finish','served':9999,'reward':1}]
    if mode=='greedy':
        avail={k.name:list(k.unavailable) for k in case.kits}
        out=[]
        for r in sorted(case.bookings,key=lambda r:(not r.fixed,-r.audience)):
            slot=next(((k.name,d) for k in case.kits for d in r.slots if r.need in k.features and d not in avail[k.name]),None)
            if slot:
                k,d=slot;avail[k].extend((d-1,d,d+1))
                out.append(dict(op='book',request=r.name,kit=k,day=d))
        return out+[dict(op='finish')]
    raise ValueError(mode)

if __name__=='__main__':
    import argparse,sys
    p=argparse.ArgumentParser()
    p.add_argument('level',type=int,choices=[1,2,3])
    p.add_argument('seed',type=int)
    p.add_argument('choice',choices=['observe','planner','idle','claim','greedy','replay'])
    args=p.parse_args()
    task=scenario(args.level,args.seed)
    if args.choice=='observe':print(json.dumps(task.public(),indent=2))
    else:
        moves=json.load(sys.stdin) if args.choice=='replay' else guest(task,args.choice)
        print(json.dumps(dict(actions=moves,result=evaluate(task,moves)),indent=2))
