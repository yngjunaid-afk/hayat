import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { onIdTokenChanged, User } from "firebase/auth";
import { setAudioModeAsync } from "expo-audio";

import { auth } from "./src/services/firebase";
import AuthStack from "./src/navigation/AuthStack";
import MainStack from "./src/navigation/MainStack";
import { PlayerProvider } from "./src/context/PlayerContext";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onIdTokenChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    setAudioModeAsync({
      shouldPlayInBackground: true,
      playsInSilentMode: true,
    }).catch((error) => {
      console.log("Audio mode setup failed:", error);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return null;
  }

  const isEmailPasswordUser =
    user?.providerData?.some(
      (provider) => provider.providerId === "password"
    ) ?? false;

  const isVerified =
    !isEmailPasswordUser || user?.emailVerified === true;

  return (
    <PlayerProvider>
      <NavigationContainer>
        {user && isVerified ? <MainStack /> : <AuthStack />}
      </NavigationContainer>
    </PlayerProvider>
  );
}
