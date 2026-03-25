/**
 * シェアテキスト生成
 */
export function generateShareText(
  round: number,
  score: number,
  maxMultiplier: number
): string {
  const roundStars = '\u2B50'.repeat(Math.min(round, 10));
  return `数字錬金術 Number Alchemy\n` +
    `R${round}クリア！ ${roundStars}\n` +
    `最高倍率 x${maxMultiplier.toLocaleString()}\n` +
    `Score: ${score.toLocaleString()} 🔮\n` +
    `#数字錬金術`;
}

/**
 * X(Twitter)でシェア
 */
export function shareToX(text: string): void {
  const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

/**
 * クリップボードにコピー
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
