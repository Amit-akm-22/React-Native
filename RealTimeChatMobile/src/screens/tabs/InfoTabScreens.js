import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AppButton from '../../components/common/AppButton';
import AppHeader from '../../components/common/AppHeader';
import BottomNavigation from '../../components/navigation/BottomNavigation';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';

const SCREEN_CONFIG = {
  Home: {
    title: 'Home',
    icon: 'home-outline',
    heading: 'Welcome to RealTimeChat',
    description:
      'Jump straight into community messaging, track unread requests, or explore rooms.',
  },
  Tasks: {
    title: 'Tasks',
    icon: 'clipboard-check-outline',
    heading: 'Community Tasks',
    description:
      'Chat milestones and community engagement tasks are managed centrally by the platform.',
  },
  Promote: {
    title: 'Promote',
    icon: 'bullhorn',
    heading: 'Promote & Invite',
    description:
      'Invite friends using your referral code from the Chat dashboard to start referral conversations.',
  },
  Social: {
    title: 'Social',
    icon: 'web',
    heading: 'Social Community',
    description:
      'Discover registered community members and join open chat rooms from the Chat tab.',
  },
  LeaderBoard: {
    title: 'Leader Board',
    icon: 'podium-gold',
    heading: 'Community Leaderboard',
    description:
      'Top active community members and badges appear across conversations and profiles.',
  },
};

export function createInfoTabScreen(tabKey) {
  return function InfoTabScreen({ navigation }) {
    const { colors } = useTheme();
    const { user } = useAuth();
    const cfg = SCREEN_CONFIG[tabKey] || SCREEN_CONFIG.Home;

    return (
      <SafeAreaView
        edges={['top']}
        style={[styles.safe, { backgroundColor: colors.mainBg }]}
      >
        <AppHeader
          title={cfg.title}
          user={user}
          onPressProfile={() => navigation.navigate('Profile')}
        />

        <View style={styles.body}>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.cardBg, borderColor: colors.border },
            ]}
          >
            <View
              style={[styles.iconCircle, { backgroundColor: colors.pillBlueBg }]}
            >
              <Icon name={cfg.icon} size={34} color={colors.primary} />
            </View>
            <Text style={[styles.heading, { color: colors.primaryText }]}>
              {cfg.heading}
            </Text>
            <Text style={[styles.desc, { color: colors.secondaryText }]}>
              {cfg.description}
            </Text>
            <AppButton
              title="Open Chat Dashboard"
              onPress={() => navigation.navigate('Chat')}
              style={styles.cta}
            />
          </View>
        </View>

        <BottomNavigation
          activeTab={tabKey}
          onSelectTab={(nextTab) => {
            if (nextTab !== tabKey) {
              navigation.navigate(nextTab);
            }
          }}
        />
      </SafeAreaView>
    );
  };
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  body: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heading: {
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  desc: {
    fontSize: 13.5,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  cta: {
    marginTop: 20,
    width: '100%',
  },
});
