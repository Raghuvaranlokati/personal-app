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

interface JournalNote {
  id: string;
  date: string;
  content: string;
  createdAt: Date;
}

const NotesScreen: React.FC = () => {
  const router = useRouter();
  const [journalContent, setJournalContent] = useState('');
  const [journalNotes, setJournalNotes] = useState<JournalNote[]>([]);

  // Load journal notes from Firebase
  useEffect(() => {
    loadJournalNotes();
  }, []);

  const loadJournalNotes = async () => {
    try {
      const q = query(
        collection(db, 'journalNotes'),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const notes = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as JournalNote[];
      setJournalNotes(notes);
    } catch (error) {
      console.error('Error loading journal notes:', error);
    }
  };

  const saveJournalNote = async () => {
    if (journalContent.trim()) {
      try {
        const newNote = {
          date: new Date().toLocaleString(),
          content: journalContent,
          createdAt: new Date()
        };

        const docRef = await addDoc(collection(db, 'journalNotes'), newNote);
        
        setJournalNotes([{ ...newNote, id: docRef.id }, ...journalNotes]);
        setJournalContent('');
        Alert.alert('Success', 'Journal note saved to cloud!');
      } catch (error) {
        console.error('Error saving journal note:', error);
        Alert.alert('Error', 'Failed to save journal note');
      }
    } else {
      Alert.alert('Error', 'Please enter some content');
    }
  };

  const deleteJournalNote = async (id: string) => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this journal note?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'journalNotes', id));
              setJournalNotes(journalNotes.filter(note => note.id !== id));
            } catch (error) {
              console.error('Error deleting note:', error);
              Alert.alert('Error', 'Failed to delete note');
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
          <Text style={styles.headerTitle}>Daily Journal</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Write your notes, symptoms, or daily health observations here..."
              placeholderTextColor="#737373"
              value={journalContent}
              onChangeText={setJournalContent}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
            <TouchableOpacity 
              style={[styles.saveButton, !journalContent.trim() && styles.saveButtonDisabled]} 
              onPress={saveJournalNote}
              disabled={!journalContent.trim()}
            >
              <Text style={styles.saveButtonText}>Save Note</Text>
            </TouchableOpacity>
          </View>

          {journalNotes.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Journal History</Text>
              
              <FlatList
                data={journalNotes}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View style={styles.journalItem}>
                    <Text style={styles.journalDate}>{item.date}</Text>
                    <Text style={styles.journalContent}>{item.content}</Text>
                    <TouchableOpacity 
                      style={styles.deleteButton}
                      onPress={() => deleteJournalNote(item.id)}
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
  inputContainer: {
    marginBottom: 24,
  },
  textInput: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#262626',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#ffffff',
    minHeight: 120,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  saveButton: {
    backgroundColor: '#6366f1',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#374151',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 16,
  },
  journalItem: {
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#262626',
  },
  journalDate: {
    fontSize: 14,
    color: '#a3a3a3',
    marginBottom: 8,
  },
  journalContent: {
    fontSize: 16,
    color: '#ffffff',
    lineHeight: 22,
    marginBottom: 12,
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
});

export default NotesScreen;