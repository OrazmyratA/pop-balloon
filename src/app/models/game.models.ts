export interface GameItem {
  id: string;
  name: string;
  imageUrl: string; // Base64 or URL
  enabled: boolean;
  type: 'balloon';
}

export interface GiftCard {
  id: string;
  type: 'text' | 'image' | 'gif' | 'empty';
  content?: string; // text content or image URL
  enabled: boolean;
}

export interface GameSettings {
  sizeReductionTimer: number; // 3-20 seconds
  items: GameItem[];
  gifts: GiftCard[];
}

export interface Balloon {
  id: string;
  item: GameItem;
  color: string;
  isPopped: boolean;
  position: { x: number; y: number };
  currentSize: number;
  initialSize: number;
}

export interface GameState {
  balloons: Balloon[];
  poppedCount: number;
  totalCount: number;
  gameStatus: 'playing' | 'victory' | 'game-over';
  giftRevealed: boolean;
  poppedItemIds: string[]; // ← THIS WAS MISSING
}