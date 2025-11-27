export type Player = 'X' | 'O';
export type CellValue = Player | null;
export type BoardState = CellValue[][];
export type SmallBoardWinner = Player | 'Draw' | null;

export type GameMode = 'pvp' | 'pva';
export type Difficulty = 'easy' | 'medium' | 'hard';

export type ThemeId = 'classic' | 'heroes' | 'flags' | 'nature';

export interface Theme {
  id: ThemeId;
  name: string;
  player1Symbol: string; // Default or Selected P1
  player2Symbol: string; // Default or Selected P2
  player1Color: string;
  player2Color: string;
  accentColor?: string; // For UI elements separate from player colors
  backgroundColor: string[]; // Gradient colors
  textColor: string;
  availableSymbols?: string[]; // For custom selection (Heroes/Flags)
}

export interface GameState {
  boardState: BoardState;
  smallBoardWinners: SmallBoardWinner[];
  currentPlayer: Player;
  nextBoardIndex: number | null;
  gameWinner: SmallBoardWinner;
}
