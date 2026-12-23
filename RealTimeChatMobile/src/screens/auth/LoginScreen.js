import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AppButton from '../../components/common/AppButton';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import {
  extractErrorMessage,
  getActiveHost,
  updateApiHost,
} from '../../services/api';
import { saveServerUrlOverride } from '../../services/storageService';
import { validateLoginForm } from '../../utils/validators';

const isDevBuild = typeof __DEV__ !== 'undefined' && __DEV__;

export default function LoginScreen({ navigation }) {
  const { colors } = useTheme();
  const { login, sessionNotice, clearSessionNotice } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [configVisible, setConfigVisible] = useState(false);
  const [serverInput, setServerInput] = useState(getActiveHost());

  async function handleLogin() {
    clearSessionNotice();
    setApiError('');

    const errors = validateLoginForm({ identifier, password });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await login({ identifier, password });
    } catch (err) {
      setApiError(extractErrorMessage(err, 'Invalid credentials. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveServerUrl() {
    if (!isDevBuild) {
      setConfigVisible(false);
      return;
    }
    const clean = serverInput.trim().replace(/\/+$/, '');
    if (clean && /^https?:\/\//i.test(clean)) {
      updateApiHost(clean);
      await saveServerUrlOverride(clean);
    }
    setConfigVisible(false);
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.mainBg }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brandSection}>
            <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
              <Icon name="chat-processing-outline" size={38} color="#FFFFFF" />
            </View>
            <Text style={[styles.heading, { color: colors.primaryText }]}>
              Welcome Back
            </Text>
            <Text style={[styles.subheading, { color: colors.secondaryText }]}>
              Sign in to continue chatting with your community
            </Text>
          </View>

          {sessionNotice ? (
            <View
              style={[
                styles.alertBox,
                { backgroundColor: colors.goldBg, borderColor: colors.goldBorder },
              ]}
            >
              <Text style={[styles.alertText, { color: colors.primaryText }]}>
                {sessionNotice}
              </Text>
            </View>
          ) : null}

          {apiError ? (
            <View
              style={[
                styles.alertBox,
                {
                  backgroundColor: '#FFF1F4',
                  borderColor: '#FECDD6',
                },
              ]}
            >
              <Text style={[styles.alertText, { color: colors.unreadBadge }]}>
                {apiError}
              </Text>
            </View>
          ) : null}

          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.cardBg,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.label, { color: colors.primaryText }]}>
              Email or Username
            </Text>
            <View
              style={[
                styles.inputBox,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: fieldErrors.identifier
                    ? colors.unreadBadge
                    : colors.border,
                },
              ]}
            >
              <Icon name="account-outline" size={20} color={colors.secondaryText} />
              <TextInput
                value={identifier}
                onChangeText={(text) => {
                  setIdentifier(text);
                  if (fieldErrors.identifier) {
                    setFieldErrors((p) => ({ ...p, identifier: '' }));
                  }
                }}
                placeholder="Enter email or @username"
                placeholderTextColor={colors.secondaryText}
                autoCapitalize="none"
                autoCorrect={false}
                style={[styles.input, { color: colors.primaryText }]}
              />
            </View>
            {fieldErrors.identifier ? (
              <Text style={[styles.errorText, { color: colors.unreadBadge }]}>
                {fieldErrors.identifier}
              </Text>
            ) : null}

            <Text style={[styles.label, styles.topGap, { color: colors.primaryText }]}>
              Password
            </Text>
            <View
              style={[
                styles.inputBox,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: fieldErrors.password
                    ? colors.unreadBadge
                    : colors.border,
                },
              ]}
            >
              <Icon name="lock-outline" size={20} color={colors.secondaryText} />
              <TextInput
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (fieldErrors.password) {
                    setFieldErrors((p) => ({ ...p, password: '' }));
                  }
                }}
                placeholder="Enter your password"
                placeholderTextColor={colors.secondaryText}
                secureTextEntry={!showPassword}
                style={[styles.input, { color: colors.primaryText }]}
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={8}
                accessibilityLabel="Toggle password visibility"
              >
                <Icon
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.secondaryText}
                />
              </Pressable>
            </View>
            {fieldErrors.password ? (
              <Text style={[styles.errorText, { color: colors.unreadBadge }]}>
                {fieldErrors.password}
              </Text>
            ) : null}

            <AppButton
              title="Sign In"
              onPress={handleLogin}
              loading={submitting}
              style={styles.submitBtn}
            />
          </View>

          <View style={styles.footerRow}>
            <Text style={[styles.footerText, { color: colors.secondaryText }]}>
              Don't have an account?{' '}
            </Text>
            <Pressable onPress={() => navigation.navigate('Register')}>
              <Text style={[styles.linkText, { color: colors.primary }]}>
                Register
              </Text>
            </Pressable>
          </View>

          {isDevBuild ? (
            <Pressable
              onPress={() => {
                setServerInput(getActiveHost());
                setConfigVisible(true);
              }}
              style={styles.serverBtn}
            >
              <Icon name="server-network" size={14} color={colors.secondaryText} />
              <Text style={[styles.serverText, { color: colors.secondaryText }]}>
                Backend: {getActiveHost()}
              </Text>
            </Pressable>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      {isDevBuild ? (
        <Modal
          visible={configVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setConfigVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalCard,
                { backgroundColor: colors.cardBg, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.modalTitle, { color: colors.primaryText }]}>
                Backend Server URL
              </Text>
              <Text style={[styles.modalHint, { color: colors.secondaryText }]}>
                Use http://127.0.0.1:5001 for a USB phone (with adb reverse tcp:5001 tcp:5001), LAN IP over Wi-Fi, http://10.0.2.2:5001 for emulator, or your Render HTTPS URL.
              </Text>
              <View style={styles.presetRow}>
                <Pressable
                  onPress={() => setServerInput('http://127.0.0.1:5001')}
                  style={[
                    styles.presetChip,
                    {
                      backgroundColor: colors.pillBlueBg,
                      borderColor: colors.pillBlueBorder,
                    },
                  ]}
                >
                  <Text style={[styles.presetText, { color: colors.primary }]}>
                    USB (127.0.0.1:5001)
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setServerInput('http://10.0.2.2:5001')}
                  style={[
                    styles.presetChip,
                    {
                      backgroundColor: colors.pillBlueBg,
                      borderColor: colors.pillBlueBorder,
                    },
                  ]}
                >
                  <Text style={[styles.presetText, { color: colors.primary }]}>
                    Emulator (10.0.2.2:5001)
                  </Text>
                </Pressable>
              </View>
              <TextInput
                value={serverInput}
                onChangeText={setServerInput}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="https://<your-backend>.onrender.com"
                placeholderTextColor={colors.secondaryText}
                style={[
                  styles.modalInput,
                  {
                    color: colors.primaryText,
                    borderColor: colors.border,
                    backgroundColor: colors.inputBg,
                  },
                ]}
              />
              <View style={styles.modalActions}>
                <AppButton
                  title="Cancel"
                  variant="secondary"
                  onPress={() => setConfigVisible(false)}
                  style={styles.modalBtn}
                />
                <AppButton
                  title="Save"
                  onPress={handleSaveServerUrl}
                  style={styles.modalBtn}
                />
              </View>
            </View>
          </View>
        </Modal>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  brandSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    elevation: 4,
    shadowColor: '#0878F9',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
  },
  subheading: {
    fontSize: 13.5,
    marginTop: 6,
    textAlign: 'center',
  },
  alertBox: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  alertText: {
    fontSize: 13,
    fontWeight: '500',
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  topGap: {
    marginTop: 14,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    paddingVertical: 0,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  submitBtn: {
    marginTop: 20,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: 14,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '700',
  },
  serverBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 18,
    padding: 8,
  },
  serverText: {
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  modalHint: {
    fontSize: 12.5,
    marginBottom: 10,
    lineHeight: 18,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  presetChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '700',
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    fontSize: 14,
    marginBottom: 14,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  modalBtn: {
    flex: 1,
  },
});
