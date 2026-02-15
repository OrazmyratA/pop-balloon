import { Component, OnInit } from '@angular/core';
import { GameSettings, GameItem, GiftCard } from '../../models/game.models';
import { LocalStorageService } from '../../services/local-storage.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-settings',
  standalone: false,
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent implements OnInit {
  settings: GameSettings;
  activeTab: 'items' | 'gifts' | 'timer' = 'items';
  
  // Upload methods
  itemUploadMethod: 'upload' | 'url' = 'upload';
  giftUploadMethod: 'upload' | 'url' = 'upload';
  
  // New item/gift form
  newItem: Partial<GameItem> = { name: '', imageUrl: '', enabled: true };
  newGift: Partial<GiftCard> = { type: 'text', content: '', enabled: true };
  
  // Error handling
  urlError: string = '';
  giftUrlError: string = '';

  constructor(
    private localStorageService: LocalStorageService,
    private router: Router
  ) {
    this.settings = this.loadSettings();
  }

  ngOnInit(): void {}

  loadSettings(): GameSettings {
    const saved = this.localStorageService.loadSettings();
    return saved || this.localStorageService.getDefaultSettings();
  }

  toggleUploadMethod(type: 'item' | 'gift', method: 'upload' | 'url'): void {
    if (type === 'item') {
      this.itemUploadMethod = method;
      // Clear the image URL when switching methods
      this.newItem.imageUrl = '';
      this.urlError = '';
    } else {
      this.giftUploadMethod = method;
      // Clear the content when switching methods (only for image/gif types)
      if (this.newGift.type === 'image' || this.newGift.type === 'gif') {
        this.newGift.content = '';
      }
      this.giftUrlError = '';
    }
  }

  addItem(): void {
    if (this.newItem.name && this.newItem.imageUrl && !this.urlError) {
      const item: GameItem = {
        id: Date.now().toString(),
        name: this.newItem.name,
        imageUrl: this.newItem.imageUrl,
        enabled: true,
        type: 'balloon'
      };
      this.settings.items.push(item);
      this.resetItemForm();
    }
  }

  addGift(): void {
    if (!this.giftUrlError) {
      const gift: GiftCard = {
        id: Date.now().toString(),
        type: this.newGift.type as any,
        content: this.newGift.content || '', // Ensure content is never undefined
        enabled: true
      };
      this.settings.gifts.push(gift);
      this.resetGiftForm();
    }
  }

  resetItemForm(): void {
    this.newItem = { name: '', imageUrl: '', enabled: true };
    this.urlError = '';
    this.itemUploadMethod = 'upload';
  }

  resetGiftForm(): void {
    this.newGift = { type: 'text', content: '', enabled: true };
    this.giftUrlError = '';
    this.giftUploadMethod = 'upload';
  }

  removeItem(id: string): void {
    this.settings.items = this.settings.items.filter(item => item.id !== id);
  }

  removeGift(id: string): void {
    this.settings.gifts = this.settings.gifts.filter(gift => gift.id !== id);
  }

  toggleItemEnabled(id: string): void {
    const item = this.settings.items.find(i => i.id === id);
    if (item) {
      item.enabled = !item.enabled;
    }
  }

  toggleGiftEnabled(id: string): void {
    const gift = this.settings.gifts.find(g => g.id === id);
    if (gift) {
      gift.enabled = !gift.enabled;
    }
  }

  onImageUpload(event: any, type: 'item' | 'gift'): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        if (type === 'item') {
          this.newItem.imageUrl = e.target.result as string;
          this.urlError = ''; // Clear any URL errors
        } else {
          this.newGift.content = e.target.result as string;
          // Auto-detect type if not already set
          if (!this.newGift.type || this.newGift.type === 'text') {
            this.newGift.type = file.type.includes('gif') ? 'gif' : 'image';
          }
          this.giftUrlError = ''; // Clear any URL errors
        }
      };
      reader.readAsDataURL(file);
    }
  }

  validateImageUrl(): void {
    if (!this.newItem.imageUrl) {
      this.urlError = '';
      return;
    }

    try {
      new URL(this.newItem.imageUrl);
      this.urlError = '';
      
      // Preload image to check if it exists and loads
      this.preloadImage(this.newItem.imageUrl).then(() => {
        this.urlError = '';
      }).catch(() => {
        this.urlError = 'Image failed to load. Please check the URL.';
      });
      
    } catch (e) {
      this.urlError = 'Please enter a valid URL (e.g., https://example.com/image.jpg)';
    }
  }

  validateGiftUrl(): void {
    if (!this.newGift.content || this.newGift.type === 'text' || this.newGift.type === 'empty') {
      this.giftUrlError = '';
      return;
    }

    try {
      new URL(this.newGift.content);
      this.giftUrlError = '';
      
      // Preload image/GIF for validation
      this.preloadImage(this.newGift.content).then(() => {
        this.giftUrlError = '';
      }).catch(() => {
        this.giftUrlError = 'File failed to load. Please check the URL.';
      });
      
    } catch (e) {
      this.giftUrlError = 'Please enter a valid URL';
    }
  }

  private preloadImage(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => reject();
      img.src = url;
      
      // Timeout after 5 seconds
      setTimeout(() => reject(), 5000);
    });
  }

  onImageError(): void {
    this.urlError = 'Image failed to load. Please check the URL.';
  }

  onGiftImageError(): void {
    this.giftUrlError = 'File failed to load. Please check the URL.';
  }

  onStoredImageError(item: GameItem): void {
    console.warn(`Failed to load image for item: ${item.name}`);
    // Optional: Set a placeholder image
    // item.imageUrl = 'assets/images/placeholder.png';
  }

  onStoredGiftImageError(gift: GiftCard): void {
    console.warn(`Failed to load gift: ${gift.id}`);
    // Optional: Set a placeholder
  }

  // Fix: Handle undefined content
  getImageSource(content: string | undefined): string {
    if (!content) {
      return 'No content';
    }
    
    if (content.startsWith('data:')) {
      return 'Uploaded from device';
    } else if (content.startsWith('http')) {
      return 'From web URL';
    } else if (content.trim() !== '') {
      return 'Text content';
    }
    
    return 'Unknown source';
  }

  saveSettings(): void {
    this.localStorageService.saveSettings(this.settings);
    this.router.navigate(['/home']);
  }

  cancel(): void {
    this.router.navigate(['/home']);
  }
}