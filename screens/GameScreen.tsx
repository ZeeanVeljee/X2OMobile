import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, ScrollView, Image, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { GameState, Difficulty, Player, Theme } from '../types';
import { createInitialState, applyMove, isTerminal, getResult } from '../utils/gameLogic';
import { findBestMove } from '../ai/mcts';
import { Board } from '../components/Board';
import { THEMES } from '../constants';

interface GameScreenProps {
    onQuit: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({ onQuit }) => {
    // Setup State
    const [isSetup, setIsSetup] = useState(true);
    const [selectedTheme, setSelectedTheme] = useState<Theme>(THEMES[0]);
    const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('easy');
    const [playerSymbol, setPlayerSymbol] = useState<Player>('X'); // 'X' means Player 1, 'O' means Player 2
    const [activePicker, setActivePicker] = useState<'player1' | 'player2' | null>(null);

    // Game State
    const [gameState, setGameState] = useState<GameState>(createInitialState());
    const [isAiThinking, setIsAiThinking] = useState(false);
    const [gameResult, setGameResult] = useState<string | null>(null);

    // Start Game Handler
    const startGame = () => {
        setIsSetup(false);
        const initialState = createInitialState();
        setGameState(initialState);

        // If player chose 'O', AI ('X') moves first
        if (playerSymbol === 'O') {
            setIsAiThinking(true);
            setTimeout(async () => {
                const aiMove = await findBestMove(initialState, selectedDifficulty);
                if (aiMove) {
                    const aiState = applyMove(initialState, aiMove, 'X');
                    setGameState(aiState);
                }
                setIsAiThinking(false);
            }, 500);
        }
    };

    const handleCellPress = useCallback(async (boardIndex: number, cellIndex: number) => {
        if (isAiThinking || gameState.gameWinner) return;

        // Human Move
        const nextState = applyMove(gameState, { boardIndex, cellIndex }, playerSymbol);
        setGameState(nextState);

        if (isTerminal(nextState)) {
            handleGameOver(nextState);
            return;
        }

        // AI Move
        setIsAiThinking(true);
        setTimeout(async () => {
            // AI plays as the opposite of playerSymbol
            const aiSymbol = playerSymbol === 'X' ? 'O' : 'X';
            const aiMove = await findBestMove(nextState, selectedDifficulty);
            if (aiMove) {
                const aiState = applyMove(nextState, aiMove, aiSymbol);
                setGameState(aiState);
                if (isTerminal(aiState)) {
                    handleGameOver(aiState);
                }
            }
            setIsAiThinking(false);
        }, 100);
    }, [gameState, selectedDifficulty, isAiThinking, playerSymbol]);

    const handleGameOver = (finalState: GameState) => {
        if (finalState.gameWinner === playerSymbol) setGameResult('You Won!');
        else if (finalState.gameWinner === 'Draw') setGameResult('Draw!');
        else setGameResult('AI Won!');
    };

    const resetGame = () => {
        setIsSetup(true); // Go back to setup on reset
        setGameResult(null);
        setIsAiThinking(false);
    };

    const handleQuit = () => {
        // In a real app with navigation, this would go back.
        // For this single-screen flow, we'll reload the app or just reset state to "null" via a prop callback if we had one.
        // Since we don't have navigation prop passed here easily without refactoring App.tsx, 
        // we will just use an Alert to simulate "Quitting" or restart.
        // Actually, let's reload the app to go back to Home (since App.tsx renders based on state).
        // We need a way to tell App.tsx to clear the game mode.
        // For now, let's just reset the game as a "Restart".
        // To properly "Quit", we need to pass a callback from App.tsx.
        // I'll update App.tsx to pass a `onQuit` prop.
        resetGame();
    };

    if (isSetup) {
        return (
            <LinearGradient colors={['#1a1a1a', '#2c3e50', '#000000']} style={styles.container}>
                <StatusBar style="light" />
                <SafeAreaView style={[styles.safeArea, { paddingTop: 0 }]}>
                    <View style={styles.setupHeader}>
                        <TouchableOpacity style={styles.backArrow} onPress={onQuit}>
                            <Text style={styles.backArrowText}>←</Text>
                        </TouchableOpacity>
                        <Text style={styles.setupTitle}>NEW GAME</Text>
                        <View style={{ width: 40 }} />
                    </View>

                    <ScrollView style={styles.setupScroll} contentContainerStyle={styles.setupScrollContent}>

                        {/* THEME SELECTION */}
                        <Text style={styles.sectionHeader}>THEME</Text>
                        <View style={styles.cardsContainer}>
                            {THEMES.map(theme => (
                                <TouchableOpacity
                                    key={theme.id}
                                    style={[
                                        styles.themeCardNew,
                                        selectedTheme.id === theme.id && styles.themeCardSelected,
                                        selectedTheme.id === theme.id && { borderColor: theme.accentColor || theme.player1Color }
                                    ]}
                                    onPress={() => {
                                        setSelectedTheme(theme);
                                        // Reset symbols to defaults when switching themes
                                        // In a real app we might want to persist choices per theme
                                    }}
                                >
                                    <BlurView intensity={20} tint="light" style={StyleSheet.absoluteFill} />
                                    <Text style={styles.cardEmoji}>{theme.player1Symbol}</Text>
                                    <Text style={[styles.cardTitle, selectedTheme.id === theme.id && { color: theme.accentColor || theme.player1Color }]}>{theme.name}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* SYMBOL SELECTION OR PREVIEW */}
                        {selectedTheme.availableSymbols ? (
                            <View style={styles.symbolSection}>
                                <Text style={styles.sectionHeader}>CHOOSE YOUR FIGHTER</Text>

                                {activePicker ? (
                                    <BlurView intensity={20} tint="dark" style={styles.pickerContainer}>
                                        <View style={styles.pickerHeader}>
                                            <Text style={styles.subHeader}>Select {activePicker === 'player1' ? 'Player 1' : 'Player 2'}</Text>
                                            <TouchableOpacity onPress={() => setActivePicker(null)}>
                                                <Text style={styles.closeText}>Done</Text>
                                            </TouchableOpacity>
                                        </View>
                                        <ScrollView style={styles.verticalSymbolScroll} contentContainerStyle={styles.symbolGrid}>
                                            {selectedTheme.availableSymbols.map(symbol => {
                                                const isSelected = activePicker === 'player1' ? selectedTheme.player1Symbol === symbol : selectedTheme.player2Symbol === symbol;
                                                const isTaken = activePicker === 'player1' ? selectedTheme.player2Symbol === symbol : selectedTheme.player1Symbol === symbol;

                                                return (
                                                    <TouchableOpacity
                                                        key={symbol}
                                                        style={[
                                                            styles.symbolOptionGrid,
                                                            isSelected && { backgroundColor: activePicker === 'player1' ? selectedTheme.player1Color : selectedTheme.player2Color, borderColor: activePicker === 'player1' ? selectedTheme.player1Color : selectedTheme.player2Color },
                                                            isTaken && { opacity: 0.3 }
                                                        ]}
                                                        onPress={() => {
                                                            if (activePicker === 'player1') {
                                                                setSelectedTheme(prev => ({ ...prev, player1Symbol: symbol }));
                                                            } else {
                                                                setSelectedTheme(prev => ({ ...prev, player2Symbol: symbol }));
                                                            }
                                                            setActivePicker(null);
                                                        }}
                                                        disabled={isTaken}
                                                    >
                                                        <Text style={styles.symbolText}>{symbol}</Text>
                                                    </TouchableOpacity>
                                                );
                                            })}
                                        </ScrollView>
                                    </BlurView>
                                ) : (
                                    <View>
                                        <BlurView intensity={20} tint="dark" style={styles.previewContainer}>
                                            <TouchableOpacity onPress={() => setActivePicker('player1')}>
                                                <Text style={[styles.previewSymbol, { color: selectedTheme.player1Color, textShadowColor: selectedTheme.player1Color }]}>
                                                    {selectedTheme.player1Symbol}
                                                </Text>
                                            </TouchableOpacity>
                                            <Text style={styles.previewVs}>VS</Text>
                                            <TouchableOpacity onPress={() => setActivePicker('player2')}>
                                                <Text style={[styles.previewSymbol, { color: selectedTheme.player2Color, textShadowColor: selectedTheme.player2Color }]}>
                                                    {selectedTheme.player2Symbol}
                                                </Text>
                                            </TouchableOpacity>
                                        </BlurView>
                                        <Text style={styles.hintText}>Tap a character to change</Text>
                                    </View>
                                )}
                            </View>
                        ) : (
                            <View style={styles.symbolSection}>
                                <Text style={styles.sectionHeader}>PREVIEW</Text>
                                <BlurView intensity={20} tint="dark" style={styles.previewContainer}>
                                    <Text style={[styles.previewSymbol, { color: selectedTheme.player1Color, textShadowColor: selectedTheme.player1Color }]}>
                                        {selectedTheme.player1Symbol}
                                    </Text>
                                    <Text style={styles.previewVs}>VS</Text>
                                    <Text style={[styles.previewSymbol, { color: selectedTheme.player2Color, textShadowColor: selectedTheme.player2Color }]}>
                                        {selectedTheme.player2Symbol}
                                    </Text>
                                </BlurView>
                            </View>
                        )}
                        {/* DIFFICULTY */}
                        <Text style={styles.sectionHeader}>DIFFICULTY</Text>
                        <View style={styles.pillContainer}>
                            {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
                                <TouchableOpacity
                                    key={d}
                                    style={[
                                        styles.pillButton,
                                        selectedDifficulty === d && { backgroundColor: selectedTheme.accentColor || selectedTheme.player1Color }
                                    ]}
                                    onPress={() => setSelectedDifficulty(d)}
                                >
                                    <Text style={[
                                        styles.pillText,
                                        selectedDifficulty === d ? { color: '#000' } : { color: '#888' }
                                    ]}>{d.toUpperCase()}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* SIDE SELECTION */}
                        <Text style={styles.sectionHeader}>WHO STARTS?</Text>
                        <View style={styles.pillContainer}>
                            <TouchableOpacity
                                style={[
                                    styles.pillButton,
                                    playerSymbol === 'X' && { backgroundColor: selectedTheme.accentColor || selectedTheme.player1Color }
                                ]}
                                onPress={() => setPlayerSymbol('X')}
                            >
                                <Text style={[
                                    styles.pillText,
                                    playerSymbol === 'X' ? { color: '#000' } : { color: '#888' }
                                ]}>Me ({selectedTheme.player1Symbol})</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.pillButton,
                                    playerSymbol === 'O' && { backgroundColor: selectedTheme.accentColor || selectedTheme.player1Color }
                                ]}
                                onPress={() => setPlayerSymbol('O')}
                            >
                                <Text style={[
                                    styles.pillText,
                                    playerSymbol === 'O' ? { color: '#000' } : { color: '#888' }
                                ]}>AI ({selectedTheme.player2Symbol})</Text>
                            </TouchableOpacity>
                        </View>


                    </ScrollView>

                    <View style={styles.bottomBar}>
                        <TouchableOpacity
                            style={[styles.startButtonNew, { backgroundColor: selectedTheme.accentColor || selectedTheme.player1Color }]}
                            onPress={startGame}
                        >
                            <Text style={styles.startButtonTextNew}>START GAME</Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            </LinearGradient>
        );
    }

    return (
        <LinearGradient colors={selectedTheme.backgroundColor} style={styles.container}>
            <StatusBar style="light" />
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <Text style={[styles.title, { color: selectedTheme.textColor, fontSize: 32 }]}>{selectedTheme.name}</Text>
                </View>

                <View style={styles.boardContainer}>
                    <Board
                        gameState={gameState}
                        onCellPress={handleCellPress}
                        isHumanTurn={!isAiThinking && !gameState.gameWinner}
                        theme={selectedTheme}
                    />
                </View>

                <View style={styles.footer}>
                    {isAiThinking ? (
                        <View style={styles.statusContainer}>
                            <ActivityIndicator color={selectedTheme.accentColor || selectedTheme.player1Color} />
                            <Text style={[styles.statusText, { color: selectedTheme.textColor }]}>AI Thinking...</Text>
                        </View>
                    ) : gameResult ? (
                        <View style={styles.statusContainer}>
                            <Text style={[styles.resultText, { color: selectedTheme.textColor }]}>{gameResult}</Text>
                            <TouchableOpacity style={[styles.resetButton, { backgroundColor: selectedTheme.accentColor || selectedTheme.player1Color }]} onPress={resetGame}>
                                <Text style={styles.resetButtonText}>Setup New Game</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.statusContainer}>
                            <Text style={[styles.statusText, { color: selectedTheme.textColor }]}>
                                {gameState.currentPlayer === playerSymbol
                                    ? `Your Turn (${playerSymbol === 'X' ? selectedTheme.player1Symbol : selectedTheme.player2Symbol})`
                                    : `AI Turn (${playerSymbol === 'X' ? selectedTheme.player2Symbol : selectedTheme.player1Symbol})`}
                            </Text>
                            <TouchableOpacity style={styles.quitButton} onPress={() => {
                                Alert.alert("Quit Game", "Are you sure you want to quit to the main menu?", [
                                    { text: "Cancel", style: "cancel" },
                                    { text: "Quit", style: "destructive", onPress: onQuit }
                                ]);
                            }}>
                                <Text style={styles.quitButtonText}>Quit</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </SafeAreaView>
        </LinearGradient>
    );
};

const { width } = Dimensions.get('window');
const CARD_SPACING = 10;
const CONTAINER_PADDING = 20;
// 3 cards + 2 spaces between them + padding on sides
const CARD_WIDTH = (width - (CONTAINER_PADDING * 2) - (CARD_SPACING * 2)) / 3;
const CARD_HEIGHT = CARD_WIDTH * 1.3; // Maintain aspect ratio

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 20,
    },
    header: {
        alignItems: 'center',
        width: '100%',
    },
    title: {
        fontSize: 48,
        fontWeight: '900',
        letterSpacing: 5,
        marginBottom: 20,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowRadius: 10,
    },
    boardContainer: {
        width: '95%',
        maxWidth: 400,
        aspectRatio: 1,
    },
    footer: {
        height: 120,
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
    },
    statusContainer: {
        alignItems: 'center',
    },
    statusText: {
        fontSize: 18,
        fontWeight: '500',
        marginTop: 10,
        marginBottom: 10,
    },
    resultText: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 40, // More spacing
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowRadius: 10,
    },
    resetButton: {
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    resetButtonText: {
        color: '#000',
        fontSize: 18,
        fontWeight: 'bold',
    },
    quitButton: {
        marginTop: 10,
        paddingVertical: 8,
        paddingHorizontal: 20,
    },
    quitButtonText: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 14,
    },
    // New Setup Styles
    setupHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        paddingHorizontal: 20,
        marginBottom: 20,
        marginTop: 0, // Reduced from 10
    },
    setupTitle: {
        fontSize: 24,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: 2,
    },
    backArrow: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.1)',
    },
    backArrowText: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: -2, // Visual adjustment
    },
    setupScroll: {
        width: '100%',
        flex: 1,
    },
    setupScrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    sectionHeader: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#666',
        marginBottom: 15,
        marginTop: 25,
        letterSpacing: 1,
    },
    subHeader: {
        fontSize: 12,
        color: '#888',
        marginBottom: 8,
        marginTop: 10,
    },
    cardsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 0, // Handled by parent container
    },
    themeCardNew: {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        // backgroundColor: '#1e1e1e', // Removed for BlurView
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.1)', // Subtle border
        overflow: 'hidden',
    },
    cardEmoji: {
        fontSize: 32, // Smaller emoji for smaller card
        marginBottom: 8,
    },
    cardTitle: {
        fontSize: 12, // Smaller text
        fontWeight: 'bold',
        color: '#888',
    },
    symbolSection: {
        marginTop: 10,
    },
    symbolPickerContainer: {
        // backgroundColor: '#1e1e1e', // Removed for BlurView
        borderRadius: 15,
        padding: 15,
        overflow: 'hidden',
    },
    symbolRow: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    symbolOption: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.1)', // Semi-transparent
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    symbolText: {
        fontSize: 24,
    },
    pillContainer: {
        flexDirection: 'row',
        // backgroundColor: '#1e1e1e', // Removed for BlurView
        borderRadius: 15,
        padding: 5,
        overflow: 'hidden',
    },
    pillButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.15)',
        marginHorizontal: 4,
    },
    pillText: {
        fontWeight: 'bold',
        fontSize: 14,
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        backgroundColor: 'rgba(0,0,0,0.8)', // Keep dark but slightly transparent
        borderTopWidth: 1,
        borderTopColor: '#333',
        flexDirection: 'row',
        alignItems: 'center',
    },
    startButtonNew: {
        flex: 1,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
    },
    startButtonTextNew: {
        fontSize: 18,
        fontWeight: '900',
        color: '#000',
        letterSpacing: 1,
    },
    pickerContainer: {
        borderRadius: 15,
        padding: 15,
        height: 200,
        overflow: 'hidden',
    },
    pickerHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    closeText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    verticalSymbolScroll: {
        flex: 1,
    },
    symbolGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
    },
    symbolOptionGrid: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        margin: 5,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    hintText: {
        textAlign: 'center',
        color: '#666',
        fontSize: 12,
        marginTop: 8,
        fontStyle: 'italic',
    },
    previewContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        // backgroundColor: '#1e1e1e', // Removed for BlurView
        borderRadius: 15,
        padding: 20,
        height: 140, // Match height roughly with picker
        overflow: 'hidden',
    },
    previewSymbol: {
        fontSize: 60,
        fontWeight: 'bold',
        textShadowRadius: 10,
    },
    previewVs: {
        fontSize: 24,
        fontWeight: '900',
        color: '#444',
        marginHorizontal: 30,
        fontStyle: 'italic',
    },
});
