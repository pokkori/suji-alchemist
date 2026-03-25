# 数字錬金術（Number Alchemy） 詳細設計書

## 概要
4x4グリッドで数字タイルを操作し、レシピ条件を満たして倍率ボーナスを獲得するパズルゲーム。
2048の操作感 + レシピによる戦略性。

---

## 1. 技術スタック

- Next.js 15 (App Router) + TypeScript + Tailwind CSS v4
- DOM ベース描画（CSS Grid + CSS transition）
- localStorage でハイスコア永続化
- Web Audio API で効果音
- @vercel/og でOGP動的生成

---

## 2. 画面遷移

```
タイトル画面 → [錬金開始] → レシピ選択画面 → ゲームプレイ画面 → [ラウンドクリア]
                                               → レシピ選択画面 → ... → [ゲームオーバー] → 結果画面
```

---

## 3. ファイル構成

```
数字錬金術/
├── app/
│   ├── layout.tsx
│   ├── page.tsx              # タイトル画面
│   ├── globals.css
│   ├── play/page.tsx         # ゲーム本体（レシピ選択+プレイを統合）
│   └── api/og/route.tsx      # OGP動的生成
├── components/
│   ├── AlchemyBoard.tsx      # 4x4グリッド描画
│   ├── Tile.tsx              # 数字タイル（金属風CSS）
│   ├── RecipeCard.tsx        # レシピカード
│   ├── RecipeSelector.tsx    # ラウンド開始時の3枚選択UI
│   ├── RecipePanel.tsx       # プレイ中のレシピ表示パネル
│   ├── MultiplierDisplay.tsx # 倍率表示（脈動アニメーション）
│   ├── NextTilePreview.tsx   # 次のタイルプレビュー
│   ├── RoundHeader.tsx       # ラウンド情報+スコア+目標
│   └── ResultModal.tsx       # 結果画面
├── lib/
│   ├── alchemyReducer.ts     # useReducer用reducer
│   ├── recipes.ts            # レシピ定義+条件判定関数
│   ├── gridLogic.ts          # スワイプ+合算+タイル生成ロジック
│   ├── sound.ts              # 効果音
│   └── share.ts              # シェア機能
├── package.json
├── next.config.ts
├── tsconfig.json
├── postcss.config.mjs
└── DESIGN.md
```

---

## 4. 型定義

```typescript
// lib/types.ts

/** レシピ定義 */
interface Recipe {
  id: string;
  name: string;
  description: string;      // 条件の日本語説明
  multiplier: number;        // 倍率
  minRound: number;          // 出現開始ラウンド
  checkCondition: (grid: (number | null)[][]) => boolean;
  emoji: string;
}

/** ゲームフェーズ */
type AlchemyPhase = 'title' | 'recipe-select' | 'playing' | 'round-clear' | 'game-over';

/** ゲーム状態 */
interface AlchemyState {
  phase: AlchemyPhase;
  round: number;                    // 1-10
  grid: (number | null)[][];        // 4x4, null=空
  score: number;
  roundScore: number;               // 現ラウンドのスコア
  currentMultiplier: number;        // 現在の累積倍率
  targetScore: number;              // 現ラウンドの目標スコア
  availableRecipes: Recipe[];       // 今ラウンドの候補5枚
  selectedRecipes: Recipe[];        // 選択した3枚
  activeRecipes: Set<string>;       // 条件を満たしているレシピID
  usedRecipes: Set<string>;         // 既に発動済みのレシピID（1ラウンド1回制限）
  nextTiles: number[];              // 次に出現するタイル2個
  maxMultiplier: number;            // 全ラウンド通じての最高倍率
  highScore: number;
  totalTilesEliminated: number;     // 19以上で消滅したタイル数
  moveCount: number;                // 現ラウンドの手数
}

/** アクション */
type AlchemyAction =
  | { type: 'START' }
  | { type: 'SELECT_RECIPE'; recipeId: string }
  | { type: 'CONFIRM_RECIPES' }
  | { type: 'SWIPE'; dir: 'up' | 'down' | 'left' | 'right' }
  | { type: 'ACTIVATE_RECIPE'; recipeId: string }
  | { type: 'CHECK_ROUND_END' }
  | { type: 'NEXT_ROUND' }
  | { type: 'RESTART' };
```

