import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

declare var webkitSpeechRecognition: any;

@Injectable({
  providedIn: 'root'
})
export class VoiceRecognitionService {
  private recognition: any;
  private speechSubject = new Subject<string>();
  public speech$: Observable<string> = this.speechSubject.asObservable();
  
  private isListening = false;

  constructor() {
    this.initializeRecognition();
  }

  private initializeRecognition(): void {
    if (typeof webkitSpeechRecognition !== 'undefined') {
      this.recognition = new webkitSpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = false;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        this.speechSubject.next(transcript.trim().toLowerCase());
      };

      this.recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'not-allowed') {
          alert('Microphone access denied. Please allow microphone access for voice recognition.');
        }
      };

      this.recognition.onend = () => {
        if (this.isListening) {
          // Restart recognition if we're still supposed to be listening
          this.startListening();
        }
      };
    } else {
      console.warn('Speech recognition not supported in this browser');
    }
  }

  startListening(): void {
    if (this.recognition && !this.isListening) {
      this.isListening = true;
      this.recognition.start();
    }
  }

  stopListening(): void {
    if (this.recognition && this.isListening) {
      this.isListening = false;
      this.recognition.stop();
    }
  }

  // Fuzzy matching for first 2 letters
  fuzzyMatch(spokenWord: string, targetWord: string): boolean {
    if (!spokenWord || !targetWord) return false;
    
    const spokenStart = spokenWord.substring(0, 2).toLowerCase();
    const targetStart = targetWord.substring(0, 2).toLowerCase();
    
    return spokenStart === targetStart;
  }

  isSupported(): boolean {
    return typeof webkitSpeechRecognition !== 'undefined';
  }

  getListeningState(): boolean {
    return this.isListening;
  }
}