import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const HomeScreen = ({ navigation }) => {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require('../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>AR Indoor Navigation</Text>
        <Text style={styles.subtitle}>
          Navigate indoor spaces with augmented reality
        </Text>
      </View>

      <View style={styles.content}>
        <TouchableOpacity
          style={[styles.card, styles.primaryCard]}
          onPress={() => navigation.navigate('BuildingList')}
        >
          <Icon name="business" size={48} color="#FFF" />
          <Text style={styles.cardTitle}>Start Navigation</Text>
          <Text style={styles.cardSubtitle}>
            Select a building and destination
          </Text>
        </TouchableOpacity>

        <View style={styles.row}>
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('Search')}
          >
            <Icon name="search" size={36} color="#2196F3" />
            <Text style={styles.cardTitleSmall}>Search Location</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('Settings')}
          >
            <Icon name="settings" size={36} color="#2196F3" />
            <Text style={styles.cardTitleSmall}>Settings</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.features}>
          <Text style={styles.featuresTitle}>Features</Text>

          <View style={styles.feature}>
            <Icon name="navigation" size={24} color="#2196F3" />
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>AR Navigation</Text>
              <Text style={styles.featureDescription}>
                Real-time directional overlays on your camera view
              </Text>
            </View>
          </View>

          <View style={styles.feature}>
            <Icon name="accessible" size={24} color="#4CAF50" />
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>Accessibility</Text>
              <Text style={styles.featureDescription}>
                Wheelchair-accessible route options
              </Text>
            </View>
          </View>

          <View style={styles.feature}>
            <Icon name="record-voice-over" size={24} color="#FF9800" />
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>Voice Guidance</Text>
              <Text style={styles.featureDescription}>
                Turn-by-turn voice instructions
              </Text>
            </View>
          </View>

          <View style={styles.feature}>
            <Icon name="layers" size={24} color="#9C27B0" />
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>Multi-Floor</Text>
              <Text style={styles.featureDescription}>
                Navigate across multiple floors seamlessly
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 30,
    alignItems: 'center',
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
  },
  content: {
    padding: 20,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryCard: {
    backgroundColor: '#2196F3',
    padding: 30,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 10,
  },
  cardSubtitle: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
    marginTop: 5,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardTitleSmall: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
  },
  features: {
    marginTop: 20,
  },
  featuresTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  featureText: {
    flex: 1,
    marginLeft: 15,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 3,
  },
});

// Create placeholder logo
// In production, replace with actual logo image
const PlaceholderLogo = () => null;

export default HomeScreen;
