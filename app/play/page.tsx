'use client';

import React, { useReducer, useEffect, useCallback, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { alchemyReducer, initialState } from '@/lib/alchemyReducer';
import AlchemyBoard from '@/components/AlchemyBoard';
import RecipeSelector from '@/components/RecipeSelector';
import RecipePanel from '@/components/RecipePanel';
import RoundHeader from '@/components/RoundHeader';
import ResultModal from '@/components/ResultModal';
import {
  playMoveSound,
  playMergeSound,
  playEliminateSound,
  playRecipeActivateSound,
  playRoundClearSound,
  playGameOverSound,
  playSelectSound,
} from '@/lib/sound';

export default function PlayPage() {
  const router = useRouter();
  const [state, dispatch] = useReducer(alchemyReducer, initialState);
  const [newTilePos, setNewTilePos] = useState<{ row: number; col: number } | null>(null);
  const [multiplierActive, setMultiplierActive] = useState(false);
  const [roundClearShow, setRoundClearShow] = useState(false);
  const prevPhaseRef = useRef(state.phase);
  const prevMultiplierRef = useRef(state.currentMultiplier);

  // Start the game on mount
  useEffect(() => {
    dispatch({ type: 'START' });
  }, []);

  // Keyboard controls
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (state.phase !== 'playing') return;

    const dirMap: Record<string, 'up' | 'down' | 'left' | 'right'> = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right',
    };

    const dir = dirMap[e.key];
    if (dir) {
      e.preventDefault();
      dispatch({ type: 'SWIPE', dir });
    }
  }, [state.phase]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Sound effects and phase transitions
  useEffect(() => {
    if (state.phase === 'round-clear' && prevPhaseRef.current === 'playing') {
      playRoundClearSound();
      setRoundClearShow(true);
      const timer = setTimeout(() => {
        setRoundClearShow(false);
        dispatch({ type: 'NEXT_ROUND' });
      }, 2000);
      prevPhaseRef.current = state.phase;
      return () => clearTimeout(timer);
    }

    if (state.phase === 'game-over' && prevPhaseRef.current !== 'game-over') {
      playGameOverSound();
    }

    prevPhaseRef.current = state.phase;
  }, [state.phase]);

  // Multiplier change sound
  useEffect(() => {
    if (state.currentMultiplier > prevMultiplierRef.current) {
      setMultiplierActive(true);
      const timer = setTimeout(() => setMultiplierActive(false), 500);
      prevMultiplierRef.current = state.currentMultiplier;
      return () => clearTimeout(timer);
    }
    prevMultiplierRef.current = state.currentMultiplier;
  }, [state.currentMultiplier]);

  // Check round end after each move
  useEffect(() => {
    if (state.phase === 'playing' && state.moveCount > 0) {
      dispatch({ type: 'CHECK_ROUND_END' });
    }
  }, [state.moveCount, state.phase, state.roundScore]);

  const handleSwipe = useCallback((dir: 'up' | 'down' | 'left' | 'right') => {
    if (state.phase !== 'playing') return;
    playMoveSound();
    dispatch({ type: 'SWIPE', dir });
  }, [state.phase]);

  const handleSelectRecipe = useCallback((recipeId: string) => {
    playSelectSound();
    dispatch({ type: 'SELECT_RECIPE', recipeId });
  }, []);

  const handleConfirmRecipes = useCallback(() => {
    dispatch({ type: 'CONFIRM_RECIPES' });
  }, []);

  const handleActivateRecipe = useCallback((recipeId: string) => {
    playRecipeActivateSound();
    dispatch({ type: 'ACTIVATE_RECIPE', recipeId });
  }, []);

  const handleRestart = useCallback(() => {
    dispatch({ type: 'RESTART' });
    router.push('/');
  }, [router]);

  // Recipe select phase
  if (state.phase === 'recipe-select') {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="mb-4 text-center">
          <span className="text-amber-200/40 text-sm">
            トータルスコア: {state.score.toLocaleString()}
          </span>
        </div>
        <RecipeSelector
          availableRecipes={state.availableRecipes}
          selectedRecipes={state.selectedRecipes}
          onSelect={handleSelectRecipe}
          onConfirm={handleConfirmRecipes}
          round={state.round}
        />
      </main>
    );
  }

  // Playing phase (+ round clear overlay)
  if (state.phase === 'playing' || state.phase === 'round-clear') {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen p-2 relative">
        <RoundHeader
          round={state.round}
          roundScore={state.roundScore}
          targetScore={state.targetScore}
          currentMultiplier={state.currentMultiplier}
          nextTiles={state.nextTiles}
          isMultiplierActive={multiplierActive}
        />

        <AlchemyBoard
          grid={state.grid}
          onSwipe={handleSwipe}
          newTilePos={newTilePos}
        />

        <RecipePanel
          selectedRecipes={state.selectedRecipes}
          activeRecipes={state.activeRecipes}
          usedRecipes={state.usedRecipes}
          onActivate={handleActivateRecipe}
        />

        {/* Total score */}
        <div className="mt-2 text-amber-200/30 text-xs text-center">
          累計: {state.score.toLocaleString()} | 消滅: {state.totalTilesEliminated} | 手数: {state.moveCount}
        </div>

        {/* Round clear overlay */}
        {roundClearShow && (
          <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50 animate-round-clear">
            <div className="text-center">
              <p className="text-4xl font-black mb-2" style={{ color: '#FFD700' }}>
                ラウンドクリア！
              </p>
              <p className="text-xl text-amber-200">
                +{state.roundScore.toLocaleString()} pts
              </p>
            </div>
          </div>
        )}
      </main>
    );
  }

  // Game over phase
  if (state.phase === 'game-over') {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen p-4">
        <ResultModal
          round={state.round}
          score={state.score}
          maxMultiplier={state.maxMultiplier}
          highScore={state.highScore}
          totalTilesEliminated={state.totalTilesEliminated}
          onRestart={handleRestart}
        />
      </main>
    );
  }

  // Title phase (fallback - should redirect)
  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4">
      <p className="text-amber-200">Loading...</p>
    </main>
  );
}
