/**
 * Procedural Web Audio API sound synthesizer for Magic Bakery 2048.
 * Zero external audio files; gentle, cheerful marimba/candy tones designed for kids.
 */

class BakerySoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    options: {
      type?: OscillatorType;
      gain?: number;
      delay?: number;
      slideToFreq?: number;
    } = {},
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + (options.delay ?? 0);
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = options.type ?? 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    if (options.slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(options.slideToFreq, now + duration);
    }

    const peak = options.gain ?? 0.14;
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(peak, now + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** Soft wooden tray swoosh + light tap */
  public playSlide(): void {
    const jitter = 0.96 + Math.random() * 0.08;
    this.playTone(235 * jitter, 0.065, {
      type: 'sine',
      gain: 0.075,
      slideToFreq: 165 * jitter,
    });
  }

  /** Pentatonic marimba chime rising cleanly with merged dessert tier */
  public playMerge(highestResultValue: number, mergeCount: number): void {
    const pentatonic = [
      261.63, // C4 (4)
      293.66, // D4 (8)
      329.63, // E4 (16)
      392.0, // G4 (32)
      440.0, // A4 (64)
      523.25, // C5 (128)
      587.33, // D5 (256)
      659.25, // E5 (512)
      783.99, // G5 (1024)
      880.0, // A5 (2048)
      1046.5, // C6 (4096+)
    ];
    const exp = Math.max(2, Math.round(Math.log2(Math.max(4, highestResultValue))));
    const idx = Math.min(pentatonic.length - 1, Math.max(0, exp - 2));
    const baseFreq = pentatonic[idx];

    this.playTone(baseFreq, 0.19, { type: 'triangle', gain: 0.15 });
    // Soft harmonic overtone for glossy candy chime
    this.playTone(baseFreq * 2, 0.12, { type: 'sine', gain: 0.05, delay: 0.01 });

    // Multi-merge combo sparkle triad!
    if (mergeCount >= 2) {
      this.playTone(baseFreq * 1.25, 0.2, { type: 'triangle', gain: 0.11, delay: 0.055 });
      this.playTone(baseFreq * 1.5, 0.24, { type: 'sine', gain: 0.09, delay: 0.11 });
    }
  }

  /** Magical ascending harp arpeggio for new dessert unlock or victory */
  public playCelebration(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.28, {
        type: 'triangle',
        gain: 0.13,
        delay: i * 0.07,
      });
    });
  }

  /** Crisp detective chime for Bear Coach spotlight or self-solve cheer */
  public playCoachChime(excited = false): void {
    if (excited) {
      this.playTone(587.33, 0.14, { type: 'triangle', gain: 0.13 });
      this.playTone(880.0, 0.22, { type: 'triangle', gain: 0.14, delay: 0.07 });
    } else {
      this.playTone(440.0, 0.14, { type: 'sine', gain: 0.11 });
      this.playTone(554.37, 0.18, { type: 'sine', gain: 0.1, delay: 0.065 });
    }
  }

  /** Gentle rewind swoosh for Time Rewind (Undo) */
  public playUndo(): void {
    this.playTone(392.0, 0.13, {
      type: 'sine',
      gain: 0.1,
      slideToFreq: 261.63,
    });
  }

  /** Soft, non-startling wooden thud when stuck or quiz wrong guess */
  public playGentleNudge(): void {
    this.playTone(210, 0.16, {
      type: 'sine',
      gain: 0.1,
      slideToFreq: 165,
    });
  }
}

export const soundEngine = new BakerySoundEngine();