---

## 5. コンポーネント詳細設計

### 5.1 app/play/page.tsx

- `useReducer(alchemyReducer, initialState)` で状態管理
- `phase` に応じて表示を切り替え:
  - `recipe-select`: RecipeSelector表示
  - `playing`: AlchemyBoard + RecipePanel表示
  - `round-clear`: クリア演出 → 自動でrecipe-selectへ
  - `game-over`: ResultModal表示

### 5.2 AlchemyBoard.tsx
```typescript
interface AlchemyBoardProps {
  grid: (number | null)[][];
  onSwipe: (dir: 'up' | 'down' | 'left' | 'right') => void;
}
```

**描画:**
- 背景: 暗い茶色 `#3E2723`（羊皮紙風）、`border-radius: 12px`
- CSS Grid: `grid-template-columns: repeat(4, 1fr); gap: 8px; padding: 8px`
- セル背景: `#5D4037`（空セル）
- タイルは `position: absolute` でセル上にオーバーレイ、transitionで移動アニメーション

**スワイプ処理:**
- `onTouchStart` / `onTouchEnd` で方向判定（閾値30px）
- キーボード: 矢印キーにも対応（`useEffect` + `keydown`イベント）

### 5.3 Tile.tsx
```typescript
interface TileProps {
  value: number;
  row: number;
  col: number;
  isNew: boolean;          // 新規出現アニメーション
  isMerging: boolean;      // 合体アニメーション
  isEliminating: boolean;  // 消滅アニメーション（19以上）
}
```

**タイルデザイン（金属風）:**
```typescript
function getTileStyle(value: number): { bg: string; text: string; shadow: string } {
  if (value <= 3)  return { bg: '#D4A574', text: '#3E2723', shadow: '0 2px 4px #00000040' };
  if (value <= 6)  return { bg: '#C0C0C0', text: '#1a1a1a', shadow: '0 2px 6px #00000050' };  // 銀
  if (value <= 9)  return { bg: '#FFD700', text: '#3E2723', shadow: '0 2px 8px #FFD70060' };  // 金
  if (value <= 12) return { bg: '#B8860B', text: '#fff',    shadow: '0 3px 10px #B8860B60' }; // ダークゴールド
  if (value <= 15) return { bg: '#E5E4E2', text: '#1a1a1a', shadow: '0 3px 12px #E5E4E260' }; // プラチナ
  return              { bg: '#FF4500', text: '#fff',    shadow: '0 4px 15px #FF450080' };      // 赤熱
}
```

**アニメーション:**
- 新規出現: `scale(0) → scale(1)` 0.15s ease-out
- 合体: `scale(1) → scale(1.2) → scale(1)` 0.2s
- 消滅: `scale(1) → scale(1.5) → opacity(0)` 0.3s + 金色パーティクル
- 移動: `transform: translate(x, y)` 0.1s ease-out

### 5.4 RecipeSelector.tsx
```typescript
interface RecipeSelectorProps {
  availableRecipes: Recipe[];       // 5枚
  selectedRecipes: string[];        // 選択済みID（最大3）
  onSelect: (recipeId: string) => void;
  onConfirm: () => void;
  round: number;
}
```

**レイアウト:**
```
┌──────────────────────────┐
│  ラウンド 3 レシピ選択     │
│  3つ選んでください        │
│                          │
│ ┌────────┐ ┌────────┐   │  ← 5枚のレシピカードを表示
│ │ 黄金律  │ │ 連番の  │   │    選択済みは金色ボーダー
│ │  x3    │ │ 秘術 x4 │   │
│ │ ✅     │ │        │   │
│ └────────┘ └────────┘   │
│ ┌────────┐ ┌────────┐   │
│ │ 素数の  │ │ 偶数の  │   │
│ │ 導き x5 │ │ 調和 x4 │   │
│ └────────┘ └────────┘   │
│ ┌────────┐              │
│ │ 完全数  │              │
│ │ x3     │              │
│ └────────┘              │
│                          │
│  [錬金開始]              │  ← 3つ選択後に有効化
└──────────────────────────┘
```

