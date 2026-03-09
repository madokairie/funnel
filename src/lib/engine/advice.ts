import type {
  StepAdvice,
  ChecklistItem,
  StepCategory,
  ClientConditions,
  FunnelPatternId,
} from "@/types/funnel";

/**
 * ルールベースアドバイスエンジン（Layer 1）
 * えるさん/松尾さん/けんさんの理論 + 100社分析データからの定石
 */

// スリッパリースライドチェックリスト（えるさん理論）
const SLIPPERY_SLIDE_CHECKLIST: ChecklistItem[] = [
  {
    id: "ss-1",
    label: "各パーツの目的が明確に定義されているか",
    checked: false,
    category: "slippery_slide",
  },
  {
    id: "ss-2",
    label: "前のステップが次のステップへの「だけ」の目的を持っているか",
    checked: false,
    category: "slippery_slide",
  },
  {
    id: "ss-3",
    label: "途中で「冷める」ポイント（区切りワード等）がないか",
    checked: false,
    category: "slippery_slide",
  },
  {
    id: "ss-4",
    label: "全体を通して「気づいたら最後まで来ていた」体験が設計されているか",
    checked: false,
    category: "slippery_slide",
  },
];

// ローンチ動画4要素チェックリスト（えるさん理論）
const LAUNCH_4ELEMENTS_CHECKLIST: ChecklistItem[] = [
  {
    id: "l4-1",
    label: "認知の上書き: ターゲットの言葉を使って思い込みを再定義しているか",
    checked: false,
    category: "launch_4elements",
  },
  {
    id: "l4-2",
    label: "MECE分解: 解決策が同じ粒度で抜け漏れなく並んでいるか",
    checked: false,
    category: "launch_4elements",
  },
  {
    id: "l4-3",
    label: "活望生成: 受講生の具体エピソード（場面+行動+セリフ+感情）があるか",
    checked: false,
    category: "launch_4elements",
  },
  {
    id: "l4-4",
    label: "供給提示: サポート説明が課題→手段→ベネフィットのセットになっているか",
    checked: false,
    category: "launch_4elements",
  },
  {
    id: "l4-5",
    label: "自己攻力: 「最後はあなたが決めてください」のフレームを使っているか",
    checked: false,
    category: "launch_4elements",
  },
];

// ステップカテゴリ別の汎用チェックリスト
const GENERAL_CHECKLISTS: Record<StepCategory, ChecklistItem[]> = {
  集客: [
    { id: "g-acq-1", label: "ターゲット4象限のどの層を狙っているか明確か", checked: false, category: "general" },
    { id: "g-acq-2", label: "LINE特典は1本の動画に集約されているか（えるさん理論）", checked: false, category: "general" },
    { id: "g-acq-3", label: "特典動画内でセールスしていないか", checked: false, category: "general" },
  ],
  教育: [
    { id: "g-edu-1", label: "教育しすぎてローンチの期待感を削いでいないか", checked: false, category: "general" },
    { id: "g-edu-2", label: "「この人の商品を受けたい」という渇望状態を作れているか", checked: false, category: "general" },
    { id: "g-edu-3", label: "ノウハウを出し切っているか（出し惜しみNG）", checked: false, category: "general" },
  ],
  選別: [
    { id: "g-sel-1", label: "本気度の低い人をフィルタリングできているか", checked: false, category: "general" },
    { id: "g-sel-2", label: "選別のハードルが高すぎて良い見込み客を弾いていないか", checked: false, category: "general" },
  ],
  セールス: [
    { id: "g-sal-1", label: "「必要」ではなく「欲しい」を作れているか", checked: false, category: "general" },
    { id: "g-sal-2", label: "ベネフィット描写に場面+行動+セリフ+感情が入っているか", checked: false, category: "general" },
    { id: "g-sal-3", label: "サポート説明が課題→手段→ベネフィットの3点セットか", checked: false, category: "general" },
  ],
  成約: [
    { id: "g-cls-1", label: "決済ページへの遷移がスムーズか（離脱ポイントなし）", checked: false, category: "general" },
    { id: "g-cls-2", label: "期間限定・数量限定等の緊急性が適切に設定されているか", checked: false, category: "general" },
  ],
  フォロー: [
    { id: "g-fol-1", label: "オンボーディングが24時間以内に開始されるか", checked: false, category: "general" },
    { id: "g-fol-2", label: "アップセルの導線が自然に設計されているか", checked: false, category: "general" },
  ],
};

