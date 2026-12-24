import React, { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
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
import { useTheme } from '../../hooks/useTheme';
import { extractErrorMessage } from '../../services/api';
import { validateRegisterForm } from '../../utils/validators';

export default function RegisterScreen({ navigation }) {
  const { isDark, colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { register } = useAuth();

  const usernameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  const referralCodeRef = useRef(null);

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const pageBg = isDark ? colors.mainBg : '#F3F7FF';
  const cardBg = isDark ? colors.cardBg : '#FFFFFF';
  const cardBorder = isDark ? colors.border : '#E2EBFC';
  const headingColor = isDark ? colors.primaryText : '#101D3A';
  const subtitleColor = isDark ? colors.secondaryText : '#667391';
  const accentBlue = isDark ? colors.primary : '#0866F5';
  const dividerColor = isDark ? colors.divider : '#E8EFFB';

  async function handleRegister() {
    if (submitting) return;
    setApiError('');

    const errors = validateRegisterForm({
      fullName,
      username,
      email,
      password,
      confirmPassword,
    });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        fullName,
        username,
        email,
        password,
        confirmPassword,
      });
    } catch (err) {
      setApiError(
        extractErrorMessage(err, 'Registration failed. Please try again.')
      );
    } finally {
      setSubmitting(false);
    }
  }

  const clearFieldError = (key) => {
    if (apiError) setApiError('');
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: pageBg }]}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#0639C9"
        translucent
      />

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 18, 28) },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <LoginHero
            surfaceBg={pageBg}
            compact
            title="PulseChat"
            tagline="Join • Connect • Chat"
            onBack={() => navigation.goBack()}
          />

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
              Create Account ✨
            </Text>
            <Text style={[styles.cardSubtitle, { color: subtitleColor }]}>
              Join the community and start chatting in real time.
            </Text>

            {apiError ? (
              <View accessibilityRole="alert" style={styles.alertBox}>
                <Icon
                  name="alert-circle-outline"
                  size={19}
                  color="#E53952"
                />
                <Text style={styles.alertText}>{apiError}</Text>
              </View>
            ) : null}

            <AuthInputField
              label="Full Name"
              icon="account-outline"
              value={fullName}
              onChangeText={(t) => {
                setFullName(t);
                clearFieldError('fullName');
              }}
              placeholder="e.g. Puni translator"
              returnKeyType="next"
              onSubmitEditing={() => usernameRef.current?.focus()}
              error={fieldErrors.fullName}
            />

            <AuthInputField
              ref={usernameRef}
              label="Username"
              icon="at"
              value={username}
              onChangeText={(t) => {
                setUsername(t.toLowerCase());
                clearFieldError('username');
              }}
              placeholder="e.g. punitrubng"
              autoCapitalize="none"
              returnKeyType="next"
              onSubmitEditing={() => emailRef.current?.focus()}
              error={fieldErrors.username}
            />

            <AuthInputField
              ref={emailRef}
              label="Email"
              icon="email-outline"
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                clearFieldError('email');
              }}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              error={fieldErrors.email}
            />

            <AuthInputField
              ref={passwordRef}
              label="Password"
              icon="lock-outline"
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                clearFieldError('password');
              }}
              placeholder="At least 8 characters"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
              rightAccessibilityLabel="Toggle register password visibility"
              onRightPress={() => setShowPassword((prev) => !prev)}
              returnKeyType="next"
              onSubmitEditing={() => confirmPasswordRef.current?.focus()}
              error={fieldErrors.password}
            />

            <AuthInputField
              ref={confirmPasswordRef}
              label="Confirm Password"
              icon="lock-check-outline"
              value={confirmPassword}
              onChangeText={(t) => {
                setConfirmPassword(t);
                clearFieldError('confirmPassword');
              }}
              placeholder="Re-enter password"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              returnKeyType="next"
              onSubmitEditing={() => referralCodeRef.current?.focus()}
              error={fieldErrors.confirmPassword}
            />

            <AuthInputField
              ref={referralCodeRef}
              label="Referral Code (Optional)"
              icon="gift-outline"
              value={referralCode}
              onChangeText={setReferralCode}
              placeholder="Enter invite code if you have one"
              autoCapitalize="characters"
              returnKeyType="done"
              onSubmitEditing={handleRegister}
              containerStyle={styles.lastFieldGroup}
            />

            <GradientSignInButton
              title="Register"
              onPress={handleRegister}
              loading={submitting}
              style={styles.submitBtn}
            />

            <View style={[styles.divider, { backgroundColor: dividerColor }]} />

            <View style={styles.signInRow}>
              <Text style={[styles.signInPrompt, { color: subtitleColor }]}>
                Already have an account?{' '}
              </Text>
              <Pressable
                onPress={() => navigation.navigate('Login')}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Sign In"
              >
                <Text style={[styles.signInLink, { color: accentBlue }]}>
                  Sign In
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
    paddingTop: 22,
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
  lastFieldGroup: {
    marginBottom: 4,
  },
  submitBtn: {
    marginTop: 14,
  },
  divider: {
    height: 1,
    marginTop: 22,
    marginBottom: 16,
  },
  signInRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signInPrompt: {
    fontSize: 14,
  },
  signInLink: {
    fontSize: 14.5,
    fontWeight: '800',
  },
});
