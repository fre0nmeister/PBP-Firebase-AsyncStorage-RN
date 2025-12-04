# TugasPBP - Firebase & AsyncStorage Implementation

A React Native application built with [Expo](https://expo.dev) that demonstrates the integration of Firebase services with local AsyncStorage for data persistence and management.

## Project Overview

This project is an assignment (Tugas PBP) focusing on:

- **Firebase Integration**: Cloud services for authentication, database, and real-time data synchronization
- **AsyncStorage**: Local data persistence for offline capabilities and caching
- **React Native**: Cross-platform mobile development using Expo

## Prerequisites

Before you begin, ensure you have installed:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase

Create a Firebase project and add your configuration file to the project. Update your Firebase credentials in the appropriate configuration file.

### 3. Start the Development Server

```bash
npx expo start
```

### 4. Run the App

Choose one of the following options to run your app:

- **Android Emulator**: Press `a` in the terminal (requires [Android Studio](https://developer.android.com/studio))
- **iOS Simulator**: Press `i` in the terminal (macOS only, requires [Xcode](https://developer.apple.com/xcode/))
- **Expo Go**: Scan the QR code with the [Expo Go](https://expo.dev/go) mobile app on your physical device

## Project Structure

```
TugasPBP/
├── app/                 # Main app directory (file-based routing)
├── assets/             # Images, fonts, and other assets
├── components/         # Reusable React components
├── screens/            # Screen components
├── services/           # Firebase and AsyncStorage services
├── README.md           # This file
└── package.json        # Project dependencies
```

## Features

- Firebase authentication and database integration
- Local data persistence using AsyncStorage
- Real-time data synchronization
- Offline data access and caching

## Available Scripts

- `npm start` - Start the Expo development server
- `npm run android` - Run on Android emulator
- `npm run ios` - Run on iOS simulator
- `npm run reset-project` - Reset the project to a blank state

## Learn More

- [Expo Documentation](https://docs.expo.dev/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [React Native AsyncStorage](https://react-native-async-storage.github.io/async-storage/)
- [React Native Documentation](https://reactnative.dev/)

## Troubleshooting

If you encounter any issues:

1. Clear the cache: `npm install` and `expo start -c`
2. Check your Firebase configuration
3. Ensure all dependencies are properly installed
4. Review the Expo documentation for platform-specific issues

## Support

For questions or issues, refer to the official documentation or community resources listed above.
