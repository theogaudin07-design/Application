/**
 * Chatbot médical - IA spécialisée, accès contextuel depuis Flashcards/Quiz/Anatomie
 */
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useRoute } from '@react-navigation/native';
import { sendMedicalChatMessage, type ChatMessage } from '../services/medicalChatAI';
import { hapticLight } from '../utils/haptics';

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function MedicalChatScreen() {
  const { theme } = useTheme();
  const route = useRoute();
  const initialPrompt = (route.params as { initialPrompt?: string } | undefined)?.initialPrompt;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialSent, setInitialSent] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  useEffect(() => {
    if (initialPrompt && !initialSent) {
      setInitialSent(true);
      const userMsg: ChatMessage = {
        id: generateId(),
        role: 'user',
        content: initialPrompt,
        timestamp: Date.now(),
      };
      setMessages([userMsg]);
      setLoading(true);
      sendMedicalChatMessage([{ role: 'user', content: initialPrompt }])
        .then((reply) => {
          setMessages((m) => [
            ...m,
            { id: generateId(), role: 'assistant', content: reply, timestamp: Date.now() },
          ]);
        })
        .catch(() => {
          setMessages((m) => [
            ...m,
            { id: generateId(), role: 'assistant', content: 'Désolé, une erreur est survenue.', timestamp: Date.now() },
          ]);
        })
        .finally(() => setLoading(false));
    }
  }, [initialPrompt, initialSent]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    hapticLight();
    setInput('');
    const userMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };
    setMessages((m) => [...m, userMsg]);
    setLoading(true);

    try {
      const history = [...messages, userMsg].map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));
      const reply = await sendMedicalChatMessage(history);

      const assistantMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: reply,
        timestamp: Date.now(),
      };
      setMessages((m) => [...m, assistantMsg]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          id: generateId(),
          role: 'assistant',
          content: 'Désolé, une erreur est survenue. Réessaie.',
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const styles = createStyles(theme);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Assistant médical</Text>
        <Text style={styles.headerSub}>
          Pose tes questions • Anatomie, physiologie, pathologies • Réponses premium
        </Text>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messagesContent}
        keyboardShouldPersistTaps="handled"
      >
        {messages.length === 0 && (
          <View style={styles.welcome}>
            <Text style={styles.welcomeIcon}>🩺</Text>
            <Text style={styles.welcomeText}>
              Bonjour ! Pose-moi une question sur la médecine, l'anatomie ou la physiologie.
            </Text>
            <Text style={styles.welcomeHint}>
              Ex : "Explique-moi le rôle du foie" • "Qu'est-ce que l'infarctus ?"
            </Text>
          </View>
        )}
        {messages.map((msg) => (
          <View
            key={msg.id}
            style={[styles.bubble, msg.role === 'user' ? styles.bubbleUser : styles.bubbleAssistant]}
          >
            <Text
              style={[
                styles.bubbleText,
                msg.role === 'user' ? styles.bubbleTextUser : styles.bubbleTextAssistant,
              ]}
            >
              {msg.content}
            </Text>
          </View>
        ))}
        {loading && (
          <View style={[styles.bubble, styles.bubbleAssistant]}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Réflexion...</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Ta question..."
          placeholderTextColor={theme.colors.textSecondary}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={handleSend}
          returnKeyType="send"
          multiline
          maxLength={500}
          editable={!loading}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!input.trim() || loading) && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!input.trim() || loading}
        >
          <Text style={styles.sendBtnText}>→</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    header: { padding: 20, paddingBottom: 12, backgroundColor: theme.colors.surface },
    headerTitle: { fontSize: 20, fontWeight: '700', color: theme.colors.text },
    headerSub: { fontSize: 13, color: theme.colors.textSecondary, marginTop: 4 },
    messages: { flex: 1 },
    messagesContent: { padding: 16, paddingBottom: 24 },
    welcome: { alignItems: 'center', paddingVertical: 40 },
    welcomeIcon: { fontSize: 48, marginBottom: 16 },
    welcomeText: { fontSize: 16, color: theme.colors.text, textAlign: 'center', maxWidth: 280 },
    welcomeHint: { fontSize: 13, color: theme.colors.textSecondary, marginTop: 12, textAlign: 'center' },
    bubble: {
      maxWidth: '85%',
      padding: 14,
      borderRadius: 16,
      marginBottom: 12,
    },
    bubbleUser: {
      alignSelf: 'flex-end',
      backgroundColor: theme.colors.primary,
    },
    bubbleAssistant: {
      alignSelf: 'flex-start',
      backgroundColor: theme.colors.surface,
    },
    bubbleText: { fontSize: 15, lineHeight: 22 },
    bubbleTextUser: { color: '#fff' },
    bubbleTextAssistant: { color: theme.colors.text },
    loadingText: { fontSize: 13, color: theme.colors.textSecondary, marginTop: 8 },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      padding: 12,
      paddingBottom: Platform.OS === 'ios' ? 24 : 12,
      backgroundColor: theme.colors.surface,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    input: {
      flex: 1,
      minHeight: 44,
      maxHeight: 100,
      backgroundColor: theme.colors.background,
      borderRadius: 22,
      paddingHorizontal: 18,
      paddingVertical: 12,
      fontSize: 16,
      color: theme.colors.text,
      marginRight: 10,
    },
    sendBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    sendBtnDisabled: { opacity: 0.5 },
    sendBtnText: { fontSize: 20, color: '#fff', fontWeight: '700' },
  });
}
