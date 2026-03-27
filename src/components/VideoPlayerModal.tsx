/**
 * Lecteur vidéo intégré - Vidéos hébergées dans l'app (pas YouTube)
 */
import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Platform,
  Dimensions,
} from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CloseButton } from './CloseButton';
import type { VideoSource } from 'expo-video';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const VIDEO_HEIGHT = Math.min(SCREEN_HEIGHT * 0.4, 280);

interface VideoPlayerModalProps {
  visible: boolean;
  source: VideoSource;
  title: string;
  onClose: () => void;
  theme: { colors: Record<string, string> };
}

export function VideoPlayerModal({
  visible,
  source,
  title,
  onClose,
  theme,
}: VideoPlayerModalProps) {
  const player = useVideoPlayer(source, (p) => {
    p.loop = false;
  });

  useEffect(() => {
    if (visible) {
      player.play();
    } else {
      player.pause();
    }
  }, [visible]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
        <View style={[styles.header, { paddingTop: 20 }]}>
          <Text style={[styles.title, { color: theme.colors.text }]} numberOfLines={1}>
            {title}
          </Text>
          <CloseButton onPress={onClose} color={theme.colors.primary} />
        </View>

        <View style={[styles.videoContainer, { backgroundColor: '#000' }]}>
          <VideoView
            style={styles.video}
            player={player}
            nativeControls={true}
            allowsFullscreen
            allowsPictureInPicture
            contentFit="contain"
          />
        </View>

        <View style={styles.footer}>
          <Text style={[styles.hint, { color: theme.colors.textSecondary }]}>
            Vidéo intégrée • Lecture dans l'application
          </Text>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    ...Platform.select({
      ios: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(0,0,0,0.1)' },
      android: { elevation: 2 },
    }),
  },
  title: { fontSize: 18, fontWeight: '700', flex: 1, marginRight: 12 },
  videoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    width: SCREEN_WIDTH,
    height: VIDEO_HEIGHT,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  hint: { fontSize: 13 },
});
