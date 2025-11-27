import { Theme } from './types';

export const WINNING_COMBINATIONS: number[][] = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
];

export const THEMES: Theme[] = [
    {
        id: 'classic',
        name: 'Classic',
        player1Symbol: 'X',
        player2Symbol: 'O',
        player1Color: '#2196F3', // Blue
        player2Color: '#FF3B30', // Red
        accentColor: '#00E676', // Neon Green
        backgroundColor: ['#1a1a1a', '#2c3e50', '#000000'],
        textColor: '#ecf0f1'
    },
    {
        id: 'heroes',
        name: 'Heroes',
        player1Symbol: '🦇',
        player2Symbol: '🦸‍♂️',
        player1Color: '#f1c40f', // Yellow/Gold
        player2Color: '#e74c3c', // Red
        accentColor: '#f1c40f', // Match P1
        backgroundColor: ['#1a1a1a', '#2c3e50', '#000000'], // Match Classic
        textColor: '#ecf0f1',
        availableSymbols: ['🦇', '🦸‍♂️', '🦹‍♀️', '🧙‍♂️', '🧛‍♂️', '🤖', '👽', '👻', '🤠', '👮‍♂️', '🕵️‍♂️', '🧟']
    },
    {
        id: 'flags',
        name: 'Countries',
        player1Symbol: '🇺🇸',
        player2Symbol: '🇬🇧',
        player1Color: '#3498db', // Blue
        player2Color: '#e74c3c', // Red
        accentColor: '#3498db', // Match P1
        backgroundColor: ['#1a1a1a', '#2c3e50', '#000000'], // Match Classic
        textColor: '#ecf0f1',
        availableSymbols: ['🇺🇸', '🇬🇧', '🇨🇦', '🇯🇵', '🇮🇳', '🇨🇳', '🇱🇰', '🇵🇰', '🇧🇩', '🇦🇺', '🇧🇷', '🇫🇷', '🇩🇪', '🇮🇹', '🇪🇸', '🇰🇷']
    }
];
