/**
 * Paramètres - Langue, SRS, thème, accessibilité
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import { useTheme, XP_THEMES } from '../contexts/ThemeContext';
import { useUserPreferences } from '../contexts/UserPreferencesContext';
import { useSRSConfig } from '../contexts/SRSConfigContext';
import { useGamification } from '../contexts/GamificationContext';
import { useTranslation } from '../hooks/useTranslation';
import { hapticMedium } from '../utils/haptics';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { CloseButton } from '../components/CloseButton';
import { LANGUAGES, COUNTRIES, getLevelsForCountry } from '../data/onboardingData';
import { setupNotifications } from '../services/notificationService';
import * as Notifications from 'expo-notifications';

const APP_LANGUAGES = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
];

export function SettingsScreen() {
  const { theme, mode, toggleTheme, fontScale, setFontScale, highContrast, toggleHighContrast, selectedThemeId, setSelectedThemeId } = useTheme();
  const { preferences, resetOnboarding, setLanguage } = useUserPreferences();
  const { t } = useTranslation();
  const { resetXpForTest, isThemeUnlocked } = useGamification();
  const { config: srsConfig, updateConfig } = useSRSConfig();
  const [srsModalVisible, setSrsModalVisible] = useState(false);
  const [langModalVisible, setLangModalVisible] = useState(false);
  const [firstInterval, setFirstInterval] = useState(String(srsConfig.firstInterval));
  const [secondInterval, setSecondInterval] = useState(String(srsConfig.secondInterval));
  const [easyInterval, setEasyInterval] = useState(String(srsConfig.easyInterval ?? 2));
  const [notifEnabled, setNotifEnabled] = useState<boolean | null>(null);
  const styles = createStyles(theme);

  React.useEffect(() => {
    Notifications.getPermissionsAsync().then(({ status }) => setNotifEnabled(status === 'granted'));
  }, []);

  const lang = LANGUAGES.find((l) => l.code === preferences.language);
  const country = COUNTRIES.find((c) => c.code === preferences.country);
  const levels = getLevelsForCountry(preferences.country);
  const level = levels.find((l) => l.id === preferences.schoolLevel);

  const handleSaveSRS = async () => {
    const f = parseInt(firstInterval, 10);
    const s = parseInt(secondInterval, 10);
    const e = parseInt(easyInterval, 10);
    if (!isNaN(f) && f >= 1 && f <= 30) await updateConfig({ firstInterval: f });
    if (!isNaN(s) && s >= 1 && s <= 60) await updateConfig({ secondInterval: s });
    if (!isNaN(e) && e >= 1 && e <= 30) await updateConfig({ easyInterval: e });
    setSrsModalVisible(false);
  };

  const currentAppLang = APP_LANGUAGES.find((l) => l.code === preferences.language) ?? APP_LANGUAGES[0];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.scrollContent}>
      <TouchableOpacity onPress={() => setLangModalVisible(true)}>
        <Card style={styles.optionCard}>
          <Text style={styles.optionLabel}>{t.settings.language}</Text>
          <Text style={styles.optionValue}>
            {currentAppLang?.flag} {currentAppLang?.label}
          </Text>
          <Text style={[styles.optionHint, { color: theme.colors.primary, marginTop: 8 }]}>
            {t.settings.languageSub}
          </Text>
        </Card>
      </TouchableOpacity>

      <TouchableOpacity onPress={resetOnboarding}>
        <Card style={styles.optionCard}>
          <Text style={styles.optionLabel}>{t.settings.languageAndLevel}</Text>
          <Text style={styles.optionValue}>
            {lang?.flag} {lang?.label} • {country?.flag} {level?.label}
          </Text>
          <Text style={[styles.optionHint, { color: theme.colors.primary, marginTop: 8 }]}>
            {t.settings.languageAndLevelHint}
          </Text>
        </Card>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => { setFirstInterval(String(srsConfig.firstInterval)); setSecondInterval(String(srsConfig.secondInterval)); setEasyInterval(String(srsConfig.easyInterval ?? 2)); setSrsModalVisible(true); }}>
        <Card style={styles.optionCard}>
          <Text style={styles.optionLabel}>{t.settings.srs}</Text>
          <Text style={styles.optionValue}>
            {t.settings.srsFirst} : {srsConfig.firstInterval}{t.settings.days} • {t.settings.srsSecond} : {srsConfig.secondInterval}{t.settings.days} • {t.settings.srsEasy} : {srsConfig.easyInterval ?? 2}{t.settings.days}
          </Text>
          <Text style={styles.optionHint}>{t.settings.srsHint}</Text>
        </Card>
      </TouchableOpacity>

      <TouchableOpacity onPress={toggleTheme}>
        <Card style={styles.optionCard}>
          <Text style={styles.optionLabel}>{t.settings.theme}</Text>
          <Text style={styles.optionValue}>{mode === 'light' ? `☀️ ${t.settings.light}` : `🌙 ${t.settings.dark}`}</Text>
          <Text style={styles.optionHint}>{t.settings.tapToToggle}</Text>
        </Card>
      </TouchableOpacity>

      <Card style={styles.optionCard}>
        <Text style={styles.optionLabel}>{t.settings.primaryColor}</Text>
        <View style={styles.themeRow}>
          <TouchableOpacity
            style={[styles.themeBtn, !selectedThemeId && styles.themeBtnActive]}
            onPress={() => setSelectedThemeId(null)}
          >
            <Text style={[styles.themeBtnText, { color: theme.colors.text }]}>{t.settings.default}</Text>
          </TouchableOpacity>
          {(['midnight', 'ocean', 'forest', 'sunset', 'space'] as const).map((id) => (
            <TouchableOpacity
              key={id}
              style={[
                styles.themeColorBtn,
                { backgroundColor: XP_THEMES[id].primary, borderColor: XP_THEMES[id].primary },
                selectedThemeId === id && styles.themeBtnActive,
                !isThemeUnlocked(id) && styles.themeBtnLocked,
              ]}
              onPress={() => isThemeUnlocked(id) && setSelectedThemeId(id)}
              disabled={!isThemeUnlocked(id)}
            />
          ))}
        </View>
        <Text style={styles.optionHint}>
          {t.settings.unlockHint}
        </Text>
      </Card>

      <TouchableOpacity
        onPress={async () => {
          hapticMedium();
          const ok = await setupNotifications();
          setNotifEnabled(ok);
        }}
      >
        <Card style={styles.optionCard}>
          <Text style={styles.optionLabel}>{t.settings.notifications}</Text>
          <Text style={styles.optionValue}>
            {notifEnabled === true ? `🔔 ${t.settings.notifOn}` : notifEnabled === false ? `🔕 ${t.settings.notifOff}` : `🔔 ${t.settings.notifEnable}`}
          </Text>
          <Text style={styles.optionHint}>
            {t.settings.notifHint}
          </Text>
        </Card>
      </TouchableOpacity>

      <Card style={styles.optionCard}>
        <Text style={styles.optionLabel}>{t.settings.accessibility}</Text>
        <View style={styles.accessibilityRow}>
          <Text style={styles.optionValue}>{t.settings.textSize}</Text>
          <View style={styles.fontScaleRow}>
            {([0.9, 1, 1.15, 1.3] as const).map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.fontScaleBtn, fontScale === s && { backgroundColor: theme.colors.primary }]}
                onPress={() => setFontScale(s)}
              >
                <Text style={[styles.fontScaleLabel, { color: fontScale === s ? '#fff' : theme.colors.text }]}>{s === 1 ? t.settings.sizeM : s < 1 ? t.settings.sizeS : t.settings.sizeL}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <TouchableOpacity style={styles.contrastRow} onPress={toggleHighContrast}>
          <Text style={styles.optionValue}>{t.settings.highContrast}</Text>
          <Text style={[styles.optionValue, { color: theme.colors.primary }]}>{highContrast ? t.common.yes : t.common.no}</Text>
        </TouchableOpacity>
      </Card>

      <TouchableOpacity onPress={async () => { hapticMedium(); await resetXpForTest(); }}>
        <Card style={{ ...styles.optionCard, borderWidth: 1, borderColor: theme.colors.error + '50' }}>
          <Text style={[styles.optionLabel, { color: theme.colors.error }]}>{t.settings.resetXp}</Text>
          <Text style={styles.optionHint}>{t.settings.resetXpHint}</Text>
        </Card>
      </TouchableOpacity>

      <Modal visible={langModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>{t.settings.language}</Text>
              <CloseButton onPress={() => setLangModalVisible(false)} color={theme.colors.primary} />
            </View>
            <Text style={[styles.modalHint, { color: theme.colors.textSecondary }]}>{t.settings.languageSub}</Text>
            {APP_LANGUAGES.map((l) => (
              <TouchableOpacity
                key={l.code}
                style={[
                  styles.langOption,
                  { backgroundColor: preferences.language === l.code ? theme.colors.primary + '20' : theme.colors.background, borderColor: theme.colors.border },
                  preferences.language === l.code && { borderColor: theme.colors.primary, borderWidth: 2 },
                ]}
                onPress={async () => {
                  await setLanguage(l.code);
                  setLangModalVisible(false);
                }}
              >
                <Text style={styles.langFlag}>{l.flag}</Text>
                <Text style={[styles.langLabel, { color: theme.colors.text }]}>{l.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <Modal visible={srsModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>{t.settings.srsModalTitle}</Text>
              <CloseButton onPress={() => setSrsModalVisible(false)} color={theme.colors.primary} />
            </View>
            <Text style={[styles.modalHint, { color: theme.colors.textSecondary }]}>
              {t.settings.srsModalHint}
            </Text>
            <Text style={[styles.inputLabel, { color: theme.colors.text }]}>{t.settings.firstSuccess}</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.colors.background, color: theme.colors.text }]}
              value={firstInterval}
              onChangeText={setFirstInterval}
              keyboardType="number-pad"
              placeholder="1"
            />
            <Text style={[styles.inputLabel, { color: theme.colors.text }]}>{t.settings.secondSuccess}</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.colors.background, color: theme.colors.text }]}
              value={secondInterval}
              onChangeText={setSecondInterval}
              keyboardType="number-pad"
              placeholder="6"
            />
            <Text style={[styles.inputLabel, { color: theme.colors.text }]}>{t.settings.easyDays}</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.colors.background, color: theme.colors.text }]}
              value={easyInterval}
              onChangeText={setEasyInterval}
              keyboardType="number-pad"
              placeholder="2"
            />
            <Button title={t.common.save} onPress={handleSaveSRS} variant="primary" style={styles.saveBtn} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function createStyles(theme: { colors: Record<string, string>; fontSize?: Record<string, number> }) {
  const fs = theme.fontSize ?? { xs: 12, sm: 14, md: 16, lg: 18, xl: 20 };
  return StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { padding: 24, paddingBottom: 48 },
    optionCard: { marginTop: 16 },
    optionLabel: { fontSize: fs.md, fontWeight: '600', color: theme.colors.text },
    optionValue: { fontSize: fs.md, color: theme.colors.primary, marginTop: 4 },
    optionHint: { fontSize: fs.xs, color: theme.colors.textSecondary, marginTop: 4 },
    accessibilityRow: { marginTop: 8 },
    fontScaleRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
    fontScaleBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, backgroundColor: (theme.colors as any).surfaceMuted ?? theme.colors.border },
    fontScaleLabel: { fontSize: fs.sm, fontWeight: '600' },
    contrastRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: theme.colors.border },
    themeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, flexWrap: 'wrap' },
    themeBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: (theme.colors as any).surfaceMuted },
    themeBtnActive: { borderWidth: 2, borderColor: theme.colors.primary },
    themeBtnLocked: { opacity: 0.4 },
    themeColorBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 2 },
    themeColorDot: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'transparent' },
    themeBtnText: { fontSize: fs.sm, fontWeight: '600' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
    modalContent: { borderRadius: 20, padding: 24 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    modalTitle: { fontSize: fs.xl, fontWeight: '700' },
    modalHint: { fontSize: fs.sm, marginBottom: 20 },
    inputLabel: { fontSize: fs.sm, fontWeight: '600', marginBottom: 8 },
    input: { height: 48, borderRadius: 12, paddingHorizontal: 16, fontSize: fs.md, marginBottom: 16 },
    saveBtn: { marginTop: 8 },
    langOption: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 12, marginBottom: 10, borderWidth: 1 },
    langFlag: { fontSize: 24, marginRight: 12 },
    langLabel: { fontSize: fs.md, fontWeight: '600' },
  });
}
