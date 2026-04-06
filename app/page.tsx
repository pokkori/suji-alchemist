'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

function AlchemyIcon() {
  return (
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="alch-g" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FF8C00" />
        </linearGradient>
      </defs>
      {/* flask body */}
      <path d="M30 20 V35 L18 60 A4 4 0 0 0 22 65 H58 A4 4 0 0 0 62 60 L50 35 V20Z" fill="url(#alch-g)" opacity="0.9" />
      {/* flask neck */}
      <rect x="30" y="12" width="20" height="12" rx="3" fill="#FFD700" />
      {/* bubbles */}
      <circle cx="35" cy="50" r="3" fill="#FFF5E6" opacity="0.7" />
      <circle cx="45" cy="45" r="2" fill="#FFF5E6" opacity="0.5" />
      <circle cx="40" cy="55" r="2.5" fill="#FFF5E6" opacity="0.6" />
      {/* sparkle */}
      <path d="M60 15 L62 20 L67 22 L62 24 L60 29 L58 24 L53 22 L58 20Z" fill="#FFD700" />
    </svg>
  );
}

export default function TitlePage() {
  const router = useRouter();
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const pts: Particle[] = Array.from({ length: 7 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      duration: Math.random() * 4 + 4,
      delay: Math.random() * 3,
      opacity: Math.random() * 0.4 + 0.1,
    }));
    setParticles(pts);
  }, []);

  return (
    <main
      className="relative flex flex-col items-center justify-center min-h-screen p-4 gap-6 overflow-hidden"
      style={{
        background: `radial-gradient(ellipse at 20% 50%, rgba(120,119,198,0.15) 0%, transparent 50%),
                     radial-gradient(ellipse at 80% 20%, rgba(255,119,198,0.1) 0%, transparent 50%),
                     radial-gradient(ellipse at 50% 80%, rgba(99,179,237,0.1) 0%, transparent 50%),
                     #0F0F1A`,
      }}
    >
      {/* Particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: `radial-gradient(circle, rgba(255,215,0,${p.opacity}) 0%, transparent 70%)`,
            animation: `floatParticle ${p.duration}s ease-in-out ${p.delay}s infinite alternate`,
          }}
        />
      ))}

      <style jsx>{`
        @keyframes floatParticle {
          0% { transform: translateY(0) scale(1); opacity: 0.3; }
          100% { transform: translateY(-30px) scale(1.5); opacity: 0.7; }
        }
        @keyframes pulseGlow {
          0%, 100% { box-shadow: 0 0 20px rgba(255,215,0,0.3), 0 0 40px rgba(255,140,0,0.15); }
          50% { box-shadow: 0 0 30px rgba(255,215,0,0.5), 0 0 60px rgba(255,140,0,0.25); }
        }
      `}</style>

      {/* Icon */}
      <div style={{ filter: 'drop-shadow(0 0 20px rgba(255,215,0,0.4))' }}>
        <AlchemyIcon />
      </div>

      {/* Title */}
      <div className="text-center">
        <h1
          className="text-5xl font-black mb-2 tracking-wider"
          style={{
            background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FFD700 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 2px 8px rgba(255,215,0,0.4))',
          }}
        >
          数字錬金術
        </h1>
        <p
          className="text-xl font-bold tracking-widest"
          style={{ color: 'rgba(255,215,0,0.5)' }}
        >
          Number Alchemy
        </p>
      </div>

      {/* Description card - glassmorphism */}
      <div
        className="text-center text-sm max-w-xs space-y-2 px-6 py-4 rounded-2xl"
        style={{
          background: 'rgba(255,255,255,0.06)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <p className="text-gray-300">4x4グリッドで数字を合算</p>
        <p className="text-gray-300">レシピを発動して倍率ボーナスを獲得</p>
        <p className="text-gray-300">全10ラウンドクリアを目指せ!</p>
      </div>

      {/* Grid preview - glassmorphism */}
      <div
        className="grid grid-cols-4 gap-2 p-4 rounded-2xl w-52 h-52"
        style={{
          background: 'rgba(62,39,35,0.7)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255,215,0,0.15)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
        }}
      >
        {[3, null, 7, 2, null, 5, null, null, 1, null, 4, null, null, 8, null, 6].map(
          (val, i) => (
            <div
              key={i}
              className="rounded-lg flex items-center justify-center text-sm font-bold transition-all"
              style={{
                backgroundColor: val
                  ? val <= 3
                    ? '#D4A574'
                    : val <= 6
                    ? '#C0C0C0'
                    : '#FFD700'
                  : 'rgba(93,64,55,0.5)',
                color: val ? '#3E2723' : 'transparent',
                boxShadow: val ? '0 2px 8px rgba(0,0,0,0.2)' : 'none',
              }}
            >
              {val || ''}
            </div>
          )
        )}
      </div>

      {/* CTA */}
      <button
        onClick={() => router.push('/play')}
        aria-label="数字錬金術ゲームを開始する"
        className="px-12 py-4 rounded-2xl font-bold text-xl text-white transition-all duration-300 hover:scale-105 active:scale-95 min-h-[52px]"
        style={{
          background: 'linear-gradient(135deg, #FFD700, #FF8C00)',
          boxShadow: '0 0 20px rgba(255,215,0,0.3), 0 0 40px rgba(255,140,0,0.15)',
          animation: 'pulseGlow 3s ease-in-out infinite',
        }}
      >
        錬金開始
      </button>

      <div
        className="text-xs px-4 py-2 rounded-xl"
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          color: 'rgba(255,255,255,0.4)',
        }}
      >
        矢印キー or スワイプで操作
      </div>

      <footer className="text-center text-xs space-y-2 mt-4" style={{ color: 'rgba(255,255,255,0.3)' }}>
        <div className="flex justify-center gap-4">
          <a href="/legal" className="hover:text-amber-400 transition-colors">特定商取引法</a>
          <a href="/privacy" className="hover:text-amber-400 transition-colors">プライバシー</a>
          <a href="/terms" className="hover:text-amber-400 transition-colors">利用規約</a>
        </div>
        <p>© 2026 ポッコリラボ</p>
      </footer>
    </main>
  );
}
