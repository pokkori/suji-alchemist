let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  return audioCtx;
}

function playTone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume: number = 0.15
): void {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(freqEnd, ctx.currentTime + duration);

    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Audio not supported
  }
}

/** タイル移動 - 石が滑る音 */
export function playMoveSound(): void {
  playTone(200, 300, 0.1, 'triangle');
}

/** タイル合算 - 金属音 */
export function playMergeSound(): void {
  playTone(500, 800, 0.15, 'sine', 0.2);
}

/** タイル消滅 - 爆発音 */
export function playEliminateSound(): void {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const noise = ctx.createOscillator();
    const gain = ctx.createGain();
    const noiseGain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(1200, ctx.currentTime + 0.3);

    noise.type = 'square';
    noise.frequency.setValueAtTime(100, ctx.currentTime);

    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

    noiseGain.gain.setValueAtTime(0.05, ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

    osc.connect(gain);
    noise.connect(noiseGain);
    gain.connect(ctx.destination);
    noiseGain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
    noise.start(ctx.currentTime);
    noise.stop(ctx.currentTime + 0.3);
  } catch {
    // ignore
  }
}

/** レシピ発動 - 魔法音 */
export function playRecipeActivateSound(): void {
  try {
    const ctx = getAudioContext();
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, t);
    osc.frequency.linearRampToValueAtTime(800, t + 0.2);
    osc.frequency.linearRampToValueAtTime(1200, t + 0.4);

    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.4);
  } catch {
    // ignore
  }
}

/** ラウンドクリア - ファンファーレ */
export function playRoundClearSound(): void {
  try {
    const ctx = getAudioContext();
    const t = ctx.currentTime;
    const notes = [523, 659, 784, 1047]; // ドミソド(高)

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.125);
      gain.gain.setValueAtTime(0.2, t + i * 0.125);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.125 + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + i * 0.125);
      osc.stop(t + i * 0.125 + 0.2);
    });
  } catch {
    // ignore
  }
}

/** ゲームオーバー - 崩壊音 */
export function playGameOverSound(): void {
  playTone(300, 50, 0.5, 'sawtooth', 0.15);
}

/** レシピ選択 - クリック */
export function playSelectSound(): void {
  playTone(600, 600, 0.05, 'sine', 0.1);
}

/** レシピ条件達成 - キラキラ */
export function playConditionMetSound(): void {
  playTone(1000, 1500, 0.2, 'sine', 0.15);
}
