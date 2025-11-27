import { GameState, Player, SmallBoardWinner } from '../types';
import { WINNING_COMBINATIONS } from '../constants';

export const createInitialState = (): GameState => ({
    boardState: Array(9).fill(null).map(() => Array(9).fill(null)),
    smallBoardWinners: Array(9).fill(null),
    currentPlayer: 'X',
    nextBoardIndex: null,
    gameWinner: null,
});

export const checkWinner = (board: (Player | SmallBoardWinner)[]): Player | 'Draw' | null => {
    for (const combination of WINNING_COMBINATIONS) {
        const [a, b, c] = combination;
        if (board[a] && board[a] !== 'Draw' && board[a] === board[b] && board[a] === board[c]) {
            return board[a] as Player;
        }
    }
    if (board.every(cell => cell !== null)) {
        return 'Draw';
    }
    return null;
};

export function getValidMoves(state: GameState): { boardIndex: number; cellIndex: number }[] {
    const moves: { boardIndex: number; cellIndex: number }[] = [];
    if (state.gameWinner) return [];

    const potentialBoards = state.nextBoardIndex !== null ? [state.nextBoardIndex] : [...Array(9).keys()];

    let playableBoards = potentialBoards.filter(i => state.smallBoardWinners[i] === null);

    if (playableBoards.length === 0) {
        playableBoards = [...Array(9).keys()].filter(i => state.smallBoardWinners[i] === null);
    }

    for (const boardIndex of playableBoards) {
        for (let cellIndex = 0; cellIndex < 9; cellIndex++) {
            if (state.boardState[boardIndex][cellIndex] === null) {
                moves.push({ boardIndex, cellIndex });
            }
        }
    }

    return moves;
}

export function applyMove(
    state: GameState,
    move: { boardIndex: number; cellIndex: number },
    player: Player
): GameState {
    const { boardIndex, cellIndex } = move;

    const newBoardState = state.boardState.map(b => [...b]);
    const newSmallBoardWinners = [...state.smallBoardWinners];

    newBoardState[boardIndex][cellIndex] = player;

    const smallBoardWinner = checkWinner(newBoardState[boardIndex]);
    if (smallBoardWinner) {
        newSmallBoardWinners[boardIndex] = smallBoardWinner;
    }

    const gameWinner = checkWinner(newSmallBoardWinners);

    let nextBoardIndex: number | null = cellIndex;
    if (newSmallBoardWinners[cellIndex] !== null) {
        nextBoardIndex = null;
    }

    return {
        boardState: newBoardState,
        smallBoardWinners: newSmallBoardWinners,
        currentPlayer: player === 'X' ? 'O' : 'X',
        nextBoardIndex,
        gameWinner,
    };
}

export function isTerminal(state: GameState): boolean {
    return state.gameWinner !== null;
}

export function getResult(state: GameState, player: Player): number {
    if (state.gameWinner === player) return 1;
    if (state.gameWinner && state.gameWinner !== 'Draw') return -1;
    return 0; // Draw or ongoing
}