### 5.5 RecipeCard.tsx
```typescript
interface RecipeCardProps {
  recipe: Recipe;
  isSelected: boolean;      // レシピ選択画面で選択済み
  isActive: boolean;        // プレイ中に条件を満たしている
  isUsed: boolean;          // 既に発動済み
  onClick: () => void;
  size: 'large' | 'small';  // 選択画面=large、プレイ中パネル=small
}
```

**カード状態CSS:**
| 状態 | ボーダー | 背景 | 追加 |
|---|---|---|---|
| 未選択 | `2px solid #8B7355` | `#4E3B2A` | - |
| 選択済み | `2px solid #FFD700` | `#5D4520` | ✅マーク |
| 条件達成(未発動) | `2px solid #FFD700` | `#5D4520` | 光るパルス |
| 発動済み | `2px solid #4B5563` | `#374151` | ✓(グレーアウト) |

### 5.6 RecipePanel.tsx
```typescript
interface RecipePanelProps {
  selectedRecipes: Recipe[];
  activeRecipes: Set<string>;
  usedRecipes: Set<string>;
  onActivate: (recipeId: string) => void;
}
```
- プレイ画面下部に3枚を横並びで小さく表示
- 条件達成レシピは光り、タップで発動

### 5.7 MultiplierDisplay.tsx
```typescript
interface MultiplierDisplayProps {
  multiplier: number;
  isActive: boolean;   // 倍率適用直後
}
```
- `x${multiplier}` を赤い大フォントで表示
- `isActive` 時: 脈動アニメーション（`animate-pulse` + `scale(1.1)→scale(1.0)`）
- 倍率変更時: 数値が上方向にカウントアップするアニメーション

### 5.8 RoundHeader.tsx
- ラウンド番号(R1/10)
- 現在スコア(金色大フォント)
- 目標スコア(小さく表示: 「目標: 300」)
- スコアが目標の80%以上: 目標表示が緑に
- スコアが目標の50%未満: 目標表示が赤に

---

## 6. ロジック詳細設計

### 6.1 lib/gridLogic.ts

**スワイプ処理（2048ベース、合算方式）:**

