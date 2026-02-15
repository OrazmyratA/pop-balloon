import { Component, OnInit, OnDestroy, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { fromEvent, Subscription } from 'rxjs';
import { Balloon, GameState, GiftCard } from '../../models/game.models';
import { GameStateService } from '../../services/game-state.service';
import { LocalStorageService } from '../../services/local-storage.service';
import { VoiceRecognitionService } from '../../services/voice-recognition.service';
import { AudioService } from '../../services/audio.service';

@Component({
  selector: 'app-game-board',
  standalone: false,
  templateUrl: './game-board.component.html',
  styleUrls: ['./game-board.component.scss']
})
export class GameBoardComponent implements OnInit, OnDestroy {
debugBalloons(): void {
  console.log('🎈 BALLOON DEBUG:');
  this.gameState.balloons.forEach((balloon, index) => {
    console.log(`Balloon ${index}: "${balloon.item.name}" - Popped: ${balloon.isPopped} - ID: ${balloon.id}`);
  });
  
  const poppedCount = this.gameState.balloons.filter(b => b.isPopped).length;
  console.log(`📊 Summary: ${poppedCount}/${this.gameState.balloons.length} balloons popped`);
}

popAllBalloons(): void {
  console.log('💥 Popping all balloons manually');
  this.gameState.balloons.forEach(balloon => {
    if (!balloon.isPopped) {
      console.log(`Popping: ${balloon.item.name}`);
      this.gameStateService.popBalloon(balloon.id);
    }
  });
}

forceVictory(): void {
  console.log('🚀 MANUAL VICTORY TRIGGERED');
  this.victoryTriggered = true;
  this.gameStateService.setGameStatus('victory');
  this.handleVictory();
}
calculateStringTransform(balloon: any): string {
  const giftPos = this.getGiftPosition();
  const balloonCenterX = balloon.position.x + balloon.currentSize / 2;
  const balloonBottom = balloon.position.y + balloon.currentSize;
  
  const deltaX = giftPos.x - balloonCenterX;
  const deltaY = giftPos.y - balloonBottom;
  const angle = Math.atan2(deltaY, deltaX) * 180 / Math.PI;
  
  return `rotate(${angle}deg)`;
}

// Victory sequence states
// Add these to your component
victoryPhase: 'falling' | 'opening' | 'revealing' | 'displaying' | 'completed' = 'falling';
rewardCardStyle = {
  transform: 'scale(0.1)',
  top: '0px',
  left: '0px',
  opacity: 0
};
showSunRays = false;  

calculateStringLength(balloon: any): number {
  const balloonBottom = balloon.position.y + balloon.currentSize;
  const giftTop = this.windowHeight * (1 - 0.15) - 60;
  
  // Calculate the vertical distance from balloon to gift
  const verticalDistance = giftTop - balloonBottom;
  
  // Add extra length based on how high the balloon is
  // Higher balloons (smaller y values) get longer strings
  const extraLength = Math.max(0, (200 - balloon.position.y) * 0.01);
  
  return verticalDistance + extraLength; // Base 100 + dynamic extra
}

  @ViewChild('gameContainer') gameContainer!: ElementRef;
  
  windowHeight: number = window.innerHeight;
  private resizeSubscription!: Subscription;

  giftImage = 'assets/gifs/gift-closed1.gif';
  giftOpenedImage = 'assets/gifs/gift-opened.gif';
  
  gameState: GameState = {
    balloons: [],
    poppedCount: 0,
    totalCount: 0,
    gameStatus: 'playing',
    giftRevealed: false,
    poppedItemIds: []
  };
  private gameStateSubscription!: Subscription;

  isLoading = true;
  
  // Gift box states
  giftPosition = { bottom: '0%' };
  showVictoryPopup = false;
  selectedGift?: GiftCard;
// Add this property to track if initial animation played
private initialAnimationPlayed = false;

// Update your initializeGame method
initializeGame(): void {
  this.isLoading = true;
  
  // Reset all game states
  this.showVictoryPopup = false;
  this.giftImage = 'assets/gifs/gift-closed1.gif';
  this.giftPosition = { bottom: '-270px' }; // Start below screen
  this.initialAnimationPlayed = false;
  
  this.gameStateService.initializeGame();
  
  // Wait a bit then start the rise animation
  setTimeout(() => {
    this.startRiseAnimation();
    this.isLoading = false;
  }, 500);
}

private startRiseAnimation(): void {
  console.log('🎈 Starting rise animation for balloons and gift');
  
  // Animate gift rising up
  setTimeout(() => {
    this.giftPosition = { bottom: '14%' };
  }, 700);

  // Animate balloons rising up - we'll handle this via CSS classes
  this.initialAnimationPlayed = true;
  
  // Remove the rise class after animation completes
  setTimeout(() => {
    this.initialAnimationPlayed = false;
  }, 2000);
}

// Add a method to check if balloon should have rise animation
shouldAnimateRise(): boolean {
  return this.initialAnimationPlayed;
}

  constructor(
    private gameStateService: GameStateService,
    private localStorageService: LocalStorageService,
    private voiceRecognitionService: VoiceRecognitionService,
    private audioService: AudioService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

// Add this property to your component class
private victoryTriggered = false;

ngOnInit(): void {
  console.log('🎤 Voice recognition supported:', this.voiceRecognitionService.isSupported());
  console.log('🎤 Voice recognition listening:', this.voiceRecognitionService.getListeningState());

     this.initializeGame();
  this.gameStateSubscription = this.gameStateService.gameState$.subscribe(state => {
    console.log('🔄 RECEIVED STATE UPDATE - popped count:', state.poppedCount);
    
    // CRITICAL: Update the entire gameState object to maintain reference
    this.gameState.balloons = [...state.balloons];
    this.gameState.poppedCount = state.poppedCount;
    this.gameState.totalCount = state.totalCount;
    this.gameState.gameStatus = state.gameStatus;
    this.gameState.giftRevealed = state.giftRevealed;
    this.gameState.poppedItemIds = [...state.poppedItemIds];
    
    // Force change detection after state update
    this.cdr.detectChanges();
    
    // Victory detection - use the service state directly
    if (state.gameStatus === 'victory' && !this.victoryTriggered) {
      console.log('🎉 VICTORY DETECTED - Starting sequence!');
      this.victoryTriggered = true;
      this.handleVictory();
    }

    console.log('✅ Change detection forced');
    
    // Debug: Check balloon visibility
    setTimeout(() => this.checkBalloonVisibility(), 0);


    // Debug: Log balloon states
    console.log('🎈 Balloon states after update:');
    state.balloons.forEach((balloon, index) => {
      console.log(`   ${index}: ${balloon.item.name} - Popped: ${balloon.isPopped}`);
    });
    
    navigator.mediaDevices.getUserMedia({ audio: true })
    .then(() => console.log('✅ Microphone access granted'))
    .catch(err => console.error('❌ Microphone access denied:', err));
  });

  // Voice recognition setup
  this.setupVoiceRecognition();
  
  // Handle window resizing
  this.setupWindowResizeListener();
}
checkBalloonVisibility(): void {
  console.log('👀 BALLOON VISIBILITY CHECK:');
  this.gameState.balloons.forEach((balloon, index) => {
    const element = document.getElementById(balloon.id);
    console.log(`Balloon ${index}: "${balloon.item.name}" - In DOM: ${!!element} - Popped: ${balloon.isPopped} - Visible: ${element?.offsetParent !== null}`);
    
    // Check CSS classes
    if (element) {
      console.log(`   CSS Classes: ${element.className}`);
      console.log(`   Display: ${window.getComputedStyle(element).display}`);
      console.log(`   Opacity: ${window.getComputedStyle(element).opacity}`);
    }
  });
}

checkGameStatus(): void {
  // This method is now handled in the subscription above
  // You can remove it or keep it as a backup
  console.log('🔍 checkGameStatus called (backup)');
  
  if (this.victoryTriggered) return;
  
  // Simple backup check
  if (this.gameState.poppedCount === this.gameState.totalCount) {
    console.log('🎉 BACKUP VICTORY - Starting sequence');
    this.victoryTriggered = true;
    this.gameStateService.setGameStatus('victory');
    this.handleVictory();
  }
}


handleVictory(): void {
  console.log('🎁 handleVictory called - current gift position:', this.giftPosition);
  
  this.audioService.playVictorySound();
  this.victoryPhase = 'falling';
  
  // Force change detection for victory phase
  this.cdr.detectChanges();
  
  // Select gift if not already selected
  if (!this.selectedGift) {
    this.selectRandomGift();
  }
  
  // Phase 1: Gift falling (2 seconds)
  console.log('📦 Starting gift fall animation...');
  this.giftPosition = { bottom: '0%' };
  
  // Force change detection after position update
  this.cdr.detectChanges();
  
  setTimeout(() => {
    console.log('🎀 Gift should be at bottom now, starting opening phase');
    // Phase 2: Gift opening (2 seconds)
    this.victoryPhase = 'opening';
    this.giftImage = this.giftOpenedImage;
    this.gameStateService.revealGift();
    
    // Force change detection after phase change
    this.cdr.detectChanges();
    
    setTimeout(() => {
      console.log('✨ Starting reward revelation');
      // Phase 3: Reward revelation (2 seconds)
      this.victoryPhase = 'revealing';
      
      // Force change detection before animation
      this.cdr.detectChanges();
      
      this.animateRewardCard();
      
      setTimeout(() => {
        console.log('🏆 Reward display phase');
        // Phase 4: Display reward
        this.victoryPhase = 'displaying';
        this.showSunRays = true;
        
        // Final change detection
        this.cdr.detectChanges();
      }, 2000);
    }, 2000);
  }, 2000);
}
// Don't forget to reset the flag when restarting
restartGame(): void {
  this.victoryTriggered = false;
  this.victoryPhase = 'falling';
  this.selectedGift = undefined;
  this.showSunRays = false;
  this.gameStateService.resetGame();
  this.initializeGame();
}

  private setupWindowResizeListener(): void {
    // Use RxJS fromEvent to listen to window resize
    this.resizeSubscription = fromEvent(window, 'resize').subscribe(() => {
      this.windowHeight = window.innerHeight;
    });
  }

  private setupVoiceRecognition(): void {
    if (this.voiceRecognitionService.isSupported()) {
      this.voiceRecognitionService.speech$.subscribe(transcript => {
        if (this.gameState.gameStatus === 'playing') {
          this.handleVoiceInput(transcript);
        }
      });
      
      this.voiceRecognitionService.startListening();
    } else {
      console.warn('Voice recognition not supported in this browser');
    }
  }

private handleVoiceInput(transcript: string): void {
  console.log('🎤 VOICE INPUT DETECTED:', transcript);
  
  const unpoppedBalloons = this.gameState.balloons.filter(b => !b.isPopped);
  console.log('🎈 Unpopped balloons:', unpoppedBalloons.map(b => b.item.name));
  
  for (const balloon of unpoppedBalloons) {
    const isMatch = this.voiceRecognitionService.fuzzyMatch(transcript, balloon.item.name);
    console.log(`🔍 Comparing "${transcript}" with "${balloon.item.name}": ${isMatch}`);
    
    if (isMatch) {
      console.log('✅ MATCH FOUND - Popping balloon:', balloon.item.name);
      this.audioService.playPopSound();
      this.gameStateService.popBalloon(balloon.id);
      break;
    }
  }
}

  ngOnDestroy(): void {
    if (this.gameStateSubscription) {
      this.gameStateSubscription.unsubscribe();
    }
    if (this.resizeSubscription) {
      this.resizeSubscription.unsubscribe();
    }
    this.voiceRecognitionService.stopListening();
  }

  onBalloonClick(balloonId: string): void {
    if (this.gameState.gameStatus === 'playing') {
      this.audioService.playPopSound();
      this.gameStateService.popBalloon(balloonId);
    }
  }


animateRewardCard(): void {
  // Start position - small and centered
  this.audioService.playRewardRevealSound();
  this.rewardCardStyle = {
    transform: 'scale(0.1)',
    top: '0',
    left: '0',
    opacity: 0
  };
  
  // Force change detection for initial state
  this.cdr.detectChanges();
  
  // Animate to full size and opacity
  setTimeout(() => {
    this.rewardCardStyle = {
      transform: 'scale(1)',
      top: '0',
      left: '0',
      opacity: 1
    };
    
    // Force change detection for animated state
    this.cdr.detectChanges();
  }, 100);
}

selectRandomGift(): void {
  // If we already have a selected gift, don't select again
  if (this.selectedGift) return;
  
  const settings = this.localStorageService.loadSettings();
  if (settings) {
    const enabledGifts = settings.gifts.filter(gift => gift.enabled);
    if (enabledGifts.length > 0) {
      const randomIndex = Math.floor(Math.random() * enabledGifts.length);
      this.selectedGift = enabledGifts[randomIndex];
      console.log('Selected gift:', this.selectedGift); // Debug log
    } else {
      // Default gift if none configured
      this.selectedGift = {
        id: 'default',
        type: 'text',
        content: 'Congratulations! You won! 🎉',
        enabled: true
      };
    }
  }
}

  openGift(): void {
    // Switch to opened gift GIF
    this.audioService.playGiftOpenSound();
    this.giftImage = this.giftOpenedImage;
    this.gameStateService.revealGift();
  }

  continueToCompletion(): void {
    this.router.navigate(['/completion']);
  }


  returnToHome(): void {
    this.router.navigate(['/home']);
  }


  getGiftPosition(): { x: number, y: number } {
    const container = this.gameContainer?.nativeElement;
    if (!container) return { x: window.innerWidth / 2, y: window.innerHeight * 0.85 };
    
    const giftX = container.offsetWidth / 2;
    const giftY = container.offsetHeight * 0.85;
    return { x: giftX, y: giftY };
  }

  stringContainerWidth(balloon: any): number {
    const giftPos = this.getGiftPosition();
    return Math.abs(giftPos.x - (balloon.position.x + balloon.currentSize / 2));
  }

  stringContainerHeight(balloon: any): number {
    const giftPos = this.getGiftPosition();
    return Math.abs(giftPos.y - (balloon.position.y + balloon.currentSize));
  }

  stringContainerLeft(balloon: any): number {
    const giftPos = this.getGiftPosition();
    const balloonCenterX = balloon.position.x + balloon.currentSize / 2;
    return Math.min(balloonCenterX, giftPos.x);
  }

  stringContainerTop(balloon: any): number {
    const giftPos = this.getGiftPosition();
    const balloonBottom = balloon.position.y + balloon.currentSize;
    return Math.min(balloonBottom, giftPos.y);
  }

  stringStartX(balloon: any): number {
    const giftPos = this.getGiftPosition();
    const balloonCenterX = balloon.position.x + balloon.currentSize / 2;
    return balloonCenterX < giftPos.x ? 0 : this.stringContainerWidth(balloon);
  }

  stringStartY(balloon: any): number {
    const giftPos = this.getGiftPosition();
    const balloonBottom = balloon.position.y + balloon.currentSize;
    return balloonBottom < giftPos.y ? 0 : this.stringContainerHeight(balloon);
  }

  stringEndX(balloon: any): number {
    const giftPos = this.getGiftPosition();
    const balloonCenterX = balloon.position.x + balloon.currentSize / 2;
    return balloonCenterX < giftPos.x ? this.stringContainerWidth(balloon) : 0;
  }

  stringEndY(balloon: any): number {
    const giftPos = this.getGiftPosition();
    const balloonBottom = balloon.position.y + balloon.currentSize;
    return balloonBottom < giftPos.y ? this.stringContainerHeight(balloon) : 0;
  }
}