// ステップカテゴリ × ファネル型別のアドバイステンプレート
const ADVICE_TEMPLATES: Record<
  string,
  Record<StepCategory, string>
> = {
  vsl: {
    集客: "Meta/Google広告でオプトインページへ誘導します。松尾さん理論: CPAではなくCPO（顧客獲得単価）で評価してください。広告ターゲットは「高属性×情報感度低」の右上象限を狙うのが最も効率的です。",
    教育: "オプトインページでメールまたはLINE登録を促します。特典は1本の動画に集約し（えるさん理論）、ここではセールスせず「この人の商品を買いたい」という状態だけを作ります。",
    選別: "VSLファネルでは選別ステップは不要です。動画の長さ自体が自然な選別装置として機能します。",
    セールス: "15〜45分の動画セールスレターで即決を促します。認知の上書き→MECE分解→活望生成→供給提示の4要素を組み込み、最後は「あなたが決めてください」のフレームで閉じます。",
    成約: "VSL視聴直後に決済ページへ誘導します。離脱を防ぐため、VSLと決済ページの間にステップを入れないでください。",
    フォロー: "購入直後にワンタイムオファー（OTO）でアップセルを提案。その後、自動メールシーケンスでオンボーディングを開始します。",
  },
  auto_webinar: {
    集客: "ウェビナー登録ページへ誘導します。日時選択式にすることで「予約した」というコミットメントを引き出し、参加率を上げます。",
    教育: "60〜90分の事前収録ウェビナーを自動配信。前半60%で価値提供（認知の上書き+MECE分解）、後半40%でセールス（活望生成+供給提示）の構成が最適です。",
    選別: "ウェビナー後にアンケートを実施し、本気度の高い参加者を個別相談に誘導します。アンケートの質問で「今すぐ解決したい課題」を聞くことで、相談時のヒアリングコストも削減できます。",
    セールス: "個別相談（30〜60分）でクロージング。ウェビナーで教育済みなので、相談では「確認」と「不安解消」がメインです。",
    成約: "個別相談中に申込・決済まで完了させます。「後で考えます」と言われた場合は48時間以内のフォローが必須です。",
    フォロー: "成約後24時間以内にオンボーディングを開始。初回セッションの日程を即確定させることで、バイヤーズリモースを防ぎます。",
  },
  step_video: {
    集客: "SNSやLINE特典で登録を促します。えるさん理論: 特典は100%、1本の30分動画に集約。複数特典はマイクロインフルエンサーには機能しません。",
    教育: "ローンチ動画4本で段階的に教育します。動画1: 認知の上書き（ターゲットの言葉で思い込みを再定義）、動画2: MECE分解（解決策を同じ粒度で抜け漏れなく整理）、動画3: 活望生成（受講生エピソードを場面+行動+セリフ+感情で描写）、動画4: 供給提示（課題→手段→ベネフィットのセット）",
    選別: "ローンチ動画の視聴完了率で自然に選別されます。4本全て見た人は本気度が高い。",
    セールス: "ローンチ動画4本目で供給提示した後、期間限定の申込受付を開始。「最後はあなたが決めてください」のフレーム（自己攻力）で、売り込み感を消します。",
    成約: "期間限定（3〜7日）の申込ページ。カウントダウンタイマーと早期特典で緊急性を演出。",
    フォロー: "未購入者にはリマインド配信（3〜5通）。「成果が出なかった方もいらっしゃいます。その共通点は〇〇でした」のフレームで再アプローチ。",
  },
  challenge: {
    集客: "3〜7日間の無料/低額チャレンジの参加を募集します。チャレンジのテーマは「小さな成功体験」が得られるものに設定。",
    教育: "毎日のタスク配信で参加者に小さな成功体験を積ませます。Day1は簡単なタスク、日が進むにつれて深い学びへ。",
    選別: "チャレンジの完走率（30〜50%）で自然に選別されます。完走者は高い購買意欲を持っています。",
    セールス: "チャレンジ完走者限定の特別オファーを提示。「チャレンジで体験した〇〇を、もっと深くやりたい方へ」のフレーム。",
    成約: "チャレンジ終了後24〜48時間の期間限定価格で成約を促進。",
    フォロー: "購入者をコミュニティに招待し、チャレンジ参加者同士のつながりを維持。",
  },
  consultation: {
    集客: "SNSで専門性を示すコンテンツを継続発信。信頼構築が最重要なファネルなので、発信の質と一貫性がカギです。",
    教育: "LINE教育シーケンス（5〜10通）で価値提供。えるさん理論: 教育配信内ではセールスせず、「この人から学びたい」という状態だけを作る。",
    選別: "事前アンケートで本気度を測定。「今の課題」「理想の状態」「投資可能な予算」を確認。",
    セールス: "60分の個別相談で課題ヒアリング→提案→クロージング。松尾さん理論: 広告経由の場合は「高属性×情報感度低」層が多いため、丁寧な説明が必要。",
    成約: "相談中に申込・決済まで完了。高額商品なので分割払いオプションは必須。",
    フォロー: "キックオフセッションを48時間以内に実施。初期の成功体験が継続率を決定します。",
  },
  seminar: {
    集客: "無料/低額セミナーの集客。セミナータイトルは「認知の上書き」を含む切り口が効果的。",
    教育: "120分のセミナー: 前半で価値提供（認知の上書き+MECE分解）、後半でセールスへ自然に移行。",
    選別: "セミナー後に「個別で詳しく聞きたい方」を募集し、個別相談に誘導。",
    セールス: "セミナー後半でオファーを提示。グループの力学で「他の人も申し込んでいる」という社会的証明が働く。",
    成約: "セミナー当日限定特典で即決を促進。個別相談に進む場合は3日以内に実施。",
    フォロー: "未成約者には1週間のフォロー配信。セミナーの復習コンテンツ+追加事例を提供。",
  },
  line_sequence: {
    集客: "LINE登録特典で登録を促す。特典は1本の動画に集約（えるさん理論）。",
    教育: "Day1〜3: 価値提供＋ストーリー配信。配信のトーンはパーソナルに（けんさん理論: スタイルシート適用）。",
    選別: "LINE配信ファネルでは明示的な選別はしない。開封率とクリック率で自然に選別。",
    セールス: "Day8〜10: オファー＋限定特典の配信。3日間で「認知の上書き→活望生成→供給提示」を圧縮。",
    成約: "LINE内の決済リンクで完了。ステップ数を最小にして離脱を防止。",
    フォロー: "購入者向け自動配信でアップセル。30日後に次の商品をオファー。",
  },
  hybrid: {
    集客: "広告＋SNSの同時展開。広告は右上象限（高属性×情報感度低）、SNSは右下象限（高属性×情報感度高）をそれぞれ狙う。",
    教育: "LINE登録→30分1本の特典動画→ローンチ動画4本シリーズ。チャネルごとに教育の深さを変える（広告経由はより丁寧に）。",
    選別: "ウェビナーで全チャネルの見込み客を集約。ウェビナー後アンケートで本気度選別。",
    セールス: "個別相談でハイタッチクロージング。ハイチケットなので1on1は必須。",
    成約: "高額商品の成約。分割払い・保証制度の提示が重要。",
    フォロー: "VIPサポートで手厚いオンボーディング。専用Slackチャンネル or LINEグループで即時サポート。",
  },
};

export function generateStepAdvice(
  funnelPatternId: FunnelPatternId,
  stepCategory: StepCategory,
  _conditions: ClientConditions
): StepAdvice {
  const templateAdvice =
    ADVICE_TEMPLATES[funnelPatternId]?.[stepCategory] ??
    "このステップのアドバイスは準備中です。";

  // チェックリスト: 汎用 + ステップ固有
  const checklist: ChecklistItem[] = [
    ...SLIPPERY_SLIDE_CHECKLIST.map((item) => ({ ...item })),
    ...GENERAL_CHECKLISTS[stepCategory].map((item) => ({ ...item })),
  ];

  // ローンチ動画系のステップにはローンチ4要素チェックリストを追加
  if (
    funnelPatternId === "step_video" &&
    (stepCategory === "教育" || stepCategory === "セールス")
  ) {
    checklist.push(
      ...LAUNCH_4ELEMENTS_CHECKLIST.map((item) => ({ ...item }))
    );
  }

  return {
    ruleBasedAdvice: templateAdvice,
    aiGeneratedAdvice: undefined,
    madokaAnalysis: undefined,
    checklist,
    examples: [],
  };
}
