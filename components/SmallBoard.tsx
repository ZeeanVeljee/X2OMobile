import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Player, CellValue, SmallBoardWinner, Theme } from '../types';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

interface SmallBoardProps {
    board: CellValue[];
    winner: SmallBoardWinner;
    isActive: boolean;
    onCellPress: (index: number) => void;
    isHumanTurn: boolean;
    theme: Theme;
}

const Cell = ({ value, onPress, disabled, theme }: { value: CellValue, onPress: () => void, disabled: boolean, theme: Theme }) => {
    const isClassic = theme.id === 'classic';

    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            style={({ pressed }) => [
                styles.cell,
                pressed && styles.cellPressed
            ]}
        >
            <View style={styles.cellContent}>
                {value === 'X' && (
                    <Text style={[
                        styles.cellText,
                        {
                            color: theme.player1Color,
                            textShadowColor: theme.player1Color,
                            textShadowRadius: isClassic ? 15 : 0, // Glow only for Classic
                            textShadowOffset: { width: 0, height: 0 }
                        }
                    ]}>
                        {theme.player1Symbol}
                    </Text>
                )}
                {value === 'O' && (
                    <Text style={[
                        styles.cellText,
                        {
                            color: theme.player2Color,
                            textShadowColor: theme.player2Color,
                            textShadowRadius: isClassic ? 15 : 0, // Glow only for Classic
                            textShadowOffset: { width: 0, height: 0 }
                        }
                    ]}>
                        {theme.player2Symbol}
                    </Text>
                )}
            </View>
        </Pressable>
    );
};

export const SmallBoard: React.FC<SmallBoardProps> = ({ board, winner, isActive, onCellPress, isHumanTurn, theme }) => {
    return (
        <View style={[
            styles.container,
            isActive ? { borderColor: theme.player1Color, opacity: 1, transform: [{ scale: 1.02 }] } : styles.inactiveContainer
        ]}>
            <View style={styles.grid}>
                {board.map((cell, index) => (
                    <Cell
                        key={index}
                        value={cell}
                        onPress={() => onCellPress(index)}
                        disabled={!isActive || cell !== null || !isHumanTurn || winner !== null}
                        theme={theme}
                    />
                ))}
            </View>
            {winner && (
                <View style={styles.winnerOverlay}>
                    <BlurView intensity={20} style={StyleSheet.absoluteFill} tint="dark" />
                    {winner !== 'Draw' ? (
                        <Text style={[
                            styles.winnerText,
                            { color: winner === 'X' ? theme.player1Color : theme.player2Color }
                        ]}>
                            {winner === 'X' ? theme.player1Symbol : theme.player2Symbol}
                        </Text>
                    ) : (
                        <Text style={[styles.winnerText, styles.drawText]}>-</Text>
                    )}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '32%',
        aspectRatio: 1,
        margin: '0.5%',
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 8,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    // activeContainer removed, handled inline for dynamic color
    inactiveContainer: {
        borderColor: 'transparent',
        opacity: 0.5,
        transform: [{ scale: 1 }],
    },
    grid: {
        flex: 1,
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    cell: {
        width: '33.33%',
        height: '33.33%',
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cellPressed: {
        backgroundColor: 'rgba(255,255,255,0.1)',
    },
    cellContent: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cellText: {
        fontSize: 20,
        fontWeight: 'bold',
        textShadowRadius: 5,
    },
    // xText and oText removed, handled inline
    drawText: {
        color: '#cccccc',
    },
    winnerOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    winnerText: {
        fontSize: 60,
        fontWeight: '900',
        opacity: 0.8,
    },
});
