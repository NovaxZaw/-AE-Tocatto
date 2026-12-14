// Synthesized 8-bit retro Mario-style Web Audio chiptune & SFX engine
// Zero external audio assets required — works reliably offline & in sandboxes.

class MarioSfxEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private introTimers: number[] = [];
  private levelUpTimers: number[] = [];
  private isPlayingTheme = false;
  private shouldLoopTheme = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.ctx.onstatechange = () => {
        if (
          this.ctx?.state === 'running' &&
          this.shouldLoopTheme &&
          !this.muted &&
          !this.isPlayingTheme
        ) {
          this.playIntroTheme(true);
        }
      };
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Autoplay may still be blocked until first user gesture
      });
    }
    return this.ctx;
  }

  public unlock(): boolean {
    const ctx = this.getContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    return ctx.state === 'running';
  }

  public isAudioRunning(): boolean {
    return this.ctx?.state === 'running';
  }

  public isThemeActive(): boolean {
    return this.isPlayingTheme;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopIntroTheme();
      this.stopLevelUp();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    durationSec: number,
    startDelaySec = 0,
    type: OscillatorType = 'square',
    volume = 0.08,
    endFreq?: number
  ): void {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime + startDelaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  /** Retro Mario-style spring jump boing */
  public playJump(): void {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(740, now + 0.16);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** Classic bright 2-note coin chime (B5 -> E6) */
  public playCoin(): void {
    if (this.muted) return;
    this.playTone(987.77, 0.08, 0, 'square', 0.085);
    this.playTone(1318.51, 0.26, 0.075, 'square', 0.085);
  }

  /** Descending 3-step warp pipe "doop-doop-doop" SFX */
  public playPipeWarp(): void {
    if (this.muted) return;
    [0, 0.1, 0.2].forEach((delay) => {
      this.playTone(360, 0.085, delay, 'triangle', 0.12, 130);
    });
  }

  /** Bright power-up arpeggio when entering the AE Tocatto workspace */
  public playStartFanfare(): void {
    if (this.muted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, i) => {
      this.playTone(freq, i === notes.length - 1 ? 0.28 : 0.075, i * 0.065, 'square', 0.075);
    });
  }

  public stopLevelUp(): void {
    this.levelUpTimers.forEach((id) => window.clearTimeout(id));
    this.levelUpTimers = [];
  }

  /** Joyful Mario Stage Clear / 1-UP celebration fanfare (~2.9s) for 5s lesson transitions */
  public playLevelUp(): void {
    if (this.muted) return;
    this.unlock();
    this.stopLevelUp();

    const melody: Array<{ t: number; f: number; d: number; bass?: number }> = [
      { t: 0.0, f: 523.25, d: 0.09, bass: 130.81 },   // C5
      { t: 0.1, f: 659.25, d: 0.09 },                 // E5
      { t: 0.2, f: 783.99, d: 0.09, bass: 196.0 },    // G5
      { t: 0.3, f: 1046.5, d: 0.14 },                 // C6
      { t: 0.48, f: 880.0, d: 0.1, bass: 220.0 },     // A5
      { t: 0.6, f: 987.77, d: 0.1 },                  // B5
      { t: 0.72, f: 1046.5, d: 0.16, bass: 261.63 },  // C6
      { t: 0.92, f: 1318.51, d: 0.16 },               // E6
      { t: 1.12, f: 1567.98, d: 0.42, bass: 261.63 }, // G6 triumph hold
      // Second playful 1-UP & coin flourish mid-transition
      { t: 1.85, f: 659.25, d: 0.08, bass: 164.81 },  // E5
      { t: 1.95, f: 783.99, d: 0.08 },                // G5
      { t: 2.05, f: 1318.51, d: 0.09, bass: 261.63 }, // E6
      { t: 2.16, f: 1046.5, d: 0.09 },                // C6
      { t: 2.27, f: 1174.66, d: 0.09 },               // D6
      { t: 2.38, f: 1567.98, d: 0.34, bass: 261.63 }, // G6 sparkle
    ];

    melody.forEach((n) => {
      const id = window.setTimeout(() => {
        if (this.muted) return;
        this.playTone(n.f, n.d, 0, 'square', 0.065);
        if (n.bass) {
          this.playTone(n.bass, n.d * 1.5, 0, 'triangle', 0.08);
        }
      }, Math.round(n.t * 1000));
      this.levelUpTimers.push(id);
    });
  }

  /** Catchy original 8-bit Mario-style upbeat chiptune intro jingle (loops continuously while active) */
  public playIntroTheme(loop = true): boolean {
    if (this.muted) return false;
    this.shouldLoopTheme = loop;
    if (this.isPlayingTheme) return true;

    const ctx = this.getContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (this.shouldLoopTheme && !this.muted && !this.isPlayingTheme && ctx.state === 'running') {
          this.playIntroTheme(true);
        }
      }).catch(() => {});
      return false;
    }

    this.stopIntroTheme(loop);
    this.isPlayingTheme = true;

    // Catchy retro platformer melody (E5-E5-rest-E5-rest-C5-E5-G5-G4 motif inspired bounce)
    const melody: Array<{ f: number; d: number; t: number; bass?: number }> = [
      { t: 0.0, f: 659.25, d: 0.12, bass: 196.0 },
      { t: 0.15, f: 659.25, d: 0.12 },
      { t: 0.42, f: 659.25, d: 0.12, bass: 196.0 },
      { t: 0.68, f: 523.25, d: 0.11 },
      { t: 0.82, f: 659.25, d: 0.14, bass: 261.63 },
      { t: 1.06, f: 783.99, d: 0.22, bass: 196.0 },
      { t: 1.44, f: 392.0, d: 0.22, bass: 196.0 },
      // Cheerful second phrase
      { t: 1.85, f: 523.25, d: 0.14, bass: 130.81 },
      { t: 2.12, f: 392.0, d: 0.14, bass: 196.0 },
      { t: 2.38, f: 329.63, d: 0.16, bass: 164.81 },
      { t: 2.66, f: 440.0, d: 0.13, bass: 220.0 },
      { t: 2.86, f: 493.88, d: 0.13 },
      { t: 3.06, f: 466.16, d: 0.11 },
      { t: 3.22, f: 440.0, d: 0.14 },
      { t: 3.44, f: 392.0, d: 0.12, bass: 196.0 },
      { t: 3.62, f: 659.25, d: 0.12 },
      { t: 3.8, f: 783.99, d: 0.12 },
      { t: 3.98, f: 880.0, d: 0.16, bass: 220.0 },
      { t: 4.2, f: 698.46, d: 0.12 },
      { t: 4.38, f: 783.99, d: 0.14 },
      { t: 4.6, f: 659.25, d: 0.14, bass: 164.81 },
      { t: 4.82, f: 523.25, d: 0.12 },
      { t: 4.98, f: 587.33, d: 0.12 },
      { t: 5.14, f: 493.88, d: 0.24, bass: 196.0 },
    ];

    melody.forEach((n) => {
      const id = window.setTimeout(() => {
        if (this.muted) return;
        this.playTone(n.f, n.d, 0, 'square', 0.065);
        if (n.bass) {
          this.playTone(n.bass, n.d * 1.3, 0, 'triangle', 0.075);
        }
      }, Math.round(n.t * 1000));
      this.introTimers.push(id);
    });

    const endId = window.setTimeout(() => {
      this.isPlayingTheme = false;
      if (this.shouldLoopTheme && !this.muted) {
        this.playIntroTheme(true);
      }
    }, 5480);
    this.introTimers.push(endId);
    return true;
  }

  public stopIntroTheme(keepLoopFlag = false): void {
    this.introTimers.forEach((id) => window.clearTimeout(id));
    this.introTimers = [];
    this.isPlayingTheme = false;
    if (!keepLoopFlag) {
      this.shouldLoopTheme = false;
    }
  }
}

export const marioSfx = new MarioSfxEngine();
