// Spoken models are the existing course cards. Use their IDs for every review.
// Each prompt has a partner, a reason to speak, and an ungraded change of scene.
import {decks} from './course-bank.js';
import {verbMeaning} from './verb-meaning.js';
import {wordMeaning} from './word-meaning.js';

const situations = `I'd love to.|0|Dinner with a friend|Want to grab dinner tonight?|You want to go. Show you're happy they asked.|“Grab dinner” means eat together. “I'd love to” is a warm yes. Add “but” if you can't go.|You'd like to go, but you have a class. Say both parts.|I'd love to, but I have class.|友人が今夜の夕食に誘ってくれました。まず行きたい気持ちを伝えます。|行きたいけれど授業があると伝えます。
I've got plans tonight.|0|Dinner with a friend|How about tonight?|You already have something to do tonight. Tell your friend.|“I've got plans” means you're busy. You don't have to say why.|This time you're busy tomorrow night.|I've got plans tomorrow night.|「今夜はどう？」と聞かれました。もう予定があると伝えます。|今度は明日の夜に予定があります。
Would Friday work for you?|0|Dinner with a friend|When can we meet?|You have time on Friday. Ask if that's a good day.|“Work” here means “be a good time.” With a friend, “How about Friday?” works too.|Ask about Sunday instead.|Would Sunday work for you?|「いつ会える？」と聞かれました。金曜日の都合を尋ねます。|日曜日の都合を聞きます。
Sorry, I missed that.|3|A noisy station|Meet me by the east exit.|It's loud. You didn't hear your friend.|“I missed that” means you didn't hear or understand what they said.|You heard the place but missed the time.|Sorry, I missed the time.|駅が騒がしくて相手の言葉を聞き取れませんでした。|場所は聞こえましたが、時間を聞き逃しました。
Could you say that again?|2|A video call|We need it by noon.|The sound cut out. Ask the speaker to repeat it.|“Could you” makes this a polite request. “That” is what you just heard.|Ask them to speak more slowly.|Could you say that a little more slowly?|通話が途切れました。今の一言をもう一度言ってもらいます。|もう少しゆっくり話してほしいと頼みます。
Sorry, which day did you say?|10|Making plans|Let's meet on Thursday at ten.|You heard ten. Ask about the day.|Ask about just the part you missed. You can keep “did you say” and change the first words.|Now you heard the day but missed the time.|Sorry, what time did you say?|会う時刻だけは聞こえました。何曜日かを尋ねます。|曜日は聞こえたので、時間だけを聞き返します。
How was the trip?|5|Back from a trip|I got back from Kyoto last night.|Your friend is back. Ask if they had a good time.|“How was” asks about an experience. The person can give a short or long answer.|Your friend just saw a movie. Ask about it.|How was the movie?|友人が京都から帰ってきました。旅の感想を尋ねます。|友人が観た映画の感想を聞きます。
What was the best part?|5|Looking at photos|We did so much in Kyoto!|Ask what your friend liked most.|The “best part” is the thing they enjoyed most. It invites a story.|Ask about the best part of their day.|What was the best part of your day?|京都でいろいろ体験した友人に、一番よかったことを聞きます。|今日は何が一番よかったか聞きます。
How did you get into it?|1|A new hobby|I go climbing every weekend.|Ask how your coworker started this hobby.|“Get into” a hobby means start to like it and do it often.|Ask the same question about cooking.|How did you get into cooking?|同僚は毎週末クライミングをします。始めたきっかけを聞きます。|料理を始めたきっかけを聞きます。
So we're meeting at ten, right?|10|Tomorrow's plans|See you tomorrow morning.|You think the time is ten. Check it.|“Right?” at the end gives the other person a chance to say yes or correct you.|You think the time is nine.|So we're meeting at nine, right?|明日の朝会うことになりました。10時で合っているか確認します。|集合時間が9時で合っているか確認します。
So you only need a copy?|13|At a desk|You can keep the original.|Check if one copy is enough.|Start with “So” to check what you think the person means.|Check if they only need the first page.|So you only need the first page?|原本は手元に残してよいと言われました。コピーだけで足りるか尋ねます。|最初のページだけでいいか確認します。
Just to check, is that per person?|4|Booking a tour|The tour is forty dollars.|Is that the price for one person? Make sure.|“Just to check” makes the question gentle. “Per person” means for each person.|At a hotel, ask if the price is for one night.|Just to check, is that per night?|ツアーは40ドルと言われました。1人あたりの金額か確認します。|ホテルで、料金が1泊分か確認します。
Can you give me a hand?|9|Heavy bags|Those bags look heavy.|You can't carry them all. Ask for help.|“Give me a hand” is a friendly way to say “help me.”|You need help with a box. Name the thing.|Can you give me a hand with this box?|荷物を運び切れないので、手伝ってもらいます。|この箱を運ぶのを手伝ってほしいと頼みます。
Could you watch my bag for a second?|9|At the station|I'll wait here.|You need to buy a ticket. Ask your friend to keep your bag safe.|“Watch” means keep an eye on it. “For a second” means for a short time.|Ask a friend to watch your suitcase.|Could you watch my suitcase for a second?|切符を買う間、待っている友人にかばんを見ていてもらいます。|スーツケースを少し見ていてほしいと友人に頼みます。
Would you mind holding this?|9|Hands full|Need some help?|Ask someone to hold what you're carrying.|After “Would you mind,” use a word like “holding” or “opening.” It's a polite request.|Ask someone to open the door.|Would you mind opening the door?|手がふさがっています。これを持ってくれるか丁寧に頼みます。|ドアを開けてほしいと頼みます。
Give me a second.|10|At the door|Ready to go?|You need a little more time.|A “second” here is a short wait. This is casual. Add “please” to soften it.|You need a few minutes. Ask for them.|Give me a few minutes, please.|出発できるか聞かれました。少しだけ待ってもらいます。|数分待ってもらえるように頼みます。
Let me check my calendar.|10|Making plans|Are you free on Monday?|You aren't sure. Look at your schedule first.|“Let me check” tells the other person what you'll do before you answer.|You need to check your email first.|Let me check my email.|月曜日が空いているかわかりません。予定表を確認すると伝えます。|先にメールを確認すると伝えます。
Can I get back to you on that?|2|A work call|Do you know the final cost?|You need time to find the answer. Ask to reply later.|“Get back to you” means contact you later with an answer.|Offer to reply this afternoon.|Can I get back to you this afternoon?|最終金額がすぐにはわかりません。後で返事をしてもよいか尋ねます。|今日の午後に返事をしてもいいか尋ねます。
I'd rather stay in.|11|A quiet evening|Want to go out tonight?|You're tired. You want to spend the evening at home.|“I'd rather” introduces the choice you like more. “Stay in” means stay at home.|You want to eat at home tonight.|I'd rather eat at home tonight.|今夜出かけようと誘われました。家で過ごしたいと伝えます。|今夜は家で食べたいと伝えます。
I prefer something a little quieter.|7|Choosing a café|Do you like this place?|The music is loud. You want a café with less noise.|“A little” makes your preference sound softer.|Ask for a place closer to the station.|I prefer something a little closer to the station.|店内の音楽が大きいので、もう少し静かな場所がよいと伝えます。|もう少し駅に近い場所がいいと伝えます。
Either one is fine with me.|15|Two drinks|Coffee or tea?|You're happy with both choices. Let your friend pick.|“Either one” means either of the two choices. “Fine with me” means you are happy to agree.|You can meet on either of two days.|Either day is fine with me.|コーヒーと紅茶のどちらがよいか聞かれました。どちらでもよいと伝えます。|候補のどちらの日でも大丈夫と伝えます。
I'm running a little late.|3|On the way|Where are you?|You won't get there on time. Tell your friend.|“Running late” means you're behind schedule. You can say how many minutes.|You expect to be ten minutes late.|I'm running about ten minutes late.|待ち合わせに少し遅れそうだと友人に連絡します。|10分くらい遅れそうだと伝えます。
My train's been delayed.|3|At the station|Is everything okay?|Your train isn't coming on time. Explain why you're late.|Here “train's” means “train has.” A delay means you have to wait longer.|This time you're waiting for a flight.|My flight's been delayed.|到着が遅れるのは電車の遅延が理由だと伝えます。|飛行機が遅れていると伝えます。
I'll be there in ten.|3|Almost there|How much longer?|You need ten more minutes. Give a quick answer.|In a chat about arrival, “in ten” usually means ten minutes from now.|You need five more minutes.|I'll be there in five.|あとどれくらいか聞かれました。10分で着くと伝えます。|あと5分で着くと伝えます。
That sounds tough.|17|A friend needs support|I worked until midnight again.|Show you know this is hard for your friend.|“Tough” means difficult. You show you care before you give advice.|Your friend had a very long day. Say it sounds tiring.|That sounds exhausting.|友人はまた深夜まで働きました。大変だった気持ちに寄り添います。|長い一日を過ごした友人に、大変だったねと声をかけます。
Do you want to talk about it?|17|A quiet chat|Today didn't go well.|Give your friend a chance to tell you what happened.|This lets your friend decide how much to share. “It” is the problem.|Your friend is busy. Offer to talk later.|Do you want to talk about it later?|うまくいかない日だったという友人に、話を聞こうかと声をかけます。|忙しそうな友人に、後で話そうかと提案します。
I'm here if you need me.|17|A friend needs space|I need some time alone.|Give them space. Let them know they can ask for help.|“I'm here” means you're ready to listen or help. You can even say it by text.|Offer to listen if they want to talk.|I'm here if you want to talk.|友人は一人になりたいそうです。必要なときには頼れると伝えます。|話したくなったら聞くよと伝えます。
Sorry, I misspoke.|14|A team meeting|Did you say Monday?|You said the wrong thing. Tell the team.|“I misspoke” means you said something you didn't mean. Give the right detail next.|Give Tuesday as the correct day.|Sorry, I misspoke. It's Tuesday.|会議で言い間違いをしたことを相手に知らせます。|正しい曜日は火曜日だと言い直します。
Sorry, I meant Thursday.|10|Picking a day|Friday, then?|You said Friday by mistake. Give the right day, Thursday.|“I meant” tells people what you wanted to say.|Fix a time instead. You meant two o'clock.|Sorry, I meant two o'clock.|金曜と言い間違えました。本当は木曜だと伝えます。|時刻を2時に訂正します。
I meant to say five, not nine.|12|Checking numbers|Did you say nine?|You said nine. The right number is five. Correct both numbers.|Say the right number first. Then use “not” before the wrong one.|You said fifty. The correct number is fifteen.|I meant to say fifteen, not fifty.|9と言ってしまいましたが正しい数字は5です。両方の数字を使って訂正します。|50と言いましたが、正しくは15です。
Are you free tonight?|0|After work|We should meet up soon.|Find out if your friend has time this evening.|“Free” here means you have no other plans. Ask this before you suggest a plan.|Ask about Saturday morning.|Are you free Saturday morning?|近いうちに会いたいという友人に、今夜空いているか聞きます。|土曜日の朝は空いているか聞きます。
Want to grab lunch?|16|At work|I'm hungry.|Invite your coworker to eat with you.|“Want to” leaves out “Do you” in a casual invitation. “Grab lunch” means get lunch together.|Invite a friend for coffee.|Want to grab a coffee?|お腹がすいたという同僚を昼食に誘います。|友人をコーヒーに誘います。
How about a movie?|23|A free evening|What should we do tonight?|Suggest going to see a film.|“How about” is a short way to suggest a plan. Add a thing or an action ending in “-ing.”|Suggest taking a walk.|How about going for a walk?|今夜何をするか聞かれました。映画を提案します。|散歩に行くことを提案します。
I see your point, but I have a concern.|14|A team discussion|Let's finish this today.|You understand the idea. There is one problem. Say both.|“I see your point” shows you understand their idea. It leaves room to disagree.|Say you need more time.|I see your point, but we need more time.|今日中に終える案には理解を示しつつ、気になる点があると伝えます。|相手の意見に理解を示しつつ、もう少し時間が必要だと伝えます。
What if we took the train?|3|Choosing a route|Let's get a taxi.|Suggest the train as another choice.|“What if we” is a gentle way to offer an idea. “Took” here is about a possible plan.|Suggest walking instead.|What if we walked instead?|タクシーで行く案に対し、電車を使うのはどうかと提案します。|代わりに歩いて行くのはどうかと提案します。
Could we do it online instead?|2|Planning a meeting|Let's meet at the office.|Ask if you can meet on a video call.|“Instead” means you want to replace the first plan with another one.|Suggest meeting tomorrow instead.|Could we meet tomorrow instead?|対面の打ち合わせをオンラインに変更できるか聞きます。|代わりに明日会えないか聞きます。
What do you mean by that?|1|An unfamiliar phrase|Let's play it by ear.|You don't know this phrase. Ask what it means.|“That” refers to what they just said. Use a curious, gentle voice. “Play it by ear” means decide as you go.|Ask about the word “flexible.”|What do you mean by “flexible”?|知らない表現を聞きました。どんな意味で使ったのか尋ねます。|相手が使った flexible の意味を聞きます。
Could you put that another way?|13|A difficult explanation|It's a timing issue.|You still don't understand. Ask them to use different words.|“Put” here means say or explain. “Another way” means with different words.|Ask for simpler words.|Could you put that in simpler words?|説明がまだわからないので、別の言い方で説明してもらいます。|もっと簡単な言い方で説明してほしいと頼みます。
Can you give me an example?|12|Learning at work|We have to check for errors.|Ask your coworker to show you one kind of mistake.|An “example” is one real or possible case that helps you understand an idea.|Ask for one more example.|Can you give me another example?|ミスをチェックするよう言われました。具体例を一つ尋ねます。|もう一つ例を挙げてもらいます。
I really appreciate it.|19|A ride home|I can drive you home.|Your friend is helping you. Thank them warmly.|“I really appreciate it” is a warm way to say thanks. “It” means what the person did or offered.|Thank a coworker for their help.|I really appreciate your help.|家まで送ると言ってくれた友人に、感謝を伝えます。|同僚が手伝ってくれたことに感謝します。
You saved me a lot of time.|13|Sharing work|I fixed the file for you.|Thanks to your coworker, you can finish early. Tell them.|“Saved me time” means I needed less time because you helped.|Tell them they saved you an hour.|You saved me an hour.|同僚がファイルを直してくれたので、時間を大幅に節約できたと伝えます。|おかげで1時間節約できたと伝えます。
Thanks for walking me through it.|12|Learning a new task|Does that make sense now?|They explained each step. Thank them.|To “walk someone through” a task is to show them each step.|Thank them for showing you the report step by step.|Thanks for walking me through the report.|一つずつ説明してくれた相手にお礼を言います。|報告書を順に説明してくれたことに感謝します。
It was nice talking to you.|6|After a good chat|I have to go soon.|Let the person know you enjoyed the conversation.|This is a friendly way to finish a chat. Say it before you say goodbye.|You've just met for the first time. Say you enjoyed meeting them.|It was nice meeting you.|そろそろ行くという相手に、話せてよかったと伝えます。|初めて会った相手に、お会いできてよかったと伝えます。
I'd better get going.|0|Time to leave|Do you have time for one more?|You have a train to catch. Say it's time to leave.|“I'd better” means “I should.” “Get going” here means leave.|You have a call. Say you need to get back to work.|I'd better get back to work.|もう少し時間があるか聞かれました。電車に乗るのでそろそろ行くと伝えます。|電話の予定があり、そろそろ仕事に戻ると伝えます。
Let's keep in touch.|6|Saying goodbye|I'm moving next week.|You want to stay in contact after the move.|“Keep in touch” means continue to call, text, or write to each other.|Suggest staying in touch by email.|Let's keep in touch by email.|来週引っ越す友人に、今後も連絡を取り合おうと伝えます。|メールで連絡を取り合おうと提案します。
I'd go with the cheaper one.|12|Two options|Which one would you choose?|You like the option that costs less. Say which one you'd choose.|“Go with” here means choose. “I'd” is short for “I would.”|Choose the faster one.|I'd go with the faster one.|二つの案のうち費用の安い方を選ぶと伝えます。|速い方を選びます。
It's closer to home.|7|Choosing a café|Why do you like this place?|The café is near your house. Compare it with the other one.|“Closer to” means the distance is shorter. Add a place after “to.”|Compare the distance to the office.|It's closer to the office.|その店がよい理由を聞かれました。もう一方より家に近いと伝えます。|会社までの距離を比べます。
It's mostly because of the timing.|14|A decision at work|Why doesn't this plan work for you?|The main problem is when it happens. Explain that.|“Mostly” means this is the biggest reason. “Because of” comes before a thing or a situation.|This time the main reason is the cost.|It's mostly because of the cost.|計画が合わない主な理由は時期だと説明します。|主な理由は費用だと説明します。
Have you had a chance to look at this?|13|Checking a draft|You wanted to ask me something?|You sent a draft last week. Ask gently if they read it.|“Have you had a chance” asks if they had time. It gives them room to say they're still busy.|Ask if they had time to check the figures.|Have you had a chance to check the figures?|先週の下書きに目を通す時間があったか、やわらかく聞きます。|数字を確認する時間があったか尋ねます。
Just checking in about the report.|2|A quick call|Hi, what can I do for you?|Ask how the report is coming along.|“Checking in” means asking how things are going. This short opening sounds friendly.|Ask about an invoice instead.|Just checking in about the invoice.|報告書の進み具合を聞くために電話したと伝えます。|請求書の件でその後の状況を確認します。
Is there anything holding this up?|14|A slow project|We're still working on it.|Find out if a problem is slowing things down.|“Hold something up” means make it late. Ask about the problem so you can offer help.|Ask what's slowing down the order.|Is there anything holding up the order?|作業を遅らせている原因があるか尋ねます。|注文の処理が遅れている原因を尋ねます。
Want me to take a look?|13|At a coworker's desk|I can't find the mistake.|Offer to check their work.|“Want me to” is a casual offer to help. “Take a look” means look at something briefly.|Offer to check their email.|Want me to take a look at your email?|ミスが見つからず困っている同僚に、見てみようかと提案します。|相手のメールを確認しようかと申し出ます。
Can I carry that for you?|9|Heavy luggage|This bag is so heavy.|Offer to carry the bag.|“For you” tells them you want to help. A question lets them choose.|Offer to open the door.|Can I open the door for you?|かばんが重いと言う相手に、持ちましょうかと申し出ます。|ドアを開けましょうかと申し出ます。
I can show you the way.|22|In the lobby|Where's the meeting room?|Offer to go there with your visitor.|“Show you the way” means help you get there, often by walking with you.|Offer to show them where the elevator is.|I can show you where the elevator is.|会議室を探している人に、そこまで案内できると伝えます。|エレベーターの場所を案内しようかと申し出ます。`;

