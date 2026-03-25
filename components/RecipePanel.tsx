'use client';

import React from 'react';
import { Recipe } from '@/lib/types';
import RecipeCard from './RecipeCard';

interface RecipePanelProps {
  selectedRecipes: Recipe[];
  activeRecipes: Set<string>;
  usedRecipes: Set<string>;
  onActivate: (recipeId: string) => void;
}

export default function RecipePanel({
  selectedRecipes,
  activeRecipes,
  usedRecipes,
  onActivate,
}: RecipePanelProps) {
  return (
    <div className="w-full max-w-[340px] mx-auto mt-2">
      <div className="grid grid-cols-3 gap-2">
        {selectedRecipes.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            isSelected={false}
            isActive={activeRecipes.has(recipe.id)}
            isUsed={usedRecipes.has(recipe.id)}
            onClick={() => {
              if (activeRecipes.has(recipe.id) && !usedRecipes.has(recipe.id)) {
                onActivate(recipe.id);
              }
            }}
            size="small"
          />
        ))}
      </div>
      {activeRecipes.size > 0 && (
        <p className="text-center text-amber-300/60 text-[10px] mt-1">
          光っているレシピをタップで発動！
        </p>
      )}
    </div>
  );
}
