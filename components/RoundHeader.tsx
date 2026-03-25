'use client';

import React from 'react';
import NextTilePreview from './NextTilePreview';
import MultiplierDisplay from './MultiplierDisplay';

interface RoundHeaderProps {
  round: number;
  roundScore: number;
  targetScore: number;
  currentMultiplier: number;
  nextTiles: number[];
  isMultiplierActive: boolean;
}

export default function RoundHeader({
  round,
  roundScore,
  targetScore,
  currentMultiplier,
  nextTiles,
  isMultiplierActive,
}: RoundHeaderProps) {
  const progress = Math.min(roundScore / targetScore, 1);
  const progressColor =
    progress >= 0.8 ? '#22C55E' : progress < 0.5 ? '#EF4444' : '#FFD700';

  return (
    <div className="w-full max-w-[340px] mx-auto mb-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-amber-200/60 text-sm font-bold">R{round}/10</span>
        <NextTilePreview nextTiles={nextTiles} />
      </div>

      <div className="text-center mb-1">
        <span
          className="text-3xl font-black"
          style={{ color: '#FFD700', textShadow: '0 0 10px #FFD70040' }}
          key={roundScore}
        >
          {roundScore.toLocaleString()}
        </span>
      </div>

      <div
        className="relative w-full h-3 rounded-full overflow-hidden mb-1"
        style={{ backgroundColor: '#5D4037' }}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${progress * 100}%`,
            backgroundColor: progressColor,
          }}
        />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs" style={{ color: progressColor }}>
          目標: {targetScore.toLocaleString()}
        </span>
        <MultiplierDisplay multiplier={currentMultiplier} isActive={isMultiplierActive} />
      </div>
    </div>
  );
}
