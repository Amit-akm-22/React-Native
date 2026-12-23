import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../hooks/useTheme';
import { formatCurrencyINR } from '../../utils/formatDate';
import Avatar from './Avatar';

export default function AppHeader({
  title = 'Chat',
  user,
  onPressPoints,
  onPressBalance,
  onPressProfile,
}) {
  const { isDark, colors, toggleTheme } = useTheme();
  const points = user?.points ?? 100;
  const balance = formatCurrencyINR(user?.balance ?? 0);
  const completion = user?.profileCompletion ?? 30;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.mainBg,
          borderBottomColor: colors.subtleBorder,
        },
      ]}
    >
      <Text style={[styles.title, { color: colors.primaryText }]}>{title}</Text>

      <View style={styles.rightCluster}>
        <Pressable
          onPress={onPressPoints}
          style={[
            styles.pointsPill,
            {
              backgroundColor: colors.cardBg,
              borderColor: colors.border,
              shadowColor: colors.shadow,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Reward points"
        >
          <Text style={[styles.pointsText, { color: colors.unreadBadge }]}>
            {points}
          </Text>
          <View style={[styles.coinCircle, { backgroundColor: colors.rewardGold }]}>
            <Icon name="star" size={9} color="#FFFFFF" />
          </View>
        </Pressable>

        <Pressable
          onPress={onPressBalance}
          style={[
            styles.balancePill,
            {
              backgroundColor: colors.lightGreenBg,
              borderColor: colors.lightGreenBorder,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Account balance"
        >
          <Text style={[styles.balanceText, { color: colors.successGreen }]}>
            {balance}
          </Text>
        </Pressable>

        <Pressable
          onPress={toggleTheme}
          style={styles.iconBtn}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Toggle dark mode"
        >
          <Icon
            name={isDark ? 'white-balance-sunny' : 'moon-waning-crescent'}
            size={21}
            color={colors.primary}
          />
        </Pressable>

        <Pressable
          onPress={onPressProfile}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel="Open profile"
        >
          <Avatar
            uri={user?.avatar}
            size={34}
            progressPercent={completion}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  rightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pointsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    elevation: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
  },
  pointsText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  coinCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balancePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  balanceText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  iconBtn: {
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
