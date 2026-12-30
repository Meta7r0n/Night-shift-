'use strict';
const Language=(()=>{
 const key='nightshift.language.v1';
 const scenes=`最後の配達|遅かったね。配達は自転車の子に頼んじゃったよ。|じゃあ、なんで俺の車が出走リストに？|店のために９番埠頭のフェリーに乗らなきゃ。残り一枠。工具箱を担保にしてきた。|ベイサイドでスタンプを４つ。レースに勝ってドリフトの目標も達成して。夜明け前にカードを持ってきて。
複写|その青いスタンプ、どこでもらった？|みんなと同じ受付だよ。|よく見ろ。受付が０９番を２枚発行した。もう１枚は俺が持ってる。
一つの席|もう一件は店の昔の名前で申し込んだって。|まだその名前を使う人が？|うちの兄弟さ。銀色の車を追ってミッドタウンへ。止まったら１０ミリのソケットを返せって言っといて。
高架下|パッシングはもういい。誰の車か分かってる。床を溶接し直したのは俺だぞ。|ソケット返せってさ。|灰皿の中だ。駅前で俺のタイムを抜いたら、二人とも登録した理由を教える。
早めのシフト|２速で一瞬もたつくの、聞こえた？ レンは駅の下でいつも早めに上げる。|エンジンをいたわってる？|最後の柱に響く排気音が好きなだけ。気を取られないで。
二人の署名|カードの裏を読め。一店一枠。二人が予選を通っても、運転できるのは一人。|普通に勝負を挑めばいいのに。|３年前に挑んださ。あいつは封も切らなかった。屋上で会おう。
夜の受付|また９番？ 二人で一つの席に座る気？|アヤ、今夜の種目は？|ドリフト４本。全部ブロンズ以上で乗船、ゴールドは３千。コーンは倒さないでね。
消灯|封筒なら開けたよ、レン。中は乗船券とエンジンの請求書だった。|請求書の中にもう１枚あったんだ。|請求書に挟んだの？|私がボードを書き終えるまでに仲直りしといて。
始発便|スタンプ４つ。峠に進めるよ。客席一つと貨物枠がある。|工具箱は貨物で。レン、一緒に乗るよ。|登りに入ったらグローブボックスを見ろ。誰かがペースノートを置いてった。|峠の全コーナーが記録されてる。最後のページには俺のナンバーだ。
鉛筆の印|コーナーの横の四角、見える？ 昔あの待避所からタイムを計ってくれた人がいた。|この鉛筆は知ってる。柔らかい芯をスクレーパーで削ってる。|９チャンネル、開いてるよ。峠の中腹まで二人の口げんかが聞こえる。|俺のナンバーを書いたのは君？
見えない頂上|ベイサイドで書いた。橋で減速して自転車の子を渡らせたでしょ。|俺の仕事を取った子だ。どれだけ速いか見たくて。|次のコーナーの先まで見てた。杉林でもそうして。矢印より先に木々が道を教えてくれる。
空白の欄|スタンプ４つ。ノートを横にして。|タイムが２列。右の最後の６行が空白だ。|そこはミカの欄だ。富士まで行ったが、店の家賃のために車を売った。|鍵だけ残した。バカだったよ。
合鍵|この鍵、よく引っかかったな。少し引かないとセルが回らなかった。|尾根にいる男に今もそうか聞いてみて。|持ってきてくれ。６年もドライバーで始動してるんだ。
一組のライト|どうして二人の車だと？|トランクのレンチ全部にＭとＲの刻印。ジャッキの柄にまで。|ギア比は昔のままだ。長い直線で回転が頭打ちになる音がしたら、そこがチャンスだ。
交換条件|まだ使える鍵だ。お礼は何がいい？|湘南からの船に３人分の席を。|港までは送れる。貨物はジューンの担当だ。タイムを集めてる。
引き潮|整理券を取って。貨物なら６週間待ちだよ。|ソルがこのノートを見せろって。|父が組合員証の縁で引いた線だ。どこで見つけたの？
港のリーグ|太平洋の両岸で夜勤組が同じ６戦を走った。ノートはグローブボックスに入って海を往復したの。|今もやってる？|トロフィーはまだあるよ。配車室のドア止めになってる。
船荷証券|３人、車１台、工具箱一つ。なんでこの箱ガタガタ鳴るの？|ソケットが多すぎる。|一つ足りない。|カリフォルニアで会おう。デンバーに着くまでに私の名前も書きたいね。
霧の境界|９番埠頭からおはよう。映像が届いたけど、木しか映ってないよ。|こっちの状況そのものだね。|頭上の枝の隙間を見て。光が両車線を横切ったら、次はきついカーブ。
記録の行方|ナンバーを書いたのはね、最後に走った人が次のドライバーを選べるから。|最後に走ったのは君？|もう１１年もね。あの自転車の子に託すしかないかと思ってた。
長い下り|ナオが森の記録を認めたよ。デンバーまでの間に破れた半券が残ってる。|そこで出場を取り消した。気づかれる前に金を戻すつもりだった。|気づいてたよ。あの月も家賃が払えた。テープを取って。
コヨーテ・ウォッシュ|明かりの下に停めて。左のライトが月を照らしてるぞ。|尾根に残るんじゃ？|ジューンが俺の車を年代物の機械として送ってくれた。気にしないようにしてるよ。
熱だまり|カーブの先は長い一本道だ。みんなニトロを早く使いすぎる。|最終周まで残して。ソルは直線で外に膨らんで内側が空いたと思わせる。|やっと意見が合ったと思えば俺の倒し方か。
差出人|ジャッキの柄を見て。テープの下に何かあった。|真鍮の札にデンバーの住所だ。|昔の夜間学校だ。初めてリフトを使わせてくれた場所だよ。|まだ明かりがついてるかな。
深夜営業|リフトは０時まで予約済み。クラスの半分がここで観戦中だよ。|埠頭の夜勤組も全員だ。何回ガードレールに当たるか賭けてる。|俺に何回賭けた？|すごく信頼してるよ。３回。
白い鉛筆|あと２つ。生徒に完璧なラップを見せるって言ったんだ。|撮れた？|いや。滑った車の立て直し方なら完璧に撮れた。そっちの方が役に立ちそうだ。
着信|デンバーを無事下りたね。電話が光ってるよ？|９番、ボードのもう半分を覚えてる？|シートで隠してたところ？|東京アンダーグラウンドから９番埠頭へ招待よ。深夜の４戦。もう名前は登録済み。
東京アンダーグラウンド|あのシートの下に出走表が丸ごとあったのか。|屋上周回、ネオンリレー、バックスピン、最終便。全部ブロンズ以上で戻ってきて。|昔のタイムは壁に残ってる。今夜は王座を懸けて走れ。
残り２戦|スタンプ２つ。船の乗組員も見に来たよ。|誰が船を動かしてるんだ？|誰も。今夜は向こうが待ってくれる。
次の名前|スタンプ４０個、両方の欄が埋まった。９番、ナイトリーグ優勝よ！|生徒がトロフィーを持ってきた。てっぺんに１０ミリのソケットが溶接してある。|そんなところにあったのか。|あと１行。ノートを誰に渡す？|ベイサイドに送ろう。町の全コーナーを知ってる配達の子がいるんだ。`.split('\n').map(s=>s.split('|'));
 const words=new Map();
 function pair(en,ja){
  const a=en.split('|'),b=ja.split('|');
  if(a.length!==b.length)throw Error('Translation mismatch '+a[0]);
  a.forEach((k,i)=>words.set(k.toLowerCase(),b[i]))
 }
 pair('Press Start|Tap to start|Start Career|Continue Career|Replay Career|Career|Quick Race|My Garage|Test Drive|Records|Tune In|Options|Profiles|Intros|Credits|▶ Sound on|Skip ›|Skip ❯❯|Skip intro|Mute sound|Enable sound|Fullscreen|Close|Main menu|‹ Main menu|Return to main menu|Drive|Test|Garage|Race|Drag to rotate|Car specs|Lineage|Editions|Underground|After Hours|Drift Series|Change car|Select race|Customize|Top speed|Accel.|Handling|Unlock|Complete|Controls and settings|World|map|World map|Secrets|Sprint|Drag|Drift|Brake|Gas|Shift +|Boost|Pause|Resume|Restart|Exit to garage|Paused|Retry round|Retry|Race again|Change event|Continue story|Try again|Finish time|Personal best|Target|Gold|Silver|Bronze|Unranked|Best medal|Next medal|Credits earned|Balance|Trials|Lap|Drift score|Target cleared|Drift complete|New|Practice|Go!|Finish|New record|1st place|2nd place|3rd place|4th place',
 'スタート|タップで開始|キャリア開始|キャリアを続ける|キャリア再プレイ|キャリア|クイックレース|マイガレージ|試乗|記録|ラジオ|オプション|プロフィール|オープニング|クレジット|▶ 音声オン|スキップ ›|スキップ ❯❯|オープニングをスキップ|消音|音声オン|全画面|閉じる|メインメニュー|‹ メインメニュー|メインメニューに戻る|走行|テスト|ガレージ|レース|ドラッグで回転|車両情報|歴代車|特別仕様|裏レース|深夜の部|ドリフト戦|車両変更|レース選択|カスタム|最高速|加速|操縦性|解放|完了|操作と設定|ワールド|マップ|ワールドマップ|シークレット|スプリント|ドラッグ|ドリフト|ブレーキ|アクセル|シフト＋|ブースト|一時停止|再開|やり直す|ガレージへ|一時停止|再挑戦|再挑戦|もう一度走る|種目変更|物語を続ける|再挑戦|ゴールタイム|自己ベスト|目標|ゴールド|シルバー|ブロンズ|ランク外|最高メダル|次のメダル|獲得額|残高|トライアル|周回|ドリフト得点|目標達成|ドリフト終了|新記録|練習|スタート！|ゴール|新記録|１位|２位|３位|４位')
 pair('Driving|Display|Audio|Help|Controls|Touch auto-gas|Steering response|Shift assist|Street rivals|Speed units|Graphics|Chase camera|Camera shake|Reduced motion|Race HUD|Route preview|Game audio|Master volume|Engine|Effects|Music|Music volume|Auto|Touch|Keyboard|Standard|Soft|Sharp|Relaxed|Expert|Adaptive|Low|Medium|High|Wide|Full|Compact|On|Off|Saved in this browser|Steer|Gas and brake|Drift or drag shift|Nitrous in Sprint|Pause / restart',
 '運転|画面|音声|ヘルプ|操作方法|自動加速（タッチ）|ハンドル感度|シフト補助|ライバルの速さ|速度単位|画質|追従カメラ|カメラ振動|動きを抑える|レース表示|ルート表示|ゲーム音声|全体音量|エンジン|効果音|音楽|音楽の音量|自動|タッチ|キーボード|標準|緩やか|鋭い|ゆっくり|上級|自動調整|低|中|高|広角|全表示|簡易|オン|オフ|このブラウザに保存済み|ハンドル|加速と減速|ドリフト・変速|ニトロ|一時停止・再挑戦')
 pair('Driver|New driver|Save now|Load driver|Rename|Export|Import|Recover|Start fresh|Cancel|Back|New driver|Save name|Review new career|Create & play|Restart career · Prestige|Confirm prestige|Start a new career|Driver nickname|Replace & load|Autosave on • This browser only|Opening|films|Skyline Years|Midnight Run|Countersteer|▶ Play|Use + play|Full completion|Remaining goals|Undiscovered trials|Opening and closing car|Intro & menu music|Classic · Main Track|Skip scene|Next ›|Continue ›|Finish ›|World map ›|You|▶ Replay chapter scenes|★ Replay finale|Optional discovery|Find a hidden exit|Open trials|All events|Finish first|Night league|champion|Replay ending|Season cleared|Earned',
 'ドライバー|新規作成|保存|ロード|名前変更|書き出し|読み込み|復元|新しく始める|キャンセル|戻る|新規作成|名前を保存|内容を確認|作成して開始|リスタート・プレステージ|引き継ぎ確定|新規キャリア|ニックネーム|上書きしてロード|自動保存中・このブラウザのみ|オープニング|映像|スカイラインの軌跡|ミッドナイトラン|カウンターステア|▶ 再生|選んで再生|完全制覇|残りの目標|未発見の試練|最初と最後の車|オープニング・メニュー曲|クラシック・メイン曲|スキップ|次へ ›|続ける ›|終了 ›|マップへ ›|自分|▶ この章を再生|★ エンディング再生|任意の探索|隠しルートを探す|試練を開く|全種目|１位でゴール|ナイトリーグ|優勝|結末を再生|シーズンクリア|獲得済み')
 pair('Workshop|Style|Performance|Paint|Decals|Livery|Rims|Lights|Spoiler|Exhaust|Tires|Brakes|Dampers|Factory|Fitted|Equip free|Installed|Story|All golds|Podium gold|Signal red|Glacier|Deep jade|Graphite|Midnight pearl|Sunset pearl|Lagoon pearl|Black cherry|Ultraviolet|Grip|Dirt|Stability|Accel|Braking|Off-road|Gears|Drive train|Drivetrain|Suspension|Buy|Back to garage|New intro|Unlocks|Top Speed|Trial complete|Test complete|Change car|Save game',
 '工房|外装|性能|塗装|デカール|カラーリング|ホイール|ライト|ウイング|排気系|タイヤ|ブレーキ|ダンパー|純正|装着中|無料で装着|装着済み|物語|全金|表彰台ゴールド|シグナルレッド|氷河|深緑|黒鉛|夜空パール|夕焼けパール|ラグーンパール|ブラックチェリー|紫光|グリップ|ダート|安定性|加速|制動力|悪路|ギア|駆動方式|駆動方式|足回り|購入|ガレージへ|新しい映像|解放条件|最高速|試練終了|試乗終了|車両変更|セーブ')
 pair('Shift assist handles drag, rally and manual trials. You can still shift yourself. Rival pace affects street opponents only.|Adaptive graphics lower resolution during slow frames. Reduced motion stops the turntable, skips the intro and disables camera shake.|Main Track plays across menus. Music volume also controls the race soundtrack.|Solo run in a stock car. Career progress stays unchanged.|Finish a race to earn a key|Collect street cars to unlock films. Playing a cut sets it as this profile’s opening.|Earn 100% to put your own build in the first and last course shots.|The featured car is a Player 1 reward.|Eight generations from the harbor to the snow|Tunnel passes, city lights and a Mojave finish|Mountain slides and a Pier 9 finale|At a service sign, steer through the opening on the right. In a yard, hold gas to drive and hold brake to reverse. Use the map to reach the car. Check Secrets in Race for clues.|Drag the car in the garage to rotate it. Double-tap to reset. Finish street events to earn keys.|Steer with your left thumb. Hold Drift while turning, then release it to bank points. Auto-gas works in Sprint and Drift. For Drag, hold Gas and tap Shift + in the green.',
 'シフト補助はドラッグ、ラリー、手動変速の試練で有効。手動操作も可能です。ライバルの速さはストリート戦にのみ反映されます。|自動調整は負荷が高い時に解像度を下げます。動きを抑えると車の回転とカメラ振動を止め、オープニングを省略します。|メニュー間では同じ曲が流れます。音楽の音量はレース中にも適用されます。|純正車での単独走行です。進行状況には影響しません。|レース完走でキーを獲得|車を集めると映像が解放されます。再生した映像がこのプロフィールのオープニングになります。|完全制覇すると、最初と最後の走行シーンに愛車が登場します。|愛車の登場はプレイヤー１限定です。|港から雪山まで８世代の軌跡|トンネルと街の明かりを抜けてモハーヴェへ|山道を滑り、９番埠頭でフィナーレ|サービス標識の右の隙間へ。広場ではアクセル長押しで前進、ブレーキ長押しで後退。地図を見て車を探そう。ヒントはレースのシークレットを確認。|ガレージで車をドラッグして回転、ダブルタップでリセット。ストリート戦完走でキーを獲得。|左親指で操舵。曲がりながらドリフトを長押し、離すと得点確定。スプリントとドリフトは自動加速。ドラッグではアクセルを押し続け、緑の範囲でシフト＋。')
 pair('Shift in the green|Shift in the green to win the duel|Hold the inside line|Link the station bends|Set up for the right turn|Watch the lap line|Straighten out to bank points|Brake for the left bend|Link drifts. Straighten out to bank.|Brake before the downhill turns|Brake early and use a late apex|Save speed for the bridge|Watch the bends under the canopy|Look past the headlights|Start sliding before the turn|Brake after the beam. Stop on the white stripe.|Stop inside the bay. Each cone adds 2 s.|Return here after the last delivery.|Gap 60 pts · Line 40 pts · Contact −5|Brake to recharge. Set the fastest time.|Line up straight before takeoff. Land on the track.|Beat all four split deadlines. Downshift for climbs.|Beat each deadline. Walls add 2.5 s.|Match four gate times. Sand slows you down.|Cross on schedule. Early and late both count.|Hold the slide between the blue posts.|Shift for the turns|Boost down the straights',
 '緑でシフトアップ|緑で変速して勝とう|インをキープ|駅前のカーブをつなげ|右折に備えよう|周回ラインに注意|車体を戻して得点確定|左カーブで減速|ドリフトをつなぎ直進で確定|下りの手前で減速|早めに減速し奥で曲がろう|橋まで速度を保て|木陰のカーブに注意|ライトの先を見よう|曲がる前に滑り出そう|通過後に減速し白線で停止|枠内に停止。コーン１個で２秒加算|配達後ここに戻ろう|車間６０点・ライン４０点・接触−５|減速で充電し最速を狙え|まっすぐ飛びコース内に着地|登りは低いギアで全４区間を時間内に|制限時間内に通過。壁は＋２.５秒|４ゲートを定刻に通過。砂で減速|早着も遅れもペナルティ|青いポールの間で滑り続けよう|カーブに合わせて変速|直線でブースト')
 const instructions={
  sprint:'ライバルより先にゴール。ドリフトでニトロを補充。',drag:'加速して緑の範囲でシフトアップ。相手より先にゴール。',drift:'滑りをつなぎ、車体をまっすぐに戻して得点を確定しよう。',
  circuit:'屋上コースを周回。コーン接触で１秒加算。',relay:'水色のゲートで残り時間を延ばし、時間内にＰ１へ。',duel:'直線で追い越し、相手より先にゴール。',rally:'手動で変速し、ジャンプ前に車体をまっすぐに。全周のタイムで勝負。',
  market:'ピンクの荷物を全て集めて車庫へ。順番は自由。',gym:'番号順にゲートを通り枠内で停止。コーン接触で２秒加算。',
  hill:'登りは低いギアで、全区間を制限時間内に通過。壁に接触すると２.５秒加算。',pursuit:'先行車に合わせよう。車間６０点、ライン４０点。接触は５点減点。',
  tide:'各ゲートを定刻に通過。早着と遅れを合計。砂地で減速。',frost:'カーブの方向にドリフトしながら青いゲートを通過。',era:'直線でブーストし、減速で充電。最速タイムを狙え。'
 };
 function load(){
  Story.scenes.forEach(([title,time,id,position,...lines],i)=>{
   const [name,...dialogue]=scenes[i];
   words.set(title.toLowerCase(),name);
   lines.forEach(([,line],j)=>words.set(line.toLowerCase(),dialogue[j]))
  });
  for(const v of NS.venues)for(const e of v.events){
   const text=e.loop?'全３周。最初にフィニッシュラインを通過しよう。':e.mode==='stop'?'時速'+e.goal+' km以上で通過し、白線の中央で停止。':instructions[e.mode];
   if(e.copy&&text)words.set(e.copy.toLowerCase(),text)
  }
 }
 const rules=[
  [/^Bank ([\d,]+) pts$/i,'$1点を獲得'],[/^Clear (.+) to enter$/,'$1クリアで解放'],[/^Stay 6–(\d+) m behind the lead car\.$/,'先行車との車間を６〜$1 m に保とう'],
  [/^Take (\d+) gates in order$/,'ゲート$1個を順番に通過'],[/^Collect (\d+) pink drops in any order$/,'ピンクの荷物$1個を集めよう（順不同）'],
  [/^Shift up. Cross the beam at (.+) km\/h or faster.$/,'シフトアップし時速$1 km以上で通過'],[/^Drift through (\d+) blue gates in the turn direction.$/,'カーブに沿って青いゲート$1個をドリフトで通過'],
  [/^Classic intro · Find every secret$/,'旧テーマ曲・秘密を全て発見'],[/^Finish a race to earn a key$/,'レース完走でキーを獲得'],
  [/\b(World map|Secrets|Lineage|Editions|Garage|Drive|Race|Sprint|Drag|Drift|Steer|Gas|Brake|Pause|Lap|Gold|Silver|Bronze|After Hours|Career|Trial|Practice)\b/gi,m=>words.get(m.toLowerCase())||m],
  [/\bpts\b/gi,'点'],[/\blaps\b/gi,'周'],[/\bcars\b/gi,'台'],[/\bkeys?\b/gi,'キー'],[/\bcomplete\b/gi,'完了'],[/\bcleared\b/gi,'クリア']
 ];
 function translate(s){
  if(!/[a-z]/i.test(s))return s;
  const clean=s.trim(),match=words.get(clean.toLowerCase());
  if(match)return s.replace(clean,match);
  const segments=s.split(/(\s+·\s+|\s+\/\s+)/);
  if(segments.length>1)return segments.map((v,i)=>i%2?v:translate(v)).join('');
  for(const [pattern,replacement] of rules)s=s.replace(pattern,replacement);
  return s
 }
 const originals=new WeakMap();
 function localize(node,attr){
  const current=attr?node.getAttribute(attr):node.data;
  if(!current||!/[a-z]/i.test(current))return;
  const translated=translate(current);
  if(current===translated)return;
  const saved=originals.get(node)||{};
  saved[attr]=[current,translated];originals.set(node,saved);
  if(attr)node.setAttribute(attr,translated);else node.data=translated
 }
 function visit(node,restore=false){
  if(node.nodeType===1&&node.matches('script,style,svg,#languageGate,#driverName,.studioMark,.wordmark,canvas'))return;
  if(restore){
   for(const [attr,[original,translated]] of Object.entries(originals.get(node)||{})){
    if(!attr){if(node.data===translated)node.data=original}
    else if(node.getAttribute(attr)===translated)node.setAttribute(attr,original)
   }
   originals.delete(node)
  }else if(node.nodeType===3)localize(node,'');
  else if(node.nodeType===1)for(const attr of ['aria-label','title','placeholder'])localize(node,attr);
  for(let n=node.firstChild;n;n=n.nextSibling)visit(n,restore)
 }
 let observer,loaded=false;
 function apply(code){
  observer?.disconnect();
  if(document.documentElement.lang==='ja')visit(document.body,true);
  document.documentElement.lang=code;
  if(code!=='ja')return;
  if(!loaded){load();loaded=true}
  visit(document.body);
  observer=new MutationObserver(records=>{
   for(const r of records){
    if(r.type==='attributes')localize(r.target,r.attributeName);
    else if(r.type==='characterData')localize(r.target,'');
    else for(const n of r.addedNodes)if(n.isConnected&&n.parentElement?.id!=='driverName')visit(n)
   }
  });
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:['aria-label','title','placeholder']})
 }
 function choose(ready){
  const gate=document.getElementById('languageGate');
  gate.oncancel=e=>{if(ready)e.preventDefault()};
  for(const b of gate.querySelectorAll('button'))b.onclick=()=>{
   try{localStorage.setItem(key,b.value)}catch{}
   gate.close();apply(b.value);ready?.()
  };
  gate.showModal()
 }
 function start(ready){
  let code;
  try{code=localStorage.getItem(key)}catch{}
  if(code==='en'||code==='ja'){apply(code);ready()}
  else choose(ready)
 }
 return {start,choose,scenes,translate,load}
})();
if(typeof module!=='undefined')module.exports=Language;