```typescript
/**
 * スワイプによるタイル移動+合算
 * 2048との違い: 同じ数字でなくても隣接するタイルが合算される
 * ルール:
 * - タイルは指定方向の端までスライド
 * - 隣接するタイル同士が衝突したら合算
 * - 合算は1回のスワイプで各タイル1回まで
 * - 合算結果が19以上なら消滅（スコアに加算）
 */
function swipe(
  grid: (number | null)[][],
  dir: 'up' | 'down' | 'left' | 'right'
): {
  newGrid: (number | null)[][];
  mergeScore: number;           // 合算で得たスコア
  eliminatedScore: number;      // 消滅で得たスコア
  eliminatedCount: number;      // 消滅タイル数
  moved: boolean;               // 盤面に変化があったか
  mergePositions: { row: number; col: number }[];  // 合体位置（アニメ用）
  eliminatePositions: { row: number; col: number }[];  // 消滅位置（アニメ用）
} {
  // 方向に応じて行/列を走査
  // 各行（or列）について:
  //   1. nullを除外してタイルを方向側に詰める
  //   2. 隣接タイルを合算（方向端から順に、1回のみ）
  //   3. 合算結果が19以上なら消滅→スコア加算
  //   4. 再度nullを除外して詰める

  // 実装は2048の標準実装を参考に、合体条件を変更
  // 2048: a === b なら合体
  // 本作: 常に隣接タイルが合体（ただし1回のスワイプで各タイル1回まで）

  const size = 4;
  let newGrid = grid.map(row => [...row]);
  let mergeScore = 0;
  let eliminatedScore = 0;
  let eliminatedCount = 0;
  let moved = false;
  const mergePositions: { row: number; col: number }[] = [];
  const eliminatePositions: { row: number; col: number }[] = [];

  // 方向に応じた走査
  const lines = extractLines(newGrid, dir);

  for (let lineIdx = 0; lineIdx < size; lineIdx++) {
    const line = lines[lineIdx].filter(v => v !== null) as number[];
    const merged: boolean[] = Array(line.length).fill(false);
    const newLine: (number | null)[] = [];

    // 端から順に合算チェック
    for (let i = 0; i < line.length; i++) {
      if (i > 0 && !merged[i] && !merged[i - 1]) {
        // 隣接タイルを合算
        const sum = newLine[newLine.length - 1]! + line[i];
        if (sum >= 19) {
          // 消滅
          newLine[newLine.length - 1] = null;
          eliminatedScore += sum * 10;
          eliminatedCount++;
          // 消滅位置を記録
        } else {
          newLine[newLine.length - 1] = sum;
          mergeScore += sum;
        }
        merged[i] = true;
      } else {
        newLine.push(line[i]);
      }
    }

    // nullを除外して端に詰める
    const compacted = newLine.filter(v => v !== null);
    while (compacted.length < size) compacted.push(null);

    // 変化チェック
    const originalLine = lines[lineIdx];
    if (!arraysEqual(compacted, originalLine)) moved = true;

    // グリッドに書き戻し
    setLine(newGrid, lineIdx, compacted, dir);
  }

  return { newGrid, mergeScore, eliminatedScore, eliminatedCount, moved, mergePositions, eliminatePositions };
}

/**
 * スワイプ後に新しいタイルを空きマスに配置
 */
function addNewTile(
  grid: (number | null)[][],
  value: number
): { grid: (number | null)[][]; position: { row: number; col: number } | null } {
  const emptyPositions: { row: number; col: number }[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === null) emptyPositions.push({ row: r, col: c });
    }
  }

  if (emptyPositions.length === 0) return { grid, position: null };

  const pos = emptyPositions[Math.floor(Math.random() * emptyPositions.length)];
  const newGrid = grid.map(row => [...row]);
  newGrid[pos.row][pos.col] = value;

  return { grid: newGrid, position: pos };
}

/**
 * ゲームオーバー判定
 * 空マスがなく、かつどの方向にスワイプしても変化しない
 */
function isGridStuck(grid: (number | null)[][]): boolean {
  // 空マスがあれば続行可
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === null) return false;
    }
  }
  // 全方向でスワイプしても変化しないか
  for (const dir of ['up', 'down', 'left', 'right'] as const) {
    const { moved } = swipe(grid, dir);
    if (moved) return false;
  }
  return true;
}

/**
 * 初期盤面生成
 * ランダムに2個のタイル(1-3)を配置
 */
function generateInitialGrid(): (number | null)[][] {
  const grid: (number | null)[][] = Array.from({ length: 4 }, () =>
    Array(4).fill(null)
  );
  // 2個のタイルをランダム配置
  let placed = 0;
  while (placed < 2) {
    const r = Math.floor(Math.random() * 4);
    const c = Math.floor(Math.random() * 4);
    if (grid[r][c] === null) {
      grid[r][c] = Math.floor(Math.random() * 3) + 1; // 1-3
      placed++;
    }
  }
  return grid;
}

/**
 * 次のタイルプレビューを生成
 */
function generateNextTiles(round: number): number[] {
  // ラウンドが進むと大きい数字も出現
  const maxValue = Math.min(3 + round, 9);
  return [
    Math.floor(Math.random() * maxValue) + 1,
    Math.floor(Math.random() * maxValue) + 1,
  ];
}
```

### 6.2 lib/recipes.ts

