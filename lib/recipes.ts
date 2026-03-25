import { Recipe } from './types';

/** レシピ定義（15種） */
export const ALL_RECIPES: Recipe[] = [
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
      const diag1 = [grid[0][0], grid[1][1], grid[2][2], grid[3][3]];
      if (diag1.every(v => v !== null && v === diag1[0])) return true;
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
      const row1Sum = grid[1].reduce((s: number, v) => s + (v || 0), 0);
      const row2Sum = grid[2].reduce((s: number, v) => s + (v || 0), 0);
      const col1Sum = grid.reduce((s: number, row) => s + (row[1] || 0), 0);
      const col2Sum = grid.reduce((s: number, row) => s + (row[2] || 0), 0);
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
export function getAvailableRecipes(round: number): Recipe[] {
  return ALL_RECIPES.filter(r => r.minRound <= round);
}

/**
 * ラウンド開始時にレシピ候補5枚を選出
 */
export function selectRecipeCandidates(round: number): Recipe[] {
  const available = getAvailableRecipes(round);
  const shuffled = [...available].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(5, available.length));
}

/**
 * 現在の盤面で条件を満たしているレシピを判定
 */
export function checkActiveRecipes(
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
