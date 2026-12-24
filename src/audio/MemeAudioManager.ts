import { HornStyle } from '../data/gameData';

export type MemeEventKey =
  | 'race_start'
  | 'overtake'
  | 'nitro'
  | 'perfect_shift'
  | 'crash'
  | 'bad_shift'
  | 'race_win'
  | 'race_loss'
  | 'horn';

export type SfxKey =
  | 'horn'
  | 'truck_horn'
  | 'countdown_beep'
  | 'countdown_go'
  | 'gear_shift_perfect'
  | 'gear_shift_bad'
  | 'nitro_boost'
  | 'crash_thud'
  | 'race_win'
  | 'race_loss'
  | 'engine_idle_loop';

interface MemeMeta {
  mp3: string;
  fallbackSfx: SfxKey;
  phrase: string;
  subtext?: string;
  speechText: string;
  color: 'yellow' | 'orange' | 'cyan' | 'red' | 'green' | 'purple';
  emoji: string;
  speechRate?: number;
  speechPitch?: number;
}

export const MEME_EVENTS: Record<MemeEventKey, MemeMeta> = {
  race_start: {
    mp3: '/sounds/jaldi_hato.mp3',
    fallbackSfx: 'countdown_go',
    phrase: 'JALDI WAHA SE HATO!',
    subtext: 'RACE ON!',
    speechText: 'Jaldi waha se hato!',
    color: 'yellow',
    emoji: '🚀',
    speechRate: 1.2,
    speechPitch: 1.15,
  },
  overtake: {
    mp3: '/sounds/jaldi_hato.mp3',
    fallbackSfx: 'horn',
    phrase: 'JALDI WAHA SE HATO!',
    subtext: 'OVERTAKE!',
    speechText: 'Jaldi waha se hato!',
    color: 'orange',
    emoji: '💨',
    speechRate: 1.25,
    speechPitch: 1.15,
  },
  nitro: {
    mp3: '/sounds/system_phaad.mp3',
    fallbackSfx: 'nitro_boost',
    phrase: 'SYSTEM PHAAD DENGE!',
    subtext: 'CHAI-CNG TURBO',
    speechText: 'System phaad denge!',
    color: 'cyan',
    emoji: '🔥',
    speechRate: 1.15,
    speechPitch: 1.05,
  },
  perfect_shift: {
    mp3: '/sounds/aag_laga_di.mp3',
    fallbackSfx: 'gear_shift_perfect',
    phrase: 'AAG LAGA DI!',
    subtext: 'PERFECT SHIFT',
    speechText: 'Aag laga di!',
    color: 'green',
    emoji: '⚡',
    speechRate: 1.2,
    speechPitch: 1.12,
  },
  crash: {
    mp3: '/sounds/bhai_kya_kar_raha.mp3',
    fallbackSfx: 'crash_thud',
    phrase: 'BHAI KYA KAR RAHA HAI TU?!',
    subtext: 'OUCH!',
    speechText: 'Bhai kya kar raha hai tu?',
    color: 'red',
    emoji: '💥',
    speechRate: 1.18,
    speechPitch: 1.08,
  },
  bad_shift: {
    mp3: '/sounds/moye_moye.mp3',
    fallbackSfx: 'gear_shift_bad',
    phrase: 'MOYE MOYE...',
    subtext: 'BAD SHIFT',
    speechText: 'Moye moye',
    color: 'purple',
    emoji: '😩',
    speechRate: 0.9,
    speechPitch: 0.88,
  },
  race_win: {
    mp3: '/sounds/khatam_tata.mp3',
    fallbackSfx: 'race_win',
    phrase: 'KHATAM, TATA, BYE-BYE!',
    subtext: 'CHAMPION!',
    speechText: 'Khatam, tata, bye bye!',
    color: 'yellow',
    emoji: '🏆',
    speechRate: 1.12,
    speechPitch: 1.1,
  },
  race_loss: {
    mp3: '/sounds/ye_dukh.mp3',
    fallbackSfx: 'race_loss',
    phrase: 'YE DUKH KAAHE KHATAM NAHI HOTA!',
    subtext: 'DEFEATED...',
    speechText: 'Ye dukh kaahe khatam nahi hota!',
    color: 'red',
    emoji: '😭',
    speechRate: 0.96,
    speechPitch: 0.9,
  },
  horn: {
    mp3: '/sounds/horn.mp3',
    fallbackSfx: 'horn',
    phrase: 'PEE-PEE! SIDE DE BHAI!',
    subtext: 'HORN OK PLEASE',
    speechText: '',
    color: 'yellow',
    emoji: '📯',
  },
};

export interface PopupCallback {
  (event: MemeEventKey, meta: MemeMeta): void;
}

class MemeAudioManagerClass {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxBuffers = new Map<SfxKey, AudioBuffer>();
  private mp3Buffers = new Map<string, AudioBuffer | null>();
  private preloadStarted = false;
  private muted = false;
  private voiceEnabled = true;
  private popupCallback: PopupCallback | null = null;
  private lastEventTime = new Map<MemeEventKey, number>();