const ids = new Map(decks.phrase.map(row=>[row.model,row.id]));
export const situationsById = new Map(situations.split('\n').map(row=>{
  const [model,shot,place,cue,goal,note,change,example,ja,changeJa]=row.split('|');
  return [ids.get(model),{shot:Number(shot),place,cue,goal,note,change,example,ja,changeJa}];
}));

// A word can be practiced in many different sentences. Match the sentence before showing a meaning.
const meaningByLine = new Map([...wordMeaning,...verbMeaning]);
for (const {id,model} of decks.phrase) {
  const intro=situationsById.get(id);
  if(intro&&!meaningByLine.has(model))meaningByLine.set(model,intro.note);
}
export const meaningOf = card=>meaningByLine.get(card.model);

// Auto starts with a little more context. Explicit bilingual support stays opt-in.
export const showEasy = (mode,record) => mode==='ja'||(mode!=='en'&&!(record?.streak>=2));
export const showJapanese = mode => mode==='ja';

export const speakingPrompts=[
 'A new coworker asks what you do. Tell them about your work with invoices.',
 'Your team wants to start. Tell them if the meeting room is ready.',
 'You need a file from a coworker. Ask them to send it.',
 'A client asks about a payment. Say it came in yesterday.',
 'Someone asks about the team. Tell them what the team is doing with the numbers now.',
 'Tell a coworker about your plan to visit a client next week.',
 'A customer wants a faster delivery. Compare the train with another option.',
 'You called about a date. Tell the other person why you called.',
 'A client is waiting for an invoice. Say you sent it earlier.',
 'When do you check orders? Explain what happens before you ship them.',
 'One invoice has a mistake. Tell your coworker which one arrived today.',
 'The total may change. Explain what you will do to the report if it does.',
 'Sales went up but margins went down. Tell the team about both changes.',
 'You need to check if the balance includes tax. Ask politely.',
 'Someone entered amounts after closing. Explain why they need approval.',
 'You need a larger sample. Explain what you would do with more time.'
];

