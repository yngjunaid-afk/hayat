import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";

import ScreenContainer from "../components/ScreenContainer";
import { COLORS } from "../constants/colors";

import {
  registerUser,
  googleLogin,
} from "../services/authService";

export default function RegisterScreen() {
  const navigation = useNavigation<any>();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loadingRegister, setLoadingRegister] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  const handleRegister = async () => {
    const cleanUsername = username.trim();
    const cleanEmail = email.trim();

    if (!cleanUsername || !cleanEmail || !password) {
      Alert.alert(
        "Missing Information",
        "Please fill in all fields."
      );
      return;
    }

    if (cleanUsername.length < 2) {
      Alert.alert(
        "Invalid username",
        "Username must contain at least 2 characters."
      );
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        "Weak Password",
        "Password must be at least 6 characters."
      );
      return;
    }

    try {
      setLoadingRegister(true);

      await registerUser(
        cleanEmail,
        password,
        cleanUsername
      );

      navigation.replace("VerifyEmail", {
        email: cleanEmail,
      });
    } catch (error: any) {
      console.log("Registration error:", error);

      switch (error?.code) {
        case "auth/email-already-in-use":
          Alert.alert(
            "Email Already Used",
            "An account already exists with this email. Try logging in instead."
          );
          break;

        case "auth/invalid-email":
          Alert.alert(
            "Invalid Email",
            "Please enter a valid email address."
          );
          break;

        case "auth/weak-password":
          Alert.alert(
            "Weak Password",
            "Password must be at least 6 characters."
          );
          break;

        case "auth/operation-not-allowed":
          Alert.alert(
            "Email Sign Up Disabled",
            "Email/password authentication is not enabled in Firebase."
          );
          break;

        case "auth/network-request-failed":
          Alert.alert(
            "Network Error",
            "Please check your internet connection and try again."
          );
          break;

        default:
          Alert.alert(
            "Registration Failed",
            error?.message ?? "Something went wrong."
          );
      }
    } finally {
      setLoadingRegister(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      setLoadingGoogle(true);

      await googleLogin();

      Alert.alert(
        "Success",
        "Google account connected successfully!"
      );
    } catch (error: any) {
      console.log("Google signup error:", error);

      let message =
        error?.message ?? "Google sign up failed.";

      if (
        error?.code ===
        "auth/popup-closed-by-user"
      ) {
        message = "Google sign up was cancelled.";
      }

      Alert.alert(
        "Google Sign Up Failed",
        message
      );
    } finally {
      setLoadingGoogle(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <Text style={styles.title}>
          Create Account
        </Text>

        <Text style={styles.subtitle}>
          Join Hayat and start listening.
        </Text>

        <View style={styles.socialContainer}>
          <TouchableOpacity
            style={styles.socialButton}
            onPress={handleGoogleSignup}
            disabled={loadingGoogle}
            activeOpacity={0.85}
          >
            {loadingGoogle ? (
              <ActivityIndicator
                color={COLORS.primary}
              />
            ) : (
              <Image
                source={require("../../assets/images/google.png")}
                style={styles.googleLogo}
                contentFit="contain"
              />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.socialButton}
            onPress={() =>
              navigation.navigate("PhoneLogin")
            }
            activeOpacity={0.85}
          >
            <Ionicons
              name="call"
              size={28}
              color={COLORS.primary}
            />
          </TouchableOpacity>
        </View>

        <TextInput
          placeholder="Username"
          placeholderTextColor={COLORS.secondaryText}
          autoCapitalize="words"
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          editable={!loadingRegister}
        />

        <TextInput
          placeholder="Email"
          placeholderTextColor={COLORS.secondaryText}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          editable={!loadingRegister}
        />

        <View style={styles.passwordContainer}>
          <TextInput
            placeholder="Password"
            placeholderTextColor={COLORS.secondaryText}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            style={styles.passwordInput}
            value={password}
            onChangeText={setPassword}
            editable={!loadingRegister}
          />

          <TouchableOpacity
            onPress={() =>
              setShowPassword(!showPassword)
            }
            disabled={loadingRegister}
          >
            <Ionicons
              name={
                showPassword
                  ? "eye-off"
                  : "eye"
              }
              size={22}
              color="#666"
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleRegister}
          disabled={loadingRegister}
          activeOpacity={0.85}
        >
          {loadingRegister ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              Register
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            navigation.navigate("Login")
          }
          disabled={loadingRegister}
        >
          <Text style={styles.loginText}>
            Already have an account? Login
          </Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },

  title: {
    fontSize: 30,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 8,
    color: COLORS.text,
  },

  subtitle: {
    textAlign: "center",
    color: COLORS.secondaryText,
    marginBottom: 24,
  },

  socialContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
    marginBottom: 25,
  },

  socialButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  googleLogo: {
    width: 35,
    height: 35,
  },

  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 16,
    marginBottom: 15,
    backgroundColor: COLORS.white,
    color: COLORS.text,
  },

  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 16,
    marginBottom: 15,
    backgroundColor: COLORS.white,
  },

  passwordInput: {
    flex: 1,
    paddingVertical: 16,
    color: COLORS.text,
  },

  button: {
    backgroundColor: COLORS.primary,
    minHeight: 54,
    paddingHorizontal: 18,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

  loginText: {
    marginTop: 25,
    textAlign: "center",
    color: COLORS.primary,
    fontWeight: "600",
  },
});
