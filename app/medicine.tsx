import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, updateDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Platform,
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

interface Medicine {
  id: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  foodTiming: string;
  startDate: string;
  endDate: string;
  alertTime: string;
  reminderEnabled: boolean;
  createdAt: Date;
}

const MedicineScreen: React.FC = () => {
  const router = useRouter();
  const [medicineForm, setMedicineForm] = useState({
    medicineName: '',
    dosage: '',
    frequency: '',
    foodTiming: '',
    startDate: '',
    endDate: '',
    alertTime: ''
  });
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  
  // Date and Time Picker States
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [selectedStartDate, setSelectedStartDate] = useState(new Date());
  const [selectedEndDate, setSelectedEndDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(new Date());

  // Load medicines from Firebase
  useEffect(() => {
    loadMedicines();
  }, []);

  const loadMedicines = async () => {
    try {
      const q = query(
        collection(db, 'medicines'),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const medicinesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Medicine[];
      setMedicines(medicinesData);
    } catch (error) {
      console.error('Error loading medicines:', error);
    }
  };

  // Date and Time Picker Handlers
  const onStartDateChange = (event: any, date?: Date) => {
    if (date) {
      setSelectedStartDate(date);
      const formattedDate = date.toISOString().split('T')[0]; // YYYY-MM-DD format
      setMedicineForm({...medicineForm, startDate: formattedDate});
    }
    if (Platform.OS === 'android') {
      setShowStartDatePicker(false);
    }
  };

  const onEndDateChange = (event: any, date?: Date) => {
    if (date) {
      setSelectedEndDate(date);
      const formattedDate = date.toISOString().split('T')[0]; // YYYY-MM-DD format
      setMedicineForm({...medicineForm, endDate: formattedDate});
    }
    if (Platform.OS === 'android') {
      setShowEndDatePicker(false);
    }
  };

  const onTimeChange = (event: any, time?: Date) => {
    if (time) {
      setSelectedTime(time);
      const formattedTime = time.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      });
      setMedicineForm({...medicineForm, alertTime: formattedTime});
    }
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
  };

  const formatDisplayDate = (dateString: string) => {
    if (!dateString) return 'Select date';
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString();
  };

  const formatDisplayTime = (timeString: string) => {
    if (!timeString) return 'Select time';
    return timeString;
  };

  const saveMedicine = async () => {
    if (medicineForm.medicineName && medicineForm.dosage) {
      try {
        const newMedicine = {
          medicineName: medicineForm.medicineName,
          dosage: medicineForm.dosage,
          frequency: medicineForm.frequency,
          foodTiming: medicineForm.foodTiming,
          startDate: medicineForm.startDate,
          endDate: medicineForm.endDate,
          alertTime: medicineForm.alertTime,
          reminderEnabled: true,
          createdAt: new Date()
        };

        const docRef = await addDoc(collection(db, 'medicines'), newMedicine);
        
        setMedicines([{ ...newMedicine, id: docRef.id }, ...medicines]);
        setMedicineForm({
          medicineName: '', dosage: '', frequency: '', foodTiming: '',
          startDate: '', endDate: '', alertTime: ''
        });
        // Reset picker dates
        setSelectedStartDate(new Date());
        setSelectedEndDate(new Date());
        setSelectedTime(new Date());
        Alert.alert('Success', 'Medicine saved to cloud!');
      } catch (error) {
        console.error('Error saving medicine:', error);
        Alert.alert('Error', 'Failed to save medicine');
      }
    } else {
      Alert.alert('Error', 'Please fill in medicine name and dosage');
    }
  };

  const toggleMedicineReminder = async (id: string) => {
    try {
      const medicine = medicines.find(med => med.id === id);
      if (medicine) {
        const updatedReminder = !medicine.reminderEnabled;
        await updateDoc(doc(db, 'medicines', id), {
          reminderEnabled: updatedReminder
        });
        setMedicines(medicines.map(med => 
          med.id === id ? { ...med, reminderEnabled: updatedReminder } : med
        ));
      }
    } catch (error) {
      console.error('Error updating reminder:', error);
      Alert.alert('Error', 'Failed to update reminder');
    }
  };

  const deleteMedicine = async (id: string) => {
    Alert.alert(
      'Delete Medicine',
      'Are you sure you want to delete this medicine reminder?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'medicines', id));
              setMedicines(medicines.filter(med => med.id !== id));
            } catch (error) {
              console.error('Error deleting medicine:', error);
              Alert.alert('Error', 'Failed to delete medicine');
            }
          }
        }
      ]
    );
  };

  // Frequency options
  const frequencyOptions = [
    'Once daily',
    'Twice daily', 
    'Three times daily',
    'Four times daily',
    'Every 6 hours',
    'Every 8 hours',
    'Every 12 hours',
    'As needed'
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Medicine Reminder</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.formContainer}>
            <Text style={styles.sectionTitle}>Add New Medicine</Text>
            
            <View style={styles.formRow}>
              <TextInput
                style={[styles.input, styles.flex1]}
                placeholder="Medicine Name"
                placeholderTextColor="#737373"
                value={medicineForm.medicineName}
                onChangeText={(text) => setMedicineForm({...medicineForm, medicineName: text})}
              />
              <TextInput
                style={[styles.input, styles.flex1]}
                placeholder="Dosage (e.g., 500mg)"
                placeholderTextColor="#737373"
                value={medicineForm.dosage}
                onChangeText={(text) => setMedicineForm({...medicineForm, dosage: text})}
              />
            </View>
            
            <View style={styles.formRow}>
              <TouchableOpacity 
                style={[styles.input, styles.flex1, styles.pickerButton]}
                onPress={() => {
                  Alert.alert(
                    'Frequency',
                    'Select how often to take medicine',
                    frequencyOptions.map(option => ({
                      text: option,
                      onPress: () => setMedicineForm({...medicineForm, frequency: option})
                    }))
                  );
                }}
              >
                <Text style={[styles.pickerButtonText, medicineForm.frequency ? styles.pickerButtonTextSelected : {}]}>
                  {medicineForm.frequency || 'Frequency'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.input, styles.flex1, styles.pickerButton]}
                onPress={() => {
                  Alert.alert('Food Timing', 'Select when to take medicine', [
                    { text: 'Before Food', onPress: () => setMedicineForm({...medicineForm, foodTiming: 'before'}) },
                    { text: 'After Food', onPress: () => setMedicineForm({...medicineForm, foodTiming: 'after'}) },
                    { text: 'With Food', onPress: () => setMedicineForm({...medicineForm, foodTiming: 'with'}) },
                    { text: 'Cancel', style: 'cancel' }
                  ]);
                }}
              >
                <Text style={[styles.pickerButtonText, medicineForm.foodTiming ? styles.pickerButtonTextSelected : {}]}>
                  {medicineForm.foodTiming === 'before' ? 'Before Food' : 
                   medicineForm.foodTiming === 'after' ? 'After Food' :
                   medicineForm.foodTiming === 'with' ? 'With Food' : 'Food Timing'}
                </Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.formRow}>
              <TouchableOpacity 
                style={[styles.input, styles.flex1, styles.pickerButton]}
                onPress={() => setShowStartDatePicker(true)}
              >
                <Text style={[styles.pickerButtonText, medicineForm.startDate ? styles.pickerButtonTextSelected : {}]}>
                  {medicineForm.startDate ? formatDisplayDate(medicineForm.startDate) : 'Start Date'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.input, styles.flex1, styles.pickerButton]}
                onPress={() => setShowEndDatePicker(true)}
              >
                <Text style={[styles.pickerButtonText, medicineForm.endDate ? styles.pickerButtonTextSelected : {}]}>
                  {medicineForm.endDate ? formatDisplayDate(medicineForm.endDate) : 'End Date'}
                </Text>
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
              style={[styles.input, styles.pickerButton]}
              onPress={() => setShowTimePicker(true)}
            >
              <Text style={[styles.pickerButtonText, medicineForm.alertTime ? styles.pickerButtonTextSelected : {}]}>
                {medicineForm.alertTime ? `Alert Time: ${formatDisplayTime(medicineForm.alertTime)}` : 'Select Alert Time'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.saveButton, (!medicineForm.medicineName || !medicineForm.dosage) && styles.saveButtonDisabled]} 
              onPress={saveMedicine}
              disabled={!medicineForm.medicineName || !medicineForm.dosage}
            >
              <Text style={styles.saveButtonText}>Save Medicine</Text>
            </TouchableOpacity>
          </View>

          {/* Date and Time Pickers */}
          {showStartDatePicker && (
            Platform.OS === 'ios' ? (
              <Modal transparent animationType="slide">
                <View style={styles.modalContainer}>
                  <View style={styles.pickerContainer}>
                    <View style={styles.pickerHeader}>
                      <TouchableOpacity onPress={() => setShowStartDatePicker(false)}>
                        <Text style={styles.pickerCancelText}>Cancel</Text>
                      </TouchableOpacity>
                      <Text style={styles.pickerTitle}>Start Date</Text>
                      <TouchableOpacity onPress={() => setShowStartDatePicker(false)}>
                        <Text style={styles.pickerDoneText}>Done</Text>
                      </TouchableOpacity>
                    </View>
                    <DateTimePicker
                      value={selectedStartDate}
                      mode="date"
                      display="spinner"
                      onChange={onStartDateChange}
                    />
                  </View>
                </View>
              </Modal>
            ) : (
              <DateTimePicker
                value={selectedStartDate}
                mode="date"
                display="default"
                onChange={onStartDateChange}
              />
            )
          )}

          {showEndDatePicker && (
            Platform.OS === 'ios' ? (
              <Modal transparent animationType="slide">
                <View style={styles.modalContainer}>
                  <View style={styles.pickerContainer}>
                    <View style={styles.pickerHeader}>
                      <TouchableOpacity onPress={() => setShowEndDatePicker(false)}>
                        <Text style={styles.pickerCancelText}>Cancel</Text>
                      </TouchableOpacity>
                      <Text style={styles.pickerTitle}>End Date</Text>
                      <TouchableOpacity onPress={() => setShowEndDatePicker(false)}>
                        <Text style={styles.pickerDoneText}>Done</Text>
                      </TouchableOpacity>
                    </View>
                    <DateTimePicker
                      value={selectedEndDate}
                      mode="date"
                      display="spinner"
                      onChange={onEndDateChange}
                    />
                  </View>
                </View>
              </Modal>
            ) : (
              <DateTimePicker
                value={selectedEndDate}
                mode="date"
                display="default"
                onChange={onEndDateChange}
              />
            )
          )}

          {showTimePicker && (
            Platform.OS === 'ios' ? (
              <Modal transparent animationType="slide">
                <View style={styles.modalContainer}>
                  <View style={styles.pickerContainer}>
                    <View style={styles.pickerHeader}>
                      <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                        <Text style={styles.pickerCancelText}>Cancel</Text>
                      </TouchableOpacity>
                      <Text style={styles.pickerTitle}>Alert Time</Text>
                      <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                        <Text style={styles.pickerDoneText}>Done</Text>
                      </TouchableOpacity>
                    </View>
                    <DateTimePicker
                      value={selectedTime}
                      mode="time"
                      display="spinner"
                      onChange={onTimeChange}
                    />
                  </View>
                </View>
              </Modal>
            ) : (
              <DateTimePicker
                value={selectedTime}
                mode="time"
                display="default"
                onChange={onTimeChange}
              />
            )
          )}

          {medicines.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Medicine Reminders</Text>
              
              <FlatList
                data={medicines}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View style={styles.medicineItem}>
                    <View style={styles.medicineHeader}>
                      <Text style={styles.medicineName}>{item.medicineName}</Text>
                      <TouchableOpacity 
                        style={[styles.reminderButton, item.reminderEnabled && styles.reminderButtonActive]}
                        onPress={() => toggleMedicineReminder(item.id)}
                      >
                        <Text style={[styles.reminderButtonText, item.reminderEnabled && styles.reminderButtonTextActive]}>
                          {item.reminderEnabled ? 'ON' : 'OFF'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                    
                    <Text style={styles.medicineDetail}><Text style={styles.label}>Dosage:</Text> {item.dosage}</Text>
                    <Text style={styles.medicineDetail}><Text style={styles.label}>Frequency:</Text> {item.frequency}</Text>
                    <Text style={styles.medicineDetail}><Text style={styles.label}>Timing:</Text> 
                      {item.foodTiming === 'before' ? 'Before Food' : 
                       item.foodTiming === 'after' ? 'After Food' : 
                       item.foodTiming === 'with' ? 'With Food' : 'Not specified'}
                    </Text>
                    <Text style={styles.medicineDetail}><Text style={styles.label}>Duration:</Text> {formatDisplayDate(item.startDate)} to {formatDisplayDate(item.endDate)}</Text>
                    <Text style={styles.medicineDetail}><Text style={styles.label}>Alert:</Text> {item.alertTime}</Text>
                    
                    <TouchableOpacity 
                      style={styles.deleteButton}
                      onPress={() => deleteMedicine(item.id)}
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
  input: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#262626',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#ffffff',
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
  medicineItem: {
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#262626',
  },
  medicineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  medicineName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    flex: 1,
  },
  reminderButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#374151',
    borderWidth: 1,
    borderColor: '#4b5563',
  },
  reminderButtonActive: {
    backgroundColor: '#059669',
    borderColor: '#10b981',
  },
  reminderButtonText: {
    color: '#9ca3af',
    fontSize: 12,
    fontWeight: '600',
  },
  reminderButtonTextActive: {
    color: 'white',
  },
  medicineDetail: {
    fontSize: 14,
    color: '#d1d5db',
    marginBottom: 6,
    lineHeight: 20,
  },
  label: {
    color: '#9ca3af',
    fontWeight: '500',
  },
  deleteButton: {
    backgroundColor: '#dc2626',
    padding: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  bottomSpacing: {
    height: 20,
  },
  // Picker Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  pickerContainer: {
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 20,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
  },
  pickerTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  pickerCancelText: {
    color: '#6366f1',
    fontSize: 16,
    fontWeight: '500',
  },
  pickerDoneText: {
    color: '#6366f1',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MedicineScreen;