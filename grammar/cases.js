// Original reading exercises. Each prompt is answered using only the supplied facts.
export const cases = `
FAR|決算日の前後|115|A machine was delivered on December 28. Payment was made [on January 4 of the following year]. The invoice was dated December 20.|Which event occurred after year-end on December 31?|Payment|Delivery|Issuance of the invoice|12月31日より後の出来事を選ぶ。請求日は12月20日、納入は28日、支払いは翌年1月4日。was made の主語は Payment。|after year-end
FAR|金額の取り違え|117|The company reported sales of $8,000, [net of returns of $500]. In addition, the company received a loan of $3,000.|What amount of sales was reported after returns?|$8,000|$7,500|$11,000|返品を引いた後の売上高は8,000ドル。500をさらに引かない。In addition からは別の取引で、借入金は質問の対象外。|net of
FAR|二つの残高と対応|116|The balances of Accounts X and Y were [$600 and $900, respectively], as of June 30. Both balances increased by $50 in July.|What was the balance of Account Y on June 30?|$900|$600|$950|Y は2番目なので900ドル。問われているのは6月末。7月の増加を加えた950ドルではない。|respectively
REG|本人の同意と例外|75|The client agreement says, “Do not release any records [unless the client gives written consent].” The client has given verbal consent only.|Under this agreement, which statement is correct?|The records may not be released yet.|Verbal consent is sufficient.|The records have already been released.|この契約の文面では書面の同意がない限り開示しない。口頭での同意しかないため条件を満たしていない。実際の法令の判定は行わない。|unless
REG|代理人の依頼|55|On May 2, Ava [asked her agent to send] the signed agreement to Lee by May 5. The agent sent it on May 4.|Who was asked to send the agreement?|Ava’s agent|Ava|Lee|asked と to send に挟まれた人が送付を頼まれた。Ava が依頼主で、Lee は送付先。期限と発送実績は別。|asked
REG|例外を一つ選ぶ|111|The preparer received the wage statement and the bank statement. [The receipt is still missing]. The client expects to send it tomorrow.|All of the following have been received EXCEPT which item?|The receipt|The bank statement|The wage statement|届いたものを除外する。まだない領収書が正解。it は the receipt を指し、送付は明日の見込み。|EXCEPT
TCP|上限を含むか|89|For this exercise, compare the plans using cash outlays only. The owner wants to spend [no more than $4,000]. Plan A costs $4,000. Plan B costs $4,200.|Which plan meets the owner's limit?|Plan A only|Both plans|Neither plan|上限4,000ドルはその額ちょうどを含む。A は上限と同額、B は200ドル超過。|no more than
TCP|仮の売却と保有継続|74|Lee sold the shares last year. [Had Lee kept them], Lee would now hold 200 shares. No other shares were purchased.|Which quantity is hypothetical?|The 200 shares mentioned in the second sentence|The number of shares bought after the sale, stated as zero|Both quantities are actual holdings.|Had Lee kept は If Lee had kept。現実では昨年売却しているため、現在の200株は仮定した場合の保有数。|Had Lee kept
TCP|どの差額を比べるか|118|Plan A requires an initial payment of $700 and Plan B requires $900. Both also require annual fees. [Disregard annual fees] for this comparison.|By how much does the initial payment for Plan B exceed that for Plan A?|$200|$700|$900|that は initial payment を指す。B が A を上回る幅は900−700。年会費は考慮しないよう指定されている。|by how much
AUD|修飾の長い主語|120|The list of invoices, which the assistant had prepared in March, [was reviewed by the manager in April]. The assistant filed the list in May.|Who reviewed the list, and when?|The manager in April|The assistant in March|The assistant in May|コンマの間を外すと The list was reviewed by the manager in April。作成・確認・保管は別の作業。|was reviewed
AUD|進行中と完了の区別|49|At noon, ten requests [had been sent]. Four more were being prepared, and two had been canceled. No replies had arrived.|How many requests had already been sent by noon?|10|14|16|送付済みは完了の受動態の10件。準備中4件と取消済み2件を足さない。返信件数を問う文でもない。|had been sent
AUD|最も根拠の薄い記述|87|The memo says the team [may expand the sample] if another exception is found. One exception has been documented. The team has not decided whether to expand testing.|Which statement is LEAST supported by the memo?|The team has decided to expand testing.|An exception has been documented.|An expansion is possible.|最も根拠が弱いものを選ぶ。may は可能性にとどまり、最後の文はまだ決めていないと明記している。|LEAST
`.trim().split('\n').map((s,i)=>{
 const [subject,title,no,passage,question,right,wrong,other,why,signal]=s.split('|');
 return {id:'case-'+(i+1),subject,title,no:+no,passage,question,right,wrong,other,why,signal};
});
const translations=`
機械は12月28日に納入され、代金は翌年1月4日に支払われた。請求書の日付は12月20日だ。12月31日の期末より後に起きたのはどの出来事か。
会社は返品500ドルを差し引いた売上高8,000ドルを報告した。さらに3,000ドルの融資を受けた。返品控除後の売上高として報告した金額はいくらか。
6月30日時点の勘定XとYの残高は、それぞれ600ドル、900ドルだった。7月に両方の残高が50ドルずつ増加した。6月30日のYの残高はいくらか。
依頼人との契約には「書面で同意を得ない限り、記録を一切開示しないこと」とある。得られているのは口頭での同意だけだ。この契約上、どの記述が正しいか。
5月2日、エイバは代理人に、署名済みの契約書を5月5日までにリーへ送るよう頼んだ。代理人は5月4日に送った。送付を依頼されたのは誰か。
作成者は給与明細と銀行取引明細書を受け取った。領収書はまだ届いていない。依頼人は明日送る予定だ。次のうち、まだ受け取っていないものはどれか。
この問題では現金支出だけで案を比較する。所有者の希望は4,000ドル以内。A案の費用は4,000ドル、B案は4,200ドルだ。希望の上限を満たすのはどれか。
リーは昨年株式を売却した。保有を続けていれば今は200株持っていただろう。ほかに株は買っていない。仮定の数量はどれか。
A案の初回支払いは700ドル、B案は900ドルだ。両案とも年会費が必要だが、今回の比較では無視する。B案の初回支払いはA案よりいくら多いか。
アシスタントが3月に作成した請求書一覧を、マネージャーが4月に確認した。アシスタントは5月に一覧をファイルに収めた。一覧を確認したのは誰で、何月か。
正午時点で依頼状は10通送付済み、ほかに4通が準備中、2通が取消済みだった。回答はまだ届いていなかった。正午までに送付済みだったのは何通か。
メモには、さらに例外が見つかれば標本を拡大する可能性があると記されている。例外は1件記録された。テストを拡大するかは未決定だ。メモによる裏付けが最も弱い記述はどれか。
`.trim().split('\n');
if(translations.length!==cases.length)throw Error('Check case translation count');
cases.forEach((c,i)=>c.meaning=translations[i]);
