import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CompatibilityService {
  checkCompatibility(): { supported: boolean; issues: string[] } {
    const issues: string[] = [];
    
    // Check speech recognition
    if (typeof (window as any).webkitSpeechRecognition === 'undefined') {
      issues.push('Voice recognition is not supported in this browser. Use Chrome or Edge for full functionality.');
    }
    
    // Check localStorage
    try {
      localStorage.setItem('test', 'test');
      localStorage.removeItem('test');
    } catch (e) {
      issues.push('Local storage is not available. Settings will not be saved.');
    }
    
    // Check Web Audio API
    if (!(window.AudioContext || (window as any).webkitAudioContext)) {
      issues.push('Web Audio API not supported. Sound effects will not work.');
    }
    
    return {
      supported: issues.length === 0,
      issues
    };
  }
}