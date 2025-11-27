import React from 'react';
import { View, StyleSheet } from 'react-native';
import { GameState, Theme } from '../types';
import { SmallBoard } from './SmallBoard';

interface BoardProps {
    gameState: GameState;
    onCellPress: (boardIndex: number, cellIndex: number) => void;
    isHumanTurn: boolean;
    theme: Theme;
}

export const Board: React.FC<BoardProps> = ({ gameState, onCellPress, isHumanTurn, theme }) => {
    return (
        <View style={styles.container}>
            {gameState.boardState.map((board, boardIndex) => (
                <SmallBoard
                    key={boardIndex}
                    board={board}
                    winner={gameState.smallBoardWinners[boardIndex]}
                    isActive={
                        !gameState.gameWinner &&
                        (gameState.nextBoardIndex === null || gameState.nextBoardIndex === boardIndex)
                    }
                    onCellPress={(cellIndex) => onCellPress(boardIndex, cellIndex)}
                    isHumanTurn={isHumanTurn}
                    theme={theme}
                />
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        aspectRatio: 1,
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignContent: 'center',
        padding: 5,
    },
});
