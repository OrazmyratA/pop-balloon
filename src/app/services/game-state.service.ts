import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { LocalStorageService } from './local-storage.service';
import { Balloon, GameItem, GameState } from '../models/game.models';

@Injectable({
  providedIn: 'root'
})
export class GameStateService {
  private gameState: GameState = {
    balloons: [],
    poppedCount: 0,
    totalCount: 0,
    gameStatus: 'playing',
    giftRevealed: false,
    poppedItemIds: [] // Track which items were popped
  };

  private gameStateSubject = new BehaviorSubject<GameState>(this.gameState);
  public gameState$: Observable<GameState> = this.gameStateSubject.asObservable();

  constructor(private localStorageService: LocalStorageService) {}

  initializeGame(): void {
    const settings = this.localStorageService.loadSettings();
    if (!settings || settings.items.filter(item => item.enabled).length === 0) {
      alert('Please add some enabled items in Settings first!');
      return;
    }

    const enabledItems = settings.items.filter(item => item.enabled);
    const balloons = this.generateBalloons(enabledItems);
    
    this.gameState = {
      balloons,
      poppedCount: 0,
      totalCount: balloons.length,
      gameStatus: 'playing',
      giftRevealed: false,
      poppedItemIds: []
    };

    this.gameStateSubject.next(this.gameState);
  }

private generateBalloons(items: GameItem[]): Balloon[] {
  const colors = ['#FF6B6B', '#4ECDC4', '#FFD166', '#6A0572', '#118AB2', '#06D6A0', '#FF9E6D'];
  
  return items.map((item, index) => {
    const position = this.calculateBalloonPosition(index, items.length);
    
    return {
      id: `balloon-${index}`,
      item,
      color: colors[index % colors.length],
      isPopped: false,
      position,
      currentSize: 180, // Fixed size
      initialSize: 180  // Fixed size
    };
  });
}

private calculateBalloonPosition(index: number, total: number): { x: number, y: number } {
  const balloonSize = 180;
  const spacing = 0; // Balloons touch each other
  
  // Calculate how many per row (4-5 balloons per row)
  const balloonsPerRow = Math.min(5, Math.ceil(total / 2));
  const row = Math.floor(index / balloonsPerRow);
  const col = index % balloonsPerRow;
  
  // Calculate total width needed for this row
  const rowWidth = balloonsPerRow * balloonSize;
  
  // Center the entire row horizontally
  const startX = (window.innerWidth - rowWidth) / 2;
  
  // Position balloons in the top-middle area
  const verticalStart = 50; // Start 50px from top
  const verticalSpacing = balloonSize; // Space between rows
  
  return {
    x: startX + col * balloonSize,
    y: verticalStart + (row * verticalSpacing) + (col % 2 === 0 ? 0 : 15) // Slight stagger
  };
}

popBalloon(balloonId: string): void {
  console.log('🎈 Attempting to pop balloon:', balloonId);
  
  const balloon = this.gameState.balloons.find(b => b.id === balloonId);
  if (balloon && !balloon.isPopped) {
    balloon.isPopped = true;
    this.gameState.poppedCount++;
    this.gameState.poppedItemIds.push(balloon.item.id);
    
    console.log('✅ Balloon popped:', balloon.item.name, '- New popped count:', this.gameState.poppedCount);
    
    // Check for victory
    if (this.gameState.poppedCount === this.gameState.totalCount) {
      this.gameState.gameStatus = 'victory';
      console.log('🎉 VICTORY! All balloons popped');
    }
    
    this.gameStateSubject.next(this.gameState);
  } else {
    console.log('❌ Balloon not found or already popped:', balloonId);
  }
}

  revealGift(): void {
    this.gameState.giftRevealed = true;
    this.gameStateSubject.next(this.gameState);
  }

  resetGame(): void {
    this.initializeGame();
  }

  getCurrentState(): GameState {
    return this.gameState;
  }

  // Get the actual popped items from settings
  getPoppedItems(): GameItem[] {
    const settings = this.localStorageService.loadSettings();
    if (!settings) return [];
    
    return settings.items.filter(item => 
      this.gameState.poppedItemIds.includes(item.id)
    );
  }

  // Get all enabled items from settings
  getAllEnabledItems(): GameItem[] {
    const settings = this.localStorageService.loadSettings();
    if (!settings) return [];
    
    return settings.items.filter(item => item.enabled);
  }

  // Check if game is in progress (has popped items)
  hasGameInProgress(): boolean {
    return this.gameState.poppedCount > 0 && this.gameState.gameStatus === 'playing';
  }

  // Get game progress percentage
  getGameProgress(): number {
    if (this.gameState.totalCount === 0) return 0;
    return (this.gameState.poppedCount / this.gameState.totalCount) * 100;
  }

  // Get remaining balloons count
  getRemainingBalloons(): number {
    return this.gameState.totalCount - this.gameState.poppedCount;
  }

  // Get balloons that are about to be too small (warning state)
  getSmallBalloons(warningSize: number = 100): Balloon[] {
    return this.gameState.balloons.filter(balloon => 
      !balloon.isPopped && balloon.currentSize < warningSize
    );
  }

  // Update balloon sizes (used by balloon service)
  updateBalloonSizes(updatedBalloons: Balloon[]): void {
    this.gameState.balloons = updatedBalloons;
    this.gameStateSubject.next(this.gameState);
  }

  // Set game status directly
  setGameStatus(status: 'playing' | 'victory' | 'game-over'): void {
    this.gameState.gameStatus = status;
    this.gameStateSubject.next(this.gameState);
  }

  // Check if any balloon is too small (game over condition)
  checkGameOverCondition(minSize: number = 50): boolean {
    return this.gameState.balloons.some(balloon => 
      !balloon.isPopped && balloon.currentSize <= minSize
    );
  }
}