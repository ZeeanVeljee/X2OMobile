import { GameState, Player, Difficulty } from '../types';
import { applyMove, getValidMoves, isTerminal, getResult } from '../utils/gameLogic';

const EXPLORATION_PARAM = Math.sqrt(2);

// Simple deep clone for game state
function cloneState(state: GameState): GameState {
    return {
        ...state,
        boardState: state.boardState.map(row => [...row]),
        smallBoardWinners: [...state.smallBoardWinners],
    };
}

class MCTSNode {
    state: GameState;
    parent: MCTSNode | null;
    move: { boardIndex: number, cellIndex: number } | null;
    children: MCTSNode[];
    wins: number;
    visits: number;
    unexploredMoves: { boardIndex: number, cellIndex: number }[];
    player: Player;

    constructor(state: GameState, parent: MCTSNode | null = null, move: { boardIndex: number, cellIndex: number } | null = null) {
        this.state = state;
        this.parent = parent;
        this.move = move;
        this.children = [];
        this.wins = 0;
        this.visits = 0;
        this.player = state.currentPlayer;
        this.unexploredMoves = getValidMoves(state);
    }

    isFullyExpanded(): boolean {
        return this.unexploredMoves.length === 0;
    }

    selectBestChild(): MCTSNode {
        let bestScore = -Infinity;
        let bestChild: MCTSNode | null = null;
        for (const child of this.children) {
            const uctScore = (child.wins / child.visits) + EXPLORATION_PARAM * Math.sqrt(Math.log(this.visits) / child.visits);
            if (uctScore > bestScore) {
                bestScore = uctScore;
                bestChild = child;
            }
        }
        return bestChild!;
    }

    expand(): MCTSNode {
        const move = this.unexploredMoves.pop()!;
        const nextState = applyMove(this.state, move, this.state.currentPlayer);
        const childNode = new MCTSNode(nextState, this, move);
        this.children.push(childNode);
        return childNode;
    }
}

function select(node: MCTSNode): MCTSNode {
    while (!isTerminal(node.state)) {
        if (!node.isFullyExpanded()) {
            return node.expand();
        } else {
            node = node.selectBestChild();
        }
    }
    return node;
}

function simulate(state: GameState, aiPlayer: Player): number {
    let currentState = cloneState(state);
    let currentPlayer = state.currentPlayer;

    while (!isTerminal(currentState)) {
        const validMoves = getValidMoves(currentState);
        if (validMoves.length === 0) {
            // This can happen in rare edge cases where a board is full but not won (draw)
            // and the player is forced into it. The overall game is a draw.
            return 0;
        }
        const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];
        currentState = applyMove(currentState, randomMove, currentPlayer);
        currentPlayer = currentState.currentPlayer;
    }
    return getResult(currentState, aiPlayer);
}

function backpropagate(node: MCTSNode | null, result: number) {
    let tempNode = node;
    while (tempNode !== null) {
        tempNode.visits++;
        // The result is from the perspective of the AI player.
        // If the node's player is NOT the AI player, the win is a loss for them.
        if (tempNode.player !== 'O') {
            tempNode.wins += result;
        } else {
            tempNode.wins -= result;
        }
        tempNode = tempNode.parent;
    }
}

const getIterations = (difficulty: Difficulty): number => {
    switch (difficulty) {
        case 'easy': return 500;
        case 'medium': return 2500;
        case 'hard': return 10000;
    }
};

export const findBestMove = async (
    gameState: GameState,
    difficulty: Difficulty
): Promise<{ boardIndex: number, cellIndex: number } | null> => {
    return new Promise((resolve) => {
        // Use timeout to allow UI to update to "AI is thinking..."
        setTimeout(() => {
            const root = new MCTSNode(cloneState(gameState));
            const iterations = getIterations(difficulty);
            const aiPlayer = gameState.currentPlayer;

            for (let i = 0; i < iterations; i++) {
                const leaf = select(root);
                const result = simulate(leaf.state, aiPlayer);
                backpropagate(leaf, result);
            }

            let bestChild: MCTSNode | null = null;
            let maxVisits = -1;

            for (const child of root.children) {
                if (child.visits > maxVisits) {
                    maxVisits = child.visits;
                    bestChild = child;
                }
            }

            resolve(bestChild ? bestChild.move : getValidMoves(gameState)[0] || null);
        }, 50);
    });
};
