# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
    npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

## Submitear nueva build AppStore

- Aumentar version app (app.json y package.json)

- Hacer una prebuild para updetear la version en info.plist

```bash
npx expo prebuild --platform ios --clean
```

- Buildear, y luego cambiar nombre de archivo y meterlo en carpeta ./builds

```bash
eas build --platform ios --local
```

- Submitear app

```bash
eas submit
```

(para crear build de development usar flag necesaria):

```bash
eas build --profile development  --platform ios --local
```

## Cambiar icono o alguna cosa de android

```bash
npx expo prebuild --clean --platform android
```

## Crear build android

- Aumentar version app (app.json y package.json)

- Hacer una prebuild para updetear la version en info.plist

```bash
npx expo prebuild --platform android --clean
```

```bash
eas build --profile production --platform android --local
```

Puede que salten muchos errores de java y cosas, pero se van solucionando

(para crear build de development usar flag necesaria):

```bash
eas build --profile development  --platform android --local
```

## Analytics (Mixpanel)

- Set env variable `EXPO_PUBLIC_MIXPANEL_TOKEN` (or `MIXPANEL_TOKEN`) with your project token.
- Events wired:
  - `Onboarding Screen Viewed`, `Onboarding Option Selected`, `Onboarding Continue`, `Onboarding Back`
  - `Onboarding Response Added`, `Onboarding Completed`
  - `Paywall Triggered`, `Paywall Shown`, `Paywall Dismissed`, `Subscription Activated`, `Paywall Show Failed`, `Paywall Error`
- User properties are set from onboarding answers (country, age, platforms, target, goals, experience) and `subscribed` on purchase.
