'use client';

import React, { useEffect, useState } from 'react';

interface MultiplierDisplayProps {
  multiplier: number;
  isActive: boolean;
}

export default function MultiplierDisplay({ multiplier, isActive }: MultiplierDisplayProps) {
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (isActive) {
      setAnimating(true);
      const timer = setTimeout(() => setAnimating(false), 500);
      return () => clearTimeout(timer);
    }
  }, [multiplier, isActive]);

  if (multiplier <= 1) return null;

  return (
    <div className={`text-center ${animating ? 'animate-multiplier-pulse' : ''}`}>
      <span
        className="text-2xl font-black"
        style={{
          color: '#FF4500',
          textShadow: '0 0 10px #FF450060',
        }}
      >
        x{multiplier.toLocaleString()}
      </span>
    </div>
  );
}
