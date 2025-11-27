import { useRouter } from 'expo-router';
import React from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function HomeScreen() {
  const router = useRouter();

  const handleNavigateToGoals = () => {
    router.push('/medical');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>🎯 Goal Tracker</Text>
          <Text style={styles.subtitle}>
            Track your goals and monitor your progress
          </Text>
        </View>

         <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.goalButton}
            onPress={handleNavigateToGoals}
          >
            <Text style={styles.goalButtonEmoji}>🎯</Text>
            <Text style={styles.goalButtonText}>My Goals</Text>
            <Text style={styles.goalButtonSubtext}>Start tracking your goals</Text>
          </TouchableOpacity>
        </View>

        {/* Illustration/Image */}
        <View style={styles.imageContainer}>
          <Text style={styles.emoji}>💰</Text>
        </View>

        {/* Features List */}
        <View style={styles.features}>
          <View style={styles.featureItem}>
            <Text style={styles.featureEmoji}>🎯</Text>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureText}>Set Goals</Text>
              <Text style={styles.featureSubtext}>Define your financial targets</Text>
            </View>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureEmoji}>💰</Text>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureText}>Track Progress</Text>
              <Text style={styles.featureSubtext}>Monitor your savings journey</Text>
            </View>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureEmoji}>📈</Text>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureText}>Visual Analytics</Text>
              <Text style={styles.featureSubtext}>See your progress with charts</Text>
            </View>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureEmoji}>⚡</Text>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureText}>Fast & Easy</Text>
              <Text style={styles.featureSubtext}>Simple and intuitive interface</Text>
            </View>
          </View>
        </View>

        {/* Main Goal Button */}
       

        {/* Footer Info */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Start achieving your financial goals today!
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 40,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 22,
  },
  imageContainer: {
    alignItems: 'center',
    marginVertical: 30,
  },
  emoji: {
    fontSize: 120,
  },
  features: {
    marginBottom: 40,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  featureEmoji: {
    fontSize: 24,
    marginRight: 16,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureText: {
    fontSize: 16,
    color: '#334155',
    fontWeight: '600',
    marginBottom: 2,
  },
  featureSubtext: {
    fontSize: 14,
    color: '#64748b',
  },
  buttonContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  goalButton: {
    backgroundColor: '#8b5cf6',
    paddingVertical: 24,
    paddingHorizontal: 32,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    width: '100%',
    maxWidth: 300,
  },
  goalButtonEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  goalButtonText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  goalButtonSubtext: {
    color: 'white',
    fontSize: 14,
    opacity: 0.9,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
  },
});