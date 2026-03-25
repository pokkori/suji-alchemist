'use client';

import React from 'react';

interface NextTilePreviewProps {
  nextTiles: number[];
}

function getTileColor(value: number): string {
  if (value <= 3) return '#D4A574';
  if (value <= 6) return '#C0C0C0';
  if (value <= 9) return '#FFD700';
  return '#B8860B';
}

export default function NextTilePreview({ nextTiles }: NextTilePreviewProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-amber-200/40 text-xs">NEXT</span>
      <div className="flex gap-1">
        {nextTiles.map((val, i) => (
          <div
            key={i}
            className="w-7 h-7 rounded flex items-center justify-center text-xs font-bold"
            style={{
              backgroundColor: getTileColor(val),
              color: '#3E2723',
            }}
          >
            {val}
          </div>
        ))}
      </div>
    </div>
  );
}
