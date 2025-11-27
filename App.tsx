import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { GameScreen } from './screens/GameScreen';
import { HomeScreen } from './screens/HomeScreen';
import { auth } from './config/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [gameMode, setGameMode] = useState<'ai' | 'pvp' | null>(null);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const handleStartGame = (mode: 'ai' | 'pvp') => {
    setGameMode(mode);
  };

  if (loading) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f0c29' }}>
          <ActivityIndicator size="large" color="#00ffff" />
        </View>
      </SafeAreaProvider>
    );
  }

  const handleQuit = () => {
    setGameMode(null);
  };

  return (
    <SafeAreaProvider>
      {(user || gameMode) ? <GameScreen onQuit={handleQuit} /> : <HomeScreen onStartGame={handleStartGame} />}
    </SafeAreaProvider>
  );
}
