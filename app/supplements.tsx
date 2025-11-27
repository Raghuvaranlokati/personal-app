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
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { db } from '../lib/firebase';

interface Supplement {
  id: string;
  name: string;
  purpose: string;
  worksOn: string;
  dosage: string;
  timing: string;
  createdAt: Date;
}

const SupplementsScreen: React.FC = () => {
  const router = useRouter();
  const [supplementForm, setSupplementForm] = useState({
    name: '',
    purpose: '',
    worksOn: '',
    dosage: '',
    timing: '',
  });
  const [supplements, setSupplements] = useState<Supplement[]>([]);

  // Load supplements from Firebase
  useEffect(() => {
    loadSupplements();
  }, []);

  const loadSupplements = async () => {
    try {
      const q = query(
        collection(db, 'supplements'),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const supplementsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Supplement[];
      setSupplements(supplementsData);
    } catch (error) {
      console.error('Error loading supplements:', error);
    }
  };

  const saveSupplement = async () => {
    if (supplementForm.name && supplementForm.purpose) {
      try {
        const newSupplement = {
          name: supplementForm.name,
          purpose: supplementForm.purpose,
          worksOn: supplementForm.worksOn,
          dosage: supplementForm.dosage,
          timing: supplementForm.timing,
          createdAt: new Date()
        };

        const docRef = await addDoc(collection(db, 'supplements'), newSupplement);
        
        setSupplements([{ ...newSupplement, id: docRef.id }, ...supplements]);
        setSupplementForm({
          name: '', purpose: '', worksOn: '', dosage: '', 
          timing: ''
        });
        Alert.alert('Success', 'Supplement saved to cloud!');
      } catch (error) {
        console.error('Error saving supplement:', error);
        Alert.alert('Error', 'Failed to save supplement');
      }
    } else {
      Alert.alert('Error', 'Please fill in supplement name and purpose');
    }
  };

  const deleteSupplement = async (id: string) => {
    Alert.alert(
      'Delete Supplement',
      'Are you sure you want to delete this supplement?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'supplements', id));
              setSupplements(supplements.filter(supp => supp.id !== id));
            } catch (error) {
              console.error('Error deleting supplement:', error);
              Alert.alert('Error', 'Failed to delete supplement');
            }
          }
        }
      ]
    );
  };

  const getTimingDisplay = (timing: string) => {
    switch (timing) {
      case 'morning': return '🌅 Morning';
      case 'pre-workout': return '💪 Pre-Workout';
      case 'post-workout': return '🏋️ Post-Workout';
      case 'night': return '🌙 Night';
      default: return timing;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Supplements</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.formContainer}>
            <Text style={styles.sectionTitle}>Add New Supplement</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Supplement Name"
              placeholderTextColor="#737373"
              value={supplementForm.name}
              onChangeText={(text) => setSupplementForm({...supplementForm, name: text})}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Purpose / Benefit"
              placeholderTextColor="#737373"
              value={supplementForm.purpose}
              onChangeText={(text) => setSupplementForm({...supplementForm, purpose: text})}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Works On (e.g., Muscle, Brain, Immune System)"
              placeholderTextColor="#737373"
              value={supplementForm.worksOn}
              onChangeText={(text) => setSupplementForm({...supplementForm, worksOn: text})}
            />
            
            <View style={styles.formRow}>
              <TextInput
                style={[styles.input, styles.flex2]}
                placeholder="Dosage (e.g., 500mg, 1 capsule)"
                placeholderTextColor="#737373"
                value={supplementForm.dosage}
                onChangeText={(text) => setSupplementForm({...supplementForm, dosage: text})}
              />
              
              <TouchableOpacity 
                style={[styles.input, styles.flex1, styles.pickerButton]}
                onPress={() => {
                  Alert.alert('Timing', 'Select when to take this supplement', [
                    { text: '🌅 Morning', onPress: () => setSupplementForm({...supplementForm, timing: 'morning'}) },
                    { text: '💪 Pre-Workout', onPress: () => setSupplementForm({...supplementForm, timing: 'pre-workout'}) },
                    { text: '🏋️ Post-Workout', onPress: () => setSupplementForm({...supplementForm, timing: 'post-workout'}) },
                    { text: '🌙 Night', onPress: () => setSupplementForm({...supplementForm, timing: 'night'}) },
                    { text: 'Cancel', style: 'cancel' }
                  ]);
                }}
              >
                <Text style={[styles.pickerButtonText, supplementForm.timing ? styles.pickerButtonTextSelected : {}]}>
                  {supplementForm.timing ? getTimingDisplay(supplementForm.timing) : 'Select Timing'}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={[styles.saveButton, (!supplementForm.name || !supplementForm.purpose) && styles.saveButtonDisabled]} 
              onPress={saveSupplement}
              disabled={!supplementForm.name || !supplementForm.purpose}
            >
              <Text style={styles.saveButtonText}>Save Supplement</Text>
            </TouchableOpacity>
          </View>

          {supplements.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>My Supplements</Text>
              
              <FlatList
                data={supplements}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View style={styles.supplementItem}>
                    <View style={styles.supplementHeader}>
                      <Text style={styles.supplementName}>{item.name}</Text>
                      <TouchableOpacity 
                        style={styles.deleteButton}
                        onPress={() => deleteSupplement(item.id)}
                      >
                        <Text style={styles.deleteButtonText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                    
                    <View style={styles.supplementDetails}>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Purpose:</Text>
                        <Text style={styles.detailValue}>{item.purpose}</Text>
                      </View>
                      
                      {item.worksOn && (
                        <View style={styles.detailRow}>
                          <Text style={styles.detailLabel}>Works On:</Text>
                          <Text style={styles.detailValue}>{item.worksOn}</Text>
                        </View>
                      )}
                      
                      {item.dosage && (
                        <View style={styles.detailRow}>
                          <Text style={styles.detailLabel}>Dosage:</Text>
                          <Text style={styles.detailValue}>{item.dosage}</Text>
                        </View>
                      )}
                      
                      {item.timing && (
                        <View style={styles.detailRow}>
                          <Text style={styles.detailLabel}>Timing:</Text>
                          <Text style={styles.detailValue}>{getTimingDisplay(item.timing)}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                )}
              />
            </>
          )}

          {/* Supplement Tips */}
          <View style={styles.tipsContainer}>
            <Text style={styles.tipsTitle}>💡 Supplement Tips</Text>
            <View style={styles.tipItem}>
              <Text style={styles.tipText}>• Always consult with a healthcare professional before starting new supplements</Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={styles.tipText}>• Follow recommended dosages and timing for optimal results</Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={styles.tipText}>• Some supplements work better when taken with food</Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={styles.tipText}>• Stay consistent with your supplement routine</Text>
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
  formContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 16,
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  flex1: {
    flex: 1,
  },
  flex2: {
    flex: 2,
  },
  input: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#262626',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#ffffff',
    marginBottom: 12,
  },
  pickerButton: {
    justifyContent: 'center',
  },
  pickerButtonText: {
    color: '#737373',
    fontSize: 16,
  },
  pickerButtonTextSelected: {
    color: '#ffffff',
  },
  saveButton: {
    backgroundColor: '#6366f1',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonDisabled: {
    backgroundColor: '#374151',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  supplementItem: {
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#262626',
  },
  supplementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  supplementName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    flex: 1,
  },
  supplementDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
  },
  detailLabel: {
    fontSize: 14,
    color: '#9ca3af',
    fontWeight: '500',
    width: 80,
  },
  detailValue: {
    fontSize: 14,
    color: '#d1d5db',
    flex: 1,
  },
  deleteButton: {
    backgroundColor: '#dc2626',
    padding: 8,
    borderRadius: 8,
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  tipsContainer: {
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#262626',
    marginTop: 24,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 12,
  },
  tipItem: {
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#d1d5db',
    lineHeight: 20,
  },
  bottomSpacing: {
    height: 20,
  },
});

export default SupplementsScreen;