import { useRouter } from 'expo-router';
import { SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />
      <View style={styles.container}>
        <Text style={styles.title}>My Personal App</Text>
        <Text style={styles.subtitle}>Choose what you need</Text>
        
        <View style={styles.buttonsContainer}>
          <TouchableOpacity 
            style={[styles.button, styles.mapButton]}
            onPress={() => router.push('/mapscreen')}
          >
            <Text style={styles.buttonIcon}>🗺️</Text>
            <Text style={styles.buttonText}>Map</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, styles.healthButton]}
            onPress={() => router.push('/medical')}
          >
            <Text style={styles.buttonIcon}>🏥</Text>
            <Text style={styles.buttonText}>Health</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, styles.financeButton]}
            onPress={() => router.push('/finances')}
          >
            <Text style={styles.buttonIcon}>💰</Text>
            <Text style={styles.buttonText}>Finance</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#a3a3a3',
    marginBottom: 50,
  },
  buttonsContainer: {
    width: '100%',
    gap: 20,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
  },
  mapButton: {
    backgroundColor: '#1a1a1a',
    borderColor: '#262626',
  },
  healthButton: {
    backgroundColor: '#1a1a1a',
    borderColor: '#262626',
  },
  financeButton: {
    backgroundColor: '#1a1a1a',
    borderColor: '#262626',
  },
  buttonIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffffff',
  },
});