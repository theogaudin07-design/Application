import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { SlideInUp } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../contexts/ThemeContext';
import { useBlockBlastTheme } from '../themeAdapter';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export const SettingsModal = ({ visible, onClose }: Props) => {
  const { mode, toggleTheme } = useTheme();
  const themeColors = useBlockBlastTheme();
  const navigation = useNavigation();

  if (!visible) return null;

  const handleClose = () => {
    onClose(); // Ferme le modal
  };

  return (
    <Modal transparent visible={visible} animationType="none">
      <View style={styles.overlay}>
        <Animated.View
          entering={SlideInUp}
          style={[
            styles.modal,
            {
              backgroundColor: themeColors.surface,
              borderColor: themeColors.gridColor,
            },
          ]}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: themeColors.text }]}>RÉGLAGES</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
              <Ionicons name="close" size={28} color={themeColors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.row}>
              <View style={styles.labelContainer}>
                <Ionicons name="moon" size={20} color={themeColors.primary} />
                <Text style={[styles.label, { color: themeColors.text }]}>
                  Mode sombre
                </Text>
              </View>
              <Switch
                value={mode === 'dark'}
                onValueChange={toggleTheme}
                trackColor={{ false: '#767577', true: themeColors.primary }}
                thumbColor="#fff"
              />
            </View>
          </View>

          <Text style={[styles.version, { color: themeColors.textSecondary }]}>
            Brain Blast Révision
          </Text>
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
    shadowColor: '#000',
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
  closeBtn: { padding: 5 },
  title: { fontSize: 20, fontWeight: 'bold', letterSpacing: 1 },
  content: { gap: 20 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  labelContainer: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  label: { fontSize: 16, fontWeight: '600' },
  version: { marginTop: 30, textAlign: 'center', fontSize: 12 },
});
