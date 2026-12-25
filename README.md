# Hayat — Music App

Expo / React Native music app (`com.hayat.music`).

## Backend URL (required before APK)

Songs/charts come from your own hosted backend. Set its public HTTPS URL as
`EXPO_PUBLIC_API_URL` — the placeholder `https://YOUR-BACKEND.example.com`
in `app.json` / `eas.json` / `.env.example` will not play anything.

Local dev: copy `.env.example` to `.env` and put your backend URL there.
EAS builds: set `EXPO_PUBLIC_API_URL` in Expo → Project → Environment
variables (or edit the `env` value in `eas.json`).

Optional overrides if charts/streaming live on different hosts:
`EXPO_PUBLIC_CHARTS_API_URL`, `EXPO_PUBLIC_STREAMING_API_URL`.

## Run locally

```sh
npm install
npm run typecheck
npx expo start
```

## Build Android APK (EAS)

`eas.json` already has a `preview` profile that builds an installable APK
(`production` builds an app-bundle for Play Store).

From a computer:

```sh
npm install -g eas-cli
eas login
eas build:configure   # first time only, links the EAS project
eas build -p android --profile preview
```

Then download the `.apk` from the build page and install it on an Android
phone (allow "install unknown apps" for your browser/files app).

From iPhone only: open expo.dev in Safari → sign in → project **Hayat**
(slug `hayat`) → connect the GitHub repo → Environment variables → add
`EXPO_PUBLIC_API_URL` → Builds → Create build → Android → profile
`preview` → start, then Download the APK when finished. If GitHub builds
aren't enabled on the account, a computer terminal is needed for the
`eas build` command above.

## WhatsApp OTP (OpenWA-OTP)

Phone login sends OTPs on WhatsApp via self-hosted
[OpenWA-OTP](https://github.com/UmangSattawan/OpenWA-OTP) (MIT), with
Firebase SMS as fallback. The OpenWA-OTP API key stays on the backend —
never in the app/APK. Backend contract and setup:
[docs/openwa-otp-backend.md](docs/openwa-otp-backend.md).
