import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { buildingsAPI, poisAPI, navigationAPI } from '../config/api';

const BuildingMapScreen = ({ route, navigation }) => {
  const { building } = route.params;

  const [floors, setFloors] = useState([]);
  const [selectedFloor, setSelectedFloor] = useState(null);
  const [pois, setPois] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDestination, setSelectedDestination] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const floorsResponse = await buildingsAPI.getFloors(building.id);
      setFloors(floorsResponse.data);

      if (floorsResponse.data.length > 0) {
        // Select ground floor or first floor
        const groundFloor = floorsResponse.data.find(f => f.floor_number === 0) ||
                           floorsResponse.data[0];
        setSelectedFloor(groundFloor);
        await loadPOIs(groundFloor.id);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPOIs = async (floorId) => {
    try {
      const poisResponse = await poisAPI.getByFloor(floorId);
      setPois(poisResponse.data);
    } catch (error) {
      console.error('Failed to load POIs:', error);
    }
  };

  const onFloorSelect = async (floor) => {
    setSelectedFloor(floor);
    await loadPOIs(floor.id);
  };

  const onDestinationSelect = (poi) => {
    setSelectedDestination(poi);
  };

  const startNavigation = async () => {
    if (!selectedDestination) {
      return;
    }

    try {
      // Calculate route
      const routeResponse = await navigationAPI.calculateRoute({
        building_id: building.id,
        end_poi_id: selectedDestination.id,
        // Start position will be determined by beacon localization
      });

      const routeData = routeResponse.data;

      // Navigate to AR screen
      navigation.navigate('ARNavigation', {
        route: routeData,
        building,
        destination: selectedDestination,
      });
    } catch (error) {
      console.error('Failed to calculate route:', error);
      alert('Failed to calculate route. Please try again.');
    }
  };

  const filteredPOIs = pois.filter(poi =>
    poi.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Floor selector */}
      <View style={styles.floorSelector}>
        <Text style={styles.sectionTitle}>Select Floor:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {floors.map((floor) => (
            <TouchableOpacity
              key={floor.id}
              style={[
                styles.floorButton,
                selectedFloor?.id === floor.id && styles.floorButtonSelected,
              ]}
              onPress={() => onFloorSelect(floor)}
            >
              <Text
                style={[
                  styles.floorButtonText,
                  selectedFloor?.id === floor.id && styles.floorButtonTextSelected,
                ]}
              >
                {floor.floor_name || `Floor ${floor.floor_number}`}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={24} color="#999" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search destinations..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* POI List */}
      <ScrollView style={styles.poiList}>
        <Text style={styles.sectionTitle}>Select Destination:</Text>
        {filteredPOIs.map((poi) => (
          <TouchableOpacity
            key={poi.id}
            style={[
              styles.poiCard,
              selectedDestination?.id === poi.id && styles.poiCardSelected,
            ]}
            onPress={() => onDestinationSelect(poi)}
          >
            <View
              style={[
                styles.poiIcon,
                { backgroundColor: poi.category?.color || '#2196F3' },
              ]}
            >
              <Icon
                name={poi.category?.icon || 'place'}
                size={24}
                color="#FFF"
              />
            </View>
            <View style={styles.poiInfo}>
              <Text style={styles.poiName}>{poi.name}</Text>
              {poi.description && (
                <Text style={styles.poiDescription}>{poi.description}</Text>
              )}
              <Text style={styles.poiCategory}>
                {poi.category?.name || 'Location'}
              </Text>
            </View>
            {selectedDestination?.id === poi.id && (
              <Icon name="check-circle" size={24} color="#4CAF50" />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Start Navigation Button */}
      {selectedDestination && (
        <TouchableOpacity
          style={styles.startButton}
          onPress={startNavigation}
        >
          <Icon name="navigation" size={24} color="#FFF" />
          <Text style={styles.startButtonText}>Start AR Navigation</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floorSelector: {
    backgroundColor: '#FFF',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  floorButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    marginRight: 10,
  },
  floorButtonSelected: {
    backgroundColor: '#2196F3',
  },
  floorButtonText: {
    fontSize: 14,
    color: '#666',
  },
  floorButtonTextSelected: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    margin: 15,
    padding: 10,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
  poiList: {
    flex: 1,
    padding: 15,
  },
  poiCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  poiCardSelected: {
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  poiIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  poiInfo: {
    flex: 1,
  },
  poiName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 3,
  },
  poiDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 3,
  },
  poiCategory: {
    fontSize: 12,
    color: '#999',
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    margin: 15,
    padding: 18,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  startButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});

export default BuildingMapScreen;
