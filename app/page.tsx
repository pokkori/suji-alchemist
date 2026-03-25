'use client';

import { useRouter } from 'next/navigation';

export default function TitlePage() {
  const router = useRouter();

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 gap-8">
      <div className="text-center">
        <h1
          className="text-5xl font-black mb-2 tracking-wider"
          style={{ color: '#FFD700' }}
        >
          数字錬金術
        </h1>
        <p className="text-xl text-gray-400 font-bold tracking-widest">
          Number Alchemy
        </p>
      </div>

      <div className="text-center text-gray-400 text-sm max-w-xs space-y-2">
        <p>4x4グリッドで数字を合算</p>
        <p>レシピを発動して倍率ボーナスを獲得</p>
        <p>全10ラウンドクリアを目指せ！</p>
      </div>

      <div
        className="grid grid-cols-4 gap-2 p-3 rounded-xl w-48 h-48"
        style={{ backgroundColor: '#3E2723' }}
      >
        {[3, null, 7, 2, null, 5, null, null, 1, null, 4, null, null, 8, null, 6].map(
          (val, i) => (
            <div
              key={i}
              className="rounded-md flex items-center justify-center text-sm font-bold"
              style={{
                backgroundColor: val
                  ? val <= 3
                    ? '#D4A574'
                    : val <= 6
                    ? '#C0C0C0'
                    : '#FFD700'
                  : '#5D4037',
                color: val ? '#3E2723' : 'transparent',
              }}
            >
              {val || ''}
            </div>
          )
        )}
      </div>

      <button
        onClick={() => router.push('/play')}
        aria-label="数字錬金術ゲームを開始する"
        className="px-12 py-4 rounded-xl font-bold text-xl text-white bg-gradient-to-r from-amber-600 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 transition-all duration-200 hover:scale-105 active:scale-95 min-h-[56px]"
      >
        錬金開始
      </button>

      <div className="text-gray-600 text-xs">
        矢印キー or スワイプで操作
      </div>

      <footer className="text-center text-xs text-gray-700 space-y-2 mt-4">
        <div className="flex justify-center gap-4">
          <a href="/legal" className="hover:text-gray-500">特定商取引法</a>
          <a href="/privacy" className="hover:text-gray-500">プライバシー</a>
          <a href="/terms" className="hover:text-gray-500">利用規約</a>
        </div>
        <p>© 2026 ポッコリラボ</p>
      </footer>
    </main>
  );
}
