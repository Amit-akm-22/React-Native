import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

export default function ReferralCard({
  referralCount = 0,
  referralAvailable = true,
  onPressInviteMore,
  onPressViewAll,
}) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.cardBg,
          borderColor: colors.border,
          shadowColor: colors.shadow,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.primaryText }]}>
          Active Referral Friends
        </Text>

        <Pressable
          onPress={onPressInviteMore}
          style={[
            styles.inviteBtn,
            {
              backgroundColor: colors.lightBlueBg,
              borderColor: colors.pillBlueBorder,
            },
          ]}
          accessibilityRole="button"
        >
          <Text style={[styles.inviteText, { color: colors.primary }]}>
            + Invite More
          </Text>
        </Pressable>
      </View>

      {referralAvailable ? (
        <View style={styles.countArea}>
          <Pressable
            onPress={onPressViewAll}
            style={[
              styles.countCircle,
              {
                borderColor: colors.primary,
                backgroundColor: colors.lightBlueBg,
              },
            ]}
          >
            <Text style={[styles.countNumber, { color: colors.primaryText }]}>
              {referralCount}
            </Text>
          </Pressable>
          <Pressable onPress={onPressViewAll} hitSlop={6}>
            <Text style={[styles.viewAll, { color: colors.primary }]}>
              View All
            </Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.unavailableBox}>
          <Text style={[styles.unavailableText, { color: colors.secondaryText }]}>
            Referral tracking is currently unavailable.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  inviteBtn: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  inviteText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  countArea: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    marginLeft: 6,
  },
  countCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countNumber: {
    fontSize: 15,
    fontWeight: '800',
  },
  viewAll: {
    fontSize: 11.5,
    fontWeight: '700',
    marginTop: 6,
  },
  unavailableBox: {
    paddingVertical: 10,
  },
  unavailableText: {
    fontSize: 12.5,
  },
});
