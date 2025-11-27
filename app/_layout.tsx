import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ 
        headerShown: false, // Hide header for all screens
        contentStyle: {
          backgroundColor: '#0a0a0a', // Dark background for all screens
        }
      }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="medical" />
        <Stack.Screen name="bmi-calculator" />
        <Stack.Screen name="blood-group" />
        <Stack.Screen name="notes" />
        <Stack.Screen name="appointments" />
        <Stack.Screen name="medicine" />
        <Stack.Screen name="workouts" />
        <Stack.Screen name="supplements" />
        <Stack.Screen name="goals" />
        <Stack.Screen name="mapscreen" />
      </Stack>
    </>
  );
}