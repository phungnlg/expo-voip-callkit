# expo-voip-callkit

Expo + Node POC: small companion caller app with iOS VoIP Push + PushKit + CallKit and Android FCM full-screen incoming call notifications. Built for the "verified partners" companion-app pattern - login, online/offline status, incoming-call alert, accept/decline, chat notifications, deep-link after accept, and call/message history.

## Demonstrates

### iOS
- **VoIP Push (PushKit)** via APNs HTTP/2 with JWT auth (server side)
- **CallKit** `CXProvider` to surface the incoming-call UI even when the device is locked
- **APNs** background + alert payloads
- TestFlight / App Store build pipeline via EAS

### Android
- **Firebase Cloud Messaging** high-priority data message
- **Full-screen incoming call notification** (`Notification.CallStyle` on Android 12+ / fullscreen-intent fallback)
- Locked-screen / killed-state delivery testing
- Play Store build pipeline via EAS

### Cross-platform
- **Deep links** opened after the user accepts the call
- **Call history** + **message history** in local store
- **Online/Offline** presence reported to backend via heartbeats
- Login + JWT auth, accept/decline call API
- React Native + Expo Dev Client (required: CallKit and PushKit are native APIs not in managed Expo Go)

## Stack

- Mobile: Expo Dev Client + React Native + TypeScript + Zustand + Expo Router
- Native plugins: react-native-callkeep, react-native-voip-push-notification, @react-native-firebase/messaging
- Server: Node + Express + apn (APNs HTTP/2 via JWT) + firebase-admin (FCM)

## Layout

- `app/`  Expo client
  - `app/app/index.tsx`  Home / history
  - `app/app/login.tsx`  Login
  - `app/src/services/callService.ts`  CallKit + VoIP push setup
  - `app/src/services/fcmService.ts`  Android FCM handler
  - `app/src/services/api.ts`  backend client
  - `app/src/stores/callStore.ts`  Zustand store
  - `app/src/stores/authStore.ts`
- `server/`  Node API
  - `server/src/index.ts`  Express bootstrap
  - `server/src/push/apns.ts`  APNs HTTP/2 VoIP push
  - `server/src/push/fcm.ts`  FCM high-priority data push
  - `server/src/routes/calls.ts`  initiate / accept / decline
  - `server/src/routes/presence.ts`  online/offline + heartbeat
  - `server/src/routes/devices.ts`  register VoIP token + FCM token

## Real-device testing checklist

- iOS killed-state: VoIP push wakes app, CallKit UI shows incoming call
- iOS locked: same
- iOS DND / Focus: CallKit overrides
- Android killed-state: FCM data → service starts foreground call activity
- Android locked + Doze mode: high-priority data + fullScreenIntent
- Both: accept → app opens secure URL / deep link
- Both: missed call → call history updated

## Keywords

React Native, Expo, Expo Dev Client, TypeScript, iOS, Android, Cross-platform, VoIP, VoIP Push, PushKit, CallKit, APNs, APNs HTTP/2, JWT APNs, Apple Push, FCM, Firebase Cloud Messaging, Full-screen Notification, Lockscreen Call UI, Incoming Call, Accept Decline, Missed Call, Call History, Message History, Online Offline, Presence, Heartbeat, Deep Link, Companion App, Caller App, react-native-callkeep, react-native-voip-push-notification, react-native-firebase, ConnectionService, CXProvider, Notification.CallStyle, fullScreenIntent, Doze, Background Push, Node.js, Express, apn, firebase-admin, Zustand, Expo Router, TestFlight, Play Store, Mobile