```typescript
/** レシピ定義（15種） */
const ALL_RECIPES: Recipe[] = [
  {
    id: 'golden',
    name: '黄金律',
    description: '同じ数字が3つ以上盤面にある',
    multiplier: 3,
    minRound: 1,
    emoji: '🥇',
    checkCondition: (grid) => {
      const counts = new Map<number, number>();
      for (const row of grid) {
        for (const val of row) {
          if (val !== null) counts.set(val, (counts.get(val) || 0) + 1);
        }
      }
      return Array.from(counts.values()).some(c => c >= 3);
    },
  },
  {
    id: 'sequence',
    name: '連番の秘術',
    description: '連続する3つの数字が盤面にある',
    multiplier: 4,
    minRound: 1,
    emoji: '🔢',
    checkCondition: (grid) => {
      const values = new Set<number>();
      for (const row of grid) {
        for (const val of row) {
          if (val !== null) values.add(val);
        }
      }
      for (const v of values) {
        if (values.has(v + 1) && values.has(v + 2)) return true;
      }
      return false;
    },
  },
  {
    id: 'prime',
    name: '素数の導き',
    description: '素数(2,3,5,7,11,13)が3つ以上',
    multiplier: 5,
    minRound: 2,
    emoji: '🔮',
    checkCondition: (grid) => {
      const primes = new Set([2, 3, 5, 7, 11, 13]);
      let count = 0;
      for (const row of grid) {
        for (const val of row) {
          if (val !== null && primes.has(val)) count++;
        }
      }
      return count >= 3;
    },
  },
  {
    id: 'even',
    name: '偶数の調和',
    description: '1行が全て偶数',
    multiplier: 4,
    minRound: 2,
    emoji: '⚖️',
    checkCondition: (grid) => {
      return grid.some(row =>
        row.every(val => val !== null && val % 2 === 0)
      );
    },
  },
  {
    id: 'odd',
    name: '奇数の反乱',
    description: '1列が全て奇数',
    multiplier: 4,
    minRound: 2,
    emoji: '⚡',
    checkCondition: (grid) => {
      for (let c = 0; c < 4; c++) {
        if (grid.every(row => row[c] !== null && row[c]! % 2 === 1)) return true;
      }
      return false;
    },
  },
  {
    id: 'fib',
    name: 'フィボナッチ螺旋',
    description: '1,2,3,5,8が全て盤面にある',
    multiplier: 6,
    minRound: 3,
    emoji: '🌀',
    checkCondition: (grid) => {
      const values = new Set<number>();
      for (const row of grid) {
        for (const val of row) {
          if (val !== null) values.add(val);
        }
      }
      return [1, 2, 3, 5, 8].every(n => values.has(n));
    },
  },
  {
    id: 'perfect',
    name: '完全数の祝福',
    description: '6が盤面にある',
    multiplier: 3,
    minRound: 1,
    emoji: '✨',
    checkCondition: (grid) => {
      return grid.some(row => row.some(val => val === 6));
    },
  },
  {
    id: 'double',
    name: '二重奏',
    description: '同じ数字のペアが2組以上',
    multiplier: 5,
    minRound: 3,
    emoji: '🎵',
    checkCondition: (grid) => {
      const counts = new Map<number, number>();
      for (const row of grid) {
        for (const val of row) {
          if (val !== null) counts.set(val, (counts.get(val) || 0) + 1);
        }
      }
      let pairCount = 0;
      for (const count of counts.values()) {
        pairCount += Math.floor(count / 2);
      }
      return pairCount >= 2;
    },
  },
  {
    id: 'sum10',
    name: '十の調和',
    description: '隣接する2マスの合計が10',
    multiplier: 3,
    minRound: 1,
    emoji: '🎯',
    checkCondition: (grid) => {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (grid[r][c] === null) continue;
          // 右隣
          if (c + 1 < 4 && grid[r][c + 1] !== null &&
              grid[r][c]! + grid[r][c + 1]! === 10) return true;
          // 下隣
          if (r + 1 < 4 && grid[r + 1][c] !== null &&
              grid[r][c]! + grid[r + 1][c]! === 10) return true;
        }
      }
      return false;
    },
  },
  {
    id: 'max',
    name: '極大値の王',
    description: '盤面最大値が15以上',
    multiplier: 8,
    minRound: 4,
    emoji: '👑',
    checkCondition: (grid) => {
      let maxVal = 0;
      for (const row of grid) {
        for (const val of row) {
          if (val !== null && val > maxVal) maxVal = val;
        }
      }
      return maxVal >= 15;
    },
  },
  {
    id: 'min',
    name: '極小値の賢者',
    description: '1が3つ以上盤面にある',
    multiplier: 4,
    minRound: 2,
    emoji: '🧙',
    checkCondition: (grid) => {
      let count = 0;
      for (const row of grid) {
        for (const val of row) {
          if (val === 1) count++;
        }
      }
      return count >= 3;
    },
  },
  {
    id: 'diagonal',
    name: '対角線の力',
    description: '対角線上の数字が全て同じ',
    multiplier: 10,
    minRound: 5,
    emoji: '💎',
    checkCondition: (grid) => {
      // 主対角線チェック
      const diag1 = [grid[0][0], grid[1][1], grid[2][2], grid[3][3]];
      if (diag1.every(v => v !== null && v === diag1[0])) return true;
      // 副対角線チェック
      const diag2 = [grid[0][3], grid[1][2], grid[2][1], grid[3][0]];
      if (diag2.every(v => v !== null && v === diag2[0])) return true;
      return false;
    },
  },
  {
    id: 'cross',
    name: '十字の紋章',
    description: '中央行と中央列の合計が同じ',
    multiplier: 7,
    minRound: 4,
    emoji: '✝️',
    checkCondition: (grid) => {
      // 中央行: row 1, row 2
      // 中央列: col 1, col 2
      // 行1の合計 vs 列1の合計
      const row1Sum = grid[1].reduce((s, v) => s + (v || 0), 0);
      const row2Sum = grid[2].reduce((s, v) => s + (v || 0), 0);
      const col1Sum = grid.reduce((s, row) => s + (row[1] || 0), 0);
      const col2Sum = grid.reduce((s, row) => s + (row[2] || 0), 0);
      return (row1Sum + row2Sum) === (col1Sum + col2Sum) &&
             (row1Sum + row2Sum) > 0;
    },
  },
  {
    id: 'square',
    name: '四角数の結界',
    description: '1,4,9,16が全て盤面にある',
    multiplier: 6,
    minRound: 3,
    emoji: '🔲',
    checkCondition: (grid) => {
      const values = new Set<number>();
      for (const row of grid) {
        for (const val of row) {
          if (val !== null) values.add(val);
        }
      }
      return [1, 4, 9, 16].every(n => values.has(n));
    },
  },
  {
    id: 'mirror',
    name: '鏡面の術',
    description: '盤面が左右対称',
    multiplier: 15,
    minRound: 6,
    emoji: '🪞',
    checkCondition: (grid) => {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 2; c++) {
          if (grid[r][c] !== grid[r][3 - c]) return false;
        }
      }
      return true;
    },
  },
];

/**
 * 指定ラウンドで使用可能なレシピを返す
 */
function getAvailableRecipes(round: number): Recipe[] {
  return ALL_RECIPES.filter(r => r.minRound <= round);
}

/**
 * ラウンド開始時にレシピ候補5枚を選出
 */
function selectRecipeCandidates(round: number): Recipe[] {
  const available = getAvailableRecipes(round);
  const shuffled = [...available].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(5, available.length));
}

/**
 * 現在の盤面で条件を満たしているレシピを判定
 */
function checkActiveRecipes(
  grid: (number | null)[][],
  selectedRecipes: Recipe[],
  usedRecipes: Set<string>
): Set<string> {
  const active = new Set<string>();
  for (const recipe of selectedRecipes) {
    if (usedRecipes.has(recipe.id)) continue;
    if (recipe.checkCondition(grid)) {
      active.add(recipe.id);
    }
  }
  return active;
}
```

