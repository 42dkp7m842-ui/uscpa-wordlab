/* Stable chapter IDs and item positions. A slash divides sense groups, * flags
   the focal group. Brackets mark the evidence, revealed after a reading. */
const source = `
#base|文の骨組み|主語と動詞を見つけて、短い文を作る
主語・動詞・目的語｜SVO|「誰が → どうする → 何を」の順。日本語の「コーヒーを注文する」は、英語では先に order、次に対象の coffee を置く。名詞は人や物を指し、動詞は動きや状態を表す。|What do you usually order?|I:誰が/*order:どうする/coffee.:何を|私はコーヒーを注文します。|I order tea.|注文する物だけを紅茶に替える。I order はそのまま。|FAR|The company [issued] bonds.|会社がしたことは？|社債を発行した|社債を購入した|issued が動作、bonds が対象。発行した側が主語の会社。
自動詞と場所｜SV|arrive は「着く」だけで動作が完結する。場所を足すなら at などの前置詞でつなぐ。reach なら場所を直接続ける。|What time do you get here?|I:主語/*arrive:自動詞/at nine.:時刻|9時に着きます。|I reach the office at nine.|reach の直後に到着先を置く。arrive at the office と同じ場面。|FAR|Sales [fell] by 8% in May.|何が下がった？|売上高|5月の費用|fell は「下がった」。by 8% は下がった幅を添える。
be動詞と補語｜SVC|be は左右を結ぶ。I am、you / we / they are、he / she / it is。補語は主語の正体や状態を説明する。|Can we start?|I:誰が/*am:つなぐ/ready.:どんな状態|準備できています。|I'm an accountant.|ready は状態を表す形容詞。an accountant は職業を表す名詞。I'm は I am の短縮。|AUD|The evidence [is insufficient].|不十分なのは？|証拠|監査人|evidence の状態を insufficient が説明している。
感覚・変化の動詞|look、sound、feel は「どう見える・聞こえる・感じる」、become、get は変化。主語の状態を形容詞で続ける。|How about Friday?|That:提案/*sounds:聞こえる/good.:よさそう|それはいいですね。|That sounds like a plan.|名詞を続けて「〜のようだ」なら like を挟む。|FAR|The loan [became overdue] in June.|6月に起きた変化は？|返済が期限を過ぎた|借入を完済した|became は変化、overdue は期限超過の状態。
人に物を渡す｜SVOO|give、send、show は受け手と物の両方を置ける。受け手を先に言えば前置詞はいらない。|Do you need the link?|Please send:送って/*me:誰に/the link.:何を|リンクを私に送ってください。|Please send the link to me.|物が先なら to で宛先を示す。buy の場合は buy it for me。|REG|The client gave [the preparer] a receipt.|領収書を受け取った人は？|申告書の作成者|依頼人|gave のすぐ後が受け手。依頼人は渡した側。
対象の状態を示す｜SVOC|動詞の後ろに「物 ＋ その状態」を置く。目的語と補語だけを取り出して「物がその状態だ」と読めるか確認する。|Should I close the door?|Please keep:保って/the door:対象/*open.:その状態|ドアを開けたままにしてください。|Please open the door.|open が動詞なら「開ける」。keep の後では開いた状態の維持。|AUD|The team found [the records incomplete].|チームの判断は？|記録に不備がある|チームに人手が足りない|the records are incomplete という関係が隠れている。
存在を伝える there|初めて話題に出す人や物を there is / are の後ろに置き、場所を添える。書き言葉では後ろの名詞の数に合わせる。|Is there a café nearby?|*There is:ある/a café:何が/next door.:どこに|隣にカフェがあります。|The café is next door.|どのカフェか共有できているときは、そのカフェを主語にする。|FAR|There [are two] outstanding checks.|未決済の小切手は？|2枚ある|2枚とも決済済み|存在するのは two outstanding checks。outstanding はここでは未決済。
天気・時間・距離の it|英語はふつう主語を置く。天気や時刻で話題の人や物がなくても it で主語の席を埋める。|Can we walk there?|*It's:状況を示す/a short walk:近い/from here.:起点|ここから歩いてすぐです。|It's raining outside.|天気の it にも「それ」と訳す対象はない。|TCP|[It] is too late to change the plan today.|It が指す具体的な物は？|特にない|変更後の計画|「今日はもう計画変更には遅すぎる」という状況を示す。
主語と動詞の一致|現在形は主語が he / she / it や単数名詞なら一般動詞に原則 s。直前の名詞に惑わされず、中心の名詞を探す。|Who works here?|My sister:主語/*works:単数形/here.:場所|姉がここで働いています。|My sisters work here.|姉妹が複数なら動詞に s は付けない。|AUD|[The list] of open items is long.|is の主語の中心は？|list|items|of 以下は list の説明。単数リストが長いので is。
句と節・修飾語|前置詞＋名詞のまとまりは句。主語と動詞を含むまとまりは典型的な節。主語を長くする説明を一度外すと骨組みが見える。|Which seat is free?|The seat:主語/*by the window:どの席か/is free.:状態|窓際の席が空いています。|The seat that I booked is free.|that I booked は「私が予約した」という節で seat を説明する。|FAR|The cost of the parts in both boxes [was $80].|80ドルなのは？|両箱に入った部品の合計原価|1箱当たりの箱代|of と in のまとまりを外すと The cost was $80。
#talk|質問と返答|語順を動かして、尋ねる・断る・提案する
be動詞の質問と短答|状態を聞くときは be を主語の前へ。短く答えるときは主語と be を残す。|I have a minute now.|*Are:先頭へ/you:主語/free now?:状態|今、時間はありますか？|Yes, I am.|肯定の短答では文末の am を縮めない。否定は No, I'm not.|AUD|[Is] the balance correct?|何を確認したい？|残高が正しいか|誰が計算したか|Is を先頭に置いた、はい・いいえで答える質問。
do / does / did の質問|一般動詞の質問は do を先頭に置く。三単現の s や過去の印は does / did が引き受け、本動詞は原形。|I work nearby.|*Do:質問の印/you:主語/work here?:動作|ここで働いていますか？|Did she work here?|過去は Did she work。worked と二重にしない。|REG|[Did] the client sign the return?|尋ねているのは？|署名したかどうか|署名する予定日|did が過去を表し、sign は原形。署名の有無はまだ不明。
否定文と短縮形|一般動詞なら do not / does not / did not ＋原形。be や助動詞ならそのすぐ後ろに not を入れる。|Do you need a bag?|I:主語/*don't need:否定/one.:袋の代わり|袋は要りません。|I'm not ready.|be の否定には don't を足さない。don't は do not。|FAR|The company [did not record] the sale.|売上について分かることは？|記帳していない|記帳後に取り消した|否定の範囲は record。取引自体がなかったとは限らない。
疑問詞で情報を求める|when は時、where は場所、why は理由、what は内容、which は候補からの選択。疑問詞の後ろは疑問文の順。|Let's meet tomorrow.|*Where:場所/should we:相談/meet?:動作|どこで会いましょうか？|When should we meet?|時刻を聞くなら Where を When に替える。|TCP|[Which] option reduces the cost the most?|答えとして必要なのは？|選択肢の特定|削減した日付|Which option が選択を求め、the most で最大の削減に絞る。
主語を聞く who|「誰が」と主語そのものを聞くなら who が主語の場所に入る。通常の肯定形の質問では do を挟まない。|Someone just called.|*Who:誰が/called:動詞/you?:誰に|誰があなたに電話したの？|Who did you call?|こちらは you が主語。「あなたが誰に電話したの？」と相手を聞く。|AUD|[Who approved] the entry?|必要な答えは？|承認した人|承認された仕訳|who が approved の動作主。the entry は対象。
how の組み合わせ|how の後ろに形容詞や副詞を足して、何の程度かを示す。how long は長さ・期間、how often は頻度。|I study after work.|*How often:頻度/do you:質問/study?:動作|どのくらいの頻度で勉強しますか？|How long do you study?|こちらは勉強する時間の長さ。数なら how many、量や金額なら how much。|FAR|[How much] interest was paid?|答えるものは？|支払利息の金額|支払回数|much はここでは金額。何回かなら how many times。
命令・提案・禁止|動詞の原形から始めると相手への指示。please で丁寧に、don't で禁止、let's で一緒にする提案。|Should we start now?|*Let's:一緒に/take:動作/a break.:何を|休憩しましょう。|Don't take a break yet.|先頭に Don't を置くと「まだ休まないで」。|AUD|[Select] the two relevant documents.|指示された作業は？|該当する書類を2つ選ぶ|書類を2部作成する|先頭の Select が指示。the two が選択数を指定する。
付加疑問と同意確認|肯定文には通常否定の短い疑問を添え、否定文なら肯定にする。動詞の種類・時制と主語を合わせる。|The train leaves soon.|We're:私たちは/on time,:間に合う/*aren't we?:確認|時間に間に合っていますよね？|You signed it, didn't you?|一般動詞の過去なら did を使って「署名しましたよね」。|REG|The client [hasn't filed yet], has she?|話し手の見込みは？|まだ申告していない|もう申告が済んだ|最初の否定文が見込み。最後の has she は相手への確認。
否定疑問への返事|否定で聞かれても、実際にするなら Yes、しないなら No。主語と動詞を添えると誤解を減らせる。|Don't you drink coffee?|*Yes,:飲む/I:誰が/do.:動詞を代用|いいえ、飲みますよ。|No, I don't.|飲まないなら No。日本語の「はい」と対応させず事実を答える。|AUD|Didn't you review it? [Yes, I did.]|回答者は確認した？|確認した|確認しなかった|I did は I reviewed it の代わり。前の質問の否定に引きずられない。
選択疑問と聞き返し|A or B で候補を並べ、選択を促す。どちらかを言い直して聞き返すと、聞き違いを防げる。|I need the report.|Do you mean:確認/*this one:候補A/or that one?:候補B|こちらのことですか、それともあちらですか？|Sorry, which one do you mean?|候補を言えないときは which one で聞き返す。|TCP|Is the payment due [in May or in June]?|どちらを答える？|支払期限の月|支払金額|or が結ぶのは in May と in June の二つの時期。
#time|時間の捉え方|いつの話か、途中か、今につながるかを描く
現在形と習慣|現在形は繰り返す行動や一般的な状態を一つにまとめる。今この瞬間にしているとは限らない。|How do you get to work?|I:誰が/*take:いつもの動作/the train.:手段|電車で通勤しています。|I'm taking the bus today.|今日だけバスに乗るという一時的な行動は進行形で表せる。|FAR|The store [closes] its books every month.|帳簿を締めるのは？|毎月|今月だけ|closes と every month が繰り返しを示す。
現在進行形と状態動詞|be ＋ 動詞の ing 形で動作の途中を切り取る。know、own などの状態は通常、現在形。think も「考え中」と「意見」で変わる。|Can you talk?|I:誰が/*am driving:進行中/right now.:今|今、運転中です。|I drive every day.|毎日の習慣。I'm thinking は考え中、I think は意見。|AUD|The team [is testing] controls.|テストの状況は？|実施中|実施済みと確定|is testing は過程を示す。完了までは読み取れない。
過去形と不規則変化|過去を今から切り離し、終わった時点の出来事として見る。規則動詞は原則 ed。go → went、buy → bought のような変化もある。|When did you buy it?|I:誰が/*bought it:過去の動作/yesterday.:いつ|昨日買いました。|I buy one every year.|buy は習慣。yesterday のように終わった時を言えば過去形。|FAR|The issuer [sold] the bonds last year.|売却時期は？|昨年|来年|sell の過去形 sold と last year が一致する。
過去進行形|was / were ＋ ing は過去のある時点を包む動作。そこに起きた短い出来事を過去形で重ねられる。|Why didn't you answer?|I:誰が/*was cooking:途中の動作/when you called.:割り込んだ出来事|電話が来たとき料理中でした。|I cooked after you called.|こちらは電話の後に料理をした。|AUD|The auditor [was counting] cash when the alarm rang.|警報が鳴った時点では？|現金の実査中|実査前と確定|was counting の途中に rang が起きた。
will と be going to|will はその場の判断や予測、be going to は前からの意図や目の前の根拠に合う。どちらも使える場面がある。|The phone is ringing.|*I'll:今決める/get:取る/it.:電話|私が出ます。|I'm going to call her tonight.|前から考えていた予定。I'll は I will。|TCP|The partners [are going to sell] the property.|売却の状況は？|売る計画がある|既に売却した|are going to ＋ 原形はここでは予定。
予定の進行形と時刻表|日時や相手が決まった個人の予定には現在進行形、時刻表などの決まった運行には現在形がよく使われる。|Are you free tomorrow?|*I'm meeting:決まった予定/a client:相手/tomorrow.:いつ|明日はお客さんと会います。|The train leaves at six.|時刻表で決まった6時の出発なので現在形。|REG|The filing window [opens] next Monday.|受付開始は？|次の月曜|この前の月曜|現在形でも next Monday の予定を示す。
現在完了｜結果と経験|have / has ＋ 過去分詞は今を基準に過去を見る。今残る結果や今までの経験を伝える。終わった過去の時点を指定するなら過去形。|Do you need the menu?|*I've already:今までにもう/ordered:注文済み/lunch.:対象|もう昼食を注文しました。|I ordered lunch at noon.|正午の出来事。Have you ever ordered here? は今までの経験を聞く。yet は疑問・否定で「もう・まだ」。|REG|The client [has not yet filed] the return.|今どうなっている？|まだ申告していない|申告後に撤回した|has not yet filed は今までに未提出。日付の断定はできない。
継続と現在完了進行形|since は起点、for は長さ。have been ＋ ing はここまでの活動に焦点を当てる。状態なら I've known her for years. のように完了形を使う。|Have you been here long?|*I've been waiting:続いている/for:長さ/ten minutes.:期間|10分間待っています。|I've been here since ten.|since ten は10時から。活動は直前に終わった場合にも完了進行形で示せる。|AUD|We have been reviewing files [since April].|April が示すものは？|開始の時点|4か月という長さ|since はいつからか。4か月間なら for four months。
過去完了と過去完了進行形|had ＋ 過去分詞。過去の基準時点より前のことを振り返る。had been ＋ ing はその時まで続いた活動を示す。|Did you catch the train?|It:列車/*had already left:先に完了/when I arrived.:過去の基準点|着いたときにはもう出発していました。|It left after I arrived.|到着してから発車した。先に起きた出来事が逆になる。|FAR|By the time the year ended, the company [had repaid] the loan.|返済はいつ？|年度末までに済んだ|翌年度に初めて返した|had repaid で年度末より前の完了を表す。
未来進行形と未来完了|will be ＋ ing は未来の途中、will have ＋ 過去分詞は未来のある時までに済むこと。by の時点から振り返って考える。|Can I call at six?|*I'll have finished:完了の見込み/work:何を/by then.:未来の期限|その時までには仕事を終えているはずです。|I'll be working at six.|6時にはまだ仕事中。will have been working for an hour ならその時点で1時間続く見込み。|TCP|By July, the owner [will have held] the stock for a year.|保有1年に達する基準は？|7月までに|7月からさらに1年後|未来の7月に振り返ると、保有期間が1年になる。
#noun|名詞・冠詞・代名詞|ひとつ、特定、全体のどれを指すか
可算と不可算|形を区切れるものは数で、物質や情報は量で捉える。information、advice、equipment は通常数えない。単位を置けば数えられる。|Can I help?|I need:必要/*some advice:量/on this.:何について|これについて少し助言が欲しいです。|I need two pieces of advice.|数えるのは pieces の部分。two advices とは言わない。|AUD|The auditor needs [more evidence].|必要なのは？|追加の証拠|証拠が多すぎることの証明|evidence は通常不可算。more は追加の量を示す。
a / an と複数形|初めて話す特定できない一つには a / an。次の音が母音なら an。複数は通常 s / es、company → companies、person → people などもある。|How long do you need?|I need:必要/*an hour:1時間/to finish.:目的|終えるのに1時間必要です。|I need a minute.|hour は h を発音しない。a user の最初は子音の音。|REG|The preparer requested [an extension].|求めたものは？|期限の延長1件|全件の申告取消し|extension は母音で始まる単数名詞。an が一つを導く。
the と無冠詞|聞き手がどれか特定できるなら the。複数名詞や不可算名詞で種類全体を言うときは通常、冠詞を付けない。|Which coffee did you like?|I liked:気に入った/*the coffee:特定のもの/you made.:どれか|あなたがいれたコーヒーが好きでした。|I like coffee.|コーヒー全般が好き。the は初出でもどれか分かれば使える。|FAR|Recalculate [the interest on this loan].|対象は？|この借入の利息|全借入の利息|on this loan が対象を特定している。
所有と名詞の連結|人や組織の所有は名詞に 's。規則複数形の所有は s の後に '。名詞を重ねるときは末尾が中心で、前が種類を絞る。|Is this yours?|It's:これは/*my friend's:友人の/bag.:中心の名詞|友人のかばんです。|It's my work bag.|work は用途。my friends' bags は複数の友人のかばん。|AUD|Review the client's [cash flow forecast].|確認する資料は？|資金繰りの予測|過去の現金残高のみ|中心は forecast。cash flow は何の予測かを表す。
人称代名詞と再帰形|主語は I、目的語は me、名詞の前は my、単独の「私のもの」は mine。動作が自分に戻る、または本人を強調するときは myself。|Who made this?|I:誰が/made it:何をした/*myself.:本人を強調|私が自分で作りました。|I hurt myself.|こちらは動作の対象も自分。each other ならお互いに。|TCP|The owners paid [themselves] a bonus.|受取人は？|所有者自身|外部の従業員|themselves が主語の owners に戻る。
this / that・it / one|this / these は近いもの、that / those は離れたもの。it はその物自体、one は同じ種類の数えられる物を代用する。|Which mug do you want?|I'll take:選ぶ/the blue:色/*one.:マグの代わり|青いほうにします。|I'll take it.|既に話題のその物なら it。複数の代用は ones。|FAR|Compare this balance with [that] of last year.|that の代わりに置けるのは？|the balance|the year|that of last year は前年の残高。比較対象を揃える。
some / any と不定代名詞|肯定は some、疑問や否定は any が基本。申し出や依頼で肯定の返答を見込むなら some、自由選択の肯定なら any。|I'm thirsty.|Would you like:申し出/*some:いくらか/water?:対象|お水はいかがですか？|Do you have any water?|あるかを中立に確認。someone や anything は通常単数扱い。|REG|The taxpayer did not claim [any credits].|申請した税額控除は？|一つもない|少なくとも一つ|not ... any で対象全体を否定している。
many / much・few / little|数なら many、few、量なら much、little。a few / a little は「少しある」、a なしは「ほとんどない」という見方。|Can you stay?|I have:ある/*a few:少しある/minutes.:数える|数分なら時間があります。|I have little time.|time はここでは量。ほとんど時間がない。a lot of は数にも量にも使える。|AUD|[Few] exceptions were found.|書き手の捉え方は？|例外はほとんどない|例外は必ずゼロ|few は少なさに注目するが、ゼロとは断定できない。
each / every・all / both|each は個別、every は一つ残らず。どちらも直後の名詞は通常単数。all は全体、both は2つとも。|Do you practice often?|I practice:動作/*every:毎回/day.:単位|毎日練習します。|I practice on both days.|2日とも。each of the days のように of の後ろは複数。|TCP|[Each of the partners] has a separate account.|口座の持ち方は？|各人が別々に持つ|全員で1つを共有|each が一人ずつを指し、動詞は has。
another / other / the other|another はもう一つ、other ＋ 複数名詞はほかのもの、the other は特定できる残り。名詞なしの複数なら others。|More coffee?|I'd like:欲しい/*another:もう一つ/cup.:単位|もう1杯お願いします。|I'll take the other cup.|2つのうち残りのカップを指定。the others なら残り全部。|REG|One of the two forms was signed. [The other] was blank.|空欄だったのは？|2枚のうち残る1枚|新たな3枚目|two と one から残りが一つに決まる。
#modal|助動詞と受動態|できる・必要・推測を区別し、動作の向きを読む
can / could と能力|助動詞の後ろは動詞の原形。can は今の能力や可能性、could は過去の一般的な能力にも、控えめな可能性にも使う。|Who can help?|I:誰が/*can check:できる/the figures.:何を|私が数字を確認できます。|I was able to fix it.|過去の一度の成功を明確にするなら was able to が使いやすい。|AUD|This error [can affect] profit.|必ず利益に影響した？|影響する可能性があるだけ|影響したと確定|can は可能性。実際の影響額の記述ではない。
依頼と許可|Could you は相手に動作を頼む。Could I は自分がする許可を求める。ここでの過去形は距離を取る丁寧さ。|What do you need?|*Could you:依頼/send me:動作/the file?:対象|ファイルを送っていただけますか？|Could I use your phone?|自分が使う許可を聞く。May I も丁寧な許可の表現。|REG|[May I] see the signed form?|見たいのは誰？|質問している本人|質問された相手|May I の I が see の主語。
must / have to と不要|must と have to は必要や義務。must not は禁止、don't have to と need not は義務がない。否定する位置で意味が分かれる。|Should I come in?|You:誰が/*don't have to:不要/come in.:動作|来なくても大丈夫です。|You must not come in.|こちらは入ってはいけないという禁止。|AUD|Under this policy, staff [need not] print the files.|印刷は？|必須ではない|禁止されている|need not は必要性の否定。許可の否定ではない。
should / ought to と助言|should は勧めや予想。ought to も助言に使える。had better ＋ 原形は悪い結果を避けたい強めの勧め。|My train leaves in ten minutes.|You:相手/*should leave:勧め/now.:時期|今出たほうがいいですよ。|The train should arrive soon.|主語が列車ならここでは「そろそろ着くはず」という予想。|TCP|Which option [should] the client consider?|問われているのは？|検討を勧める選択肢|既に実行した選択肢|should consider で推奨を尋ねる。実行済みとは言っていない。
推量の must / may / might|根拠から強く確信する must、可能性を残す may / might / could、あり得ないと判断する can't。数値の確率は決まらない。|Why isn't she answering?|She:誰が/*might be:可能性/in a meeting.:状況|会議中かもしれません。|She must be in a meeting.|状況から会議中に違いないと強く推測。|FAR|The estimate [may change] next quarter.|変化は確定している？|可能性だけを示す|必ず変わる|may change で将来の可能性を残す。
助動詞 ＋ have ＋ 過去分詞|過去について今評価する。should have はすべきだった、might have はしたかもしれない、must have はしたに違いない。|We missed the bus.|We:誰が/*should have left:過去への反省/earlier.:いつ|もっと早く出るべきでした。|We might have missed a message.|メッセージを見落としたかもしれない。過去の推測。|AUD|An error [could have occurred] before the review.|分かることは？|確認前に誤りが起きた可能性|誤りの発生が確定|could have ＋ 過去分詞。ここでは過去の可能性。
would・好みと丁寧さ|would like ＋ 名詞または to do は丁寧な希望。would rather ＋ 原形は比べてこちらがいいという選好。|Do you want to go out?|*I'd rather:こちらがいい/stay:動作/home.:場所|どちらかといえば家にいたいです。|I'd like to go out.|出かけたいという希望。I'd はここでは I would。|TCP|The owner [would rather lease than buy] the equipment.|希望はどちら？|リース|購入|rather の直後が好みで、than 以下が比較相手。
能動態と受動態|受け手を主語にして be ＋ 過去分詞。誰がしたかが大切なら by で足す。時制は be が引き受ける。|Where's my order?|Your order:受け手/*was shipped:発送された/yesterday.:いつ|ご注文の品は昨日発送されました。|We shipped your order yesterday.|同じ出来事。発送した私たちに視点を移した能動態。|FAR|The shares were issued [by Delta].|発行したのは？|Delta社|株主としか分からない|by が動作主を導く。主語の shares は発行されたもの。
進行・完了・助動詞の受け身|is being done は途中、has been done は今までに完了、must be done は必要。最後の過去分詞は固定して前を読む。|Is my car ready?|It:受け手/*is being repaired:修理中/now.:時点|今、修理中です。|It has been repaired.|修理済みの状態を今伝える。|REG|The document [must be signed] by Friday.|署名は終わった？|期限付きの要件があるだけ|既に署名済み|must be signed は署名が必要。by Friday は期限。
伝聞・想定の受動態|be said / believed / expected ＋ to do は誰かの発言や見込みを一歩引いて示す。to have done は伝聞の基準時よりも前。|When will it open?|The store:対象/*is expected:見込み/to open in May.:内容|店は5月に開店する見込みです。|People expect the store to open in May.|能動態に戻すと予想する側を主語にできる。|FAR|Sales [are expected to rise] by 5%.|5%上昇は何を表す？|予想|過去の確定実績|are expected to の後ろに予測の内容が来る。
#verb|動詞をつなぐ|to・ing・分詞で動作を部品にする
不定詞｜したいこと|to ＋ 原形を一つのまとまりにする。want、hope、plan、decide などの後ろで次の動作を示す。|What's your plan?|I plan:計画/*to study:すること/tonight.:いつ|今夜は勉強するつもりです。|I decided to study tonight.|decided に替えると勉強すると決めた段階。|TCP|The owner [plans to transfer] the shares.|移転は？|計画段階|実行済み|plans が主な動詞で、to transfer が計画内容。
不定詞｜目的と名詞の説明|「何のために？」に答える to do は目的。名詞の直後なら、これからすることや用途を説明できる。|Why did you call?|I called:行動/*to confirm:目的/the time.:対象|時間を確かめるために電話しました。|I have a call to make.|to make は call を説明し「かけるべき電話」。|AUD|The team inspected receipts [to verify the amount].|確認作業の目的は？|金額を確かめる|領収書を発行する|inspected が行動。to verify 以下はその目的。
動名詞と前置詞の後ろ|動作を「すること」として名詞の位置に置くときは ing。enjoy、avoid、finish の後ろや前置詞の直後に使う。|What do you do for fun?|I enjoy:楽しむ/*cooking:すること/at home.:場所|家で料理するのを楽しんでいます。|I'm interested in cooking.|前置詞 in の後ろ。look forward to seeing you の to も前置詞。|REG|The firm avoided [paying twice].|避けたことは？|二重払い|支払いの延期|avoided の対象全体は paying twice。実行ではなく回避。
to と ing で意味が変わる動詞|stop doing は動作をやめる、stop to do は別の動作をするために立ち止まる。remember doing は記憶、remember to do は忘れず実行。|Do you still drink coffee?|I stopped:やめた/*drinking coffee:やめた行為/last month.:いつ|先月コーヒーを飲むのをやめました。|I stopped to get coffee.|コーヒーを買うため立ち止まった。try doing は試す、try to do は努力する。|AUD|The assistant remembered [to send] the letter.|どんな意味？|忘れずに送った|送った記憶があるという回想|remembered to send はやるべきことを忘れずに実行した。
人にしてもらう不定詞|ask / tell / want ＋ 人 ＋ to do。人が後ろの動作をする。しないように言うなら not to do。|What did you ask her to do?|I asked:頼んだ/her:する人/*to call me.:すること|彼女に電話をくれるよう頼みました。|I told her not to call.|電話しないように伝えた。not は to の前。|REG|The client asked [the preparer to amend] the return.|修正を頼まれたのは？|申告書の作成者|依頼人|asked と to amend の間の人が修正する側。
使役と知覚｜原形|make / let / have ＋ 人 ＋ 原形で強制・許可・依頼。see / hear ＋ 人 ＋ 原形は動作全体、ing ならその途中に注目する。|Can you check this?|Let:許して/me:する人/*take a look.:原形|ちょっと見せてください。|I saw her leave.|出ていくのを見届けた。I saw her leaving. は途中の姿。|AUD|The manager had [an assistant check] the totals.|確認の担当は？|アシスタント|管理者だけ|had の後の人が原形 check の動作主。
have / get ＋ 物 ＋ 過去分詞|作業を頼んだ結果を言うとき、物の後ろに過去分詞。物は作業を受ける。文脈によっては被害も表す。|Did you fix it yourself?|I had:手配/my phone:対象/*repaired.:されたこと|携帯を修理してもらいました。|I repaired my phone.|こちらは自分で修理した。I got my phone repaired. も依頼の表現。|FAR|The company [had the building appraised].|会社は何をした？|建物の鑑定を依頼した|自社が他人の建物を鑑定した|建物が appraise される側。had は手配を表す。
現在分詞と過去分詞の修飾|名詞が動作をする側なら ing、受ける側なら過去分詞が目印。長い説明は名詞の後ろに置く。|Which person is Ken?|The man:人/*wearing glasses:どの人/is Ken.:正体|眼鏡をかけている男性がケンです。|The glasses made in Japan are mine.|眼鏡は作られた側なので made を使う。|FAR|Only amounts [received in June] are included.|含むのは？|6月に受け取った金額だけ|6月に請求した全額|received は amounts を後ろから限定。文の動詞は are included。
分詞構文と先に済んだ動作|時や理由などを表す節の主語が主節と同じなら、分詞で状況を短く添えられる。前後関係は文脈で決める。having done は先に完了。|When did you see her?|*Walking home,:背景/I saw:主な動作/her.:対象|歩いて帰る途中で彼女に会いました。|Having finished work, I went home.|仕事を終えたのが先。歩く人や終える人は後ろの主語 I。|AUD|[Having tested the controls], the auditor wrote a memo.|先にしたことは？|統制をテストした|メモを書いた|having ＋ 過去分詞の動作が wrote より先。
形式主語・形式目的語|長い to do や that 節を後ろへ回し、先に it を置く。for ＋ 人 で to do の動作主を示せる。|Why do you take notes?|*It's helpful:先に評価/for me:誰にとって/to write things down.:中身|私には書き留めることが役立ちます。|I find it helpful to take notes.|find の後ろに仮の目的語 it を置いた形。|TCP|It is important [to compare both plans].|重要だと言っているのは？|両案を比較すること|片方だけを選ぶこと|it が仮に受けている内容は to compare 以下。
#clause|接続詞・関係詞・話法|長い文を意味のまとまりに切り分ける
等位接続と並列|and は追加、but は逆向き、or は選択、so は結果。同じ働きをする語・句・節をつなぐ。接続詞の両側の形に注目する。|What happened next?|I called:行動/*but:逆接/no one answered.:結果|電話したのに誰も出ませんでした。|I called and left a message.|同じ主語の動作を二つ並べた。|AUD|Inspect the contract [and confirm] the date.|指示に含まれる作業は？|契約書の確認と日付の確認|どちらか一つのみ|Inspect と confirm が並列。両方の動作が必要。
理由と結果の向き|because の後ろは理由の文、because of の後ろは名詞のまとまり。so は直前の事情を受けて結果を導く。|Why are you late?|I'm late:結果/*because:理由の入口/the train stopped.:事情|電車が止まったので遅れました。|The train stopped, so I'm late.|理由を先に言い、so で結果へ。because of the delay なら名詞。|FAR|Profit fell [because of higher costs].|下落の理由は？|原価の増加|利益の減少そのもの|because of の後ろが原因。Profit fell が結果。
譲歩と対比|although / even though の後ろは文、despite / in spite of は名詞か動名詞。予想に反する主張はもう一方。whereas は対比。|Did you go outside?|*Although it was cold,:譲歩/I went:行動/out.:方向|寒かったけれど外に出ました。|Despite the cold, I went out.|the cold は名詞。although と but で同じ対比を二重に示さない。|AUD|[Although the sample was small], two errors were found.|主に報告したのは？|誤りが2件見つかった|誤りがなかった|小さな標本は前置き。後半の受け身が主節。
時を示す節|未来の話でも、when、before、after、as soon as などの時を表す副詞節では通常現在形。while は時間の重なり。|When will you text me?|I'll text you:未来の行動/*when:時/I arrive.:現在形|着いたらメッセージします。|I don't know when I'll arrive.|何時に着くかが know の中身なら will を使える。|REG|The office will reply [after it receives the form].|順番は？|書類を受け取り、その後返信|返信した後に受領|after 以下が先。receives は形が現在でも未来の条件。
名詞節 that / whether / if|文を丸ごと一つの内容として使う。that は「〜ということ」、whether / if は「〜かどうか」。思考を表す動詞の後ろの that はよく省く。|Will she come?|I don't know:主節/*whether:どちらか/she'll come.:内容|彼女が来るかどうか分かりません。|I think she'll come.|think の後ろには that を補える。前置詞の直後に「〜か」を置くなら whether。|TCP|Determine [whether the sale occurred].|まず判定するのは？|売却の有無|売却日の曜日|whether 以下は真偽の判定対象。売却済みとは限らない。
間接疑問と疑問詞＋不定詞|質問を別の文に埋めると、疑問詞の後ろは主語→動詞。疑問詞 ＋ to do は「どうすべきか」を短く言える。|Can I help you?|Could you tell me:丁寧な前置き/where:場所/*the station is?:主語＋動詞|駅がどこか教えていただけますか？|Could you tell me how to get there?|行き方を尋ねる形。直接質問なら Where is the station?。|FAR|Determine [how much the firm paid].|算定するのは？|会社が支払った額|会社が受け取った額|how much に続く the firm paid が主語と動詞。paid の向きに注意。
関係代名詞で限定|名詞の後ろに説明を置く。人は who、物は which、限定する節では that も使う。関係詞が目的語なら省略できる。|Which book do you need?|I need:主節/the book:対象/*you recommended.:どの本|あなたが勧めてくれた本が必要です。|I need a book that explains this.|that 自体が explains の主語なので省略しない。|REG|Clients [who moved in June] updated their addresses.|誰についての記述？|6月に転居した依頼人|依頼人の全員と断定|who 以下が clients を絞る。主な動詞は updated。
補足する関係節と所有|コンマで区切る関係節は既に特定した対象への補足。人には who / whom、物や直前の内容には which。whose ＋ 名詞は所有関係。|Who helped you?|Mia,:人/*who works upstairs,:補足/helped me.:主な動作|上の階で働くミアが助けてくれました。|I met a writer whose book I love.|whose book はその作家の本。コンマ付きの補足では that を使わない。|AUD|The report, [which was revised yesterday], is final.|主な主張は？|報告書は最終版だ|報告書は未修正だ|コンマ内を外すと The report is final。修正日は補足。
where / when / what の節|場所を説明する where は in / at which、時を説明する when はその時に相当。what は「〜するもの・こと」を含み、直前の名詞を必要としない。|Is this the place?|This is:これは/the café:場所/*where we met.:どんな場所|ここが私たちが出会ったカフェです。|This is what I ordered.|what 自体に「もの」が含まれる。the reason why は理由の説明。|FAR|Identify [what the buyer received].|特定するのは？|買い手が受け取ったもの|受け取った場所だけ|what が received の目的語に当たるまとまりを導く。
間接話法と時制の一致|発言を後から伝えるときは、話者・時点に合わせて代名詞や時制を調整する。say は内容、tell は相手＋内容。今も事実なら時制を保つこともある。|What did Ben say?|He said:伝える人/*he would call:発言の内容/later.:時期|彼は後で電話すると言いました。|He told me he was busy.|tell の後ろに相手 me。元の発言が I will なら過去からの未来は he would。|REG|The owner said she [had paid] the bill.|支払いと発言の順は？|支払いが発言より先|発言後に支払う予定|had paid は said より前の出来事として語られた内容。
#if|条件・仮定・例外|現実の条件と、事実に反する想像を分ける
一般的な条件と現実の未来|繰り返す関係は if ＋ 現在形、結果も現在形。現実にあり得る未来なら条件に現在形、結果に will / can などを使う。|What if it rains?|*If it rains,:条件/we'll stay:結果/home.:場所|雨なら家にいます。|If it rains, we usually stay home.|普段の決まりを言うなら結果も現在形。|TCP|[If the sale closes in May], the owner will receive cash in June.|6月の入金の前提は？|5月に売却が成立する|6月に初めて契約を検討する|if の内側は条件。実際に成立したとは言っていない。
仮定法過去|今や未来の現実から距離を置く想像なら if ＋ 過去形、結果は would / could ＋ 原形。be は仮定で were を使える。|What would you do with more time?|*If I had more time,:今の仮定/I'd travel:想像する結果/more.:程度|もっと時間があれば、もっと旅行するのに。|If I have time, I'll visit you.|こちらは時間が取れる可能性を現実的に考える。|FAR|What [would] income be if costs were lower?|求める利益は？|原価が低いと仮定した利益|実際の利益のみ|would と were は仮定の組。差し替えるのは原価。
仮定法過去完了|過去の事実と違う筋書きは if ＋ had ＋ 過去分詞。結果は would have ＋ 過去分詞。|Why did you miss the train?|*If I had left earlier,:過去の仮定/I would have caught:仮の結果/it.:対象|もっと早く出ていれば、間に合ったのに。|If I left now, I could catch it.|今から出る想像なら過去完了は使わない。|AUD|What would have changed if the error [had been detected] earlier?|仮定しているのは？|もっと早い発見|今後の発見|had been detected は過去完了の受動態。過去の別の可能性。
混合仮定法|条件と結果の時刻は別々に選べる。過去に違う選択をしていたら今どうか、なら過去完了と would ＋ 原形の組。|Why are you tired?|If I had slept more,:過去の条件/*I'd feel better:今の結果/now.:いつ|もっと寝ていたら今は楽なのに。|I would have felt better yesterday.|過去の結果を語るなら would have felt。|TCP|If she had kept the shares, she [would own] them now.|結果の時点は？|現在|取得した当日のみ|条件は過去だが now と would own は現在の仮の保有。
unless と例外|unless A は原則「A でない限り」。まず通常の結果を読み、unless の条件を例外として切り出す。例外が起きた後まで決めつけない。|Will you go for a walk?|I'll go:通常の結果/*unless:例外/it rains.:条件|雨が降らない限り行きます。|I'll go if it doesn't rain.|if と否定でほぼ同じ。unless の中を無意識に二重否定しない。|REG|Do not send the form [unless the client agrees].|同意がない場合は？|送らない|送る|送付には同意が必要。同意だけで必ず送るとは限らない。
only if と必要条件|A only if B は「A には B が必要」。B から必ず A とは言えない。A if B は B が成立すれば A。|Can I come in?|You can enter:可能なこと/*only if:必要条件/you have a pass.:条件の内容|入るにはパスが必要です。|You can enter if you have a pass.|こちらはパスがあれば入れると述べている。|AUD|Release the file [only if] it is approved.|未承認なら？|開示できない|必ず開示する|承認は必要条件。承認以外にも条件があり得る。
provided・as long as・in case|provided that / as long as は条件を付ける。in case は起きるかもしれない事態に備えて先に動く。|Why bring an umbrella?|I'll take one:先に行動/*in case:備え/it rains.:心配な事態|雨に備えて持って行きます。|I'll go as long as it stays dry.|雨が降らなければ行くという条件。|TCP|The offer stands [provided that payment arrives today].|提示が有効な条件は？|今日中に入金される|今日以降ならいつでもよい|provided that 以下が条件。provided はここでは「提供した」ではない。
wish・if only と後悔|今と違えばよいのに、は wish ＋ 過去形。過去の後悔は過去完了。if only は強い願い。hope は実現を期待する言い方。|Can you stay longer?|I wish:願い/*I could stay:実際は難しい/longer.:程度|もっと長くいられたらいいのに。|I wish I had stayed longer.|既に帰った後の後悔。|REG|The client wishes she [had kept] the receipt.|自然な読みは？|取っておかなかったことを後悔|今後保管するとの約束|wish と had kept は過去を変えたい気持ち。
if を省く倒置|改まった文では should、were、had を主語の前に出して if を省く。まず if を補って普通の語順に戻す。|What if I have a question?|*Should you need help,:もし必要なら/please call:お願い/me.:相手|お困りでしたらお電話ください。|If you need help, call me.|Had I known は If I had known、Were I you は If I were you と読める。|FAR|[Had costs risen], profit would have fallen.|どんな仮定？|原価が上がっていたら|原価上昇が確定したので|Had costs risen は If costs had risen。過去の仮定。
提案・要求の that 節|米国英語では suggest、recommend、require などが提案・要求を表すとき、that 節の動詞を主語にかかわらず原形にできる。|What's your suggestion?|I suggest:提案/*that he join:原形/us.:対象|彼にも参加してもらうのはどうでしょう。|He usually joins us.|事実なら he joins。要求の受動態なら that it be done。|AUD|The policy requires that each file [be reviewed].|これは何の記述？|レビューが必要という規定|レビュー完了の記録|requires that ＋ 主語 ＋ be reviewed は受け身の要求。
#compare|形容詞・副詞・比較|性質・程度・金額の差を正しくつかむ
形容詞と副詞の位置|形容詞は名詞を説明し、名詞の前や be などの後ろに置く。副詞は動作や程度、文全体を説明。fast のように同じ形もある。|How does she speak?|She:人/speaks:動作/*clearly.:話し方|彼女ははっきり話します。|Her explanation is clear.|clear は説明の性質。複数の形容詞なら a nice little red bag のように評価・大きさ・色の順が自然。|REG|Read the instructions [carefully].|carefully が説明するのは？|読む動作|指示書の種類|どのように読むかを表す副詞。形容詞なら careful。
感情の ed と ing|interested は興味を感じる側、interesting は興味を起こす側。人か物かで決めず、感情がどちらに向くかで選ぶ。|What do you think of the course?|I'm:感じる人/*interested:気持ち/in it.:対象|それに興味があります。|It's interesting.|それが興味を引く。bored と boring、confused と confusing も同じ。|TCP|The owner was [surprised] by the estimate.|驚いたのは？|所有者|見積書そのもの|surprised は感情を受ける側を表す。見積もりは驚きの原因。
頻度と副詞の位置|usually、often、never は一般動詞の前、be の後ろが基本。助動詞があれば最初の助動詞の後ろが多い。|Do you eat out?|I:主語/*often:頻度/eat out.:動作|よく外食します。|I'm usually at home.|be の後ろに置く形。never 自体に否定の意味がある。|AUD|Reviews [are usually] completed in May.|必ず5月に完了する？|通常は5月だが例外もあり得る|例外なく5月|usually は頻度で、always ほど強くない。
too / enough・so / such|too ＋ 形容詞は限度超え。形容詞 ＋ enough は十分。名詞なら enough time の順。so は形容詞・副詞、such は名詞のまとまりを強調。|Can you carry it?|It's:対象/*too heavy:限度超え/to carry.:できないこと|重すぎて運べません。|It's light enough to carry.|運べるほど軽い。so heavy と such a heavy box も比べよう。|REG|The file was [too large to upload].|結果は？|大きすぎてアップロード不可|十分大きいので可能|too ... to が程度と、できない動作を組にする。
原級比較と倍数|as ＋ 形容詞・副詞 ＋ as で同程度。twice や half を先頭に置くと比率。数は as many、量は as much。|Is this route expensive?|It costs:費用/*twice as much:2倍/as the other one.:基準|もう一方の2倍かかります。|It costs half as much.|基準の半分。not as cheap as は「同じほど安くはない」。|TCP|Plan A costs [twice as much as] Plan B. Plan B costs $60.|Aの費用は？|120ドル|30ドル|基準は後ろの B。60 の2倍で120。
比較級と差の強調|短い語は er、長い語は多くが more ＋ 形容詞。than の後ろが基準。much、far、a little を比較級の前に置き差を表す。|Which route is faster?|This route:対象/is much faster:差が大きい/*than that one.:基準|この道のほうがずっと速いです。|This route is a little faster.|差が小さい。good / well は better、bad は worse。|FAR|Expenses were $40 [lower than] last year.|40ドルとは？|前年との差額|今年の費用総額|lower than の直前が差額。前年より40ドル少ない。
最上級と順位|範囲内の端を示す。the ＋ est / most、逆側は least。one of the ＋ 最上級の後ろは複数名詞。|Why pick this one?|It's:対象/*the cheapest:最安/of the three.:範囲|3つの中で一番安いです。|It's one of the best options.|複数ある最良の選択肢の一つ。second best は2番目。|TCP|Select the plan with [the lowest total cost].|選ぶのは？|総費用の最小の案|単年利益の最大の案|lowest が修飾するのは total cost。比較する尺度にも注意。
連動する比較と変化|the ＋ 比較級を二つ並べると、一方に応じてもう一方が変わる。比較級 and 比較級は同じ方向への変化。|Should we leave early?|*The sooner:先に変わる量/we leave,:行動/the better.:連動する評価|出発は早ければ早いほどいいです。|It's getting colder and colder.|こちらはどんどん寒くなる。|TCP|[The higher the fee], the lower the net return.|手数料が上がると？|純収益は下がる|純収益も上がる|higher と lower が逆方向。二つの the は連動を示す。
上下限と境界値|at least は下限を含む。more than は含まない。at most / no more than は上限を含み、less than は含まない。|How many do we need?|We need:必要/*at least:下限を含む/three.:境界|最低3つ必要です。|We need more than three.|3つちょうどは足りない。数えられる個数の「未満」は fewer than もよく使う。|REG|The fee is [no more than $50].|50ドルちょうどは条件内？|含まれる|含まれない|no more than は最大50。50以下を含む。
差額 by と到達点 to|変化量は by、変化後の数は to、出発値は from。パーセントの相対変化と、率どうしの差のポイントを分ける。|How much did the price go up?|It went up:増加/*by five dollars:差額/to twenty.:到達点|5ドル上がって20ドルです。|It went up from five to twenty.|こちらは5から20で、増加は15。|FAR|The rate rose [from 4% to 6%].|上昇幅をポイントで表すと？|2ポイント|6ポイント|6−4＝2ポイント。元の4%に対する相対増加率は50%。
#prep|前置詞と句動詞|時間・位置・取引の方向をイメージする
場所の at / on / in|at は地点、on は面への接触、in は中。実際の大きさより場所をどう捉えるかで選ぶ。|Where are you?|I'm:誰が/*at:地点/the station.:場所|駅にいます。|I'm in the station.|駅構内にいることに注目。on the platform はホーム上。|REG|The form is [in the folder] on the desk.|書類はどこ？|机上のフォルダーの中|フォルダーの上|in は中。on the desk はフォルダーの位置を補う。
時刻・日・期間の at / on / in|時刻は at、曜日や特定の日は on、月・年は in。this、next、last を付けた時の表現には通常前置詞を置かない。|When's the meeting?|It's:予定/*on Monday:曜日/at ten.:時刻|月曜の10時です。|It's in May.|in the morning でも、特定の朝は on Monday morning。|TCP|The option expires [on March 1] at noon.|いつ期限が来る？|3月1日の正午|3月末日の正午|on のすぐ後ろは特定の日、at noon は時刻。
by と until|by はその時点までに一度完了すればよい締切。until は状態や動作がその時点まで続く。not ... until はそこまで起きない。|When do you need it?|Please send:依頼/it:対象/*by Friday.:締切|金曜までに送ってください。|I'll be here until Friday.|金曜までここにいるという継続。|REG|The office will not open [until noon].|正午前は？|まだ開かない|既に開いている|not ... until で開始をその時まで否定する。
期間の for / during / within|for は継続の長さ、during は出来事を包む期間、within はその幅を超えない期限。while の後ろは通常、文。|When will you reply?|I'll reply:返事/*within:期限内/two days.:長さ|2日以内に返信します。|I slept for two hours during the flight.|2時間が長さ。フライトがその時間を包む。|AUD|The issue arose [during the audit].|分かるのは？|監査期間中に起きた|監査中ずっと続いた|during は発生した期間を示す。継続時間までは示さない。
移動・起点・経由|from は出発、to は行き先、into は中への移動、through は通過、across は反対側へ渡るイメージ。|How do you get there?|I walk:動作/*through the park:経由/to work.:目的地|公園を通って職場まで歩きます。|I walk across the bridge.|橋の反対側まで渡る。into the building なら建物に入る。|FAR|Cash moved [from A to B].|受け取ったのは？|B|A|from 側を出て to 側に入る。
to と for・相手と目的|to は到着する相手、for は利益を受ける人や目的を示しやすい。pay A for B なら支払先は A、対価の対象は B。|Is that coffee yours?|I bought:行動/it:物/*for you.:受益者|あなたのために買いました。|I handed it to you.|実際に手渡した到達先が you。|TCP|The buyer paid $500 [to Lee for equipment].|Lee が受け取ったのは？|500ドル|設備そのもの|to Lee が支払先、for equipment が購入対象。
by / with・of の関係|受け身の行為者は by、使った道具は with。of は所属や中身を後ろから補う。方法を by ＋ ing で言うこともできる。|How did you open it?|I opened:動作/it:対象/*with a key.:道具|鍵で開けました。|It was opened by Alex.|Alex が行為者。by using a key なら手段。|REG|A copy of the agreement was signed [by the owner].|署名者は？|所有者|必ず契約書の作成者|of は何の写しか、by は誰が署名したかを導く。
動詞・形容詞と前置詞|depend on、belong to、be responsible for などは前置詞までまとめて覚える。後ろは名詞・代名詞・動名詞。|Who handles the budget?|I'm:主語/*responsible for:担当/the budget.:範囲|予算を担当しています。|It depends on the budget.|depend の相手は on。discuss the budget のように前置詞のない動詞もある。|TCP|The decision [depends on] the sale price.|決定を左右するものは？|売却価格|申告書の枚数|on 以下に判断のよりどころが続く。
分離できる句動詞|turn off、put off、look up は短い名詞なら間にも後ろにも置ける。it や them なら動詞と小辞の間に入れる。|The light is still on.|Please turn:動詞/*it:代名詞は中/off.:小辞|消してください。|Please turn off the light.|名詞なら turn the light off も可。turn off it にはしない。|REG|Look the rule [up] before filing.|申告前の作業は？|規則を調べる|規則を撤廃する|look up で調べる。目的語 the rule が間に入った。
分離しないまとまり|look into、look after、run out of の目的語は最後。前置詞につながる相手を途中へ動かさない。|What about the issue?|I'll:意志/*look into:調べる/it.:対象|その件は私が調べます。|I'll look after it.|after なら面倒を見る、管理する。目的語の位置は同じ。|AUD|Follow up on [the discrepancy].|追って調べる対象は？|不一致|監査の全手順|follow up on はひとまとまり。on の後ろに確認対象が来る。
#speech|話し言葉と強調|自然な省略・言い直し・強調で会話を続ける
短縮形と聞き分け|'s は is または has、'd は would または had。直後が原形なら would、完了の過去分詞なら had というように後ろも聞く。|Is Sam here?|*He's:he has/already left:既に出た/for work.:行き先|もう仕事に出かけました。|He's at work.|場所を続けるこちらは he is。書類では短縮しない形も読めるようにする。|TCP|She said [she'd sold] the asset.|she'd を展開すると？|she had|she would|sold はここでは過去分詞。would なら sell が続く。
省略と短い返事|直前の質問と共有する部分を省く。会話では必要な情報だけで返せる。正式な文章で主語や動詞を落とすと意図が伝わらないこともある。|When can we meet?|*After:時間の関係/lunch,:いつ/maybe?:控えめに|お昼の後はどうですか？|Maybe we can meet after lunch.|会うことは質問から分かるので省けた。|REG|Who signed the form? [The owner.]|補える動詞は？|signed|received|質問の signed the form が省略され、主語だけで答えている。
代用の do / so / neither|同じ動作は do、内容は so で代用できる。肯定への同意なら So ＋ 助動詞 ＋ 主語、否定なら Neither ＋ 助動詞 ＋ 主語。|I work from home.|*So:私も/do:同じ動作/I.:主語|私もです。|Neither do I.|I don't work from home. への同意。I think so. は「そう思う」。|AUD|Lee did not sign the letter, and [neither did Jo].|Jo は署名した？|しなかった|した|neither が否定を引き継ぐ。did は sign の代用。
丁寧な依頼と mind|Would you mind ＋ ing は「〜するのは嫌ですか」。了承するときは Not at all. や Sure, no problem. が明快。|It's noisy in here.|*Would you mind:丁寧な依頼/closing:動名詞/the door?:対象|ドアを閉めていただけますか？|Would you mind if I closed the door?|こちらは自分が閉めてもよいか許可を求める。|REG|Would you mind [sending a copy]?|依頼しているのは？|写しを送ること|写しを破棄すること|mind の後の動名詞が相手にしてほしい動作。
控えめな提案と聞き返し|I was wondering if ... は依頼を和らげる言い出し。do you mean ...? は相手の意図を確認する。過去形でも今のお願いに使える。|How can I help?|*I was wondering:前置き/if we could:控えめに/move the meeting.:希望|会議をずらせないかと思いまして。|Do you mean we should meet later?|相手が遅くしたいのか確認している。|TCP|I was wondering [if we could compare the plans].|話し手の意図は？|比較をお願いしたい|比較の完了を報告したい|過去進行形はここでは遠慮を表す前置き。
話をつなぐ表現|actually は訂正や意外な情報、I mean は言い直し、by the way は話題転換。well は少し考えてから答える合図にもなる。|So you're free on Friday?|*Actually,:訂正/I'm busy:返答/on Friday.:いつ|実は金曜は忙しいんです。|I mean, I'm free on Thursday.|言いたかった内容を言い直している。actually は「現在」ではない。|REG|The client [actually] paid in May, not March.|実際の支払月は？|5月|3月|actually が訂正の合図。not March で3月を否定。
過去の習慣と慣れ|used to ＋ 原形は以前の習慣や状態。be used to ＋ 名詞 / ing は今慣れていること。get used to なら慣れていく変化。|Do you still live here?|I:主語/*used to live:以前の状態/here.:場所|前はここに住んでいました。|I'm used to living here.|住むのに慣れている。過去に何度もした行動は would でも描写できる。|TCP|The tenant [used to rent] the property.|言及しているのは？|以前の賃借|賃借に慣れたこと|used to の直後が原形 rent なので過去の状態。
強調の do と強調構文|肯定文でも do / does / did を原形の前に置くと強く主張できる。It is ... that や What ... is なら特定の部分を際立たせる。|Did you forget to call?|I:誰が/*did call:本当にした/you.:相手|ちゃんと電話しましたよ。|It was you that I called.|強調する対象は you。What I need is time. なら必要なものを後ろで示す。|FAR|It was [the buyer] that paid the fee.|支払者として強調されたのは？|買い手|売り手|It was と that に挟まれた要素が焦点。
否定語の前置と倒置|never、rarely、only then などを強調して文頭へ出すと助動詞が主語の前へ動く。疑問ではない。会話では通常語順でも十分。|Have you seen this before?|*Never have:強調と倒置/I:主語/seen this before.:動作|こんなもの、今まで一度も見たことがありません。|I've never seen this before.|通常語順の会話表現。Only then did I notice. はその時初めて気づいたという強調。|AUD|[Rarely does] this control fail.|作動しない頻度は？|まれ|毎回|does が前でも質問ではない。Rarely が頻度の低さを表す。
感嘆と否定の言い換え|What ＋ 名詞のまとまり、How ＋ 形容詞・副詞で驚きを示す。can't ... enough はいくらしても十分でないという強い気持ち。|We finished early!|*What:感嘆/a nice:どんな/surprise!:何が|なんとうれしい驚きでしょう！|How nice that is!|How の後ろに形容詞。I can't thank you enough. は深い感謝。|TCP|We [cannot stress enough] the need to plan.|計画の必要性をどう捉えている？|強く重視している|重要ではないと否定している|強調してもし足りないほど、という意味。
#exam|USCPAの設問を読む|例外・数量・時点・指示語を見落とさない
EXCEPT と NOT|all ... except は原則に入らない一つを探す。設問の NOT、least、except を先に確認し、何を選ぶか日本語で言い直す。|Is everyone coming?|Everyone:全体/*except Sam:例外/is coming.:動作|サム以外は全員来ます。|Only Sam is coming.|only はサムに限定。except とは選ぶ側が入れ替わる。|AUD|All files were reviewed [except File B].|未確認なのは？|ファイルB|ファイルB以外|except の直後が reviewed の例外。NOT reviewed を探すのと同じ。
部分否定と全否定|not all は「すべてとは限らない」。none は一つもない。not necessarily は必ずしもそうではない。not both は少なくとも一方が違う。|Did everyone agree?|*Not everyone:全員ではない/agreed:動作/with us.:相手|全員が私たちに賛成したわけではありません。|No one agreed with us.|こちらは賛成がゼロ。not always も「いつもとは限らない」。|REG|[Not all] expenses were approved.|確実に言えるのは？|未承認が少なくとも1件ある|全件未承認と確定|全部が承認されたという主張を否定。承認された件数は不明。
either / neither と相関表現|either A or B は選択、neither A nor B は両方を否定、both A and B は両方。not only A but also B は B も加える。|Can we meet on either day?|*Neither day:どちらの日も/works:都合がつく/for me.:誰に|どちらの日も都合がつきません。|Either day works for me.|こちらはどちらの日でもよい。|TCP|[Neither] the fee [nor] the deposit was refunded.|返金されたものは？|どちらも返金なし|手数料だけ|neither と nor の間と後ろの両方が否定される。
as of と for the year ended|as of はある日の写真、for the year ended はその日までの1年間の動き。残高の時点と期間の合計を区別する。|When did the new hours start?|*As of Monday,:基準日/we open:営業開始/at nine.:時刻|月曜から9時開店です。|We were open for five hours.|for の後ろは長さ。as of は変更の開始にも基準時点にも使う。|FAR|Report cash [as of December 31], not receipts for the year.|必要な数値は？|12月31日時点の現金残高|年間の現金受取合計|as of が時点を指定。for the year は期間の流れ。
prior to / subsequent to|prior to はそれより前、subsequent to は後。as soon as のような節と違い、to の後ろには名詞か ing を置く。|When should I call?|Please call:依頼/*before:より前/the meeting.:基準|会議前に電話してください。|Please call after the meeting.|前後関係が逆。prior to the meeting は before the meeting の改まった形。|FAR|Cash was received [subsequent to year-end] for work completed prior to year-end.|入金したのは？|期末後|期末前|subsequent to が入金を説明。prior to は作業の完了にかかる。
respectively と対応関係|respectively は前後のリストを同じ順で一対一に結ぶ。both は両方、each はそれぞれに同じ記述を当てはめる。|How old are your nephews?|Leo and Kai:人の順/are six and eight,:年齢の順/*respectively.:順番に|レオとカイはそれぞれ6歳と8歳です。|They are both eight.|both なら2人とも8歳。会話では Leo is six and Kai is eight. も自然。|FAR|A and B cost $30 and $50, [respectively].|Bの原価は？|50ドル|30ドル|B は2番目なので対応する金額も2番目。
net of / including / excluding|net of は指定額を差し引いた後の数、including は含み、excluding は含まない。既に控除された数字から二度引かない。|Is that the total price?|It's:合計は/ten dollars,:いくら/*including tax.:含むもの|税込み10ドルです。|It's ten dollars before tax.|こちらは税抜きで10ドル。|FAR|Sales were $900, [net of $100 in returns].|返品控除後の売上は？|900ドル|800ドル|net of は既に差し引いた表示。900からさらに引かない。
to the extent that と超過額|to the extent that は「〜する範囲で」。the amount by which A exceeds B は A が B を上回る差。対象全額と区別する。|How far over budget are we?|We're:状態/*over budget:超過/by ten dollars.:幅|予算を10ドル超えています。|We're ten dollars under budget.|こちらは予算より10ドル少ない。|TCP|Find [the amount by which] $120 exceeds $90.|求めるのは？|30ドル|120ドル|120が90を超える幅。by which が差を受ける。文脈が to the extent that A exceeds B なら超える範囲に注目。
受動の省略と条件付き指示|when / if ＋ 過去分詞は主語と be を補って読む。unless otherwise stated は「別に記載がない限り」の定型。|Can I take a copy?|Please take:お願い/one:対象/*if needed.:必要なら|必要なら1部取ってください。|Please take one if it is needed.|省かれた it is を戻した形。|REG|[Unless otherwise stated], use the amounts shown in Table A.|別の指示がないときは？|表Aを使う|表Aは使わない|otherwise stated は別の指示が示されている場合。原則は主節にある。
長文の主節と挿入・名詞化|両側のコンマやダッシュに挟まれた補足を一度外す。名詞化された review、approval などの内容を動詞に戻して誰が何をするか確認する。|Is the plan final?|The plan,:主語/*in my view,:挿入/needs work.:中心の判断|私の考えでは、その計画は手直しが必要です。|I think we need to revise the plan.|needs work の中身を revise と言い直した。|AUD|The review of invoices, which began in May, [was completed] in July.|完了したのは何月？|7月|5月|主語は review、述部は was completed in July。which 節は開始時期の補足。
`.trim();

