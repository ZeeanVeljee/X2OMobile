import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthButton } from '../components/AuthButtons';
import { auth } from '../config/firebase';
import { signInWithCredential, GoogleAuthProvider, OAuthProvider } from 'firebase/auth';

interface HomeScreenProps {
    onStartGame: (mode: 'ai' | 'pvp') => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onStartGame }) => {

    const handleGoogleSignIn = async () => {
        // Placeholder for actual Google Sign In logic
        // In a real app, you'd use expo-auth-session to get an ID token
        // and then create a credential.
        console.log("Google Sign In Pressed");
        alert("Please configure Firebase and Google Sign-In in config/firebase.ts");
    };

    const handleAppleSignIn = async () => {
        console.log("Apple Sign In Pressed");
        alert("Please configure Firebase and Apple Sign-In in config/firebase.ts");
    };

    const handleGuestPlay = () => {
        onStartGame('ai');
    };

    return (
        <LinearGradient colors={['#1a1a1a', '#2c3e50', '#000000']} style={styles.container}>
            <StatusBar style="light" />
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <Text style={styles.title}>X2O</Text>
                    <Text style={styles.subtitle}>Ultimate Tic Tac Toe</Text>
                </View>

                <View style={styles.content}>
                    <View style={styles.authSection}>
                        <AuthButton provider="google" onPress={handleGoogleSignIn} />
                        <AuthButton provider="apple" onPress={handleAppleSignIn} />
                    </View>

                    <View style={styles.divider}>
                        <View style={styles.line} />
                        <Text style={styles.orText}>OR</Text>
                        <View style={styles.line} />
                    </View>

                    <TouchableOpacity style={styles.guestButton} onPress={handleGuestPlay}>
                        <Text style={styles.guestButtonText}>Play as Guest</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingVertical: 40,
        paddingHorizontal: 20,
    },
    header: {
        alignItems: 'center',
    },
    title: {
        fontSize: 72,
        fontWeight: '900',
        color: '#ecf0f1',
        letterSpacing: 5,
        textShadowColor: '#bdc3c7',
        textShadowRadius: 20,
    },
    subtitle: {
        fontSize: 18,
        color: '#cccccc',
        letterSpacing: 2,
        marginTop: 10,
    },
    content: {
        width: '100%',
        maxWidth: 300,
    },
    authSection: {
        width: '100%',
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 30,
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    orText: {
        color: 'rgba(255,255,255,0.5)',
        marginHorizontal: 10,
        fontSize: 14,
    },
    guestButton: {
        width: '100%',
        height: 50,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    guestButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
});
