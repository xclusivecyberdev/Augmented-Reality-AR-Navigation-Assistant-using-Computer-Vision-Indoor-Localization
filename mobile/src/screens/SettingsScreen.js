import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SettingsScreen = () => {
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [accessibilityMode, setAccessibilityMode] = useState(false);
  const [autoLocalize, setAutoLocalize] = useState(true);

  const handleVoiceToggle = async (value) => {
    setVoiceEnabled(value);
    await AsyncStorage.setItem('voiceEnabled', JSON.stringify(value));
  };

  const handleAccessibilityToggle = async (value) => {
    setAccessibilityMode(value);
    await AsyncStorage.setItem('accessibilityMode', JSON.stringify(value));
  };

  const handleAutoLocalizeToggle = async (value) => {
    setAutoLocalize(value);
    await AsyncStorage.setItem('autoLocalize', JSON.stringify(value));
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Navigation</Text>

        <View style={styles.setting}>
          <View style={styles.settingInfo}>
            <Icon name="record-voice-over" size={24} color="#2196F3" />
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Voice Guidance</Text>
              <Text style={styles.settingDescription}>
                Enable turn-by-turn voice instructions
              </Text>
            </View>
          </View>
          <Switch value={voiceEnabled} onValueChange={handleVoiceToggle} />
        </View>

        <View style={styles.setting}>
          <View style={styles.settingInfo}>
            <Icon name="accessible" size={24} color="#4CAF50" />
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Accessibility Mode</Text>
              <Text style={styles.settingDescription}>
                Show wheelchair-accessible routes only
              </Text>
            </View>
          </View>
          <Switch
            value={accessibilityMode}
            onValueChange={handleAccessibilityToggle}
          />
        </View>

        <View style={styles.setting}>
          <View style={styles.settingInfo}>
            <Icon name="my-location" size={24} color="#FF9800" />
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Auto Localization</Text>
              <Text style={styles.settingDescription}>
                Automatically detect position using beacons
              </Text>
            </View>
          </View>
          <Switch
            value={autoLocalize}
            onValueChange={handleAutoLocalizeToggle}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>

        <TouchableOpacity style={styles.setting}>
          <View style={styles.settingInfo}>
            <Icon name="info" size={24} color="#2196F3" />
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Version</Text>
              <Text style={styles.settingDescription}>1.0.0</Text>
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.setting}>
          <View style={styles.settingInfo}>
            <Icon name="help" size={24} color="#9C27B0" />
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>Help & Support</Text>
              <Text style={styles.settingDescription}>
                Get help and report issues
              </Text>
            </View>
          </View>
          <Icon name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  section: {
    marginTop: 20,
    backgroundColor: '#FFF',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#999',
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 5,
  },
  setting: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: 15,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 3,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
  },
});

export default SettingsScreen;
