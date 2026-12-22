import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const select=runInNewContext(html.slice(html.indexOf('function selectAllImportDetails('),html.indexOf('function diffFields('))+'\nselectAllImportDetails');
const ds=[{key:'meanings',value:'別訳'},{key:'notes',value:'補足'},{key:'examples',value:'Example.\n例文。'},{key:'sources',value:'p.10'}];
const key=d=>JSON.stringify([d.key,d.value]);
// Model a row where only the source is still selected. Unspecified choices now default to true.
const sourceOnly=()=>Object.fromEntries(ds.map(d=>[key(d),d.key==='sources']));
test('default selections are already checked',()=>{
 const rows=[{selected:true}];
 assert.equal(select(rows,{status:['linked'],diffs:[ds]}),0);
 for(const d of ds)assert.equal(rows[0].choices[key(d)],true);
});
test('select all detail differences, keep duplicate, invalid and new candidate selections',()=>{
 const rows=[{selected:true,choices:sourceOnly()},{selected:false},{selected:true},{selected:false},{selected:false}];
 const meta={status:['linked','linked','duplicate','invalid','new'],diffs:[ds,ds,[],[],[]]};
 assert.equal(select(rows,meta),7);
 assert.equal(rows[1].selected,true);
 for(const w of rows.slice(0,2))for(const d of ds)assert.equal(w.choices[key(d)],true);
 assert.equal(rows[2].choices,undefined);assert.equal(rows[3].selected,false);assert.equal(rows[4].selected,false);
 assert.equal(select(rows,meta),0);
 rows[0].choices[key(ds[1])]=false;
 assert.equal(select(rows,meta),1);
});
test('large batch selects all without resetting other fields',()=>{
 const rows=Array.from({length:501},(_,i)=>({term:'term '+i,choices:sourceOnly(),selected:true,subjects:['FAR']}));
 assert.equal(select(rows,{status:rows.map(()=> 'linked'),diffs:rows.map(()=>ds)}),1503);
 assert.equal(rows[500].choices[key(ds[3])],true);assert.deepEqual(rows[500].subjects,['FAR']);
});
