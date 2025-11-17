import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { buildingsAPI } from '../config/api';

const BuildingListScreen = ({ navigation }) => {
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadBuildings();
  }, []);

  const loadBuildings = async () => {
    try {
      setLoading(true);
      const response = await buildingsAPI.getAll();
      setBuildings(response.data);
      setError(null);
    } catch (err) {
      console.error('Failed to load buildings:', err);
      setError('Failed to load buildings');
    } finally {
      setLoading(false);
    }
  };

  const onSelectBuilding = (building) => {
    navigation.navigate('BuildingMap', { building });
  };

  const renderBuilding = ({ item }) => (
    <TouchableOpacity
      style={styles.buildingCard}
      onPress={() => onSelectBuilding(item)}
    >
      <View style={styles.buildingIcon}>
        <Icon name="business" size={40} color="#2196F3" />
      </View>
      <View style={styles.buildingInfo}>
        <Text style={styles.buildingName}>{item.name}</Text>
        {item.address && (
          <Text style={styles.buildingAddress}>{item.address}</Text>
        )}
        <Text style={styles.buildingType}>
          {item.building_type || 'General'} • {item.total_floors} floors
        </Text>
      </View>
      <Icon name="chevron-right" size={24} color="#999" />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading buildings...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Icon name="error-outline" size={64} color="#F44336" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadBuildings}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (buildings.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Icon name="business" size={64} color="#999" />
        <Text style={styles.emptyText}>No buildings available</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={buildings}
        renderItem={renderBuilding}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
      />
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
    padding: 20,
  },
  list: {
    padding: 15,
  },
  buildingCard: {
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
  buildingIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  buildingInfo: {
    flex: 1,
  },
  buildingName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 3,
  },
  buildingAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 3,
  },
  buildingType: {
    fontSize: 12,
    color: '#999',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#2196F3',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  retryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
  },
});

export default BuildingListScreen;
