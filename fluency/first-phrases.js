// Reuse the real course card and its review date. Each short Japanese prompt
// describes one thing the learner may want to say, not a unique correct answer.
import {decks} from './course-bank.js';

const lines = {
 rain: [
  "I'd love to.|ぜひ行きたいな。|誘ってくれた気持ちに応えます。単独なら誘いを受ける返事。断るときは続けて but を足します。",
  "I've got plans tonight.|今夜は予定があるんだ。|I’ve got は I have と同じ。tonight を tomorrow に替えても使えます。",
  "Would Friday work for you?|金曜はどう？|work はここでは「都合がいい」。友達なら How about Friday? でも伝わります。"
 ],
 repeat: [
  "Sorry, I missed that.|ごめん、聞き取れなかった。|missed は、ここでは聞き逃したという意味です。",
  "Could you say that again?|もう一度言っていただけますか？|Could you で丁寧に頼み、again でもう一度と伝えます。",
  "Sorry, which day did you say?|ごめん、何曜日って言った？|which day の部分を which exit に替えると出口を聞き直せます。"
 ],
 curious: [
  "How was the trip?|旅行はどうだった？|How was の後にイベントを置けば、感想を聞けます。",
  "What was the best part?|何が一番よかった？|part は体験の中の一部分。具体的な話につながります。",
  "How did you get into it?|何がきっかけで始めたの？|get into は趣味などに興味を持ち始めることです。"
 ],
 check: [
  "So we're meeting at ten, right?|じゃあ、10時に会うんだよね？|文末の right? で相手に確認を求めます。",
  "So you only need a copy?|では、コピーだけ必要ですか？|only を使うと、必要な範囲を絞って確認できます。",
  "Just to check, is that per person?|確認ですが、それは一人あたりですか？|Just to check を先に添えると、確認の質問だと伝わります。"
 ],
 help: [
  "Can you give me a hand?|ちょっと手伝ってくれる？|give me a hand は「私に手を貸す」です。",
  "Could you watch my bag for a second?|ちょっとバッグを見ていてもらえる？|watch は見守ること。持ってもらうなら hold を使います。",
  "Would you mind holding this?|これを持っていただけますか？|Would you mind の後は動詞の ing 形です。"
 ],
 time: [
  "Give me a second.|ちょっと待って。|a second は短い時間を表します。親しい人との会話で使います。",
  "Let me check my calendar.|予定を確認させて。|Let me の後に、自分がする動作を置きます。",
  "Can I get back to you on that?|それについては後でお返事してもいいですか？|get back to you で改めて連絡すると伝えられます。"
 ],
 preference: [
  "I'd rather stay in.|どちらかといえば家にいたい。|I’d rather の後には動詞の原形を置きます。",
  "I prefer something a little quieter.|もう少し静かなところがいいです。|a little を付けると希望の程度が伝わります。",
  "Either one is fine with me.|私はどちらでも大丈夫。|二つから選ぶときは either one が使えます。"
 ],
 delay: [
  "I'm running a little late.|少し遅れそう。|running late は予定より遅れている状態です。",
  "My train's been delayed.|乗っている電車が遅れていて。|train’s はここでは train has の短縮形です。",
  "I'll be there in ten.|あと10分で着くよ。|到着時間の話なら ten の後の minutes を省くこともあります。"
 ],
 sympathy: [
  "That sounds tough.|それは大変そうだね。|sounds の後に印象を添え、相手の状況を受け止めます。",
  "Do you want to talk about it?|そのこと、話してみる？|it は相手が直前に話した悩みを指しています。",
  "I'm here if you need me.|必要ならいつでも声をかけてね。|すぐに解決策を出さず、頼れることを伝える表現です。"
 ],
 repair: [
  "Sorry, I misspoke.|ごめん、言い間違えた。|misspoke は misspeak の過去形です。",
  "Sorry, I meant Thursday.|ごめん、木曜のつもりだった。|meant の後に言い直したい正しい情報を置きます。",
  "I meant to say five, not nine.|9じゃなくて5と言いたかったんです。|正しい数字を先に言い、not の後で取り消します。"
 ],
 invite: [
  "Are you free tonight?|今夜空いてる？|free が表すのは予定の空きです。",
  "Want to grab lunch?|お昼を食べに行かない？|親しい相手なら Do you を省いて誘えます。",
  "How about a movie?|映画はどう？|How about の後に具体的な提案を置きます。"
 ],
 pushback: [
  "I see your point, but I have a concern.|言いたいことはわかりますが、気になる点があります。|先に相手の考えを受け止め、but の後に懸念を伝えます。",
  "What if we took the train?|電車にしたらどうかな？|過去形 took を使って、仮の案として提案しています。",
  "Could we do it online instead?|代わりにオンラインでできますか？|instead を最後に置くと、別案だとわかります。"
 ],
 explain: [
  "What do you mean by that?|それってどういう意味？|that の部分をわからなかった言葉に替えられます。",
  "Could you put that another way?|別の言い方で説明してもらえますか？|ここでの put は言葉で表すことです。",
  "Can you give me an example?|例を一つ挙げてもらえますか？|give me の後に、欲しいものを続けます。"
 ],
 thanks: [
  "I really appreciate it.|本当に助かりました。|it は相手がしてくれたこと全体を指します。",
  "You saved me a lot of time.|おかげでずいぶん時間が省けたよ。|saved の後に助かった人、次に節約できた時間を置きます。",
  "Thanks for walking me through it.|順を追って説明してくれてありがとう。|walk 人 through は手順を一つずつ説明することです。"
 ],
 end: [
  "It was nice talking to you.|お話しできてよかったです。|会話を終える前に、話せた喜びを伝えます。",
  "I'd better get going.|そろそろ行かなきゃ。|I’d better は I had better の短縮。次にすべき行動を表します。",
  "Let's keep in touch.|これからも連絡を取り合おう。|別れる前に今後もつながっていたいと伝えます。"
 ],
 reason: [
  "I'd go with the cheaper one.|私なら安いほうにします。|I’d go with の後に選ぶものを置きます。",
  "It's closer to home.|家からもっと近いから。|closer to の後に比較の基準となる場所を続けます。",
  "It's mostly because of the timing.|主にタイミングが理由です。|because of の後は名詞。文を続ける場合は because です。"
 ],
 followup: [
  "Have you had a chance to look at this?|こちらを見るお時間はありましたか？|時間が取れたかを聞く形で進捗を確認します。",
  "Just checking in about the report.|報告書の件で、ちょっと確認です。|about の後に用件を置くと何の話かが伝わります。",
  "Is there anything holding this up?|何か作業が止まっている原因はありますか？|hold up は進みを遅らせること。原因を尋ねています。"
 ],
 offer: [
  "Want me to take a look?|ちょっと見てみようか？|Want me to の後に、自分が申し出る動作を置きます。",
  "Can I carry that for you?|それ、私が持ちましょうか？|for you を添えると相手のための行動だと伝わります。",
  "I can show you the way.|私がご案内できますよ。|show 人 the way で道を案内するという意味です。"
 ]
};
const firstSteps = [
 '友達から夕食に誘われました。まず、行きたい気持ちを伝えます。',
 '次に、今夜は行けない理由を伝えます。',
 '最後に、別の日を提案します。'
];
const ids = new Map(decks.phrase.map(c => [c.model,c.id]));
export const phraseJa = new Map();
export const starterIds = Object.fromEntries(Object.entries(lines).map(([topic, items]) => [
 topic, items.map((entry,i) => {
  const [model, ja, tip] = entry.split('|'), id = ids.get(model);
  if (id) phraseJa.set(id,{ja,tip,step:topic==='rain'?firstSteps[i]:null});
  return id;
 }).filter(Boolean)
]));
