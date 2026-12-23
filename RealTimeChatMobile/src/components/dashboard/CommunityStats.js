import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../hooks/useTheme';

export default function CommunityStats({
  joinedTodayCount = 0,
  resetsAt = '12:00 AM',
  onPress,
}) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: colors.lightGreenBg,
          borderColor: colors.lightGreenBorder,
        },
      ]}
    >
      <Icon name="account-group-outline" size={22} color={colors.successGreen} />

      <View style={styles.middle}>
        <Text
          numberOfLines={1}
          style={[styles.heading, { color: colors.primaryText }]}
        >
          {joinedTodayCount} users joined today
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.subtitle, { color: colors.secondaryText }]}
        >
          Be part of our growing community!
        </Text>
      </View>

      <View
        style={[styles.divider, { backgroundColor: colors.lightGreenBorder }]}
      />

      <View style={styles.right}>
        <Icon name="clock-outline" size={14} color={colors.secondaryText} />
        <Text
          numberOfLines={2}
          style={[styles.resetText, { color: colors.secondaryText }]}
        >
          Resets daily at {resetsAt}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 12,
    gap: 10,
  },
  middle: {
    flex: 1.35,
  },
  heading: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 11,
    marginTop: 1,
  },
  divider: {
    width: 1,
    height: 28,
  },
  right: {
    flex: 0.95,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  resetText: {
    flex: 1,
    fontSize: 10.5,
    lineHeight: 14,
  },
});
