import { AlchemyState, AlchemyAction } from './types';
import { swipe, addNewTile, isGridStuck, generateInitialGrid, generateNextTiles } from './gridLogic';
import { selectRecipeCandidates, checkActiveRecipes } from './recipes';

const STORAGE_KEY = 'number-alchemy-highscore';

/**
 * ラウンド目標スコア計算
 */
export function getTargetScore(round: number): number {
  return Math.floor(100 * Math.pow(2.5, round - 1));
}

function loadHighScore(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const record = JSON.parse(data);
      return record.highScore || 0;
    }
  } catch {
    // ignore
  }
  return 0;
}

function saveRecord(score: number, round: number, multiplier: number): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = localStorage.getItem(STORAGE_KEY);
    const record = existing ? JSON.parse(existing) : { highScore: 0, bestRound: 0, bestMultiplier: 0 };
    record.highScore = Math.max(record.highScore, score);
    record.bestRound = Math.max(record.bestRound, round);
    record.bestMultiplier = Math.max(record.bestMultiplier, multiplier);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // ignore
  }
}

export const initialState: AlchemyState = {
  phase: 'title',
  round: 1,
  grid: Array.from({ length: 4 }, () => Array(4).fill(null)),
  score: 0,
  roundScore: 0,
  currentMultiplier: 1,
  targetScore: 100,
  availableRecipes: [],
  selectedRecipes: [],
  activeRecipes: new Set(),
  usedRecipes: new Set(),
  nextTiles: [1, 1],
  maxMultiplier: 1,
  highScore: 0,
  totalTilesEliminated: 0,
  moveCount: 0,
};

export function alchemyReducer(state: AlchemyState, action: AlchemyAction): AlchemyState {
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
        highScore: loadHighScore(),
        totalTilesEliminated: 0,
        moveCount: 0,
      };

    case 'SELECT_RECIPE': {
      const selected = [...state.selectedRecipes];
      const recipe = state.availableRecipes.find(r => r.id === action.recipeId);
      if (!recipe) return state;

      const existingIndex = selected.findIndex(r => r.id === action.recipeId);
      if (existingIndex >= 0) {
        selected.splice(existingIndex, 1);
      } else if (selected.length < 3) {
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
        if (newRoundScore < state.targetScore) {
          const finalScore = state.score + newRoundScore;
          saveRecord(finalScore, state.round, state.maxMultiplier);
          return {
            ...state,
            phase: 'game-over',
            grid: gridWithNewTile,
            roundScore: newRoundScore,
            score: finalScore,
            highScore: Math.max(state.highScore, finalScore),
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
        const finalScore = state.score + state.roundScore;
        saveRecord(finalScore, state.round, state.maxMultiplier);
        return {
          ...state,
          phase: 'game-over',
          score: finalScore,
          highScore: Math.max(state.highScore, finalScore),
        };
      }
      return state;
    }

    case 'NEXT_ROUND': {
      if (state.round >= 10) {
        const finalScore = state.score + state.roundScore;
        saveRecord(finalScore, state.round, state.maxMultiplier);
        return {
          ...state,
          phase: 'game-over',
          score: finalScore,
          highScore: Math.max(state.highScore, finalScore),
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
      return { ...initialState, highScore: state.highScore, phase: 'title' };

    default:
      return state;
  }
}
