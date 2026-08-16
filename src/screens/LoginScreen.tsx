import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";

import ScreenContainer from "../components/ScreenContainer";
import { COLORS } from "../constants/colors";
import {
  loginUser,
  resetPassword,
} from "../services/authService";

export default function LoginScreen() {
  const navigation = useNavigation<any>();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleLogin = async () => {
    const cleanEmail = email.trim();

    if (!cleanEmail || !password) {
      Alert.alert(
        "Missing details",
        "Enter your email and password."
      );
      return;
    }

    try {
      setLoading(true);
      await loginUser(cleanEmail, password);
    } catch (error: any) {
      if (error?.code === "auth/email-not-verified") {
        navigation.navigate("VerifyEmail", {
          email: cleanEmail,
        });
        return;
      }

      const messages: Record<string, string> = {
        "auth/invalid-credential":
          "Incorrect email or password.",
        "auth/invalid-email":
          "Please enter a valid email address.",
        "auth/user-not-found":
          "No account exists with this email.",
        "auth/too-many-requests":
          "Too many attempts. Try again later.",
        "auth/network-request-failed":
          "Check your internet connection.",
      };

      Alert.alert(
        "Login failed",
        messages[error?.code] ??
          error?.message ??
          "Unable to log in."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      Alert.alert(
        "Enter your email",
        "Enter your email first, then tap Forgot password."
      );
      return;
    }

    try {
      setResetting(true);
      await resetPassword(cleanEmail);

      Alert.alert(
        "Reset email sent",
        "Check your email for the password reset link."
      );
    } catch (error: any) {
      Alert.alert(
        "Reset failed",
        error?.message ?? "Unable to send reset email."
      );
    } finally {
      setResetting(false);
    }
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={
          Platform.OS === "ios" ? "padding" : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
            <Image
              source={require("../../assets/images/hayat-logo.png")}
              style={styles.logo}
              contentFit="contain"
            />

            <Text style={styles.title}>
              Welcome Back
            </Text>

            <Text style={styles.subtitle}>
              Sign in to continue to Hayat.
            </Text>

            <View style={styles.card}>
              <View style={styles.inputWrap}>
                <Ionicons
                  name="mail-outline"
                  size={19}
                  color={COLORS.secondaryText}
                />
                <TextInput
                  placeholder="Email"
                  placeholderTextColor={COLORS.secondaryText}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={email}
                  onChangeText={setEmail}
                  style={styles.input}
                />
              </View>

              <View style={styles.inputWrap}>
                <Ionicons
                  name="lock-closed-outline"
                  size={19}
                  color={COLORS.secondaryText}
                />
                <TextInput
                  placeholder="Password"
                  placeholderTextColor={COLORS.secondaryText}
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                  style={styles.input}
                />
              </View>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.primaryText}>
                    Login
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleForgotPassword}
                disabled={resetting}
                style={styles.forgot}
              >
                <Text style={styles.forgotText}>
                  {resetting
                    ? "Sending..."
                    : "Forgot password?"}
                </Text>
              </TouchableOpacity>

              <View style={styles.divider}>
                <View style={styles.line} />
                <Text style={styles.orText}>or</Text>
                <View style={styles.line} />
              </View>

              <TouchableOpacity
                style={styles.googleButton}
                onPress={() =>
                  Alert.alert(
                    "Google Login",
                    "Google authentication will be enabled after the Android OAuth setup."
                  )
                }
              >
                <Image
                  source={require("../../assets/images/google.png")}
                  style={styles.googleLogo}
                />
                <Text style={styles.googleText}>
                  Continue with Google
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.phoneButton}
                onPress={() =>
                  navigation.navigate("PhoneLogin")
                }
              >
                <Ionicons
                  name="call-outline"
                  size={22}
                  color={COLORS.primary}
                />
                <Text style={styles.phoneText}>
                  Continue with Phone
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => navigation.navigate("Register")}
            >
              <Text style={styles.registerText}>
                Don't have an account? Register
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
  },

  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },

  logo: {
    width: 280,
    height: 120,
    alignSelf: "center",
  },

  title: {
    fontSize: 30,
    fontWeight: "800",
    textAlign: "center",
    color: COLORS.text,
  },

  subtitle: {
    textAlign: "center",
    color: COLORS.secondaryText,
    marginTop: 8,
    marginBottom: 22,
  },

  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 24,
    padding: 18,
  },

  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: 14,
    marginBottom: 14,
  },

  input: {
    flex: 1,
    minHeight: 52,
    color: COLORS.text,
  },

  primaryButton: {
    minHeight: 54,
    borderRadius: 999,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  primaryText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },

  forgot: {
    alignItems: "center",
    paddingVertical: 14,
  },

  forgotText: {
    color: COLORS.primary,
    fontWeight: "700",
  },

  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },

  orText: {
    marginHorizontal: 12,
    color: COLORS.secondaryText,
  },

  googleButton: {
    minHeight: 54,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#fff",
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginBottom: 12,
  },

  googleLogo: {
    width: 22,
    height: 22,
  },

  googleText: {
    color: COLORS.text,
    fontWeight: "700",
  },

  phoneButton: {
    minHeight: 54,
    borderRadius: 999,
    backgroundColor: "#F4E6E0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  phoneText: {
    color: COLORS.primary,
    fontWeight: "700",
  },

  registerText: {
    marginTop: 20,
    textAlign: "center",
    color: COLORS.primary,
    fontWeight: "700",
  },
});
