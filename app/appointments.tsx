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

interface Appointment {
  id: string;
  doctorName: string;
  dateTime: string;
  reason: string;
  hospital: string;
  notes: string;
  reminderEnabled: boolean;
  createdAt: Date;
}

const AppointmentsScreen: React.FC = () => {
  const router = useRouter();
  const [appointmentForm, setAppointmentForm] = useState({
    doctorName: '',
    dateTime: '',
    reason: '',
    hospital: '',
    notes: ''
  });
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(new Date());

  // Load appointments from Firebase
  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const q = query(
        collection(db, 'appointments'),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const appointmentsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Appointment[];
      setAppointments(appointmentsData);
    } catch (error) {
      console.error('Error loading appointments:', error);
    }
  };

  const onDateChange = (event: any, date?: Date) => {
    if (date) {
      setSelectedDate(date);
      // Combine selected date with current time
      const combinedDateTime = new Date(date);
      combinedDateTime.setHours(selectedTime.getHours());
      combinedDateTime.setMinutes(selectedTime.getMinutes());
      
      const formattedDateTime = combinedDateTime.toISOString().slice(0, 16);
      setAppointmentForm({...appointmentForm, dateTime: formattedDateTime});
    }
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
  };

  const onTimeChange = (event: any, time?: Date) => {
    if (time) {
      setSelectedTime(time);
      // Combine selected time with current date
      const combinedDateTime = new Date(selectedDate);
      combinedDateTime.setHours(time.getHours());
      combinedDateTime.setMinutes(time.getMinutes());
      
      const formattedDateTime = combinedDateTime.toISOString().slice(0, 16);
      setAppointmentForm({...appointmentForm, dateTime: formattedDateTime});
    }
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
  };

  const showDatepicker = () => {
    setShowDatePicker(true);
  };

  const showTimepicker = () => {
    setShowTimePicker(true);
  };

  const formatDisplayDateTime = (dateTimeString: string) => {
    if (!dateTimeString) return 'No date and time selected';
    
    const date = new Date(dateTimeString);
    return `${date.toLocaleDateString()} at ${date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    })}`;
  };

  const saveAppointment = async () => {
    if (appointmentForm.doctorName && appointmentForm.dateTime) {
      try {
        const newAppointment = {
          doctorName: appointmentForm.doctorName,
          dateTime: appointmentForm.dateTime,
          reason: appointmentForm.reason,
          hospital: appointmentForm.hospital,
          notes: appointmentForm.notes,
          reminderEnabled: true,
          createdAt: new Date()
        };

        const docRef = await addDoc(collection(db, 'appointments'), newAppointment);
        
        setAppointments([{ ...newAppointment, id: docRef.id }, ...appointments]);
        setAppointmentForm({ doctorName: '', dateTime: '', reason: '', hospital: '', notes: '' });
        setSelectedDate(new Date());
        setSelectedTime(new Date());
        Alert.alert('Success', 'Appointment saved to cloud!');
      } catch (error) {
        console.error('Error saving appointment:', error);
        Alert.alert('Error', 'Failed to save appointment');
      }
    } else {
      Alert.alert('Error', 'Please fill in doctor name and date/time');
    }
  };

  const toggleAppointmentReminder = async (id: string) => {
    try {
      const appointment = appointments.find(apt => apt.id === id);
      if (appointment) {
        const updatedReminder = !appointment.reminderEnabled;
        await updateDoc(doc(db, 'appointments', id), {
          reminderEnabled: updatedReminder
        });
        setAppointments(appointments.map(apt => 
          apt.id === id ? { ...apt, reminderEnabled: updatedReminder } : apt
        ));
      }
    } catch (error) {
      console.error('Error updating reminder:', error);
      Alert.alert('Error', 'Failed to update reminder');
    }
  };

  const deleteAppointment = async (id: string) => {
    Alert.alert(
      'Delete Appointment',
      'Are you sure you want to delete this appointment?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'appointments', id));
              setAppointments(appointments.filter(apt => apt.id !== id));
            } catch (error) {
              console.error('Error deleting appointment:', error);
              Alert.alert('Error', 'Failed to delete appointment');
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Appointments</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.formContainer}>
            <Text style={styles.sectionTitle}>Add New Appointment</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Doctor Name"
              placeholderTextColor="#737373"
              value={appointmentForm.doctorName}
              onChangeText={(text) => setAppointmentForm({...appointmentForm, doctorName: text})}
            />
            
            {/* Date and Time Selection Section */}
            <View style={styles.datetimeSection}>
              <Text style={styles.datetimeLabel}>Select Date & Time</Text>
              
              <View style={styles.datetimeContainer}>
                <TouchableOpacity 
                  style={styles.datetimeButton}
                  onPress={showDatepicker}
                >
                  <Text style={styles.datetimeIcon}>📅</Text>
                  <Text style={styles.datetimeButtonText}>Select Date</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.datetimeButton}
                  onPress={showTimepicker}
                >
                  <Text style={styles.datetimeIcon}>⏰</Text>
                  <Text style={styles.datetimeButtonText}>Select Time</Text>
                </TouchableOpacity>
              </View>

              {/* Selected Date Time Display */}
              <View style={styles.selectedDateTime}>
                <Text style={styles.selectedDateTimeText}>
                  {formatDisplayDateTime(appointmentForm.dateTime)}
                </Text>
              </View>
            </View>
            
            <TextInput
              style={styles.input}
              placeholder="Reason for visit"
              placeholderTextColor="#737373"
              value={appointmentForm.reason}
              onChangeText={(text) => setAppointmentForm({...appointmentForm, reason: text})}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Hospital/Clinic"
              placeholderTextColor="#737373"
              value={appointmentForm.hospital}
              onChangeText={(text) => setAppointmentForm({...appointmentForm, hospital: text})}
            />
            
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Additional notes"
              placeholderTextColor="#737373"
              value={appointmentForm.notes}
              onChangeText={(text) => setAppointmentForm({...appointmentForm, notes: text})}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
            
            <TouchableOpacity 
              style={[styles.saveButton, (!appointmentForm.doctorName || !appointmentForm.dateTime) && styles.saveButtonDisabled]} 
              onPress={saveAppointment}
              disabled={!appointmentForm.doctorName || !appointmentForm.dateTime}
            >
              <Text style={styles.saveButtonText}>Add Reminder</Text>
            </TouchableOpacity>
          </View>

          {/* Date Picker */}
          {showDatePicker && (
            Platform.OS === 'ios' ? (
              <Modal
                transparent={true}
                animationType="slide"
                visible={showDatePicker}
              >
                <View style={styles.modalContainer}>
                  <View style={styles.pickerContainer}>
                    <View style={styles.pickerHeader}>
                      <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                        <Text style={styles.pickerCancelText}>Cancel</Text>
                      </TouchableOpacity>
                      <Text style={styles.pickerTitle}>Select Date</Text>
                      <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                        <Text style={styles.pickerDoneText}>Done</Text>
                      </TouchableOpacity>
                    </View>
                    <DateTimePicker
                      value={selectedDate}
                      mode="date"
                      display="spinner"
                      onChange={onDateChange}
                      style={styles.picker}
                    />
                  </View>
                </View>
              </Modal>
            ) : (
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display="default"
                onChange={onDateChange}
              />
            )
          )}

          {/* Time Picker */}
          {showTimePicker && (
            Platform.OS === 'ios' ? (
              <Modal
                transparent={true}
                animationType="slide"
                visible={showTimePicker}
              >
                <View style={styles.modalContainer}>
                  <View style={styles.pickerContainer}>
                    <View style={styles.pickerHeader}>
                      <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                        <Text style={styles.pickerCancelText}>Cancel</Text>
                      </TouchableOpacity>
                      <Text style={styles.pickerTitle}>Select Time</Text>
                      <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                        <Text style={styles.pickerDoneText}>Done</Text>
                      </TouchableOpacity>
                    </View>
                    <DateTimePicker
                      value={selectedTime}
                      mode="time"
                      display="spinner"
                      onChange={onTimeChange}
                      style={styles.picker}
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

          {appointments.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
              
              <FlatList
                data={appointments}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View style={styles.appointmentItem}>
                    <View style={styles.appointmentHeader}>
                      <Text style={styles.doctorName}>{item.doctorName}</Text>
                      <TouchableOpacity 
                        style={[styles.reminderButton, item.reminderEnabled && styles.reminderButtonActive]}
                        onPress={() => toggleAppointmentReminder(item.id)}
                      >
                        <Text style={[styles.reminderButtonText, item.reminderEnabled && styles.reminderButtonTextActive]}>
                          {item.reminderEnabled ? 'ON' : 'OFF'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                    
                    <Text style={styles.appointmentDetail}><Text style={styles.label}>When:</Text> {new Date(item.dateTime).toLocaleString()}</Text>
                    <Text style={styles.appointmentDetail}><Text style={styles.label}>Reason:</Text> {item.reason}</Text>
                    <Text style={styles.appointmentDetail}><Text style={styles.label}>Location:</Text> {item.hospital}</Text>
                    {item.notes ? (
                      <Text style={styles.appointmentDetail}><Text style={styles.label}>Notes:</Text> {item.notes}</Text>
                    ) : null}
                    
                    <TouchableOpacity 
                      style={styles.deleteButton}
                      onPress={() => deleteAppointment(item.id)}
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
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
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
  appointmentItem: {
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#262626',
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  doctorName: {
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
  appointmentDetail: {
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
  // New styles for date/time pickers
  datetimeSection: {
    marginBottom: 12,
  },
  datetimeLabel: {
    fontSize: 14,
    color: '#a3a3a3',
    marginBottom: 8,
    fontWeight: '500',
  },
  datetimeContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  datetimeButton: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#262626',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  datetimeIcon: {
    fontSize: 16,
  },
  datetimeButtonText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '600',
  },
  selectedDateTime: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#262626',
    borderRadius: 12,
    padding: 16,
  },
  selectedDateTimeText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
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
  picker: {
    backgroundColor: '#1a1a1a',
  },
});

export default AppointmentsScreen;