### 6.3 lib/alchemyReducer.ts

```typescript
/**
 * ラウンド目標スコア計算
 */
function getTargetScore(round: number): number {
  // R1=100, R2=300, R3=800, R4=2000, R5=5000, ...
  return Math.floor(100 * Math.pow(2.5, round - 1));
}

function alchemyReducer(state: AlchemyState, action: AlchemyAction): AlchemyState {
  switch (action.type) {
    case 'START':
      return {
        ...state,
        phase: 'recipe-select',
        round: 1,
        grid: generateInitialGrid(),
        score: 0,
        roundScore: 0,
        currentMultiplier: 1,
        targetScore: getTargetScore(1),
        availableRecipes: selectRecipeCandidates(1),
        selectedRecipes: [],
        activeRecipes: new Set(),
        usedRecipes: new Set(),
        nextTiles: generateNextTiles(1),
        maxMultiplier: 1,
        totalTilesEliminated: 0,
        moveCount: 0,
      };

    case 'SELECT_RECIPE': {
      const selected = [...state.selectedRecipes];
      const recipe = state.availableRecipes.find(r => r.id === action.recipeId);
      if (!recipe) return state;

      const existingIndex = selected.findIndex(r => r.id === action.recipeId);
      if (existingIndex >= 0) {
        // 選択解除
        selected.splice(existingIndex, 1);
      } else if (selected.length < 3) {
        // 追加選択
        selected.push(recipe);
      }

      return { ...state, selectedRecipes: selected };
    }

    case 'CONFIRM_RECIPES': {
      if (state.selectedRecipes.length !== 3) return state;
      return {
        ...state,
        phase: 'playing',
        activeRecipes: checkActiveRecipes(state.grid, state.selectedRecipes, state.usedRecipes),
      };
    }

    case 'SWIPE': {
      if (state.phase !== 'playing') return state;

      const result = swipe(state.grid, action.dir);
      if (!result.moved) return state;

      // 新タイル追加
      const { grid: gridWithNewTile } = addNewTile(result.newGrid, state.nextTiles[0]);

      // スコア計算
      const moveScore = result.mergeScore + result.eliminatedScore;
      const newRoundScore = state.roundScore + moveScore;

      // レシピ条件チェック
      const activeRecipes = checkActiveRecipes(
        gridWithNewTile,
        state.selectedRecipes,
        state.usedRecipes
      );

      // 次のタイルプレビュー更新
      const newNextTiles = [state.nextTiles[1], generateNextTiles(state.round)[0]];

      // ゲームオーバー判定
      if (isGridStuck(gridWithNewTile)) {
        // 目標スコア未達成
        if (newRoundScore < state.targetScore) {
          return {
            ...state,
            phase: 'game-over',
            grid: gridWithNewTile,
            roundScore: newRoundScore,
            score: state.score + newRoundScore,
          };
        }
      }

      return {
        ...state,
        grid: gridWithNewTile,
        roundScore: newRoundScore,
        activeRecipes,
        nextTiles: newNextTiles,
        totalTilesEliminated: state.totalTilesEliminated + result.eliminatedCount,
        moveCount: state.moveCount + 1,
      };
    }

    case 'ACTIVATE_RECIPE': {
      if (!state.activeRecipes.has(action.recipeId)) return state;
      if (state.usedRecipes.has(action.recipeId)) return state;

      const recipe = state.selectedRecipes.find(r => r.id === action.recipeId)!;
      const newMultiplier = state.currentMultiplier * recipe.multiplier;
      const newRoundScore = state.roundScore * recipe.multiplier;

      const newUsed = new Set(state.usedRecipes);
      newUsed.add(action.recipeId);

      // レシピ発動後の条件再チェック
      const newActive = checkActiveRecipes(state.grid, state.selectedRecipes, newUsed);

      return {
        ...state,
        currentMultiplier: newMultiplier,
        roundScore: newRoundScore,
        maxMultiplier: Math.max(state.maxMultiplier, newMultiplier),
        usedRecipes: newUsed,
        activeRecipes: newActive,
      };
    }

    case 'CHECK_ROUND_END': {
      if (state.roundScore >= state.targetScore) {
        return { ...state, phase: 'round-clear' };
      }
      if (isGridStuck(state.grid)) {
        return {
          ...state,
          phase: 'game-over',
          score: state.score + state.roundScore,
        };
      }
      return state;
    }

    case 'NEXT_ROUND': {
      if (state.round >= 10) {
        // 全10ラウンドクリア → エンディング
        return {
          ...state,
          phase: 'game-over',
          score: state.score + state.roundScore,
        };
      }

      const nextRound = state.round + 1;
      return {
        ...state,
        phase: 'recipe-select',
        round: nextRound,
        grid: generateInitialGrid(),
        score: state.score + state.roundScore,
        roundScore: 0,
        currentMultiplier: 1,
        targetScore: getTargetScore(nextRound),
        availableRecipes: selectRecipeCandidates(nextRound),
        selectedRecipes: [],
        activeRecipes: new Set(),
        usedRecipes: new Set(),
        nextTiles: generateNextTiles(nextRound),
        moveCount: 0,
      };
    }

    case 'RESTART':
      return { ...state, phase: 'title' };

    default:
      return state;
  }
}
```

