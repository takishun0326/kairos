# Kairos — 日本株テクニカル分析ツール

「AIが意味のある線を提案し、ユーザーが判断する」双方向チャートツール。

![スクリーンショット](docs/screenshot.png)

## 概要

TradingView との差別化ポイント：
- 日本株特化（`.T` 銘柄コード、円建て表示）
- AI がサポート・レジスタンス・エントリー候補を提案（フェーズ2で Claude API 連携）
- 自分のルールに合ったシグナルだけ ON/OFF できる週1回チェック向け UI

## フェーズ

| フェーズ | 状態 | 内容 |
|---|---|---|
| フェーズ1 | **完成** | チャート基盤 + AIパネル（モックデータ） |
| フェーズ2 | 未実装 | Claude API によるリアルタイム分析 |

## 起動方法

```bash
cd kairos
npm install
npm run dev      # http://localhost:5173
```

> **注意**: `npm run dev` は内部で Yahoo Finance へのプロキシを立ち上げます。  
> Yahoo Finance のレート制限（429）に当たった場合は自動的にデモデータへフォールバックし、画面上部に「DEMO」バナーを表示します。しばらく待ってからリロードすると実データに切り替わります。

## 技術スタック

| 役割 | ライブラリ |
|---|---|
| フレームワーク | React 19 + Vite 8 + TypeScript |
| チャート | lightweight-charts v5 |
| 状態管理 | Zustand（設定は localStorage に永続化） |
| スタイル | Tailwind CSS v3 |
| データ取得 | Yahoo Finance v8 API（Vite dev proxy 経由） |

## 実装済み機能（フェーズ1）

### チャート
- ローソク足 + 出来高（カラーボリューム）
- MA（SMA/EMA、短期/中期/長期の3本）
- ボリンジャーバンド（±σ）
- RSI サブチャート（買われすぎ/売られすぎライン）
- MACD サブチャート（ライン + ヒストグラム）
- ストキャスティクス サブチャート（%K / %D）
- 複数チャートの時間軸同期（スクロール・ズーム連動）

### ツールバー
- 銘柄入力（任意の Yahoo Finance コード対応）
- プリセット銘柄（7203/6758/9984/7267/4502）
- 時間足切替（日足 / 週足 / 月足）

### AIパネル（モック）
- サポート・レジスタンス・エントリー候補カードの表示
- セグメント型確信度バー（シグネチャ要素）
- アノテーションの ON/OFF トグル・却下
- チャート上への水平線・エントリーマーカーの描画

### 設定
- インジケータの ON/OFF
- 各パラメータのカスタマイズ（MA 期間、RSI 期間 など）
- 設定の localStorage 永続化

## ディレクトリ構成

```
src/
├── ai/
│   ├── types.ts              # AIAnnotation 型定義（フェーズ2対応済み）
│   ├── mockAnnotations.ts    # フェーズ1用モックデータ生成
│   └── claudeAnalyzer.ts     # フェーズ2スタブ（未実装）
├── components/
│   ├── AIPanel/              # 右パネル（カード・確信度バー）
│   ├── Chart/                # ローソク足・アノテーション描画
│   ├── Layout/               # 70/30 レイアウト
│   ├── Settings/             # インジケータ設定モーダル
│   ├── SubChart/             # RSI / MACD / Stochastic
│   └── Toolbar/              # 銘柄入力・時間足・シグナルバッジ
├── data/
│   ├── fetchOHLC.ts          # Yahoo Finance 取得 + デモデータフォールバック
│   └── demoData.ts           # デモ用 OHLC 生成（シード固定・再現性あり）
├── hooks/
│   ├── useOHLC.ts            # データ取得フック
│   ├── useIndicators.ts      # インジケータ計算（メモ化）
│   └── useChartSync.ts       # チャート間時間軸同期
├── indicators/
│   ├── core/                 # MA / Bollinger / RSI / MACD / Stochastic
│   └── registry.ts           # インジケータ定義レジストリ（追加するだけで UI に反映）
└── store/
    └── chartStore.ts         # Zustand ストア
```

## インジケータの追加方法

`src/indicators/registry.ts` にエントリを追加するだけで、インジケータ設定パネルとチャートに自動反映されます。

```typescript
// src/indicators/core/myIndicator.ts を作成して compute 関数を実装し
// registry.ts に追加する
{
  id: 'my-indicator',
  name: 'マイインジケータ',
  category: 'oscillator',   // 'overlay' | 'oscillator' | 'volume' | 'optional'
  defaultEnabled: false,
  params: [
    { key: 'period', label: '期間', type: 'number', default: 14, min: 1, max: 200 },
  ],
  compute: computeMyIndicator,
},
```

## フェーズ2 実装予定

1. `src/ai/claudeAnalyzer.ts` で Claude API を呼び出し `AIAnalysisResult` を返す
2. `src/hooks/useOHLC.ts` の `getMockAnnotations()` を `analyzeWithClaude()` に差し替える
3. AIパネルヘッダーの「powered by Claude」ドットをアクティブ化

AIAnnotation のインターフェースはフェーズ1から固定済みのため、チャート描画側は変更不要です。

## 既知の制限

- **デモモード時の週足/月足**: デモデータは日次で生成されるため、週足/月足を選択してもローソク足の形状が日足のままになります。実データ取得時は Yahoo Finance が適切な足を返します
- **Yahoo Finance レート制限**: 開発中に同じ IP から短時間に多数リクエストを送ると一時的に 429 が返ります。15〜30分待つと回復します
