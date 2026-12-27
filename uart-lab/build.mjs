import { spawn, execFileSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { once } from 'node:events';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, existsSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const work = mkdtempSync(join(here, '../trial-'));
const out = join(work, 'release');
const box = join(work, 'box.json');
const config = join(work, 'mcp.json');
const audit = join(work, 'audit');
const pack = join(out,'skills.v5');

for (const d of [out, audit, join(work,'empty')]) mkdirSync(d);
const env = { HOME:work, USERPROFILE:work, PATH:process.env.PATH, TEMP:work, TMP:work };
for (const key of ['SystemRoot','windir','ComSpec']) if(process.env[key]) env[key]=process.env[key];
const opt = {cwd:work, env, windowsHide:true};
function bin(tool) {
  for(const d of [here,dirname(here)]) {
    const root=join(d,'node_modules','@knolo',tool);
    if(existsSync(join(root,'package.json'))) {
      const meta=JSON.parse(readFileSync(join(root,'package.json')));
      const file=typeof meta.bin==='string'?meta.bin:Object.values(meta.bin)[0];
      return resolve(root,file);
    }
  }
  throw Error('Install @knolo/'+tool);
}
const run=(tool,...args)=>execFileSync(process.execPath,[bin(tool),...args],{...opt,encoding:'utf8',timeout:60000}).trim();
console.log(work);
run('box','init','--config',box,'--skills',join(here,'skills'),'--managed-skills',join(work,'empty'),'--agent','publisher');
console.log(run('box','build','--config',box));
const root=join(work,'.knolo','box');
for (const f of ['skills.v5','policy.json']) copyFileSync(join(root,f),join(out,f));
const sha=createHash('sha256').update(readFileSync(pack)).digest('hex');
run('cli','verify',pack);
run('cli','mount','add','sha256:'+sha,'--path',pack,'--policy',join(out,'policy.json'),'--config',config,'--id','skills','--agent','receiver','--audit-dir',audit);
const child=spawn(process.execPath,[bin('mcp'),'--config',config],{...opt,stdio:['pipe','pipe','inherit']});
const lines=createInterface({input:child.stdout});
const send=msg=>child.stdin.write(JSON.stringify({jsonrpc:'2.0',...msg})+'\n');
async function call(id,method,params){
  const pending=once(lines,'line',{signal:AbortSignal.timeout(30000)});
  send({id,method,params});
  const reply=JSON.parse((await pending)[0]);
  assert.equal(reply.id,id);
  if (reply.error||reply.result.isError) throw Error(JSON.stringify(reply));
  return reply.result;
}
const receipts = [];
try {
  await call(1,'initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'uart-lab',version:'1.0.0'}});
  send({method:'notifications/initialized'});
  for (const [i,query] of ['framing witness','sampling margin','bench checklist'].entries()){
    const {structuredContent:s}=await call(2+i,'tools/call',{name:'knolo_search',arguments:{query,imageIds:['skills']}});
    const hit=s.hits[0];
    console.log(query,hit?.excerpt?.slice(0,100));
    assert.ok(hit?.excerpt?.toLowerCase().includes(query));
    receipts.push(s.receipts[0].receiptId);
  }
} finally { child.stdin.end(); child.kill(); }
for (const [index, receipt] of receipts.entries()) {
  const dir = index === 0 ? out : join(out, ['','sampling','bench'][index]);
  if(index) mkdirSync(dir);
  const bundle=join(dir,'query.json');
  run('cli','receipt','export',receipt,'--config',config,'--redact','--out',bundle);
  for (const verb of ['verify', 'cite']) {
    const raw = run('cli', 'receipt', verb, bundle, '--pack', pack);
    const result = JSON.parse(raw);
    if (verb === 'verify') {
      assert.equal(result.ok, true);
      assert.equal(result.redactedCaller, true);
      assert.equal(result.byteSha256, sha);
      assert.equal(result.receiptId, receipt);
    } else {
      assert.equal(result.pack.byteSha256, sha);
    }
    writeFileSync(join(dir, verb + '.json'), raw + '\n');
    console.log(raw);
  }
}
console.log('Release:', out);
