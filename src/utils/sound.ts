class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, startOffset = 0, type: OscillatorType = 'triangle', gainPeak = 0.08) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPartialHit() {
    this.tone(523.25, 0.12, 0);
    this.tone(659.25, 0.16, 0.08);
  }

  playBullseye() {
    this.tone(523.25, 0.1, 0);
    this.tone(659.25, 0.1, 0.07);
    this.tone(783.99, 0.12, 0.14);
    this.tone(1046.5, 0.22, 0.21);
  }

  playMiss() {
    this.tone(240, 0.14, 0, 'sine', 0.06);
    this.tone(190, 0.18, 0.1, 'sine', 0.05);
  }

  playHint() {
    this.tone(698.46, 0.09, 0, 'sine', 0.06);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.tone(n, idx === notes.length - 1 ? 0.35 : 0.12, idx * 0.09, 'triangle', 0.09);
    });
  }
}

export const soundEngine = new SoundEngine();
