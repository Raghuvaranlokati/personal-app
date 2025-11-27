import { db } from '@/lib/firebase';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc
} from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Easing,
  Image,
  Linking,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Icon } from 'react-native-elements';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';

const { width, height } = Dimensions.get('window');

type PlaceCategory = 
  | 'pub' | 'club' | 'bar' | 'restaurant' | 'cafe' | 'hotel' 
  | 'museum' | 'park' | 'beach' | 'shopping' | 'historic' 
  | 'viewpoint' | 'temple' | 'church' | 'mosque' | 'hospital'
  | 'school' | 'university' | 'airport' | 'station' | 'cinema'
  | 'theater' | 'stadium' | 'gym' | 'spa' | 'gas-station'
  | 'bank' | 'supermarket' | 'pharmacy' | 'other';

interface SavedPlace {
  id: string;
  title: string;
  description: string;
  category: PlaceCategory;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  links: string[];
  createdAt: Date;
}

const CATEGORIES = [
  { key: 'pub', name: 'Pub', icon: 'sports-bar', color: '#dc2626' },
  { key: 'club', name: 'Night Club', icon: 'nightlife', color: '#7c3aed' },
  { key: 'bar', name: 'Bar', icon: 'local-bar', color: '#ea580c' },
  { key: 'restaurant', name: 'Restaurant', icon: 'restaurant', color: '#ef4444' },
  { key: 'cafe', name: 'Cafe', icon: 'local-cafe', color: '#a16207' },
  { key: 'hotel', name: 'Hotel', icon: 'hotel', color: '#8b5cf6' },
  { key: 'museum', name: 'Museum', icon: 'museum', color: '#ec4899' },
  { key: 'park', name: 'Park', icon: 'park', color: '#22c55e' },
  { key: 'beach', name: 'Beach', icon: 'beach-access', color: '#eab308' },
  { key: 'shopping', name: 'Shopping', icon: 'shopping-cart', color: '#f97316' },
  { key: 'historic', name: 'Historic Site', icon: 'history-edu', color: '#78716c' },
  { key: 'viewpoint', name: 'Viewpoint', icon: 'landscape', color: '#0ea5e9' },
  { key: 'temple', name: 'Temple', icon: 'account-balance', color: '#f59e0b' },
  { key: 'church', name: 'Church', icon: 'account-balance', color: '#3b82f6' },
  { key: 'mosque', name: 'Mosque', icon: 'account-balance', color: '#10b981' },
  { key: 'hospital', name: 'Hospital', icon: 'local-hospital', color: '#ef4444' },
  { key: 'school', name: 'School', icon: 'school', color: '#8b5cf6' },
  { key: 'university', name: 'University', icon: 'school', color: '#7c3aed' },
  { key: 'airport', name: 'Airport', icon: 'flight', color: '#06b6d4' },
  { key: 'station', name: 'Station', icon: 'train', color: '#f59e0b' },
  { key: 'cinema', name: 'Cinema', icon: 'movie', color: '#ec4899' },
  { key: 'theater', name: 'Theater', icon: 'theater-comedy', color: '#8b5cf6' },
  { key: 'stadium', name: 'Stadium', icon: 'stadium', color: '#dc2626' },
  { key: 'gym', name: 'Gym', icon: 'fitness-center', color: '#22c55e' },
  { key: 'spa', name: 'Spa', icon: 'spa', color: '#ec4899' },
  { key: 'gas-station', name: 'Gas Station', icon: 'local-gas-station', color: '#f59e0b' },
  { key: 'bank', name: 'Bank', icon: 'account-balance', color: '#22c55e' },
  { key: 'supermarket', name: 'Supermarket', icon: 'shopping-cart', color: '#3b82f6' },
  { key: 'pharmacy', name: 'Pharmacy', icon: 'local-pharmacy', color: '#ef4444' },
  { key: 'other', name: 'Other', icon: 'place', color: '#6b7280' },
];

