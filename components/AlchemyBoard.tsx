'use client';

import React, { useRef, useCallback } from 'react';
import Tile from './Tile';

interface AlchemyBoardProps {
  grid: (number | null)[][];
  onSwipe: (dir: 'up' | 'down' | 'left' | 'right') => void;
  newTilePos: { row: number; col: number } | null;
}

export default function AlchemyBoard({ grid, onSwipe, newTilePos }: AlchemyBoardProps) {
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStart.current.x;
    const dy = touch.clientY - touchStart.current.y;
    const threshold = 30;

    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      onSwipe(dx > 0 ? 'right' : 'left');
    } else {
      onSwipe(dy > 0 ? 'down' : 'up');
    }
    touchStart.current = null;
  }, [onSwipe]);

  return (
    <div
      className="w-full max-w-[340px] aspect-square rounded-xl p-2 mx-auto"
      style={{ backgroundColor: '#3E2723' }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="grid grid-cols-4 gap-2 h-full">
        {grid.flatMap((row, r) =>
          row.map((val, c) => (
            <div
              key={`${r}-${c}`}
              className="rounded-lg"
              style={{ backgroundColor: '#5D4037' }}
            >
              {val !== null && (
                <Tile
                  value={val}
                  row={r}
                  col={c}
                  isNew={newTilePos?.row === r && newTilePos?.col === c}
                  isMerging={false}
                  isEliminating={false}
                />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
