// services/text-to-speech.service.ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TextToSpeechService {
  private speechSynthesis: SpeechSynthesis;
  private isSupported: boolean;

  constructor() {
    this.speechSynthesis = window.speechSynthesis;
    this.isSupported = 'speechSynthesis' in window;
  }

  speak(text: string, rate: number = 0.8, pitch: number = 1.0): void {
    if (!this.isSupported) {
      console.warn('Speech synthesis not supported');
      return;
    }

    // Stop any ongoing speech
    this.stop();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = 1;

    // Optional: Set voice if needed
    const voices = this.speechSynthesis.getVoices();
    const englishVoice = voices.find(voice => 
      voice.lang.startsWith('en') && voice.localService === false
    );
    
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    this.speechSynthesis.speak(utterance);
  }

  stop(): void {
    if (this.isSupported) {
      this.speechSynthesis.cancel();
    }
  }

  isTextToSpeechSupported(): boolean {
    return this.isSupported;
  }
}