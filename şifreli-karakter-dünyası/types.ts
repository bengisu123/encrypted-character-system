export interface Character {
  id: string;
  name: string;
  imageUrl: string; // Base64 or URL
  description: string;
}

export interface SymbolMap {
  symbol: string;
  value: number;
}

export interface PuzzleSequence {
  symbols: string[];
  values: number[];
}

export interface Puzzle {
  symbolMap: SymbolMap[];
  clues: PuzzleSequence[];
  question: string[];
  options: number[][]; // 3 options, each is a sequence of numbers
  correctOptionIndex: number;
}

export enum AppScreen {
  MENU = 'MENU',
  GAME = 'GAME',
  CREATE_CHARACTER = 'CREATE_CHARACTER',
  CHARACTER_LIST = 'CHARACTER_LIST',
  CHARACTER_EDIT = 'CHARACTER_EDIT',
}

// Live API Types
export interface LiveConfig {
  voiceName: string;
}