---

## 7. スコアシステム詳細

```
基本スコア = タイル合算値
消滅ボーナス = 消滅タイル値 × 10
レシピ倍率 = roundScore × recipe.multiplier（累積乗算）

例:
  R1で 5+3=8 合算 → roundScore = 8
  黄金律(x3)発動 → roundScore = 24
  連番の秘術(x4)発動 → roundScore = 96

ラウンドクリア条件: roundScore >= targetScore
ラウンド終了時: score += roundScore
```

---

## 8. 目標スコア表

| ラウンド | 目標スコア | 倍率なしでの必要合算 |
|---|---|---|
| R1 | 100 | 100 |
| R2 | 250 | 250 |
| R3 | 625 | 625（レシピ必須） |
| R4 | 1,563 | レシピ2つ必須 |
| R5 | 3,906 | レシピ3つ必須 |
| R6 | 9,766 | 高倍率レシピ必須 |
| R7 | 24,414 | 高倍率レシピ必須 |
| R8 | 61,035 | x10以上レシピ必須 |
| R9 | 152,588 | x15レシピ or 複合必須 |
| R10 | 381,470 | 全レシピフル活用必須 |

---

## 9. シェアテキスト

```typescript
function generateShareText(
  round: number,
  score: number,
  maxMultiplier: number
): string {
  const roundStars = '⭐'.repeat(Math.min(round, 10));
  return `数字錬金術 Number Alchemy\n` +
    `R${round}クリア！ ${roundStars}\n` +
    `最高倍率 x${maxMultiplier.toLocaleString()}\n` +
    `Score: ${score.toLocaleString()} 🔮\n` +
    `#数字錬金術`;
}
```

---

## 10. localStorage設計

```typescript
const STORAGE_KEY = 'number-alchemy-highscore';