export const chapters = [], lessons = [];
for (const line of source.split('\n')) {
  if (line.startsWith('#')) {
    const [key,title,goal]=line.slice(1).split('|');
    chapters.push({key,title,goal,units:[],index:chapters.length});
    continue;
  }
  const ch=chapters[chapters.length-1];
  const [title,rule,cue,phrases,ja,alt,compare,subject,passage,question,right,wrong,why]=line.split('|');
  const parts=phrases.split('/').map(p=>{
    const [en,role]=p.replace(/^\*/,'').split(':');
    return {en,role,focus:p.startsWith('*')};
  });
  const en=parts.map(p=>p.en).join(' ');
  const item={id:ch.key+'-'+(ch.units.length+1),no:lessons.length+1,chapter:ch.index,title,rule,cue,parts,ja,en,alt,compare,subject,passage,question,right,wrong,why};
  lessons.push(item);
  ch.units.push(item);
}

// A transfer task per lesson. These are examples, never the only acceptable utterance.
const turns=`
What do you usually order?|サンドイッチを注文すると答える|I order a sandwich.
When do you get to work?|8時半に着くと答える|I arrive at eight thirty.
Are you ready to order?|まだ準備ができていないと伝える|I'm not ready yet.
How about meeting at eight?|早すぎるようだと伝える|That sounds too early.
I'll take some photos.|写真を送ってほしいと頼む|Please send me the photos.
Should I turn the lights off?|照明はつけたままにしてと伝える|Please keep the lights on.
Is there anywhere to sit?|窓際に席が2つあると言う|There are two seats by the window.
How far is the station?|ここから徒歩10分と答える|It's a ten-minute walk from here.
What does your friend do?|銀行で働いていると答える|My friend works at a bank.
Which bag is yours?|椅子の上にあるかばんが自分のだと伝える|The bag on the chair is mine.
I can talk after lunch.|2時は空いているか聞く|Are you free at two?
I saw Ken this morning.|彼に話しかけたか尋ねる|Did you talk to him?
Did you get my message?|受け取っていないと伝える|I didn't get it.
Let's have lunch.|どの店がいいか聞く|Which restaurant do you prefer?
Someone sent you a package.|誰が送ったのか尋ねる|Who sent it?
I run before work.|何分間走るか尋ねる|How long do you run?
We have some time.|一緒にコーヒーを飲もうと提案する|Let's get some coffee.
The meeting is tomorrow.|10時からだよねと確認する|It starts at ten, doesn't it?
Didn't you call her?|実際に電話したと答える|Yes, I did.
I need a copy.|紙とデジタルのどちらか尋ねる|Do you want a paper copy or a digital one?
How do you start your day?|毎朝ニュースを読むと答える|I read the news every morning.
Are you busy?|今レポートを書いていると答える|I'm writing a report right now.
When did you see her?|先週会ったと伝える|I saw her last week.
What were you doing at noon?|お昼を食べているところだったと言う|I was having lunch.
Someone's at the door.|ドアに自分が出るとその場で申し出る|I'll answer the door.
Any plans for Saturday?|友達とランチの約束があると言う|I'm having lunch with a friend.
Have you been to New York?|2回行ったことがあると答える|I've been there twice.
How long have you been studying?|今朝からずっとと答える|I've been studying since this morning.
Did you catch the start of the movie?|着いた時には始まっていたと言う|It had already started when I arrived.
Will the report be ready by noon?|それまでに書き終えている見込みと答える|I'll have finished it by then.
Can I help you?|情報が少し必要と伝える|I need some information.
Do you have a question?|アイデアが一つあると言う|I have an idea.
Do you like tea?|昨日出たお茶が気に入ったと限定して言う|I liked the tea we had yesterday.
Whose laptop is this?|同僚のだと伝える|It's my colleague's laptop.
Who designed your website?|自分でデザインしたと強調する|I designed it myself.
Which shoes do you like?|黒いほうがいいと言う|I like the black ones.
I'm hungry.|サンドイッチを勧める|Would you like a sandwich?
How much time do we have?|時間は少しあると言う|We have a little time.
When do you go to the gym?|土曜は毎週行くと言う|I go every Saturday.
Was one sandwich enough?|もう一つほしいと伝える|I'd like another one.
Who can join the call?|自分は午後なら参加できると答える|I can join this afternoon.
Need a hand?|この数字を確認してほしいと丁寧に頼む|Could you check these numbers?
Is a paper copy required?|印刷しなくてよいと答える|You don't have to print it.
I haven't slept well.|少し休むよう勧める|You should get some rest.
Where's Ken?|まだ職場かもしれないと答える|He might still be at work.
I can't find my keys.|家に忘れたかもと推測してあげる|You might have left them at home.
Coffee or tea?|紅茶を丁寧に希望する|I'd like some tea, please.
When did they deliver it?|今朝配達されたと答える|It was delivered this morning.
Is the room ready?|まだ清掃中だと伝える|It's still being cleaned.
When will the train arrive?|正午到着の見込みと伝える|It's expected to arrive at noon.
What did you decide?|英語を勉強することにしたと言う|I decided to study English.
Why are you here?|友達に会うために来たと言う|I came to meet a friend.
What do you enjoy?|泳ぐのが好きだと伝える|I enjoy swimming.
Why did you stop?|写真を撮るために立ち止まったと言う|I stopped to take a photo.
What did you ask Sam to do?|待つように頼んだと答える|I asked Sam to wait.
I'm stuck.|手伝わせてと申し出る|Let me help you.
Your hair looks great!|昨日切ってもらったと言う|I got my hair cut yesterday.
Which woman is Mia?|ドアのそばに立っている人と答える|The woman standing by the door is Mia.
How did you find the café?|散歩中にその店に気づいたと伝える|Walking down the street, I noticed it.
Why do you practice every day?|毎日話すことが大事だと答える|It's important to speak every day.
Did you finish the report?|書いたがまだ送っていないと言う|I wrote it, but I haven't sent it yet.
Why did you stay home?|雨が降っていたからと文で答える|I stayed home because it was raining.
How was the restaurant?|混んでいたけれど楽しかったと言う|Although it was crowded, I had a good time.
When will you let me know?|分かり次第すぐ電話すると約束する|I'll call as soon as I know.
Will the store be open?|開いているかどうか分からないと答える|I don't know whether it'll be open.
Can I help?|何時に閉店するか丁寧に聞く|Could you tell me what time you close?
Which report did you read?|昨日送ってくれたものと答える|I read the report you sent yesterday.
Who recommended this place?|近くに住んでいる友人のケンだと補足を入れて答える|Ken, who lives nearby, recommended it.
Is this your office?|ここが働いている場所だと言う|This is where I work.
What did she say?|忙しいと言っていたと伝える|She said she was busy.
What if we finish early?|早く終われば外食しようと提案する|If we finish early, let's eat out.
What would you do with a day off?|もし休みなら海に行くと言う|If I had a day off, I'd go to the beach.
Did you know about the party?|知っていたら行ったのにと言う|If I'd known, I would have gone.
Why are we late?|早く出ていたら今頃着いていると言う|If we'd left earlier, we'd be there now.
Are you coming tomorrow?|仕事にならない限り行くと言う|I'll come unless I have to work.
Can we leave early?|仕事が終わる場合に限ると答える|We can leave early only if we finish our work.
Why bring cash?|カードが使えない場合に備えると言う|I'll bring cash in case they don't take cards.
Why are you upset?|もっと早く聞いておけばよかったと言う|I wish I had asked earlier.
What should I do if I'm late?|遅れそうなら電話をと丁寧に伝える|Should you be delayed, please call me.
How should we handle it?|彼女が主導するよう提案する|I suggest that she take the lead.
How does he drive?|注意深く運転すると答える|He drives carefully.
How was the lecture?|少し混乱したと自分の気持ちを言う|I was a little confused.
Do you cook?|たいてい家で料理をすると言う|I usually cook at home.
Can you read this?|字が小さすぎて読めないと言う|The print is too small to read.
Is this as fast as the train?|電車ほど速くないと答える|It's not as fast as the train.
Is the new model better?|ずっと軽いと答える|It's much lighter than the old one.
How was the trip?|今までで最高の旅行の一つと言う|It was one of my best trips.
Is practice worth it?|練習するほど上達するよと伝える|The more you practice, the better you get.
How much can we spend?|多くても50ドルと言う|We can spend at most fifty dollars.
What happened to the price?|3ドル下がって12ドルになったと言う|It fell by three dollars to twelve.
Where's my phone?|机の上だと言う|It's on the desk.
When are we meeting?|金曜の3時と言う|We're meeting on Friday at three.
Are you leaving now?|6時までここにいると答える|I'll be here until six.
How long were you there?|3週間滞在したと言う|I stayed for three weeks.
How did you get here?|駅から歩いたと伝える|I walked here from the station.
What did you do with the file?|マネージャーに送ったと答える|I sent it to my manager.
Who made this cake?|妹が作ったとケーキを主語に答える|It was made by my sister.
Can we go hiking?|天気次第だと言う|It depends on the weather.
What about the meeting?|延期しようと代名詞を使って言う|Let's put it off.
Can you take care of the dog?|世話を引き受けると答える|I'll look after it.
Is Ken busy?|たった今仕事が終わったところと答える|He's just finished work.
Where should we meet?|駅で、と短く答える|At the station.
I don't drive.|自分も運転しないと同意する|Neither do I.
It's hard to hear you.|もう少し大きい声でと丁寧に頼む|Would you mind speaking a little louder?
How can I help?|予約を変更できないか控えめに尋ねる|I was wondering if I could change my reservation.
You're from Tokyo, right?|実は大阪出身だと訂正する|Actually, I'm from Osaka.
Is it hard to get up early?|早起きには慣れていると言う|I'm used to getting up early.
You didn't send it, did you?|確かに送ったと強調して答える|I did send it.
Have you ever heard that sound?|一度もないと Never から強調する|Never have I heard that sound before.
Look at the sunset!|なんて美しい景色と感嘆する|What a beautiful view!
Are you open every day?|月曜以外は毎日と文で答える|We're open every day except Monday.
Do you like all the options?|全部が好きというわけではないと言う|I don't like all of them.
Coffee or tea?|どちらでもいいと伝える|Either one is fine.
When did the new fee start?|4月1日から20ドルだと答える|As of April first, the fee is twenty dollars.
Should I send it now?|会議後に送ってと伝える|Please send it after the meeting.
What did the book and pen cost?|順に10ドルと2ドルと伝える|The book and pen cost ten dollars and two dollars, respectively.
Does that price include delivery?|送料別で30ドルと伝える|It's thirty dollars, excluding delivery.
Are we within budget?|予算を15ドル下回っていると言う|We're under budget by fifteen dollars.
Do I have to print it?|必要なときだけ印刷してと答える|Print it only if needed.
Can we submit this proposal?|自分の考えでは修正が必要だと挿入して答える|The proposal, in my view, needs revision.
`.trim().split('\n');
if (turns.length!==lessons.length) throw Error('Check speaking task count');
lessons.forEach((l,i)=>{[l.prompt,l.task,l.sample]=turns[i].split('|')});

