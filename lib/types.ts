/** レシピ定義 */
export interface Recipe {
  id: string;
  name: string;
  description: string;
  multiplier: number;
  minRound: number;
  checkCondition: (grid: (number | null)[][]) => boolean;
  emoji: string;
}

/** ゲームフェーズ */
export type AlchemyPhase = 'title' | 'recipe-select' | 'playing' | 'round-clear' | 'game-over';

/** ゲーム状態 */
export interface AlchemyState {
  phase: AlchemyPhase;
  round: number;
  grid: (number | null)[][];
  score: number;
  roundScore: number;
  currentMultiplier: number;
  targetScore: number;
  availableRecipes: Recipe[];
  selectedRecipes: Recipe[];
  activeRecipes: Set<string>;
  usedRecipes: Set<string>;
  nextTiles: number[];
  maxMultiplier: number;
  highScore: number;
  totalTilesEliminated: number;
  moveCount: number;
}

/** アクション */
export type AlchemyAction =
  | { type: 'START' }
  | { type: 'SELECT_RECIPE'; recipeId: string }
  | { type: 'CONFIRM_RECIPES' }
  | { type: 'SWIPE'; dir: 'up' | 'down' | 'left' | 'right' }
  | { type: 'ACTIVATE_RECIPE'; recipeId: string }
  | { type: 'CHECK_ROUND_END' }
  | { type: 'NEXT_ROUND' }
  | { type: 'RESTART' };

/** localStorage用レコード */
export interface AlchemyRecord {
  highScore: number;
  bestRound: number;
  bestMultiplier: number;
}
