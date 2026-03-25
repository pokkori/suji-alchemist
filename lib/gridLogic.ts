type Dir = 'up' | 'down' | 'left' | 'right';

export interface SwipeResult {
  newGrid: (number | null)[][];
  mergeScore: number;
  eliminatedScore: number;
  eliminatedCount: number;
  moved: boolean;
  mergePositions: { row: number; col: number }[];
  eliminatePositions: { row: number; col: number }[];
}

function extractLines(
  grid: (number | null)[][],
  dir: Dir
): (number | null)[][] {
  const size = 4;
  const lines: (number | null)[][] = [];

  if (dir === 'left' || dir === 'right') {
    for (let r = 0; r < size; r++) {
      const line = [...grid[r]];
      if (dir === 'right') line.reverse();
      lines.push(line);
    }
  } else {
    for (let c = 0; c < size; c++) {
      const line: (number | null)[] = [];
      for (let r = 0; r < size; r++) {
        line.push(grid[r][c]);
      }
      if (dir === 'down') line.reverse();
      lines.push(line);
    }
  }

  return lines;
}

function setLine(
  grid: (number | null)[][],
  lineIdx: number,
  line: (number | null)[],
  dir: Dir
): void {
  const size = 4;
  const restored = [...line];
  if (dir === 'right' || dir === 'down') restored.reverse();

  if (dir === 'left' || dir === 'right') {
    for (let c = 0; c < size; c++) {
      grid[lineIdx][c] = restored[c];
    }
  } else {
    for (let r = 0; r < size; r++) {
      grid[r][lineIdx] = restored[r];
    }
  }
}

function arraysEqual(a: (number | null)[], b: (number | null)[]): boolean {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * スワイプによるタイル移動+合算
 *
 * 2048との違い: 同じ数字でなくても隣接するタイルが合算される
 * ルール:
 * - タイルは指定方向の端までスライド
 * - 隣接するタイル同士が衝突したら合算
 * - 合算は1回のスワイプで各タイル1回まで
 * - 合算結果が19以上なら消滅（スコアに加算）
 */
export function swipe(
  grid: (number | null)[][],
  dir: Dir
): SwipeResult {
  const size = 4;
  const newGrid = grid.map(row => [...row]);
  let mergeScore = 0;
  let eliminatedScore = 0;
  let eliminatedCount = 0;
  let moved = false;
  const mergePositions: { row: number; col: number }[] = [];
  const eliminatePositions: { row: number; col: number }[] = [];

  const lines = extractLines(newGrid, dir);

  for (let lineIdx = 0; lineIdx < size; lineIdx++) {
    const originalLine = [...lines[lineIdx]];

    // 1. nullを除外してタイルを方向側に詰める
    const tiles = originalLine.filter(v => v !== null) as number[];

    // 2. 端から順に隣接タイルを合算（各タイル1回まで）
    // Design doc: i > 0 && !merged[i] && !merged[i-1] のチェック
    const result: (number | null)[] = [];
    const mergedFlags: boolean[] = Array(tiles.length).fill(false);

    for (let i = 0; i < tiles.length; i++) {
      if (i > 0 && !mergedFlags[i] && !mergedFlags[i - 1]) {
        // 前のタイル（resultの最後）と合算
        const sum = (result[result.length - 1] as number) + tiles[i];
        if (sum >= 19) {
          // 消滅
          result[result.length - 1] = null;
          eliminatedScore += sum * 10;
          eliminatedCount++;
        } else {
          result[result.length - 1] = sum;
          mergeScore += sum;
        }
        mergedFlags[i] = true;
        // Mark the previous tile as merged too (it was at index i-1 conceptually)
        mergedFlags[i - 1] = true;
      } else {
        result.push(tiles[i]);
      }
    }

    // 3. nullを除外して端に詰める（消滅後の穴を埋める）
    const compacted: (number | null)[] = result.filter(v => v !== null);
    while (compacted.length < size) compacted.push(null);

    if (!arraysEqual(compacted, originalLine)) moved = true;

    setLine(newGrid, lineIdx, compacted, dir);
  }

  return { newGrid, mergeScore, eliminatedScore, eliminatedCount, moved, mergePositions, eliminatePositions };
}

/**
 * スワイプ後に新しいタイルを空きマスに配置
 */
export function addNewTile(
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
 */
export function isGridStuck(grid: (number | null)[][]): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === null) return false;
    }
  }
  for (const dir of ['up', 'down', 'left', 'right'] as const) {
    const { moved } = swipe(grid, dir);
    if (moved) return false;
  }
  return true;
}

/**
 * 初期盤面生成（ランダムに2個のタイル 1-3 を配置）
 */
export function generateInitialGrid(): (number | null)[][] {
  const grid: (number | null)[][] = Array.from({ length: 4 }, () =>
    Array(4).fill(null)
  );
  let placed = 0;
  while (placed < 2) {
    const r = Math.floor(Math.random() * 4);
    const c = Math.floor(Math.random() * 4);
    if (grid[r][c] === null) {
      grid[r][c] = Math.floor(Math.random() * 3) + 1;
      placed++;
    }
  }
  return grid;
}

/**
 * 次のタイルプレビューを生成
 */
export function generateNextTiles(round: number): number[] {
  const maxValue = Math.min(3 + round, 9);
  return [
    Math.floor(Math.random() * maxValue) + 1,
    Math.floor(Math.random() * maxValue) + 1,
  ];
}
