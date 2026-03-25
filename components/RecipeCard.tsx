'use client';

import React from 'react';
import { Recipe } from '@/lib/types';

interface RecipeCardProps {
  recipe: Recipe;
  isSelected: boolean;
  isActive: boolean;
  isUsed: boolean;
  onClick: () => void;
  size: 'large' | 'small';
}

export default function RecipeCard({
  recipe,
  isSelected,
  isActive,
  isUsed,
  onClick,
  size,
}: RecipeCardProps) {
  let borderColor = '#8B7355';
  let bgColor = '#4E3B2A';
  let extraClass = '';

  if (isUsed) {
    borderColor = '#4B5563';
    bgColor = '#374151';
  } else if (isActive) {
    borderColor = '#FFD700';
    bgColor = '#5D4520';
    extraClass = 'animate-pulse-gold';
  } else if (isSelected) {
    borderColor = '#FFD700';
    bgColor = '#5D4520';
  }

  const isLarge = size === 'large';

  return (
    <button
      onClick={onClick}
      disabled={isUsed}
      className={`rounded-lg text-left transition-all duration-200 ${extraClass} ${
        isUsed ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:scale-[1.02] active:scale-[0.98]'
      } ${isLarge ? 'p-3' : 'p-2'}`}
      style={{
        border: `2px solid ${borderColor}`,
        backgroundColor: bgColor,
        width: '100%',
      }}
    >
      <div className="flex items-start gap-2">
        <span className={isLarge ? 'text-2xl' : 'text-lg'}>{recipe.emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className={`font-bold text-amber-100 ${isLarge ? 'text-sm' : 'text-xs'}`}>
              {recipe.name}
            </span>
            <span
              className={`font-bold ${isLarge ? 'text-base' : 'text-sm'}`}
              style={{ color: '#FFD700' }}
            >
              x{recipe.multiplier}
            </span>
          </div>
          <p className={`text-amber-200/60 mt-0.5 ${isLarge ? 'text-xs' : 'text-[10px]'}`}>
            {recipe.description}
          </p>
        </div>
        {isSelected && !isUsed && (
          <span className="text-green-400 text-sm ml-1">&#10003;</span>
        )}
        {isUsed && (
          <span className="text-gray-500 text-sm ml-1">&#10003;</span>
        )}
      </div>
    </button>
  );
}
