import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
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
import { extractErrorMessage } from '../../services/api';
import { validateRegisterForm } from '../../utils/validators';

export default function RegisterScreen({ navigation }) {
  const { colors } = useTheme();
  const { register } = useAuth();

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

  async function handleRegister() {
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
      setApiError(extractErrorMessage(err, 'Registration failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  const clearFieldError = (key) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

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
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => navigation.goBack()}
              hitSlop={10}
              style={styles.backBtn}
            >
              <Icon name="arrow-left" size={22} color={colors.primaryText} />
            </Pressable>
            <View style={styles.headerTextWrap}>
              <Text style={[styles.heading, { color: colors.primaryText }]}>
                Create Account
              </Text>
              <Text style={[styles.subheading, { color: colors.secondaryText }]}>
                Join the community and start chatting in real time
              </Text>
            </View>
          </View>

          {apiError ? (
            <View
              style={[
                styles.alertBox,
                { backgroundColor: '#FFF1F4', borderColor: '#FECDD6' },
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
              { backgroundColor: colors.cardBg, borderColor: colors.border },
            ]}
          >
            <FieldInput
              label="Full Name"
              icon="account-outline"
              value={fullName}
              onChangeText={(t) => {
                setFullName(t);
                clearFieldError('fullName');
              }}
              placeholder="e.g. Puni translator"
              error={fieldErrors.fullName}
              colors={colors}
            />

            <FieldInput
              label="Username"
              icon="at"
              value={username}
              onChangeText={(t) => {
                setUsername(t.toLowerCase());
                clearFieldError('username');
              }}
              placeholder="e.g. punitrubng"
              autoCapitalize="none"
              error={fieldErrors.username}
              colors={colors}
            />

            <FieldInput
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
              error={fieldErrors.email}
              colors={colors}
            />

            <FieldInput
              label="Password"
              icon="lock-outline"
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                clearFieldError('password');
              }}
              placeholder="At least 8 characters"
              secureTextEntry={!showPassword}
              rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
              onRightPress={() => setShowPassword((prev) => !prev)}
              error={fieldErrors.password}
              colors={colors}
            />

            <FieldInput
              label="Confirm Password"
              icon="lock-check-outline"
              value={confirmPassword}
              onChangeText={(t) => {
                setConfirmPassword(t);
                clearFieldError('confirmPassword');
              }}
              placeholder="Re-enter password"
              secureTextEntry={!showPassword}
              error={fieldErrors.confirmPassword}
              colors={colors}
            />

            <FieldInput
              label="Referral Code (Optional)"
              icon="gift-outline"
              value={referralCode}
              onChangeText={setReferralCode}
              placeholder="Enter invite code if you have one"
              autoCapitalize="characters"
              colors={colors}
            />

            <AppButton
              title="Register"
              onPress={handleRegister}
              loading={submitting}
              style={styles.submitBtn}
            />
          </View>

          <View style={styles.footerRow}>
            <Text style={[styles.footerText, { color: colors.secondaryText }]}>
              Already have an account?{' '}
            </Text>
            <Pressable onPress={() => navigation.navigate('Login')}>
              <Text style={[styles.linkText, { color: colors.primary }]}>
                Sign In
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function FieldInput({
  label,
  icon,
  error,
  rightIcon,
  onRightPress,
  colors,
  ...inputProps
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.label, { color: colors.primaryText }]}>{label}</Text>
      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: colors.inputBg,
            borderColor: error ? colors.unreadBadge : colors.border,
          },
        ]}
      >
        <Icon name={icon} size={20} color={colors.secondaryText} />
        <TextInput
          placeholderTextColor={colors.secondaryText}
          autoCorrect={false}
          style={[styles.input, { color: colors.primaryText }]}
          {...inputProps}
        />
        {rightIcon ? (
          <Pressable onPress={onRightPress} hitSlop={8}>
            <Icon name={rightIcon} size={20} color={colors.secondaryText} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={[styles.errorText, { color: colors.unreadBadge }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 32,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  backBtn: {
    padding: 6,
  },
  headerTextWrap: {
    flex: 1,
  },
  heading: {
    fontSize: 22,
    fontWeight: '800',
  },
  subheading: {
    fontSize: 13,
    marginTop: 2,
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
  fieldGroup: {
    marginBottom: 13,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  errorText: {
    fontSize: 11.5,
    marginTop: 4,
    fontWeight: '500',
  },
  submitBtn: {
    marginTop: 8,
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
});
