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
