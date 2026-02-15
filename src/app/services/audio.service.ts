import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AudioService {
  private audioContext: AudioContext;
  private sounds: Map<string, HTMLAudioElement> = new Map();
  private volume: number = 0.7; // Default volume (0.0 to 1.0)

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.preloadSounds();
  }

  private preloadSounds(): void {
    const soundFiles = {
      pop: 'assets/sounds/pop.mp3',
      victory: 'assets/sounds/victory.mp3',
      giftOpen: 'assets/sounds/gift-open.mp3',
      rewardReveal: 'assets/sounds/reward-reveal.mp3',
      correct: 'assets/sounds/correct.mp3',
      wrong: 'assets/sounds/wrong.mp3',
      click: 'assets/sounds/click.mp3'
    };

    Object.entries(soundFiles).forEach(([key, path]) => {
      const audio = new Audio();
      audio.src = path;
      audio.preload = 'auto';
      audio.volume = this.volume;
      
      audio.addEventListener('canplaythrough', () => {
        console.log(`Sound ${key} loaded successfully`);
      });
      
      audio.addEventListener('error', (e) => {
        console.error(`Error loading sound ${key}:`, e);
      });
      
      audio.load();
      this.sounds.set(key, audio);
    });
  }

  playSound(soundKey: string, volume: number = this.volume): Promise<void> {
    return new Promise((resolve, reject) => {
      const audio = this.sounds.get(soundKey);
      
      if (!audio) {
        console.warn(`Sound ${soundKey} not found`);
        reject(new Error(`Sound ${soundKey} not found`));
        return;
      }

      // Create a clone to allow overlapping plays
      const audioClone = audio.cloneNode() as HTMLAudioElement;
      audioClone.volume = volume;

      audioClone.addEventListener('ended', () => {
        resolve();
      });

      audioClone.addEventListener('error', (e) => {
        console.error(`Error playing sound ${soundKey}:`, e);
        reject(e);
      });

      audioClone.play().catch(e => {
        console.error(`Play failed for ${soundKey}:`, e);
        reject(e);
      });
    });
  }

  // Set global volume (0.0 to 1.0)
  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume)); // Clamp between 0 and 1
    // Update volume for all existing sounds
    this.sounds.forEach(audio => {
      audio.volume = this.volume;
    });
  }

  getVolume(): number {
    return this.volume;
  }

  // Your specific sound methods
  playPopSound(): void {
    this.playSound('pop');
  }

  playVictorySound(): void {
    this.playSound('victory');
  }

  playGiftOpenSound(): void {
    this.playSound('giftOpen');
  }

  playRewardRevealSound(): void {
    this.playSound('rewardReveal');
  }

  playCorrectSound(): void {
    this.playSound('correct');
  }

  playWrongSound(): void {
    this.playSound('wrong');
  }

  playClickSound(): void {
    this.playSound('click', 0.3); // Quieter click
  }

  // Fallback tone method
  playTone(frequency: number, duration: number, type: OscillatorType): void {
    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = type;
      
      gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
      
      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + duration);
    } catch (e) {
      console.log('Tone play failed:', e);
    }
  }
}