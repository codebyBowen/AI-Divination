import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

// 初始化 i18n
import '../src/i18n';

import { Colors } from '../src/constants/theme';

export default function RootLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: Colors.background,
          },
          headerTintColor: Colors.textPrimary,
          headerTitleStyle: {
            fontWeight: '600',
          },
          headerShadowVisible: false,
          contentStyle: {
            backgroundColor: Colors.background,
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="input"
          options={{
            title: '輸入生辰',
            headerBackTitle: '返回',
          }}
        />
        <Stack.Screen
          name="result"
          options={{
            title: '命盤解讀',
            headerBackTitle: '返回',
          }}
        />
        <Stack.Screen
          name="chat"
          options={{
            title: 'AI追問',
            headerBackTitle: '返回',
          }}
        />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
