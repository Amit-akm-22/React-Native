import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AuthInputField from '../../components/auth/AuthInputField';
import GradientSignInButton from '../../components/auth/GradientSignInButton';
import LoginDecorativeFooter from '../../components/auth/LoginDecorativeFooter';
import LoginHero from '../../components/auth/LoginHero';
import { useAuth } from '../../hooks/useAuth';
import { useKeyboardSpacer } from '../../hooks/useKeyboardSpacer';
import { useTheme } from '../../hooks/useTheme';
import { extractErrorMessage } from '../../services/api';
import { validateLoginForm } from '../../utils/validators';

export default function LoginScreen({ navigation }) {
  const { isDark, colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { login, sessionNotice, clearSessionNotice } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const keyboardSpacer = useKeyboardSpacer();

  const pageBg = isDark ? colors.mainBg : '#F3F7FF';
  const cardBg = isDark ? colors.cardBg : '#FFFFFF';
  const cardBorder = isDark ? colors.border : '#E2EBFC';
  const headingColor = isDark ? colors.primaryText : '#101D3A';
  const subtitleColor = isDark ? colors.secondaryText : '#667391';
  const accentBlue = isDark ? colors.primary : '#0866F5';
  const errorColor = '#E53952';
  const placeholderColor = isDark ? colors.secondaryText : '#8996B2';
  const dividerColor = isDark ? colors.divider : '#E8EFFB';

  async function handleLogin() {
    if (submitting) return;
    clearSessionNotice();
    setApiError('');

    const errors = validateLoginForm({ identifier, password });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await login({ identifier, password, rememberMe });
    } catch (err) {
      setApiError(
        extractErrorMessage(err, 'Invalid credentials. Please try again.')
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={[styles.screen, { backgroundColor: pageBg }]}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#0639C9"
        translucent
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 18, keyboardSpacer + 28) },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <LoginHero surfaceBg={pageBg} />

          <View
            style={[
              styles.card,
              {
                backgroundColor: cardBg,
                borderColor: cardBorder,
              },
            ]}
          >
            <Text style={[styles.cardTitle, { color: headingColor }]}>
              Welcome Back 👋
            </Text>
            <Text style={[styles.cardSubtitle, { color: subtitleColor }]}>
              Sign in to continue chatting with your community.
            </Text>

            {sessionNotice ? (
              <View
                style={[
                  styles.noticeBox,
                  {
                    backgroundColor: colors.goldBg,
                    borderColor: colors.goldBorder,
                  },
                ]}
              >
                <Icon
                  name="information-outline"
                  size={18}
                  color={colors.orange}
                />
                <Text style={[styles.noticeText, { color: headingColor }]}>
                  {sessionNotice}
                </Text>
              </View>
            ) : null}

            {apiError ? (
              <View accessibilityRole="alert" style={styles.alertBox}>
                <Icon
                  name="alert-circle-outline"
                  size={19}
                  color={errorColor}
                />
                <Text style={styles.alertText}>{apiError}</Text>
              </View>
            ) : null}

            <AuthInputField
              label="Email or Username"
              icon="email-outline"
              value={identifier}
              onChangeText={(text) => {
                setIdentifier(text);
                if (apiError) setApiError('');
                if (fieldErrors.identifier) {
                  setFieldErrors((p) => ({ ...p, identifier: '' }));
                }
              }}
              placeholder="Email or Username"
              autoCapitalize="none"
              error={fieldErrors.identifier}
            />

            <AuthInputField
              label="Password"
              icon="lock-outline"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (apiError) setApiError('');
                if (fieldErrors.password) {
                  setFieldErrors((p) => ({ ...p, password: '' }));
                }
              }}
              placeholder="Password"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
              rightAccessibilityLabel="Toggle password visibility"
              onRightPress={() => setShowPassword((prev) => !prev)}
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              error={fieldErrors.password}
              containerStyle={styles.passwordGroup}
            />

            <View style={styles.optionsRow}>
              <Pressable
                onPress={() => setRememberMe((prev) => !prev)}
                hitSlop={8}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: rememberMe }}
                style={styles.rememberBtn}
              >
                <Icon
                  name={
                    rememberMe ? 'checkbox-marked' : 'checkbox-blank-outline'
                  }
                  size={20}
                  color={rememberMe ? accentBlue : placeholderColor}
                />
                <Text style={[styles.rememberText, { color: subtitleColor }]}>
                  Remember Me
                </Text>
              </Pressable>
            </View>

            <GradientSignInButton
              title="Sign In"
              onPress={handleLogin}
              loading={submitting}
              style={styles.submitBtn}
            />

            <View style={[styles.divider, { backgroundColor: dividerColor }]} />

            <View style={styles.registerRow}>
              <Text style={[styles.registerPrompt, { color: subtitleColor }]}>
                Don't have an account?{' '}
              </Text>
              <Pressable
                onPress={() => navigation.navigate('Register')}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Register"
              >
                <Text style={[styles.registerLink, { color: accentBlue }]}>
                  Register
                </Text>
              </Pressable>
            </View>
          </View>

          <LoginDecorativeFooter isDark={isDark} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  card: {
    marginHorizontal: 18,
    marginTop: 2,
    borderRadius: 30,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 22,
    shadowColor: '#0866F5',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 22,
    elevation: 8,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  cardSubtitle: {
    fontSize: 13.5,
    marginTop: 5,
    marginBottom: 18,
    lineHeight: 19,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: '#FFF1F4',
    borderWidth: 1,
    borderColor: '#FBC5CE',
    marginBottom: 16,
  },
  alertText: {
    flex: 1,
    color: '#E53952',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  passwordGroup: {
    marginBottom: 0,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  rememberBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
  },
  rememberText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  submitBtn: {
    marginTop: 18,
  },
  divider: {
    height: 1,
    marginTop: 22,
    marginBottom: 16,
  },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerPrompt: {
    fontSize: 14,
  },
  registerLink: {
    fontSize: 14.5,
    fontWeight: '800',
  },
});
