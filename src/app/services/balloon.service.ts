import { Injectable } from '@angular/core';
import { interval, Subscription } from 'rxjs';
import { GameStateService } from './game-state.service';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class BalloonService {
  private sizeReductionSubscription?: Subscription;

  constructor(
    private gameStateService: GameStateService,
    private localStorageService: LocalStorageService
  ) {}

  startSizeReduction(): void {
    const settings = this.localStorageService.loadSettings();
    if (!settings) return;

    const intervalMs = settings.sizeReductionTimer * 1000;
    
    this.sizeReductionSubscription = interval(intervalMs).subscribe(() => {
      const currentState = this.gameStateService.getCurrentState();
      
      if (currentState.gameStatus !== 'playing') {
        this.stopSizeReduction();
        return;
      }

      const updatedBalloons = currentState.balloons.map(balloon => {
        if (!balloon.isPopped) {
          const newSize = balloon.currentSize * 0.9; // Reduce by 10%
          
          // Game over if any balloon gets too small
          if (newSize < 50) {
            // We'll handle game over in the component
          }
          
          return { ...balloon, currentSize: newSize };
        }
        return balloon;
      });

      // Update game state
      this.gameStateService['gameState'].balloons = updatedBalloons;
      this.gameStateService['gameStateSubject'].next(this.gameStateService['gameState']);
    });
  }

  stopSizeReduction(): void {
    if (this.sizeReductionSubscription) {
      this.sizeReductionSubscription.unsubscribe();
    }
  }

  checkGameOver(): boolean {
    const currentState = this.gameStateService.getCurrentState();
    return currentState.balloons.some(balloon => 
      !balloon.isPopped && balloon.currentSize < 50
    );
  }
}