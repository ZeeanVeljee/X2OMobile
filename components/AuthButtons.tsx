import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface AuthButtonProps {
    onPress: () => void;
    provider: 'google' | 'apple';
    disabled?: boolean;
}

export const AuthButton: React.FC<AuthButtonProps> = ({ onPress, provider, disabled }) => {
    const isGoogle = provider === 'google';

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled}
            style={[styles.buttonContainer, disabled && styles.disabled]}
        >
            <LinearGradient
                colors={isGoogle ? ['#ffffff', '#f0f0f0'] : ['#000000', '#1a1a1a']}
                style={styles.gradient}
            >
                <View style={styles.content}>
                    {/* Icons would go here, using text for now */}
                    <Text style={[styles.icon, isGoogle ? styles.googleText : styles.appleText]}>
                        {isGoogle ? 'G' : ''}
                    </Text>
                    <Text style={[styles.text, isGoogle ? styles.googleText : styles.appleText]}>
                        Sign in with {isGoogle ? 'Google' : 'Apple'}
                    </Text>
                </View>
            </LinearGradient>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    buttonContainer: {
        width: '100%',
        height: 50,
        borderRadius: 25,
        marginVertical: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    disabled: {
        opacity: 0.6,
    },
    gradient: {
        flex: 1,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    icon: {
        fontSize: 24,
        marginRight: 10,
        fontWeight: 'bold',
    },
    text: {
        fontSize: 16,
        fontWeight: '600',
    },
    googleText: {
        color: '#000000',
    },
    appleText: {
        color: '#ffffff',
    },
});
