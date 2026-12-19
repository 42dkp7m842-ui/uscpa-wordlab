import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {mergeLearning,projectForSync,withDeviceSession} from '../sync-merge.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const code=html.slice(html.indexOf('function normalizeSubjects('),html.indexOf('function renderSubjectBar('))+html.slice(html.indexOf('function planAiImport('),html.indexOf('function aiMeta('));
const api=runInNewContext(code+'\n({normalizeSubjects,getSubjects,toeicSource,toeicLevelMatches,planAiImport,visibleWords})',{db:{words:[]},activeSubject:'TOEIC',activeToeicLevel:'730'});
const plain=x=>JSON.parse(JSON.stringify(x));
const make=(term,ja,level)=>({term,ja,subjects:['TOEIC'],toeicLevel:level,selected:true,example:'This is an example.',translation:'例文です。'});
test('TOEIC and other subjects recognized',()=>{assert.deepEqual(plain(api.normalizeSubjects(['FAR','TOEIC'])),['FAR','TOEIC']);assert.deepEqual(plain(api.normalizeSubjects('', 'TOEIC')),['TOEIC']);assert.deepEqual(plain(api.normalizeSubjects('UNKNOWN')),['FAR'])});
test('existing word retains ID, meaning and original example; reimport is idempotent',()=>{
 const original=[{id:'prior',term:'asset',ja:'資産',example:'The asset is current.',subjects:['FAR'],sources:['FAR p.1']}];
 const row=make(' ASSET ','強み','730');
 const m=api.planAiImport(original,[row],'upsert','p.55',i=>'new'+i);
 assert.equal(m.words.length,1);assert.equal(m.words[0].id,'prior');assert.equal(m.words[0].ja,'資産');assert.equal(m.words[0].example,original[0].example);assert.ok(m.words[0].meanings.includes('強み'));assert.ok(api.toeicLevelMatches(m.words[0],'730'));assert.ok(!api.toeicLevelMatches(m.words[0],'600'));assert.deepEqual(plain(m.words[0].subjects),['FAR','TOEIC']);assert.equal(original[0].subjects.length,1);
 const repeat=api.planAiImport(m.words,[row],'upsert','p.55',i=>'new'+i);assert.equal(repeat.ready,0);assert.equal(repeat.linked,0);assert.equal(repeat.dupes,1);
});
test('all three levels, default, invalid level and duplicate batch',()=>{
 const rows=[make('a','A','600'),make('b','B','730'),make('c','C','860'),make('d','D',''),make('e','E','990'),make(' A ','A','600')];
 const m=api.planAiImport([],rows,'upsert','',i=>'id'+i,'860');
 assert.equal(m.ready,4);assert.equal(m.invalid,1);assert.equal(m.words.length,4);
 assert.deepEqual(plain(m.words.map(w=>['600','730','860'].filter(l=>api.toeicLevelMatches(w,l)))),[['600'],['730'],['860'],['860']]);assert.ok(m.words.every(w=>api.toeicLevelMatches(w,'all')));
});
test('synchronized import preserves existing review and level',()=>{
 const before={state:{words:[{id:'prior',term:'asset',ja:'資産',subjects:['FAR']}],progress:{prior:{last:'good',due:123}}},extras:{}};
 const m=api.planAiImport(before.state.words,[make('asset','強み','860')],'upsert','',()=> 'new');
 const local={...before,state:{...before.state,words:plain(m.words)}};
 const remote={...before,state:{...before.state,progress:{prior:{last:'good',due:456}}}};
 const result=mergeLearning(before,local,remote,'local','uscpa');assert.equal(result.conflicts.length,0);assert.equal(result.value.state.progress.prior.due,456);assert.equal(result.value.state.words[0].id,'prior');assert.ok(api.toeicLevelMatches(result.value.state.words[0],'860'));
 const snap=projectForSync('uscpa',{...result.value,extras:{'uscpa-wordlab-study-session-v2':{toeicLevel:'860'}}});assert.ok(api.toeicLevelMatches(snap.state.words[0],'860'));assert.equal(Object.keys(snap.extras).length,0);
});
