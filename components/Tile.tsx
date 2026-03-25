'use client';

import React from 'react';

interface TileProps {
  value: number;
  row: number;
  col: number;
  isNew: boolean;
  isMerging: boolean;
  isEliminating: boolean;
}

function getTileStyle(value: number): { bg: string; text: string; shadow: string } {
  if (value <= 3) return { bg: '#D4A574', text: '#3E2723', shadow: '0 2px 4px #00000040' };
  if (value <= 6) return { bg: '#C0C0C0', text: '#1a1a1a', shadow: '0 2px 6px #00000050' };
  if (value <= 9) return { bg: '#FFD700', text: '#3E2723', shadow: '0 2px 8px #FFD70060' };
  if (value <= 12) return { bg: '#B8860B', text: '#fff', shadow: '0 3px 10px #B8860B60' };
  if (value <= 15) return { bg: '#E5E4E2', text: '#1a1a1a', shadow: '0 3px 12px #E5E4E260' };
  return { bg: '#FF4500', text: '#fff', shadow: '0 4px 15px #FF450080' };
}

export default function Tile({ value, isNew, isMerging, isEliminating }: TileProps) {
  const style = getTileStyle(value);

  let animClass = '';
  if (isEliminating) animClass = 'animate-eliminate';
  else if (isNew) animClass = 'animate-appear';
  else if (isMerging) animClass = 'animate-merge';

  const fontSize = value >= 10 ? 'text-lg' : 'text-2xl';

  return (
    <div
      className={`w-full h-full rounded-lg flex items-center justify-center font-bold ${fontSize} ${animClass}`}
      style={{
        backgroundColor: style.bg,
        color: style.text,
        boxShadow: style.shadow,
      }}
    >
      {value}
    </div>
  );
}
