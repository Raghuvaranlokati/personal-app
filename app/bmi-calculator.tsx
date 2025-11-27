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

interface BMIRecord {
  id: string;
  date: string;
  height: number;
  weight: number;
  age: number;
  gender?: string;
  bmi: number;
  category: string;
  createdAt: Date;
}

const BMICalculatorScreen: React.FC = () => {
  const router = useRouter();
  const [bmiInput, setBmiInput] = useState({
    height: '',
    weight: '',
    age: '',
    gender: ''
  });
  const [bmiResult, setBmiResult] = useState<{ value: number; category: string } | null>(null);
  const [bmiRecords, setBmiRecords] = useState<BMIRecord[]>([]);

  // Load BMI records from Firebase
  useEffect(() => {
    loadBMIRecords();
  }, []);

  const loadBMIRecords = async () => {
    try {
      const q = query(
        collection(db, 'bmiRecords'),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const records = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as BMIRecord[];
      setBmiRecords(records);
    } catch (error) {
      console.error('Error loading BMI records:', error);
    }
  };

  const calculateBMI = () => {
    const height = parseFloat(bmiInput.height);
    const weight = parseFloat(bmiInput.weight);
    
    if (height > 0 && weight > 0) {
      const bmiValue = weight / ((height / 100) ** 2);
      let category = '';
      
      if (bmiValue < 18.5) category = 'Underweight';
      else if (bmiValue < 25) category = 'Normal';
      else if (bmiValue < 30) category = 'Overweight';
      else category = 'Obese';
      
      setBmiResult({ value: parseFloat(bmiValue.toFixed(2)), category });
    } else {
      Alert.alert('Error', 'Please enter valid height and weight');
    }
  };

  const saveBMIResult = async () => {
    if (bmiResult) {
      try {
        const newRecord = {
          date: new Date().toLocaleDateString(),
          height: parseFloat(bmiInput.height),
          weight: parseFloat(bmiInput.weight),
          age: parseInt(bmiInput.age) || 0,
          gender: bmiInput.gender,
          bmi: bmiResult.value,
          category: bmiResult.category,
          createdAt: new Date()
        };

        const docRef = await addDoc(collection(db, 'bmiRecords'), newRecord);
        
        setBmiRecords([{ ...newRecord, id: docRef.id }, ...bmiRecords]);
        setBmiResult(null);
        setBmiInput({ height: '', weight: '', age: '', gender: '' });
        Alert.alert('Success', 'BMI record saved to cloud!');
      } catch (error) {
        console.error('Error saving BMI record:', error);
        Alert.alert('Error', 'Failed to save BMI record');
      }
    }
  };

  const deleteBMIRecord = async (id: string) => {
    Alert.alert(
      'Delete Record',
      'Are you sure you want to delete this BMI record?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'bmiRecords', id));
              setBmiRecords(bmiRecords.filter(record => record.id !== id));
            } catch (error) {
              console.error('Error deleting record:', error);
              Alert.alert('Error', 'Failed to delete record');
            }
          }
        }
      ]
    );
  };

  const getBMICategoryStyle = (category: string) => {
    switch (category.toLowerCase()) {
      case 'underweight': return styles.bmiUnderweight;
      case 'normal': return styles.bmiNormal;
      case 'overweight': return styles.bmiOverweight;
      case 'obese': return styles.bmiObese;
      default: return styles.bmiDefault;
    }
  };

  const getBMICategoryDescription = (category: string) => {
    switch (category.toLowerCase()) {
      case 'underweight': return 'You may need to gain weight. Consider consulting a nutritionist.';
      case 'normal': return 'Great! Maintain your healthy weight with balanced diet and exercise.';
      case 'overweight': return 'Consider lifestyle changes like diet and exercise to reach healthy weight.';
      case 'obese': return 'Consult with a healthcare provider for weight management strategies.';
      default: return '';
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
          <Text style={styles.headerTitle}>BMI Calculator</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.calculatorContainer}>
            <Text style={styles.sectionTitle}>Calculate Your BMI</Text>
            
            <View style={styles.inputRow}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Height (cm)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter height"
                  placeholderTextColor="#737373"
                  value={bmiInput.height}
                  onChangeText={(text) => setBmiInput({...bmiInput, height: text})}
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Weight (kg)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter weight"
                  placeholderTextColor="#737373"
                  value={bmiInput.weight}
                  onChangeText={(text) => setBmiInput({...bmiInput, weight: text})}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Age</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter age"
                  placeholderTextColor="#737373"
                  value={bmiInput.age}
                  onChangeText={(text) => setBmiInput({...bmiInput, age: text})}
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Gender</Text>
                <View style={styles.genderButtons}>
                  <TouchableOpacity 
                    style={[styles.genderButton, bmiInput.gender === 'male' && styles.genderButtonActive]}
                    onPress={() => setBmiInput({...bmiInput, gender: 'male'})}
                  >
                    <Text style={[styles.genderButtonText, bmiInput.gender === 'male' && styles.genderButtonTextActive]}>
                      Male
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.genderButton, bmiInput.gender === 'female' && styles.genderButtonActive]}
                    onPress={() => setBmiInput({...bmiInput, gender: 'female'})}
                  >
                    <Text style={[styles.genderButtonText, bmiInput.gender === 'female' && styles.genderButtonTextActive]}>
                      Female
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.calculateButton, (!bmiInput.height || !bmiInput.weight) && styles.buttonDisabled]} 
              onPress={calculateBMI}
              disabled={!bmiInput.height || !bmiInput.weight}
            >
              <Text style={styles.calculateButtonText}>Calculate BMI</Text>
            </TouchableOpacity>

            {bmiResult && (
              <View style={styles.resultContainer}>
                <Text style={styles.resultTitle}>Your BMI Result</Text>
                
                <View style={styles.bmiValueContainer}>
                  <Text style={styles.bmiValue}>{bmiResult.value}</Text>
                  <View style={[styles.bmiCategory, getBMICategoryStyle(bmiResult.category)]}>
                    <Text style={styles.bmiCategoryText}>{bmiResult.category}</Text>
                  </View>
                </View>
                
                <Text style={styles.bmiDescription}>
                  {getBMICategoryDescription(bmiResult.category)}
                </Text>

                <View style={styles.bmiScale}>
                  <View style={styles.scaleItem}>
                    <View style={[styles.scaleBar, styles.underweightBar]} />
                    <Text style={styles.scaleLabel}>Underweight</Text>
                    <Text style={styles.scaleRange}>&lt; 18.5</Text>
                  </View>
                  <View style={styles.scaleItem}>
                    <View style={[styles.scaleBar, styles.normalBar]} />
                    <Text style={styles.scaleLabel}>Normal</Text>
                    <Text style={styles.scaleRange}>18.5 - 24.9</Text>
                  </View>
                  <View style={styles.scaleItem}>
                    <View style={[styles.scaleBar, styles.overweightBar]} />
                    <Text style={styles.scaleLabel}>Overweight</Text>
                    <Text style={styles.scaleRange}>25 - 29.9</Text>
                  </View>
                  <View style={styles.scaleItem}>
                    <View style={[styles.scaleBar, styles.obeseBar]} />
                    <Text style={styles.scaleLabel}>Obese</Text>
                    <Text style={styles.scaleRange}>≥ 30</Text>
                  </View>
                </View>

                {/* SAVE BUTTON - This was missing! */}
                <TouchableOpacity style={styles.saveButton} onPress={saveBMIResult}>
                  <Text style={styles.saveButtonText}>Save Result</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {bmiRecords.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>BMI History</Text>
              
              <FlatList
                data={bmiRecords}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View style={styles.historyItem}>
                    <View style={styles.historyHeader}>
                      <Text style={styles.historyDate}>{item.date}</Text>
                      <View style={[styles.bmiBadge, getBMICategoryStyle(item.category)]}>
                        <Text style={styles.bmiBadgeText}>{item.category}</Text>
                      </View>
                    </View>
                    
                    <View style={styles.historyDetails}>
                      <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Height</Text>
                        <Text style={styles.detailValue}>{item.height} cm</Text>
                      </View>
                      <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Weight</Text>
                        <Text style={styles.detailValue}>{item.weight} kg</Text>
                      </View>
                      <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>BMI</Text>
                        <Text style={styles.detailValue}>{item.bmi}</Text>
                      </View>
                      {item.gender && (
                        <View style={styles.detailItem}>
                          <Text style={styles.detailLabel}>Gender</Text>
                          <Text style={styles.detailValue}>
                            {item.gender === 'male' ? 'Male' : 'Female'}
                          </Text>
                        </View>
                      )}
                    </View>
                    
                    <TouchableOpacity 
                      style={styles.deleteButton}
                      onPress={() => deleteBMIRecord(item.id)}
                    >
                      <Text style={styles.deleteButtonText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                )}
              />
            </>
          )}

          <View style={styles.bottomSpacing} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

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
  calculatorContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 16,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  inputContainer: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#d1d5db',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#262626',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#ffffff',
  },
  genderButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  genderButton: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#262626',
    borderRadius: 8,
    alignItems: 'center',
  },
  genderButtonActive: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  genderButtonText: {
    color: '#737373',
    fontSize: 14,
    fontWeight: '500',
  },
  genderButtonTextActive: {
    color: 'white',
  },
  calculateButton: {
    backgroundColor: '#6366f1',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#374151',
  },
  calculateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  resultContainer: {
    backgroundColor: '#1a1a1a',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#262626',
    marginTop: 20,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 16,
  },
  bmiValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  bmiValue: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  bmiCategory: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  bmiCategoryText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  bmiDescription: {
    fontSize: 14,
    color: '#d1d5db',
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 20,
  },
  bmiScale: {
    gap: 8,
    marginBottom: 20,
  },
  scaleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  scaleBar: {
    width: 20,
    height: 20,
    borderRadius: 4,
  },
  underweightBar: {
    backgroundColor: '#60a5fa',
  },
  normalBar: {
    backgroundColor: '#34d399',
  },
  overweightBar: {
    backgroundColor: '#fbbf24',
  },
  obeseBar: {
    backgroundColor: '#f87171',
  },
  scaleLabel: {
    flex: 1,
    fontSize: 14,
    color: '#d1d5db',
  },
  scaleRange: {
    fontSize: 12,
    color: '#9ca3af',
  },
  saveButton: {
    backgroundColor: '#10b981',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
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
  historyDate: {
    fontSize: 14,
    color: '#a3a3a3',
  },
  bmiBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bmiBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  historyDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  detailItem: {
    minWidth: '45%',
  },
  detailLabel: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '500',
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
  bottomSpacing: {
    height: 20,
  },
  // BMI Category Colors
  bmiUnderweight: {
    backgroundColor: '#60a5fa',
  },
  bmiNormal: {
    backgroundColor: '#34d399',
  },
  bmiOverweight: {
    backgroundColor: '#fbbf24',
  },
  bmiObese: {
    backgroundColor: '#f87171',
  },
  bmiDefault: {
    backgroundColor: '#6b7280',
  },
});

export default BMICalculatorScreen;