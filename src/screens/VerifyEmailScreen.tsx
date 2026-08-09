import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";

import ScreenContainer from "../components/ScreenContainer";
import { COLORS } from "../constants/colors";
import {
  auth,
  } from "../services/firebase";
import {
  sendVerificationEmail,
} from "../services/authService";

export default function VerifyEmailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const email = route.params?.email ?? auth.currentUser?.email ?? "";

  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const interval = setInterval(async () => {
      const user = auth.currentUser;

      if (!user) return;

      try {
        await user.reload();

        if (user.emailVerified) {
          clearInterval(interval);

          navigation.replace("Login");
        }
      } catch (error) {
        console.log("Verification check failed:", error);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [navigation]);

  const handleCheckVerification = async () => {
    const user = auth.currentUser;

    if (!user) {
      Alert.alert(
        "Session expired",
        "Please register again or return to login."
      );
      navigation.replace("Login");
      return;
    }

    try {
      setChecking(true);

      await user.reload();

      if (user.emailVerified) {
        Alert.alert(
          "Email verified",
          "Your email has been verified successfully!",
          [
            {
              text: "Continue",
              onPress: () => navigation.replace("Login"),
            },
          ]
        );
      } else {
        Alert.alert(
          "Not verified yet",
          "Please open the verification email and tap the verification link."
        );
      }
    } catch (error: any) {
      Alert.alert(
        "Unable to check",
        error?.message ?? "Please try again."
      );
    } finally {
      setChecking(false);
    }
  };

  const handleResend = async () => {
    try {
      setResending(true);

      await sendVerificationEmail();

      Alert.alert(
        "Email sent",
        "A new verification email has been sent. Check your inbox and spam folder."
      );
    } catch (error: any) {
      if (error?.code === "auth/too-many-requests") {
        Alert.alert(
          "Please wait",
          "Too many verification emails were requested. Please try again later."
        );
      } else {
        Alert.alert(
          "Couldn't send email",
          error?.message ?? "Please try again."
        );
      }
    } finally {
      setResending(false);
    }
  };

  const handleBackToLogin = async () => {
    try {
      await auth.signOut();
    } catch (error) {
      console.log("Sign out failed:", error);
    }

    navigation.replace("Login");
  };

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <View style={styles.iconCircle}>
          <Ionicons
            name="mail-open-outline"
            size={52}
            color={COLORS.primary}
          />
        </View>

        <Text style={styles.title}>
          Verify your email
        </Text>

        <Text style={styles.subtitle}>
          We've sent a verification link to:
        </Text>

        <Text style={styles.email}>
          {email || "your email address"}
        </Text>

        <Text style={styles.description}>
          Open the email and tap the verification link.
          Once verified, come back to Hayat.
        </Text>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleCheckVerification}
          disabled={checking}
          activeOpacity={0.85}
        >
          {checking ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons
                name="checkmark-circle-outline"
                size={20}
                color="#FFFFFF"
              />
              <Text style={styles.primaryButtonText}>
                I've verified my email
              </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleResend}
          disabled={resending}
          activeOpacity={0.85}
        >
          {resending ? (
            <ActivityIndicator color={COLORS.primary} />
          ) : (
            <>
              <Ionicons
                name="refresh-outline"
                size={19}
                color={COLORS.primary}
              />
              <Text style={styles.secondaryButtonText}>
                Resend verification email
              </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBackToLogin}
        >
          <Text style={styles.backText}>
            Back to Login
          </Text>
        </TouchableOpacity>

        <Text style={styles.helpText}>
          Didn't receive it? Check your spam or junk folder.
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#FFF0F0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },

  title: {
    fontSize: 30,
    fontWeight: "800",
    color: COLORS.text,
    textAlign: "center",
    marginBottom: 12,
  },

  subtitle: {
    color: COLORS.secondaryText,
    textAlign: "center",
    fontSize: 15,
  },

  email: {
    color: COLORS.text,
    fontWeight: "700",
    textAlign: "center",
    fontSize: 16,
    marginTop: 6,
    marginBottom: 16,
  },

  description: {
    color: COLORS.secondaryText,
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 28,
  },

  primaryButton: {
    width: "100%",
    minHeight: 54,
    borderRadius: 999,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  secondaryButton: {
    width: "100%",
    minHeight: 52,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
  },

  secondaryButtonText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "700",
  },

  backButton: {
    paddingVertical: 16,
  },

  backText: {
    color: COLORS.primary,
    fontWeight: "700",
  },

  helpText: {
    color: COLORS.secondaryText,
    fontSize: 12,
    textAlign: "center",
    marginTop: 8,
  },
});
