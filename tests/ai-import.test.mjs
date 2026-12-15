import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const parser=html.slice(html.indexOf('function parseCompleteAIJSON('),html.indexOf('function aiNormalize('));
const parse=runInNewContext(parser+'\nparseCompleteAIJSON');
const words=Array.from({length:501},(_,i)=>({term:'term '+i,ja:'訳',note:'引用 &quot;'}));
const raw=JSON.stringify({words,count:words.length});
const tick=String.fromCharCode(96).repeat(3);
test('501 words in raw or fenced JSON',()=>{assert.equal(parse(raw).length,501);assert.equal(parse(tick+'json id="x"\n'+raw+'\n'+tick).length,501);assert.equal(parse(raw)[0].note,words[0].note)});
test('reject truncated and count mismatch',()=>{assert.throws(()=>parse(raw.slice(0,-1)));assert.throws(()=>parse(JSON.stringify({words,count:502})))});
test('legacy array and CSV',()=>{assert.equal(parse(JSON.stringify(words)).length,501);assert.equal(parse('asset,資産'),null)});
test('both complete fenced blocks',()=>{assert.equal(parse(tick+'json\n'+raw+'\n'+tick+'\n'+tick+'json\n'+raw+'\n'+tick).length,1002)});

test('normalizer retains fenced CSV support',()=>{
 const code=html.slice(html.indexOf('function parseCompleteAIJSON('),html.indexOf('function aiConvert('));
 const normalize=runInNewContext(code+'\naiNormalize',{Blob,aiConvert:x=>x});
 assert.equal(normalize(tick+'csv\nasset,資産\n'+tick)[0].term,'asset');
 assert.equal(normalize(tick+'json\n'+raw+'\n'+tick).length,501);
});
