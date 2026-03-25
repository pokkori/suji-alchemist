'use client';

import React, { useState } from 'react';
import { generateShareText, shareToX, copyToClipboard } from '@/lib/share';

interface ResultModalProps {
  round: number;
  score: number;
  maxMultiplier: number;
  highScore: number;
  totalTilesEliminated: number;
  onRestart: () => void;
}

export default function ResultModal({
  round,
  score,
  maxMultiplier,
  highScore,
  totalTilesEliminated,
  onRestart,
}: ResultModalProps) {
  const [copied, setCopied] = useState(false);
  const isNewHighScore = score >= highScore && score > 0;
  const shareText = generateShareText(round, score, maxMultiplier);

  const handleCopy = async () => {
    const ok = await copyToClipboard(shareText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShareX = () => {
    shareToX(shareText);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/70">
      <div
        className="rounded-xl p-6 max-w-sm w-full mx-4 text-center"
        style={{ backgroundColor: '#3E2723', border: '2px solid #8B7355' }}
      >
        <h2 className="text-2xl font-bold text-amber-100 mb-1">
          {round >= 10 ? '全ラウンドクリア！' : 'ゲームオーバー'}
        </h2>

        {isNewHighScore && (
          <p className="text-sm font-bold mb-3" style={{ color: '#FFD700' }}>
            NEW HIGH SCORE!
          </p>
        )}

        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-amber-200/60">到達ラウンド</span>
            <span className="text-amber-100 font-bold">R{round}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-amber-200/60">スコア</span>
            <span className="font-bold" style={{ color: '#FFD700' }}>
              {score.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-amber-200/60">最高倍率</span>
            <span className="text-red-400 font-bold">x{maxMultiplier.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-amber-200/60">消滅タイル</span>
            <span className="text-amber-100 font-bold">{totalTilesEliminated}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-amber-200/60">ハイスコア</span>
            <span className="text-amber-100 font-bold">
              {Math.max(score, highScore).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex gap-2 mb-4">
          <button
            onClick={handleShareX}
            className="flex-1 py-2 rounded-lg text-sm font-bold bg-black text-white hover:bg-gray-800 transition-colors cursor-pointer"
          >
            Xでシェア
          </button>
          <button
            onClick={handleCopy}
            className="flex-1 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer"
            style={{
              backgroundColor: copied ? '#22C55E' : '#5D4037',
              color: copied ? '#fff' : '#FFD700',
            }}
          >
            {copied ? 'コピー済み！' : 'コピー'}
          </button>
        </div>

        <button
          onClick={onRestart}
          className="w-full py-3 rounded-lg text-lg font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer"
          style={{
            backgroundColor: '#FFD700',
            color: '#3E2723',
          }}
        >
          もう一度
        </button>
      </div>
    </div>
  );
}
