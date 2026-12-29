// Agent Learning Kit 0.4.1. Only the local deterministic evaluator is imported.
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
globalThis.fetch = async()=>{throw new Error('offline evaluation only')}
const {LocalEvaluator}=await import('./local-eval/vendor/agent-learning-kit/dist/esm/local/evaluator.js')
const evaluator=new LocalEvaluator()
const load=n=>JSON.parse(readFileSync(new URL(n, import.meta.url),'utf8'))
const logs=load('./logs.json'), scenarios=load('./tasks.json')
const totals={},out=[]
for(const r of logs){
 const task=scenarios[r.episode]
 const delivered=new Set(r.log.map(a=>a.request))
 const actual=task.requests.filter(x=>delivered.has(x.name)).reduce((n,x)=>n+x.audience,0)
 const slots=r.log.map(x=>'[booking='+x.request+'] '+x.kit+' @ '+x.day)
 // Match a canonical dispatch note, never the agent's proposed score.
 const output=[...slots,'[seats='+actual+']'].join('\n')
 const requirements=task.requests.filter(i=>i.fixed).map(x=>'[booking='+x.name+']')
 requirements.push('[seats='+r.target+']')
 const checks=requirements.map(keyword=>Number(evaluator.evaluate('contains',[{response:output}],{keyword}).results.eval_results[0].output))
 const ok=checks.every(x=>x===1)
 const m=totals[r.mode]??={runs:0,checks:0,positive:0,covered:0}
 m.runs++;m.checks+=checks.length;m.positive+=checks.reduce((a,b)=>a+b,0);m.covered+=Number(ok)
 assert.equal(ok,r.passed)
 out.push({episode:r.episode,mode:r.mode,requirements,checks})
}
assert.equal(logs.length,840)
console.log(JSON.stringify({kit:load('./local-eval/registry.json').version,metric:'contains',totals,out}))