interface AlchemyRecord {
  highScore: number;
  bestRound: number;
  bestMultiplier: number;
}
```

---

## 11. 効果音

| イベント | 音の特徴 | 周波数 | 長さ |
|---|---|---|---|
| タイル移動 | 石が滑る音 | 200→300Hz | 0.1s |
| タイル合算 | 金属音 | 500→800Hz | 0.15s |
| タイル消滅 | 爆発音 | 300→1200Hz+ノイズ | 0.3s |
| レシピ発動 | 魔法音 | 400→800→1200Hz | 0.4s |
| ラウンドクリア | ファンファーレ | ドミソド(高) | 0.5s |
| ゲームオーバー | 崩壊音 | 300→50Hz | 0.5s |
| レシピ選択 | クリック | 600Hz | 0.05s |
| レシピ条件達成 | キラキラ | 1000→1500Hz | 0.2s |

---

## 12. パフォーマンス注意事項

1. **レシピ条件チェック**: 毎スワイプ後に3レシピの条件を判定。4x4=16マスなので計算量は軽微。
2. **タイル移動アニメーション**: CSS transitionで `transform: translate()` を使用。React の key は `tile-${id}` でユニークIDを振り、DOM要素の再マウントを防ぐ。
3. **レシピ発動の倍率オーバーフロー**: `currentMultiplier` が Number.MAX_SAFE_INTEGER を超える可能性は低いが、表示時に `toLocaleString()` で桁区切りする。
