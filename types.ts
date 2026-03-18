
export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  WIN = 'WIN',
}

export interface Difficulty {
  label: string;
  maxNumber: number;
  speed: number;
}

export interface Question {
  factorA: number;
  factorB: number;
  answer: number;
}

export interface Enemy {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  value: number;
  isCorrect: boolean;
  type: 'goomba' | 'koopa' | 'coin_box';
  vx: number;
  initialX: number;
  patrolRange: number;
}

export interface Player {
  y: number;
  vy: number;
  vx: number;
  isGrounded: boolean;
  width: number;
  height: number;
  x: number;
  facingRight: boolean;
  jumpsLeft: number;
}

export interface Feedback {
  message: string;
  isPositive: boolean;
}