  // Continuous engine audio nodes
  private engineLoopSource: AudioBufferSourceNode | null = null;
  private engineLoopGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineOscGain: GainNode | null = null;
  private engineRunning = false;

  // Cached speech voice
  private preferredVoice: SpeechSynthesisVoice | null = null;

  public setPopupCallback(cb: PopupCallback | null) {
    this.popupCallback = cb;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : 0.85, this.ctx.currentTime, 0.04);
    }
    if (m && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public setVoiceEnabled(v: boolean) {
    this.voiceEnabled = v;
    if (!v && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.initVoices();
    if (!this.preloadStarted) {
      this.preloadStarted = true;
      void this.preloadAll();
    }
  }

  private initVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pick = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;
      this.preferredVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('hi-in')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en-in')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
        null;
    };
    pick();
    window.speechSynthesis.onvoiceschanged = pick;
  }

  private async fetchAudioBuffer(url: string, requireAudioMime: boolean): Promise<AudioBuffer | null> {
    if (!this.ctx) return null;
    try {
      const res = await fetch(url, { cache: 'force-cache' });
      if (!res.ok) return null;
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      // Vite SPA fallback serves index.html (text/html) for missing files
      if (ct.includes('text/html')) return null;
      if (requireAudioMime && ct && !ct.includes('audio') && !ct.includes('octet-stream')) {
        return null;
      }
      const arr = await res.arrayBuffer();
      if (arr.byteLength < 1024) return null;
      return await this.ctx.decodeAudioData(arr.slice(0));
    } catch {
      return null;
    }
  }

  private async preloadAll() {
    const sfxList: SfxKey[] = [
      'horn',
      'truck_horn',
      'countdown_beep',
      'countdown_go',
      'gear_shift_perfect',
      'gear_shift_bad',
      'nitro_boost',
      'crash_thud',
      'race_win',
      'race_loss',
      'engine_idle_loop',
    ];

    await Promise.all(
      sfxList.map(async (key) => {
        const buf = await this.fetchAudioBuffer(`/sounds/${key}.wav`, false);
        if (buf) this.sfxBuffers.set(key, buf);
      }),
    );

    // Probe optional user-dropped MP3 overrides once
    const uniqueMp3s = Array.from(new Set(Object.values(MEME_EVENTS).map((e) => e.mp3)));
    await Promise.all(
      uniqueMp3s.map(async (mp3Path) => {
        const buf = await this.fetchAudioBuffer(mp3Path, true);
        this.mp3Buffers.set(mp3Path, buf);
      }),
    );
  }

  public playSfx(key: SfxKey, gainLevel = 0.75, playbackRate = 1.0) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const buf = this.sfxBuffers.get(key);
    if (buf) {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = playbackRate;
      const g = this.ctx.createGain();
      g.gain.value = gainLevel;
      src.connect(g);
      g.connect(this.masterGain);
      src.start();
      return;
    }
    // Lightweight Web Audio synth fallback if WAV hasn't finished loading yet
    this.synthFallbackSfx(key, gainLevel);
  }

  private synthFallbackSfx(key: SfxKey, gainLevel: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.connect(this.masterGain);

    const osc = this.ctx.createOscillator();
    osc.connect(g);

    if (key === 'countdown_beep') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, now);
      g.gain.exponentialRampToValueAtTime(gainLevel * 0.4, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (key === 'horn' || key === 'truck_horn') {
      osc.type = 'sawtooth';
      const freqs = key === 'truck_horn' ? [440, 554, 659, 554, 659, 880] : [520, 660];
      freqs.forEach((f, idx) => {
        osc.frequency.setValueAtTime(f, now + idx * 0.14);
      });
      g.gain.exponentialRampToValueAtTime(gainLevel * 0.25, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + freqs.length * 0.14 + 0.12);
      osc.start(now);
      osc.stop(now + freqs.length * 0.14 + 0.15);
    } else {
      osc.type = 'square';
      osc.frequency.setValueAtTime(key === 'crash_thud' ? 140 : 420, now);
      osc.frequency.exponentialRampToValueAtTime(key === 'crash_thud' ? 45 : 780, now + 0.25);
      g.gain.exponentialRampToValueAtTime(gainLevel * 0.2, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  }

  public triggerMeme(
    event: MemeEventKey,
    options?: { hornStyle?: HornStyle; skipPopup?: boolean; cooldownMs?: number; customSubtext?: string },
  ) {
    this.unlock();
    const meta = MEME_EVENTS[event];
    const nowMs = performance.now();
    const cooldown = options?.cooldownMs ?? (event === 'horn' ? 350 : 750);
    const prev = this.lastEventTime.get(event) ?? 0;
    if (nowMs - prev < cooldown) return;
    this.lastEventTime.set(event, nowMs);

    if (!options?.skipPopup && this.popupCallback) {
      this.popupCallback(event, {
        ...meta,
        subtext: options?.customSubtext ?? meta.subtext,
      });
    }

    if (this.muted) return;

    // 1. Check MP3 drop-in override first (unless horn is set explicitly to truck horn)
    const mp3Buf = this.mp3Buffers.get(meta.mp3);
    if (mp3Buf && this.ctx && this.masterGain && !(event === 'horn' && options?.hornStyle === 'truck')) {
      const src = this.ctx.createBufferSource();
      src.buffer = mp3Buf;
      const g = this.ctx.createGain();
      g.gain.value = 0.95;
      src.connect(g);
      g.connect(this.masterGain);
      src.start();
      return;
    }

    // 2. Fallback to uploaded real WAV SFX pack
    const sfxKey: SfxKey =
      event === 'horn' ? (options?.hornStyle === 'truck' ? 'truck_horn' : 'horn') : meta.fallbackSfx;
    this.playSfx(sfxKey, event === 'horn' ? 0.85 : 0.72);

    // 3. Layer Indian-accented SpeechSynthesis for meme dialogue
    if (this.voiceEnabled && meta.speechText && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(meta.speechText);
        if (this.preferredVoice) {
          utter.voice = this.preferredVoice;
          utter.lang = this.preferredVoice.lang;
        } else {
          utter.lang = 'en-IN';
        }
        utter.rate = meta.speechRate ?? 1.15;
        utter.pitch = meta.speechPitch ?? 1.05;
        utter.volume = 0.9;
        window.speechSynthesis.speak(utter);
      } catch {
        // Gracefully ignore speech errors in headless browsers
      }
    }
  }

  public startEngine() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.engineRunning) return;
    this.engineRunning = true;

    // Layer 1: Uploaded engine_idle_loop.wav pitched dynamically with RPM
    const loopBuf = this.sfxBuffers.get('engine_idle_loop');
    if (loopBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = loopBuf;
      src.loop = true;
      const g = this.ctx.createGain();
      g.gain.value = 0.14;
      src.connect(g);
      g.connect(this.masterGain);
      src.start();
      this.engineLoopSource = src;
      this.engineLoopGain = g;
    }

    // Layer 2: Continuous two-stroke synth oscillator
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 52;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;
    filter.Q.value = 2.4;

    const oscGain = this.ctx.createGain();
    oscGain.gain.value = 0.055;

    osc.connect(filter);
    filter.connect(oscGain);
    oscGain.connect(this.masterGain);
    osc.start();

    this.engineOsc = osc;
    this.engineFilter = filter;
    this.engineOscGain = oscGain;
  }

  public updateEngine(rpmNorm: number, gear: number, nitroActive: boolean, sputtering: boolean) {
    if (!this.ctx || !this.engineRunning) return;
    const now = this.ctx.currentTime;
    const clampedRpm = Math.max(0, Math.min(1.1, rpmNorm));
    const jitter = sputtering ? Math.sin(now * 60) * 18 : 0;

    if (this.engineLoopSource && this.engineLoopGain) {
      const rate = 0.72 + clampedRpm * 1.45 + (gear - 1) * 0.08 + (nitroActive ? 0.35 : 0);
      this.engineLoopSource.playbackRate.setTargetAtTime(Math.max(0.55, rate), now, 0.05);
      const vol = this.muted ? 0 : 0.13 + clampedRpm * 0.11 + (nitroActive ? 0.05 : 0);
      this.engineLoopGain.gain.setTargetAtTime(vol, now, 0.05);
    }

    if (this.engineOsc && this.engineFilter && this.engineOscGain) {
      const baseFreq = 46 + clampedRpm * 115 + gear * 11 + (nitroActive ? 42 : 0) + jitter;
      this.engineOsc.frequency.setTargetAtTime(Math.max(35, baseFreq), now, 0.04);
      const cutoff = 210 + clampedRpm * 820 + (nitroActive ? 550 : 0);
      this.engineFilter.frequency.setTargetAtTime(cutoff, now, 0.05);
      const gVal = this.muted ? 0 : 0.04 + clampedRpm * 0.045 + (nitroActive ? 0.028 : 0);
      this.engineOscGain.gain.setTargetAtTime(gVal, now, 0.05);
    }
  }

  public stopEngine() {
    this.engineRunning = false;
    try {
      this.engineLoopSource?.stop();
    } catch {}
    try {
      this.engineOsc?.stop();
    } catch {}
    this.engineLoopSource = null;
    this.engineLoopGain = null;
    this.engineOsc = null;
    this.engineFilter = null;
    this.engineOscGain = null;
  }

  public hasMp3Override(event: MemeEventKey): boolean {
    const meta = MEME_EVENTS[event];
    return Boolean(this.mp3Buffers.get(meta.mp3));
  }
}

export const memeAudio = new MemeAudioManagerClass();
