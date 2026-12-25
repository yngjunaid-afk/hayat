# WhatsApp OTP with OpenWA-OTP — backend contract

Hayat uses [OpenWA-OTP](https://github.com/UmangSattawan/OpenWA-OTP)
(MIT, self-hosted WhatsApp OTP gateway) for phone verification.

## Security rule (from OpenWA-OTP's own README)

> Never expose `wa_live_...` keys in frontend apps or APKs.

So the app never calls OpenWA-OTP directly. The flow is:

```
App ──► Hayat backend (EXPO_PUBLIC_API_URL) ──► OpenWA-OTP ──► WhatsApp
        /auth/whatsapp-otp/send|verify          x-api-key: wa_live_…
                                                (server-side only)
```

## 1. Self-host OpenWA-OTP

Requires Node.js 20+ and `pnpm`:

```sh
git clone https://github.com/UmangSattawan/OpenWA-OTP.git
cd OpenWA-OTP
pnpm install
cp .env.example .env
pnpm build && pnpm start
```

Open the dashboard, link a sender number in **Auth** (8-digit pairing),
create an app (e.g. slug `hayat`) in **Apps**, and copy its API key once.

Warnings:

- The free **Baileys** provider uses the unofficial WhatsApp Web protocol.
  Use a **dedicated secondary number** — it can get banned. For production,
  switch OpenWA-OTP to `WHATSAPP_PROVIDER=meta` (official Meta Cloud API)
  with `WHATSAPP_PHONE_NUMBER_ID` and `WHATSAPP_ACCESS_TOKEN`.
- On Render, `render.yaml` is included; set `ADMIN_PASSWORD` and attach a
  persistent disk for `auth_info/` and `data/`.

## 2. Backend environment (server only — never `EXPO_PUBLIC_*`)

```sh
OPENWA_OTP_BASE_URL=https://your-openwa-otp.example.com
OPENWA_OTP_APP_SLUG=hayat
OPENWA_OTP_API_KEY=wa_live_...   # secret, server only
```

## 3. Backend endpoints the app calls

`POST /auth/whatsapp-otp/send` — body `{ "phone": "919876543210" }`
(digits only, country code included). Backend forwards to:

```
POST {OPENWA_OTP_BASE_URL}/api/v1/apps/{OPENWA_OTP_APP_SLUG}/send-otp
x-api-key: {OPENWA_OTP_API_KEY}
{ "phone": "919876543210" }
```

`POST /auth/whatsapp-otp/verify` — body `{ "phone": "…", "otp": "482915" }`.
Backend forwards to `…/verify-otp` the same way, and **only on success**
mints a Firebase custom token (Firebase Admin SDK,
`createCustomToken(uid)`, uid derived from the verified phone number) and
returns:

```json
{ "success": true, "firebaseCustomToken": "…" }
```

The app signs in with that token (`signInWithCustomToken`), so the rest of
Hayat's Firebase auth/session code works unchanged. SMS OTP via Firebase
remains in the app as a fallback ("Send OTP by SMS instead").

Backend must also rate-limit send/verify per phone + IP; OpenWA-OTP rate
limits and timing-safe-compares OTPs, but the public proxy endpoints are
ours to protect.