export default function MapScreen() {
  const mapRef = useRef<MapView>(null);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLocating, setIsLocating] = useState(false);
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<SavedPlace | null>(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCoordinates, setSelectedCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);
  const [tempMarker, setTempMarker] = useState<{ latitude: number; longitude: number } | null>(null);
  const [newPlace, setNewPlace] = useState<Partial<SavedPlace>>({
    title: '',
    description: '',
    category: 'other',
    links: [''],
  });
  const [editingPlace, setEditingPlace] = useState<SavedPlace | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const startRotation = () => {
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  };

  const stopRotation = () => {
    rotateAnim.stopAnimation();
    rotateAnim.setValue(0);
  };

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const animatedStyle = {
    transform: [{ rotate: rotateInterpolate }],
  };

  const requestLocationPermission = async () => {
    try {
      setIsLocating(true);
      startRotation();

      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        setIsLocating(false);
        stopRotation();
        return;
      }

const location = await Location.getCurrentPositionAsync({
  accuracy: Location.Accuracy.High,
  // Remove timeout property as it's not valid
});

      const { latitude, longitude } = location.coords;
      const newLocation = { latitude, longitude };
      setUserLocation(newLocation);
      
      if (mapRef.current) {
        mapRef.current.animateToRegion({
          ...newLocation,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }, 1000);
      }

    } catch (error) {
      console.error('Error getting location:', error);
    } finally {
      setIsLocating(false);
      stopRotation();
    }
  };

  useEffect(() => {
    const placesRef = collection(db, 'savedPlaces');
    const q = query(placesRef, orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const places: SavedPlace[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data() as any;
        places.push({
          id: doc.id,
          title: data.title,
          description: data.description,
          category: data.category,
          coordinates: data.coordinates,
          links: data.links,
          createdAt: data.createdAt.toDate(),
        });
      });
      setSavedPlaces(places);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const handleLocateMe = () => {
    requestLocationPermission();
  };

  const handleLongPressStart = (event: any) => {
    const { coordinate } = event.nativeEvent;
    
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }

    longPressTimer.current = setTimeout(() => {
      handleLongPressComplete(coordinate);
    }, 2000);

    setTempMarker(coordinate);
  };

  const handleLongPressEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const handleLongPressComplete = (coordinate: { latitude: number; longitude: number }) => {
    setSelectedCoordinates(coordinate);
    setNewPlace({
      title: '',
      description: '',
      category: 'other',
      links: [''],
    });
    setShowSaveModal(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  };

  const handleSavePlace = async () => {
    if (!newPlace.title || !selectedCoordinates) {
      Alert.alert('Error', 'Please add a title for this place');
      return;
    }

    try {
      setIsSaving(true);

      const placeData = {
        title: newPlace.title!,
        description: newPlace.description || '',
        category: newPlace.category!,
        coordinates: selectedCoordinates,
        links: newPlace.links?.filter(link => link.trim() !== '') || [],
        createdAt: new Date(),
      };

      await addDoc(collection(db, 'savedPlaces'), placeData);
      
      setShowSaveModal(false);
      setSelectedCoordinates(null);
      setTempMarker(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
    } catch (error) {
      console.error('Error saving place:', error);
      Alert.alert('Error', 'Failed to save place');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditPlace = async () => {
    if (!editingPlace?.title) {
      Alert.alert('Error', 'Please add a title for this place');
      return;
    }

    try {
      setIsSaving(true);

      const placeData = {
        title: editingPlace.title,
        description: editingPlace.description || '',
        category: editingPlace.category,
        links: editingPlace.links.filter(link => link.trim() !== ''),
      };

      await updateDoc(doc(db, 'savedPlaces', editingPlace.id), placeData);
      
      setShowEditModal(false);
      setEditingPlace(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
    } catch (error) {
      console.error('Error updating place:', error);
      Alert.alert('Error', 'Failed to update place');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePlace = async (placeId: string) => {
    try {
      await deleteDoc(doc(db, 'savedPlaces', placeId));
      setSelectedPlace(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Error deleting place:', error);
      Alert.alert('Error', 'Failed to delete place');
    }
  };

  const handleCancelSave = () => {
    setShowSaveModal(false);
    setSelectedCoordinates(null);
    setTempMarker(null);
  };

  const handleCancelEdit = () => {
    setShowEditModal(false);
    setEditingPlace(null);
  };

  const handleLinkChange = (text: string, index: number, links: string[], setLinks: Function) => {
    const updatedLinks = [...links];
    updatedLinks[index] = text;
    setLinks(updatedLinks);
  };

  const addLinkField = (links: string[], setLinks: Function) => {
    setLinks([...links, '']);
  };

  const removeLinkField = (index: number, links: string[], setLinks: Function) => {
    const updatedLinks = [...links];
    updatedLinks.splice(index, 1);
    setLinks(updatedLinks);
  };

  const handleOpenLink = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    } catch (error) {
      Alert.alert('Error', 'Could not open the link');
    }
  };

  const handleGetDirections = (place: SavedPlace) => {
    const { latitude, longitude } = place.coordinates;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Could not open Google Maps');
    });
  };

  const getDomainFromUrl = (url: string) => {
    try {
      return new URL(url).hostname.replace('www.', '');
    } catch {
      return url;
    }
  };

  const getFaviconUrl = (url: string) => {
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
    } catch {
      return null;
    }
  };

  const getCategoryInfo = (category: PlaceCategory) => {
    return CATEGORIES.find(cat => cat.key === category) || CATEGORIES[CATEGORIES.length - 1];
  };

  const confirmDelete = (place: SavedPlace) => {
    Alert.alert(
      'Delete Place',
      `Are you sure you want to delete "${place.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => handleDeletePlace(place.id) }
      ]
    );
  };

  const openEditModal = (place: SavedPlace) => {
    setEditingPlace({...place});
    setShowEditModal(true);
    setSelectedPlace(null);
  };

  // Common Modal Content Component
  const PlaceModalContent = ({ 
    place, 
    onSave, 
    onCancel, 
    isEditing = false 
  }: { 
    place: any, 
    onSave: () => void, 
    onCancel: () => void, 
    isEditing?: boolean 
  }) => {
    const [localPlace, setLocalPlace] = useState(place);

    return (
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>
            {isEditing ? 'Edit Place' : 'Save Place'}
          </Text>
          <TouchableOpacity onPress={onCancel}>
            <Icon name="close" type="material" color="#fff" size={24} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          {!isEditing && (
            <View style={styles.locationPreview}>
              <Icon name="location-on" type="material" color="#3b82f6" size={20} />
              <Text style={styles.locationPreviewText}>
                Lat: {selectedCoordinates?.latitude.toFixed(6)}, Lng: {selectedCoordinates?.longitude.toFixed(6)}
              </Text>
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Place Name *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Enter place name..."
              placeholderTextColor="#6b7280"
              value={localPlace.title}
onChangeText={(text) => setLocalPlace((prev: any) => ({ ...prev, title: text }))}            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              placeholder="Add a short description..."
              placeholderTextColor="#6b7280"
              value={localPlace.description}
onChangeText={(text) => setLocalPlace((prev: any) => ({ ...prev, description: text }))}              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Category</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false} 
              style={styles.categoriesScroll}
              contentContainerStyle={styles.categoriesContent}
            >
              {CATEGORIES.map(category => (
                <TouchableOpacity
                  key={category.key}
                  style={[
                    styles.categoryButton,
                    localPlace.category === category.key && styles.categoryButtonSelected,
                    { borderColor: category.color }
                  ]}
                  onPress={() => setLocalPlace((prev: any) => ({ ...prev, category: category.key }))}
                >
                  <Icon
                    name={category.icon}
                    type="material"
                    color={localPlace.category === category.key ? '#fff' : category.color}
                    size={20}
                  />
                  <Text style={[
                    styles.categoryText,
                    localPlace.category === category.key && styles.categoryTextSelected
                  ]}>
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.linksHeader}>
              <Text style={styles.inputLabel}>Links</Text>
              <TouchableOpacity 
                style={styles.addLinkButton} 
                onPress={() => addLinkField(localPlace.links, (links: string[]) => 
                  setLocalPlace((prev: any) => ({ ...prev, links }))
                )}
              >
                <Icon name="add-link" type="material" color="#3b82f6" size={20} />
                <Text style={styles.addLinkText}>Add Link</Text>
              </TouchableOpacity>
            </View>
            
            {localPlace.links.map((link: string, index: number) => (
              <View key={index} style={styles.linkInputRow}>
                <TextInput
                  style={[styles.textInput, styles.linkInput]}
                  placeholder="https://..."
                  placeholderTextColor="#6b7280"
                  value={link}
                  onChangeText={(text) => handleLinkChange(
                    text, 
                    index, 
                    localPlace.links, 
                    (links: string[]) => setLocalPlace((prev: any) => ({ ...prev, links }))
                  )}
                  keyboardType="url"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                {localPlace.links.length > 1 && (
                  <TouchableOpacity 
                    style={styles.removeLinkButton}
                    onPress={() => removeLinkField(
                      index, 
                      localPlace.links, 
                      (links: string[]) => setLocalPlace((prev: any) => ({ ...prev, links }))
                    )}
                  >
                    <Icon name="remove" type="material" color="#ef4444" size={20} />
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
              <Icon name="cancel" type="material" color="#ef4444" size={20} />
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.saveButton, isSaving && styles.saveButtonDisabled]} 
              onPress={() => {
                if (isEditing) {
                  setEditingPlace(localPlace);
                  onSave();
                } else {
                  setNewPlace(localPlace);
                  onSave();
                }
              }}
              disabled={isSaving}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Icon name="save" type="material" color="#fff" size={20} />
              )}
              <Text style={styles.saveButtonText}>
                {isSaving ? 'Saving...' : (isEditing ? 'Update' : 'Save Place')}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <Animated.View style={[styles.rotatingIcon, animatedStyle]}>
            <Icon
              name="location-searching"
              type="material"
              color="#3b82f6"
              size={60}
            />
          </Animated.View>
          <ActivityIndicator size="small" color="#3b82f6" />
        </View>
      )}

      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={PROVIDER_DEFAULT}
          mapType="hybrid"
          initialRegion={{
            latitude: 37.78825,
            longitude: -122.4324,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          }}
          showsUserLocation={false}
          showsMyLocationButton={false}
          showsCompass={true}
          zoomEnabled={true}
          scrollEnabled={true}
          rotateEnabled={true}
          onMapReady={() => setIsLoading(false)}
          onLongPress={handleLongPressStart}
          onPress={handleLongPressEnd}
          onPanDrag={handleLongPressEnd}
        >
          {userLocation && !isLoading && (
            <Marker coordinate={userLocation} anchor={{ x: 0.5, y: 0.5 }}>
              <View style={styles.markerContainer}>
                <Image 
                  source={require('@/assets/images/mapicon.png')} 
                  style={styles.mapIcon}
                  resizeMode="contain"
                />
              </View>
            </Marker>
          )}

          {tempMarker && (
            <Marker coordinate={tempMarker} anchor={{ x: 0.5, y: 0.5 }}>
              <View style={styles.tempMarker}>
                <Icon name="add-location" type="material" color="#3b82f6" size={30} />
              </View>
            </Marker>
          )}

          {savedPlaces.map(place => {
            const categoryInfo = getCategoryInfo(place.category);
            return (
              <Marker
                key={place.id}
                coordinate={place.coordinates}
                onPress={() => {
                  setSelectedPlace(place);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                anchor={{ x: 0.5, y: 0.5 }}
              >
                <View style={[styles.savedMarker, { backgroundColor: categoryInfo.color }]}>
                  <Icon name={categoryInfo.icon} type="material" color="#fff" size={20} />
                </View>
              </Marker>
            );
          })}
        </MapView>

        <TouchableOpacity style={styles.locationButton} onPress={handleLocateMe} disabled={isLocating}>
          {isLocating ? (
            <Animated.View style={[styles.locatingIcon, animatedStyle]}>
              <Icon name="my-location" type="material" color="#3b82f6" size={24} />
            </Animated.View>
          ) : (
            <Icon name="location-on" type="material" color="#3b82f6" size={24} />
          )}
        </TouchableOpacity>

        <View style={styles.counterBadge}>
          <Text style={styles.counterText}>{savedPlaces.length}</Text>
          <Icon name="bookmark" type="material" color="#fff" size={16} />
        </View>
      </View>

      {/* Save Place Modal */}
      <Modal visible={showSaveModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleCancelSave}>
        <PlaceModalContent 
          place={newPlace} 
          onSave={handleSavePlace} 
          onCancel={handleCancelSave} 
          isEditing={false}
        />
      </Modal>

      {/* Edit Place Modal */}
      <Modal visible={showEditModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleCancelEdit}>
        <PlaceModalContent 
          place={editingPlace} 
          onSave={handleEditPlace} 
          onCancel={handleCancelEdit} 
          isEditing={true}
        />
      </Modal>

      {/* Place Details Modal */}
      <Modal visible={!!selectedPlace} animationType="fade" transparent={true} onRequestClose={() => setSelectedPlace(null)}>
        <View style={styles.detailsOverlay}>
          <View style={styles.detailsModal}>
            {selectedPlace && (
              <>
                <View style={styles.detailsHeader}>
                  <View style={[styles.categoryBadge, { backgroundColor: getCategoryInfo(selectedPlace.category).color }]}>
                    <Icon name={getCategoryInfo(selectedPlace.category).icon} type="material" color="#fff" size={16} />
                    <Text style={styles.categoryBadgeText}>{getCategoryInfo(selectedPlace.category).name}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedPlace(null)}>
                    <Icon name="close" type="material" color="#fff" size={24} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.detailsContent}>
                  <Text style={styles.placeTitle}>{selectedPlace.title}</Text>
                  
                  {selectedPlace.description ? (
                    <Text style={styles.placeDescription}>{selectedPlace.description}</Text>
                  ) : (
                    <Text style={styles.placeNoDescription}>No description provided</Text>
                  )}

                  {selectedPlace.links.length > 0 && (
                    <View style={styles.linksSection}>
                      <Text style={styles.linksTitle}>Links</Text>
                      {selectedPlace.links.map((link, index) => {
                        const faviconUrl = getFaviconUrl(link);
                        return (
                          <TouchableOpacity key={index} style={styles.linkItem} onPress={() => handleOpenLink(link)}>
                            {faviconUrl ? (
                              <Image source={{ uri: faviconUrl }} style={styles.favicon} />
                            ) : (
                              <Icon name="link" type="material" color="#3b82f6" size={20} />
                            )}
                            <Text style={styles.linkText} numberOfLines={1}>{getDomainFromUrl(link)}</Text>
                            <Icon name="open-in-new" type="material" color="#6b7280" size={16} />
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}

                  <View style={styles.detailsActions}>
                    <TouchableOpacity style={styles.directionsButton} onPress={() => handleGetDirections(selectedPlace)}>
                      <Icon name="directions" type="material" color="#fff" size={20} />
                      <Text style={styles.directionsButtonText}>Get Directions</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.editButton} onPress={() => openEditModal(selectedPlace)}>
                      <Icon name="edit" type="material" color="#fff" size={20} />
                      <Text style={styles.editButtonText}>Edit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.deleteButton} onPress={() => confirmDelete(selectedPlace)}>
                      <Icon name="delete" type="material" color="#fff" size={20} />
                      <Text style={styles.deleteButtonText}>Delete</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.metadata}>
                    <Text style={styles.metadataText}>Saved on {selectedPlace.createdAt.toLocaleDateString()}</Text>
                  </View>
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  rotatingIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  locationButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: '#1e293b',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  locatingIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapIcon: {
    width: 40,
    height: 40,
  },
  tempMarker: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 2,
    borderColor: '#fff',
  },
  counterBadge: {
    position: 'absolute',
    top: 60,
    left: 20,
    backgroundColor: '#3b82f6',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  counterText: {
    color: '#fff',
    fontWeight: 'bold',
    marginRight: 4,
    fontSize: 14,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#1e293b',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#0f172a',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  locationPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#334155',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  locationPreviewText: {
    color: '#e2e8f0',
    marginLeft: 8,
    fontSize: 12,
    fontFamily: 'monospace',
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e2e8f0',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#334155',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#475569',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  categoriesScroll: {
    flexDirection: 'row',
  },
  categoriesContent: {
    paddingRight: 20,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginRight: 8,
    borderWidth: 2,
    minWidth: 100,
  },
  categoryButtonSelected: {
    backgroundColor: '#3b82f6',
  },
  categoryText: {
    color: '#e2e8f0',
    marginLeft: 8,
    fontWeight: '500',
    fontSize: 14,
  },
  categoryTextSelected: {
    color: '#fff',
  },
  linksHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  addLinkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#334155',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addLinkText: {
    color: '#3b82f6',
    marginLeft: 4,
    fontWeight: '500',
  },
  linkInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  linkInput: {
    flex: 1,
    marginRight: 8,
  },
  removeLinkButton: {
    padding: 8,
    backgroundColor: '#334155',
    borderRadius: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#334155',
    padding: 16,
    borderRadius: 12,
    flex: 1,
    marginRight: 12,
  },
  cancelButtonText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3b82f6',
    padding: 16,
    borderRadius: 12,
    flex: 1,
  },
  saveButtonDisabled: {
    backgroundColor: '#6b7280',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  detailsOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  detailsModal: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    width: '100%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  detailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#0f172a',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  categoryBadgeText: {
    color: '#fff',
    marginLeft: 6,
    fontWeight: '500',
    fontSize: 14,
  },
  detailsContent: {
    padding: 20,
  },
  placeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  placeDescription: {
    fontSize: 16,
    color: '#e2e8f0',
    lineHeight: 24,
    marginBottom: 20,
  },
  placeNoDescription: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    marginBottom: 20,
  },
  linksSection: {
    marginBottom: 20,
  },
  linksTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#334155',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  favicon: {
    width: 20,
    height: 20,
    borderRadius: 4,
    marginRight: 8,
  },
  linkText: {
    flex: 1,
    color: '#3b82f6',
    marginLeft: 8,
    marginRight: 8,
    fontSize: 14,
  },
  detailsActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 8,
  },
  directionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#22c55e',
    padding: 12,
    borderRadius: 8,
    flex: 1,
  },
  directionsButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3b82f6',
    padding: 12,
    borderRadius: 8,
    flex: 1,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ef4444',
    padding: 12,
    borderRadius: 8,
    flex: 1,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  metadata: {
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 16,
  },
  metadataText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
});