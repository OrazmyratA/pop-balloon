import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GameItem } from '../../models/game.models';
import { LocalStorageService } from '../../services/local-storage.service';
import { GameStateService } from '../../services/game-state.service';
import { VoiceRecognitionService } from '../../services/voice-recognition.service';
import { TextToSpeechService } from '../../services/text-to-speech.service';

@Component({
  selector: 'app-completion',
  standalone: false,
  templateUrl: './completion.component.html',
  styleUrls: ['./completion.component.scss']
})
export class CompletionComponent implements OnInit {
  items: GameItem[] = [];
  poppedItems: GameItem[] = [];
  
  // Quiz mode
  showQuiz = false;
  currentQuizIndex = 0;
  quizScore = 0;

  constructor(
    private localStorageService: LocalStorageService,
    private gameStateService: GameStateService,
    private voiceRecognitionService: VoiceRecognitionService,
    private textToSpeechService: TextToSpeechService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadGameData();
  }

startQuiz(): void {
  this.showQuiz = true;
  this.currentQuizIndex = 0;
  this.quizScore = 0;
  
  // Start voice recognition for quiz
  if (this.voiceRecognitionService.isSupported()) {
    this.voiceRecognitionService.speech$.subscribe(transcript => {
      if (this.showQuiz && this.currentQuizIndex < this.items.length) {
        this.handleQuizAnswer(transcript);
      }
    });
  }
}

private handleQuizAnswer(spokenWord: string): void {
  const currentItem = this.items[this.currentQuizIndex];
  
  if (this.voiceRecognitionService.fuzzyMatch(spokenWord, currentItem.name)) {
    this.quizScore++;
  }
  
  this.currentQuizIndex++;
  
  if (this.currentQuizIndex >= this.items.length) {
    setTimeout(() => {
      this.showQuiz = false;
      this.voiceRecognitionService.stopListening();
    }, 2000);
  }
}

  onQuizAnswer(itemName: string): void {
    const currentItem = this.items[this.currentQuizIndex];
    if (currentItem.name.toLowerCase() === itemName.toLowerCase()) {
      this.quizScore++;
    }
    
    this.currentQuizIndex++;
    
    // Quiz completed
    if (this.currentQuizIndex >= this.items.length) {
      setTimeout(() => {
        this.showQuiz = false;
      }, 2000);
    }
  }

  ngOnDestroy(): void {
  this.voiceRecognitionService.stopListening();
}

  playAgain(): void {
    this.router.navigate(['/game']);
  }

  backToHome(): void {
    this.router.navigate(['/home']);
  }

  getQuizProgress(): number {
    return ((this.currentQuizIndex + 1) / this.items.length) * 100;
  }

  getQuizScoreText(): string {
    const percentage = (this.quizScore / this.items.length) * 100;
    if (percentage === 100) return 'Perfect! 🎉';
    if (percentage >= 80) return 'Excellent! 🌟';
    if (percentage >= 60) return 'Good job! 👍';
    return 'Keep practicing! 💪';
  }

  // Update loadGameData method
loadGameData(): void {
  const settings = this.localStorageService.loadSettings();
  if (settings) {
    this.items = settings.items.filter(item => item.enabled);
    
    // Get actually popped items from game state
    this.poppedItems = this.gameStateService.getPoppedItems();
    
    // If no popped items (direct navigation), show all enabled items
    if (this.poppedItems.length === 0) {
      this.poppedItems = this.items;
    }
  }
}

  speakItemName(item: GameItem): void {
    this.textToSpeechService.speak(item.name);
  }
}