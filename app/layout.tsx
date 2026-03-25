import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '数字錬金術 Number Alchemy',
  description: '4x4グリッドで数字タイルを操作し、レシピ条件を満たして倍率ボーナスを獲得するパズルゲーム。2048の操作感 + レシピによる戦略性。',
  openGraph: {
    title: '数字錬金術 Number Alchemy',
    description: '数字を合算して錬金レシピを発動せよ！2048風パズル×倍率戦略ゲーム',
    images: ['/api/og'],
  },
  twitter: {
    card: 'summary_large_image',
    title: '数字錬金術 Number Alchemy',
    description: '数字を合算して錬金レシピを発動せよ！2048風パズル×倍率戦略ゲーム',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="theme-color" content="#0D1117" />
      </head>
      <body className="min-h-screen flex flex-col items-center">
        {children}
      </body>
    </html>
  );
}
