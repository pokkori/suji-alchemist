'use client';

import React from 'react';
import { Recipe } from '@/lib/types';
import RecipeCard from './RecipeCard';

interface RecipeSelectorProps {
  availableRecipes: Recipe[];
  selectedRecipes: Recipe[];
  onSelect: (recipeId: string) => void;
  onConfirm: () => void;
  round: number;
}

export default function RecipeSelector({
  availableRecipes,
  selectedRecipes,
  onSelect,
  onConfirm,
  round,
}: RecipeSelectorProps) {
  const selectedIds = new Set(selectedRecipes.map(r => r.id));

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto px-4">
      <h2 className="text-xl font-bold text-amber-100 mb-1">
        ラウンド {round} - レシピ選択
      </h2>
      <p className="text-amber-200/60 text-sm mb-4">
        3つ選んでください（{selectedRecipes.length}/3）
      </p>

      <div className="grid grid-cols-2 gap-3 w-full mb-4">
        {availableRecipes.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            isSelected={selectedIds.has(recipe.id)}
            isActive={false}
            isUsed={false}
            onClick={() => onSelect(recipe.id)}
            size="large"
          />
        ))}
      </div>

      <button
        onClick={onConfirm}
        disabled={selectedRecipes.length !== 3}
        className={`px-8 py-3 rounded-lg text-lg font-bold transition-all duration-200 ${
          selectedRecipes.length === 3
            ? 'hover:scale-105 active:scale-95 cursor-pointer'
            : 'opacity-40 cursor-not-allowed'
        }`}
        style={{
          backgroundColor: selectedRecipes.length === 3 ? '#FFD700' : '#8B7355',
          color: '#3E2723',
          boxShadow: selectedRecipes.length === 3 ? '0 4px 15px #FFD70040' : 'none',
        }}
      >
        錬金開始
      </button>
    </div>
  );
}
