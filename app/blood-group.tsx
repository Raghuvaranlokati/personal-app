import { useRouter } from 'expo-router';
import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { db } from '../lib/firebase';

interface BloodGroupRecord {
  id: string;
  date: string;
  bloodType: string;
  createdAt: Date;
}

const BloodGroupScreen: React.FC = () => {
  const router = useRouter();
  const [selectedBloodType, setSelectedBloodType] = useState('');
  const [bloodGroupRecords, setBloodGroupRecords] = useState<BloodGroupRecord[]>([]);

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  // Load blood group records from Firebase
  useEffect(() => {
    loadBloodGroupRecords();
  }, []);

  const loadBloodGroupRecords = async () => {
    try {
      const q = query(
        collection(db, 'bloodGroups'),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const records = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as BloodGroupRecord[];
      setBloodGroupRecords(records);
    } catch (error) {
      console.error('Error loading blood group records:', error);
    }
  };

  const saveBloodGroup = async () => {
    if (selectedBloodType) {
      try {
        const newRecord = {
          date: new Date().toLocaleDateString(),
          bloodType: selectedBloodType,
          createdAt: new Date()
        };

        const docRef = await addDoc(collection(db, 'bloodGroups'), newRecord);
        
        setBloodGroupRecords([{ ...newRecord, id: docRef.id }, ...bloodGroupRecords]);
        setSelectedBloodType('');
        Alert.alert('Success', 'Blood group saved to cloud!');
      } catch (error) {
        console.error('Error saving blood group:', error);
        Alert.alert('Error', 'Failed to save blood group');
      }
    } else {
      Alert.alert('Error', 'Please select a blood type');
    }
  };

  const deleteBloodGroup = async (id: string) => {
    Alert.alert(
      'Delete Record',
      'Are you sure you want to delete this blood group record?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'bloodGroups', id));
              setBloodGroupRecords(bloodGroupRecords.filter(record => record.id !== id));
            } catch (error) {
              console.error('Error deleting record:', error);
              Alert.alert('Error', 'Failed to delete record');
            }
          }
        }
      ]
    );
  };

  // Rest of the component remains the same...
  const getBloodTypeInfo = (bloodType: string) => {
    const info: { [key: string]: { donors: string[], recipients: string[], description: string } } = {
      'A+': {
        donors: ['A+', 'A-', 'O+', 'O-'],
        recipients: ['A+', 'AB+'],
        description: 'Second most common blood type'
      },
      'A-': {
        donors: ['A-', 'O-'],
        recipients: ['A+', 'A-', 'AB+', 'AB-'],
        description: 'Can donate to A and AB blood types'
      },
      'B+': {
        donors: ['B+', 'B-', 'O+', 'O-'],
        recipients: ['B+', 'AB+'],
        description: 'Third most common blood type'
      },
      'B-': {
        donors: ['B-', 'O-'],
        recipients: ['B+', 'B-', 'AB+', 'AB-'],
        description: 'Can donate to B and AB blood types'
      },
      'O+': {
        donors: ['O+', 'O-'],
        recipients: ['O+', 'A+', 'B+', 'AB+'],
        description: 'Most common blood type'
      },
      'O-': {
        donors: ['O-'],
        recipients: ['All blood types'],
        description: 'Universal donor'
      },
      'AB+': {
        donors: ['All blood types'],
        recipients: ['AB+'],
        description: 'Universal recipient'
      },
      'AB-': {
        donors: ['AB-', 'A-', 'B-', 'O-'],
        recipients: ['AB+', 'AB-'],
        description: 'Rarest blood type'
      }
    };
    return info[bloodType] || { donors: [], recipients: [], description: '' };
  };

  const getBloodTypeColor = (bloodType: string) => {
    const colors: { [key: string]: string } = {
      'A+': '#ef4444',
      'A-': '#f97316',
      'B+': '#10b981',
      'B-': '#06b6d4',
      'O+': '#6366f1',
      'O-': '#8b5cf6',
      'AB+': '#ec4899',
      'AB-': '#f59e0b'
    };
    return colors[bloodType] || '#6b7280';
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Blood Group</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.selectionContainer}>
            <Text style={styles.sectionTitle}>Select Your Blood Type</Text>
            <Text style={styles.sectionDescription}>
              Knowing your blood type is important for medical emergencies and donations
            </Text>

            <View style={styles.bloodTypeGrid}>
              {bloodTypes.map((bloodType) => (
                <TouchableOpacity
                  key={bloodType}
                  style={[
                    styles.bloodTypeButton,
                    selectedBloodType === bloodType && styles.bloodTypeButtonActive,
                    { borderColor: getBloodTypeColor(bloodType) }
                  ]}
                  onPress={() => setSelectedBloodType(bloodType)}
                >
                  <Text style={[
                    styles.bloodTypeText,
                    selectedBloodType === bloodType && styles.bloodTypeTextActive
                  ]}>
                    {bloodType}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity 
              style={[styles.saveButton, !selectedBloodType && styles.buttonDisabled]} 
              onPress={saveBloodGroup}
              disabled={!selectedBloodType}
            >
              <Text style={styles.saveButtonText}>Save Blood Group</Text>
            </TouchableOpacity>

            {selectedBloodType && (
              <View style={styles.infoContainer}>
                <Text style={styles.infoTitle}>Blood Type {selectedBloodType} Information</Text>
                
                <View style={styles.infoGrid}>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Can Donate To</Text>
                    <Text style={styles.infoValue}>
                      {getBloodTypeInfo(selectedBloodType).recipients.join(', ')}
                    </Text>
                  </View>
                  
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Can Receive From</Text>
                    <Text style={styles.infoValue}>
                      {getBloodTypeInfo(selectedBloodType).donors.join(', ')}
                    </Text>
                  </View>
                </View>
                
                <Text style={styles.infoDescription}>
                  {getBloodTypeInfo(selectedBloodType).description}
                </Text>
              </View>
            )}
          </View>

          {bloodGroupRecords.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Blood Group History</Text>
              
              <FlatList
                data={bloodGroupRecords}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View style={styles.historyItem}>
                    <View style={styles.historyHeader}>
                      <View style={[styles.bloodTypeBadge, { backgroundColor: getBloodTypeColor(item.bloodType) }]}>
                        <Text style={styles.bloodTypeBadgeText}>{item.bloodType}</Text>
                      </View>
                      <Text style={styles.historyDate}>{item.date}</Text>
                    </View>
                    
                    <View style={styles.compatibilityInfo}>
                      <View style={styles.compatibilityItem}>
                        <Text style={styles.compatibilityLabel}>Donate To</Text>
                        <Text style={styles.compatibilityValue} numberOfLines={1}>
                          {getBloodTypeInfo(item.bloodType).recipients.join(', ')}
                        </Text>
                      </View>
                      
                      <View style={styles.compatibilityItem}>
                        <Text style={styles.compatibilityLabel}>Receive From</Text>
                        <Text style={styles.compatibilityValue} numberOfLines={1}>
                          {getBloodTypeInfo(item.bloodType).donors.join(', ')}
                        </Text>
                      </View>
                    </View>
                    
                    <TouchableOpacity 
                      style={styles.deleteButton}
                      onPress={() => deleteBloodGroup(item.id)}
                    >
                      <Text style={styles.deleteButtonText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                )}
              />
            </>
          )}

          {/* Blood Type Compatibility Chart */}
          <View style={styles.chartContainer}>
            <Text style={styles.sectionTitle}>Blood Type Compatibility</Text>
            <View style={styles.chart}>
              <View style={styles.chartRow}>
                <Text style={styles.chartHeader}>Blood Type</Text>
                <Text style={styles.chartHeader}>Can Donate To</Text>
                <Text style={styles.chartHeader}>Can Receive From</Text>
              </View>
              
              {bloodTypes.map((bloodType) => (
                <View key={bloodType} style={styles.chartRow}>
                  <Text style={[styles.chartCell, styles.bloodTypeCell]}>
                    {bloodType}
                  </Text>
                  <Text style={styles.chartCell} numberOfLines={2}>
                    {getBloodTypeInfo(bloodType).recipients.join(', ')}
                  </Text>
                  <Text style={styles.chartCell} numberOfLines={2}>
                    {getBloodTypeInfo(bloodType).donors.join(', ')}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.bottomSpacing} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

// Styles remain exactly the same as before...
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1a1a1a',
    padding: 16,
    paddingTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#6366f1',
    fontSize: 16,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffffff',
  },
  placeholder: {
    width: 60,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  selectionContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#a3a3a3',
    marginBottom: 20,
    lineHeight: 20,
  },
  bloodTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  bloodTypeButton: {
    width: '22%',
    aspectRatio: 1,
    borderWidth: 2,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  bloodTypeButtonActive: {
    backgroundColor: '#6366f1',
  },
  bloodTypeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#d1d5db',
  },
  bloodTypeTextActive: {
    color: 'white',
  },
  saveButton: {
    backgroundColor: '#6366f1',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: '#374151',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  infoContainer: {
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#262626',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 16,
    textAlign: 'center',
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  infoItem: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    color: '#9ca3af',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '500',
  },
  infoDescription: {
    fontSize: 14,
    color: '#d1d5db',
    lineHeight: 20,
    textAlign: 'center',
  },
  historyItem: {
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#262626',
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bloodTypeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  bloodTypeBadgeText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  historyDate: {
    fontSize: 14,
    color: '#a3a3a3',
  },
  compatibilityInfo: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  compatibilityItem: {
    flex: 1,
  },
  compatibilityLabel: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 4,
  },
  compatibilityValue: {
    fontSize: 12,
    color: '#d1d5db',
  },
  deleteButton: {
    backgroundColor: '#dc2626',
    padding: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  chartContainer: {
    marginTop: 24,
  },
  chart: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#262626',
    overflow: 'hidden',
  },
  chartRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
  },
  chartHeader: {
    flex: 1,
    padding: 12,
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
    backgroundColor: '#262626',
  },
  chartCell: {
    flex: 1,
    padding: 12,
    fontSize: 11,
    color: '#d1d5db',
    borderRightWidth: 1,
    borderRightColor: '#262626',
  },
  bloodTypeCell: {
    fontWeight: '600',
    color: '#ffffff',
  },
  bottomSpacing: {
    height: 20,
  },
});

export default BloodGroupScreen;