// Short paraphrases explain the other speaker's words without supplying the answer.
export const cueHelp = {
 rain:['“Grab dinner” means have dinner together. It sounds casual.','“Got time?” means “Do you have time?” A quick coffee is a short break.','Your client wants to speak with you before lunch tomorrow.'],
 repeat:['An exit is the way out. You only need to ask about the part you missed.','“By Thursday” means Thursday at the latest.','The person at the desk just told you your room number.'],
 curious:['“Got back” means came home after a trip.','Your coworker is learning to cook. The classes are new for them.','“A few months ago” means the person is still fairly new here.'],
 check:['“In five” means in five minutes. “Grab a table” means find a place to sit.','A breakdown shows the smaller numbers. “Skip” means leave it out.','“Checked through” means the airline sends the bag to the last stop.'],
 help:['“Need a hand?” means “Do you want some help?”','Your teammate has a few minutes to help after lunch.','The person at the desk is asking what you need.'],
 time:['“Free” means you have time to do something.','“Latest” means newest. The person wants the newest file.','A quarter is three months. Your coworker is asking about a past cost.'],
 preference:['“Stay in” means spend the evening at home.','The person wants to know if you would like a table outside.','“In person” means in the same place, face to face.'],
 delay:['“Almost here” means very close to the place you agreed to meet.','“How’s it coming along?” asks how much of the work is done.','“Shipped” means the order has left the store.'],
 sympathy:['“Barely slept” means got very little sleep.','A deadline is the time when work must be done.','“Cancel” means the trip is no longer happening.'],
 repair:['“Right?” means the person is checking what they heard.','Your friend thinks the two of you agreed on Friday.','The person is checking a number. Listen to the last part of the number.'],
 invite:['They have nothing planned this evening.','“I’m starving” is a casual way to say “I’m very hungry.”','A half-hour break gives you thirty free minutes.'],
 pushback:['A cab is a taxi. Your friend wants to take one.','Your teammate thinks the report is ready to send.','“The whole team” means everyone on the team.'],
 explain:['This is a phrase about making plans. Find out what the person means.','“Cutoff” is a term your coworker uses at work. Ask them about it.','“Extras” are things you get in addition to the room.'],
 thanks:['“Hop in!” means “Get in the car!” It sounds friendly.','The formulas in the file were wrong. Your coworker made them work.','“Make sense” means be clear and easy to understand.'],
 end:['Your friend is happy you got to spend time together.','They are enjoying the chat and could keep talking.','“That covers everything” means you have talked about all the important points.'],
 reason:['“Which place” asks you to choose somewhere to eat.','Expenses are things you spend money on. This month the cost went up.','“Recommend” means say which choice you think is best.'],
 followup:['“What’s up?” is a casual way to ask what you want to talk about.','The person is ready to help. Tell them what you need.','“Wrap up” here means finish the meeting.'],
 offer:['There is a lot of work left. Your friend is busy.','Everyone will see your teammate’s screen during the meeting.','The visitor wants to find the room where people meet.']
};