// Preserve the English-first attempt. Show these only on demand after an answer.
const readings=`
会社は社債を発行した。
5月に売上高が8%減少した。
証拠が不十分だ。
6月に借入金の返済が期限を過ぎた。
依頼人が申告書の作成者に領収書を渡した。
チームは、記録に不備があると判断した。
未決済の小切手が2枚ある。
今日中に計画を変更するには、もう遅すぎる。
未解決項目の一覧は長い。
2つの箱に入っていた部品の原価は合計80ドルだった。
残高は正しいですか。
依頼人は申告書に署名しましたか。
会社はその売上を記録しなかった。
どの選択肢が最も費用を削減しますか。
誰がその仕訳を承認しましたか。
いくら利息が支払われましたか。
関係する2つの書類を選んでください。
依頼人はまだ申告していませんよね。
「確認しなかったのですか」「いいえ、確認しました」
支払期限は5月ですか、それとも6月ですか。
その店は毎月帳簿を締める。
チームは統制をテストしているところだ。
発行体は昨年、その社債を売却した。
警報が鳴ったとき、監査人は現金を数えていた。
パートナーたちはその不動産を売却する予定だ。
申告の受付は次の月曜日に始まる。
依頼人は申告書をまだ提出していない。
私たちは4月からファイルの確認を続けている。
年度が終わる頃には、会社は借入金を返済していた。
7月には、所有者がその株式を保有して1年になる。
監査人はさらに証拠を必要としている。
申告書の作成者が期限の延長を申請した。
この借入金の利息を再計算してください。
依頼人の資金繰り予測を確認してください。
所有者たちは自分たちに賞与を支払った。
この残高を前年の残高と比較してください。
納税者は税額控除を一つも申請しなかった。
例外はほとんど見つからなかった。
パートナーは各自別々の口座を持っている。
2枚の書類のうち、片方には署名があり、もう片方は空欄だった。
この誤りは利益に影響する可能性がある。
署名済みの書類を見せていただけますか。
この方針では、担当者はファイルを印刷する必要がない。
依頼人はどの選択肢を検討すべきですか。
来四半期に見積もりが変わる可能性がある。
確認前に誤りが生じた可能性がある。
所有者は設備を購入するよりリースしたいと考えている。
その株式を発行したのはデルタ社だ。
金曜までにその書類に署名する必要がある。
売上高は5%増加すると予想されている。
所有者はその株式を譲渡する予定だ。
チームは金額を確かめるために領収書を調べた。
会社は二重払いを避けた。
アシスタントは忘れずに手紙を送った。
依頼人は申告書を修正するよう作成者に頼んだ。
マネージャーはアシスタントに合計額を確認してもらった。
会社は建物を鑑定してもらった。
6月に受け取った金額だけが含まれる。
統制をテストした後、監査人はメモを書いた。
両方の案を比較することが重要だ。
契約書を調べ、日付を確認してください。
原価が上昇したため利益が減少した。
標本は小さかったものの、誤りが2件見つかった。
事務所は書類を受け取った後で返信する。
売却があったかどうかを判定してください。
会社がいくら支払ったかを算定してください。
6月に引っ越した依頼人が住所を更新した。
昨日修正されたその報告書が最終版だ。
買い手が何を受け取ったか特定してください。
所有者は、代金を既に支払っていたと言った。
5月に売却が成立すれば、所有者は6月に現金を受け取る。
仮に原価がもっと低ければ、利益はいくらになりますか。
もっと早く誤りが見つかっていたら、何が変わっていましたか。
彼女がその株式を手放していなければ、今も保有しているだろう。
依頼人の同意がない限り、その書類を送らないでください。
承認された場合に限り、ファイルを開示してください。
今日中に入金があれば、提示した条件は有効だ。
依頼人は、領収書を取っておけばよかったと思っている。
原価が上がっていたら、利益は減っていただろう。
この方針は、各ファイルのレビューを求めている。
指示をよく読んでください。
所有者は見積もりを見て驚いた。
レビューは通常5月に完了する。
ファイルが大きすぎてアップロードできなかった。
A案の費用はB案の2倍だ。B案の費用は60ドルだ。
費用は前年より40ドル少なかった。
総費用が最も低い案を選んでください。
手数料が高いほど純収益は低い。
手数料は高くても50ドルだ。
率は4%から6%に上昇した。
書類は机の上にあるフォルダーの中にある。
その選択権は3月1日の正午に失効する。
事務所は正午まで開かない。
監査期間中にその問題が生じた。
現金がAからBへ移動した。
買い手は設備の代金としてリーに500ドルを支払った。
契約書の写しに所有者が署名した。
決定は売却価格に左右される。
申告前にその規則を調べてください。
その不一致について追加調査をしてください。
彼女は、その資産を既に売却したと言った。
「その書類に署名したのは誰ですか」「所有者です」
リーはその手紙に署名せず、ジョーも署名しなかった。
写しを送っていただけますか。
両案を比較できないかと思いまして。
依頼人が実際に支払ったのは3月ではなく5月だ。
その借主は以前、その物件を借りていた。
その手数料を支払ったのは買い手だ。
この統制が機能しないことはまれだ。
計画の必要性はいくら強調してもし過ぎることはない。
ファイルBを除くすべてのファイルがレビューされた。
すべての費用が承認されたわけではない。
手数料も預け金も、どちらも返金されなかった。
年間の現金受取額ではなく、12月31日時点の現金残高を報告してください。
期末前に完了した作業について、期末後に現金を受け取った。
AとBの原価は順に30ドル、50ドルだ。
返品100ドルを差し引いた後の売上高は900ドルだった。
120ドルが90ドルを上回る金額を求めてください。
別の指示がない限り、表Aに示された金額を使用してください。
5月に始まった請求書のレビューは、7月に完了した。
`.trim().split('\n');
if (readings.length!==lessons.length) throw Error('Check translation count');
lessons.forEach((l,i)=>l.meaning=readings[i]);
