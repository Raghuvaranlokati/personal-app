import { useRouter } from 'expo-router';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { db } from '../lib/firebase';

// Types (same as before)
interface BMIRecord {
  id: string;
  date: string;
  height: number;
  weight: number;
  age: number;
  gender?: string;
  bmi: number;
  category: string;
}

interface BloodGroupRecord {
  id: string;
  date: string;
  bloodType: string;
}

interface JournalNote {
  id: string;
  date: string;
  content: string;
}

const MedicalTracker: React.FC = () => {
  const router = useRouter();
  const [bmiRecords, setBmiRecords] = useState<BMIRecord[]>([]);
  const [bloodGroupRecords, setBloodGroupRecords] = useState<BloodGroupRecord[]>([]);
  const [journalNotes, setJournalNotes] = useState<JournalNote[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [supplements, setSupplements] = useState<any[]>([]);

  // Load data from Firebase
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load latest BMI record
        const bmiQuery = query(
          collection(db, 'bmiRecords'),
          orderBy('createdAt', 'desc'),
          limit(1)
        );
        const bmiSnapshot = await getDocs(bmiQuery);
        if (!bmiSnapshot.empty) {
          const bmiData = bmiSnapshot.docs[0].data() as BMIRecord;
          setBmiRecords([{ ...bmiData, id: bmiSnapshot.docs[0].id }]);
        }

        // Load latest blood group record
        const bloodQuery = query(
          collection(db, 'bloodGroups'),
          orderBy('createdAt', 'desc'),
          limit(1)
        );
        const bloodSnapshot = await getDocs(bloodQuery);
        if (!bloodSnapshot.empty) {
          const bloodData = bloodSnapshot.docs[0].data() as BloodGroupRecord;
          setBloodGroupRecords([{ ...bloodData, id: bloodSnapshot.docs[0].id }]);
        }

        // Load latest journal note
        const journalQuery = query(
          collection(db, 'journalNotes'),
          orderBy('createdAt', 'desc'),
          limit(1)
        );
        const journalSnapshot = await getDocs(journalQuery);
        if (!journalSnapshot.empty) {
          const journalData = journalSnapshot.docs[0].data() as JournalNote;
          setJournalNotes([{ ...journalData, id: journalSnapshot.docs[0].id }]);
        }

      } catch (error) {
        console.error('Error loading data:', error);
      }
    };

    loadData();
  }, []);

  const getBMICategoryStyle = (category: string) => {
    switch (category.toLowerCase()) {
      case 'underweight': return styles.bmiUnderweight;
      case 'normal': return styles.bmiNormal;
      case 'overweight': return styles.bmiOverweight;
      case 'obese': return styles.bmiObese;
      default: return styles.bmiDefault;
    }
  };

  const renderRecentItem = (type: string, data: any[]) => {
    if (data.length === 0) return <Text style={styles.noRecentData}>No recent data</Text>;
    
    const recentItem = data[0]; // Firebase returns latest first
    
    switch (type) {
      case 'bmi':
        return (
          <View style={styles.recentItem}>
            <Text style={styles.recentValue}>{recentItem.bmi}</Text>
            <Text style={[styles.recentLabel, getBMICategoryStyle(recentItem.category)]}>
              {recentItem.category}
            </Text>
          </View>
        );
      case 'blood':
        return (
          <View style={styles.recentItem}>
            <Text style={styles.recentValue}>{recentItem.bloodType}</Text>
            <Text style={styles.recentLabel}>Blood Type</Text>
          </View>
        );
      case 'journal':
        return (
          <View style={styles.recentItem}>
            <Text style={styles.recentValue}>📝</Text>
            <Text style={styles.recentLabel} numberOfLines={1}>{recentItem.content}</Text>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />
      <View style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Health & Fitness Tracker</Text>
            <Text style={styles.headerSubtitle}>Your comprehensive health management system</Text>
          </View>

          {/* Health Sections */}
          <View style={styles.sectionsContainer}>
            <Text style={styles.sectionsTitle}>Health Management</Text>
            
            {/* BMI Calculator */}
            <TouchableOpacity 
              style={styles.sectionCard}
              onPress={() => router.push('/bmi-calculator')}
            >
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: '#6366f1' }]}>
                  <Text style={styles.sectionIconText}>BMI</Text>
                </View>
                <View style={styles.sectionInfo}>
                  <Text style={styles.sectionTitle}>BMI Calculator</Text>
                  <Text style={styles.sectionDescription}>Calculate and track your body mass index</Text>
                </View>
              </View>
              {renderRecentItem('bmi', bmiRecords)}
            </TouchableOpacity>

            {/* Blood Group */}
            <TouchableOpacity 
              style={styles.sectionCard}
              onPress={() => router.push('/blood-group')}
            >
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: '#ef4444' }]}>
                  <Text style={styles.sectionIconText}>BG</Text>
                </View>
                <View style={styles.sectionInfo}>
                  <Text style={styles.sectionTitle}>Blood Group</Text>
                  <Text style={styles.sectionDescription}>Record and manage blood type information</Text>
                </View>
              </View>
              {renderRecentItem('blood', bloodGroupRecords)}
            </TouchableOpacity>

            {/* Journal */}
            <TouchableOpacity 
              style={styles.sectionCard}
              onPress={() => router.push('/notes')}
            >
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: '#10b981' }]}>
                  <Text style={styles.sectionIconText}>JN</Text>
                </View>
                <View style={styles.sectionInfo}>
                  <Text style={styles.sectionTitle}>Daily Journal</Text>
                  <Text style={styles.sectionDescription}>Keep track of daily health notes</Text>
                </View>
              </View>
              {renderRecentItem('journal', journalNotes)}
            </TouchableOpacity>

            {/* Appointments */}
            <TouchableOpacity 
              style={styles.sectionCard}
              onPress={() => router.push('/appointments')}
            >
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: '#8b5cf6' }]}>
                  <Text style={styles.sectionIconText}>DR</Text>
                </View>
                <View style={styles.sectionInfo}>
                  <Text style={styles.sectionTitle}>Appointments</Text>
                  <Text style={styles.sectionDescription}>Manage doctor appointments</Text>
                </View>
              </View>
              <View style={styles.recentItem}>
                <Text style={styles.recentValue}>{appointments.length}</Text>
                <Text style={styles.recentLabel}>Upcoming</Text>
              </View>
            </TouchableOpacity>

            {/* Medicines */}
            <TouchableOpacity 
              style={styles.sectionCard}
              onPress={() => router.push('/medicine')}
            >
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: '#f59e0b' }]}>
                  <Text style={styles.sectionIconText}>MD</Text>
                </View>
                <View style={styles.sectionInfo}>
                  <Text style={styles.sectionTitle}>Medicines</Text>
                  <Text style={styles.sectionDescription}>Set medicine reminders</Text>
                </View>
              </View>
              <View style={styles.recentItem}>
                <Text style={styles.recentValue}>{medicines.length}</Text>
                <Text style={styles.recentLabel}>Active</Text>
              </View>
            </TouchableOpacity>

            {/* Workouts */}
            <TouchableOpacity 
              style={styles.sectionCard}
              onPress={() => router.push('/workouts')}
            >
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: '#06b6d4' }]}>
                  <Text style={styles.sectionIconText}>WO</Text>
                </View>
                <View style={styles.sectionInfo}>
                  <Text style={styles.sectionTitle}>Workouts</Text>
                  <Text style={styles.sectionDescription}>Track your exercise routines</Text>
                </View>
              </View>
              <View style={styles.recentItem}>
                <Text style={styles.recentValue}>{workouts.length}</Text>
                <Text style={styles.recentLabel}>Exercises</Text>
              </View>
            </TouchableOpacity>

            {/* Supplements */}
            <TouchableOpacity 
              style={styles.sectionCard}
              onPress={() => router.push('/supplements')}
            >
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: '#f97316' }]}>
                  <Text style={styles.sectionIconText}>SP</Text>
                </View>
                <View style={styles.sectionInfo}>
                  <Text style={styles.sectionTitle}>Supplements</Text>
                  <Text style={styles.sectionDescription}>Manage supplement intake</Text>
                </View>
              </View>
              <View style={styles.recentItem}>
                <Text style={styles.recentValue}>{supplements.length}</Text>
                <Text style={styles.recentLabel}>Active</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Bottom Spacing */}
          <View style={styles.bottomSpacing} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

// Styles remain the same as before
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    paddingTop: StatusBar.currentHeight || 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#1a1a1a',
    padding: 24,
    paddingTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#a3a3a3',
    textAlign: 'center',
    lineHeight: 20,
  },
  sectionsContainer: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  sectionsTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 16,
  },
  sectionCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#262626',
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sectionIconText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  sectionInfo: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#a3a3a3',
    lineHeight: 18,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#262626',
  },
  recentValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
  },
  recentLabel: {
    fontSize: 14,
    color: '#a3a3a3',
    flex: 1,
    marginLeft: 8,
  },
  noRecentData: {
    fontSize: 14,
    color: '#737373',
    fontStyle: 'italic',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#262626',
  },
  bottomSpacing: {
    height: 20,
  },
  // BMI Category Styles
  bmiUnderweight: {
    color: '#60a5fa',
  },
  bmiNormal: {
    color: '#34d399',
  },
  bmiOverweight: {
    color: '#fbbf24',
  },
  bmiObese: {
    color: '#f87171',
  },
  bmiDefault: {
    color: '#a3a3a3',
  },
});

export default MedicalTracker;