export const tasks = {
 phrase:'Say one short line that fits.',
 verb:'Find the missing verb. Say the whole sentence.',
 word:'Fill the gap. Say the whole sentence.',
 frame:'How would you start? Say the whole sentence.',
 pv:'Use a verb and the words that go with it.',
 pair:'Fill the gap with words that go together.',
 sound:'Listen. Copy the rhythm, then try it on your own.',
 reply:'Answer in one short line.',
 life:'Use the detail above in your reply.',
 work:'Give a polite reply. Use the detail above.'
};
export const deckNames = {
 phrase:'Everyday phrases',verb:'Useful verbs',word:'Everyday words',frame:'Sentence starters',
 pv:'Phrasal verbs',pair:'Word pairs',sound:'Connected speech',reply:'Quick replies',life:'Everyday life',work:'At work'
};

const replyHelp = new Map([
  ["I finally got the job!","A friend has good news. Show how you feel or ask about the job."],
  ["The train stopped again.","Your friend is stuck. Ask what happened or how they will get home."],
  ["I didn't pass this time.","Someone got bad news. Be kind or ask how they feel."],
  ["I'm sorry I'm late.","Your friend is late. Tell them how you feel or what to do now."],
  ["Can you help me move this?","Someone needs help. Say if you can help, or ask what to do."],
  ["Thanks for helping me out.","They are thanking you. Let them know how you feel."],
  ["I don't think that's right.","They disagree. You can ask why or check the facts together."],
  ["I think we should wait.","They want to wait. Tell them what you think or ask how long."],
  ["I like the other one better.","There are two choices. Ask about their choice or share yours."],
  ["I've never been to Japan.","They have never visited Japan. You can ask what they would like to see."],
  ["I just moved here.","Someone is new here. Ask about the move or make them feel welcome."],
  ["I used to live in Canada.","They lived in Canada before. Ask about that time."],
  ["We met in college.","They met as students. Ask about their story."],
  ["It took me three hours.","Something took a long time. React or ask for a detail."],
  ["I lost my keys.","They can’t find their keys. Ask a question or offer help."],
  ["I could use a coffee.","“I could use a coffee” means “I’d like a coffee.”"],
  ["Are you ready to order?","The server wants to know if you have chosen your food."],
  ["Do you need a bag?","A shop assistant is asking if you want a bag."],
  ["Can I sit here?","Someone wants to use the seat. Say if it’s free."],
  ["Is anyone else coming?","They are asking if more people will join you."],
  ["Can you hear me?","You are on a call. Tell them how the sound is."],
  ["Am I interrupting?","They want to know if you have time to talk."],
  ["Can I ask you something?","They want to ask a question. Let them know if now is a good time."],
  ["Can we talk later?","They want to talk at another time. Make a plan."],
  ["Shall we get going?","“Get going” means leave. Are you ready?"],
  ["Do you want to come with us?","You have an invitation. You can say yes, say no, or ask for details."],
  ["Do you want the window seat?","You can sit by the window. Say which seat you want."],
  ["Is nine too early?","They want to meet at nine. Tell them if the time is good."],
  ["Did you get my email?","They sent you an email. Tell them if you have it."],
  ["Can you do it by Friday?","“By Friday” means on Friday or earlier. Can you finish in time?"],
  ["Does that make sense?","They want to know if you understand. Ask for help if you need it."],
  ["We're almost done.","There’s only a little work left. React or ask what to do next."],
  ["Did you know about this?","Someone has news. Say if you knew about it."],
  ["I need to tell you something.","They have something to share. Give them a chance to speak."],
  ["And then the lights went out.","It suddenly got dark. Show interest or ask what happened next."],
  ["I haven't slept much lately.","They haven’t had much sleep. Listen and show you care."],
  ["I've got an exam tomorrow.","They have a test soon. Encourage them or ask about the test."],
  ["I'm heading home now.","They are leaving to go home. Say goodbye or make a plan."],
  ["Sorry, I have to run.","“I have to run” means “I need to leave now.”"],
  ["That was fun!","They enjoyed your time together. Share how you feel or suggest doing it again."]
]);
export function easyPrompt(card) {
  const starter=situationsById.get(card.id);
  if(starter)return starter.goal;
  if(card.kind==='reply')return replyHelp.get(card.cue)||'How would you reply?';
  if(card.kind==='life'||card.kind==='work')return card.context;
  if(card.kind==='sound')return 'Listen for one small change in the sound.';
  if(card.kind==='word'&&card.context?.toLowerCase().split(/[^a-z]+/).includes(card.label.toLowerCase()))return 'Which word fits here?';
  return card.context||'What would you say?';
}
export function usage(card) {
  const starter=situationsById.get(card.id);
  if(starter)return starter.note;
  const meaning=meaningOf(card);
  if(meaning&&card.kind!=='sound')return meaning;
  switch(card.kind){
   case 'verb':return 'Listen for “'+card.focus+'” in the full phrase. The idea here is “'+card.context.toLowerCase()+'.”';
   case 'frame':return 'Start with “'+card.focus+'”. Add your own ending.';
   case 'pv':case 'pair':return 'Keep “'+card.focus+'” together. Try it in a sentence about your day.';
   case 'word':return 'Listen for “'+card.focus+'”. Say the words around it together.';
   case 'sound':return card.tip;
   case 'reply':return replyHelp.get(card.cue)||'How would you reply?';
   case 'life':case 'work':return 'Try the same reply with a different detail in place of “'+card.detail+'”.';
   default:return 'Say it again. Imagine the person you are talking to.';
  }
}
