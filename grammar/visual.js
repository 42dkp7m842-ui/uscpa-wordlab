const paths={
 home:'M3 10l9-7 9 7v10H15v-7H9v7H3z',
 map:'M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 live:'M3 12v1m4-6v10m5-14v18m5-15v12m4-8v4',
 stats:'M4 20V10m8 10V4m8 16V8',
 next:'M5 12h14m-6-6 6 6-6 6',chev:'M9 6l6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',
 play:'M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 mark:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z',
 review:'M3 11a9 9 0 1 1 2 7M3 4v7h7m2-4v6l3 2',
 file:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .3-1 2m0 3v.2',
 moon:'M20.8 14a9 9 0 0 1-11-11 9.3 9.3 0 1 0 11 11Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 check:'M4 12l5 5L20 6',cross:'M6 6l12 12M6 18 18 6',
 mic:'M9 6a3 3 0 1 1 6 0v6a3 3 0 1 1-6 0zm-4 6a7 7 0 1 0 14 0m-7 7v3',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 link:'M6 18L18 6M7 6h11v11',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
};
export const icon=(k,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`;
export const art=(n,cls='')=>`<div aria-hidden="true" class="art ${cls}" style="--y:${n*100/3}%"></div>`;
export const scene=l=>[1,7,19,27,32,33,37,40,54,69,104,110,117].includes(l.no)?0:[5,9,25,26,30,41,42,43,49,55,58,68,70,79,80,98,105,116,120].includes(l.no)?1:2;
const time=[
 ['毎日の繰り返し',[46,93,140,187,234]],
 ['今、運転の途中',[112,186],'range'],
 ['昨日、購入',[77]],
 ['料理の途中に電話',[34,121,82],'range'],
 ['今決めて、この後に実行',[150,209],'reach'],
 ['明日の約束',[222]],
 ['注文が今に関係する',[74,150],'reach'],
 ['10分前から今まで',[54,150],'range'],
 ['出発した後に到着',[33,106],'reach'],
 ['未来の期限までに完了',[202,266],'reach']
];
function timeline(n){
 const [label,[a,b,c,...rest],type]=time[n-21];
 const dot=x=>`<circle cx="${x}" cy="38" r="5.2" fill="var(--hot)"/>`;
 const range=`<path d="M${a} 38H${b}" stroke="var(--accent)" stroke-width="${type==='range'?12:3}" stroke-linecap="round"/>`;
 return `<svg class="timeline" viewBox="0 0 300 78" role="img" aria-label="${label}"><text x="150" y="15">${label}</text><path d="M10 38H289l-6-5m6 5-6 5M150 22v30" fill="none" stroke="currentColor" opacity=".55"/>${type?range+(type==='range'?(c?dot(c):''):dot(a)+`<path d="M${b-6} 32l7 6-7 6" stroke="var(--accent)" stroke-width="3" fill="none"/>`):[a,b,c,...rest].filter(Boolean).map(dot).join('')}<text x="40" y="66">過去</text><text x="150" y="66">今</text><text x="260" y="66">未来</text></svg>`;
}
const signs={
 5:['send me the link','人 → 物','send the link to me','物 → to 人'],
 15:['Who called you?','誰 → あなた','Who did you call?','あなた → 誰'],
 43:["don't have to",'してもしなくてもよい','must not','してはいけない'],
 45:['might be','かもしれない','must be','に違いない'],
 48:['We shipped it.','私たち → 注文品','It was shipped.','注文品 ← 私たち'],
 49:['is being repaired','作業の途中','has been repaired','修理済み'],
 54:['stop drinking','飲むのをやめる','stop to drink','飲むために止まる'],
 71:['If it rains','雨が降ったら','we’ll stay home','家にいる'],
 74:['had slept','過去の仮定','would feel','今の結果'],
 75:['雨が降らない','行く','雨が降る','行くとは限らない'],
 76:['A if B','B ならば A','A only if B','A ならば B'],
 82:['interesting','興味を引くもの','interested','興味を持つ人'],
 85:['other route','1 倍','this route','2 倍'],
 89:['at least 3','3, 4, 5 …','more than 3','4, 5, 6 …'],
 90:['by 5 to 20','15 → 20','from 5 to 20','5 → 20'],
 93:['by Friday','金曜までに完了','until Friday','金曜まで継続'],
 95:['from A','A を出発','to B','B に到着'],
 111:['everyone except Sam','サムを除く全員','only Sam','サムだけ'],
 112:['Not everyone','少なくとも1人は違う','No one','全員が違う'],
 114:['as of Dec. 31','12月31日時点','for the year','1年間の合計'],
 116:['Leo • 1番目','6歳','Kai • 2番目','8歳'],
 117:['including tax','合計に税を含む','excluding tax','合計に税を含まない']
};
export function graph(l){
 if(l.chapter===2)return timeline(l.no);
 if(l.no===91)return '<svg class="timeline" viewBox="0 0 300 84" role="img" aria-label="at は地点、on は面に接し、in は中にある"><g stroke="currentColor" fill="none" stroke-width="2"><path d="M20 19 80 47M27 50 73 16M118 39H182M226 11H274V54H226Z"/></g><g fill="var(--hot)"><circle cx="50" cy="33" r="8"/><circle cx="150" cy="30" r="8"/><circle cx="250" cy="32" r="8"/></g><text x="50" y="74">at・地点</text><text x="150" y="74">on・面</text><text x="250" y="74">in・中</text></svg>';
 const t=signs[l.no];
 return t?`<div class="pairgram">${[0,2].map(i=>`<div><b>${t[i]}</b>${t[i+1]}</div>`).join('')}</div>`:'';
}
// Contrast one change at a time. Labels and SVG geometry are deliberately
// independent of the decorative illustrations.
const contrasts=[
 [[1,9], '主語を替えると？',[
  ['I','I order coffee.','自分が注文。動詞は原形。','I','order','coffee'],
  ['She','She orders coffee.','彼女1人が主語なので orders。','She','orders','coffee'],
  ['They','They order coffee.','複数の人たちなら order に戻る。','They','order','coffee']]],
 [[2], '駅に着くとき at は必要？',[
  ['arrive','I arrived at the station.','arrive は自動詞。駅を前置詞 at でつなぐ。','arrived','at','the station'],
  ['reach','I reached the station.','reach はそのまま場所を続ける。','reached','→','the station']]],
 [[5,96], '受け手と物の位置を替えると？',[
  ['人が先','Send me the link.','受け手を先に置く。','Send','me','the link'],
  ['物が先','Send the link to me.','物の後ろに to で宛先を足す。','Send','the link','to me']]],
 [[15,12], '聞きたい人を替えると？',[
  ['かけた人','Who called Jo?','主語が空欄。who がそこに入り、did は不要。','?','→','Jo'],
  ['受けた人','Who did Jo call?','主語 Jo は残る。過去の印は did に移る。','Jo','→','?']]],
 [[27,21,22,23], '同じ report で時間を切り替える',[
  ['習慣','I write a report every day.','書くのは毎日の習慣。',[45,95,145,195,245]],
  ['進行中',"I'm writing a report.",'今は書いている途中。', [109,182],'bar'],
  ['過去','I wrote a report yesterday.','昨日書いたという出来事を伝える。',[70]],
  ['現在完了',"I've written the report.",'今伝えたいのは、もう書き上がっていること。',[70,150],'to']]],
 [[28], '9時に始めて、今は11時。どう伝える？',[
  ['since',"I've been studying since nine.",'始めた時点を示す。9時からずっと勉強している。','9時','→','11時'],
  ['for',"I've been studying for two hours.",'経過した時間を示す。2時間ずっと勉強している。','9時','2時間','11時']]],
 [[33,32], '聞き手と共有できている？',[
  ['初めて話す','I saw a dog.','どの犬かをまだ特定しない。','a dog','→','1匹の犬'],
  ['同じ犬','The dog followed me.','さっきの犬だと共有できた。','the dog','→','その犬'],
  ['種類全体','I like dogs.','犬全般なので複数形で冠詞なし。','dogs','→','犬全般']]],
 [[38,31], '少しある？　ほとんどない？',[
  ['a few','I have a few ideas.','数えられるアイデア。少しは浮かんでいる。','数','a few','少しある'],
  ['few','I have few ideas.','アイデアがほとんどない。','数','few','ほぼない'],
  ['a little','I have a little time.','数えない時間。少しなら余裕がある。','量','a little','少しある'],
  ['little','I have little time.','時間がほとんどない。','量','little','ほぼない']]],
 [[43,44], '印刷のルールを替えると？',[
  ['必要','You must print it.','印刷する必要がある。','印刷','必須','省略不可'],
  ['不要',"You don't have to print it.",'印刷しなくてもいい。','印刷','任意','省略可'],
  ['禁止','You must not print it.','印刷してはいけない。','印刷','禁止','実行不可']]],
 [[48,49,57], '主語を替えて同じ出来事を見る',[
  ['能動','Mia signed the form.','ミアが署名した。Mia は行為者。','Mia','→','form'],
  ['受動','The form was signed by Mia.','書類はミアによって署名された。行為者は同じ。','form','←','Mia']]],
 [[54], 'stop の次を選ぶ',[
  ['ing','I stopped running.','走っていたが、その動作をやめた。','走る','→','止まる'],
  ['to','I stopped to rest.','休む目的で立ち止まった。','止まる','→','休む']]],
 [[62,61], '原因と結果を入れ替える',[
  ['because','We stayed in because it rained.','結論を先に述べて、理由を付ける。','家にいた','←','雨'],
  ['so','It rained, so we stayed in.','原因を先に述べて、結果を付ける。','雨','→','家にいた']]],
 [[76,71,75,77], 'パスがあれば必ず入れる？',[
  ['if','You may enter if you have a pass.','パスがあれば入場可。持っていない場合はこの一文だけでは不明。','パスあり','→','入場可'],
  ['only if','You may enter only if you have a pass.','入場できるならパスが必要。ほかの条件があるかもしれない。','入場可','→','パスあり'],
  ['unless','You cannot enter unless you have a pass.','パスを持っていなければ入場不可。上の only if と同じ制限。','パスなし','→','入場不可']]],
 [[72,73,74], '仮定する時点を動かそう',[
  ['今の想像','If I had time, I would help.','今、時間があれば手伝うのに。had は今の現実から距離を置く形。','今','→','今'],
  ['過去の想像','If I had had time, I would have helped.','あのとき時間があれば手伝ったのに。最初の had は完了の印、次の had は「時間があった」。','過去','→','過去'],
  ['過去から今へ','If I had left earlier, I would be there now.','早く出ていたら、今ごろ着いているのに。条件は過去、結果は現在。','過去','→','今']]],
 [[89], '3を含むのはどの範囲？',[
  ['at least','We need at least three.','3以上。3ちょうどでもいい。',[3,4,5,6],'set'],
  ['more than','We need more than three.','3より多い。3では足りない。',[4,5,6],'set'],
  ['at most','We can take at most three.','最大3つ。3ちょうども含む。',[0,1,2,3],'set'],
  ['fewer than','We have fewer than three.','3未満。3ちょうどを含まない。',[0,1,2],'set']]],
 [[90,118], '15ドルからの値上げをどう表す？',[
  ['by','The price rose by $5.','by は増加幅。15 ＋ 5 ＝ 20。','$15','＋ $5','$20'],
  ['to','The price rose to $20.','to は到達点。変化後の価格を直接表す。','$15','→','$20'],
  ['from','The price rose from $15 to $20.','from と to を組み合わせて両端を示す。','from $15','→','to $20']]],
 [[93,92,94], '金曜は締切？　それとも継続の終点？',[
  ['by','Please submit it by Friday.','金曜までに一度提出。色つきの日は今週の提出可能日の例。',[0,1,2,3,4],'week'],
  ['until','Please keep it until Friday.','金曜が来るまで、途中で手放さず保管を続ける。','月曜','⟶','金曜'],
  ['on','Please submit it on Friday.','提出日は金曜と指定。',[4],'week']]],
 [[101], '短縮された語を聞き分ける',[
  ["he's + 場所","He's at home.",'彼は家にいる。場所を結ぶ is。','He','is','at home'],
  ["he's + 完了","He's gone home.",'彼はもう帰った。過去分詞と組む has。','He','has','gone home'],
  ["he'd + 原形","He'd like some tea.",'彼は紅茶を希望している。would like で丁寧な希望。','He','would','like'],
  ["he'd + 完了","He'd left by noon.",'正午までに出発していた。過去完了の had。','He','had','left']]],
 [[107], '同じ used to の後ろに注目',[
  ['昔の習慣','I used to work here.','以前はここで働いていた。','以前','work','今は違う'],
  ['慣れ',"I'm used to working here.",'ここで働くことに今は慣れている。','今','working','慣れている']]],
 [[111,112,113], '3人のうち、誰が来る？',[
  ['except','Everyone except Jo is coming.','Jo だけが来ない。',['Mia','Lee'],'people'],
  ['only','Only Jo is coming.','来るのは Jo だけ。',['Jo'],'people'],
  ['everyone','Everyone is coming.','全員が来る。',['Mia','Jo','Lee'],'people'],
  ['no one','No one is coming.','誰も来ない。',[],'people']]]
];
export const diagrams=contrasts.map(([ns,title,choices])=>({no:ns[0],title,count:choices.length,labels:choices.map(c=>c[0])}));
export function contrast(no,choice=0){
 const match=contrasts.find(([ns])=>ns.includes(no));if(!match)return '';
 const [,title,options]=match;
 const [,english,ja,a,b,c]=options[choice]||options[0];
 let picture='';
 if(!Array.isArray(a))picture=[a,b,c].map((p,i)=>`<span class="${i===1?'distinct':'part'}">${p}</span>`).join('');
 else if(['set','people','week'].includes(b)){
  const all=b==='set'?[0,1,2,3,4,5,6]:b==='week'?['月','火','水','木','金']:['Mia','Jo','Lee'];
  picture=all.map((p,i)=>`<span class="${a.includes(b==='week'?i:p)?'hit':''}">${p}</span>`).join('');
 }else picture=`<svg viewBox="0 0 300 48" class="timeline" aria-hidden="true"><path d="M10 14H290M150 0V24" stroke="currentColor" opacity=".5"/>${b?`<path d="M${a[0]} 14H${a[1]}" stroke="var(--accent)" stroke-linecap="round" stroke-width="${b==='bar'?12:4}"/>`:''}${(b==='bar'?[]:a).map(x=>`<circle cx="${x}" cy="14" r="5" fill="var(--hot)"/>`).join('')}<text x="45" y="40">過去</text><text x="150" y="40">今</text><text x="255" y="40">未来</text></svg>`;
 return `<div class="tryout" data-diagram="${no}"><b>${title}</b><div class="chips">${options.map(([label],i)=>`<button class="chip" data-do="contrast" data-v="${i}" type="button" aria-pressed="${i===choice}">${label}</button>`).join('')}</div><div aria-live="polite"><div class="phrase"><p lang="en">${english}</p><button type="button" class="listen" aria-label="切り替えた英文を聞く" data-do="listen" data-v="${english}">${icon('play',18)}</button></div><div class="picture" aria-hidden="true">${picture}</div><div>${ja}</div></div></div>`;
}
