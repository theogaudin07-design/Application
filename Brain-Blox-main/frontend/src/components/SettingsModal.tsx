import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Switch, Alert } from 'react-native';
import { useThemeStore } from '../store/themeStore';
import { Ionicons } from '@expo/vector-icons';
import Animated, { SlideInUp } from 'react-native-reanimated';
import { useRouter } from 'expo-router';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export const SettingsModal = ({ visible, onClose }: Props) => {
  const { currentTheme, theme, toggleTheme } = useThemeStore();
  const router = useRouter();

  if (!visible) return null;

  const handleHome = () => {
      Alert.alert(
          "Quitter la partie ?",
          "Votre progression actuelle sera perdue.",
          [
              { text: "Annuler", style: "cancel" },
              { text: "Quitter", style: "destructive", onPress: () => {
                  onClose();
                  router.dismissAll(); // Go back to root
                  router.replace('/');
              }}
          ]
      );
  };

  return (
    <Modal transparent visible={visible} animationType="none">
      <View style={styles.overlay}>
        <Animated.View 
            entering={SlideInUp} 
            style={[styles.modal, { backgroundColor: theme.surface, borderColor: theme.cellBorder }]}
        >
          <View style={styles.header}>
              <Text style={[styles.title, { color: theme.text }]}>RÉGLAGES</Text>
              <View style={styles.headerRight}>
                  <TouchableOpacity onPress={handleHome} style={styles.homeBtn}>
                      <Ionicons name="home" size={24} color={theme.text} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={onClose}>
                      <Ionicons name="close" size={28} color={theme.text} />
                  </TouchableOpacity>
              </View>
          </View>

          <View style={styles.content}>
              <View style={styles.row}>
                  <View style={styles.labelContainer}>
                      <Ionicons name={currentTheme === 'dark' ? 'moon' : 'sunny'} size={20} color={theme.primary} />
                      <Text style={[styles.label, { color: theme.text }]}>Mode {currentTheme === 'dark' ? 'Sombre' : 'Clair'}</Text>
                  </View>
                  <Switch 
                    value={currentTheme === 'dark'} 
                    onValueChange={toggleTheme}
                    trackColor={{ false: '#767577', true: theme.primary }}
                    thumbColor={'#fff'}
                  />
              </View>
              
              <View style={styles.row}>
                  <View style={styles.labelContainer}>
                      <Ionicons name="musical-notes" size={20} color={theme.secondary} />
                      <Text style={[styles.label, { color: theme.text }]}>Musique</Text>
                  </View>
                  <Switch 
                    value={true} 
                    onValueChange={() => {}}
                    trackColor={{ false: '#767577', true: theme.secondary }}
                    thumbColor={'#fff'}
                  />
              </View>

              <View style={styles.row}>
                  <View style={styles.labelContainer}>
                      <Ionicons name="phone-portrait" size={20} color={theme.tertiary} />
                      <Text style={[styles.label, { color: theme.text }]}>Vibrations</Text>
                  </View>
                  <Switch 
                    value={true} 
                    onValueChange={() => {}}
                    trackColor={{ false: '#767577', true: theme.tertiary }}
                    thumbColor={'#fff'}
                  />
              </View>
          </View>
          
          <Text style={[styles.version, { color: theme.textSecondary }]}>v1.3.0 • Brain Blox Pro</Text>

        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-start',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  modal: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 5,
  },
  header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
  },
  headerRight: {
      flexDirection: 'row',
      gap: 20,
      alignItems: 'center',
  },
  homeBtn: {
      padding: 5,
  },
  title: {
      fontSize: 20,
      fontWeight: 'bold',
      letterSpacing: 1,
  },
  content: {
      gap: 20,
  },
  row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 5,
  },
  labelContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
  },
  label: {
      fontSize: 16,
      fontWeight: '600',
  },
  version: {
      marginTop: 30,
      textAlign: 'center',
      fontSize: 12,
  }
});
