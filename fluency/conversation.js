// Local dialogue fallback. Match only clear signals. Generic replies avoid
// inventing that the user agreed to a plan, sent something, or met a deadline.
export const presets=[
 ['Late train','Friend · Station','Your train has stopped. You expect to arrive ten minutes late.','Hey, are you almost here?',3,
  'Sorry, my train’s stuck. I’ll be about ten minutes late.',
  'Should I go in and get us a table?','How will I know when you get here?'],
 ['Study plans','Friend · After work','You need to study tonight. Suggest another time to meet.','Want to get dinner after work?',0,
  'I’d love to, but I have to study tonight. How about Friday?',
  'Is there another day that would work for you?','What time should we aim for?'],
 ['Missing invoice','Client · Video call','You are checking a payment. Ask for a missing invoice and explain why.','What else do you need from us?',2,
  'Could you send us the invoice? We need to check the amount against the payment.',
  'Which document should I look for?','When do you need it by?'],
 ['Deadline change','Team lead · Office','You found a difference in the totals. Ask for more time and offer an update.','Can you finish the review before lunch?',12,
  'There’s a difference in the totals. Could I send you an update at two?',
  'What’s holding it up?','What could you share with me in the meantime?'],
 ['Coffee order','Barista · Coffee shop','You ordered an iced drink. Politely fix the misunderstanding.','One hot latte, right?',15,
  'Sorry, I meant an iced latte. Could I get that to go?',
  'What size would you like?','Would you like anything else?'],
 ['New teammate','Coworker · Lunch','It’s your first lunch together. Find out more about a new colleague.','I just moved here last month.',16,
  'Oh, welcome! How do you like it so far?',
  'I’m still getting to know the area. What do you like about it?','What’s one place I should visit?']
].map(([title,place,context,line,shot,model,q1,q2],i)=>({id:'base-'+i,title,place,context,line,shot,model,q1,q2}));
export function cleanScene(raw){
  const text=(k,n)=>typeof raw?.[k]==='string'?raw[k].trim().slice(0,n):'';
  const title=text('title',50),place=text('place',80),context=text('context',280),line=text('line',200);
  if(!title||!place||!context||!line)throw Error('場面名・相手・状況・相手の一言を入力してください。');
  return {title,place,context,line,shot:Number.isInteger(raw.shot)&&raw.shot>=0&&raw.shot<24?raw.shot:0,
    model:text('model',280),q1:text('q1',200),q2:text('q2',200)};
}
export function nextLine(scene,replies,previous){
  const clean=replies.at(-1).toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
  const n=replies.length,options=[];
  const add=(match,line)=>{if(match)options.push(line)};
  const match=re=>re.test(clean);
  // Keep “tonight” out of the proposal in “I can’t tonight. How about Friday?”
  const proposal=clean.split(/\b(?:how about|what about|could we|can we|would|but i can|i'm free)\s+/).at(-1);
  const when=proposal.match(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|tonight|this afternoon)\b/)?.[0];
  const time=proposal.match(/(?:^|\b(?:at|by|around|before|after) )((?:1[0-2]|[1-9])(?::[0-5]\d)?(?: ?[ap]\.?m\.?)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|noon)(?![a-z0-9:]| (?:minutes?|mins?|hours?|days?|more|of)\b)/)?.[1];
  const work=match(/\b(invoice|bill|invoices|receipts?|report|documents?|draft|breakdown|figures?|file|statement|contract|copy)\b/);
  const delay=match(/\b(late|stuck|delayed|delay|stopped|running behind)\b/);
  const uncertain=match(/\b(not sure|double.check|let me check|need to check|i don't know)\b/);
  const negative=/\b(can't|cannot|couldn't|won't|not available|doesn't work|busy|not free)\b/.test(proposal);
  const offer=match(/\b(?:i|we)(?:'ll| will| can| could| should) (?:send|share|provide|email|get)\b|\b(?:can|could) (?:i|we) (?:send|share|provide|email)\b/);
  const request=work&&!offer&&match(/\b(send|share|provide|get|email|need)\b/);
  add(match(/\b(say that again|repeat that|come again|pardon|didn't catch|say it again)\b/), 'Of course. '+previous.at(-1));
  add(negative&&!delay,'No problem. What would work better for you?');
  add(request&&!time&&!when,'Of course. When do you need it by?');
  add(request,'What’s the best way to share it?');
  add(offer&&(work||match(/\bupdate\b/)),'Thanks. Could you copy the rest of the team?');
  add(scene.id==='base-2'&&n===2&&(time||when),'I’ll look for it now. Would a PDF work?');
  add(uncertain,'Sure. When do you think you’ll know?');
  add(work,'Which part should we check first?');
  add(delay&&match(/\b(minutes?|mins?|hour|hours)\b/),'Thanks for letting me know. Should I go ahead without you?');
  add(delay,'How much longer do you think it’ll take?');
  const size=match(/\b(small|medium|large)\b/),drink=match(/\b(iced|hot|latte|espresso|oat milk|decaf)\b/);
  add(drink&&!size,'Got it. What size would you like?');
  add(size&&(scene.shot===15||drink),replies.some(x=>/\b(to go|for here|take away)\b/i.test(x))?'Would you like anything else?':'Is that for here or to go?');
  add(match(/\b(how do you like|how is|how.s|like it|what do you think of)\b/)&&scene.shot===16,'I love it so far. Have you lived here long?');
  add(scene.id==='base-1'&&time&&!negative,'That works. Where should we meet?');
  add(when&&!!time&&!negative,'Could you send me a quick reminder beforehand?');
  if(when&&!negative){
    const day=when.endsWith('day')&&when!=='today'?when[0].toUpperCase()+when.slice(1):when;
    add(true,'What time were you thinking for '+day+'?');
  }
  add(time&&!negative,'Just to check, did you say '+time+'?');
  add(match(/\b(study|class|exam|test)\b/),'Good luck! When’s your exam?');
  add(match(/\b(train|bus|station|taxi)\b/),'Where would be easiest for us to meet?');
  add(match(/\b(what time|when should|when do you)\b/),'Would two this afternoon work for you?');
  add(match(/\b(why|what do you mean)\b/),'I’m trying to plan ahead. What would you suggest?');
  add(match(/\b(thanks|thank you|appreciate)\b/),'You’re welcome. Is there anything else I can help with?');
  options.push(n===1?scene.q1:scene.q2,
    n===1?'Could you tell me a little more?':'What would you suggest we do next?',
    'Is there anything else I should know?','Could you give me an example?');
  return options.find(x=>x&&!previous.includes(x))||'What else comes to mind?';
}
// The examples are suggestions for this relationship, never a score. The
// final reply in a real exchange can be just a word or two.
export function coachTip(lines,scene){
  const text=lines.join(' ').toLowerCase();
  if(/\bi am agree\b/.test(text))return 'Try “I agree.” The verb “agree” works on its own.';
  if(/\b(can|could|would) you to\b/.test(text))return 'After “could you,” use the verb directly. Try “Could you send it?”';
  if(/\bdiscuss about\b/.test(text))return 'Try “Can we discuss it?” You can also say “Can we talk about it?”';
  if(/\bexplain me\b/.test(text))return 'Try “Could you explain that to me?” Put the idea after “explain.”';
  if(/\bhow about to\b/.test(text))return 'After “How about,” try a day or an -ing form. “How about Friday?” or “How about meeting at seven?”';
  if(/\bplease (send|give|show|tell)\b|^(send|give|show) me\b/.test(text)&&scene?.id==='base-2')return 'Try “Could you send over the invoice by Friday?” This keeps the request polite and the deadline clear.';
  if(/\bplease (send|give|show|tell)\b|^(send|give|show) me\b/.test(text))return 'For a softer request, try “Could you …?” Add a time if it matters.';
  if(/\bi want (you to|a |an )/.test(text))return 'For a polite request, try “Could I get …?” or “Could you …?”';
  switch(scene?.id){
    case 'base-0':return /\b(minutes?|mins?)\b/.test(text)?
      'Give your friend a choice. “Go ahead and grab a table. I’ll text you when I get there.”':
      'Give a rough time. “I’m running about ten minutes late” tells your friend how long to wait.';
    case 'base-1':return /\b(love to|sounds (?:great|good)|thanks for asking)\b/.test(text)?
      'Keep the invitation open. “Does Friday work for you?” gives your friend a chance to suggest another day.':
      'Try “I’d love to, but I’ve got to study.” Starting with “I’d love to” tells your friend you still want to meet.';
    case 'base-2':return /\b(check|match|compare|confirm)\b/.test(text)?
      'Make the next step easy. “A PDF would be great, thanks” works when the client offers to email a copy.':
      'Give a short reason. “We need to match it to the payment” helps the client see why you need the invoice.';
    case 'base-3':return 'Separate the update from the deadline. “I can give you an update at two” leaves room to finish the review later.';
    case 'base-4':return 'Try “Sorry, I meant iced.” The barista already knows the drink. A little stress on “iced” makes the change clear.';
    case 'base-5':return 'Pick up one detail. “Oh, you just moved here! How do you like it so far?” shows you were listening.';
  }
  if(lines.every(x=>x.trim().split(/\s+/).length<4))return 'Try adding one useful detail to a short answer. A time, place or reason can help.';
  if(!text.includes('?'))return 'Try ending one turn with a short question to involve the other person.';
  return 'Say the same thing to a different person. Which words would you keep or change?';
}
