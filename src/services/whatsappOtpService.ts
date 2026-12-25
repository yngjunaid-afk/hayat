import { signInWithCustomToken } from "firebase/auth";

import { auth } from "./firebase";

/**
 * WhatsApp OTP via OpenWA-OTP (https://github.com/UmangSattawan/OpenWA-OTP).
 *
 * SECURITY: the OpenWA-OTP API key (`wa_live_...`) must NEVER ship in the
 * app/APK — anyone could extract it and send OTPs as us. So the app only
 * talks to our own backend (EXPO_PUBLIC_API_URL), and the backend holds the
 * key and calls OpenWA-OTP server-side. See docs/openwa-otp-backend.md.
 *
 * Backend contract:
 *   POST /auth/whatsapp-otp/send    { phone: "919876543210" }
 *   POST /auth/whatsapp-otp/verify  { phone: "919876543210", otp: "482915" }
 *     -> { success: true, firebaseCustomToken: "..." }
 */

const API_URL =
  process.env.EXPO_PUBLIC_API_URL?.trim() ||
  "https://YOUR-BACKEND.example.com";

function normalizePhone(phoneNumber: string): string {
  // OpenWA-OTP expects digits only, country code included, no "+".
  return phoneNumber.replace(/[^\d]/g, "");
}

function assertBackendConfigured() {
  if (API_URL.includes("YOUR-BACKEND.example.com")) {
    throw new Error(
      "WhatsApp OTP is not configured yet: set EXPO_PUBLIC_API_URL to your hosted backend."
    );
  }
}

async function postJson(path: string, body: unknown) {
  assertBackendConfigured();

  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const json = await res.json().catch(() => null);

  if (!res.ok || json?.success === false) {
    throw new Error(
      json?.error || json?.message || `Request failed (${res.status})`
    );
  }

  return json;
}

export async function sendWhatsAppOtp(
  phoneNumber: string
): Promise<void> {
  await postJson("/auth/whatsapp-otp/send", {
    phone: normalizePhone(phoneNumber),
  });
}

export async function verifyWhatsAppOtp(
  phoneNumber: string,
  otp: string
): Promise<void> {
  const json = await postJson("/auth/whatsapp-otp/verify", {
    phone: normalizePhone(phoneNumber),
    otp: otp.trim(),
  });

  const token = json?.firebaseCustomToken;

  if (!token || typeof token !== "string") {
    throw new Error(
      "Backend verified the OTP but did not return a Firebase custom token."
    );
  }

  await signInWithCustomToken(auth, token);
}
