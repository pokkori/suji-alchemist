import { ImageResponse } from '@vercel/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const score = searchParams.get('score') || '0';
  const round = searchParams.get('round') || '1';
  const multiplier = searchParams.get('multiplier') || '1';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#1a0f0a',
          color: '#FFD700',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ fontSize: 72, fontWeight: 900, marginBottom: 20 }}>
          数字錬金術
        </div>
        <div style={{ fontSize: 28, color: '#e0d5c8', marginBottom: 40 }}>
          Number Alchemy
        </div>
        <div style={{ display: 'flex', gap: 60 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontSize: 20, color: '#a0896e' }}>ROUND</div>
            <div style={{ fontSize: 48, fontWeight: 800 }}>R{round}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontSize: 20, color: '#a0896e' }}>SCORE</div>
            <div style={{ fontSize: 48, fontWeight: 800 }}>
              {Number(score).toLocaleString()}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontSize: 20, color: '#a0896e' }}>MAX MULTIPLIER</div>
            <div style={{ fontSize: 48, fontWeight: 800, color: '#FF4500' }}>
              x{multiplier}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
