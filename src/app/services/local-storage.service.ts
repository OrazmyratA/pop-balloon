import { Injectable } from '@angular/core';
import { GameSettings, GameItem, GiftCard } from '../models/game.models';

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {
  private readonly SETTINGS_KEY = 'pop_balloon_settings';
  private readonly GAME_STATE_KEY = 'pop_balloon_game_state';

  constructor() {}

  // Settings Management
  saveSettings(settings: GameSettings): void {
    try {
      localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
      console.log('Settings saved successfully');
    } catch (error) {
      console.error('Error saving settings to localStorage:', error);
      this.handleStorageError(error);
    }
  }

  loadSettings(): GameSettings | null {
    try {
      const settings = localStorage.getItem(this.SETTINGS_KEY);
      if (settings) {
        const parsedSettings = JSON.parse(settings);
        
        // Validate and migrate settings if needed
        return this.validateAndMigrateSettings(parsedSettings);
      }
      return null;
    } catch (error) {
      console.error('Error loading settings from localStorage:', error);
      return null;
    }
  }

  getDefaultSettings(): GameSettings {
    return {
      sizeReductionTimer: 10,
      items: this.getDefaultItems(),
      gifts: this.getDefaultGifts()
    };
  }

  // Game State Management (for persistence between sessions if needed)
  saveGameState(gameState: any): void {
    try {
      localStorage.setItem(this.GAME_STATE_KEY, JSON.stringify(gameState));
    } catch (error) {
      console.error('Error saving game state to localStorage:', error);
      this.handleStorageError(error);
    }
  }

  loadGameState(): any {
    try {
      const gameState = localStorage.getItem(this.GAME_STATE_KEY);
      return gameState ? JSON.parse(gameState) : null;
    } catch (error) {
      console.error('Error loading game state from localStorage:', error);
      return null;
    }
  }

  clearGameState(): void {
    try {
      localStorage.removeItem(this.GAME_STATE_KEY);
    } catch (error) {
      console.error('Error clearing game state from localStorage:', error);
    }
  }

  // Clear all game data
  clearAllData(): void {
    try {
      localStorage.removeItem(this.SETTINGS_KEY);
      localStorage.removeItem(this.GAME_STATE_KEY);
      console.log('All game data cleared from localStorage');
    } catch (error) {
      console.error('Error clearing all data from localStorage:', error);
    }
  }

  // Backup and restore
  exportSettings(): string {
    const settings = this.loadSettings();
    return JSON.stringify(settings || this.getDefaultSettings(), null, 2);
  }

  importSettings(settingsJson: string): boolean {
    try {
      const settings = JSON.parse(settingsJson);
      if (this.validateSettings(settings)) {
        this.saveSettings(settings);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error importing settings:', error);
      return false;
    }
  }

  // Utility Methods
  private validateAndMigrateSettings(settings: any): GameSettings {
    // Ensure all required fields exist (migration for older versions)
    const validatedSettings: GameSettings = {
      sizeReductionTimer: settings.sizeReductionTimer || 10,
      items: settings.items || [],
      gifts: settings.gifts || []
    };

    // Migrate items if needed
    validatedSettings.items = validatedSettings.items.map(item => ({
      id: item.id || this.generateId(),
      name: item.name || 'Unnamed Item',
      imageUrl: item.imageUrl || '',
      enabled: item.enabled !== undefined ? item.enabled : true,
      type: 'balloon'
    }));

    // Migrate gifts if needed
    validatedSettings.gifts = validatedSettings.gifts.map(gift => ({
      id: gift.id || this.generateId(),
      type: gift.type || 'text',
      content: gift.content || '',
      enabled: gift.enabled !== undefined ? gift.enabled : true
    }));

    return validatedSettings;
  }

  private validateSettings(settings: any): boolean {
    return settings &&
           typeof settings.sizeReductionTimer === 'number' &&
           Array.isArray(settings.items) &&
           Array.isArray(settings.gifts);
  }

  private handleStorageError(error: any): void {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      alert('Storage is full! Please clear some space or remove some items.');
    } else if (error instanceof DOMException && error.name === 'SecurityError') {
      alert('Local storage access denied. Settings will not be saved.');
    }
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  // Default data for first-time users
  private getDefaultItems(): GameItem[] {
    return [
      {
        id: 'default-apple',
        name: 'Apple',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRkZGRkZGIi8+CjxwYXRoIGQ9Ik01MCAxMEM0MCAxMCAzMCAyMCAzMCAzMEMzMCA0MCA0MCA1MCA1MCA1MEM2MCA1MCA3MCA0MCA3MCAzMEM3MCAyMCA2MCAxMCA1MCAxMFoiIGZpbGw9IiNGRjZCNkIiLz4KPHBhdGggZD0iTTQ1IDM1QzQ1IDM1IDQ4IDMwIDU1IDMwQzYyIDMwIDY1IDM1IDY1IDM1IiBzdHJva2U9IiM3ODVEMjUiIHN0cm9rZS13aWR0aD0iMiIvPgo8L3N2Zz4K',
        enabled: true,
        type: 'balloon'
      },
      {
        id: 'default-ball',
        name: 'Ball',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRkZGRkZGIi8+CjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjMwIiBmaWxsPSIjNENEQ0M0Ii8+Cjwvc3ZnPgo=',
        enabled: true,
        type: 'balloon'
      },
      {
        id: 'default-car',
        name: 'Car',
        imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRkZGRkZGIi8+CjxyZWN0IHg9IjIwIiB5PSI0MCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjMwIiBmaWxsPSIjMTE4QUIyIi8+CjxyZWN0IHg9IjI1IiB5PSIyNSIgd2lkdGg9IjUwIiBoZWlnaHQ9IjIwIiBmaWxsPSIjMTE4QUIyIi8+CjxjaXJjbGUgY3g9IjMwIiBjeT0iNzAiIHI9IjgiIGZpbGw9IiMzMzMzMzMiLz4KPGNpcmNsZSBjeD0iNzAiIGN5PSI3MCIgcj0iOCIgZmlsbD0iIzMzMzMzMyIvPgo8L3N2Zz4K',
        enabled: true,
        type: 'balloon'
      }
    ];
  }

  private getDefaultGifts(): GiftCard[] {
    return [
      {
        id: 'default-congrats',
        type: 'text',
        content: 'Amazing job! You are a superstar! 🌟',
        enabled: true
      },
      {
        id: 'default-great-work',
        type: 'text', 
        content: 'Fantastic work! Keep it up! 🎉',
        enabled: true
      },
      {
        id: 'default-you-did-it',
        type: 'text',
        content: 'You did it! Congratulations! 🏆',
        enabled: true
      },
      {
        id: 'default-empty',
        type: 'empty',
        content: '',
        enabled: true
      }
    ];
  }

  // Storage information
  getStorageInfo(): { used: number; total: number; percentage: number } {
    try {
      let total = 0;
      for (const key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          total += localStorage[key].length;
        }
      }
      
      // Approximate total storage (most browsers have 5MB limit)
      const totalStorage = 5 * 1024 * 1024; // 5MB in bytes
      const percentage = (total / totalStorage) * 100;
      
      return {
        used: total,
        total: totalStorage,
        percentage: percentage
      };
    } catch (error) {
      console.error('Error getting storage info:', error);
      return { used: 0, total: 0, percentage: 0 };
    }
  }

  // Check if storage is available
  isStorageAvailable(): boolean {
    try {
      const test = 'test';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (error) {
      return false;
    }
  }

  // Get all stored keys (for debugging)
  getAllKeys(): string[] {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      keys.push(localStorage.key(i) || '');
    }
    return keys.filter(key => key.startsWith('pop_balloon'));
  }
}