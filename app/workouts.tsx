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

interface Workout {
  id: string;
  category: string;
  exerciseName: string;
  sets: number;
  reps: number;
  restTime: string;
  description: string;
  createdAt: Date;
}

const WorkoutsScreen: React.FC = () => {
  const router = useRouter();
  const [workoutForm, setWorkoutForm] = useState({
    category: '',
    exerciseName: '',
    sets: '',
    reps: '',
    restTime: '',
    description: '',
  });
  const [workouts, setWorkouts] = useState<Workout[]>([]);

  // Load workouts from Firebase
  useEffect(() => {
    loadWorkouts();
  }, []);

  const loadWorkouts = async () => {
    try {
      const q = query(
        collection(db, 'workouts'),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const workoutsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Workout[];
      setWorkouts(workoutsData);
    } catch (error) {
      console.error('Error loading workouts:', error);
    }
  };

  const saveWorkout = async () => {
    if (workoutForm.exerciseName && workoutForm.category) {
      try {
        const newWorkout = {
          category: workoutForm.category,
          exerciseName: workoutForm.exerciseName,
          sets: parseInt(workoutForm.sets) || 0,
          reps: parseInt(workoutForm.reps) || 0,
          restTime: workoutForm.restTime,
          description: workoutForm.description,
          createdAt: new Date()
        };

        const docRef = await addDoc(collection(db, 'workouts'), newWorkout);
        
        setWorkouts([{ ...newWorkout, id: docRef.id }, ...workouts]);
        setWorkoutForm({
          category: '', exerciseName: '', sets: '', reps: '', 
          restTime: '', description: ''
        });
        Alert.alert('Success', 'Workout saved to cloud!');
      } catch (error) {
        console.error('Error saving workout:', error);
        Alert.alert('Error', 'Failed to save workout');
      }
    } else {
      Alert.alert('Error', 'Please fill in exercise name and category');
    }
  };

  const deleteWorkout = async (id: string) => {
    Alert.alert(
      'Delete Exercise',
      'Are you sure you want to delete this workout exercise?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'workouts', id));
              setWorkouts(workouts.filter(workout => workout.id !== id));
            } catch (error) {
              console.error('Error deleting workout:', error);
              Alert.alert('Error', 'Failed to delete workout');
            }
          }
        }
      ]
    );
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'Chest': '#ef4444',
      'Back': '#f59e0b',
      'Arms': '#10b981',
      'Legs': '#6366f1',
      'Shoulders': '#8b5cf6',
      'Abs': '#ec4899',
      'Cardio': '#06b6d4',
    };
    return colors[category] || '#6b7280';
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Workout Manager</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.formContainer}>
            <Text style={styles.sectionTitle}>Add New Exercise</Text>
            
            <TouchableOpacity 
              style={[styles.input, styles.pickerButton]}
              onPress={() => {
                Alert.alert('Category', 'Select exercise category', [
                  { text: 'Chest', onPress: () => setWorkoutForm({...workoutForm, category: 'Chest'}) },
                  { text: 'Back', onPress: () => setWorkoutForm({...workoutForm, category: 'Back'}) },
                  { text: 'Arms', onPress: () => setWorkoutForm({...workoutForm, category: 'Arms'}) },
                  { text: 'Legs', onPress: () => setWorkoutForm({...workoutForm, category: 'Legs'}) },
                  { text: 'Shoulders', onPress: () => setWorkoutForm({...workoutForm, category: 'Shoulders'}) },
                  { text: 'Abs', onPress: () => setWorkoutForm({...workoutForm, category: 'Abs'}) },
                  { text: 'Cardio', onPress: () => setWorkoutForm({...workoutForm, category: 'Cardio'}) },
                  { text: 'Cancel', style: 'cancel' }
                ]);
              }}
            >
              <Text style={[styles.pickerButtonText, workoutForm.category ? styles.pickerButtonTextSelected : {}]}>
                {workoutForm.category || 'Select Category'}
              </Text>
            </TouchableOpacity>
            
            <TextInput
              style={styles.input}
              placeholder="Exercise Name"
              placeholderTextColor="#737373"
              value={workoutForm.exerciseName}
              onChangeText={(text) => setWorkoutForm({...workoutForm, exerciseName: text})}
            />
            
            <View style={styles.formRow}>
              <TextInput
                style={[styles.input, styles.flex1]}
                placeholder="Sets"
                placeholderTextColor="#737373"
                value={workoutForm.sets}
                onChangeText={(text) => setWorkoutForm({...workoutForm, sets: text})}
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.input, styles.flex1]}
                placeholder="Reps"
                placeholderTextColor="#737373"
                value={workoutForm.reps}
                onChangeText={(text) => setWorkoutForm({...workoutForm, reps: text})}
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.input, styles.flex1]}
                placeholder="Rest Time"
                placeholderTextColor="#737373"
                value={workoutForm.restTime}
                onChangeText={(text) => setWorkoutForm({...workoutForm, restTime: text})}
              />
            </View>
            
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Description"
              placeholderTextColor="#737373"
              value={workoutForm.description}
              onChangeText={(text) => setWorkoutForm({...workoutForm, description: text})}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
            
            <TouchableOpacity 
              style={[styles.saveButton, (!workoutForm.exerciseName || !workoutForm.category) && styles.saveButtonDisabled]} 
              onPress={saveWorkout}
              disabled={!workoutForm.exerciseName || !workoutForm.category}
            >
              <Text style={styles.saveButtonText}>Save Exercise</Text>
            </TouchableOpacity>
          </View>

          {workouts.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Workout Exercises</Text>
              
              <FlatList
                data={workouts}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View style={styles.workoutItem}>
                    <View style={styles.workoutHeader}>
                      <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(item.category) }]}>
                        <Text style={styles.categoryText}>{item.category}</Text>
                      </View>
                      <TouchableOpacity 
                        style={styles.deleteButton}
                        onPress={() => deleteWorkout(item.id)}
                      >
                        <Text style={styles.deleteButtonText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                    
                    <Text style={styles.exerciseName}>{item.exerciseName}</Text>
                    <Text style={styles.workoutDetail}><Text style={styles.label}>Sets × Reps:</Text> {item.sets} × {item.reps}</Text>
                    <Text style={styles.workoutDetail}><Text style={styles.label}>Rest:</Text> {item.restTime}</Text>
                    {item.description ? (
                      <Text style={styles.workoutDetail}><Text style={styles.label}>Description:</Text> {item.description}</Text>
                    ) : null}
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
  workoutItem: {
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#262626',
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  categoryText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 8,
  },
  workoutDetail: {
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
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  bottomSpacing: {
    height: 20,
  },
});

export default WorkoutsScreen;