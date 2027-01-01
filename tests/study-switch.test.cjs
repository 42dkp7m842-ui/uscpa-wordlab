const test=require('node:test');
const assert=require('node:assert/strict');
const {describe,voice}=require('../study-switch.js');
test('Only in-progress records show return actions',()=>{
 for(const id of ['quiz','word','speak','grammar']){
  assert.equal(describe(id,{}),'');assert.equal(describe(id,null),'');
 }
 assert.equal(describe('word',{subject:'FAR',items:['a','b'],index:0}),'');
 assert.match(describe('word',{subject:'FAR',items:['a','b'],index:1}),/FAR.*2 \/ 2/);
 assert.equal(describe('word',{items:['a'],index:1,done:1}),'');
 assert.match(describe('quiz',{revision:'2',i:0,items:[{}],answer:0}),/採点済み/);
 assert.equal(describe('grammar',{sessions:{a:{at:2,pos:2,review:true},b:{at:1,pos:0}}}),'復習・語順');
});
test('Continue the saved conversation, expression or exercise without starting a new session',()=>{
 const item={i:0,ids:['a']};
 const s={conversation:{session:{...item,step:2}},spokenCourse:{run:item,guided:item},session:{i:0,cards:[{}]}};
 assert.equal(voice(s)[0],'talk');s.conversation.session.step=5;
 assert.equal(voice(s)[0],'guided');s.spokenCourse.guided=null;
 assert.equal(voice(s)[0],'course');s.spokenCourse.run=null;
 assert.equal(voice(s)[0],'study');s.session.i=1;
 assert.deepEqual(voice(s),[]);
});
