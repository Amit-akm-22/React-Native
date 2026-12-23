import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AppButton from '../../components/common/AppButton';
import Avatar from '../../components/common/Avatar';
import { useAuth } from '../../hooks/useAuth';
import { useSocket } from '../../hooks/useSocket';
import { useTheme } from '../../hooks/useTheme';
import { extractErrorMessage, getActiveHost } from '../../services/api';
import { updateProfile } from '../../services/authService';
import { formatCurrencyINR } from '../../utils/formatDate';

export default function ProfileScreen({ navigation }) {
  const { isDark, colors, toggleTheme } = useTheme();
  const { user, setUser, logout } = useAuth();
  const { connectionStatus } = useSocket();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const updated = await updateProfile({ fullName, bio });
      setUser(updated);
      Alert.alert('Saved', 'Your profile has been updated.');
    } catch (err) {
      Alert.alert('Error', extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleShareCode = async () => {
    if (!user?.referralCode) return;
    await Share.share({
      message: `Join RealTimeChat using my referral code: ${user.referralCode}`,
    });
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => logout(),
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.mainBg }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: colors.mainBg, borderBottomColor: colors.border },
        ]}
      >
        <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
          <Icon name="arrow-left" size={22} color={colors.primaryText} />
        </Pressable>
        <Text style={[styles.title, { color: colors.primaryText }]}>
          Profile & Settings
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.card,
            styles.centerCard,
            { backgroundColor: colors.cardBg, borderColor: colors.border },
          ]}
        >
          <Avatar
            uri={user?.avatar}
            size={76}
            progressPercent={user?.profileCompletion ?? 30}
          />
          <Text style={[styles.name, { color: colors.primaryText }]}>
            {user?.fullName}
          </Text>
          <Text style={[styles.handle, { color: colors.secondaryText }]}>
            @{user?.username} • {user?.email}
          </Text>

          <View style={styles.statsRow}>
            <View
              style={[
                styles.statBox,
                { backgroundColor: colors.lightBlueBg, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.statVal, { color: colors.unreadBadge }]}>
                {user?.points ?? 100} Pts
              </Text>
              <Text style={[styles.statLbl, { color: colors.secondaryText }]}>
                Points
              </Text>
            </View>
            <View
              style={[
                styles.statBox,
                { backgroundColor: colors.lightGreenBg, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.statVal, { color: colors.successGreen }]}>
                {formatCurrencyINR(user?.balance ?? 0)}
              </Text>
              <Text style={[styles.statLbl, { color: colors.secondaryText }]}>
                Balance
              </Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.cardBg, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.primaryText }]}>
            Edit Profile
          </Text>

          <Text style={[styles.label, { color: colors.secondaryText }]}>
            Full Name
          </Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            style={[
              styles.input,
              {
                color: colors.primaryText,
                borderColor: colors.border,
                backgroundColor: colors.inputBg,
              },
            ]}
          />

          <Text style={[styles.label, { color: colors.secondaryText }]}>Bio</Text>
          <TextInput
            value={bio}
            onChangeText={setBio}
            placeholder="Tell the community about yourself..."
            placeholderTextColor={colors.secondaryText}
            multiline
            style={[
              styles.input,
              styles.bioInput,
              {
                color: colors.primaryText,
                borderColor: colors.border,
                backgroundColor: colors.inputBg,
              },
            ]}
          />

          <AppButton
            title="Save Changes"
            onPress={handleSaveProfile}
            loading={saving}
            style={styles.saveBtn}
          />
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.cardBg, borderColor: colors.border },
          ]}
        >
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Icon
                name={isDark ? 'white-balance-sunny' : 'moon-waning-crescent'}
                size={20}
                color={colors.primary}
              />
              <Text style={[styles.settingText, { color: colors.primaryText }]}>
                Dark Mode
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>

          <View
            style={[styles.divider, { backgroundColor: colors.subtleBorder }]}
          />

          <Pressable onPress={handleShareCode} style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Icon name="gift-outline" size={20} color={colors.orange} />
              <Text style={[styles.settingText, { color: colors.primaryText }]}>
                Referral Code: {user?.referralCode || 'N/A'}
              </Text>
            </View>
            <Text style={[styles.shareText, { color: colors.primary }]}>
              Share
            </Text>
          </Pressable>

          <View
            style={[styles.divider, { backgroundColor: colors.subtleBorder }]}
          />

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Icon
                name="lan-connect"
                size={20}
                color={
                  connectionStatus === 'connected'
                    ? colors.successGreen
                    : colors.orange
                }
              />
              <Text style={[styles.settingText, { color: colors.primaryText }]}>
                Socket: {connectionStatus}
              </Text>
            </View>
            {typeof __DEV__ !== 'undefined' && __DEV__ ? (
              <Text
                numberOfLines={1}
                style={[styles.hostText, { color: colors.secondaryText }]}
              >
                {getActiveHost()}
              </Text>
            ) : null}
          </View>
        </View>

        <AppButton
          title="Log Out"
          variant="secondary"
          onPress={handleLogout}
          style={styles.logoutBtn}
          textStyle={{ color: colors.unreadBadge }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    height: 54,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  title: { fontSize: 18, fontWeight: '700' },
  placeholder: { width: 22 },
  content: { padding: 14, gap: 14, paddingBottom: 32 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  centerCard: {
    alignItems: 'center',
  },
  name: { fontSize: 18, fontWeight: '800', marginTop: 12 },
  handle: { fontSize: 12.5, marginTop: 3 },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    width: '100%',
  },
  statBox: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  statVal: { fontSize: 15, fontWeight: '800' },
  statLbl: { fontSize: 11.5, marginTop: 2 },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 12,
  },
  bioInput: { minHeight: 72, textAlignVertical: 'top' },
  saveBtn: { marginTop: 4 },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  settingText: { fontSize: 14, fontWeight: '600' },
  shareText: { fontSize: 13, fontWeight: '700' },
  hostText: { fontSize: 11, maxWidth: 150 },
  divider: { height: 1, marginVertical: 4 },
  logoutBtn: { marginTop: 4 },
});
