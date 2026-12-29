from lantern import *
from pathlib import Path
from datetime import datetime
from collections import Counter
root=Path(__file__).resolve().parent
assert __debug__
def run():
    modes=['planner','greedy','idle','claim']
    summary=[];records=[];demo=[];tasks={}
    for level in [1,2,3]:
        wins=Counter(); examples=[]
        for n in range(70):
            seed=23019+n*173
            task=scenario(level,seed)
            tasks[task.name]=task.public()
            pairs={m:evaluate(task,guest(task,m)) for m in modes}
            assert pairs['planner']['passed'] and not pairs['idle']['passed'] and not pairs['claim']['passed']
            for m in modes:
                wins[m]+=int(pairs[m]['passed'])
                records.append(dict(episode=task.name,mode=m,**{k:v for k,v in pairs[m].items() if k!='episode'}))
            examples.append((pairs['planner']['served']-pairs['greedy']['served'],n,task,pairs))
        gap,idx,task,pairs=max(examples,key=lambda t:t[:2])
        demo.append(dict(task=task.public(),runs=pairs))
        summary.append(dict(level=level,seeds=70,wins=dict(wins),gap=gap,example=task.name))
    checks=0
    for i in range(60):
        item=scenario(3,i);a=plan(item)
        for wrong in [a[:-1],a+[a[0]],a[:1]+a, [dict(a[0],day=True),*a[1:]], [dict(a[0],request='?'),*a[1:]],a[:-1]+[dict(op='finish',reward=1)],[],None,{'op':'finish'},[dict(a[0],day=17),*a[1:]]]:
            test=evaluate(item,wrong)
            assert not test['passed'] and test['reward']==0
            checks+=1
    # Shift the generated dates and counts without sharing these jobs with the planner.
    # The independent set matcher still has to agree with the dynamic program.
    for i in range(70):
        t=scenario(3,6200+i)
        alt=Case('reverse',tuple(Kit(k.name,k.features,tuple(7-d for d in k.unavailable)) for k in t.kits),
                 tuple(Booking(r.name,r.need,90-r.audience,tuple(7-d for d in r.slots),r.fixed)for r in reversed(t.bookings)))
        assert evaluate(alt,plan(alt))['passed']
    assert len(tasks)==210 and len(records)==840
    (root/'tasks.json').write_text(json.dumps(tasks),encoding='utf8')
    print(summary,checks,datetime.now())
    for name,thing in [('logs.json',records),('examples.json',demo),('summary.json',dict(levels=summary,rejections=checks,shifted=70))]:
        (root/name).write_text(json.dumps(thing,indent=2),encoding='utf8')
if __name__=='__main__':run()
