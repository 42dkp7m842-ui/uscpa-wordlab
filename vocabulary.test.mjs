import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const window = {};
const catalog = runInNewContext(read('./vocabulary/english.js') + read('./vocabulary/catalog.js') + '\nVocabularyCatalog', {window});
const empty = {words:[],phrases:[],review:{},logs:[]};

test('static English inventory has the intended split, unique IDs and source labels', () => {
  const groups = [0,0,0,0];
  for(const [term,ja,group,source] of window.englishCatalogRows) {
    assert.ok(term && ja && source);
    groups[group-1]++;
  }
  assert.deepEqual(groups,[3000,1500,1000,2000]);
  const full=catalog.hydrate(empty), rows=[...full.words,...full.phrases];
  assert.equal(new Set(rows.map(w=>w.term.toLowerCase())).size,7500);
  assert.equal(new Set(rows.map(w=>w.id)).size,7500);
  assert.equal(catalog.compact(full).words.length,0);
  assert.equal(catalog.compact(full).phrases.length,0);
});

test('legacy IDs, user edits, unknown properties, and due dates survive repeated projection', () => {
  const row={id:'old-id',term:' AGREE ',ja:'自分の訳',image:'saved-image'};
  const prior={...empty,words:[row],review:{'old-id':{due:2000000000000}}};
  const full=catalog.hydrate(prior);
  assert.equal(full.words.filter(w=>w.term.trim().toLowerCase()==='agree').length,1);
  const edited=full.words.find(w=>w.id.startsWith('els-'));
  edited.userMeaning='追記';
  const personal=catalog.compact(full);
  assert.equal(personal.words.length,2);
  const reopened=catalog.hydrate(JSON.parse(JSON.stringify(personal)));
  assert.deepEqual(reopened.words[0],row);
  assert.equal(reopened.words.find(w=>w.id===edited.id).userMeaning,'追記');
  assert.equal(reopened.review['old-id'].due,2000000000000);
  assert.equal(catalog.hydrate(reopened).words.length,reopened.words.length);
});

test('new USCPA entries are unique across legacy sets and use supported subject tags', () => {
  const html=read('./vocabulary/bank.js');
  const existing=['BASE_WORDS','SHARED_WORDS'].flatMap(key=>JSON.parse(html.match(new RegExp('const '+key+' = (.*);'))[1]));
  const additions=runInNewContext(read('./vocabulary/cpa.js'),{window:{}});
  const all=existing.concat(additions);
  assert.equal(new Set(all.map(w=>w.term.trim().toLowerCase())).size,all.length);
  assert.equal(new Set(all.map(w=>w.id)).size,all.length);
  assert.ok(additions.every(w=>w.subjects.length&&w.subjects.every(s=>['FAR','AUD','REG','TCP'].includes(s))));
});
