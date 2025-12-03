import React from 'react';

export type Screen = 
  | 'HOME' 
  | 'CHARACTER_MAKER' 
  | 'COLORING' 
  | 'DRAWING' 
  | 'PUZZLE' 
  | 'MEMORY' 
  | 'MATCHING';

export interface Character {
  id: string;
  name: string;
  imageUrl: string;
}

export interface Drawing {
  id: string;
  dataUrl: string;
  date: number;
}

export interface PuzzleData {
  id: string;
  question: string | React.ReactNode;
  options: any[];
  answer: any;
  type: 'pattern' | 'math' | 'association';
}

export interface MemoryCard {
  id: number;
  content: string; // Emoji or image url
  isFlipped: boolean;
  isMatched: boolean;
}

export interface MatchingItem {
  id: string;
  image: string; // Emoji for simplicity in this demo
  name: string;
  pairId: string;
}